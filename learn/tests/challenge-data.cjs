// Exercise the same engine and snapshot comparison used by both editors.
const assert = require("node:assert/strict");
global.window = global;
require("../excel-engine.js");
require("../ppt-source.js");
require("../challenge-data.js");
const { create, check, snapshot } = ChallengeData;
const pass = { inputs: true, formulas: true, chart: true, extra: true };

function solve(c) {
  const b = structuredClone(c.book);
  c.rows.forEach(([name, left, right], i) => {
    const r = i + 2;
    b.cells["B" + r] = String(left);
    b.cells["C" + r] = String(right);
    b.cells["D" + r] = "=B" + r + "+C" + r;
    if (c.id === 19 && c.variation === 5) {
      b.cells["E" + r] = "=D" + r + "/$D$7";
      b.formats["E" + r] = { format: "percent" };
    }
  });
  b.chart ??= { type: "bar", title: "Wellbeing votes", labels: "A2:A6", values: "D2:D6" };
  return b;
}

for (const id of [17, 19]) for (let v = 0; v <= 6; v++) {
  for (let seed = 0; seed < 6; seed++) {
    const c = create(id, v, seed);
    assert.deepEqual(c, create(id, v, seed));
    assert(Object.isFrozen(c.book.cells));
    assert.notEqual(c.winners[0], create(id, v, seed + 1).winners[0]);
    const before = check(c, c.book);
    if (id === 19) {
      assert.equal(c.oldWinner === c.winners[0], v === 6 || (v === 0 && seed === 3));
      assert.equal(before.inputs, c.cause !== "entry");
      assert.equal(before.formulas, c.cause !== "formula");
      assert.equal(before.extra, v !== 5);
      assert.equal(c.stale.winner, c.oldWinner);
      assert.equal(c.stale.votes, c.oldTotal);
      if (c.cause === "entry") assert.equal(c.subtotal, c.stale.total + 5);
      if (v === 3) assert(c.rows.some(row => row.includes(27)));
    } else {
      assert.equal(c.winners.length, v === 3 ? 2 : 1);
      assert(!before.inputs && !before.formulas && !before.chart);
      const oldTotals = c.earlier.map(([, b, d]) => b + d);
      assert.equal(c.winners.includes(c.earlier[oldTotals.indexOf(Math.max(...oldTotals))][0]), v === 3);
      assert.equal(c.subtotal - oldTotals.reduce((a,b) => a+b), v === 4 ? 2 : 0);
    }
    const b = solve(c);
    assert.deepEqual(check(c, b), pass);
    const chart = snapshot(c, b, 2);
    assert.equal(chart.votes, c.total);
    assert.equal(chart.total, c.subtotal);
    assert.equal(chart.winner, c.winners.join(" and "));
    assert(PptSource.same(chart, snapshot(c, JSON.parse(JSON.stringify(b)), 2)));
    assert(!PptSource.same(chart, c.stale));
    assert(!PptSource.same(chart, snapshot(c, b, 1)));
    b.cells.B2 = String(+b.cells.B2 + 1);
    assert(!PptSource.same(chart, snapshot(c, b, 2)));
    assert(!check(c, b).inputs);
  }
}

for (const id of [17, 19]) {
  const c = create(id);
  assert.equal(check(c, null).inputs, false);
  assert.equal(snapshot(c, null, 1), null);
  const b = solve(c);
  ExcelEngine.sort(b, "A1:D6", "D", false);
  assert.deepEqual(check(c, b), pass);
  b.cells.D2 = "=SUM(B2:C2)";
  assert.deepEqual(check(c, b), pass);
  const correct = ExcelEngine.value(b, "D2");
  for (const fake of [String(correct), "=" + correct, "=B2+" + b.cells.C2,
        "=B2+C2+B3-" + b.cells.B3, "=C2+C2+" + (correct - 2 * Number(b.cells.C2))]) {
    assert(!check(c, { ...b, cells: { ...b.cells, D2: fake } }).formulas);
  }
  for (const bad of [{ labels: "A2:A5" }, { values: "B2:B6" }, { title: "Chart" }, { type: "pie" }]) {
    const other = { ...b, chart: { ...b.chart, ...bad } };
    assert(!check(c, other).chart);
    assert.equal(snapshot(c, other, 1), null);
  }
  b.filter = { range: "A1:D6", column: "D", min: 2 };
  assert(!check(c, b).chart);
  delete b.filter;
  b.cells.A2 = b.cells.A3;
  assert(!check(c, b).inputs);
}

const pct = create(19, 5);
for (const field of [{ E2: "=D2/D7" }, { E3: "=D3/" + pct.subtotal },
  { E4: "=D4/" + pct.subtotal + "+0*$D$7" }, { D7: String(pct.subtotal) }]) {
  const b = solve(pct);
  Object.assign(b.cells, field);
  assert(!check(pct, b).extra);
}
const b = solve(pct);
delete b.formats.E6;
assert(!check(pct, b).extra);
console.log("Both connected challenges passed all variations, six case seeds, live formulas and stale chart checks.");
