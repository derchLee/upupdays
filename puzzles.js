const brainCopy = {
  zh: "午夜熄灯|点击一格，同时翻转上下左右。熄灭所有灯。|数字滑轨|点击空位旁的数字，按从左到右、从上到下排好，空位留在右下角。|彩虹塔|先点起点再点终点，将整座塔移到最右侧。大盘不能压小盘。|最近玩过|撤销|下一关|关卡|继续上次进度|返回游戏|最近成绩|重新开始",
  en: "Midnight Lights|Toggle a light and its four neighbors. Turn them all off.|Slide Nine|Slide tiles into the gap. Sort in reading order with the gap last.|Rainbow Towers|Tap two posts to move a disc. Move all to the right. Smaller discs go on top.|Recently played|Undo|Next level|Level|Resumed|Back to games|Recent results|Restart",
  de: "Lichter aus|Schalte ein Feld und seine vier Nachbarn um. Lösche alle Lichter.|Zahlenschieber|Schiebe die Zahlen in Lesereihenfolge. Lücke unten rechts.|Regenbogenturm|Wähle zwei Stäbe. Bringe alles nach rechts. Klein liegt auf groß.|Zuletzt gespielt|Zurück|Weiter|Stufe|Fortgesetzt|Alle Spiele|Ergebnisse|Neustart",
  fr: "Nuit noire|Inverse une case et ses quatre voisines. Éteins tout.|Taquin|Range les nombres dans le sens de lecture. Vide en bas à droite.|Tours arc-en-ciel|Choisis deux tiges. Déplace tout à droite sans poser un grand disque sur un petit.|Jeux récents|Annuler|Suite|Niveau|Reprise|Tous les jeux|Résultats|Rejouer",
  es: "Apaga las luces|Invierte una luz y sus cuatro vecinas. Apágalas todas.|Desliza números|Ordena los números por filas. Deja el hueco abajo a la derecha.|Torres arcoíris|Elige dos postes. Lleva todo a la derecha. Los discos pequeños van encima.|Recientes|Deshacer|Siguiente|Nivel|Continuar|Ver juegos|Resultados|Reiniciar",
  ja: "真夜中の灯り|押したマスと上下左右が反転。すべて消そう。|数字スライド|空きに数字を動かし左上から順に並べよう。空きは右下。|虹の塔|棒を2本選び右端に塔を移そう。小さい円盤が上。|最近遊んだゲーム|戻す|次へ|レベル|続きから|ゲーム一覧|最近の記録|やり直す",
  ko: "한밤의 불빛|선택한 칸과 상하좌우가 바뀝니다. 모두 끄세요.|숫자 슬라이드|숫자를 왼쪽 위부터 순서대로 놓고 오른쪽 아래를 비우세요.|무지개 탑|기둥 두 개를 눌러 모두 오른쪽으로 옮기세요. 작은 원판이 위로 갑니다.|최근 게임|실행 취소|다음|레벨|이어서 하기|게임 목록|기록|다시 시작",
};
const copy = () => brainCopy[lang].split("|");
const colors = [
  "#ff866c",
  "#ffd560",
  "#80dbba",
  "#93caff",
  "#b49ced",
  "#f8a3c5",
  "#fff3ce",
];
const puzzles = ["midnight_lights", "slide_nine", "rainbow_towers"];
puzzles.forEach((key, n) => {
  const cover =
    n === 2
      ? '<path d="M0 -66V56M-88 56H88" stroke-width="8"/>' +
        [0, 1, 2, 3]
          .map(
            (i) =>
              '<rect x="-' +
              (26 + i * 15) +
              '" y="' +
              (-48 + i * 26) +
              '" width="' +
              (52 + i * 30) +
              '" height="25" rx="11" fill="' +
              colors[i] +
              '"/>',
          )
          .join("")
      : '<g transform="rotate(-8)">' +
        Array.from({ length: 9 }, (_, i) => {
          const x = (i % 3) * 46 - 46,
            y = Math.floor(i / 3) * 46 - 46;
          return (
            '<g transform="translate(' +
            x +
            " " +
            y +
            ')"><rect x="-21" y="-21" width="42" height="42" rx="9" fill="' +
            (n
              ? i === 8
                ? "none"
                : colors[i % 5]
              : i % 2
                ? "#403b69"
                : "#ffe16c") +
            '"/><text text-anchor="middle" y="9" stroke="none" fill="#252337" font-size="26" font-weight="bold">' +
            (n ? (i === 8 ? "" : i + 1) : i % 2 ? "" : "✦") +
            "</text></g>"
          );
        }).join("") +
        "</g>";
  arcade.push({ key, color: ["#bfb2fa", "#a5e6d7", "#ffcf9e"][n], cover });
});
const keys = [
  "sunny_pairs",
  ...arcade.map((x) => x.key),
  ...additions.map((x) => x[0]),
];
const currentGame = keys.indexOf(document.body.dataset.game);
const linkFor = (i) =>
  "games/" +
  keys[i].replaceAll("_", "-") +
  "/" +
  (location.protocol === "file:" ? "index.html" : "");
