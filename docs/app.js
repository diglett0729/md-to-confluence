"use strict";
const get = (id) => document.getElementById(id);
let inventory = [],
  current,
  revision = 0,
  previewUrl;
// Mermaid has global configuration, so conversions must run one at a time.
let queue = Promise.resolve();
const outputButtons = [get("copy"), get("macro"), get("download")];
function selectFiles(files, folder) {
  const records = [];
  for (const file of files) {
    const path = folder
      ? file.webkitRelativePath.split("/").slice(1).join("/")
      : file.name;
    if (
      !path ||
      path.split("/").some((s) => s.startsWith(".") || s === "node_modules")
    )
      continue;
    if (MdConfluence.isDoc(path) || MdConfluence.isImage(path))
      records.push({
        path,
        flat: !folder,
        readText: () => file.text(),
        readBytes: () => file.arrayBuffer(),
      });
  }
  load(records);
}
function load(records) {
  inventory = records;
  const paths = records
    .filter((f) => MdConfluence.isDoc(f.path))
    .map((f) => f.path)
    .sort();
  get("entry").replaceChildren(
    new Option("자동 선택", ""),
    ...paths.map((p) => new Option(p, p)),
  );
  get("entry").disabled = !paths.length;
  refresh();
}
function refresh() {
  const version = ++revision,
    records = inventory,
    entry = get("entry").value;
  current = null;
  outputButtons.forEach((b) => (b.disabled = true));
  get("issues").hidden = true;
  get("preview").hidden = true;
  get("empty").hidden = false;
  get("empty").textContent = "문서를 준비하고 있습니다…";
  get("status").textContent = "변환 중…";
  queue = queue.then(async () => {
    if (version !== revision) return;
    try {
      const result = await MdConfluence.convert(records, entry, (s) => {
        if (version === revision) get("status").textContent = s;
      });
      if (version !== revision) return;
      current = result;
      get("entry").value = result.entry;
      const old = previewUrl;
      previewUrl = URL.createObjectURL(
        new Blob([result.html], { type: "text/html;charset=utf-8" }),
      );
      get("preview").src = previewUrl;
      if (old) URL.revokeObjectURL(old);
      get("empty").hidden = true;
      get("preview").hidden = false;
      outputButtons.forEach((b) => (b.disabled = false));
      get("status").textContent =
        "문서 " +
        result.documents +
        "개 · 로컬 이미지 " +
        result.images +
        "개 · Mermaid " +
        result.diagrams +
        "개";
      if (result.warnings.length) {
        get("issues").hidden = false;
        get("issues").querySelector("summary").textContent =
          "확인할 항목 " + result.warnings.length + "개";
        get("issues")
          .querySelector("ul")
          .replaceChildren(
            ...result.warnings.map((s) => {
              const li = document.createElement("li");
              li.textContent = s;
              return li;
            }),
          );
      }
    } catch (e) {
      if (version === revision) {
        get("status").textContent = e.message;
        get("empty").textContent = "입력 파일을 다시 선택하세요.";
      }
    }
  });
}
get("folderBtn").onclick = () => get("folder").click();
get("filesBtn").onclick = () => get("files").click();
for (const id of ["folder", "files"])
  get(id).onchange = (e) => {
    if (e.target.files.length)
      selectFiles([...e.target.files], id === "folder");
    e.target.value = "";
  };
get("entry").onchange = refresh;
get("sampleBtn").onclick = () =>
  load(
    window.mdSample.map(({ path, text }) => ({
      path,
      readText: async () => text,
      readBytes: async () => new TextEncoder().encode(text),
    })),
  );
get("copy").onclick = async () => {
  if (!current) return;
  try {
    await navigator.clipboard.writeText(current.fragment);
    get("status").textContent =
      "복사했습니다. Confluence의 HTML 매크로 본문에 붙여 넣으세요.";
  } catch {
    get("copyText").value = current.fragment;
    get("copyDialog").showModal();
    get("copyText").select();
  }
};
function save(content, name) {
  const url = URL.createObjectURL(
    new Blob([content], { type: "text/html;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
get("macro").onclick = () => save(current.fragment, "confluence.macro.html");
get("download").onclick = () => save(current.html, "documents.html");
