const { chromium } = require(
  process.env.TEMP + "/updemoqa/node_modules/playwright-core",
);
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 800 } });
    p.on("pageerror", (e) => {
      console.log(e.message);
      process.exitCode = 1;
    });
    await p.addInitScript(() => {
      let t = 0,
        fn;
      window.requestAnimationFrame = (f) => (fn = f);
      window.advance = (n) => {
        for (let i = 0; i < n; i++) fn((t += 1000 / 60));
      };
      window.tap = (x, y, type = "down") => {
        const cv = document.querySelector("canvas"),
          r = cv.getBoundingClientRect();
        cv.setPointerCapture = () => {};
        cv.dispatchEvent(
          new PointerEvent("pointer" + type, {
            isPrimary: true,
            clientX: r.left + (x * r.width) / 600,
            clientY: r.top + (y * r.height) / 340,
          }),
        );
      };
      window.state = () =>
        JSON.parse(localStorage.getItem("up2:" + document.body.dataset.game));
      window.btn = () =>
        document.querySelector("#buttons button:last-child").click();
    });
    for (let game of [
      "scribble-courier",
      "flip-chop",
      "pocket-reef",
      "cloud-critter-cafe",
      "wobble-rangers",
    ]) {
      await p.goto(require("url").pathToFileURL(require("path").resolve(__dirname,"../upupdays/zh/games",game,"index.html")).href+(game==="cloud-critter-cafe"?"?mode=idle":""));
      console.log(
        game,
        await p.evaluate((game) => {
          advance(10);
          if (game === "scribble-courier") {
            for (let [a, b] of [
              [230, 230],
              [245, 190],
              [175, 250],
              [245, 120],
              [115, 230],
              [170, 160],
              [250, 130],
              [100, 210],
            ]) {
              tap(80, a);
              tap(180, Math.min(b, a), "move");
              tap(520, b, "up");
              btn();
              advance(420);
              if (
                document.querySelector("#buttons button:last-child")
                  .innerText !== (state().lv === 7 ? "重新开始" : "下一关")
              )
                throw Error("stage " + state().lv);
              btn();
              advance(2);
            }
          }
          if (game === "flip-chop") {
            for (let i = 0; i < 5; i++) {
              btn();
              let speed = 185 + i * 18;
              for (let t = 0; t < 710; t++) {
                let x = (t * speed) / 60;
                for (let j = 0; j < 3 + i; j++) {
                  let z = 420 + j * (470 - 30 * i) - speed * 0.24;
                  if (x >= z && x < z + speed / 60) tap(100, 100);
                }
                advance(1);
              }
              if (
                !document
                  .querySelector("#buttons")
                  .innerText.includes(i === 4 ? "重新开始" : "下一关")
              )
                throw Error("track " + i);
              btn();
              advance(2);
            }
          }
          if (game === "pocket-reef") {
            for (let j = 0; j < 6; j++) {
              const before = state().casts;
              document.querySelector("#rod button").click();
              advance(430);
              if (state().casts !== before + 1) throw Error("cast");
              if (j < 5) {
                for(let k=0;k<150 && state().zone===j;k++){
                  tap(75+145*(k%4),100);
                  advance(430);
                }
                for(let id=j*9;id<j*9+9;id++)
                  if(!(state().book[id]?.qty>=j+2))throw Error("missing "+id);
                if (state().zone !== j + 1) throw Error("depth");
              }
            }
            return [
              state().zone,
              Object.keys(state().book).length,
              state().cash,
            ];
          }
          if (game === "cloud-critter-cafe") {
            for (let i = 0; i < 10; i++) {
              advance(4300);
              btn();
              advance(2);
            }
          }
          if (game === "wobble-rangers") {
            for (let wave = 0; wave < 2; wave++) {
              btn();
              advance(5);
              for (let i of wave ? [5, 4, 3, 2, 1, 0] : [2, 1, 0])
                for (let j = 0; j < 2; j++) {
                  let x = 345 + (i % 3) * 99,
                    y = 228 - Math.floor(i / 3) * 112;
                  tap(x, y);
                  tap(x, y, "up");
                  advance(74);
                }
              if (!state().enemies.every((e) => !e.hp))
                throw Error("wave " + wave);
            }
          }
          return [
            state().lv,
            document.querySelector("#records").innerText,
            document.body.scrollWidth,
          ];
        }, game),
      );
    }
  } finally {
    await b.close();
  }
})();
