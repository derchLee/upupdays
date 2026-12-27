(() => {
  const el = (id) => document.getElementById(id),
    t = JSON.parse(el("fcwords").textContent);
  const rules = ["leading", "trailing", "blank", "fold", "strict"];
  const core = fileCore(fileDiff());
  const items = [null, null];
  let job, view;
  function runWorker() {
    const core = fileCore(fileDiff());
    onmessage = async ({ data: d }) => {
      try {
        if (d.load) {
          const values = await Promise.all(
            d.load.map((x) => core.read(x.file, x.encoding)),
          );
          postMessage({ values });
          return;
        }
        const same = d.files ? await core.equal(...d.files) : null;
        postMessage({
          same,
          result: d.text ? core.compare(...d.text, d.rules) : null,
        });
      } catch (e) {
        postMessage({ error: e.message });
      }
    };
  }
  const url = URL.createObjectURL(
    new Blob(
      [
        fileDiff.toString(),
        "\n",
        fileCore.toString(),
        "\n(",
        runWorker.toString(),
        ")()",
      ],
      { type: "text/javascript" },
    ),
  );
  function status(msg = "") {
    el("fcstatus").textContent = msg;
  }
  function stop() {
    job?.terminate();
    job = null;
    el("cancel").hidden = true;
    el("fcinput").inert = false;
    status();
  }
  function run(data, done) {
    stop();
    const w = (job = new Worker(url));
    el("fcinput").inert = true;
    el("cancel").hidden = false;
    status(t.busy);
    const fail = () => {
      if (job === w) {
        stop();
        status(t.error);
      }
    };
    w.onerror = fail;
    w.onmessage = ({ data }) => {
      if (job !== w) return;
      stop();
      if (data.error) return status(t[data.error] || t.error);
      done(data);
    };
    w.postMessage(data);
  }
  el("cancel").onclick = stop;
  for (const event of ["dragover", "drop"])
    window.addEventListener(event, (e) => {
      if (e.dataTransfer.types.includes("Files")) e.preventDefault();
    });
  function reset() {
    stop();
    view?.destroy();
    view = null;
    el("fcinput").hidden = false;
    el("fcresult").hidden = true;
    el("summary").textContent = "";
    el("filesummary").replaceChildren();
  }
  function meta(item) {
    if (!item) return "—";
    const size = item.file?.size ?? new TextEncoder().encode(item.text).length;
    return [
      item.file?.name || t.text,
      size ? size.toLocaleString() + " B" : t.empty,
      item.codec,
      item.style,
      item.count != null ? item.count + " " + t.lines : null,
      item.type !== "text" ? t[item.type] : null,
    ]
      .filter(Boolean)
      .join(" · ");
  }
  function update(typing = false) {
    for (const [i, x] of items.entries()) {
      const field = el("text" + i);
      if (!typing) field.value = x?.text || "";
      field.readOnly = !!x && x.type !== "text";
      const warning=el("warning"+i);
      warning.hidden=!field.readOnly;
      warning.textContent=field.readOnly?(x.type==="binary"?t.unsupported:t[x.type]):"";
      field.placeholder = field.readOnly ? "" : t.drop;
      el("name" + i).textContent = meta(x);
      el("enc" + i).value = x?.encoding || "auto";
      el("enc" + i).disabled = !x?.file || ["limit", "binary"].includes(x.type);
    }
    const raw = items.every((x) => x?.file);
    el("byte").disabled = !raw || items.some((x) => x?.type !== "text");
    el("byte").checked = raw && items.some((x) => x.type !== "text");
    el("compare").disabled = !items.every(Boolean)||(!raw&&items.some(x=>x?.type!=="text"));
    el("sample").disabled = items.some(Boolean);
  }
  function entered(text) {
    let count = 1;
    for (let i = text.indexOf("\n"); i >= 0; i = text.indexOf("\n", i + 1))
      count++;
    if (!text || text.endsWith("\n")) count--;
    return {
      text,
      type: "text",
      count,
      style: text.includes("\n") ? "LF" : "—",
    };
  }
  function load(files, index, encoding) {
    if (!files.length) return;
    if (files.length > 2) return status(t.invalid);
    if (files.some((f) => f.size > 104857600)) return status(t.big);
    const load = files.map((file, k) => ({
      file,
      encoding: encoding || "auto",
      side: files.length === 2 ? k : index,
    }));
    if (!encoding && load.some((x) => items[x.side]) && !confirm(t.replace))
      return;
    run({ load }, ({ values }) => {
      values.forEach((v, k) => (items[load[k].side] = { ...load[k], ...v }));
      update();
    });
  }
  for (const i of [0, 1]) {
    const file = el("file" + i),
      panel = el("panel" + i),
      field = el("text" + i),
      enc = el("enc" + i);
    el("pick" + i).onclick = () => file.click();
    file.onchange = () => {
      load([...file.files], i);
      file.value = "";
    };
    panel.ondragover = (e) => {
      if (e.dataTransfer.types.includes("Files")) {
        e.preventDefault();
        panel.classList.add("drag");
      }
    };
    panel.ondragleave = () => panel.classList.remove("drag");
    panel.ondrop = (e) => {
      panel.classList.remove("drag");
      if (!e.dataTransfer.types.includes("Files")) return;
      e.preventDefault();
      if (
        [...e.dataTransfer.items].some(
          (x) => x.webkitGetAsEntry?.()?.isDirectory,
        )
      )
        return status(t.invalid);
      load([...e.dataTransfer.files], i);
    };
    enc.onchange = () => {
      const code = enc.value;
      enc.value = items[i].encoding;
      load([items[i].file], i, code);
    };
    field.oninput = () => {
      items[i] = entered(field.value);
      status();
      update(true);
    };
    el("clear" + i).onclick = () => {
      items[i] = null;
      status();
      update();
    };
  }
  el("clear").onclick = () => {
    items.fill(null);
    status();
    update();
  };
  el("swap").onclick = () => {
    items.reverse();
    status();
    update();
  };
  el("sample").onclick = () => {
    items[0] = entered(
      "host=localhost\ntimeout=30\nretries=2\ncache=true\nport=8080",
    );
    items[1] = entered(
      "host=localhost\ntimeout=60\nretries=2\nport=8080\ndebug=true",
    );
    update();
  };
  el("reset").onclick = () => rules.forEach((k) => (el(k).checked = false));
  el("edit").onclick = () => {
    reset();
    el("text0").focus();
  };
  el("compare").onclick = () => {
    if (!items.every(Boolean)) return status(t.need);
    const files = items.every((x) => x.file) ? items.map((x) => x.file) : null;
    const text = el("byte").checked ? null : items.map((x) => x.text);
    if (text && items.some((x) => x.type !== "text")) return status(t.need);
    if (
      text &&
      items.some(
        (x) =>
          !x.file &&
          (x.count > 100000 ||
            new TextEncoder().encode(x.text).length > 2097152),
      )
    )
      return status(t.limit);
    const active = rules.filter((k) => el(k).checked);
    run(
      { text, files, rules: Object.fromEntries(active.map((k) => [k, true])) },
      ({ result: r, same }) => {
        el("fcinput").hidden = true;
        el("fcresult").hidden = false;
        const summary = [];
        if (same !== null) summary.push(same ? t.same : t.different);
        if (r) {
          summary.push(
            r.blocks.length
              ? r.counts
                  .map((v, i) => [t.add, t.del, t.mod][i] + " " + v)
                  .join(" · ")
              : text[0] === text[1]
                ? t.identical
                : t.filtered,
          );
          if (active.length) summary.push(active.map((k) => t[k]).join(" · "));
          if (r.coarse) summary.push(t.coarse);
        }
        el("summary").textContent = summary.join("  /  ");
        el("reading").hidden = !r;
        items.forEach((x, i) => {
          const box = document.createElement("div");
          box.textContent = "AB"[i] + " · " + meta(x) + " ";
          if (r) {
            const copy = document.createElement("button");
            copy.textContent = t.copy;
            copy.onclick = async () => {
              try {
                await navigator.clipboard.writeText(x.text);
                copy.textContent = t.copied;
              } catch {
                reset();
                el("text" + i).select();
              }
            };
            box.append(copy);
          }
          el("filesummary").append(box);
        });
        if (r)
          view = fileView(
            el,
            t,
            r,
            text.map((s) => core.split(s).lines),
          );
        el(r ? "viewport" : "edit").focus({ preventScroll: true });
        el("fcresult").scrollIntoView({ block: "start" });
      },
    );
  };
  function guard(e) {
    if (items.some(Boolean) && !confirm(t.leave)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      el("lang").value = document.body.dataset.lang;
    }
  }
  el("lang").addEventListener("change", guard, true);
  el("suggest").addEventListener("click", guard, true);
  update();
})();
