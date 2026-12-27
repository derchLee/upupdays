const $ = (s) => document.querySelector(s),
  svg = (body, box = "0 0 360 200", cls = "") =>
    '<svg aria-hidden="true" class="' +
    cls +
    '" viewBox="' +
    box +
    '" stroke="#23231f" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" fill="none">' +
    body +
    "</svg>";
const star =
  '<path fill="#fff9e9" d="M0 -14 Q2 -2 12 0 Q2 2 0 14 Q-2 2 -12 0 Q-2 -2 0 -14Z"/>';
const sun =
  "<g>" +
  Array.from(
    { length: 12 },
    (_, i) =>
      '<path transform="rotate(' +
      i * 30 +
      ')" d="M0 -53v-12" stroke-width="5"/>',
  ).join("") +
  '<circle r="43" fill="#ffce40"/><path d="M-14 -9v8M12 -9v8" stroke-width="6"/><path d="M-15 10q14 19 30 0"/><path stroke="#ff8854" stroke-width="7" d="M-29 6h6M23 6h6"/></g>';
const pad =
  '<path d="M-37 -29 Q-57 -29 -64 23 Q-66 53 -44 42 L-24 23 H24 L44 42 Q66 53 64 23 Q57 -29 37 -29 Z" fill="#9381ed"/><path d="M-37 -36 Q-57 -36 -64 16 Q-66 46 -44 35 L-24 16 H24 L44 35 Q66 46 64 16 Q57 -36 37 -36 Z" fill="#bbaaff"/><path fill="#fff" d="M-39 -14h9v-9h10v9h9v10h-9v9h-10v-9h-9Z"/><circle cx="24" cy="-4" r="7" fill="#ff7149"/><circle cx="40" cy="-18" r="7" fill="#ffdb46"/>';
$("#decor").innerHTML =
  svg(
    sun + '<g transform="translate(53 -50)">' + star + "</g>",
    "-85 -75 170 150",
    "side",
  ) +
  svg(
    pad + '<path d="M-56 -43l-9 -12m24 9l-1 -13M-67 -30l-14 -4"/>',
    "-85 -75 170 150",
    "side right",
  );
const art = [
  '<g transform="rotate(-12)"><rect x="-74" y="-62" width="107" height="109" rx="12" fill="white"/><path fill="#9cceff" d="M-62 -49H21V22H-62Z"/><circle cx="-41" cy="-30" r="9" fill="#ffdb59"/><path fill="#92dfab" d="M-62 7L-33 -12L-20 -3L1 -23L21 2V22H-62Z"/></g><g transform="translate(32 17) rotate(11)"><rect x="-48" y="-40" width="107" height="82" rx="15" fill="#ff744e"/><path fill="white" d="M-9 -20L24 1L-9 21Z"/></g>',
  '<g transform="rotate(9)"><rect x="-65" y="-59" width="130" height="125" rx="15" fill="#fff"/><rect x="-52" y="-46" width="104" height="87" rx="7" fill="#ffdf7a"/><circle cx="20" cy="-19" r="15" fill="#ff805d"/><path fill="#47b595" d="M-52 5Q-19 -27 12 11L52 1V41H-52Z"/><path fill="#94df99" d="M-52 35Q-6 22 10 10T52 3V41H-52Z"/></g><g transform="translate(-56 -45) scale(1.7)">' +
    star +
    "</g>",
  '<g transform="rotate(-6)"><rect x="-80" y="-49" width="160" height="112" rx="16" fill="#24243a"/><rect x="-80" y="-56" width="160" height="112" rx="16" fill="#fff"/><path d="M-80 -29H80"/><path stroke="#ff744e" stroke-width="8" d="M-64 -42h1m13 0h1m13 0h1"/><path d="M-62 18H-38L-21 -9L-5 38L14 -14L30 18H61" stroke="#5070ec" stroke-width="8"/></g>',
  '<g transform="rotate(-9)"><path d="M-37 0V-29a37 37 0 0 1 74 0V0" stroke-width="21"/><path d="M-37 0V-29a37 37 0 0 1 74 0V0" stroke="white" stroke-width="14"/><rect x="-56" y="-15" width="112" height="84" rx="16" fill="#ffc53e"/><path fill="#272723" d="M-6 30a12 12 0 1 1 12 0L9 46H-9Z"/></g>',
  '<g transform="translate(-30 0) rotate(-14)"><rect x="-48" y="-60" width="96" height="120" rx="12" fill="#b9a2ff"/><text fill="white" stroke="none" font-size="68" y="25" x="-18">?</text></g><g transform="translate(37 3) rotate(12)"><rect x="-48" y="-60" width="96" height="120" rx="12" fill="white"/><g transform="scale(.64)">' +
    sun +
    "</g></g>",
];
let f = location.hash === "#games" ? 2 : 0,
  L,
  lang;
