const fs = require("fs"),
  vm = require("vm"),
  path = require("path");
process.chdir(__dirname);
const out = process.env.UPUPDAYS_OUT || (path.basename(__dirname)==="upupdays-src" ? "../upupdays" : "dist"),
  base = "https://upupdays.com/";
const read = (f) => fs.readFileSync(f, "utf8");
const put = (f, s) => {
  fs.mkdirSync(path.dirname(out + "/" + f), { recursive: true });
  fs.writeFileSync(out + "/" + f, s);
};
if (path.resolve(out) === __dirname) throw new Error("Choose a separate output directory");
for (const image of fs.readdirSync("social").filter(name=>name.endsWith(".png"))) {
  put("social/"+image, fs.readFileSync("social/"+image));
}
const a = read("app.js");
const ctx = {
  document: { body: { dataset: {} }, querySelector: () => ctx.decor },
  decor: {},
  location: { hash: "" },
};
const run = (s) => vm.runInNewContext(s, ctx);
run(
  ["mocha","cafe", "mine", "reef", "locales", "seo", "five", "arcade", "puzzles"]
    .map((x) => read(x + ".js"))
    .join("\n;") +
    "\n" +
    a.split("let f =")[0] +
    "let lang,L;" +
    a.slice(a.indexOf("const data ="), a.indexOf("const dialog")),
);
const { keys, data, art, svg, star, locales, seo } = run(
  "({keys,data,art,svg,star,locales,seo})",
);
const extra = run("additions");
for (const [k, c, pic] of extra) {
  data.push(["", "", c]);
  art.push(pic);
}
const langs = Object.keys(locales),
  urlList = [];
const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const css = read("index.html")
  .split("<style>")[1]
  .split("</style>")[0]
  .replaceAll("section button", "section a")
  .replaceAll("button.active", "a.active");
put("site.css", css + read("extra.css"));
for (const f of [
  "file-compare-diff.js","file-compare-core.js","file-compare-ui.js","file-compare-view.js","file-compare.css",
  "tools-qa.css",
  "json-core.js","json-lint.js","json-ui.js","json.css",
  "config.js",
  "storage.js",
  "analytics.js",
  "locales.js",
  "client.js",
  "games.js",
  "five.js",
  "play.js",
  "powers.js",
  "mocha.js",
  "cafe.js",
  "mine.js",
  "reef.js",
  "puzzles.js",
  "arcade.js",
  "robots.txt",
  "favicon.svg",
  "favicon.ico",
  "apple-touch-icon.png",
])
  put(f, fs.readFileSync(f));
