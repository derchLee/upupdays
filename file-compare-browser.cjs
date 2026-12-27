const { chromium } = require(
    process.env.TEMP + "/updemoqa/node_modules/playwright-core",
  ),
  assert = require("node:assert/strict"),
  path = require("path");
const dir = path.resolve(process.env.UPUPDAYS_OUT || "../upupdays");
const base = require("url").pathToFileURL(dir + "/").href;
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({
      locale: "zh-CN",
      viewport: { width: 1280, height: 900 },
    });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (r.url().includes("FC_SECRET")) errors.push("leak");
    });
    const click = (id) => p.click("#" + id),
      fill = (i, text) => p.fill("#text" + i, text);
    const open = () => p.goto(base + "zh/tools/file-compare/index.html");
    await open();
    await click("sample");
    await click("compare");
    await p.waitForSelector("mark");
    await p.keyboard.press("F7");
    assert.match(await p.innerText("#position"), /2 \/ 3/);
    await click("next");
    await click("full");
    await p.keyboard.press("Escape");
    await click("edit");
    await click("clear");
    await fill(0, "a\nb\nc");
    await fill(1, "a\nx\nb\nc");
    await click("compare");
    await p.waitForSelector(".fcadd");
    assert.equal(await p.locator(".fcadd").count(), 1);
    await click("edit");
    await click("swap");
    await click("compare");
    await p.waitForSelector(".fcdel");
    await open();
    const file = (name, text) => ({
      name,
      mimeType: "application/octet-stream",
      buffer: Buffer.from(text),
    });
    await p.setInputFiles("#file0", [
      file("FC_SECRET.bin", [0, 1]),
      file("b.bin", [0, 2]),
    ]);
    await p.waitForFunction(() =>
      document.querySelector("#name1").textContent.includes("b.bin"),
    );
    await click("compare");
    await p.waitForSelector("#fcresult");
    assert.match(await p.innerText("#summary"), /字节不同/);
    assert.ok(
      await p.evaluate(
        () =>
          !JSON.stringify([localStorage, sessionStorage]).includes("FC_SECRET"),
      ),
    );
    await open();
    await fill(0, "x ");
    await fill(1, "x");
    await click("trailing");
    await click("compare");
    await p.waitForSelector("#fcresult");
    assert.match(await p.innerText("#summary"), /无差异/);
    await p.setViewportSize({ width: 360, height: 800 });
    for (const l of ["", "zh/", "ja/", "ko/", "fr/", "de/", "es/"]) {
      await p.goto(base + l + "tools/index.html");
      await p.click('[data-key="file-compare"]');
      await click("sample");
      await click("compare");
      await p.waitForSelector("mark");
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        l,
      );
    }

    await p.setViewportSize({ width: 1280, height: 900 });
    await p.route("http://localhost/**", (route) => {
      const name = new URL(route.request().url()).pathname.slice(1);
      return route.fulfill({
        path: path.join(dir, name.endsWith("/") ? name + "index.html" : name),
      });
    });
    await p.goto("http://localhost/zh/tools/file-compare/");
    await p.context().setOffline(true);
    await p.evaluate(() => {
      const dataTransfer = new DataTransfer();
      for (const [name, value] of [
        ["A.txt", "FC_SECRET\r\nx"],
        ["B.txt", "FC_SECRET\nx"],
      ])
        dataTransfer.items.add(new File([value], name));
      document
        .querySelector("#panel0")
        .dispatchEvent(new DragEvent("drop", { dataTransfer, bubbles: true }));
    });
    await p.waitForFunction(() =>
      document.querySelector("#name1").textContent.includes("B.txt"),
    );
    await click("compare");
    await p.waitForSelector("#fcresult");
    assert.match(await p.innerText("#summary"), /字节不同.*无差异/);
    await click("edit");
    await click("strict");
    await click("compare");
    await p.waitForSelector(".fcmod");
    await click("edit");
    await click("clear");
    await p.evaluate(() => {
      const dt = new DataTransfer();
      for (let i = 0; i < 2; i++) {
        const lines = Array.from(
          { length: 100 },
          (_, k) => k + "=" + "x".repeat(120),
        );
        if (i) lines[70] += "changed";
        dt.items.add(
          new File([lines.join("\n")], i ? "release.cfg" : "original.cfg"),
        );
      }
      document
        .querySelector("#panel1")
        .dispatchEvent(
          new DragEvent("drop", { dataTransfer: dt, bubbles: true }),
        );
    });
    await p.waitForFunction(() =>
      document.querySelector("#name1").textContent.includes("release.cfg"),
    );
    await click("compare");
    await p.waitForSelector(".fcmod");
    await p
      .locator(".fcpane")
      .first()
      .evaluate((x) => x.scrollTo(120, 200));
    await p.waitForFunction(
      () =>
        document.querySelectorAll(".fcpane")[1].scrollLeft === 120 &&
        document.querySelectorAll(".fcpane")[1].scrollTop === 200,
    );
    await click("context");
    await p.waitForSelector(".fcgap");
    await click("wrap");
    await p.locator(".fcgap").first().click();
    await p.context().setOffline(false);
    await open();
    await p.evaluate(() => scrollTo(0, 0));
    await p.screenshot({ path: "../fc-input.png", fullPage: true });
    await click("sample");
    await click("compare");
    await p.waitForSelector("mark");
    await p.screenshot({ path: "../fc-result.png" });
    await p.setViewportSize({ width: 390, height: 844 });
    await open();
    await click("sample");
    await click("compare");
    await p.waitForSelector("mark");
    await p.screenshot({ path: "../fc-mobile.png" });
    assert.deepEqual(errors, []);
    console.log("7 locales, mobile, text and binary OK");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
