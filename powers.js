const E = extras[lang].split("|");
function power(id, text, container, fn) {
  const b = document.createElement("button");
  b.className = "power";
  b.dataset.key = body.dataset.game + "_" + id;
  b.textContent = text;
  b.onclick = fn;
  container.append(b);
  return b;
}
function lightHint(board, n) {
  let best;
  for (let mask = 0; mask < 1 << n; mask++) {
    const a = board.slice(),
      moves = [];
    const flip = (i) => {
      moves.push(i);
      for (const k of [i - n, i + n, i, i - 1, i + 1])
        if (k >= 0 && k < a.length && Math.abs((k % n) - (i % n)) <= 1)
          a[k] ^= 1;
    };
    for (let j = 0; j < n; j++) if ((mask >> j) & 1) flip(j);
    for (let j = n; j < a.length; j++) if (a[j - n]) flip(j);
    if (!a.some(Boolean) && (!best || best.length > moves.length)) best = moves;
  }
  return best?.[0];
}
function towerHint(board, n, target = 2) {
  if (!n) return;
  const src = board.findIndex((a) => a.includes(n));
  if (src === target) return towerHint(board, n - 1, target);
  return towerHint(board, n - 1, 3 - src - target) || [src, target];
}
function slideHint(board, n) {
  const cost = (a) =>
    a.reduce(
      (v, x, i) =>
        x
          ? v +
            Math.abs((i % n) - ((x - 1) % n)) +
            Math.abs(Math.floor(i / n) - Math.floor((x - 1) / n))
          : v,
      0,
    );
  let frontier = [{ a: board }],
    seen = new Set([board.join()]),
    best;
  for (let d = 0; d < 48; d++) {
    const next = [];
    for (const { a, first } of frontier) {
      const gap = a.indexOf(0);
      for (const i of [gap + n, gap - n, gap + 1, gap - 1]) {
        if (!a[i] || Math.abs((i % n) - (gap % n)) > 1) continue;
        const b = a.slice();
        b[gap] = a[i];
        b[i] = 0;
        if (seen.has(b.join())) continue;
        seen.add(b.join());
        const k = cost(b),
          node = { a: b, first: first ?? i, k };
        if (!k) return node.first;
        if (!best || k < best.k) best = node;
        next.push(node);
      }
    }
    frontier = next.sort((a, b) => a.k - b.k).slice(0, 80);
  }
  return best?.first;
}
