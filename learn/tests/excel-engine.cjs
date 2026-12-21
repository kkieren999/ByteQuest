// Run from learn with node tests/excel-engine.cjs.
const assert = require("node:assert/strict");
const E = require("../excel-engine.js");

assert.deepEqual(E.refs(" $b$3 : a2 "), ["A2", "B2", "A3", "B3"]);
assert.deepEqual(E.refs("C8"), ["C8"]);
for (const bad of ["", "A0", "C-1", "A1:A2:A3", "A1:Z200", "C9:C99999999", "constructor"])
  assert.deepEqual(E.refs(bad), []);
assert.equal(E.shift('=IF(B2>=$D$7,"A1 moved","$D$7")', 3, 1), '=IF(C5>=$D$7,"A1 moved","$D$7")');
assert.equal(E.shift("=SUM($A2:B$5)+$D$7+1E2", 1, 2), "=SUM($A3:D$5)+$D$7+1E2");
assert.equal(E.shift("=A2", -2), "=#REF!");
assert.equal(E.shift("Meet in A2", 2), "Meet in A2");

// Use actual data and copy formulas into each row, then restore from plain JSON.
const book = {
  sheetName: "Club votes",
  cells: {
    A1: "Club", B1: "7A", C1: "7B", D1: "Total",
    A2: "Art", B2: "3", C2: "4", D2: "=B2+C2",
    A3: "Sport", B3: "7", C3: "5",
    A4: "Music", B4: "4", C4: "7",
    A5: "Chess", B5: "5", C5: "3",
    A6: "Coding", B6: "6", C6: "2",
    D7: "=SUM(D2:D6)", D8: "=AVERAGE($D$2:$D$6)", E2: "=D2/$D$7",
    F2: "1", F3: "2", G2: '=IF(D2>=10,"Met","Try again")',
  },
  formats: { A2: { bold: true }, E2: { format: "percent" } },
  chart: { type: "column", labels: "A2:A6", values: "D2:D6", title: "Votes per club" },
};
for (const col of ["D", "E", "F", "G"]) assert.ok(E.fill(book, col + "2:" + col + "6"));
assert.equal(book.cells.D5, "=B5+C5");
assert.equal(book.cells.F6, "5");
assert.equal(book.cells.E6, "=D6/$D$7");
assert.deepEqual(book.formats.E6, { format: "percent" });
assert.ok(E.isFormula(book, "$d$8"));
assert.ok(!E.isFormula(book, "B3"));
const read = ref => E.value(book, ref);
assert.equal(read("D7"), 46);
assert.equal(read("D8"), 9.2);
assert.equal(read("E3"), 12 / 46);
assert.equal(read("G2"), "Try again");
assert.equal(read("G3"), "Met");
assert.deepEqual(E.chartData(book), {
  labels: ["Art", "Sport", "Music", "Chess", "Coding"],
  values: [7, 12, 11, 8, 8],
});
const saved = JSON.parse(JSON.stringify(book));
saved.cells.B3 = "6";
saved.cells.B4 = "5";
assert.equal(E.value(saved, "D7"), 46);
assert.equal(E.value(saved, "D8"), 9.2);
assert.deepEqual(E.chartData(saved).values, [7, 11, 12, 8, 8]);
saved.cells.C2 = "10";
assert.equal(E.value(saved, "D7"), 52);
assert.equal(E.value(saved, "D8"), 10.4);
assert.deepEqual(E.chartData(saved).values, [13, 11, 12, 8, 8]);
assert.equal(read("D7"), 46); // original remains independent

// Row identity, formats and relative references must travel together.
assert.ok(E.sort(book, "A1:E6", "D"));
assert.equal(book.cells.A1, "Club");
assert.equal(book.cells.A2, "Sport");
assert.equal(book.cells.B2, "7");
assert.equal(book.cells.D2, "=B2+C2");
assert.equal(book.cells.E2, "=D2/$D$7");
assert.deepEqual(book.formats.A6, { bold: true });
assert.equal(book.formats.A2, undefined);
assert.deepEqual(E.chartData(book).values, [12, 11, 8, 8, 7]);
assert.equal(read("D7"), 46);
assert.equal(book.cells.F2, "1");
book.filter = { range: "A1:D6", column: "D", min: 11 };
assert.ok(!E.hidden(book, 1) && !E.hidden(book, 3) && E.hidden(book, 4) && !E.hidden(book, 7));
assert.deepEqual(E.chartData(book), { labels: ["Sport", "Music"], values: [12, 11] });
assert.equal(read("D7"), 46);
book.filter = null;
assert.ok(E.sort(book, "A1:E6", "D", false));
assert.deepEqual(E.chartData(book).values, [7, 8, 8, 11, 12]);
book.validation = { range: "H2:H6", options: ["Yes", "No"] };
assert.ok(E.accepts(book, "H3", "Yes"));
assert.ok(!E.accepts(book, "H5", "Maybe"));
assert.ok(E.accepts(book, "H7", "Maybe"));
assert.ok(!E.fill(book, "A2:C6"));
assert.ok(!E.sort(book, "A1:C6", "D"));

for (const [formula, answer] of [
  ["= min(d2:d6)", 7], ["=MAX(D2:D6)", 12], ["=MAX(D2:D6)-MIN(D2:D6)", 5],
  ["=MEDIAN(D2:D6)", 8], ["=MEDIAN(1,2,4,9)", 3], ["=MODE.SNGL(D2:D6)", 8],
  ["=AVERAGE(D1:D6)", 9.2], ["=AVERAGE(A1:A6)", "#DIV/0!"], ["=MODE(2,1)", "#N/A"],
  ["=SUM(D2;D3;D4:D6)", 46], ["= -(2+6)/2*3+5", -7], ["=50%*10", 5],
  ['=IF(D2<>10,IF(D3>=8,"He said ""Yes""","No"),1/0)', 'He said "Yes"'],
  ['=IF(A2="ART", TRUE, FALSE)', true], ["=IF(2<1,0,1)", 1],
  ["=A2+1", "#VALUE!"], ["=D2:D6", "#VALUE!"], ["=1/0", "#DIV/0!"],
  ["=SUM(A2:B9999999)", "#REF!"], ["=SUM(A1:Z200)", "#LIMIT!"], ["=12+" , "#ERROR!"],
  ["=4 4", "#ERROR!"], ["=SUM(D2:D6", "#ERROR!"], ["=MISSING(1)", "#NAME?"],
  ["=1e500", "#NUM!"], ["=H8", "#CIRC!"], ["=SUM(H7:H9)", "#CIRC!"],
  ["=1".padEnd(800, "+1"), "#LIMIT!"],
]) {
  book.cells.H8 = formula;
  assert.equal(read("H8"), answer, formula);
  assert.equal(Boolean(E.explain(answer)), String(answer).startsWith("#"), formula);
}
book.cells.H8 = "=I8";
book.cells.I8 = "=H8";
assert.equal(read("H8"), "#CIRC!");
book.cells.I8 = "1";
assert.equal(read("H8"), 1);
console.log("Passed workbook calculation, save/reopen, chart, fill, sort, filter, validation and error checks.");
