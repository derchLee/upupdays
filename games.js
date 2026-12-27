const dialog = $("dialog");
function show(html) {
  $("#content").innerHTML = html;
  if (currentGame >= 0) {
    if (!dialog.open) dialog.show();
  } else dialog.showModal();
}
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
  used(
    restart
      ? "sunny_pairs_restart"
      : loadGame("sunny_pairs")
        ? "sunny_pairs_resume"
        : "sunny_pairs_start",
  );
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
  let peeked = saved?.peeked || false;
  const peek = power("peek", E[28], $("#content"), () => {
    if (busy || a || peeked || count === 6) return;
    peeked = busy = true;
    peek.disabled = true;
    savePairs();
    used("sunny_peek");
    const cards = [...document.querySelectorAll("#board button")];
    cards.forEach((b, i) => (b.textContent = deck[i]));
    setTimeout(() => {
      cards.forEach((b) => {
        if (!b.disabled) b.textContent = "?";
      });
      busy = false;
    }, 2000);
  });
  function score() {
    peek.disabled = peeked || count === 6 || !!a;
    s.textContent =
      (count === 6 ? L[21] + " " : count + " / 6 · ") +
      L[22] +
      " " +
      moves +
      (loadGame("sunny_pairs-best")
        ? " · " + words()[8] + " " + loadGame("sunny_pairs-best")
        : "");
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
        peek.disabled = true;
        savePairs();
        return;
      }
      moves++;
      if (a.textContent === x) {
        a.disabled = b.disabled = true;
        a.className = b.className = "done";
        count++;
        if (count === 6) {
          storeGame(
            "sunny_pairs-best",
            Math.min(moves, loadGame("sunny_pairs-best", Infinity)),
          );
          used("sunny_pairs_complete");
        }
        a = null;
      } else {
        busy = true;
        setTimeout(() => {
          a.textContent = b.textContent = "?";
          busy = false;
          peek.disabled = peeked;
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
            peeked,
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

const recentID = body.dataset.daily ? "daily" : currentGame;
storeGame(
  "recent",
  [recentID, ...loadGame("recent", []).filter((i) => i !== recentID)].slice(
    0,
    4,
  ),
);
if (!body.dataset.daily) results(keys[currentGame]);
if (currentGame === 7) reefGame();
else if (currentGame > 7) openMini(currentGame - 7);
else if (currentGame >= 4) puzzle(currentGame - 4);
else playCard(currentGame + 4);
