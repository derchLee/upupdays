function fileCore(diff) {
  const MiB = 1048576;
  function split(s) {
    const lines = [],
      styles = new Set();
    for (const m of s.matchAll(/([^\r\n]*)(\r\n|\n|\r|$)/g)) {
      if (!m[0]) break;
      const end =
        m[2] === "\n" ? "LF" : m[2] === "\r" ? "CR" : m[2] ? "CRLF" : "";
      if (end) styles.add(end);
      lines.push({ raw: m[1], end, n: lines.length + 1 });
      if (lines.length > 100000) throw Error("limit");
    }
    return { lines, style: [...styles].join("/") || "—" };
  }
  async function read(file, encoding = "auto") {
    if (file.size > 100 * MiB) throw Error("big");
    // Known document, archive and media containers cannot be compared as text.
    if (/\.(pdf|docx?|docm|xlsx?|xlsm|pptx?|pptm|odt|ods|odp|pages|numbers|keynote|epub|rtf|zip|gz|bz2|xz|rar|7z|tar|exe|dll|msi|apk|jar|class|wasm|png|jpe?g|gif|webp|bmp|tiff?|ico|heic|avif|psd|mp[34]|m4[av]|webm|mkv|avi|mov|wav|flac|ogg|woff2?|ttf|otf|sqlite3?)$/i.test(file.name||""))return {type:"binary"};
    if (file.size > 2 * MiB) return { type: "limit" };
    const bytes = new Uint8Array(await file.arrayBuffer());
    const sig = String.fromCharCode(...bytes.slice(0, 12));
    if (
      /^(%PDF-|PK\x03\x04|PK\x05\x06|\x89PNG|GIF8|\xff\xd8\xff|MZ|\xd0\xcf\x11\xe0|\x1f\x8b|Rar!|RIFF|7z\xbc\xaf)/.test(
        sig,
      )
    )
      return { type: "binary" };
    const bom = sig.startsWith("\xff\xfe")
      ? "utf-16le"
      : sig.startsWith("\xfe\xff")
        ? "utf-16be"
        : sig.startsWith("\xef\xbb\xbf")
          ? "utf-8"
          : "";
    const codec = encoding === "auto" ? bom || "utf-8" : encoding;
    let text;
    try {
      text = new TextDecoder(codec, { fatal: true }).decode(bytes);
    } catch {
      return { type: "encoding" };
    }
    if (/[\x00-\x08\x0e-\x1f]/.test(text)) return { type: "binary" };
    try {
      const { lines, style } = split(text);
      return {
        type: "text",
        text,
        codec: codec.toUpperCase() + (bom ? " BOM" : ""),
        count: lines.length,
        style,
      };
    } catch {
      return { type: "limit" };
    }
  }
  async function equal(a, b) {
    if (Math.max(a.size, b.size) > 100 * MiB) throw Error("big");
    if (a.size !== b.size) return false;
    for (let pos = 0; pos < a.size; pos += MiB) {
      const [x, y] = await Promise.all(
        [a, b].map(
          async (f) =>
            new Uint8Array(await f.slice(pos, pos + MiB).arrayBuffer()),
        ),
      );
      for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
    }
    return true;
  }
  const segment =
    typeof Intl.Segmenter === "function"
      ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
      : null;
  function compare(s, t, o = {}) {
    const res = { rows: [], counts: [0, 0, 0], blocks: [], coarse: false };
    function prepare(text) {
      const lines = split(text).lines.filter((x) => !o.blank || x.raw.trim());
      for (const x of lines) {
        let v = x.raw;
        if (o.leading) v = v.trimStart();
        if (o.trailing) v = v.trimEnd();
        x.norm = o.fold ? v.toLowerCase() : v;
        x.key = x.norm + "\0" + (o.strict ? x.end : "");
      }
      return lines;
    }
    const a = prepare(s),
      b = prepare(t);
    let work = 300000,
      inline = 0;
    function parts(x, y) {
      if (!segment || x.raw.length + y.raw.length > 4096 || inline > 200000) {
        res.coarse = true;
        return;
      }
      inline += x.raw.length + y.raw.length;
      function tokens(line) {
        const v = line.raw,
          from = o.leading ? v.length - v.trimStart().length : 0,
          to = o.trailing ? v.trimEnd().length : v.length;
        return Array.from(segment.segment(v.slice(from, to)), (g) => ({
          k: o.fold ? g.segment.toLowerCase() : g.segment,
          start: g.index + from,
          end: g.index + from + g.segment.length,
        }));
      }
      const l = tokens(x),
        r = tokens(y);
      const changes = diff(
        l.map((z) => z.k),
        r.map((z) => z.k),
        { maxEditLength: 256 },
      );
      if (!changes) {
        res.coarse = true;
        return;
      }
      let i = 0,
        j = 0;
      const ranges = [[], []];
      for (const p of changes) {
        if (p.removed) ranges[0].push([l[i].start, l[i + p.count - 1].end]);
        if (p.added) ranges[1].push([r[j].start, r[j + p.count - 1].end]);
        if (!p.added) i += p.count;
        if (!p.removed) j += p.count;
      }
      return ranges;
    }
    function emit(x, y) {
      const kind = !x
        ? 0
        : !y
          ? 1
          : x.key === y.key &&
              !(x === a.at(-1) && y === b.at(-1) && !!x.end !== !!y.end)
            ? -1
            : 2;
      const row = { a: x?.n || 0, b: y?.n || 0, kind };
      if (kind !== -1) {
        if (!res.rows.length || res.rows.at(-1).kind === -1)
          res.blocks.push(res.rows.length);
        res.counts[kind]++;
        if (kind === 2 && x.norm !== y.norm) row.ranges = parts(x, y);
        if (kind === 2 && x.end !== y.end) row.eol = true;
      }
      res.rows.push(row);
    }
    function similar(x, y) {
      if (x === y) return true;
      const n = Math.min(x.length, y.length, 512);
      let i = 0,
        j = 0;
      while (i < n && x[i] === y[i]) i++;
      while (j < n - i && x[x.length - j - 1] === y[y.length - j - 1]) j++;
      return (i + j) / Math.min(1024, Math.max(x.length, y.length)) >= 0.4;
    }
    function replace(i, end, j, stop) {
      while (i < end && j < stop) {
        if (similar(a[i].norm, b[j].norm)) emit(a[i++], b[j++]);
        else if (j + 1 < stop && similar(a[i].norm, b[j + 1].norm))
          emit(null, b[j++]);
        else emit(a[i++], null);
      }
      while (i < end) emit(a[i++], null);
      while (j < stop) emit(null, b[j++]);
    }
    function gap(i, end, j, stop) {
      if (i === end || j === stop) return replace(i, end, j, stop);
      const limit = Math.min(512, Math.floor(Math.sqrt(Math.max(0, work))));
      const changes =
        limit &&
        diff(
          a.slice(i, end).map((x) => x.key),
          b.slice(j, stop).map((x) => x.key),
          { maxEditLength: limit },
        );
      if (!changes) {
        work = 0;
        res.coarse = true;
        return replace(i, end, j, stop);
      }
      let l = i,
        r = j,
        d = 0;
      for (const c of changes) {
        if (c.removed) i += c.count;
        else if (c.added) j += c.count;
        else {
          replace(l, i, r, j);
          for (let k = 0; k < c.count; k++) emit(a[i++], b[j++]);
          l = i;
          r = j;
          continue;
        }
        d += c.count;
      }
      work -= d * d;
      replace(l, i, r, j);
    }
    // Longest increasing sequence of unique exact matches.
    function unique(lines) {
      const m = new Map();
      lines.forEach((x, i) => m.set(x.key, m.has(x.key) ? -1 : i));
      return m;
    }
    let i = 0,
      j = 0,
      end = a.length,
      stop = b.length;
    while (i < end && j < stop && a[i].key === b[j].key) emit(a[i++], b[j++]);
    while (end > i && stop > j && a[end - 1].key === b[stop - 1].key) {
      end--;
      stop--;
    }
    if (end > i && stop > j) {
      const A = unique(a),
        B = unique(b),
        tails = [];
      for (let k = i; k < end; k++) {
        const h = B.get(a[k].key);
        if (A.get(a[k].key) !== k || h === undefined || h < j || h >= stop)
          continue;
        let lo = 0,
          hi = tails.length;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (tails[mid].h < h) lo = mid + 1;
          else hi = mid;
        }
        tails[lo] = { k, h, prev: tails[lo - 1] };
      }
      const anchors = [];
      for (let p = tails.at(-1); p; p = p.prev) anchors.push(p);
      for (const { k, h } of anchors.reverse()) {
        gap(i, k, j, h);
        emit(a[k], b[h]);
        i = k + 1;
        j = h + 1;
      }
    }
    gap(i, end, j, stop);
    while (end < a.length) emit(a[end++], b[stop++]);
    return res;
  }
  return { compare, read, equal, split };
}
if (typeof module !== "undefined")
  module.exports = fileCore(require("./file-compare-diff.js")());
