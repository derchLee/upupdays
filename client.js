const $ = (s) => document.querySelector(s),
  body = document.body,
  lang = body.dataset.lang,
  L = locales[lang];
const local = location.protocol === "file:";
function fileLinks() {
  if (local)
    document
      .querySelectorAll('a[href$="/"]:not([href^="http"])')
      .forEach((a) => (a.href += "index.html"));
}
async function follow(dest, write) {
  await Promise.race([
    write,
    new Promise((resolve) => setTimeout(resolve, 120)),
  ]);
  navigate(dest);
}
function navigate(dest) {
  location.href = dest + (local && dest.endsWith("/") ? "index.html" : "");
}
if (location.hash === "#games" && body.dataset.route === "home")
  location.replace($("#nav-games").href + (local ? "index.html" : ""));
const select = $("#lang");
function preferred() {
  return (
    navigator.languages
      .map((x) => x.split("-")[0])
      .find((x) => Object.hasOwn(locales, x)) || "en"
  );
}
function suggest() {
  let pref;
  try {
    pref = localStorage.getItem("up-lang");
  } catch {}
  if (!Object.hasOwn(locales, pref)) pref = preferred();
  const link = $("#suggest");
  link.hidden = pref === lang;
  link.textContent = "→ " + locales[pref][0];
  link.href =
    select.querySelector('[value="' + pref + '"]').dataset.url +
    (local ? "index.html" : "");
}
suggest();
addEventListener("languagechange", suggest);
select.onchange = () => {
  const mode = select.value,
    code = mode === "auto" ? preferred() : mode;
  try {
    if (mode === "auto") localStorage.removeItem("up-lang");
    else localStorage.setItem("up-lang", code);
  } catch {}
  const pending = clickEvent("language", mode);
  try {
    sessionStorage.setItem("switch-to", code);
  } catch {}
  follow(select.querySelector('[value="' + code + '"]').dataset.url, pending);
};
try {
  if (sessionStorage.getItem("switch-to") === lang) {
    sessionStorage.removeItem("switch-to");
    used("language_" + lang);
  }
} catch {}
if ($("#random"))
  $("#random").onclick = () => {
    const links = [...document.querySelectorAll(".card")];
    const a = links[Math.floor(Math.random() * links.length)];
    follow(a.href, clickEvent("random", a.dataset.key));
  };
function recentGames() {
  const box = $("#recent");
  if (!box) return;
  try {
    const items = JSON.parse(localStorage.getItem("up2:recent") || "[]");
    box.replaceChildren();
    for (const i of items) {
      const card =
        i === "daily"
          ? document.querySelector('[data-key="daily_entry"]')
          : document.querySelectorAll("[data-game-index]")[i];
      if (!card) continue;
      const a = document.createElement("a");
      a.href = card.href;
      a.dataset.key = "recent_" + card.dataset.key;
      a.textContent = (card.querySelector("strong") || card).textContent + " ↗";
      box.append(a);
    }
    if (box.children.length) box.prepend(box.dataset.title);
  } catch {}
}
recentGames();
fileLinks();
addEventListener("pageshow", (e) => {
  if (e.persisted) {
    if (body.dataset.game) location.reload();
    else {
      recentGames();
      observeControls();
    }
  }
});
document.addEventListener(
  "click",
  (e) => {
    const a = e.target.closest("[data-key],#undo,#again,#content .pill");
    if (
      !a ||
      (a.tagName === "DETAILS" && !e.target.closest("summary")) ||
      a === select ||
      a.id === "random"
    )
      return;
    const key = a.dataset.key || a.id || "shuffle";
    if (
      key === "shuffle" ||
      (key === "again" &&
        ["gold_rail", "block_pop", "mocha_mart"].includes(body.dataset.game))
    )
      return;
    const pending = clickEvent(a.dataset.feature || key.split("_")[0], key);
    if (
      queue &&
      a.tagName === "A" &&
      !a.target &&
      !e.defaultPrevented &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.shiftKey &&
      !e.altKey &&
      e.button === 0
    ) {
      e.preventDefault();
      follow(a.href, pending);
    }
  },
  true,
);
document.querySelectorAll("details").forEach(
  (d) =>
    (d.ontoggle = () => {
      if (d.open) used(d.dataset.key + "_open");
    }),
);
observeControls();
