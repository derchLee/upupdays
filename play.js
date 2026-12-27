function openMini(n) {
  if(n===3 && new URLSearchParams(location.search).get("mode")!=="idle")return cafeOrders();
  const [key, bg] = additions[n],
    w = gameText[lang].split("|"),
    u = w.slice(15),
    old = loadGame(key);
  let s = old || { lv: 0, cash: 0 },
    time = 0,
    paused = false,
    count = 0,
    down = false,
    auto = false,
    last = performance.now(),
    stamp = 0,
    toast = "",
    until = 0;
  show(
    '<div id="mini"><h2>' +
      w[3 * n] +
      "</h2><p>" +
      w[3 * n + 1] +
      '</p><div id="stats"></div><canvas width="1200" height="680" tabindex="0"></canvas><div id="buttons"></div></div>',
  );
  const cv = $("#mini canvas"),
    c = cv.getContext("2d"),
    stats = $("#stats");
  c.scale(2, 2);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
    dist = Math.hypot,
    ink = "#242237";
  function box(x, y, width, height, color, r = 10, edge = true) {
    c.beginPath();
    c.roundRect(x, y, width, height, r);
    c.fillStyle = color;
    c.fill();
    if (edge) {
      c.strokeStyle = ink;
      c.lineWidth = 3;
      c.stroke();
    }
  }
  function line(x, y, X, Y, col = ink, b = 4) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.strokeStyle = col;
    c.lineWidth = b;
    c.lineCap = "round";
    c.stroke();
  }
  function txt(t, x, y, size = 24, color = ink) {
    c.fillStyle = color;
    c.font = "bold " + size + "px Arial, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(t, x, y);
  }
  function skyScene() {
    box(0, 0, 600, 340, "#bde8ff", 0, false);
    for (let i = 0; i < 4; i++)
      txt("☁", 60 + i * 160, 55 + 28 * Math.sin(i * 8), 72, "#fff");
    for (let i = 0; i < 6; i++)
      box(i * 118 - 42, 210 + 20 * Math.sin(i), 154, 170, "#94d7bb", 70, false);
  }
  function save(event) {
    s.at = Date.now();
    storeGame(key, s);
    if (event) used(key + "_" + event);
  }
  const replay = copy()[13];
  function done(value) {
    remember(key, s, value);
    save("complete");
  }
  function note(t) {
    toast = t;
    until = time + 1.25;
  }
  function button(id, label, fn) {
    let b = document.createElement("button");
    b.textContent = label;
    b.dataset.feature = key;
    b.dataset.key = key + "_" + id;
    b.onclick = () => {
      if ((!paused && !count) || id === "pause") {
        fn();
        save();
      }
    };
    $("#buttons").append(b);
    return b;
  }
  function dtActive() {
    return !paused && !count;
  }
  function pause() {
    paused = true;
    down = false;
    count = 0;
    pauseB.textContent = "▶ " + u[8];
  }
  function resume() {
    auto = false;
    paused = false;
    count = n === 1 || n === 4 ? 3 : 0;
    pauseB.textContent = "Ⅱ " + u[11];
  }
  const pauseB = button("pause", "Ⅱ " + u[11], () =>
    paused ? resume() : pause(),
  );
  function blur() {
    if (!paused) {
      pause();
      auto = true;
    }
    save();
  }
  function focus() {
    if (auto && !document.hidden && !$("#about")?.open) {
      auto = false;
      resume();
    }
  }
  addEventListener("blur", blur);
  addEventListener("focus", focus);
  document.addEventListener("visibilitychange", () =>
    document.hidden ? blur() : focus(),
  );
  addEventListener("pagehide", () => save());
  const about = $("#about");
  if (about) {
    let restore = false;
    new MutationObserver(() => {
      if (about.open) {
        restore = !paused;
        pause();
      } else if (restore) resume();
    }).observe(about, { attributes: true, attributeFilter: ["open"] });
  }
  let input = () => {},
    draw,
    action = () => {};
  for (const type of [
    "pointerdown",
    "pointermove",
    "pointerup",
    "pointercancel",
  ])
    cv.addEventListener(type, (e) => {
      if (!e.isPrimary) return;
      if (type === "pointerdown" && paused) {
        resume();
        return;
      }
      if (paused || count) return;
      if (type === "pointerdown") {
        down = true;
        cv.setPointerCapture(e.pointerId);
      }
      if (!down) return;
      const r = cv.getBoundingClientRect();
      if (type !== "pointercancel")
        input(
          type.slice(7),
          ((e.clientX - r.left) * 600) / r.width,
          ((e.clientY - r.top) * 340) / r.height,
        );
      if (type !== "pointermove") save();
      if (type === "pointerup" || type === "pointercancel") down = false;
    });
  addEventListener("keydown", (e) => {
    if (
      e.code === "Space" &&
      !e.repeat &&
      !["SELECT", "INPUT"].includes(e.target.tagName) &&
      [0, 4].includes(n)
    ) {
      e.preventDefault();
      if (!paused && !count && !s.won) action();
    }
  });
  const idle = Math.max(
    0,
    Math.min(3600, (Date.now() - (s.at || Date.now())) / 1000),
  );
  if (n === 1) {
    s.help ??= true;
    function setup() {
      s.failed = false;
      s.health = 6;
      s.arrows = s.lv % 2 ? 24 : 18;
      s.enemies = Array.from({ length: s.lv % 2 ? 6 : 3 }, (_, i) => ({
        kind: i % 3,
        hp: 2,
        t: 8 + i * 3,
      }));
    }
    if (!s.enemies) setup();
    else s.active = false;
    let arrow = s.arrow || null,
      aim = null;
    const help = button("assist", u[1], () => (s.help = !s.help));
    const focusB = button("focus", E[23], () => {
      s.focus = !s.focus;
    });
    const go = button("wave", u[17], () => {
      if (end()) {
        if (win()) {
          s.lv = (s.lv + 1) % 2;
          s.cleared = false;
        }
        setup();
        arrow = null;
      }
      s.active = true;
      save("wave");
    });
    const win = () => s.enemies.every((e) => !e.hp),
      end = () => win() || s.health <= 0 || (!s.arrows && !arrow);
    const pos = (i) => [
      345 + (i % 3) * 99,
      245 - Math.floor(i / 3) * 112 + Math.sin(time * 2 + i) * 6,
    ];
    const origin = () => [67 + Math.sin(time * 3) * 5, 237];
    input = (t, x, y) => {
      if (end() || !dtActive()) return;
      if (!s.active) s.active = true;
      if (arrow || !s.arrows) return;
      const [X, Y] = origin(),
        dx = clamp(x - X, 35, 530),
        dy = y - Y;
      const duration = clamp(dx / 430, 0.38, 1.3);
      aim = {
        x: X,
        y: Y,
        vx: dx / duration,
        vy: dy / duration - 175 * duration,
      };
      if (t === "up") {
        arrow = aim;
        aim = null;
        s.arrow = arrow;
        s.arrows--;
        save("shot");
      }
    };
    draw = (dt) => {
      skyScene();
      box(0, 286, 600, 60, "#b2d879", 0, false);
      let [x, y] = origin();
      box(x - 14, y - 15, 28, 46, "#7450bd", 12);
      box(x - 19, y - 43, 38, 34, "#ffda98", 14);
      box(x - 24, y - 47, 45, 13, "#7554c8", 5);
      txt("• •", x + 4, y - 29, 17);
      txt("🏹", x + 22, y, 49);
      line(x, 261, 58, 285);
      line(x, 261, 83, 285);
      focusB.textContent = E[23] + (s.focus ? " ✓" : "");
      if (s.focus && down && aim) dt *= 0.3;
      help.textContent = u[1] + (s.help ? " ✓" : " ×");
      go.hidden = s.active && !end();
      go.textContent = end()
        ? win()
          ? s.lv % 2
            ? replay
            : u[9]
          : u[7]
        : u[17];
      stats.textContent =
        "⚑ " +
        ((s.lv % 2) + 1) +
        "/2   ·   ♥ " +
        s.health +
        "   ·   ➶ " +
        s.arrows;
      if (!s.health) arrow = null;
      if (!s.active || end()) dt = 0;
      if (arrow && dt) {
        arrow.x += arrow.vx * dt;
        arrow.vy += 350 * dt;
        arrow.y += arrow.vy * dt;
        line(
          arrow.x,
          arrow.y,
          arrow.x - 22,
          arrow.y - (22 * arrow.vy) / arrow.vx,
          "#793215",
          6,
        );
        if (arrow.x > 610 || arrow.y > 335) arrow = null;
      }
      s.enemies.forEach((e, i) => {
        if (!e.hp) return;
        const [X, Y] = pos(i);
        box(
          X - 30,
          Y - 32,
          60,
          64,
          ["#8ba6ff", "#ff7a65", "#75d898"][e.kind],
          16,
        );
        txt(["🛡", "⚡", "✚"][e.kind], X, Y, 29);
        txt("♥".repeat(e.hp), X, Y - 45, 16);
        if (e.kind === 0) line(X - 36, Y - 3, X - 36, Y + 30, "#483d71", 10);
        if (
          dt &&
          arrow &&
          Math.abs(arrow.x - X) < 32 &&
          Math.abs(arrow.y - Y) < 32
        ) {
          if (e.kind === 0 && arrow.y > Y - 5 && arrow.vy < 175) note("🛡 ↑");
          else {
            e.hp--;
            e.t = 9;
            s.arrow = null;
            save("hit");
          }
          arrow = null;
        }
        if (!e.hp) return;
        e.t -= dt;
        box(X - 30, Y + 35, 60, 7, "white", 3, false);
        box(
          X - 30,
          Y + 35,
          60 * clamp(1 - e.t / 10, 0, 1),
          7,
          "#e54734",
          2,
          false,
        );
        if (dt && e.t < 0) {
          let other = s.enemies.find((a) => a.hp === 1 && a !== e);
          if (e.kind === 2 && other) other.hp = 2;
          else s.health = Math.max(0, s.health - (e.kind === 1 ? 2 : 1));
          e.t = 10;
          save();
        }
      });
      if (s.arrow && !arrow) {
        s.arrow = null;
        save();
      } else s.arrow = arrow;
      if (aim && down) {
        if (s.help)
          for (let t = 0; t < 0.74; t += 0.06)
            box(
              aim.x + aim.vx * t,
              aim.y + aim.vy * t + 175 * t * t,
              6,
              6,
              ink,
              3,
              false,
            );
        txt("➶ " + Math.round(aim.vx / 4.3) + "%", 100, 30);
      }
      if (win() && !s.cleared) {
        s.cleared = true;
        done("⚑ " + ((s.lv % 2) + 1) + " · ♥ " + s.health + " · ➶ " + s.arrows);
      }
      if (end() && !win() && !s.failed) {
        s.failed = true;
        save("fail");
      }
      if (end()) txt(win() ? "★ " + u[10] : u[7], 300, 310);
    };
  }
  if (n === 2) {
    const levels = [
      [230, 230],
      [245, 190],
      [175, 250],
      [245, 120],
      [115, 230],
      [170, 160],
      [250, 130],
      [100, 210],
    ];
    let road = s.road || [],
      erase = false,
      prev,
      car = null,
      won = !!s.won,
      reason = "";
    let undoStack = [];
    const undoRoad = button("road_undo", E[21], () => {
      if (!car && !won && undoStack.length) {
        road = s.road = undoStack.pop();
        reason = "";
      }
    });
    const edit = button("erase", u[3], () => {
      erase = !erase;
      edit.textContent = erase ? u[16] : u[3];
    });
    const drive = button("drive", u[2], () => {
      if (won) {
        s.lv = (s.lv + 1) % 8;
        undoStack = [];
        erase = false;
        edit.textContent = u[3];
        s.tries = 0;
        road = s.road = [];
        s.won = won = false;
        reason = "";
        return;
      }
      if (car) return;
      s.tries = (s.tries || 0) + 1;
      car = { x: 24, v: 144 };
      reason = "";
      save("drive");
    });
    const height = (i) =>
      i <= 8 ? levels[s.lv][0] : i >= 52 ? levels[s.lv][1] : road[i];
    input = (t, x, y) => {
      if (car || won) return;
      const i = clamp(Math.round(x / 10), 8, 52),
        v = clamp(y, 60, 285);
      if (t === "down") {
        undoStack.push(road.slice());
        if (undoStack.length > 24) undoStack.shift();
      }
      if (t === "down" || !prev) prev = [i, v];
      for (let j = Math.min(i, prev[0]); j <= Math.max(i, prev[0]); j++) {
        const z =
          i === prev[0] ? v : v + ((prev[1] - v) * (i - j)) / (i - prev[0]);
        road[j] = erase ? null : Math.round(z);
      }
      if (t === "up" && !erase) {
        const a = road.slice();
        for (let j = 9; j <= 51; j++)
          if (a[j] != null && Math.abs(j - i) <= 2)
            road[j] = ((a[j - 1] ?? a[j]) + 2 * a[j] + (a[j + 1] ?? a[j])) / 4;
      }
      prev = [i, v];
      s.road = road;
      reason = "";
    };
    draw = (dt) => {
      skyScene();
      for (let x of [0, 520])
        box(x, levels[s.lv][x ? 1 : 0], 80, 300, "#daa375", 4);
      for (let i = 0; i < 60; i++) {
        let y = height(i),
          z = height(i + 1);
        if (y != null && z != null)
          line(
            i * 10,
            y,
            i * 10 + 10,
            z,
            Math.abs(y - z) > 14 ? "#ee5542" : ink,
            6,
          );
        else if (y != null) txt("•", i * 10, y);
      }
      if (s.lv >= 4) {
        line(180, 70, 180, 280, "#ffffff99", 3);
        txt("⚡", 180, 46, 36);
      }
      txt("🏁", 565, levels[s.lv][1] - 32, 36);
      if (car && dt) {
        let i = Math.floor(car.x / 10),
          slope = (height(i + 1) - height(i)) / 10;
        if (height(i + 1) == null) reason = u[13];
        else if (Math.abs(slope) > 1.4) reason = u[14];
        else {
          car.v = clamp(
            car.v +
              dt *
                (s.lv >= 4 && car.x > 180
                  ? 380 * slope - 14
                  : (167 - car.v) * 5 + 210 * slope),
            0,
            310,
          );
          if (car.v < 5) reason = u[15];
          car.x += dt * car.v;
        }
        if (reason) {
          s.problem = [i, reason];
          car = null;
          save("fail");
        } else if (car.x >= 554) {
          s.won = won = true;
          car = null;
          done("⚑ " + (s.lv + 1) + " · 🚚 ×" + (s.tries || 1));
        }
      }
      let x = won ? 554 : car?.x || 24,
        i = Math.floor(x / 10),
        y = height(i) + (height(i + 1) - height(i)) * (x / 10 - i);
      c.save();
      c.translate(x, y - 22);
      c.scale(-1, 1);
      txt("🚚", 0, 0, 42);
      c.restore();
      if (reason && s.problem)
        txt("✕", s.problem[0] * 10, height(s.problem[0]) || 180, 28, "#de4026");
      if (won) txt("✓ " + u[10], 300, 310, 23);
      else if (reason) txt(reason, 300, 310, 21);
      undoRoad.disabled = !!car || won || !undoStack.length;
      drive.disabled = !!car;
      drive.textContent = won
        ? s.lv === 7
          ? replay
          : u[9]
        : reason
          ? u[7]
          : u[2];
      stats.textContent =
        "⚑ " +
        (s.lv + 1) +
        "/8   ·   ✎ " +
        road.slice(9, 52).filter((v) => v != null).length +
        "/43 · 🚚 ×" +
        (s.tries || 0);
    };
  }
  if (n === 3) {
    const back=document.createElement("a");
    back.href=location.pathname;back.textContent="↩ "+cafeCopy[lang].split("|")[0];
    $("#mini").append(back);
    const guests = ["🐱", "🐹", "🐰", "🐶", "🦊", "🐼"];
    const cycle = () => 6 - s.lv * 0.36,
      rate = () => 1 + Math.floor(s.lv / 3);
    s.pending = (s.pending || 0) + Math.floor((idle * rate()) / cycle() / 4);
    s.progress ??= 0;
    let boost = s.boost || 0;
    const claim = button("claim", u[5], () => {
      s.cash += s.pending;
      s.pending = 0;
      save("claim");
    });
    const price = () => 6 + s.lv * 4;
    const upgrade = button("upgrade", u[4], () => {
      if (s.lv < 10 && s.cash >= price()) {
        s.cash -= price();
        s.lv++;
        save("upgrade");
        if (s.lv === 10) done("★ 10 · ☕ " + (s.sales || 0));
        else remember(key, s, "★ " + s.lv + " · ☕ " + (s.sales || 0));
      }
    });
    input = (t, x, y) => {
      if (
        t === "down" &&
        x > 415 &&
        x < 565 &&
        y > 155 &&
        y < 310 &&
        boost <= 0
      ) {
        s.boost = boost = 6;
        note("♥ ×2");
        save("boost");
      }
    };
    draw = (dt) => {
      skyScene();
      s.boost = boost = Math.max(0, boost - dt);
      s.progress += (dt * (boost > 0 ? 2 : 1)) / cycle();
      if (dt && s.progress >= 1) {
        s.progress--;
        s.cash += rate();
        s.sales = (s.sales || 0) + 1;
        if (s.sales % 5 === 0) {
          s.cash += 5;
          used("cafe_tip");
        }
        note("+" + rate() + (s.sales % 5 === 0 ? " +5 ★" : "") + " 🪙");
        save();
      }
      box(38, 37, 524, 240, "#fce4bd", 24);
      for (let i = 0; i < 10; i++)
        box(40 + i * 52, 32, 52, 64, i % 2 ? "#fff9e7" : "#ff9187", 14);
      for (let i = 0; i < rate(); i++) txt(guests[i], 110 + i * 85, 148, 64);
      box(
        40,
        175,
        520,
        74,
        ["#cd945a", "#fbb05d", "#ef8d85", "#bb99ea"][rate() - 1],
        10,
      );
      for (let i = 0; i <= s.lv; i++) txt("☕", 72 + 45 * i, 201, 31);
      txt(guests[(s.sales || 0) % 6], 490, 232, 98);
      if (boost > 0)
        txt("×2 · " + Math.ceil(boost) + "s", 490, 134, 23, "#ac2840");
      box(50, 295, 500, 20, "#fff");
      box(50, 295, 500 * s.progress, 20, "#ffac60");
      stats.textContent =
        "★ " +
        s.lv +
        "/10   ·   🪙 " +
        s.cash +
        "   ·   +" +
        rate() +
        " / " +
        cycle().toFixed(2) +
        "s · ☕ " +
        (s.sales || 0);
      upgrade.disabled = s.cash < price() || s.lv >= 10;
      upgrade.textContent = s.lv === 10 ? u[10] : u[4] + " 🪙 " + price();
      stats.textContent += " · ★ " + ((s.sales || 0) % 5) + "/5 → +5";
      claim.hidden = !s.pending;
      claim.textContent = u[5] + " +" + s.pending;
    };
  }
  if (n === 4) {
    let x = s.won ? 1800 + s.lv * 250 : 0,
      y = 245,
      v = 0,
      checkpoint = s.checkpoint || 0,
      run = false,
      over = false,
      win = !!s.won,
      angle = 0,
      parts = [],
      practice = !!s.practice;
    s.paid ??= [];
    const length = () => 1800 + s.lv * 250;
    const spikes = () =>
      Array.from({ length: 3 + s.lv }, (_, i) => 420 + i * (470 - 30 * s.lv));
    let combo = 0,
      lastCut = -10;
    const mode = button("practice", u[6], () => {
      s.practice = practice = !practice;
      mode.textContent = u[6] + (practice ? " ✓" : "");
    });
    mode.textContent = u[6] + (practice ? " ✓" : "");
    const start = button("flip", u[17], () => action());
    function jump() {
      if (win) {
        s.lv = (s.lv + 1) % 5;
        s.paid = [];
        s.chainBonus = 0;
        s.checkpoint = checkpoint = 0;
        s.won = win = false;
        over = false;
        x = 0;
        y = 245;
        v = 0;
        parts = [];
        save();
        return;
      }
      if (!run) {
        x = practice ? checkpoint : 0;
        combo = 0;
        lastCut = -10;
        run = true;
        over = false;
        y = 245;
        v = 0;
        save("run");
      }
      v = -370;
    }
    action = jump;
    input = (t) => {
      if (t === "down" && !win) jump();
    };
    draw = (dt) => {
      skyScene();
      const speed = 185 + 18 * s.lv;
      if (run && dt) {
        x += speed * dt;
        v += 950 * dt;
        y += v * dt;
        if (y >= 245) {
          y = 245;
          v = 0;
        }
        if (y < 30) {
          y = 30;
          v = 20;
        }
        angle += dt * 10;
      }
      box(0, 268, 600, 75, "#edb983", 0);
      for (const z of spikes()) {
        const X = z - x + 88;
        if (X < -60 || X > 640) continue;
        for (let j = 0; j < 3; j++) {
          let a = X + j * 19;
          line(a - 10, 264, a, 219, ink, 7);
          line(a, 219, a + 10, 264, ink, 7);
          line(a, 230, a, 260, "#fc4945", 9);
          line(a - 3, 247, a + 3, 243, "white", 4);
        }
        if (dt && run && x > z - 9 && x < z + 47 && y > 210) {
          run = false;
          over = true;
          save("fail");
        }
        if (run && x > z + 75 && x < z + 95) s.checkpoint = checkpoint = z + 80;
      }
      for (let j = 1; j * 92 < length() - 90; j++) {
        let z = j * 92,
          X = z - x + 88;
        if (
          X < -40 ||
          X > 640 ||
          spikes().some((a) => Math.abs(z - a - 20) < 54)
        )
          continue;
        let Y = j % 3 ? 235 : 159;
        if (s.paid.includes(j)) continue;
        txt(j % 2 ? "🍉" : "🪵", X, Y, 48);
        if (dt && run && dist(X - 88, Y - y) < 40) {
          combo = time - lastCut < 1.25 ? combo + 1 : 1;
          lastCut = time;
          s.bestCombo = Math.max(combo, s.bestCombo || 0);
          if (combo % 3 === 0) {
            s.cash += 3;
            s.chainBonus = (s.chainBonus || 0) + 3;
            note("🔥 +3");
          }
          s.paid.push(j);
          s.cash += j % 2 ? 1 : 2;
          for (let h = 0; h < 9; h++)
            parts.push({
              x: X,
              y: Y,
              vx: Math.random() * 320 - 160,
              vy: -Math.random() * 270,
              c: j % 2 ? "#f05e60" : "#99471e",
            });
          save();
        }
      }
      parts = parts.filter((p) => p.y < 320);
      parts.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 610 * dt;
        box(p.x, p.y, 9, 9, p.c, 2, false);
      });
      let end = length() - x + 88;
      box(end, 38, 24, 228, "white", 4);
      box(end, 135, 24, 58, "#ffcd33", 4);
      if (run && x >= length()) {
        s.won = win = true;
        run = false;
        const bonus = y >= 135 && y <= 193 ? 15 : 0;
        s.cash += bonus;
        s.bonus = bonus;
        done(
          "⚑ " +
            (s.lv + 1) +
            (practice ? " ⚙" : "") +
            " · 🪙 " +
            s.paid.reduce(
              (sum, j) => sum + (j % 2 ? 1 : 2),
              s.chainBonus || 0,
            ) +
            " + " +
            bonus,
        );
        note("🏁 +" + bonus);
      }
      c.save();
      c.translate(88, y);
      c.rotate(angle);
      box(-30, -9, 38, 18, "#fff", 4);
      box(7, -6, 22, 12, "#9365ec");
      c.restore();
      stats.textContent =
        "⚑ " +
        (s.lv + 1) +
        "/5   ·   🪙 " +
        s.cash +
        "   ·   " +
        Math.min(100, Math.floor((x / length()) * 100)) +
        "%";
      start.textContent = win
        ? s.lv === 4
          ? replay
          : u[9]
        : over
          ? u[7]
          : run
            ? "↻"
            : u[17];
      stats.textContent +=
        " · 🔥 " +
        (time - lastCut < 1.25 ? combo : 0) +
        " / " +
        (s.bestCombo || 0);
      mode.disabled = run || win;
      if (win) stats.textContent += " · 🏁 +" + (s.bonus || 0);
      if (!run) txt(win ? "★ " + u[10] : over ? u[7] : u[17], 300, 80, 32);
    };
  }
  function frame(now) {
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    if (!paused) count = Math.max(0, count - dt);
    const step = paused || count ? 0 : dt;
    time += step;
    c.clearRect(0, 0, 600, 340);
    draw(step);
    if (until > time) txt(toast, 300, 90, 25);
    if (paused || count) {
      box(0, 0, 600, 340, "#15142ba8", 0, false);
      txt(paused ? "▶ " + u[8] : Math.ceil(count), 300, 170, 40, "white");
    }
    if (time - stamp > 3 && (n === 3 || n === 1)) {
      save();
      stamp = time;
    }
    requestAnimationFrame(frame);
  }
  save(old ? "resume" : "start");
  requestAnimationFrame(frame);
}
