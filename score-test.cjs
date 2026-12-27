const { chromium } = require(
  process.env.TEMP + "/updemoqa/node_modules/playwright-core",
);
const assert = require("assert");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ viewport: { width: 360, height: 760 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.route("http://localhost/**", (r) => {
      let f = new URL(r.request().url()).pathname.slice(1);
      return r.fulfill({
        path: "../upupdays/" + f + (f.endsWith("/") ? "index.html" : ""),
      });
    });
    await p.addInitScript(() => {
      const rand = Math.random;
      window.randoms = [];
      Math.random = () => {
        let v = rand();
        randoms.push(v);
        return v;
      };
      window.check = (x, label) => {
        if (!x) throw Error(label);
      };
      window.clickAt = (i) =>
        document.querySelectorAll("#field button")[i].click();
      window.get = () =>
        loadGame(
          document.body.dataset.daily
            ? "daily_" + new Date().toISOString().slice(0, 10)
            : body.dataset.game,
        );
      window.scores = () =>
        loadGame(
          (body.dataset.daily
            ? "daily_" + new Date().toISOString().slice(0, 10)
            : body.dataset.game) + "-scores",
          [],
        );
    });
    for (const name of [
      "sunny-pairs",

      "block-pop",
      "mocha-mart",
      "midnight-lights",
      "daily",
      "slide-nine",
      "rainbow-towers",
    ]) {
      await p.goto("http://localhost/zh/games/" + name + "/" + (name==="mocha-mart"?"?mode=classic":""));
      if (name === "sunny-pairs") {
        await p.click("#board button:first-child");
        await p.reload();
        await p.evaluate(() => {
          const a = get(),
            buttons = [...document.querySelectorAll("#board button")];
          check(a.first === 0, "match resume");
          for (const symbol of new Set(a.deck)) {
            let i = a.deck.indexOf(symbol),
              j = a.deck.lastIndexOf(symbol);
            if (i) buttons[i].click();
            buttons[j].click();
          }
          check(scores()[0] === 6, "pair total");
        });
      }
      if (name === "block-pop") {
        await p.evaluate((name) => {
          let a = get();
          a.grid.fill(3);
          storeGame(body.dataset.game, a);
        }, name);
        await p.reload();
        await p.evaluate((name) => {
          let total = 0;
          {
            for (let i = 0; i < 12; i++) {
              let grid = get().grid,
                idx = grid.findIndex(
                  (g, j) =>
                    g === grid[j + 6] || (j % 6 !== 5 && g === grid[j + 1]),
                );
              const connected = new Set([idx]);
              for (const a of connected)
                for (let j = 0; j < 36; j++)
                  if (
                    grid[j] === grid[a] &&
                    Math.abs((a % 6) - (j % 6)) +
                      Math.abs(Math.floor(a / 6) - Math.floor(j / 6)) ===
                      1
                  )
                    connected.add(j);
              total += connected.size ** 2;
              clickAt(idx);
              if (!i) check(get().score === 1296, "square");
            }
          }
          check(
            scores()[0] === total &&
              get() === null &&
              Number(localStorage.getItem(body.dataset.game)) === total,
            "score " + total,
          );
        }, name);
      }
      if (name === "mocha-mart")
        await p.evaluate(() => {
          for (let i = 0; i < 3; i++) clickAt((get().order[0] + 1) % 5);
          check(
            scores()[0] === "✗ 0" &&
              !document.querySelector(".trophy").textContent.includes("🏆"),
            "loss",
          );
          document.querySelector("#again").click();
          let total = 0;
          for (let i = 0; i < 24; i++) {
            total += 5 + Math.min(i, 10);
            clickAt(get().order[0]);
          }
          check(scores()[0] === "✓ " + (total + 120), "six orders");
        });
      if (
        ["midnight-lights", "daily", "slide-nine", "rainbow-towers"].includes(
          name,
        )
      ) {
        await p.evaluate((name) => {
          let cap = {
            "midnight-lights": 18,
            "slide-nine": 24,
            "rainbow-towers": 5,
            daily: 1,
          }[name];
          for (let lv = 1; lv <= cap; lv++) {
            const { size: n, board, level } = get();
            if (name !== "daily") check(level === lv, "level " + lv);
            let moves = [];
            if (name === "rainbow-towers") {
              function rec(k, a, b, c) {
                if (k) {
                  rec(k - 1, a, c, b);
                  moves.push(a, b);
                  rec(k - 1, c, b, a);
                }
              }
              rec(n, 0, 2, 1);
            } else if (name === "slide-nine") {
              const count = 8 + level * 3;
              let prev = -1,
                gap = n * n - 1;
              for (const r of randoms.slice(-count)) {
                const opt = [gap - 1, gap + 1, gap - n, gap + n].filter(
                  (j) =>
                    j >= 0 &&
                    j < n * n &&
                    Math.abs((j % n) - (gap % n)) <= 1 &&
                    j !== prev,
                );
                moves.unshift(gap);
                prev = gap;
                gap = opt[Math.floor(r * opt.length)];
              }
            } else {
              for (let mask = 0; mask < 2 ** n; mask++) {
                let a = board.slice();
                moves = [];
                const flip = (i) => {
                  moves.push(i);
                  for (let j of [i, i - 1, i + 1, i - n, i + n])
                    if (j >= 0 && j < n * n && Math.abs((j % n) - (i % n)) <= 1)
                      a[j] ^= 1;
                };
                for (let i = 0; i < n; i++) if ((mask >> i) & 1) flip(i);
                for (let i = n; i < n * n; i++) if (a[i - n]) flip(i);
                if (!a.some(Boolean)) break;
              }
            }
            for (let i of moves) {
              if (get().won) break;
              clickAt(i);
            }
            check(get().won, "not solved " + lv);
            if (name === "rainbow-towers")
              check(get().moves === 2 ** n - 1, "hanoi steps");
            check(scores().length === Math.min(5, lv), "history");
            if (lv < cap) document.querySelector("#again").click();
          }
        }, name);
        const before = await p.evaluate(() => scores());
        await p.reload();
        assert.deepEqual(before, await p.evaluate(() => scores()));
        await p.click("#again");
        assert.equal(await p.evaluate(() => get().moves), 0);
        if (name !== "daily")
          assert.equal(await p.evaluate(() => get().level), 1);
      }
      console.log(name, await p.evaluate(() => scores()[0]));
    }
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