const prefix = (l) => (l === "en" ? "" : l + "/");
const gamePaths = keys.map((k) => "games/" + k.replaceAll("_", "-") + "/");
const tools = data.slice(0, 4).map((x) => "tools/" + x[3] + "/");
const localTools=["json","file-compare"].map(slug=>({slug,path:"tools/"+slug+"/",words:require("./"+slug+"-i18n.cjs"),page:require("./"+slug+"-page.cjs")}));
const routes = [
  "",
  "games/",
  "tools/",
  "guides/",
  "games/daily/",
  ...gamePaths,
  ...tools,
  ...localTools.map(x=>x.path),
];
for (const l of langs) {
  const t = seo[l].split("|"),
    L = locales[l];
  if (t.length !== 32) throw Error(l + t.length);
  const games = run(
    'lang="' +
      l +
      '";L=locales[lang];keys.slice(0,7).map((key,i)=>[titleFor(i),i===0?L[16]:i<4?words()[i*2-1]:copy()[2*i-7]])',
  );
  const rules = require("./rules.cjs")[l].split("|");
  const more = run("gameText[lang]").split("|");
  for (let i = 0; i < 5; i++) games.push(more.slice(3 * i, 3 * i + 2));
  const ext = run("extras[lang]").split("|");
  games[7][1] = ext[0];
  rules[1] = run("railCopy[lang]").split("|")[1];
  rules[7] = ext[1];
  const cafe = run("cafeCopy[lang]").split("|");
  games[10][1]=cafe[2]; rules[10]=cafe[3];
  const mocha=run("mochaWords[lang]").split("|");
  games[3][1]=mocha[0];rules[3]=mocha[1];t[21]=mocha[2];
  const perGame = [
    ext[28] + " ×1",
    "",
    ext[30] + " → ★",
    "",
    ext[20] + " ✦",
    ext[20] + " · " + ext[32],
    ext[20] + " →",
    "",
    ext[23] + " ×0.3",
    ext[21] + " ×24",
    "",
    ext[24] + " ×3 → +3 🪙",
    "🔥 UTC",
  ];
  for (let i = 0; i < perGame.length; i++)
    if (perGame[i]) rules[i] += "  ·  " + perGame[i];
  if (l === "zh") {
    rules[7] +=
      " ✦ 表示尚未达标。每层 9 种物品分别达到目标数量，自动进入下一海域，不消耗金币。";
    rules[11] += " 相邻切割间隔低于 1.25 秒时，每连切三次另奖 3 金币。";
    rules[12] += " 连续完成每日题可累计连胜天数。";
  }
  const {ui,rows}=require("./guides.cjs")(l);
  const paths=[...gamePaths,"games/daily/"], names=[...games.map(x=>x[0]),t[4]];
  const related=[[2,5,12],[7,8,11],[0,10,5],[10,7,2],[12,5,6],[6,4,2],[5,4,12],[1,3,8],[1,9,11],[8,11,5],[3,2,0],[9,1,8],[4,5,6]];
  const tip = (i) =>
    i === 10 ? cafe[4] : i === 7 ? ext[2] : i >= 7 ? more[(i - 7) * 3 + 2] : t[18 + i];
  for (const route of routes) {
    const current=localTools.find(x=>x.path===route),jt=localTools[0].words(l),ft=localTools[1].words(l),json=current?.slug==="json",fc=current?.slug==="file-compare";
    const idx = routes.indexOf(route),
      daily = idx === 4,
      tool = tools.indexOf(route),
      g = current || tool >= 0 ? -1 : daily ? 4 : idx - 5,
      playing = g >= 0;
    const id = current ? "tool_"+current.slug :
      tool >= 0
        ? "tool_" + data[tool][3]
        : ["home", "games", "tools", "guides", "daily"][idx] || keys[g];
    const full = prefix(l) + route,
      root = "../".repeat(full.split("/").length - 1) || "./";
    const url = base + full,
      link = (p) => root + prefix(l) + p;
    const gi=daily?12:g, guide=rows[gi];
    const title = current ? current.words(l).title : tool >= 0 ? data[tool][0]+" – "+L[8]
      : daily ? guide[0]+" · 4×4" : playing ? names[gi]+" – "+guide[0] : idx===3 ? ui[0] : t[[0,2,1][idx]];
    const desc = current ? current.words(l).desc : tool >= 0 ? run("toolCopy."+l).split("|")[tool]
      : playing ? names[gi]+" · "+(daily?guide[1]:games[g][1])+" "+(daily?guide[3]:g===7?tip(g):g===10?cafe[3]:g===3?mocha[1]:guide[1])
      : idx===3 ? ui[1] : t[[28,27,26][idx]];
    const mainTitle = esc(title + " | UpUpDays"),
      pic = base + "social/" + (playing ? keys[g] : "home") + ".png";
    const nav = (p, k, label) =>
      '<a data-key="' + k + '" href="' + link(p) + '">' + esc(label) + "</a>";
    const crumbs = [
      ["", "UpUpDays"],
      ...(current || tool >= 0 ? [["tools/", L[8]]] : playing ? [["games/", L[9]]] : []),
      ...(idx ? [[route, title]] : []),
    ];
    const schema = [
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map(([p, name], i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          item: base + prefix(l) + p,
        })),
      },
    ];
    const indices = data
      .map((_, i) => i)
      .filter(
        (i) => idx === 0 || (idx === 2 && i < 4) || (idx === 1 && i >= 4),
      );
    if (idx===0||idx===2) indices.splice(4,0,-1,-2);
    if(current) schema.push({"@type":"WebApplication",name:title,description:desc,url,inLanguage:l,applicationCategory:"DeveloperApplication",operatingSystem:"Any"});
    else if (tool >= 0)
      schema.push({
        "@type": "SoftwareApplication",
        name: data[tool][0],
        description: desc,
        url,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: ["Web", "Mobile", "macOS", "Chrome"][tool],
      });
    else if (playing)
      schema.push({
        "@type": "VideoGame",
        name: title,
        description: desc,
        url,
        image: pic,
        genre: guide[0],
        gamePlatform: "Web Browser",
        isAccessibleForFree: true,
        inLanguage: l,
        playMode: "https://schema.org/SinglePlayer",
      });
    else
      schema.push({
        "@type": "CollectionPage",
        name: title,
        url,
        inLanguage: l,
        description: desc,
        mainEntity: {
          "@type": "ItemList",
          itemListElement: (idx === 3
            ? paths.map((p) => base + prefix(l) + p)
            : indices.map((i) =>
                i < 0 ? base+prefix(l)+localTools[-1-i].path : i < 4
                  ? base + prefix(l) + tools[i]
                  : base + prefix(l) + gamePaths[i - 4],
              )
          ).map((url, i) => ({ "@type": "ListItem", position: i + 1, url })),
        },
      });
    if (!idx)
      schema.push({
        "@type": "WebSite",
        name: "UpUpDays",
        url: base,
        publisher: {
          "@type": "Organization",
          name: "UpUpDays",
          url: base,
          logo: base + "apple-touch-icon.png",
        },
      });
    const card = (i) => {
      if(i===-2)return `<a class="card" data-feature="tool" data-key="file-compare" href="${link(localTools[1].path)}"><div class="art" style="background:#ffdfa6"><svg viewBox="0 0 360 200" aria-hidden="true"><g stroke="#22221f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="84" y="42" width="88" height="128" rx="12" fill="#222"/><rect x="196" y="42" width="88" height="128" rx="12" fill="#222"/><rect x="78" y="36" width="88" height="128" rx="12" fill="#fffaf1"/><rect x="190" y="36" width="88" height="128" rx="12" fill="#fffaf1"/><path d="M96 62h49m-49 17h31m-31 61h44m68-78h49m-49 17h31m-31 61h44"/><rect x="90" y="95" width="63" height="28" rx="6" fill="#ffa19a"/><rect x="202" y="95" width="63" height="28" rx="6" fill="#89e3b2"/><path d="M114 109h15m97 0h15m-8-8v16"/></g></svg><span class="tag">${L[8]}</span></div><div class="info"><div class="row"><strong>${ft.title}</strong><span>↗</span></div><p>${ft.desc}</p></div></a>`;
      if(i===-1)return `<a class="card" data-feature="tool" data-key="json" href="${link("tools/json/")}"><div class="art" style="background:#bfeade"><svg viewBox="0 0 360 200" aria-hidden="true"><g stroke="#22221f" stroke-width="4"><rect x="105" y="41" width="164" height="129" rx="18" fill="#22221f"/><rect x="98" y="34" width="164" height="129" rx="18" fill="#fffaf1"/><path d="M98 65H262"/><circle cx="118" cy="50" r="5" fill="#ffdb51"/><path d="M160 81Q144 81 144 99Q144 114 130 114Q144 114 144 129Q144 146 160 146M200 81Q216 81 216 99Q216 114 230 114Q216 114 216 129Q216 146 200 146" fill="none" stroke-width="7"/><path d="M167 114l10 10 18-23" fill="none" stroke="#268060" stroke-width="7"/></g></svg><span class="tag">${L[8]}</span></div><div class="info"><div class="row"><strong>${jt.title}</strong><span>↗</span></div><p>${jt.desc}</p></div></a>`;
      const tool = i < 4,
        [name, tag, c, key] = data[i],
        j = i - 4;
      return `<a class="card" data-feature="${tool ? "tool" : "game"}" data-key="${key || keys[j]}" ${tool ? "" : 'data-game-index="' + j + '"'} href="${tool ? link(tools[i]) : link(gamePaths[j])}"><div class="art" style="background:${c}">${svg('<g transform="translate(180 100)"><ellipse cy="73" rx="76" ry="7" fill="#0001" stroke="none"/><g transform="translate(107 -41)">' + star + '</g><g transform="translate(-110 40) scale(.7)">' + star + "</g>" + art[i] + "</g>")}<span class="tag">${tool ? (i === 1 ? L[8] : tag) : L[9]}</span></div><div class="info"><div class="row"><strong>${esc(tool ? name : games[j][0])}</strong><span>${tool ? "↗" : "▶"}</span></div><p>${esc(tool ? L[12 + i] + (i === 2 ? " " + L[18] : "") : games[j][1])}</p></div></a>`;
    };
    const faq=current && require("./tools-qa.cjs")(l,current.slug);
    if(faq) schema.push({
      "@type":"FAQPage","@id":url+"#faq",inLanguage:l,
      mainEntity:faq.questions.map(({name,answer})=>({"@type":"Question",name,acceptedAnswer:{"@type":"Answer",text:answer}}))
    });
    const faqHtml=faq ? `<div id="faq"><h2>${esc(title)} · ${esc(faq.heading)}</h2>
    ${faq.questions.map(({name,answer},i)=>`<details data-key="faq_${id}_${i+1}"><summary>${esc(name)}</summary><p>${esc(answer)}</p></details>`).join("")}</div>` : "";
    const scripts = [
      "locales",
      "config",
      "storage",
      "analytics",
      "client",
      ...(fc?["file-compare-diff","file-compare-core","file-compare-view","file-compare-ui"]:[]),
      ...(json?["json-core","json-lint","json-ui"]:[]),
      ...(playing
        ? [
            ...(g === 1 ? ["mine"] : []),
            "arcade",
            "five",
            "puzzles",
            "reef",
            "powers",
            ...(g === 3 ? ["mocha"] : []),
            ...(g === 10 ? ["cafe"] : []),
            ...(g > 7 ? ["play"] : []),
            "games",
          ]
        : []),
    ];
    const html = `<!doctype html><html lang="${l === "zh" ? "zh-Hans" : l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${mainTitle}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">
${[...langs, "x-default"].map((x) => '<link rel="alternate" hreflang="' + (x === "zh" ? "zh-Hans" : x) + '" href="' + base + prefix(x === "x-default" ? "en" : x) + route + '">').join("\n")}
<meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:title" content="${mainTitle}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${pic}"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": schema })}</script>
<link rel="stylesheet" href="${root}site.css?v=guide18"><link rel="icon" href="${root}favicon.ico"><link rel="icon" href="${root}favicon.svg"><link rel="apple-touch-icon" href="${root}apple-touch-icon.png">${current?'<link rel="stylesheet" href="'+root+current.slug+'.css?v=faq1"><link rel="stylesheet" href="'+root+'tools-qa.css?v=1">':''}</head>
<body data-route="${id}" data-page="${id}_${l}" data-label="${esc(title)} (${l})" data-lang="${l}" ${playing ? 'data-game="' + keys[g] + '"' : ""} ${daily ? 'data-daily="1"' : ""}>
<header><a class="logo" data-key="brand_home" href="${link("")}"><img width="38" height="38" src="${root}favicon.svg" alt="">UpUpDays</a>
<nav>${nav("guides/", "nav_guides", t[3])}<select id="lang" data-key="language" aria-label="${L[23]}"><option value="auto">${t[31]}</option>${langs.map((x) => '<option data-url="' + root + prefix(x) + route + '" value="' + x + '" ' + (x === l ? "selected" : "") + ">" + locales[x][0] + "</option>").join("")}</select>${idx < 3 ? '<button id="random" data-key="random" class="pill">' + L[4] + " ↗</button>" : ""}</nav></header>
<a id="suggest" data-key="language_suggest" hidden></a>
${idx ? '<nav class="crumb">' + crumbs.map(([p, name], i) => (p === route ? esc(name) : nav(p, "crumb_" + i, name))).join(" / ") + "</nav>" : ""}
${current ? current.page(current.words(l),link,faq)+faqHtml :
  tool >= 0
    ? `<div class="reading"><h1>${esc(data[tool][0])}</h1><p>${L[12 + tool]}</p><h2>${t[30]}</h2><p>${esc(desc)}</p><br><a class="pill" target="_blank" rel="noopener" data-key="outbound_${data[tool][3]}" href="https://${data[tool][3]}.upupdays.com/">${tool === 2 ? L[18] : t[10]} ↗</a><h2>${t[7]}</h2><div class="related">${tools.map((p, j) => (j === tool ? "" : nav(p, "related_" + data[j][3], data[j][0]))).join("")}</div></div>`
    : playing
      ? `<div id="play" class="heading"><h1>${esc(title)}</h1></div>
