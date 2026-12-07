/* Styles for the exported document, isolated from Confluence page styles. */
window.MdViewer = (() => {
  const escape = (text) =>
    String(text).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const css = `
.mdv {--ink:#242c32;--muted:#526168;--line:#dbe3e2;--accent:#126658;--soft:#f4f8f7;color:var(--ink);background:white;font:15px/1.7 "Inter","Malgun Gothic",system-ui,sans-serif;border:1px solid var(--line);border-radius:10px;container-type:inline-size;position:relative;isolation:isolate}
.mdv *, .mdv *::before, .mdv *::after {box-sizing:border-box}
.mdv .mv-controls {display:flex;align-items:center;flex-wrap:wrap;gap:8px;border-bottom:1px solid var(--line);padding:9px 14px;background:var(--soft);border-radius:10px 10px 0 0}
.mdv .mv-controls strong {margin-right:auto;font-size:13px;color:var(--muted)}
.mdv .mv-controls label {font:inherit;font-size:13px;cursor:pointer;user-select:none;padding:3px 9px;border-radius:5px;background:#fff;border:1px solid var(--line);color:var(--ink)}
.mdv > .mv-switch {position:absolute;width:1px;height:1px;opacity:0}
.mdv:has(> .mv-left:focus-visible) .mv-left-label,.mdv:has(> .mv-right:focus-visible) .mv-right-label {outline:2px solid var(--accent)}
.mdv:has(> .mv-left:checked) .mv-left-label,.mdv:has(> .mv-right:checked) .mv-right-label {background:#deeee9;border-color:#a3c9bd}
.mdv .mv-layout {display:grid;grid-template-columns:minmax(135px,19%) minmax(0,1fr);align-items:start;min-height:300px}
.mdv .mv-tree,.mdv .mv-toc {padding:16px 12px;min-width:0;font-size:13px;color:var(--muted);overflow-wrap:anywhere;position:sticky;top:10px;max-height:80vh;overflow:auto}
.mdv .mv-tree {border-right:1px solid var(--line)}
.mdv nav ul {list-style:none;margin:0;padding:0}
.mdv nav li {margin:2px 0;padding:0}
.mdv nav details ul {padding-left:12px;border-left:1px solid var(--line);margin-left:5px}
.mdv nav summary {cursor:pointer;font-weight:650;padding:3px}
.mdv nav a {display:block;color:var(--muted);text-decoration:none;border-radius:4px;padding:3px 7px}
.mdv nav a:hover,.mdv nav a:focus-visible {background:#edf5f1;color:var(--accent)}
.mdv .mv-docs {min-width:0}
.mdv .mv-page {display:grid;grid-template-columns:minmax(0,1fr) minmax(120px,22%);align-items:start}
.mdv .mv-page + .mv-page {border-top:1px solid var(--line)}
@supports selector(:has(:target)) {
 .mdv .mv-page {display:none}
 .mdv .mv-page[data-home] {display:grid}
 .mdv:has(.mv-page:target,.mv-page :target) .mv-page[data-home] {display:none}
 .mdv:has(.mv-page:target,.mv-page :target) .mv-page:is(:target,:has(:target)) {display:grid}
 .mdv:has(> .mv-left:not(:checked)) .mv-layout {grid-template-columns:minmax(0,1fr)}
 .mdv:has(> .mv-left:not(:checked)) .mv-tree,.mdv:has(> .mv-right:not(:checked)) .mv-toc {display:none}
 .mdv:has(> .mv-right:not(:checked)) .mv-page {grid-template-columns:minmax(0,1fr)}
}
.mdv .mv-article {min-width:0;padding:20px clamp(14px,3cqw,42px) 40px;overflow-wrap:anywhere}
.mdv .mv-path {color:var(--muted);font:12px/1.5 ui-monospace,monospace;margin-bottom:16px;overflow-wrap:anywhere}
.mdv .mv-article :is(h1,h2,h3,h4,h5,h6) {color:var(--ink);line-height:1.35;scroll-margin-top:75px;margin:1.3em 0 .5em}
.mdv .mv-article h1 {font-size:1.75em}.mdv .mv-article h2 {font-size:1.35em}
.mdv .mv-page {scroll-margin-top:72px}
.mdv .mv-article a {color:var(--accent);text-decoration:underline;text-underline-offset:2px}
.mdv .mv-article pre {display:block;min-width:0;max-width:100%;overflow-x:auto;white-space:pre;overflow-wrap:normal;word-break:normal;background:#f2f5f5;color:#203b3c;padding:12px 14px;border:1px solid var(--line);border-radius:6px;tab-size:4}
.mdv .mv-article pre code {display:block;width:max-content;min-width:100%;white-space:pre;overflow-wrap:normal;word-break:normal;background:none;padding:0}
.mdv .mv-article :not(pre)>code {background:#edf1f1;border-radius:3px;padding:.08em .28em}
.mdv .mv-article blockquote {margin:1em 0;border-left:3px solid #9cbfb4;padding-left:1em;color:var(--muted)}
.mdv .mv-article img {max-width:100%;height:auto;vertical-align:middle}
.mdv .mv-table {max-width:100%;overflow:auto}
.mdv .mv-article table {border-collapse:collapse}
.mdv .mv-article td,.mdv .mv-article th {padding:5px 9px;border:1px solid var(--line)}
.mdv .mv-article th {background:var(--soft)}
.mdv .mv-article [align="left"] {text-align:left}.mdv .mv-article [align="right"] {text-align:right}.mdv .mv-article [align="center"] {text-align:center}
.mdv .mv-diagram {display:block;margin:1em 0;text-align:center}
.mdv .mv-toc {border-left:1px solid var(--line)}
.mdv .mv-warning {color:#92510b;text-decoration:underline dotted}
.mdv .mv-article .contains-task-list {list-style:none}
@container (max-width:650px) {
 .mdv .mv-layout,.mdv .mv-page {grid-template-columns:minmax(0,1fr)}
 .mdv .mv-tree,.mdv .mv-toc {position:static;max-height:145px;border:none;border-bottom:1px solid var(--line);padding:8px 12px}
 .mdv .mv-toc {grid-row:1}
 .mdv .mv-article {padding:13px}
}
@media print {.mdv .mv-controls,.mdv .mv-switch,.mdv .mv-tree,.mdv .mv-toc {display:none}.mdv .mv-layout,.mdv .mv-docs .mv-page {display:block!important}.mdv .mv-article {padding:0}.mdv .mv-page + .mv-page {break-before:page}}
`;
  function tree(docs) {
    const root = { folders: new Map(), docs: [] };
    for (const doc of docs) {
      let node = root;
      for (const name of doc.path.split("/").slice(0, -1)) {
        if (!node.folders.has(name))
          node.folders.set(name, { folders: new Map(), docs: [] });
        node = node.folders.get(name);
      }
      node.docs.push(doc);
    }
    function branch(node) {
      const folders = [...node.folders].map(
        ([name, child]) =>
          "<li><details open><summary>" +
          escape(name) +
          "</summary>" +
          branch(child) +
          "</details></li>",
      );
      const links = node.docs.map(
        (doc) =>
          '<li><a title="' +
          escape(doc.path) +
          '" href="#' +
          doc.id +
          '">' +
          escape(doc.name) +
          "</a></li>",
      );
      return "<ul>" + links.concat(folders).join("") + "</ul>";
    }
    return branch(root);
  }
  function build(docs, home, key) {
    const pages = docs
      .map((doc) => {
        const depth = Math.min(...doc.headings.map((h) => h.level), 6);
        const toc = doc.headings
          .map(
            (h) =>
              '<li style="margin-inline-start:' +
              Math.min(4, h.level - depth) * 9 +
              'px"><a href="#' +
              h.id +
              '">' +
              escape(h.text) +
              "</a></li>",
          )
          .join("");
        return (
          '<section class="mv-page" id="' +
          doc.id +
          '"' +
          (doc === home ? ' data-home=""' : "") +
          '><article class="mv-article"><div class="mv-path">' +
          escape(doc.path) +
          "</div>" +
          doc.body.innerHTML +
          '</article><nav class="mv-toc" aria-label="현재 문서 목차"><strong>목차</strong>' +
          (toc ? "<ul>" + toc + "</ul>" : "<p>제목 없음</p>") +
          "</nav></section>"
        );
      })
      .join("");
    const active = (selector, id) =>
      selector + ' .mv-tree a[href="#' + id + '"]';
    const selected =
      [
        active(".mdv:not(:has(.mv-page:target,.mv-page :target))", home.id),
        ...docs.map((doc) =>
          active(
            ".mdv:has(#" + doc.id + ":target,#" + doc.id + " :target)",
            doc.id,
          ),
        ),
      ].join(",") + "{background:#e5f1eb;color:#155b46;font-weight:650}";
    return (
      "<style>" +
      css +
      selected +
      '</style><div class="mdv"><input type="checkbox" class="mv-switch mv-left" id="' +
      key +
      '-left" checked><input type="checkbox" class="mv-switch mv-right" id="' +
      key +
      '-right" checked><div class="mv-controls"><strong>문서 ' +
      docs.length +
      '개</strong><label class="mv-left-label" for="' +
      key +
      '-left">파일 탐색</label><label class="mv-right-label" for="' +
      key +
      '-right">목차</label></div><div class="mv-layout"><nav class="mv-tree" aria-label="파일 탐색">' +
      tree(docs) +
      '</nav><div class="mv-docs">' +
      pages +
      "</div></div></div>"
    );
  }
  function standalone(fragment, title) {
    return (
      '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
      escape(title) +
      "</title><style>body{margin:0;padding:clamp(4px,1.5vw,20px);background:#f5f7f6}</style></head><body>" +
      fragment +
      "</body></html>"
    );
  }
  return { build, standalone, escape };
})();
