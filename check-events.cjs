const fs = require("fs"),
  assert = require("assert"),
  { chromium } = require(
    process.env.TEMP + "/updemoqa/node_modules/playwright-core",
  );
(async () => {
  const { generateKeyPair, exportJWK, compactDecrypt } =
    await import("../event-analytics/node_modules/jose/dist/webapi/index.js");
  const { validate } = await import("../event-analytics/rules.mjs");
  const { publicKey, privateKey } = await generateKeyPair("RSA-OAEP-256");
  const jwk = await exportJWK(publicKey),
    events = [],
    errors = [];
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage();
    p.on("pageerror", (e) => {
      console.error(e);
      errors.push(e);
    });
    await p.route("https://upupdays.com/**", (r) => {
      let file = new URL(r.request().url()).pathname.slice(1) || "index.html";
      if (file.endsWith("/")) file += "index.html";
      return r.fulfill({
        contentType: file.endsWith("js")
          ? "application/javascript"
          : file.endsWith("css")
            ? "text/css"
            : "text/html;charset=utf-8",
        body:
          file === "config.js"
            ? "const sources={'https://upupdays.com':'sample'}"
            : fs.readFileSync("upupdays/" + file),
      });
    });
    let failed = false,
      first;
    await p.route("https://data.upupdays.com/**", async (r) => {
      if (!r.request().postData())
        return r.fulfill({ json: { kid: "test", jwk, max_age: 300 } });
      const { plaintext } = await compactDecrypt(
        r.request().postData(),
        privateKey,
      );
      const batch = JSON.parse(Buffer.from(plaintext)).events;
      if (!failed) {
        failed = true;
        first = batch[0].event_id;
        return r.fulfill({ status: 503 });
      }
      events.push(...batch);
      return r.fulfill({
        json: {
          results: batch.map((e, index) => ({
            index,
            event_id: e.event_id,
            status: "accepted",
          })),
        },
      });
    });

    p.setDefaultTimeout(3000);
    await p.goto("https://upupdays.com/zh/");
    await p.waitForTimeout(1900);
    await p.click("#nav-games");
    await p.click('[data-key="rainbow_towers"]');
    await p.click("summary");
    for (const i of [0, 2, 0, 1, 2, 1, 0, 2, 1, 0, 1, 2, 0, 2])
      await p.locator(".post").nth(i).click();
    await p.click("#again");
    await p.selectOption("#lang", "en");
    await p.waitForURL("**/games/rainbow-towers/");
    await p.click('[data-key="footer_tools"]');
    await p.click('[data-key="mediakit"]');
    await p.waitForTimeout(1600);
    console.log(
      events.length,
      events
        .filter((e) => e.event_name !== "element_view")
        .map(
          (e) =>
            e.properties.button_key ||
            e.properties.feature_key ||
            e.properties.page_key,
        ),
    );
    for (const k of ["filter_2", "rainbow_towers", "footer_tools", "mediakit"])
      assert(
        events.some((e) => e.properties.button_key === k),
        k,
      );
    assert(events.some((e) => e.event_id === first));
    assert(
      events.some(
        (e) => e.properties.feature_key === "rainbow_towers_complete",
      ),
    );
    assert(events.every((e) => !validate(e)));
    assert.equal(errors.length, 0);
  } finally {
    await browser.close();
  }
})();