<p class="rule-note">${daily?t[25]:games[g][1]} <a href="#guide" data-key="guide_jump_${id}">${ui[5]} ↓</a></p><dialog><a id="close" data-key="exit_game" href="${link("games/")}" aria-label="${L[24]}">×</a><div id="content"></div></dialog><div id="records"></div>
<div class="reading gameGuide" id="guide">
<h2>${esc(names[gi])} · ${ui[2]}</h2><p>${rules[gi]}</p>
<h3>${ui[3]}</h3><p>${guide[1]}</p>
<h3 data-key="tip_${id}">${t[6]}</h3><p>${daily?tip(4):tip(g)}</p>
<h2>${ui[4]}</h2>
<details data-key="help_${id}"><summary>${guide[2]}</summary><p>${guide[3]}</p></details>
<details data-key="faq_${id}"><summary>${t[8]}</summary><p>${ui[7]}</p></details>
<a href="#play" data-key="guide_return_${id}">↑ ${ui[6]}</a>
<h2>${t[7]}</h2><div class="related">${related[gi].map(j=>nav(paths[j],"related_"+(keys[j]||"daily"),names[j])).join("")}${nav("guides/","guide_all",ui[8])}${nav("games/","back_games",L[9])}</div></div>`
      : `<main><div id="decor">${ctx.decor.innerHTML}</div><h1>${idx ? esc(title) : L[1] + "<br><em>" + L[2] + "</em>"}</h1><p>${esc(desc)}</p></main>
