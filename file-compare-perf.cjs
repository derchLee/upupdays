const { chromium } = require(
  process.env.TEMP + "/updemoqa/node_modules/playwright-core",
);
const assert = require("node:assert/strict"),
  fs = require("fs"),
  path = require("path");
const base = require("url").pathToFileURL(
  path.resolve(process.env.UPUPDAYS_OUT || "../upupdays") + "/",
).href;
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(base + "zh/tools/file-compare/index.html");
    const log = [b.version(), require("os").cpus()[0].model];
    async function run(type, cancel = false) {
      const res = await p.evaluate(
        async ({ type, cancel }) => {
          const el = (id) => document.getElementById(id);
          if (!el("fcresult").hidden) el("edit").click();
          const n = type === "typical" ? 20000 : 100000;
          const a = Array.from({ length: n }, (_, i) =>
            type === "typical"
              ? String(i).padStart(6, "0") + " " + "x".repeat(42) + "=1"
              : type === "repeat"
                ? "row"
                : String(i),
          );
          const b = a.map((x, i) =>
            type === "different"
              ? "B".repeat(7)
              : type === "typical"
                ? i % 100 === 0
                  ? x.slice(0, -1) + "2"
                  : x
                : i === 0 || i === n - 1
                  ? "new"
                  : x,
          );
          let pair = [a.join("\n"), b.join("\n")];
          if (type === "long")
            pair = ["a".repeat(1048576), "a".repeat(1048576) + "b"];
          for (let i = 0; i < 2; i++) {
            const input = el("text" + i);
            input.value = pair[i];
            input.dispatchEvent(new Event("input"));
          }
          const start = performance.now();
          el("compare").click();
          if (cancel) {
            el("cancel").click();
            return performance.now() - start;
          }
          while (el("fcresult").hidden) {
            if (performance.now() - start > 12000)
              throw Error(el("fcstatus").textContent);
            await new Promise(requestAnimationFrame);
          }
          await new Promise(requestAnimationFrame);
          return {
            type,
            ms: Math.round(performance.now() - start),
            nodes: document.querySelectorAll(".fcline").length,
            summary: el("summary").textContent,
            pageHeapSampleMiB: Math.round(
              performance.memory.usedJSHeapSize / 1048576,
            ),
          };
        },
        { type, cancel },
      );
      log.push(cancel ? { cancelMs: res } : res);
      return res;
    }
    for (let i = 0; i < 5; i++) assert.ok((await run("typical")).ms < 3000);
    await run("long");
    await run("different");
    await run("repeat");
    await run("ends");
    await p.click("#next");
    await p.waitForFunction(() =>
      document.querySelector(".fcpane").innerText.includes("100000"),
    );
    assert.ok((await run("different", true)) < 500);
    assert.deepEqual(errors, []);
    console.log(log);
    fs.writeFileSync(
      "docs/file-compare-performance.json",
      JSON.stringify(log, null, 2),
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
