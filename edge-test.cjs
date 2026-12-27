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
        for (let i = 0; i < n; i++) fn?.((t += 1000 / 60));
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

    await p.route("http://localhost/**", (r) => {
      const f = new URL(r.request().url()).pathname.slice(1);
      return r.fulfill({
        path: "../upupdays/" + f + (f.endsWith("/") ? "index.html" : ""),
      });
    });
    const open = async (game, lang = "zh") => {
      await p.goto(
        "http://localhost/" + (lang ? lang + "/" : "") + "games/" + game + "/",
      );
      await p.evaluate(() => advance(5));
    };
    await open("scribble-courier");
    await p.evaluate(() => {
      btn();
      advance(200);
      if (state().won || state().tries !== 1) throw Error("gap");
      tap(80, 230);
      tap(520, 230, "up");
      btn();
      advance(300);
      if (!state().won || state().tries !== 2) throw Error("redraw");
    });
    await open("scribble-courier", "ja");
    await p.evaluate(() => {
      if (!state().won || state().tries !== 2) throw Error("resume");
      btn();
      if (state().lv !== 1 || state().tries !== 0) throw Error("stage");
    });
    await open("wobble-rangers");
    await p.evaluate(() => {
      btn();
      window.dispatchEvent(new Event("blur"));
      advance(2000);
      if (state().health !== 6) throw Error("pause");
      window.dispatchEvent(new Event("focus"));
      advance(170);
      if (state().health !== 6) throw Error("countdown");
      advance(2400);
      if (state().health > 0) throw Error("defeat");
      btn();
      if (state().health !== 6 || state().arrows !== 18) throw Error("retry");
    });
    await open("daily");
    await p.evaluate(() => {
      storeGame("cloud_critter_cafe", {
        lv: 0,
        cash: 0,
        at: Date.now() - 7200000,
      });
    });
    await p.goto("http://localhost/zh/games/cloud-critter-cafe/?mode=idle");
    await p.evaluate(() => {
      advance(5);
      if (state().pending !== 150) throw Error("offline");
      const claim = document.querySelector('[data-key$="_claim"]');
      claim.click();
      claim.click();
      if (state().cash !== 150) throw Error("double claim");
    });
    await open("daily");
    await p.evaluate(() =>
      storeGame("pocket_reef", { lv: 4, cash: 2000, caught: [2, 3, 4, 5, 6] }),
    );
    await open("pocket-reef");
    await p.evaluate(() => {
      if (
        state().book[26].qty !== 6 ||
        state().zone !== 4 ||
        state().cash !== 530 || state().gear.join() !== "4,4,3,4"
      )
        throw Error("migration");
      const shop=[...document.querySelectorAll("#tackle button")];
      if(shop.length!==5||!shop.every(b=>b.classList.contains("afford"))||state().owned.length)throw Error("shop availability");
      shop.forEach(b=>b.click());
      if(state().cash!==315||state().owned.length!==5||state().tool!==-1||state().charges.some(v=>v!==2))throw Error("manual purchase");
      shop[0].click();shop[0].click();
      if(state().cash!==315||state().tool!==-1)throw Error("equip");
      document.querySelector("#rod button").click();
      advance(460);
      if (state().casts !== 1||state().charges.some(v=>v!==2)) throw Error("reel");
      for(let i=0;i<5;i++){
        shop[i].click();
        tap(75,100);
        if(!document.querySelector("#activeTool").textContent)throw Error("tool status");
        advance(430);
        if(state().tool!==-1||state().charges[i]!==1)throw Error("single cast");
        if(i===4&&!document.querySelector("#haul").textContent.includes("× 2"))throw Error("double");
      }
      const click=id=>document.querySelector('[data-key=reef_'+id+']').click();
      const cash=state().cash;
      click("history_0");click("confirm");
      if(state().cash!==cash||state().best||state().owned.length!==5||loadGame("pocket_reef-scores").length)throw Error("clear");
      shop[0].click();tap(75,100);advance(430);
      if(state().charges[0]||state().owned.includes(0)||state().tool!==-1)throw Error("exhausted");
      const left=state().cash;
      shop[0].click();
      if(state().cash!==left-20||state().charges[0]!==2||state().tool!==-1)throw Error("repurchase");
      const after=state().cash;
      click("history_1");click("cancel");if(state().cash!==after)throw Error("cancel");
      click("history_1");click("confirm");
      if(state().zone||state().cash||state().owned.length||Object.keys(state().book).length)throw Error("reset");
    });
    await open("flip-chop");
    await p.evaluate(() => {
      btn();
      advance(200);
      let first = state().cash;
      btn();
      advance(200);
      if (!first || state().cash !== first) throw Error("double pay");
      btn();
      for (let i = 0; i < 610; i++) {
        if ([122, 275, 427, 568].includes(i)) tap(100, 100);
        advance(1);
      }
      if (!state().won || state().bonus !== 15)
        throw Error("bonus " + JSON.stringify(state()));
    });
    await open("daily");
    await p.evaluate(() => {
      const book = {};
      for (let i = 0; i < 53; i++) book[i] = { qty: 7, kg: 1 };
      book[53]={qty:6,kg:1};
      storeGame("pocket_reef", {
        version: 2,
        gear: [5, 4, 3, 4],
        zone: 5,
        cash: 0,
        casts: 0,
        book,
      });
      document.querySelector(".power").click();
      if (!document.querySelector(".hinted")) throw Error("hint");
    });
    await open("pocket-reef");
    await p.evaluate(() => {
      if(document.querySelector("#tackle button").disabled!==true)throw Error("low cash");
      for (let i = 0; i < 60 && !state().finished; i++) {
        tap(75+145*(i%4), 100);
        advance(430);
      }
      if (!state().finished || Object.keys(state().book).length !== 54)
        throw Error("journal");
    });
    await p.goto("http://localhost/zh/games/mocha-mart/?mode=classic");
    await p.evaluate(() => {
      document.querySelector(".power").click();
      const bad = () =>
        document
          .querySelectorAll(".tray button")
          [(state().order[0] + 1) % 5].click();
      bad();
      if (state().lives !== 3) throw Error("shield");
      bad();
      if (state().lives !== 2) throw Error("spent");
    });
    await open("scribble-courier");
    await p.evaluate(() => {
      tap(80, 230);
      tap(520, 190, "up");
      advance(2);
      document.querySelector("[data-key$=road_undo]").click();
      if (state().road.length) throw Error("road undo");
    });
    const paths = require("fs")
      .readdirSync("../upupdays/games", { withFileTypes: true })
      .filter((x) => x.isDirectory())
      .map((x) => x.name);
    for (let l of ["", "zh", "de", "fr", "es", "ko", "ja"])
      for (const x of paths) {
        await open(x, l);
        const ok = await p.evaluate(
          () =>
            !!document.querySelector("#content h2") &&
            !!document.querySelector(".rule-note")?.textContent &&
            !document.body.innerText.includes("undefined") &&
            document.documentElement.scrollWidth <= innerWidth,
        );
        if (!ok) throw Error(l + x);
      }
    console.log("Edge cases and", paths.length * 7, "game pages passed");
  } finally {
    await b.close();
  }
})();
