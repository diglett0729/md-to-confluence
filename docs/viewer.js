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
  const themes = [
    { name: "teal", label: "청록", color: "#126658" },
    { name: "blue", label: "파랑", color: "#2359ad" },
    { name: "violet", label: "보라", color: "#6844ac" },
    { name: "rose", label: "장미", color: "#ad365f" },
    { name: "amber", label: "황토", color: "#8b530b" },
  ];
  const css = `
.mdv {--ink:#242c32;--muted:#526168;--line:#dbe3e2;--accent:${themes[0].color};--accent-wash:color-mix(in srgb,var(--accent) 12%,white);--accent-line:color-mix(in srgb,var(--accent) 40%,white);--soft:#f4f8f7;display:flex;flex-direction:column;color:var(--ink);background:white;font:15px/1.7 "Inter","Malgun Gothic",system-ui,sans-serif;border:1px solid var(--line);border-radius:10px;position:relative;isolation:isolate}
.mdv *, .mdv *::before, .mdv *::after {box-sizing:border-box}
.mdv .mv-viewport {container-type:inline-size;flex:1}
.mdv .mv-layout {--tree-width:minmax(135px,19%);--toc-width:minmax(120px,18%);display:grid;grid-template-columns:var(--tree-width) minmax(0,1fr) var(--toc-width);grid-template-areas:"tree docs toc";align-items:start;min-height:300px}
.mdv .mv-layout:has(>.mv-tree>details:not([open])) {--tree-width:48px}
.mdv .mv-layout:has(>.mv-toc>details:not([open])) {--toc-width:48px}
.mdv .mv-tree,.mdv .mv-toc {min-width:0;font-size:13px;color:var(--muted);overflow-wrap:anywhere;position:sticky;top:10px}
.mdv .mv-tree {grid-area:tree;border-right:1px solid var(--line)}
.mdv .mv-toc {grid-area:toc;border-left:1px solid var(--line)}
.mdv .mv-panel>summary,.mdv .mv-settings>summary {list-style:none;cursor:pointer;user-select:none}
.mdv :is(.mv-panel,.mv-settings)>summary::-webkit-details-marker {display:none}
.mdv .mv-panel>summary {display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 7px 0 12px;min-height:44px;color:var(--ink);font-weight:650}
.mdv .mv-toc .mv-panel>summary {flex-direction:row-reverse;padding:0 12px 0 7px}
.mdv .mv-panel:not([open])>summary {justify-content:center;padding:0}
.mdv .mv-panel:not([open]) .mv-panel-title {display:none}
.mdv .mv-panel>summary:focus-visible,.mdv .mv-settings>summary:focus-visible {outline:2px solid var(--accent);outline-offset:-3px}
.mdv .mv-panel-toggle {width:30px;height:30px;flex:none;display:grid;place-items:center;border-radius:5px;color:var(--muted)}
.mdv .mv-panel>summary:is(:hover,:focus-visible) .mv-panel-toggle {color:var(--accent);background:var(--accent-wash)}
.mdv .mv-panel-icon {width:18px;height:15px;position:relative;border:1.5px solid;border-radius:3px}
.mdv .mv-toc .mv-panel-icon {transform:scaleX(-1)}
.mdv .mv-panel-icon::before {content:"";position:absolute;inset:0 auto 0 4px;border-left:1.5px solid}
.mdv .mv-panel-icon::after {content:"";position:absolute;top:4px;right:2px;width:5px;height:5px;border:solid;border-width:0 0 1.5px 1.5px;transform:rotate(45deg)}
.mdv .mv-panel:not([open]) .mv-panel-icon::after {transform:rotate(225deg)}
.mdv .mv-panel-body {padding:0 9px 10px;max-height:calc(80vh - 44px);overflow:auto}
.mdv .mv-panel-body p {margin:2px 7px}
.mdv nav ul {list-style:none;margin:0;padding:0}
.mdv nav li {margin:2px 0;padding:0}
.mdv .mv-tree li details>ul {padding-left:12px;border-left:1px solid var(--line);margin-left:5px}
.mdv nav summary {cursor:pointer;font-weight:650;padding:3px}
.mdv nav a {display:block;color:var(--muted);text-decoration:none;border-radius:4px;padding:3px 7px}
.mdv nav a:hover,.mdv nav a:focus-visible {background:var(--accent-wash);color:var(--accent)}
.mdv .mv-docs {grid-area:docs;min-width:0}
.mdv .mv-page + .mv-page {border-top:1px solid var(--line)}
.mdv .mv-outline:not([data-home]),.mdv .mv-toc .mv-toc-repeat {display:none}
@supports selector(:has(:target)) {
 .mdv .mv-page {display:none}
 .mdv .mv-page[data-home],.mdv .mv-page:is(:target,:has(:target)) {display:block}
 .mdv:has(.mv-page:target,.mv-page :target) .mv-page[data-home]:not(:target,:has(:target)),.mdv:has(.mv-page:target,.mv-page :target) .mv-outline[data-home] {display:none}
}
.mdv .mv-article {min-width:0;padding:20px clamp(14px,3cqw,42px) 64px;overflow-wrap:anywhere}
.mdv .mv-path {color:var(--muted);font:12px/1.5 ui-monospace,monospace;margin-bottom:16px;overflow-wrap:anywhere}
.mdv .mv-article :is(h1,h2,h3,h4,h5,h6) {color:var(--ink);line-height:1.35;scroll-margin-top:75px;margin:1.3em 0 .5em;position:relative;isolation:isolate}
.mdv .mv-heading-anchor {position:absolute;inset:0 auto auto 0;width:1px;height:1px;scroll-margin-top:75px}
.mdv .mv-article :is(h1,h2,h3,h4,h5,h6):target::before,.mdv .mv-article :is(h1,h2,h3,h4,h5,h6):has(>.mv-heading-anchor:target)::after {content:"";position:absolute;inset:-.14em -.28em;z-index:-1;border-inline-start:3px solid var(--accent);border-radius:4px;background:var(--accent-wash);pointer-events:none;animation:mdv-heading-flash 1s ease-out both}
@keyframes mdv-heading-flash {0%,65% {opacity:1}100% {opacity:0}}
@media (prefers-reduced-motion:reduce) {
 .mdv .mv-article :is(h1,h2,h3,h4,h5,h6):target::before,.mdv .mv-article :is(h1,h2,h3,h4,h5,h6):has(>.mv-heading-anchor:target)::after {animation-timing-function:steps(1,end)}
}
.mdv .mv-article h1 {font-size:1.75em}.mdv .mv-article h2 {font-size:1.35em}
.mdv .mv-page {scroll-margin-top:72px}
.mdv .mv-article a {color:var(--accent);text-decoration:underline;text-underline-offset:2px}
.mdv .mv-article pre {display:block;min-width:0;max-width:100%;overflow-x:auto;white-space:pre;overflow-wrap:normal;word-break:normal;background:#f2f5f5;color:#203b3c;padding:12px 14px;border:1px solid var(--line);border-radius:6px;tab-size:4}
.mdv .mv-article pre code {display:block;width:max-content;min-width:100%;white-space:pre;overflow-wrap:normal;word-break:normal;background:none;padding:0}
.mdv .mv-article :not(pre)>code {background:#edf1f1;border-radius:3px;padding:.08em .28em}
.mdv .mv-article blockquote {margin:1em 0;border-left:3px solid var(--accent-line);padding-left:1em;color:var(--muted)}
.mdv .mv-article img {max-width:100%;height:auto;vertical-align:middle}
.mdv .mv-table {max-width:100%;overflow:auto}
.mdv .mv-article table {border-collapse:collapse}
.mdv .mv-article td,.mdv .mv-article th {padding:5px 9px;border:1px solid var(--line)}
.mdv .mv-article th {background:var(--soft)}
.mdv .mv-article [align="left"] {text-align:left}.mdv .mv-article [align="right"] {text-align:right}.mdv .mv-article [align="center"] {text-align:center}
.mdv .mv-diagram {display:block;margin:1em 0;text-align:center}
.mdv .mv-warning {color:#92510b;text-decoration:underline dotted}
.mdv .mv-article .contains-task-list {list-style:none}
.mdv .mv-settings {position:sticky;bottom:12px;z-index:2;width:max-content;margin:-44px 12px 12px auto;color:var(--ink)}
.mdv .mv-settings>summary {display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--accent);color:white;box-shadow:0 3px 12px #1c312d30}
.mdv .mv-settings>summary:hover {filter:brightness(.9)}
.mdv .mv-settings>summary:focus-visible {outline-color:white}
.mdv .mv-settings-icon {display:grid;gap:5px;width:19px}
.mdv .mv-settings-icon span {position:relative;height:1.5px;border-radius:2px;background:currentColor}
.mdv .mv-settings-icon span::after {content:"";position:absolute;top:-2px;left:4px;width:5px;height:5px;border-radius:50%;background:currentColor}
.mdv .mv-settings-icon span:nth-child(2)::after {left:auto;right:4px}
.mdv .mv-theme-panel {position:absolute;inset:auto 0 calc(100% + 8px) auto;width:max-content;padding:11px 14px 13px;border:1px solid var(--line);border-radius:8px;background:white;box-shadow:0 6px 24px #1c312d22}
.mdv .mv-theme-panel fieldset {margin:0;padding:0;border:0;min-width:0}
.mdv .mv-theme-panel legend {padding:0 0 8px;font-size:13px;font-weight:650}
.mdv .mv-theme-options {display:flex;gap:8px}
.mdv .mv-theme-options input {appearance:none;display:block;width:28px;height:28px;margin:0;border:0;border-radius:50%;background:var(--swatch);color:white;cursor:pointer}
.mdv .mv-theme-options input:checked {box-shadow:inset 0 0 0 3px white;outline:1px solid var(--swatch)}
.mdv .mv-theme-options input:focus-visible {outline:2px solid var(--swatch);outline-offset:2px}
@container (max-width:650px) {
 .mdv .mv-layout {grid-template-columns:minmax(0,1fr);grid-template-areas:"tree" "toc" "docs"}
 .mdv .mv-tree,.mdv .mv-toc {position:static;border:0;border-bottom:1px solid var(--line)}
 .mdv .mv-panel-body {max-height:120px}
 .mdv .mv-article {padding:13px 13px 64px}
}
@media print {.mdv .mv-settings,.mdv .mv-tree,.mdv .mv-toc {display:none}.mdv,.mdv .mv-layout,.mdv .mv-docs .mv-page {display:block!important}.mdv .mv-article {padding:0}.mdv .mv-page + .mv-page {break-before:page}}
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
  function panel(kind, label, body) {
    return `<nav class="mv-${kind}" aria-label="${label}"><details class="mv-panel" open>
      <summary aria-label="${label} 접기/펼치기" title="${label} 접기/펼치기">
        <span class="mv-panel-title" aria-hidden="true">${label}</span>
        <span class="mv-panel-toggle" aria-hidden="true"><span class="mv-panel-icon"></span></span>
      </summary><div class="mv-panel-body">${body}</div></details></nav>`;
  }
  function outline(doc, home) {
    const depth = Math.min(...doc.headings.map((h) => h.level), 6);
    const links = doc.headings.map((h) => {
      const indent = Math.min(4, h.level - depth) * 9;
      const text = escape(h.text);
      return `<li style="margin-inline-start:${indent}px"><a href="#${h.id}">${text}</a><a class="mv-toc-repeat" href="#${h.id}-toc">${text}</a></li>`;
    });
    const body = links.length ? `<ul>${links.join("")}</ul>` : "<p>제목 없음</p>";
    return `<div class="mv-outline" data-doc="${doc.id}"${doc === home ? ' data-home=""' : ""}>${body}</div>`;
  }
  function settings(key) {
    const swatches = themes.map(({ name, label }, i) =>
      `<input class="mv-theme-${name}" type="radio" name="${key}-theme" aria-label="${label}" title="${label}"${i === 0 ? " checked" : ""}>`,
    );
    return `<details class="mv-settings">
      <summary aria-label="UI 설정" title="UI 설정"><span class="mv-settings-icon" aria-hidden="true"><span></span><span></span><span></span></span></summary>
      <div class="mv-theme-panel"><fieldset><legend>테마 색상</legend><div class="mv-theme-options">${swatches.join("")}</div></fieldset></div>
    </details>`;
  }
  function build(docs, home, key) {
    const pages = docs.map((doc) => `<section class="mv-page" id="${doc.id}"${doc === home ? ' data-home=""' : ""}>
      <article class="mv-article"><div class="mv-path">${escape(doc.path)}</div>${doc.body.innerHTML}</article></section>`);
    const outlines = docs.map((doc) => outline(doc, home));
    const active = (selector, id) => `${selector} .mv-tree a[href="#${id}"]`;
    const activePage = (id) => `.mdv:has(#${id}:target,#${id} :target)`;
    const selected = [
      active(".mdv:not(:has(.mv-page:target,.mv-page :target))", home.id),
      ...docs.map((doc) => active(activePage(doc.id), doc.id)),
    ].join(",") + "{background:var(--accent-wash);color:var(--accent);font-weight:650}";
    const visibleOutlines = docs.map(({ id }) => `${activePage(id)} .mv-outline[data-doc="${id}"]{display:block}`);
    // Switching fragment IDs lets the same TOC entry restart the CSS animation.
    const repeatLinks = docs.flatMap(({ headings }) => headings.map(({ id }) => {
      const selector = `.mdv:has(#${id}:target) .mv-toc a`;
      return `${selector}[href="#${id}"]{display:none}${selector}[href="#${id}-toc"]{display:block}`;
    }));
    const colors = themes.map(({ name, color }) =>
      `.mdv .mv-theme-${name}{--swatch:${color}}.mdv:has(>.mv-settings .mv-theme-${name}:checked){--accent:${color}}`,
    );
    return `<style>${css}${[selected, ...visibleOutlines, ...repeatLinks, ...colors].join("\n")}</style>
      <div class="mdv"><div class="mv-viewport"><div class="mv-layout">
        ${panel("tree", "파일 탐색", tree(docs))}${panel("toc", "목차", outlines.join(""))}
        <div class="mv-docs">${pages.join("")}</div>
      </div></div>${settings(key)}</div>`;
  }
  function standalone(fragment, title) {
    return (
      '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
      escape(title) +
      "</title><style>body{margin:0;padding:clamp(4px,1.5vw,20px);background:#f5f7f6;min-height:100vh;box-sizing:border-box;display:flex;flex-direction:column}.mdv{flex:1}</style></head><body>" +
      fragment +
      "</body></html>"
    );
  }
  return { build, standalone, escape };
})();