const titleFor = (i) =>
  i === 0 ? L[19] : i < 4 ? words()[2 * i - 2] : copy()[2 * i - 8];
function loadGame(k, def = null) {
  try {
    return JSON.parse(localStorage.getItem("up2:" + k)) ?? def;
  } catch {
    return def;
  }
}
function storeGame(k, v) {
  try {
    localStorage.setItem("up2:" + k, JSON.stringify(v));
  } catch {}
}
function remember(k, state, result) {
  storeGame(k, state);
  if (result !== undefined) {
    storeGame(
      k + "-scores",
      [result, ...loadGame(k + "-scores", [])].slice(0, 5),
    );
    results(k);
  }
}
function results(k) {
  const a = loadGame(k + "-scores", []);
  $("#records").textContent = a.length
    ? copy()[12] + "  ·  " + a.join("  /  ")
    : "";
}
function puzzle(n) {
  const daily = document.body.dataset.daily,
    date = new Date().toISOString().slice(0, 10);
  let seed = Number(date.replaceAll("-", ""));
  const key = daily ? "daily_" + date : puzzles[n],
    saved = loadGame(key);
  if (daily) results(key);
  let level = saved?.level || (daily ? 6 : 1),
    board,
    initial,
    history = [],
    selected = -1,
    moves = 0,
    size,
    won = false;
  const rand = (max) =>
    Math.floor(
      (daily
        ? (seed = (seed * 16807) % 2147483647) / 2147483647
        : Math.random()) * max,
    );
  function neighbors(i) {
    return [i - 1, i + 1, i - size, i + size].filter(
      (j) =>
        j >= 0 && j < size * size && Math.abs((i % size) - (j % size)) <= 1,
    );
  }
  function flip(i) {
    for (const j of [i, ...neighbors(i)]) board[j] ^= 1;
  }
  function solved() {
    return n === 0
      ? board.every((v) => !v)
      : n === 1
        ? board.every((v, i) => v === (i + 1) % board.length)
        : board[2].length === size;
  }
  function fresh() {
    size =
      n === 2
        ? Math.min(7, level + 2)
        : Math.min(n === 0 ? 5 : 4, 3 + Math.floor((level - 1) / 4));
    const prior = loadGame(key + "-layout-" + level);
    if (!daily && prior) {
      initial = prior;
      board = structuredClone(prior);
      return;
    }
    if (n === 2)
      board = [Array.from({ length: size }, (_, i) => size - i), [], []];
    else
      do {
        board = Array.from({ length: size * size }, (_, i) =>
          n ? (i + 1) % (size * size) : 0,
        );
        let prev = -1;
        for (
          let t = 0;
          t < (n ? 8 + Math.min(level, 24) * 3 : 3 + Math.min(level, 15));
          t++
        ) {
          if (!n) flip(rand(board.length));
          else {
            const gap = board.indexOf(0),
              opts = neighbors(gap).filter((j) => j !== prev),
              j = opts[rand(opts.length)];
            prev = gap;
            board[gap] = board[j];
            board[j] = 0;
          }
        }
      } while (solved());
    initial = structuredClone(board);
    if (!daily) storeGame(key + "-layout-" + level, initial);
  }
  if (saved) {
    ({ size, initial, board, moves, history, won } = saved);
    if (!daily) storeGame(key + "-layout-" + level, initial);
  } else fresh();

  show(
    '<div id="arc"><h2></h2><p></p><div id="meter"></div><div id="field"></div><div id="result"></div><div class="actions"><button id="undo"></button><button id="again" class="pill"></button></div></div>',
  );

  const limit = [18, 24, 5][n];
  const bestKey = () => key + "-best-" + level;
  const layout = () => JSON.stringify(initial);
  const bestMoves = () => {
    const best = loadGame(bestKey());
    return best?.board === layout() ? best.moves : null;
  };
  const hint = power("hint", E[20], $("#arc .actions"), () => {
    if (won) return;
    const path =
      n === 2
        ? towerHint(board, size)
        : [n ? slideHint(board, size) : lightHint(board, size)];
    if (!path) return;
    if (n === 2) selected = -1;
    draw();
    path.forEach((i) => $("#field").children[i]?.classList.add("hinted"));
    if (n === 2) $("#result").textContent = path.map((i) => i + 1).join(" → ");
    used((daily ? "daily" : key) + "_hint");
  });
  function draw() {
    hint.disabled = won;
    const w = copy();
    $("#arc h2").textContent = w[2 * n];
    $("#arc p").textContent = w[2 * n + 1];
    $("#meter").textContent =
      (daily ? date : w[9] + " " + level + (level > limit ? "" : "/" + limit)) +
      "   ·   " +
      L[22] +
      " " +
      moves;
    $("#result").textContent = won
      ? L[21]
      : n === 2
        ? "→ ③   ·   " + (2 ** size - 1)
        : "";
    if (n === 1 && !won)
      $("#result").textContent =
        E[32] +
        " " +
        board.filter((v, i) => v === i + 1).length +
        "/" +
        (board.length - 1);
    if (daily) {
      const rec = loadGame("streak");
      $("#result").textContent +=
        " · 🔥 " +
        (Date.parse(date) - Date.parse(rec?.date) <= 86400000 ? rec.count : 0);
    }
    const best = bestMoves();
    if (best)
      $("#result").textContent +=
        "  ·  " + words()[8] + " " + best + " " + L[22];
    $("#undo").textContent = "↶ " + w[7];
    $("#undo").disabled = won || !history.length;
    $("#again").textContent =
      won && !daily && level < limit ? w[8] + " →" : w[13];
    const field = $("#field");
    field.className = "puzzle";
    field.style.setProperty("--cols", n === 2 ? 3 : size);
    field.style.background = n === 0 ? "#302e4e" : arcade[n + 3].color;
    field.innerHTML = board
      .map((v, i) =>
        n === 2
          ? '<button class="post ' +
            (selected === i ? "chosen" : "") +
            '" data-i="' +
            i +
            '" aria-label="' +
            (i + 1) +
            '">' +
            v
              .map(
                (d) =>
                  '<i style="width:' +
                  (25 + (72 * d) / size) +
                  "%;background:" +
                  colors[d - 1] +
                  '"></i>',
              )
              .join("") +
            "</button>"
          : '<button class="cell" data-i="' +
            i +
            '" style="background:' +
            (n ? (v ? "#fff9e8" : "#0002") : v ? "#ffdb57" : "#514f73") +
            '">' +
            (n ? v || "" : v ? "✦" : "") +
            "</button>",
      )
      .join("");
    remember(key, { level, size, initial, board, history, moves, won });
  }
  $("#arc").addEventListener("translate", draw);
  $("#field").onclick = (e) => {
    const el = e.target.closest("button");
    if (!el || won) return;
    const i = +el.dataset.i,
      old = structuredClone(board);
    if (!n) flip(i);
    if (n === 1) {
      let j = board.indexOf(0);
      if (!neighbors(j).includes(i)) {
        $("#result").textContent = w[3];
        return;
      }
      board[j] = board[i];
      board[i] = 0;
    }
    if (n === 2) {
      if (selected < 0 || selected === i) {
        selected = selected === i || !board[i].length ? -1 : i;
        draw();
        return;
      }
      if (board[i].at(-1) < board[selected].at(-1)) {
        $("#result").textContent = "✕ " + w[5];
        return;
      }
      board[i].push(board[selected].pop());
      selected = -1;
    }
    history.push(old);
    if (history.length > 150) history.shift();
    moves++;
    won = solved();
    if (won) {
      if (daily) {
        const prev = loadGame("streak");
        if (prev?.date !== date)
          storeGame("streak", {
            date,
            count:
              Date.parse(date) - Date.parse(prev?.date) === 86400000
                ? prev.count + 1
                : 1,
          });
      }
      storeGame(bestKey(), {
        board: layout(),
        moves: Math.min(moves, bestMoves() ?? Infinity),
      });
      remember(
        key,
        { level, size, initial, board, history, moves, won },
        (daily ? date : "L" + level) + " · " + L[22] + " " + moves,
      );
      used((daily ? "daily" : key) + "_complete");
    }
    draw();
  };
  $("#undo").onclick = () => {
    if (!won && history.length) {
      used((daily ? "daily" : key) + "_undo");
      board = history.pop();
      moves--;
      selected = -1;
      draw();
    }
  };
  $("#again").onclick = () => {
    if (won && !daily) {
      level = level >= limit ? 1 : level + 1;
      fresh();
    } else board = structuredClone(initial);
    history = [];
    moves = 0;
    won = false;
    selected = -1;
    draw();
    used((daily ? "daily" : key) + "_start");
  };
  draw();
  used((daily ? "daily" : key) + (saved ? "_resume" : "_start"));
}
