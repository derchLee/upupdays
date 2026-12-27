const { chromium } = require(
  process.env.TEMP + "/updemoqa/node_modules/playwright-core",
);
const assert = require("node:assert/strict"),
  fs = require("fs");
const base = require("url").pathToFileURL(
  require("path").resolve(process.argv[2] || "../upupdays") + "/",
).href;
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({
      locale: "en-US",
      viewport: { width: 360, height: 800 },
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (r.url().includes("SECRET_JSON")) errors.push("leak");
    });
    p.setDefaultTimeout(3000);
    for (const l of ["en", "zh", "ja", "ko", "fr", "de", "es"]) {
      const dir = base + (l === "en" ? "" : l + "/");
      await p.goto(dir + "tools/index.html");
      await p.click("[data-key=json]");
      await p.waitForSelector("#ja");
      assert.equal(await p.getAttribute("body", "data-lang"), l);
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await p.fill("#ja", "[1,]");
      await p.click("#check");
      await p.click("#report button");
      assert.equal(
        await p.evaluate(() => document.activeElement.selectionStart),
        3,
      );
      await p.fill("#ja", '{"SECRET_JSON":1234567890123456789}');
      await p.click("#jaExpand");
      assert.ok((await p.locator("#ja").boundingBox()).height > 620);
      await p.click("#jaExpand");
      assert.ok((await p.inputValue("#ja")).includes("SECRET_JSON"));
      await p.click("#pretty");
      await p.waitForFunction(() =>
        document.querySelector("#output").value.includes("1234567890123456789"),
      );
      await p.click("#compare");
      await p.fill("#jb", "{}");
      await p.click("#diff");
      await p.waitForSelector("#changes details");
      assert.equal(
        await p.locator(".jpair.del code").first().textContent(),
        '  "SECRET_JSON": 1234567890123456789',
      );
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert.ok((await p.innerText("#changes")).includes("/SECRET_JSON"));
      assert.ok(
        await p.evaluate(
          () =>
            !JSON.stringify([localStorage, sessionStorage]).includes(
              "SECRET_JSON",
            ),
        ),
      );
      await p.fill("#jb", "[]");
      assert.equal(await p.locator("#changes details").count(), 0);
    }
    p.once("dialog", (d) => d.dismiss());
    await p.selectOption("#lang", "zh");
    assert.equal(await p.inputValue("#lang"), "es");
    p.once("dialog", (d) => d.accept());
    await p.selectOption("#lang", "zh");
    await p.waitForURL("**/zh/tools/json/index.html");
    assert.equal(await p.evaluate(() => localStorage.getItem("up-lang")), "zh");
    await p.selectOption("#lang", "auto");
    await p.waitForURL(base + "tools/json/index.html");
    await p.setViewportSize({ width: 1280, height: 850 });
    await p.fill("#ja", '{"s": " <script>  ", "n":1.00}');
    await p.click("#mini");
    await p.waitForFunction(
      () => document.querySelector("#output").value.length,
    );
    assert.equal(await p.inputValue("#output"), '{"s":" <script>  ","n":1.00}');
    await p.click("#jaClear");
    assert.equal(await p.inputValue("#output"), "");
    await p.click("#jaUndo");
    assert.ok((await p.inputValue("#ja")).includes("1.00"));
    await p.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", { value: undefined });
    });
    await p.click("#pretty");
    await p.click("#copy");
    assert.ok((await p.innerText("#report")).includes("manually"));
    await p.evaluate(() => {
      const a = document.querySelector("#ja");
      a.value = '"' + "a".repeat(2097150) + '"';
      a.dispatchEvent(new Event("input"));
      document.querySelector("#check").click();
    });
    await p.waitForFunction(() =>
      document.querySelector("#report").innerText.includes("Valid JSON"),
    );
    await p.click("#jaClear");
    await p.click("#sample");
    await p.click("#pretty");
    await p.waitForFunction(
      () => document.querySelector("#output").value.length,
    );
    await p.screenshot({ path: "../.local/json-preview.png" });

    await p.goto(base + "zh/tools/json/index.html");
    await p.click("#compare");
    assert.ok((await p.locator("#ja").boundingBox()).height >= 400);
    await p.click("#jaExpand");
    assert.ok((await p.locator("#ja").boundingBox()).height > 700);
    await p.keyboard.press("Escape");
    assert.equal(await p.locator("#ja").evaluate((e) => e.wrap), "off");
    await p.fill(
      "#ja",
      `{
"a": ,
"b": ,
"c": 1
}`,
    );
    await p.fill(
      "#jb",
      `[
1,
]`,
    );
    await p.click("#diff");
    await p.waitForSelector("#report button");
    assert.equal(await p.locator("#jaLines .bad").count(), 2);
    assert.equal(await p.locator("#jbLines .bad").innerText(), "3");
    await p.locator("#report button").nth(1).click();
    assert.equal(
      await p.evaluate(() => document.activeElement.selectionStart),
      14,
    );
    await p.locator("#jsonapp").screenshot({ path: "../json-errors.png" });
    await p.check("#wrap");
    await p.fill("#ja", '["' + "x".repeat(180) + '",\n3]');
    assert.ok(
      await p
        .locator("#jaLines span")
        .nth(1)
        .evaluate((e) => e.offsetTop > 65),
    );
    await p.click("#jaExpand");
    await p.waitForFunction(
      () =>
        document.querySelector("#jaLines span:nth-child(2)").offsetTop === 64,
    );
    await p.keyboard.press("Escape");
    await p.uncheck("#wrap");
    const wide = JSON.stringify(Array(90).fill("X".repeat(240)), null, 2);
    await p.fill("#ja", wide);
    await p.fill("#jb", wide);
    async function sync(left, right) {
      await p.locator(left).evaluate((e) => e.scrollTo(150, 190));
      await p.waitForFunction(
        (sel) =>
          document.querySelector(sel).scrollLeft === 150 &&
          document.querySelector(sel).scrollTop === 190,
        right,
      );
      await p.locator(right).evaluate((e) => e.scrollTo(85, 75));
      await p.waitForFunction(
        (sel) =>
          document.querySelector(sel).scrollLeft === 85 &&
          document.querySelector(sel).scrollTop === 75,
        left,
      );
    }
    await sync("#ja", "#jb");
    await p.click("#diff");
    await sync(".jleft", ".jright");
    await p.click("#tableExpand");
    await p.click("dialog .wrapCheck");
    assert.equal(
      await p.locator(".jleft").evaluate((e) => e.scrollWidth <= e.clientWidth),
      true,
    );
    await p.keyboard.press("Escape");
    assert.equal(await p.locator("#ja").evaluate((e) => e.wrap), "soft");
    await p.uncheck("#wrap");
    await p.fill("#jb", JSON.stringify(Array(90).fill(1)));
    await p.click("#diff");
    await sync(".jleft", ".jright");
    await p.click("#edit");
    await p.click("#pretty");
    await p.waitForFunction(() => {
      const e = document.querySelector("#output");
      return e.scrollWidth > e.clientWidth && e.scrollHeight > e.clientHeight;
    });
    await p.check("#wrap");
    assert.ok(
      await p
        .locator("#output")
        .evaluate((e) => e.scrollWidth <= e.clientWidth),
    );
    await p.uncheck("#wrap");
    await p.click("#compare");
    const long = JSON.stringify(Array(250).fill(0));
    await p.fill("#ja", long);
    await p.fill("#jb", long);
    await p.click("#diff");
    await p.click(".jnext");
    assert.equal(await p.locator(".jleft .jpair").count(), 52);
    await p.fill("#jb", JSON.stringify([...Array(249).fill(0), 1]));
    await p.click("#diff");
    await p.click(".jumpNext");
    assert.equal(
      await p.locator(".jleft .mod code").getAttribute("data-line"),
      "251",
    );
    await p.waitForSelector(".jpair.mod");
    await p.click("#tableExpand");
    await p.keyboard.press("Escape");
    await p.fill(
      "#ja",
      '{"id":1,"profile":{"name":"Alex","level":2},"old":true}',
    );
    await p.fill(
      "#jb",
      '{"id":1,"profile":{"name":"Alex","level":3},"active":true}',
    );
    await p.click("#diff");
    await p.waitForSelector(".jpair.mod");
    assert.equal(await p.locator(".jleft .jpair.ins").count(), 1);
    await p.locator("#changes").screenshot({ path: "../json-comparison.png" });
    assert.deepEqual(errors, []);
    console.log("7 locales OK");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
