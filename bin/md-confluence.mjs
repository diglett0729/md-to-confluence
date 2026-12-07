#!/usr/bin/env node
import http from "node:http";
import fs from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const webRoot = fileURLToPath(new URL("../docs/", import.meta.url));
const help = `md-confluence <폴더|파일...> [-o result.macro.html] [--standalone preview.html]
  --entry <경로>      입력 루트 기준 첫 문서 (예: 개요.md)
  --root <폴더>       입력 경로들의 기준 폴더
  --browser <경로>    Chrome / Edge / Chromium 실행 파일 (또는 MD_BROWSER)
  --strict            경고가 있으면 출력 파일을 쓰지 않고 종료
  --help              사용법 표시
기본 출력은 현재 폴더의 confluence.macro.html입니다. 개별 입력은 이미지도 함께 지정하세요.`;
function options(argv) {
  const opts = { inputs: [], out: "confluence.macro.html" };
  const values = {
    "-o": "out",
    "--output": "out",
    "--standalone": "standalone",
    "--entry": "entry",
    "--root": "root",
    "--browser": "browser",
  };
  let positional = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (positional) {
      opts.inputs.push(arg);
      continue;
    }
    if (arg === "--") {
      positional = true;
      continue;
    }
    if (arg === "--strict") {
      opts.strict = true;
      continue;
    }
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
      continue;
    }
    if (Object.hasOwn(values, arg)) {
      if (i + 1 >= argv.length) throw Error(arg + " 값이 필요합니다.");
      opts[values[arg]] = argv[++i];
      continue;
    }
    if (arg.startsWith("-")) throw Error("알 수 없는 옵션 " + arg);
    opts.inputs.push(arg);
  }
  return opts;
}
const supported = /\.(md|markdown|png|jpe?g|gif|webp|svg|avif|bmp|ico)$/i;
async function collect(inputs, rootArg) {
  const roots = await Promise.all(
    inputs.map(async (input) => {
      const full = path.resolve(input),
        stat = await fs.lstat(full);
      if (stat.isSymbolicLink() || (!stat.isDirectory() && !stat.isFile()))
        throw Error("일반 파일 또는 폴더를 지정하세요: " + input);
      return { full, dir: stat.isDirectory() };
    }),
  );
  const bases = roots.map((r) => (r.dir ? r.full : path.dirname(r.full)));
  let base = path.resolve(rootArg || bases[0]);
  const outside = (b, p) => {
    const rel = path.relative(b, p);
    return (
      rel === ".." || rel.startsWith(".." + path.sep) || path.isAbsolute(rel)
    );
  };
  if (!rootArg)
    while (bases.some((p) => outside(base, p))) {
      const parent = path.dirname(base);
      if (parent === base)
        throw Error("같은 드라이브의 입력 경로를 지정하세요.");
      base = parent;
    }
  const files = new Map();
  async function add(full, dir) {
    if (outside(base, full)) throw Error("입력 루트 밖의 경로: " + full);
    if (!dir) {
      if (supported.test(full))
        files.set(path.relative(base, full).split(path.sep).join("/"), full);
      return;
    }
    for (const entry of await fs.readdir(full, { withFileTypes: true })) {
      if (
        entry.name.startsWith(".") ||
        entry.name === "node_modules" ||
        entry.isSymbolicLink()
      )
        continue;
      if (entry.isDirectory() || entry.isFile())
        await add(path.join(full, entry.name), entry.isDirectory());
    }
  }
  for (const r of roots) await add(r.full, r.dir);
  if (![...files.keys()].some((p) => /\.(md|markdown)$/i.test(p)))
    throw Error("Markdown 파일이 없습니다.");
  return [...files].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
}
async function browserPath(explicit) {
  const candidates = explicit
    ? [explicit]
    : [
        ...["PROGRAMFILES", "PROGRAMFILES(X86)", "LOCALAPPDATA"].flatMap((k) =>
          process.env[k]
            ? [
                "Microsoft/Edge/Application/msedge.exe",
                "Google/Chrome/Application/chrome.exe",
              ].map((p) => path.join(process.env[k], p))
            : [],
        ),
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
        ...[
          "google-chrome",
          "google-chrome-stable",
          "chromium",
          "chromium-browser",
          "microsoft-edge",
        ].flatMap((n) =>
          (process.env.PATH || "")
            .split(path.delimiter)
            .map((d) => path.join(d, n)),
        ),
      ];
  for (const p of candidates)
    try {
      await fs.access(p, constants.X_OK);
      return p;
    } catch {}
  throw Error(
    "Chrome 또는 Edge 실행 파일을 찾을 수 없습니다. --browser 옵션으로 지정하세요.",
  );
}
const scripts = [
  "vendor/markdown-it.min.js",
  "vendor/markdown-it-footnote.min.js",
  "vendor/markdown-it-task-lists.min.js",
  "vendor/purify.min.js",
  "vendor/mermaid.min.js",
  "viewer.js",
  "convert.js",
];
const runner = `(async()=>{
  try{
    const job=await (await fetch('./job')).json();
    const files=job.paths.map((path,i)=>{
      async function response(){const r=await fetch('./input/'+i);if(!r.ok)throw Error(path+' 읽기 실패');return r;}
      return {path,readText:async()=>(await response()).text(),readBytes:async()=>(await response()).arrayBuffer()};
    });
    const result=await MdConfluence.convert(files,job.entry);
    await fetch('./done',{method:'POST',body:JSON.stringify(result)});
  }catch(e){await fetch('./done',{method:'POST',body:JSON.stringify({error:e.message||String(e)})});}
})();`;
async function render(files, opts) {
  const exe = await browserPath(opts.browser || process.env.MD_BROWSER);
  const profile = await fs.mkdtemp(path.join(os.tmpdir(), "md-confluence-"));
  const prefix = "/" + randomUUID() + "/";
  let finish, fail, child, timer, origin, exitPromise;
  const done = new Promise((resolve, reject) => {
    finish = resolve;
    fail = reject;
  });
  const server = http.createServer(async (req, res) => {
    try {
      const url = req.url || "";
      if (
        !url.startsWith(prefix) ||
        (req.headers.origin && req.headers.origin !== origin)
      ) {
        res.writeHead(403).end();
        return;
      }
      const key = url.slice(prefix.length);
      const send = (type, body) => {
        res.writeHead(200, {
          "Content-Type": type,
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        });
        res.end(body);
      };
      if (req.method === "GET" && key === "") {
        res.setHeader(
          "Content-Security-Policy",
          "default-src 'none'; script-src 'self'; connect-src 'self'; img-src data: blob:; style-src 'unsafe-inline'; font-src data:; base-uri 'none'",
        );
        send(
          "text/html;charset=utf-8",
          '<!doctype html><html lang="ko"><meta charset="utf-8"><body>' +
            [...scripts, "runner.js"]
              .map((s) => '<script src="./' + s + '"></script>')
              .join("") +
            "</body></html>",
        );
        return;
      }
      if (req.method === "GET" && scripts.includes(key)) {
        send("text/javascript", await fs.readFile(path.join(webRoot, key)));
        return;
      }
      if (req.method === "GET" && key === "runner.js") {
        send("text/javascript", runner);
        return;
      }
      if (req.method === "GET" && key === "job") {
        send(
          "application/json",
          JSON.stringify({ paths: files.map(([p]) => p), entry: opts.entry }),
        );
        return;
      }
      if (req.method === "GET" && /^input\/\d+$/.test(key)) {
        const f = files[Number(key.slice(6))];
        if (!f) {
          res.writeHead(404).end();
          return;
        }
        send("application/octet-stream", await fs.readFile(f[1]));
        return;
      }
      if (
        req.method === "POST" &&
        key === "done" &&
        req.headers.origin === origin
      ) {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const r = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        res.writeHead(204).end();
        if (r.error) fail(Error(r.error));
        else finish(r);
        return;
      }
      res.writeHead(404).end();
    } catch (e) {
      res.writeHead(500).end();
      fail(e);
    }
  });
  try {
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });
    origin = "http://127.0.0.1:" + server.address().port;
    child = spawn(
      exe,
      [
        "--headless",
        "--disable-gpu",
        "--disable-background-networking",
        "--disable-extensions",
        "--disable-sync",
        "--no-first-run",
        "--no-default-browser-check",
        "--user-data-dir=" + profile,
        origin + prefix,
      ],
      { stdio: ["ignore", "ignore", "pipe"], windowsHide: true },
    );
    let tail = "";
    child.stderr.on("data", (b) => {
      tail = (tail + b.toString()).slice(-1400);
    });
    child.on("error", fail);
    exitPromise = new Promise((resolve) =>
      child.once("close", (code) => {
        resolve();
        fail(Error("브라우저가 종료되었습니다 (" + code + "). " + tail.trim()));
      }),
    );
    timer = setTimeout(
      () =>
        fail(
          Error(
            "브라우저 변환 시간 초과. 실행 파일 및 로컬 연결 설정을 확인하세요.",
          ),
        ),
      300000,
    );
    return await done;
  } finally {
    clearTimeout(timer);
    if (child && child.exitCode === null && child.signalCode === null) {
      child.kill();
      const force = setTimeout(() => child.kill("SIGKILL"), 2200);
      force.unref();
      await exitPromise;
      clearTimeout(force);
    }
    server.closeAllConnections();
    server.close();
    await fs
      .rm(profile, {
        recursive: true,
        force: true,
        maxRetries: 5,
        retryDelay: 150,
      })
      .catch(() => {});
  }
}
async function writeResult(target, body) {
  const full = path.resolve(target);
  await fs.mkdir(path.dirname(full), { recursive: true });
  const tmp = full + "." + randomUUID() + ".tmp";
  try {
    await fs.writeFile(tmp, body, { flag: "wx" });
    await fs.rename(tmp, full);
  } finally {
    await fs.rm(tmp, { force: true });
  }
}
async function main() {
  const o = options(process.argv.slice(2));
  if (o.help) {
    console.log(help);
    return;
  }
  if (!o.inputs.length) throw Error(help);
  const targets = [o.out, o.standalone]
    .filter(Boolean)
    .map((p) => path.resolve(p));
  if (
    targets.some((p) => !/\.html?$/i.test(p)) ||
    new Set(
      targets.map((p) => (process.platform === "win32" ? p.toLowerCase() : p)),
    ).size !== targets.length
  )
    throw Error("서로 다른 .html 출력 경로를 지정하세요.");
  const result = await render(await collect(o.inputs, o.root), o);
  for (const w of result.warnings.slice(0, 8)) console.error("경고 · " + (w.length > 260 ? w.slice(0, 260) + "…" : w));
  if (result.warnings.length > 8)
    console.error("추가 경고 " + (result.warnings.length - 8) + "개");
  if (o.strict && result.warnings.length)
    throw Error("경고 " + result.warnings.length + "개. 출력을 중단합니다.");
  await writeResult(o.out, result.fragment);
  if (o.standalone) await writeResult(o.standalone, result.html);
  console.log(
    "문서 " +
      result.documents +
      "개 · 이미지 " +
      result.images +
      "개 · Mermaid " +
      result.diagrams +
      "개 · 경고 " +
      result.warnings.length +
      "개",
  );
  for (const t of targets) console.log(t);
}
main().catch((e) => {
  console.error(e.message || e);
  process.exitCode = 1;
});
