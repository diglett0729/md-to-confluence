/* Shared browser/CLI conversion. Paths in the input inventory are relative to its root. */
window.MdConfluence = (() => {
  "use strict";
  const imageTypes = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    svg: "image/svg+xml",
    webp: "image/webp",
    avif: "image/avif",
    bmp: "image/bmp",
    ico: "image/x-icon",
  };
  const ext = (path) => path.split(".").pop().toLowerCase();
  const isDoc = (path) => /\.(md|markdown)$/i.test(path);
  const isImage = (path) => Object.hasOwn(imageTypes, ext(path));
  const fold = (s) => s.normalize("NFC").toLowerCase();
  const stem = (path) =>
    path
      .split("/")
      .pop()
      .replace(/\.(md|markdown)$/i, "");
  const esc = MdViewer.escape;
  function hash(text) {
    let n = 2166136261;
    for (const c of text) n = Math.imul(n ^ c.codePointAt(0), 16777619);
    return (n >>> 0).toString(36);
  }
  function decode(s) {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  }
  function pathJoin(base, path) {
    const out = [];
    for (const part of (base + "/" + path).replaceAll("\\", "/").split("/")) {
      if (!part || part === ".") continue;
      if (part === "..") {
        if (!out.length) return null;
        out.pop();
      } else out.push(part);
    }
    return out.join("/");
  }
  function resolver(items) {
    const exact = new Map(items.map((x) => [x.path.normalize("NFC"), x]));
    const index = new Map();
    for (const item of items) {
      for (const key of new Set([
        fold(item.path),
        fold(item.path.split("/").pop()),
      ])) {
        if (!index.has(key)) index.set(key, []);
        index.get(key).push(item);
      }
    }
    return (raw, from, wiki) => {
      const path = raw.normalize("NFC").replaceAll("\\", "/");
      const dir = from.split("/").slice(0, -1).join("/");
      const names =
        isDoc(path) || isImage(path)
          ? [path]
          : [path, path + ".md", path + ".markdown"];
      const tryExact = (key) => {
        if (!key) return;
        if (exact.has(key)) return exact.get(key);
        const hits = (index.get(fold(key)) || []).filter(
          (x) => fold(x.path) === fold(key),
        );
        if (hits.length === 1) return hits[0];
      };
      for (const name of names) {
        const local = tryExact(pathJoin(path.startsWith("/") ? "" : dir, name));
        if (local) return { item: local };
        if (wiki && !name.startsWith(".")) {
          const rooted = tryExact(pathJoin("", name));
          if (rooted) return { item: rooted };
        }
      }
      if (wiki && !path.includes("/")) {
        const hits = [
          ...new Set(names.flatMap((n) => index.get(fold(n)) || [])),
        ];
        if (hits.length === 1) return { item: hits[0] };
        if (hits.length > 1) return { reason: "같은 이름이 여러 개" };
      }
      // A browser multi-file picker supplies only basenames; retain unambiguous links.
      if (
        items.length &&
        items.every((item) => item.flat) &&
        !path.startsWith("/")
      ) {
        const hits = [
          ...new Set(
            names.flatMap((n) => index.get(fold(n.split("/").pop())) || []),
          ),
        ];
        if (hits.length === 1) return { item: hits[0] };
      }
      return { reason: "파일을 찾을 수 없음" };
    };
  }
  function wikiRule(state, silent) {
    const tail = state.src.slice(state.pos, state.posMax);
    const match = /^(!?)\[\[([^\]\n]+?)\]\]/.exec(tail);
    if (!match) return false;
    if (!silent) {
      const [target, ...rest] = match[2].split("|");
      const token = state.push("vault_ref", "", 0);
      token.meta = {
        embed: !!match[1],
        target: target.trim(),
        label: rest.join("|").trim(),
      };
    }
    state.pos += match[0].length;
    return true;
  }
  const md = markdownit({ html: true, linkify: true, typographer: false })
    .use(markdownitFootnote)
    .use(markdownitTaskLists);
  md.inline.ruler.before("link", "vault_ref", wikiRule);
  for (const cell of ["th_open", "td_open"]) {
    md.renderer.rules[cell] = (tokens, i, opts, env, renderer) => {
      const token = tokens[i],
        align = /^text-align:(left|center|right)$/.exec(
          token.attrGet("style") || "",
        );
      if (align) token.attrSet("align", align[1]);
      return renderer.renderToken(tokens, i, opts);
    };
  }
  md.renderer.rules.vault_ref = (tokens, i) => {
    const { embed, target, label } = tokens[i].meta;
    if (!embed)
      return (
        '<a data-wiki="1" href="' +
        esc(target) +
        '">' +
        esc(label || target.replace(/^#/, "")) +
        "</a>"
      );
    const size = /^(\d{1,4})(?:x(\d{1,4}))?$/.exec(label);
    return (
      '<img data-wiki="1" src="' +
      esc(target) +
      '" alt="' +
      esc(size || !label ? target : label) +
      '"' +
      (size ? ' width="' + size[1] + '"' : "") +
      (size?.[2] ? ' height="' + size[2] + '"' : "") +
      ">"
    );
  };
  function parseDoc(doc, source) {
    const content = source
      .replace(/^\uFEFF/, "")
      .replace(
        /^---[ \t]*\r?\n([\s\S]*?)\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/,
        (block, inner) =>
          /^[\w\p{L}][^:\n]*:[ \t]*(?:.*)$/mu.test(inner) ? "" : block,
      );
    const html = md.render(content);
    const body = document.createElement("template");
    body.innerHTML = DOMPurify.sanitize(html, {
      ALLOWED_TAGS:
        "a abbr b br blockquote cite code dd del details div dl dt em figure figcaption h1 h2 h3 h4 h5 h6 hr i img input ins kbd li mark ol p pre s samp section small span strong sub summary sup table tbody td th thead tr ul".split(
          " ",
        ),
      ALLOWED_ATTR:
        "align alt checked class colspan disabled height href id open rowspan src start title type width data-wiki".split(
          " ",
        ),
      ALLOW_DATA_ATTR: false,
      ALLOW_ARIA_ATTR: false,
    });
    const root = body.content.ownerDocument.createElement("div");
    root.append(body.content);
    for (const element of root.querySelectorAll("[class]")) {
      const safe = [...element.classList].filter((c) =>
        /^(language-[\w+-]+|contains-task-list|task-list-item|footnotes?(?:-[\w-]+)?)$/.test(
          c,
        ),
      );
      if (safe.length) element.className = safe.join(" ");
      else element.removeAttribute("class");
    }
    for (const input of root.querySelectorAll("input")) {
      if (input.type === "checkbox") input.disabled = true;
      else input.remove();
    }
    doc.body = root;
    doc.headings = [];
    doc.anchors = new Map();
    const register = (s, id) => {
      if (s && !doc.anchors.has(fold(s))) doc.anchors.set(fold(s), id);
    };
    let idx = 0;
    const slugCounts = new Map();
    for (const el of root.querySelectorAll("[id],h1,h2,h3,h4,h5,h6")) {
      const original = el.getAttribute("id");
      el.id = doc.id + "-a" + ++idx;
      register(original, el.id);
      if (!/^H[1-6]$/.test(el.tagName)) continue;
      const title = el.textContent.trim();
      doc.headings.push({
        id: el.id,
        text: title,
        level: Number(el.tagName[1]),
      });
      const jump = el.ownerDocument.createElement("span");
      jump.id = el.id + "-toc";
      jump.className = "mv-heading-anchor";
      jump.setAttribute("aria-hidden", "true");
      el.prepend(jump);
      const slug = fold(title)
        .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, "")
        .replace(/\s+/g, "-");
      const count = slugCounts.get(slug) || 0;
      slugCounts.set(slug, count + 1);
      register(count ? slug + "-" + count : slug, el.id);
      register(title, el.id);
    }
    for (const table of root.querySelectorAll("table")) {
      const wrap = document.createElement("div");
      wrap.className = "mv-table";
      table.replaceWith(wrap);
      wrap.append(table);
    }
  }
  function asData(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }
  function pickHome(docs, entry) {
    if (entry) {
      const found = docs.find((d) => d.path === entry);
      if (!found) throw Error("개요 문서를 찾을 수 없습니다: " + entry);
      return found;
    }
    for (const name of ["개요", "overview", "readme", "index"]) {
      const found = docs.find(
        (d) => !d.path.includes("/") && fold(d.name) === name,
      );
      if (found) return found;
    }
    return docs[0];
  }
  async function convert(files, entry = "", progress = () => {}) {
    const sorted = [...files].sort((a, b) =>
      a.path < b.path ? -1 : a.path > b.path ? 1 : 0,
    );
    const docs = sorted
      .filter((f) => isDoc(f.path))
      .map((f) => ({ ...f, name: stem(f.path) }));
    if (!docs.length) throw Error("Markdown 파일을 한 개 이상 선택하세요.");
    const paths = new Set();
    for (const file of sorted) {
      const key = file.path.normalize("NFC");
      if (paths.has(key))
        throw Error(
          "같은 경로가 중복됩니다. 상위 폴더로 선택하세요: " + file.path,
        );
      paths.add(key);
    }
    const home = pickHome(docs, entry);
    const key = "mdv-" + hash(docs.map((d) => d.path).join("\n"));
    const findDoc = resolver(docs),
      findImage = resolver(sorted.filter((f) => isImage(f.path)));
    const warnings = [],
      cache = new Map();
    const warn = (doc, text) => warnings.push(doc.path + " · " + text);
    async function localImage(item) {
      if (!cache.has(item.path)) {
        const type = imageTypes[ext(item.path)];
        cache.set(
          item.path,
          await asData(new Blob([await item.readBytes()], { type })),
        );
      }
      return cache.get(item.path);
    }
    function missing(el, doc, raw, why) {
      warn(doc, raw + " (" + why + ")");
      const span = document.createElement("span");
      span.className = "mv-warning";
      span.title = why + " · " + raw;
      span.textContent =
        el.tagName === "IMG"
          ? "[이미지: " + (el.alt || raw) + "]"
          : el.textContent;
      el.replaceWith(span);
    }
    for (const [i, doc] of docs.entries()) {
      doc.id = key + "-d" + (i + 1);
      parseDoc(doc, await doc.readText());
    }
    let diagrams = 0;
    for (const [i, doc] of docs.entries()) {
      progress(i + 1 + " / " + docs.length + " · " + doc.path);
      for (const a of doc.body.querySelectorAll("a[href]")) {
        const raw = a.getAttribute("href"),
          wiki = a.hasAttribute("data-wiki");
        a.removeAttribute("data-wiki");
        if (/^https?:/i.test(raw)) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          continue;
        }
        if (/^(mailto:|tel:)/i.test(raw)) continue;
        if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(raw)) {
          missing(a, doc, raw, "지원하지 않는 링크");
          continue;
        }
        const at = raw.indexOf("#");
        const path = decode(at < 0 ? raw : raw.slice(0, at)),
          target = at < 0 ? "" : decode(raw.slice(at + 1));
        if (isImage(path) && !target) {
          const { item, reason } = findImage(path, doc.path, wiki);
          if (!item) {
            missing(a, doc, raw, reason);
            continue;
          }
          a.setAttribute("href", await localImage(item));
          a.setAttribute("download", item.path.split("/").pop());
          continue;
        }
        const { item, reason } = path
          ? findDoc(path, doc.path, wiki)
          : { item: doc };
        if (!item) {
          missing(a, doc, raw, reason);
          continue;
        }
        const id = target ? item.anchors.get(fold(target)) : item.id;
        if (!id) {
          missing(a, doc, raw, "제목을 찾을 수 없음");
          continue;
        }
        a.setAttribute("href", "#" + id);
      }
      for (const img of doc.body.querySelectorAll("img")) {
        const raw = img.getAttribute("src") || "",
          wiki = img.hasAttribute("data-wiki");
        img.removeAttribute("data-wiki");
        if (/^https?:\/\//i.test(raw)) {
          warn(doc, "외부 이미지 주소 유지 · " + raw);
          continue;
        }
        if (/^data:image\/(?:png|gif|jpeg|webp|avif);base64,/i.test(raw))
          continue;
        const { item, reason } = findImage(decode(raw), doc.path, wiki);
        if (!item) {
          missing(img, doc, raw, reason);
          continue;
        }
        img.setAttribute("src", await localImage(item));
      }
      for (const code of doc.body.querySelectorAll(
        "pre > code.language-mermaid",
      )) {
        const id = doc.id + "-m" + ++diagrams;
        try {
          mermaid.initialize({
            startOnLoad: false,
            securityLevel: "strict",
            theme: "neutral",
            htmlLabels: false,
            flowchart: { htmlLabels: false },
            deterministicIds: true,
            deterministicIDSeed: id,
            suppressErrorRendering: true,
          });
          const { svg } = await mermaid.render(id, code.textContent);
          // An image has no active script context. Use a viewBox size for diagrams exported at width="100%".
          const parsed = new DOMParser().parseFromString(svg, "image/svg+xml");
          const root = parsed.documentElement;
          if (root.localName !== "svg") throw Error("유효하지 않은 SVG");
          const box = (root.getAttribute("viewBox") || "")
            .trim()
            .split(/[ ,]+/)
            .map(Number);
          if (box.length === 4 && box[2] > 0 && box[3] > 0) {
            root.setAttribute("width", Math.ceil(box[2]));
            root.setAttribute("height", Math.ceil(box[3]));
          }
          const image = document.createElement("img");
          image.alt = "Mermaid 다이어그램 " + diagrams;
          image.src = await asData(
            new Blob([new XMLSerializer().serializeToString(root)], {
              type: "image/svg+xml",
            }),
          );
          const figure = document.createElement("figure");
          figure.className = "mv-diagram";
          figure.append(image);
          code.parentElement.replaceWith(figure);
        } catch (error) {
          warn(
            doc,
            "Mermaid 변환 실패 · " +
              String(error.message || error).split("\n")[0],
          );
        }
      }
    }
    const fragment = MdViewer.build(docs, home, key);
    return {
      fragment,
      html: MdViewer.standalone(fragment, home.name),
      entry: home.path,
      documents: docs.length,
      images: cache.size,
      diagrams: docs.reduce(
        (n, d) => n + d.body.querySelectorAll(".mv-diagram").length,
        0,
      ),
      warnings,
    };
  }
  return { convert, isDoc, isImage };
})();
