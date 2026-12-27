function jsonRun(mode, a, b, indent = "  ") {
  const diff = mode === "diff",
    pretty = mode === "pretty",
    render = pretty || mode === "mini";
  const result = { errors: [], counts: [0, 0, 0], rows: [] };
  function parse(s, side) {
    let i = 0,
      out = "",
      dup = -1;
    function fail(code, at = i) {
      const lines = s.slice(0, at).split(/\r\n?|\n/);
      throw {
        code,
        side,
        at,
        line: lines.length,
        col: lines.at(-1).length + 1,
      };
    }
    function emit(t) {
      if (!render) return;
      out += t;
      if (out.length > 16777216) fail("large");
    }
    function space() {
      while (i < s.length && /[ \r\n\t]/.test(s[i])) i++;
    }
    function take() {
      emit(s[i++]);
      space();
    }
    function newline(n) {
      if (pretty) emit("\n" + indent.repeat(n));
    }
    function string() {
      const start = i++;
      while (i < s.length) {
        const ch = s[i++];
        if (ch === '"') return JSON.parse(s.slice(start, i));
        if (ch < " ") fail("str", i - 1);
        if (ch === "\\") {
          if (s[i] === "u") {
            i++;
            for (let k = 0; k < 4; k++) {
              if (i >= s.length || !/[a-fA-F0-9]/.test(s[i])) fail("str");
              i++;
            }
          } else if (i >= s.length || !'"\\/bfnrt'.includes(s[i++]))
            fail("str", Math.min(i - 1, s.length));
        }
      }
      fail("str");
    }
    const atom =
      /(?:null|true|false|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/y;
    function value(d) {
      const start = i,
        c = s[i];
      let type = c,
        v;
      if (c === "{" || c === "[") {
        if (d >= 256) fail("depth");
        const obj = c === "{",
          end = obj ? "}" : "]";
        const keys = obj ? new Map() : null;
        v = obj ? keys : diff ? [] : null;
        take();
        if (s[i] !== end) {
          for (;;) {
            newline(d + 1);
            let key;
            if (obj) {
              if (s[i] !== '"') fail("key");
              const at = i;
              key = string();
              if (keys.has(key) && dup < 0) dup = at;
              emit(s.slice(at, i));
              space();
              if (s[i] !== ":") fail("colon");
              take();
              if (pretty) emit(" ");
            }
            const child = value(d + 1);
            if (obj) keys.set(key, child);
            else if (diff) v.push(child);
            space();
            if (s[i] === end) break;
            if (s[i] !== ",") fail("comma");
            take();
          }
          newline(d);
        }
        take();
      } else {
        if (c === '"') v = string();
        else {
          atom.lastIndex = i;
          const m = atom.exec(s);
          if (!m) fail("value");
          v = m[0];
          i = atom.lastIndex;
          type = /[-0-9]/.test(c) ? "number" : c;
        }
        emit(s.slice(start, i));
      }
      // Ignore trailing whitespace in a container's source range.
      if (diff) {
        let end = i;
        while (end > start && /\s/.test(s[end - 1])) end--;
        return { type, v, start, end };
      }
    }
    try {
      if (new TextEncoder().encode(s).length > 2097152) fail("size", 0);
      space();
      if (i === s.length) fail("empty");
      const root = value(0);
      space();
      if (i !== s.length) fail("extra");
      if (dup >= 0) {
        result.duplicate = true;
        if (diff) fail("duplicate", dup);
      }
      if (render) {
        if (new TextEncoder().encode(out).length > 16777216) fail("large");
        result.output = out;
      }
      return root;
    } catch (e) {
      if (!e.code) throw e;
      if (
        typeof jsonDiagnostics === "function" &&
        ["str", "value", "extra", "key", "comma", "colon"].includes(e.code)
      )
        result.errors.push(...jsonDiagnostics(s, e));
      else result.errors.push(e);
    }
  }
  const left = parse(a, 0);
  if (!diff) return result;
  const right = parse(b, 1);
  if (result.errors.length) return result;
  function decimal(s) {
    const [mantissa, exp = "0"] = s.split(/[Ee]/);
    const [whole, frac = ""] = mantissa.replace(/^-/, "").split(".");
    const digits = (whole + frac).replace(/^0+/, "");
    if (!digits) return "0";
    let end = digits.length;
    while (digits[end - 1] === "0") end--;
    return (
      (s[0] === "-" ? "-" : "") +
      digits.slice(0, end) +
      "e" +
      (BigInt(exp) + BigInt(digits.length - end - frac.length))
    );
  }

  const lines = (result.lines = [[], []]),
    lengths = [0, 0];
  let marks = "";
  function push(side, line) {
    lengths[side] += line.length + 1;
    if (lengths[side] > 16777216)
      throw { code: "large", side, line: 1, col: 1, at: 0 };
    lines[side].push(line);
  }
  function single(n, side, pad, label, comma) {
    if (!n) return;
    const head = pad + label;
    if (n.type !== "{" && n.type !== "[") {
      push(side, head + (side ? b : a).slice(n.start, n.end) + comma);
      return;
    }
    const obj = n.type === "{",
      close = obj ? "}" : "]";
    let count = obj ? n.v.size : n.v.length;
    if (!count) return push(side, head + n.type + close + comma);
    push(side, head + n.type);
    n.v.forEach((child, k) =>
      single(
        child,
        side,
        pad + indent,
        obj ? JSON.stringify(k) + ": " : "",
        --count ? "," : "",
      ),
    );
    push(side, pad + close + comma);
  }
  function pair(l, r) {
    push(0, l);
    push(1, r);
    marks += " ";
  }
  function visit(x, y, path, pad = "", label = "", lc = "", rc = "") {
    const head = pad + label;
    if (x && y && x.type === y.type) {
      if (x.type === "{" || x.type === "[") {
        const obj = x.type === "{",
          close = obj ? "}" : "]";
        let nx = obj ? x.v.size : x.v.length,
          ny = obj ? y.v.size : y.v.length;
        if (!nx && !ny)
          return pair(head + x.type + close + lc, head + y.type + close + rc);
        pair(head + x.type, head + y.type);
        function child(k, l, r) {
          visit(
            l,
            r,
            path + "/" + String(k).replaceAll("~", "~0").replaceAll("/", "~1"),
            pad + indent,
            obj ? JSON.stringify(k) + ": " : "",
            l && --nx ? "," : "",
            r && --ny ? "," : "",
          );
        }
        if (obj) {
          for (const [k, v] of x.v) child(k, v, y.v.get(k));
          for (const [k, v] of y.v) if (!x.v.has(k)) child(k, null, v);
        } else
          for (let i = 0, n = Math.max(nx, ny); i < n; i++)
            child(i, x.v[i], y.v[i]);
        pair(pad + close + lc, pad + close + rc);
        return;
      }
      if (x.v === y.v || (x.type === "number" && decimal(x.v) === decimal(y.v)))
        return pair(
          head + a.slice(x.start, x.end) + lc,
          head + b.slice(y.start, y.end) + rc,
        );
    }
    const kind = !x ? 0 : !y ? 1 : 2;
    result.counts[kind]++;
    const range = (n) => (n ? [n.start, n.end] : null);
    const index = lines[0].length;
    (result.positions ??= []).push(index);
    single(x, 0, pad, label, lc);
    single(y, 1, pad, label, rc);
    const end = Math.max(lines[0].length, lines[1].length);
    for (let side = 0; side < 2; side++)
      while (lines[side].length < end) push(side, "");
    marks += String(kind).repeat(end - index);
    if (result.rows.length < 1000)
      result.rows.push({
        kind,
        path,
        left: range(x),
        right: range(y),
        index,
        end,
      });
  }
  try {
    visit(left, right, "");
    result.marks = marks;
  } catch (e) {
    if (e.code !== "large") throw e;
    return { errors: [e] };
  }
  return result;
}
if (typeof module !== "undefined") module.exports = jsonRun;
