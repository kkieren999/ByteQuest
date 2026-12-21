// Run with node tests/ppt-source.cjs. Use the real Excel lessons, calculation
// engine and PowerPoint source picker without creating a browser profile.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ctx = vm.createContext({ state: {}, structuredClone });
ctx.window = ctx;
for (const name of ["excel-engine.js", "excel-tasks.js", "ppt-source.js"])
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", name), "utf8"), ctx, { filename: name });
const { PptSource: S, ExcelTasks: T } = ctx;
const copy = value => JSON.parse(JSON.stringify(value));
const fileName = "Club votes.xlsx";
const time = Date.UTC(2026, 3, 20, 2, 30);

function assertPair([now, old], alt, sample) {
  assert.equal(now.error, undefined);
  assert.equal(old.error, undefined);
  assert.equal(now.winner, alt ? "Coding" : "Music");
  assert.equal(old.winner, alt ? "Drama" : "Sport");
  assert.equal(now.votes, alt ? 14 : 12);
  assert.equal(now.total, alt ? 52 : 45);
  assert.equal(old.total, now.total);
  assert.deepEqual(copy(now.values.slice(0, 2)), alt ? [13,14] : [11,12]);
  assert.deepEqual(copy(old.values.slice(0, 2)), alt ? [14,13] : [12,11]);
  assert.deepEqual(copy(now.ranges), ["A2:A6", "D2:D6"]);
  assert.equal(now.sample, sample);
  assert.equal(old.sample, sample);
  if (sample) assert.match(now.label, /sample/i);
  assert.notEqual(now.id, old.id);
  assert.equal(now.version, 2);
  assert.equal(old.version, 1);
  assert.ok(now.modified > old.modified);
  assert.equal(S.same(old, now), false);
  assert.equal(S.same(copy(now), now), true);
}

// Older students may have no Excel shelf or only the original workshop file.
assertPair(S.list(), false, true);
assertPair(S.list(true), true, true);
assert.deepEqual(ctx.state, {});
const legacy = { id: 900, name: "Clubs.xlsx", lessonDoc: true, content: { values: [5,12,7] } };
const profile = { passed: {11: true}, awards: {0: true}, shelf: {11: [legacy]} };
ctx.state.pathways = profile;
const untouched = JSON.stringify(profile);
assertPair(S.list(), false, true);
assert.equal(JSON.stringify(profile), untouched);

function corrected(alt) {
  const workbook = T.start(8, alt);
  workbook.cells.B2 = String(+workbook.cells.B2 - 1);
  workbook.cells.B3 = String(+workbook.cells.B3 + 1);
  workbook.chart.type = "bar";
  workbook.chart.title = "Lunchtime choices";
  return { id: 1101, alternate: alt, name: fileName, workbook, modified: time,
    content: { labels: ["Out of date"], values: [999], type: "column" } };
}

// The chart the student created before the correction may already be a bar chart.
const prior = T.start(8, false);
prior.chart.type = "bar";
const fromCheckpoint = S.versioned(corrected(false), null, prior);
assert.equal(fromCheckpoint.previous.workbook.chart.type, "bar");
assert.equal(fromCheckpoint.previous.workbook.cells.B2, "7");
assert.notStrictEqual(fromCheckpoint.previous.workbook.chart, prior.chart);

for (const alt of [false, true]) {
  const unversioned = corrected(alt);
  profile.shelf[11] = [legacy, unversioned];
  const original = JSON.stringify(profile);
  const [snapshot] = S.list();
  assertPair(S.list(), alt, false);
  assert.equal(snapshot.title, "Lunchtime choices");
  assert.equal(snapshot.type, "bar");
  assertPair(S.list(true), !alt, true);
  assert.equal(S.same(snapshot, S.sample(alt)[0]), false);
  assert.equal(JSON.stringify(profile), original);

  const first = S.versioned(copy(unversioned));
  profile.shelf[11] = [first, legacy];
  assertPair(S.list(), alt, false);
  assert.equal(S.same(snapshot, S.list()[0]), true);
  // Saving an identical workbook should not invalidate a student's slide.
  assert.strictEqual(S.versioned({ ...copy(unversioned), modified: time + 2000 }, first), first);

  // A new winner, different title and corrected numbers are taken from the
  // live formulas. Ignore any historical values in the file's content cache.
  const edit = copy(unversioned);
  edit.workbook.cells.B6 = "47";
  edit.workbook.chart.title = "Updated survey";
  const next = S.versioned(edit, first);
  profile.shelf[11][0] = next;
  const [newest, earlier] = S.list();
  assert.equal(newest.version, 3);
  assert.equal(newest.title, "Updated survey");
  assert.equal(newest.winner, alt ? "Debate" : "Chess");
  assert.equal(newest.votes, alt ? 52 : 49);
  assert.equal(newest.total, alt ? 97 : 88);
  assert.ok(newest.modified > earlier.modified); // two saves within one millisecond
  assert.equal(S.same(snapshot, newest), false);
  assert.equal(S.same(snapshot, earlier), true);
  assert.equal(next.previous.previous, undefined);
  const changed = copy(newest);
  changed.values[2] += 1;
  assert.equal(S.same(changed, newest), false);
  assert.equal(S.same({ ...newest, version: 2 }, newest), false);
  assert.equal(S.same({ ...newest, title: "Old title" }, newest), false);
  assert.equal(S.same(null, newest), false);
  // Revert to the original numbers. The old slide is still a different version.
  profile.shelf[11][0] = S.versioned(copy(unversioned), next);
  const [reverted, previous] = S.list();
  assert.equal(reverted.version, 4);
  assert.deepEqual(copy(reverted.values), copy(snapshot.values));
  assert.equal(S.same(snapshot, reverted), false);
  assert.equal(S.same(newest, previous), true);
  assert.equal(profile.shelf[11][0].previous.previous, undefined);
}

function invalid(change, expected) {
  const file = corrected(false);
  change(file.workbook, file.workbook.cells);
  profile.shelf[11] = [file, legacy];
  const before = JSON.stringify(profile);
  const [bad] = S.list();
  assert.equal(bad.sample, false);
  assert.match(bad.error || "", expected);
  assert.equal(S.same(bad, bad), false);
  assertPair(S.sample(), false, true);
  assert.equal(JSON.stringify(profile), before);
}
invalid(b => delete b.cells, /chart/i);
invalid(b => delete b.chart, /chart/i);
invalid(b => b.chart.title = " ", /title/i);
invalid(b => b.chart.type = "pie", /bar or column/i);
invalid(b => b.chart.labels = "A3:A7", /A2:A6/);
invalid(b => b.chart.values = "B2:B6", /D2:D6/);
invalid(b => b.filter = { range: "A1:D6", column:"D", min: 10 }, /filter/i);
invalid((b, c) => c.A3 = "SPORT", /different name/i);
invalid((b, c) => c.B2 = "-3", /whole/i);
invalid((b, c) => c.C3 = "=1/0", /whole/i);
invalid((b, c) => c.B4 = "2.3", /whole/i);
invalid((b, c) => c.D2 = "11", /formula/i);
invalid((b, c) => c.D3 = "=B2+C2", /D3/);
invalid((b, c) => c.D7 = "=SUM(D2:D5)", /D7/);
invalid((b, c) => c.B2 = "7", /tied/i);
console.log("Passed Excel to PowerPoint source, earlier versions, stale evidence, recovery and sample checks.");
