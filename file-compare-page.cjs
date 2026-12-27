module.exports = (t, link, faq) => {
 t={...t,unsupported:faq.unsupported};
  const btn = (id, label = t[id]) =>
    '<button id="' + id + '">' + label + "</button>";
  const check = (id) =>
    '<label><input type="checkbox" id="' + id + '">' + t[id] + "</label>";
  const panel = (i) => `<div class="fcbox" id="panel${i}">
 <div class="fcbar"><strong>${i ? "B · " + t.revised : "A · " + t.original}</strong>${btn("pick" + i, "＋ " + t.choose)}${btn("clear" + i, t.clear)}</div>
 <input type="file" hidden id="file${i}" multiple>
 <div class="fcmeta"><span id="name${i}"></span><select id="enc${i}" aria-label="${t.encoding} ${i ? "B" : "A"}"><option value="auto">${t.auto}</option><option>UTF-8</option><option>UTF-16LE</option><option>UTF-16BE</option><option>GB18030</option></select></div>
 <div class="fcwarning" id="warning${i}" role="alert" hidden></div>
 <textarea id="text${i}" aria-label="${i ? t.revised : t.original}" autocomplete="off" spellcheck="false" wrap="off" placeholder="${t.drop}"></textarea>
 </div>`;
  return `<div id="fc"><h1>${t.title}</h1><p>${t.desc}</p>
 <div id="fcinput">
 <div id="formats"><div><strong>${faq.formats}</strong> TXT, LOG, MD, CSV, TSV, JSON, XML, YAML, INI, CFG, HTML, CSS, JS, TS, Python, Java, SQL …</div>
 <div><strong>${faq.bytes}</strong> PDF, Word, Excel, PowerPoint, PNG, JPG, ZIP …</div></div>
 <div class="fcbar"><b>${t.rules}</b>${["leading", "trailing", "blank", "fold", "strict"].map(check).join("")}${btn("reset")}</div>
 <div class="fcpanels">${panel(0)}${panel(1)}</div>
 <div class="fcbar">${btn("compare", "⇄ " + t.compare)}${btn("swap", "⇆ " + t.swap)}${btn("sample")}${btn("clear", t.clear + " A + B")}${check("byte")}<a href="${link("tools/json/")}">${t.json} ↗</a></div>
 </div><div role="status" id="fcstatus"></div><button hidden id="cancel">${t.cancel}</button>
 <div id="fcresult" hidden>
 <div class="fcbar">${btn("edit", "← " + t.edit)}<strong id="summary"></strong></div>
 <div class="fcbar" id="filesummary"></div>
 <div id="reading"><div class="fcbar">${btn("prev", "↑ " + t.prev)}<b id="position"></b>${btn("next", "↓ " + t.next)}${check("context")}${check("wrap")}${btn("unified")}${btn("full")}</div>
 <div id="viewport" tabindex="0" aria-label="${t.title}"></div></div>
 </div><script id="fcwords" type="application/json">${JSON.stringify(t)}</script></div>`;
};
