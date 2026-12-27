const test = require("node:test"),
  assert = require("node:assert/strict"),
  run = require("./json-core.js");
const diff = (a, b) => run("diff", a, b);
test("syntax", () => {
  for (const s of [
    "",
    "  ",
    "[1,]",
    "01",
    "1.",
    "-",
    "1e",
    "null true",
    '{"a":1,}',
    "'a'",
    "//x",
    '"\\x"',
    '"\n"',
  ])
    assert.ok(run("check", s).errors.length, s);
  for (const s of ["null", "false", "0", '""', "[]", "{}"])
    assert.equal(run("check", s).errors.length, 0);
  assert.equal(diff("[\r\n,", "?").errors.length, 2);
  assert.equal(run("check", "[\r\n,").errors[0].line, 2);
  for (const n of [256, 257])
    assert.equal(
      run("check", "[".repeat(n) + "]".repeat(n)).errors.length,
      n - 256,
    );
  for (const n of [0, 1])
    assert.equal(
      run("check", '"' + "é".repeat(1048575) + '"'.repeat(n + 1)).errors[0]
        ?.code,
      n ? "size" : undefined,
    );
});
test("preserve tokens", () => {
  const s = '{"a":9007199254740993,"\\u0061":"a  b\\"","c":1.00e0}';
  for (const indent of ["  ", "    ", "\t"]) {
    const r = run("pretty", s, "", indent);
    assert.ok(r.duplicate && r.output.includes("\n" + indent + '"a"'));
    assert.equal(run("pretty", r.output, "", indent).output, r.output);
    assert.equal(run("mini", r.output).output, s);
  }
  assert.ok(diff(s, s).errors.length);
});
test("semantic diff", () => {
  assert.deepEqual(diff('{"a":1,"b":-0}', '{"b":0,"a":1.0}').counts, [0, 0, 0]);
  assert.deepEqual(
    diff('{"a":1,"b":null}', '{"a":"1","c":false}').counts,
    [1, 1, 1],
  );
  assert.equal(diff("9007199254740993", "9007199254740992").counts[2], 1);
  assert.equal(diff("10e99999999", "1e100000000").counts[2], 0);
  assert.equal(diff('{"~/":1}', '{"~/":0}').rows[0].path, "/~0~1");
  assert.equal(diff("{}", '{"__proto__":2}').counts[0], 1);
  assert.equal(diff("[1,2]", "[2,1]").counts[2], 2);
  const r = diff("[]", JSON.stringify(Array(1010).fill(1)));
  assert.equal(r.rows.length, 1000);
  assert.equal(r.counts[0], 1010);
});
test("expanded output limit and nested ranges", () => {
  const s = "[".repeat(256) + "1,".repeat(18000) + "0" + "]".repeat(256);
  assert.equal(run("pretty", s, "", "    ").errors[0].code, "large");
  const b = '{"new": [1,2]  }';
  const row = diff("{}", b).rows[0];
  assert.equal(b.slice(...row.right), "[1,2]");
  assert.equal(diff('"\\u0061"', '"a"').rows.length, 0);
});
test("aligned formatted comparison", () => {
  const r = diff('{"id":1,"gone":[2],"k":true}', '{"k":true,"id":2,"new":0}');
  assert.equal(r.lines[0][1], '  "id": 1,');
  assert.equal(r.lines[1][1], '  "id": 2,');
  assert.equal(r.lines[1][2], "");
  assert.equal(r.lines[0][3], "    2");
  assert.equal(r.lines[1][5], '  "k": true,');
  assert.equal(r.marks, " 2111 0 ");
  for (const col of r.lines) JSON.parse(col.join("\n"));
});