<section><nav id="tabs">${["", "tools/", "games/"].map((p, i) => '<a id="nav-' + ["home", "tools", "games"][i] + '" data-key="filter_' + i + '" class="' + (p === route ? "active" : "") + '" href="' + link(p) + '">' + L[i + 7] + "</a>").join("")}</nav>${nav("games/daily/", "daily_entry", "✦ " + t[4])}</section>
${idx === 3 ? '<div class="reading gameGuide">' + names.map((name,i)=>"<h2>"+nav(paths[i],"guide_"+(keys[i]||"daily"),name+" · "+rows[i][0]+" ↗")+"</h2><p>"+(i===12?t[25]:tip(i))+"</p><p>"+nav(paths[i]+"#guide","guide_detail_"+i,rows[i][2])+"</p>").join("")+"</div>" : (idx !== 2 ? '<div id="recent" data-title="' + copyLabel() + '"></div>' : "") + "<article>" + indices.map(card).join("") + "</article>"}`
}
<footer>© UpUpDays ${nav("tools/", "footer_tools", L[8])}${nav("games/", "footer_games", L[9])}<button data-key="about_bottom" onclick="document.getElementById('about').showModal()">${L[5]}</button></footer>
<dialog id="about"><h2>UpUpDays</h2><p>${L[6]}</p><form method="dialog"><button class="pill">${L[24]}</button></form></dialog>
${scripts.map((s) => '<script src="' + root + s + '.js?v='+(s.startsWith('file-compare-')?'faq1':'mocha17')+'"></script>').join("")}</body></html>`;
    function copyLabel() {
      return run("copy()[6]");
    }
    put(full + "index.html", html);
    urlList.push(url);
  }
}
put(
  "sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urlList.map((url) => "<url><loc>" + url + "</loc></url>").join("\n") +
    "\n</urlset>",
);
console.log(urlList.length);
