const fs = require("fs"),
  assert = require("assert"),
  { chromium } = require(
    process.env.TEMP + "/updemoqa/node_modules/playwright-core",
  );
process.chdir(process.env.UPUPDAYS_OUT || __dirname + "/../upupdays");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ locale: "zh-CN" });
    p.setDefaultTimeout(3000);
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.log(e.message);
    });
    await p.route("http://localhost/**", (r) => {
      let f = new URL(r.request().url()).pathname.slice(1);
      if (!f || f.endsWith("/")) f += "index.html";
      return r.fulfill({ path: f });
    });
    await p.goto("http://localhost/");
    fs.mkdirSync("social", { recursive: true });
    const cards = await p
      .locator(".card")
      .evaluateAll((els) =>
        els
          .filter(e=>e.dataset.feature==="game")
          .map((e) => [
            e.dataset.key,
            e.querySelector("svg").outerHTML,
            e.querySelector(".art").style.background,
            e.querySelector("strong").innerText,
          ]),
      );
    const q = await b.newPage({ viewport: { width: 1200, height: 630 } });
    for (const [key, art, bg, label] of [
      [
        "home",
        await p
          .locator(".side")
          .first()
          .evaluate((e) => e.outerHTML),
        "#ffde81",
        "Little tools. Little games.",
      ],
      ...cards,
    ]) {
      await q.setContent(
        `<style>body{margin:0;background:#fff9ed;color:#242323;font:900 38px Arial}div{position:absolute;left:70px;top:90px;width:570px}section{position:absolute;right:50px;top:95px;border-radius:100%;background:${bg};width:440px;height:440px;display:grid;place-items:center}svg{width:${key === "home" ? 380 : 720}px;position:absolute}h1{font-size:70px;letter-spacing:-5px;margin:60px 0 0}b{color:#ed552c}</style><div>↑↑ UpUpDays<h1>${label}<br><b>${key === "home" ? "Better days." : "Play online"}</b></h1></div><section>${art}</section>`,
      );
      await q.screenshot({ path: "social/" + key + ".png" });
    }
    for (const m of fs
      .readFileSync("sitemap.xml", "utf8")
      .matchAll(/<loc>https:\/\/upupdays.com\/(.*?)<\/loc>/g)) {
      const h = fs.readFileSync(m[1] + "index.html", "utf8");
      assert(!h.includes("undefined"));
      assert.equal(h.match(/hreflang=/g).length, 8);
      assert(h.includes('canonical" href="https://upupdays.com/' + m[1] + '"'));
      JSON.parse(h.match(/ld\+json">(.*?)<\/script>/)[1]);
      for (const [, href] of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
        if (href.startsWith("http")) continue;
        const [file, anchor] = href.split("#");
        const dest = require("path").join(m[1], file.split("?")[0] || "index.html");
        assert(fs.existsSync(dest), href);
        if (anchor) {
          const doc=fs.statSync(dest).isDirectory()?require("path").join(dest,"index.html"):dest;
          assert(fs.readFileSync(doc,"utf8").includes('id="'+anchor+'"'),href);
        }
      }
    }
    for (const path of [
      "zh/",
      "zh/games/",
      "zh/tools/",
      "zh/tools/mediakit/",
      "zh/guides/",
      "zh/games/daily/",
      ...cards.map((x) => "zh/games/" + x[0].replaceAll("_", "-") + "/"),
    ]) {
      await p.goto("http://localhost/" + path);
      if (path.includes("games/") && path.split("/").length === 4)
        await p.waitForSelector("#content h2");
      if (path === "zh/")
        await p.screenshot({ path: "../seo-home.png", fullPage: true });
      if (path.endsWith("rainbow-towers/"))
        await p.screenshot({ path: "../seo-game.png", fullPage: true });
    }
    await p.selectOption("#lang", "fr");
    await p.waitForURL("**/fr/games/flip-chop/");
    await p.setViewportSize({ width: 360, height: 780 });
    for (const lang of ["", "fr/", "de/", "es/", "zh/", "ja/", "ko/"]) {
      for (const slug of ["", "games/daily/"]) {
        await p.goto("http://localhost/" + lang + slug);
        if (
          await p.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          )
        )
          console.log("overflow", lang, slug);
      }
    }
    console.log(errors.length, "errors");
    assert(!errors.length);
  } finally {
    await b.close();
  }
})();