const automatic = {
  zh: "跟随系统",
  en: "Auto",
  de: "Auto",
  fr: "Auto",
  es: "Auto",
  ko: "시스템",
  ja: "自動",
};
function preferredLanguage() {
  return (
    (navigator.languages?.length
      ? navigator.languages
      : [navigator.language || "en"]
    )
      .map((tag) => tag.toLowerCase().split(/[-_]/)[0])
      .find((code) => Object.hasOwn(locales, code)) || "en"
  );
}
let mode = "auto";
try {
  const saved = localStorage.getItem("up-lang");
  if (Object.hasOwn(locales, saved)) mode = saved;
} catch {}
lang = mode === "auto" ? preferredLanguage() : mode;
function syncLanguage() {
  if (mode !== "auto") return;
  const next = preferredLanguage();
  if (next !== lang) {
    lang = next;
    render();
  }
}
window.addEventListener("languagechange", syncLanguage);
window.addEventListener("pageshow", syncLanguage);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) syncLanguage();
});
const data = [
  ["MediaKit", "Web", "#c7b7ff", "mediakit"],
  ["Stillmint", "Stillmint", "#a9e5d0", "stillmint"],
  ["Silivue", "macOS", "#acdaff", "silivue"],
  ["BookmarkCipher", "Chrome", "#ffbea0", "bookmark"],
  ["Sunny Pairs", "Game · Demo", "#ffe286"],
];
for (const entry of arcade) {
  data.push(["", "", entry.color]);
  art.push(entry.cover);
}
const dialog = $("dialog");
function show(html) {
  $("#content").innerHTML = html;
  if (currentGame >= 0) {
    if (!dialog.open) dialog.show();
  } else dialog.showModal();
}
function filterBy(i) {
  if (location.hash === "#games" || i === 2)
    history.replaceState(null, "", i === 2 ? "#games" : "#all");
  clickEvent("filter", "filter_" + i);
  f = i;
  render();
  used("filter_" + i);
}
function render() {
  L = locales[lang];
  document.documentElement.lang = lang;
  document.title = "UpUpDays — " + L[1] + " " + L[2];
  $("#lang").options[0].textContent = automatic[lang];
  $("#lang").value = mode;
  if (dialog.open) {
    if ($("#arc")) $("#arc").dispatchEvent(new Event("translate"));
    else if ($("#board")) {
      $("#content h2").textContent = L[19];
      $("#content .pill").textContent = L[20];
      $("#status").dispatchEvent(new Event("translate"));
    } else $("#content p").textContent = L[6];
  }
  $("#lang").setAttribute("aria-label", L[23]);
  $("#close").setAttribute("aria-label", L[24]);
  $("h1").innerHTML = L[1] + "<br><em>" + L[2] + "</em>";
  $("main p").textContent = L[3];
  $(".pill").textContent = L[4] + " ↗";
  document.querySelectorAll(".about").forEach((b) => {
    b.textContent = L[5];
    b.onclick = () => {
      clickEvent("about", b.closest("header") ? "about_top" : "about_bottom");
      show("<h2>UpUpDays</h2><p>" + L[6] + "</p>");
    };
  });
  $("#tabs").innerHTML = L.slice(7, 10)
    .map(
      (x, i) =>
        '<button class="' +
        (i === f ? "active" : "") +
        '" aria-pressed="' +
        (i === f) +
        '" data-key="filter_' +
        i +
        '" onclick="filterBy(' +
        i +
        ')">' +
        x +
        "</button>",
    )
    .join("");
  const ids = data.map((_, i) => i).filter((i) => !f || (i >= 4 ? 2 : 1) === f);
  $("small").textContent = ids.length + " " + L[ids.length === 1 ? 10 : 11];
  $("#random").onclick = () => {
    let i = ids[Math.floor(Math.random() * ids.length)];
    clickEvent("random", data[i][3] || arcade[i - 5]?.key || "sunny_pairs");
    if (i >= 4) location.href = linkFor(i - 4);
    else
      window.open(
        "https://" + data[i][3] + ".upupdays.com",
        "_blank",
        "noopener",
      );
  };
  $("article").classList.toggle("games", f === 2);
  $("article").innerHTML = ids
    .map((i) => {
      let [name, tag, color, url] = data[i];
      return (
        '<a class="card" data-key="' +
        (url || arcade[i - 5]?.key || "sunny_pairs") +
        '" ' +
        (url
          ? 'target="_blank" rel="noopener" href="https://' +
            url +
            '.upupdays.com"'
          : 'href="' + linkFor(i - 4) + '"') +
        '><div class="art" style="background:' +
        color +
        '">' +
        svg(
          '<g transform="translate(180 100)"><ellipse cy="73" rx="76" ry="7" fill="#0001" stroke="none"/><g transform="translate(107 -41)">' +
            star +
            '</g><g transform="translate(-110 40) scale(.7)">' +
            star +
            "</g>" +
            art[i] +
            "</g>",
        ) +
        '<span class="tag">' +
        (i >= 4
          ? L[9]
          : i === 1
            ? {
                zh: "照片",
                en: "Photos",
                de: "Fotos",
                fr: "Photos",
                es: "Fotos",
                ja: "写真",
                ko: "사진",
              }[lang]
            : tag) +
        '</span></div><div class="info"><div class="row">' +
        (i >= 4 ? titleFor(i - 4) : name) +
        "<span>" +
        (i >= 4 ? "▶" : "↗") +
        "</span></div><p>" +
        (i >= 8
          ? copy()[2 * (i - 8) + 1]
          : i > 4
            ? words()[2 * (i - 5) + 1]
            : L[12 + i]) +
        (i === 2 ? " " + L[18] + " ↗" : "") +
        "</p></div></a>"
      );
    })
    .join("");

  const recent = loadGame("recent", []).filter(
    (i) => Number.isInteger(i) && keys[i],
  );
  $("#recent").innerHTML =
    f !== 1 && recent.length
      ? copy()[6] +
        " " +
        recent
          .map((i) => '<a href="' + linkFor(i) + '">' + titleFor(i) + " ↗</a>")
          .join("")
      : "";
  if (currentGame >= 0) {
    document.title = titleFor(currentGame) + " · UpUpDays";
    $("#back").textContent = "← " + copy()[11];
    results(keys[currentGame]);
  }
  observeControls();
}
$("#lang").innerHTML =
  '<option value="auto"></option>' +
  Object.entries(locales)
    .map(([code, l]) => '<option value="' + code + '">' + l[0] + "</option>")
    .join("");
