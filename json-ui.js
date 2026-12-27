(() => {
  const el = (id) => document.getElementById(id);
  const t = JSON.parse(el("jwords").textContent);
  const a = el("ja"),
    b = el("jb"),
    out = el("output"),
    report = el("report"),
    changes = el("changes");
  const inputs = [a, b],
    saved = new Map();
  const workerURL = URL.createObjectURL(
    new Blob(
      [
        jsonDiagnostics.toString(),
        "\n",
        jsonRun.toString(),
        "\nonmessage=e=>postMessage(jsonRun(...e.data))",
      ],
      { type: "text/javascript" },
    ),
  );
  let compare = false,
    worker,
    version = 0;
  function guard(e) {
    if ((a.value || b.value) && !confirm(t.confirm)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      el("lang").value = document.body.dataset.lang;
    }
  }
  el("lang").addEventListener("change", guard, true);
  el("suggest").addEventListener("click", guard, true);
  function reset() {
    for (const field of inputs) views.get(field).update([]);
    version++;
    worker?.terminate();
    out.value = "";
    views.get(out).update([]);
    el("copy").disabled = true;
    el("copy").textContent = t.copy;
    refreshLayout = undefined;
    changes.replaceChildren();
    report.replaceChildren();
    el("sample").disabled = !!(a.value || (compare && b.value));
    for (const input of inputs) {
      el(input.id + "Clear").disabled = !input.value;
      el(input.id + "Undo").disabled = !saved.has(input);
    }
  }
  function mode(flag) {
    compare = flag;
    el("edit").setAttribute("aria-pressed", !flag);
    el("compare").setAttribute("aria-pressed", flag);
    b.parentElement.hidden = !flag;
    out.parentElement.hidden = flag;
    document.querySelector("label[for=ja]").textContent = flag ? "A" : t.input;
    for (const id of ["pretty", "check", "mini"]) el(id).hidden = flag;
    el("jsonapp").classList.toggle("comparing", flag);
    el("diff").hidden = !flag;
    reset();
    if (flag) report.textContent = t.note;
  }
  el("compare").onclick = () => mode(true);
  el("edit").onclick = () => mode(false);
  for (const input of inputs) {
    input.oninput = () => {
      saved.delete(input);
      reset();
    };
    el(input.id + "Clear").onclick = () => {
      saved.set(input, input.value);
      input.value = "";
      reset();
    };
    el(input.id + "Undo").onclick = () => {
      input.value = saved.get(input);
      saved.delete(input);
      reset();
    };
  }
  el("indent").onchange = reset;
  el("sample").onclick = () => {
    a.value = '{"name":"UpUpDays","tags":["web","json"],"version":1}';
    if (compare) b.value = '{"name":"UpUpDays","version":2,"active":true}';
    inputs.forEach((i) => {
      if (i.value) saved.delete(i);
    });
    reset();
  };
  el("copy").onclick = async () => {
    const v = version;
    try {
      await navigator.clipboard.writeText(out.value);
      if (v === version) el("copy").textContent = t.copied;
    } catch {
      if (v === version) {
        out.select();
        report.textContent = t.manual;
      }
    }
  };
  function add(parent, tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  }

  let refreshLayout;
  function linkScroll(first, second, enabled) {
    const pending = new WeakMap();
    for (const [source, target] of [
      [first, second],
      [second, first],
    ]) {
      source.addEventListener("scroll", () => {
        const last = pending.get(source);
        pending.delete(source);
        if (
          !enabled() ||
          (last &&
            last[0] === source.scrollLeft &&
            last[1] === source.scrollTop)
        )
          return;
        target.scrollTo(source.scrollLeft, source.scrollTop);
        pending.set(target, [target.scrollLeft, target.scrollTop]);
      });
    }
  }
  linkScroll(
    a,
    b,
    () => compare && !el("jsonapp").querySelector("dialog[open]"),
  );
  function wrapControl(parent) {
    const label = add(parent, "label", "");
    label.className = "wrapLabel";
    const box = add(label, "input", "");
    box.type = "checkbox";
    box.className = "wrapCheck";
    label.append(t.wrap);
    box.onchange = () => {
      document
        .querySelectorAll(".wrapCheck")
        .forEach((x) => (x.checked = box.checked));
      for (const field of [a, b, out])
        field.wrap = box.checked ? "soft" : "off";
      el("jsonapp").classList.toggle("wrapping", box.checked);
      refreshLayout?.();
      for (const v of views.values()) v.layout();
    };
    return box;
  }
  const views = new Map();
  function lineView(field) {
    const panel = field.parentElement;
    const gutter = add(panel, "div", "");
    gutter.id = field.id + "Lines";
    gutter.className = "jnums";
    gutter.setAttribute("aria-hidden", "true");
    const mirror = add(panel, "div", "");
    mirror.className = "jmirror";
    mirror.setAttribute("aria-hidden", "true");
    const range = document.createRange();
    let starts = [0],
      bad = new Set(),
      previous = null;
    function top(index) {
      if (!wrap.checked) return index * 24;
      range.setStart(mirror.firstChild, starts[index]);
      range.collapse(true);
      return (
        Math.round(
          (range.getBoundingClientRect().top -
            mirror.getBoundingClientRect().top) /
            24,
        ) * 24
      );
    }
    function paint() {
      if (!field.clientHeight) return;
      const y = field.scrollTop;
      let lo = 0,
        hi = starts.length;
      while (lo + 1 < hi) {
        const mid = (lo + hi) >> 1;
        if (top(mid) <= y) lo = mid;
        else hi = mid;
      }
      gutter.replaceChildren();
      const highlights = [];
      for (let i = lo; i < starts.length; i++) {
        const offset = 16 + top(i) - y;
        if (offset > field.clientHeight) break;
        const item = add(gutter, "span", i + 1);
        item.style.top = offset + "px";
        if (bad.has(i + 1)) {
          item.className = "bad";
          const end =
            i + 1 < starts.length
              ? 16 + top(i + 1) - y
              : field.scrollHeight - y - 16;
          highlights.push(
            "linear-gradient(transparent " +
              offset +
              "px,#ffdfdf " +
              offset +
              "px " +
              Math.min(end, offset + 24) +
              "px,transparent 0)",
          );
        }
      }
      field.style.backgroundImage = highlights.join(",") || "none";
    }
    function layout() {
      if (!field.clientWidth) return;
      gutter.style.top = field.offsetTop + "px";
      gutter.style.height = field.clientHeight + "px";
      mirror.style.width =
        field.clientWidth -
        parseFloat(getComputedStyle(field).paddingLeft) -
        16 +
        "px";
      mirror.textContent = wrap.checked ? field.value + "\u200b" : "";
      paint();
    }
    function update(errors) {
      bad = new Set(errors.map((e) => e.line));
      const text = field.value;
      if (previous !== text) {
        starts = [0];
        for (let i = text.indexOf("\n"); i >= 0; i = text.indexOf("\n", i + 1))
          starts.push(i + 1);
        previous = text;
        panel.style.setProperty(
          "--digits",
          Math.max(2, String(starts.length).length),
        );
      }
      layout();
    }
    field.addEventListener("scroll", paint);
    const observer = new ResizeObserver(layout);
    observer.observe(field);
    observer.observe(panel.querySelector(".jr"));
    views.set(field, { layout, update, top });
  }
  const wrap = wrapControl(el("actions"));
  wrap.id = "wrap";
  wrap.checked = false;
  wrap.onchange();
  function expandable(panel, id, content) {
    const button = add(panel.querySelector(".jr"), "button", t.expand);
    button.id = id + "Expand";
    button.onclick = () => {
      if (panel.parentElement.matches("dialog"))
        return panel.parentElement.close();
      const dialog = add(el("jsonapp"), "dialog", "");
      dialog.className = "jfull";
      const anchor = document.createComment("panel");
      panel.before(anchor);
      dialog.append(panel);
      const localWrap = wrapControl(panel.querySelector(".jr"));
      localWrap.checked = wrap.checked;
      button.textContent = t.collapse;
      dialog.onclose = () => {
        localWrap.parentElement.remove();
        anchor.replaceWith(panel);
        dialog.remove();
        button.textContent = t.expand;
        button.focus({ preventScroll: true });
      };
      dialog.showModal();
      content.focus({ preventScroll: true });
    };
  }
  for (const field of [a, b, out])
    expandable(field.parentElement, field.id, field);
  for (const field of [a, b, out]) lineView(field);
  function show(r) {
    report.textContent = "";
    if (r.errors.length) {
      inputs.forEach((field, side) =>
        views.get(field).update(r.errors.filter((e) => e.side === side)),
      );
      for (const e of r.errors) {
        const btn = add(
          report,
          "button",
          (compare ? "AB"[e.side] + " · " : "") +
            t.location.replace("#", e.line).replace("@", e.col) +
            " · " +
            t[e.code] +
            " ↗",
        );
        btn.onclick = () => {
          const input = inputs[e.side];
          input.focus();
          input.setSelectionRange(e.at, e.at + 1);
          input.scrollTop = Math.max(0, views.get(input).top(e.line - 1) - 48);
        };
      }
      return;
    }
    if (!compare) {
      report.textContent =
        "✓ " + t.valid + (r.duplicate ? " · ⚠ " + t.duplicate : "");
      out.value = r.output || "";
      views.get(out).update([]);
      el("copy").disabled = !out.value;
      return;
    }
    const names = [t.add, t.remove, t.modify];
    const total = r.counts.reduce((x, y) => x + y, 0);
    report.textContent =
      (total
        ? names.map((n, i) => n + " " + r.counts[i]).join("  ·  ")
        : "✓ " + t.equal) +
      "\n" +
      t.note +
      (total > 1000 ? " " + t.limit : "");

    const table = add(changes, "div", "");
    table.className = "jtable";
    const header = add(table, "div", "");
    header.className = "jr";
    add(header, "strong", "A  /  B · " + t.pretty);
    const prev = add(header, "button", "←"),
      counter = add(header, "span", ""),
      next = add(header, "button", "→");
    const frame = add(table, "div", "");
    frame.className = "jframe";
    const grid = add(frame, "div", "");
    grid.className = "jscroll jleft";
    const right = add(frame, "div", "");
    right.className = "jscroll jright";
    right.tabIndex = 0;
    linkScroll(grid, right, () => !wrap.checked);
    refreshLayout = () => {
      const top = grid.scrollTop;
      draw(page);
      grid.scrollTop = right.scrollTop = top;
    };
    grid.tabIndex = 0;
    next.className = "jnext";
    prev.title = t.previousPage;
    next.title = t.nextPage;
    prev.setAttribute("aria-label", prev.title);
    next.setAttribute("aria-label", next.title);
    let cursor = -1;
    if (total) {
      const back = add(header, "button", "↑ " + t.previousChange);
      const forward = add(header, "button", "↓ " + t.nextChange);
      forward.className = "jumpNext";
      const status = add(header, "span", "");
      const jump = (step) => {
        cursor =
          cursor < 0
            ? step > 0
              ? 0
              : total - 1
            : (cursor + step + total) % total;
        const index = r.positions[cursor];
        draw(Math.floor(index / size));
        const line = grid.children[index % size];
        line.classList.add("focused");
        right.children[index % size]?.classList.add("focused");
        grid.scrollTop = Math.max(0, line.offsetTop - grid.clientHeight / 3);
        status.textContent = cursor + 1 + " / " + total;
      };
      back.onclick = () => jump(-1);
      forward.onclick = () => jump(1);
    }
    expandable(table, "table", grid);
    const size = 200;
    const pageStarts = r.lines.map((lines) => {
      const offsets = [];
      let count = 0;
      lines.forEach((text, i) => {
        if (i % size === 0) offsets.push(count);
        if (text) count++;
      });
      return offsets;
    });
    frame.style.setProperty(
      "--digits",
      Math.max(2, String(r.marks.length).length),
    );
    let page = 0;
    function draw(n) {
      page = n;
      const numbers = pageStarts.map((offsets) => offsets[n]);
      grid.replaceChildren();
      right.replaceChildren();
      right.hidden = wrap.checked;
      const start = n * size,
        end = Math.min(start + size, r.marks.length);
      counter.textContent = start + 1 + "–" + end + " / " + r.marks.length;
      prev.disabled = !start;
      next.disabled = end === r.marks.length;
      prev.hidden = next.hidden = counter.hidden = r.marks.length <= size;
      for (let i = start; i < end; i++) {
        const row = add(grid, "div", "");
        row.className = "jpair " + (["ins", "del", "mod"][r.marks[i]] || "");
        for (let side = 0; side < 2; side++) {
          const container =
            side === 1 && !wrap.checked ? add(right, "div", "") : row;
          container.className = row.className;
          const cell = add(container, "code", r.lines[side][i]);
          cell.dataset.line = r.lines[side][i] ? ++numbers[side] : "";
          cell.dataset.mark = r.lines[side][i]
            ? ["+", "−", "~"][r.marks[i]] || " "
            : "";
        }
      }
      grid.scrollTo(0, 0);
      right.scrollTo(0, 0);
      frame.style.removeProperty("--lineWidth");
      if (
        !wrap.checked &&
        (grid.scrollWidth > grid.clientWidth ||
          right.scrollWidth > right.clientWidth)
      )
        frame.style.setProperty(
          "--lineWidth",
          Math.max(grid.scrollWidth, right.scrollWidth) + "px",
        );
    }
    prev.onclick = () => draw(page - 1);
    next.onclick = () => draw(page + 1);
    draw(0);
    report.scrollIntoView({ block: "start" });
    if (!total) return;
    const bar = add(changes, "div", "");
    bar.className = "jr";
    const list = add(changes, "div", "");
    function filter(k) {
      Array.from(bar.children).forEach((btn, i) =>
        btn.setAttribute("aria-pressed", i === k + 1),
      );
      list.replaceChildren();
      for (const row of r.rows) {
        if (k !== -1 && row.kind !== k) continue;
        const detail = add(list, "details", "");
        const summary = add(
          detail,
          "summary",
          names[row.kind] + "  " + (row.path || t.root),
        );
        summary.onclick = () => {
          if (detail.open) return;
          draw(Math.floor(row.index / size));
          grid.scrollTop = Math.max(
            0,
            grid.children[row.index % size].offsetTop - grid.clientHeight / 3,
          );
        };
        summary.style.color = ["#12653c", "#a32828", "#885500"][row.kind];
        detail.ontoggle = () => {
          if (detail.open && detail.children.length === 1) {
            [row.left, row.right].forEach((range, i) =>
              add(
                detail,
                "pre",
                "AB"[i] +
                  "  " +
                  (range
                    ? r.lines[i]
                        .slice(row.index, row.end)
                        .filter(Boolean)
                        .join("\n")
                        .replace(/,$/, "")
                    : "— " + t.missing),
              ),
            );
          }
        };
      }
    }
    [t.all, ...names].forEach(
      (n, i) => (add(bar, "button", n).onclick = () => filter(i - 1)),
    );
    filter(-1);
  }
  for (const id of ["pretty", "mini", "check", "diff"])
    el(id).onclick = () => {
      reset();
      const v = version;
      report.textContent = t.busy;
      try {
        const job = (worker = new Worker(workerURL));
        job.onmessage = (e) => {
          job.terminate();
          if (v === version) show(e.data);
        };
        job.onerror = () => {
          job.terminate();
          if (v === version) report.textContent = t.failed;
        };
        job.postMessage([
          id,
          a.value,
          compare ? b.value : "",
          ["  ", "    ", "\t"][el("indent").selectedIndex],
        ]);
      } catch {
        report.textContent = t.failed;
      }
    };
  mode(false);
})();
