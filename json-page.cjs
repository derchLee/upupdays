module.exports = (t) => {
  const btn = (id, label = t[id]) =>
    '<button id="' + id + '">' + label + "</button>";
  const panel = (id) =>
    '<div class="jp"><div class="jr"><label for="' +
    id +
    '">' +
    (id === "ja" ? t.input : "B") +
    "</label>" +
    btn(id + "Clear", t.clear) +
    btn(id + "Undo", t.undo) +
    '</div><textarea autocomplete="off" autocapitalize="off" spellcheck="false" id="' +
    id +
    '"></textarea></div>';
  return `<div id="jsonapp"><h1>${t.title}</h1><p>◆ ${t.privacy}</p>
<div class="jr">${btn("edit")}${btn("compare")}</div>
<div class="jr" id="actions">${btn("pretty")}${btn("check")}${btn("mini")}<label>${t.indent} <select id="indent"><option>2</option><option>4</option><option>Tab</option></select></label>${btn("diff")}${btn("sample")}</div>
<div class="jgrid">${panel("ja")}${panel("jb")}<div class="jp"><div class="jr"><label for="output">${t.output}</label>${btn("copy")}</div><textarea readonly spellcheck="false" id="output"></textarea></div></div>
<div id="report" role="status"></div><div id="changes"></div></div>
<script type="application/json" id="jwords">${JSON.stringify(t)}</script>`;
};