$("#lang").onchange = (e) => {
  mode = e.target.value;
  lang = mode === "auto" ? preferredLanguage() : mode;
  try {
    if (mode === "auto") localStorage.removeItem("up-lang");
    else localStorage.setItem("up-lang", mode);
  } catch {}
  clickEvent("language", mode);
  render();
  used("language_" + mode);
};
$("#close").onclick = () => dialog.close();
function game() {
  const restart = dialog.open;
  if (restart) clickEvent("sunny_pairs", "restart");
  show(
    "<h2>" +
      L[19] +
      '</h2><div id=status></div><div id=board></div><button class=pill onclick="game()">' +
      L[20] +
      "</button>",
  );
  used(restart ? "sunny_pairs_restart" : "sunny_pairs_start");
  let deck = Array.from("🌞🍒🌵🍋🐳🍄".repeat(2)),
    a = null,
    busy = false,
    count = 0,
    moves = 0,
    s = $("#status");
  for (let i = 11; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  const saved = restart ? null : loadGame("sunny_pairs");
  if (saved) ({ deck, count, moves } = saved);
  function score() {
    s.textContent =
      (count === 6 ? L[21] + " " : count + " / 6 · ") + L[22] + " " + moves;
  }
  s.addEventListener("translate", score);
  score();
  deck.forEach((x, index) => {
    let b = document.createElement("button");
    b.textContent = "?";
    $("#board").append(b);
    if (saved?.done.includes(index)) {
      b.textContent = x;
      b.disabled = true;
      b.className = "done";
    }
    if (saved?.first === index) {
      a = b;
      b.textContent = x;
    }
    b.onclick = () => {
      if (busy || b === a || b.disabled) return;
      b.textContent = x;
      if (!a) {
        a = b;
        savePairs();
        return;
      }
      moves++;
      if (a.textContent === x) {
        a.disabled = b.disabled = true;
        a.className = b.className = "done";
        count++;
        if (count === 6) used("sunny_pairs_complete");
        a = null;
      } else {
        busy = true;
        setTimeout(() => {
          a.textContent = b.textContent = "?";
          busy = false;
          a = null;
        }, 700);
      }
      score();
      savePairs();
    };
  });
  function savePairs() {
    const cells = [...document.querySelectorAll("#board button")];
    remember(
      "sunny_pairs",
      count === 6
        ? null
        : {
            deck,
            count,
            moves,
            first: busy ? -1 : cells.indexOf(a),
            done: cells.flatMap((b, i) => (b.disabled ? [i] : [])),
          },
      count === 6 ? moves : undefined,
    );
  }
  savePairs();
}
if (currentGame >= 0) {
  const back = document.createElement("a");
  back.id = "back";
  back.href = "index.html#games";
  dialog.after(back);
  $("#close").onclick = () => (location.href = back.href);
  storeGame(
    "recent",
    [
      currentGame,
      ...loadGame("recent", []).filter((i) => i !== currentGame),
    ].slice(0, 4),
  );
  page.page_key = keys[currentGame];
  page.page_name = titleChinese(currentGame);
  function titleChinese(i) {
    return i < 4 ? names[keys[i]] : brainCopy.zh.split("|")[2 * (i - 4)];
  }
}
render();
if (currentGame >= 4) puzzle(currentGame - 4);
else if (currentGame >= 0) playCard(currentGame + 4);
