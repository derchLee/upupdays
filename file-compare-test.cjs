const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("fs");
test("tools and home entries", () => {
  const dir = process.env.UPUPDAYS_OUT || "../upupdays";
  for (const prefix of ["", "zh/", "de/", "fr/", "es/", "ja/", "ko/"]) {
    for (const sub of ["", "tools/"]) {
      const html = fs.readFileSync(
        dir + "/" + prefix + sub + "index.html",
        "utf8",
      );
      assert.ok(html.includes("tools/file-compare/"));
      assert.ok(
        html.indexOf('data-key="json"') <
          html.indexOf('data-key="file-compare"'),
      );
    }
    assert.ok(
      fs.existsSync(dir + "/" + prefix + "tools/file-compare/index.html"),
    );
  }
});
const core = () => require("./file-compare-core.js");
test("alignment", () => {
  const { compare } = core();
  const a = "host=a\ntimeout=30\nretry=1",
    b = "host=a\ntimeout=60\nretry=1\ndebug=true";
  const r = compare(a, b);
  assert.deepEqual(r.counts, [1, 0, 1]);
  assert.deepEqual(r.blocks, [1, 3]);
  assert.deepEqual(compare(b, a).counts, [0, 1, 1]);
  assert.deepEqual(
    compare("a\nb\nc", "a\nx\nb\nc").rows.map((x) => [x.a, x.b]),
    [
      [1, 1],
      [0, 2],
      [2, 3],
      [3, 4],
    ],
  );
  assert.deepEqual(compare("", "").counts, [0, 0, 0]);
  assert.deepEqual(compare("", "a").counts, [1, 0, 0]);
  assert.deepEqual(compare("a\n", "a").counts, [0, 0, 1]);
  assert.deepEqual(compare("名字：李明", "名字：李红").counts, [0, 0, 1]);
  assert.equal(compare("a", "x").counts[2], 0);
});
test("ignore rules and line endings", () => {
  const { compare } = core();
  assert.equal(compare("x\r\n", "x\n").blocks.length, 0);
  assert.equal(compare("x\r\n", "x\n", { strict: true }).blocks.length, 1);
  assert.equal(
    compare(" x \n\nY", "X\ny", {
      leading: true,
      trailing: true,
      blank: true,
      fold: true,
    }).blocks.length,
    0,
  );
  assert.equal(compare("x ", "x").blocks.length, 1);
});
test("files", async () => {
  const { read, equal } = core();
  const blob = (...v) => new Blob(v);
  assert.equal((await read(blob(new Uint8Array([255, 254, 65, 0])))).text, "A");
  assert.equal((await read(blob("%PDF-1.4"))).type, "binary");
  assert.equal((await read(blob(new Uint8Array([255])))).type, "encoding");
  assert.equal(await equal(blob(""), blob("")), true);
  const pad = "a".repeat(1048576);
  assert.equal(await equal(blob(pad, "a"), blob(pad, "b")), false);
  assert.equal((await read(blob(pad, pad, "!"))).type, "limit");
});
test("reconstruct, unicode and size boundaries", async () => {
  const { compare, read, split } = core();
  const x = "name=👩‍💻",
    y = "name=👩‍🚀";
  const row = compare(x, y).rows[0];
  assert.equal(x.slice(...row.ranges[0][0]), "👩‍💻");
  assert.equal(
    (await read(new Blob([new Uint8Array([0xd6, 0xd0])]), "GB18030")).text,
    "中",
  );
  assert.equal((await read(new Blob(["x".repeat(2 * 1048576)]))).type, "text");
  assert.equal((await read(new Blob(["a\n".repeat(100001)]))).type, "limit");
  assert.equal((await read(new Blob(["a\n".repeat(100000)]))).count, 100000);
  for (const [s, t] of [
    ["x\nx\ny", "x\ny\nx"],
    ["\n", ""],
    ["a\rb\nc", "a\nb\nc"],
    [x, y],
    ["a\n".repeat(400), "xyz\n".repeat(400)],
  ]) {
    const r = compare(s, t);
    for (const [side, src] of [
      ["a", s],
      ["b", t],
    ])
      assert.deepEqual(
        r.rows.map((z) => z[side]).filter(Boolean),
        split(src).lines.map((z) => z.n),
      );
  }
});
