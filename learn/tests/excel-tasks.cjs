// Run with node tests/excel-tasks.cjs. Use the same task setup, workbook model
// and marking functions as the interactive studio, including both retry datasets.
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const vm = require("node:vm");
const E = require("../excel-engine.js");
const window = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../excel-tasks.js"), "utf8"),
  { window, ExcelEngine: E, structuredClone });
const T = window.ExcelTasks;
assert.equal(T.titles.length, 15);

function solve(n, alt, prior, reverseTies = false) {
  const b = T.start(n, alt, prior), c = b.cells, events = {};
  const w = { book: b, events };
  const label = (alt ? "Retry" : "Main") + " " + (n + 1) + " · " + T.titles[n];
  const { goal, hint, steps } = T.task(n, alt);
  assert.ok(goal && hint && steps, label);
  assert.match(T.issue(n, alt, w) || "", /\S/, label + " should require student work");
  function reject(change, why) {
    const attempt = structuredClone(w);
    change(attempt, attempt.book, attempt.book.cells);
    assert.match(T.issue(n, alt, attempt) || "", /\S/, label + " accepted " + why);
  }

  const target = alt ? 12 : 10;
  switch (n) {
    case 0:
      Object.assign(events, { single: true, block: true, visited: true, returned: true });
      b.sheetName = alt ? "Activities" : "Clubs";
      reject(w => w.events.returned = false, "no return to the survey");
      reject((w, b) => b.sheetName = "Sheet1", "unchanged sheet name");
      break;
    case 1:
      events.undo = true;
      for (const key of ["B1", "C1", "B2", "C2", "C5"]) c[key] = T.notes(alt).cells[key];
      reject(w => w.events.undo = false, "missing Undo");
      reject((w, b, c) => c.C5 = "55", "uncorrected source");
      break;
    case 2:
      for (const k of E.refs("A1:D1")) b.formats[k] = { bold: true };
      events.fit = [..."ABCD"];
      b.widths = { A: 112, B: 90, C: 90, D: 122 };
      for (const k of E.refs("B2:C6")) b.formats[k] = { format: "number" };
      b.formats.G2 = { format: "currency" };
      reject((w, b) => delete b.formats.C6, "a missing number format");
      reject((w, b) => delete b.formats.G2, "a missing currency format");
      reject(w => w.events.fit.pop(), "incomplete AutoFit");
      break;
    case 3: {
      const row = alt ? "3" : "2";
      c["D" + row] = "=B" + row + "+C" + row;
      c["E" + row] = "=B" + row + "-C" + row;
      c["F" + row] = "=D" + row + "*G2";
      c["H" + row] = "=F" + row + "/D" + row;
      for (const col of "DEFH") {
        const key = col + row;
        reject((w, b, c) => c[key] = String(E.value(b, key)), "typed result " + key);
      }
      reject((w, b, c) => c.G2 = "100", "changed ticket price");
      break;
    }
    case 4:
      events.formulaFill = E.fill(b, "D2:D6");
      events.seriesFill = E.fill(b, "F2:F6");
      reject(w => w.events.seriesFill = false, "no series fill");
      reject((w, b, c) => c.F5 = "99", "a broken pattern");
      // Same displayed result, but the formula will fail when B4 changes.
      reject((w, b, c) => c.D4 = "=" + c.B4 + "+C4", "constant instead of a cell reference");
      break;
    case 5: {
      const col = alt ? "C" : "D", range = col + "2:" + col + "6";
      c[col + 7] = "=SUM(" + range + ")";
      c[col + 8] = "=AVERAGE(" + range + ")";
      w.answer = "meaning";
      reject(w => w.answer = "groups", "wrong interpretation");
      reject((w, b, c) => c[col + 7] = "=SUM(" + E.value(b, col + 7) + ")", "hard-coded SUM");
      reject((w, b, c) => c[col + 8] = "=AVERAGE(" + E.value(b, col + 8) + ")", "hard-coded mean");
      break;
    }
    case 6:
      if (reverseTies) E.sort(b, "A1:D6", "A");
      events.sorted = E.sort(b, "A1:D6", "D");
      b.filter = { range: "A1:D6", column: "D", min: target };
      events.filtered = E.hidden(b, 6) && !E.hidden(b, 2);
      b.filter = null;
      events.cleared = true;
      reject((w, b) => b.filter = { range: "A1:D6", column: "D", min: target }, "filter left on");
      reject((w, b) => E.sort(b, "A1:D6", "D", false), "ascending instead of descending");
      reject((w, b, c) => [c.A2, c.A3] = [c.A3, c.A2], "separated names and results");
      break;
    case 7:
      b.chart = { type: "bar", labels: "A2:A6", values: alt ? "B2:B6" : "D2:D6",
        title: alt ? "Places" : "Club votes" };
      reject((w, b) => b.chart.values = "D3:D7", "a total included in the chart");
      reject((w, b) => b.chart.type = "scatter", "inappropriate chart");
      reject((w, b) => b.chart.title = "", "untitled chart");
      break;
    case 8: {
      const before = E.value(b, "D7"), mean = E.value(b, "D8");
      assert.deepEqual(E.chartData(b).values.slice(0, 2), alt ? [14, 13] : [12, 11]);
      if (prior) assert.equal(b.chart.type, "bar", "chart type should carry from step 8");
      c.B2 = String(Number(c.B2) - 1);
      c.B3 = String(Number(c.B3) + 1);
      w.answer = alt ? "Coding" : "Music";
      w.saved = JSON.parse(JSON.stringify(b));
      assert.deepEqual(E.chartData(w.saved).values.slice(0, 2), alt ? [13, 14] : [11, 12]);
      assert.equal(E.value(w.saved, "D7"), before);
      assert.equal(E.value(w.saved, "D8"), mean);
      reject(w => w.answer = "more", "incorrect explanation");
      reject(w => w.saved.cells.B3 = "99", "an out-of-date save");
      reject((w, b, c) => {
        c.D3 = "=" + E.value(b, "D3");
        w.saved = structuredClone(b);
      }, "correct value with no live link to the source");
      const reopened = structuredClone(w.saved);
      reopened.cells.C5 = String(Number(reopened.cells.C5) + 5);
      assert.equal(E.value(reopened, "D7"), before + 5);
      assert.equal(E.value(reopened, "D8"), mean + 1);
      assert.equal(E.chartData(reopened).values[3], E.chartData(b).values[3] + 5);
      break;
    }
    case 9: {
      const range = alt ? "B2:B6" : "D2:D6";
      ["MIN", "MAX", "MEDIAN", "MODE.SNGL"].forEach((fn, i) => c["D" + (9 + i)] = "=" + fn + "(" + range + ")");
      c.D13 = "=D10-D9";
      reject((w, b, c) => c.D13 = "=D9-D10", "a negative range");
      reject((w, b, c) => c.D9 = alt ? "=MIN(B5:B6)" : "=MIN(D5:D6)", "truncated MIN range");
      reject((w, b, c) => c.D12 = "=MODE.SNGL(8,8)", "a mode calculated from constants");
      break;
    }
    case 10: {
      const col = alt ? "F" : "E", range = col + "2:" + col + "6";
      c[col + 2] = "=D2/$D$7";
      E.fill(b, range);
      for (const k of E.refs(range)) b.formats[k] = { format: "percent" };
      reject((w, b, c) => c[col + 4] = "=D4/D7", "a relative reference to the total");
      reject((w, b) => delete b.formats[col + 5], "a missing percentage format");
      break;
    }
    case 11:
      b.conditional = { range: "D2:D6", threshold: target };
      reject((w, b) => b.conditional.range = "D2:D7", "highlighting the summary");
      reject((w, b) => b.conditional.threshold++, "off-by-one rule");
      break;
    case 12:
      c.E2 = '=IF(D2>=' + target + ',"Yes","No")';
      E.fill(b, "E2:E6");
      reject((w, b, c) => c.E2 = c.E2.replace(">=", ">"), "missing the boundary case");
      reject((w, b, c) => c.E2 = '=IF(D2>' + (target + 1) + ',"No",' + c.E2.slice(1) + ')',
        "an IF that is wrong for the visible score");
      break;
    case 13:
      b.validation = { range: "E2:E6", options: alt ? ["Ready", "Wait"] : ["Yes", "No"] };
      c.E2 = alt ? "Wait" : "Yes";
      reject((w, b) => b.validation.options.push("Unknown"), "extra dropdown choice");
      reject((w, b, c) => c.E3 = "Unknown", "invalid entry retained in the column");
      break;
    case 14:
      b.chart = alt ? { type: "scatter", labels: "B2:B6", values: "C2:C6", title: "Practice and points" }
        : { type: "pie", labels: "A2:A6", values: "D2:D6", title: "Vote share" };
      reject((w, b) => b.chart.type = "column", "a column chart");
      reject((w, b, c) => delete c.B1, "missing heading");
      break;
  }
  const snapshot = JSON.stringify(w);
  const issue = T.issue(n, alt, w);
  assert.equal(issue, undefined, label + " should pass. " + issue);
  assert.equal(JSON.stringify(w), snapshot, label + " should leave the workbook unchanged");
  return b;
}

for (const alt of [false, true]) for (let n = 0; n < 15; n++) solve(n, alt);
for (const reverse of [false, true]) {
  let prior;
  for (let n = 0; n < 9; n++) prior = solve(n, false, prior, reverse);
}
console.log("Passed Excel marking for all 15 skills, both datasets and the continuing survey.");
