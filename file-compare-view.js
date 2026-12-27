function fileView(el, t, r, sources) {
  const viewport = el("viewport"),
    reading = el("reading");
  let single = matchMedia("(max-width:700px)").matches,
    selected = 0,
    rows = [],
    offsets = [],
    panes = [],
    canvases = [],
    frame,
    lo = -1,
    hi = -1;
  const opened = new Set(),
    height = 26;
  function label() {
    el("position").textContent = r.blocks.length
      ? selected + 1 + " / " + r.blocks.length
      : "0 / 0";
    el("prev").disabled = el("next").disabled = !r.blocks.length;
    el("unified").textContent = single ? t.split : t.unified;
  }
  function line(parent, row, side) {
    const data = row.data,
      num = side ? data.b : data.a;
    const cell = document.createElement("div");
    const kind = data.kind;
    cell.className =
      "fcline " +
      (num ? ["fcadd", "fcdel", "fcmod"][kind] || "" : "fcvoid") +
      (row.index === r.blocks[selected] ? " fcfocus" : "");
    cell.style.top = offsets[row.pos] + "px";
    cell.style.height = offsets[row.pos + 1] - offsets[row.pos] + "px";
    const idx = document.createElement("span");
    idx.className = "fcnum";
    idx.textContent =
      (single
        ? row.both
          ? data.a + " " + data.b
          : side
            ? "· " + data.b
            : data.a + " ·"
        : num || "") +
      " " +
      (num ? ["+", "−", "~"][kind] || " " : " ");
    cell.append(idx);
    if (num) {
      const src = sources[side][num - 1],
        code = document.createElement("code");
      let prev = 0;
      for (const [start, end] of data.ranges?.[side] || []) {
        code.append(src.raw.slice(prev, start));
        const m = document.createElement("mark");
        m.textContent = src.raw.slice(start, end);
        code.append(m);
        prev = end;
      }
      code.append(src.raw.slice(prev));
      if (data.eol) code.append("  ⏎ " + (src.end || "∅"));
      cell.append(code);
    }
    parent.append(cell);
    return cell;
  }
  function find(y) {
    let i = 0,
      j = rows.length;
    while (i < j) {
      const mid = (i + j) >> 1;
      if (offsets[mid + 1] <= y) i = mid + 1;
      else j = mid;
    }
    return i;
  }
  function render(force = false) {
    if (!panes.length) return;
    const y = panes[0].scrollTop;
    const start = Math.max(0, find(y) - 6),
      end = Math.min(rows.length, find(y + panes[0].clientHeight) + 7);
    if (!force && start === lo && end === hi) return;
    lo = start;
    hi = end;
    const cells = [];
    for (const c of canvases) c.replaceChildren();
    for (let i = start; i < end; i++) {
      const row = rows[i];
      cells.push(
        canvases.map((c, k) => {
          if (row.data) return line(c, row, single ? row.side : k);
          const button = document.createElement("button");
          button.className = "fcgap";
          button.style.top = offsets[i] + "px";
          button.textContent =
            "⋯ " + t.expand + " " + row.count + " " + t.lines;
          button.onclick = () => {
            opened.add(row.index);
            rebuild(row.index);
          };
          c.append(button);
          return button;
        }),
      );
    }
    if (el("wrap").checked) {
      const heights = cells.map((pair) =>
        Math.max(height, ...pair.map((x) => x.scrollHeight)),
      );
      let changed = false;
      heights.forEach((h, k) => {
        const row = rows[start + k];
        if (row.h !== h) {
          row.h = h;
          changed = true;
        }
      });
      if (changed) {
        measure();
        cells.forEach((pair, k) =>
          pair.forEach((cell) => {
            cell.style.top = offsets[start + k] + "px";
            cell.style.height = rows[start + k].h + "px";
          }),
        );
        lo = -1;
        schedule();
      }
    }
  }
  function measure() {
    offsets = [0];
    for (const row of rows) offsets.push(offsets.at(-1) + row.h);
    for (const c of canvases) c.style.height = offsets.at(-1) + "px";
  }
  function schedule() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = null;
        render();
      });
  }
  function scroll(index) {
    const pos = rows.findIndex((row) => row.index >= index);
    for (const pane of panes)
      pane.scrollTop = Math.max(0, (offsets[pos] || 0) - height * 3);
    render(true);
    label();
  }
  function rebuild(index = r.blocks[selected] || 0) {
    rows = [];
    function push(row) {
      rows.push({ ...row, pos: rows.length, h: height });
    }
    for (let i = 0; i < r.rows.length; i++) {
      const x = r.rows[i];
      if (el("context").checked && x.kind === -1) {
        let j = i;
        while (j < r.rows.length && r.rows[j].kind === -1) j++;
        const start = i + (i ? 3 : 0),
          end = j - (j < r.rows.length ? 3 : 0);
        for (let k = i; k < j; k++) {
          if (k === start && end > start && !opened.has(start)) {
            push({ index: k, count: end - start });
            k = end - 1;
          } else push({ index: k, data: r.rows[k], side: 0, both: true });
        }
        i = j - 1;
        continue;
      }
      if (single && x.kind === 2) push({ index: i, data: x, side: 0 });
      push({
        index: i,
        data: x,
        side: x.kind === 2 || !x.a ? 1 : 0,
        both: x.kind === -1,
      });
    }
    viewport.replaceChildren();
    viewport.classList.toggle("single", single);
    viewport.classList.toggle("wrapped", el("wrap").checked);
    panes = [];
    canvases = [];
    let longest = 0;
    for (const src of sources)
      for (const x of src) {
        let width = 0;
        for (const ch of x.raw)
          width +=
            ch === "\t" ? 4 - (width % 4) : ch.codePointAt(0) > 255 ? 2 : 1;
        longest = Math.max(longest, width);
      }
    for (let k = 0; k < (single ? 1 : 2); k++) {
      const p = document.createElement("div"),
        c = document.createElement("div");
      p.className = "fcpane";
      p.tabIndex = 0;
      c.className = "fccanvas";
      if (!el("wrap").checked)
        c.style.minWidth =
          Math.min(30000000, longest * 9 + (single ? 144 : 100)) + "px";
      p.append(c);
      viewport.append(p);
      panes.push(p);
      canvases.push(c);
      p.onscroll = () => {
        for (const other of panes)
          if (other !== p) {
            if (other.scrollTop !== p.scrollTop) other.scrollTop = p.scrollTop;
            if (other.scrollLeft !== p.scrollLeft)
              other.scrollLeft = p.scrollLeft;
          }
        schedule();
      };
    }
    measure();
    scroll(index);
  }
  function jump(delta) {
    if (!r.blocks.length) return;
    selected = (selected + delta + r.blocks.length) % r.blocks.length;
    scroll(r.blocks[selected]);
  }
  function full(on) {
    reading.classList.toggle("fcfull", on);
    document.body.classList.toggle("fcmodal", on);
    el("full").textContent = on ? t.exit : t.full;
  }
  function key(e) {
    if (e.key === "Escape" && reading.classList.contains("fcfull")) full(false);
    if (e.key === "F7" && el("fcresult").contains(document.activeElement)) {
      e.preventDefault();
      jump(e.shiftKey ? -1 : 1);
    }
  }
  el("next").onclick = () => jump(1);
  el("prev").onclick = () => jump(-1);
  el("full").onclick = () => full(!reading.classList.contains("fcfull"));
  el("unified").onclick = () => {
    single = !single;
    rebuild();
  };
  el("context").onchange = () => {
    opened.clear();
    rebuild();
  };
  el("wrap").onchange = () => rebuild();
  document.addEventListener("keydown", key);
  let width = viewport.clientWidth;
  const observer = new ResizeObserver(() => {
    if (viewport.clientWidth !== width && el("wrap").checked) {
      width = viewport.clientWidth;
      rebuild();
    } else render(true);
  });
  observer.observe(viewport);
  rebuild();
  return {
    destroy() {
      observer.disconnect();
      document.removeEventListener("keydown", key);
      cancelAnimationFrame(frame);
      full(false);
      viewport.replaceChildren();
      for (const name of ["next", "prev", "full", "unified", "context", "wrap"])
        el(name).onclick = el(name).onchange = null;
    },
  };
}
