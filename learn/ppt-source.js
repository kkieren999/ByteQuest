// The slide deck holds chart snapshots. The Excel file holds the working formulas.
// Read the workbook again for every insert, refresh or currency check.
window.PptSource = (() => {
  const X = ExcelEngine;
  const name = "Club votes.xlsx";
  // Fixed dates make a practice deck reusable after a reload.
  const sampleTime = Date.UTC(2026, 1, 9, 1, 30);
  const versionOf = f => Number.isSafeInteger(f?.version) && f.version > 0 ? f.version : 2;
  const dateOf = f => Number.isSafeInteger(f?.modified) && f.modified >= 0 ? f.modified : sampleTime;
  function alternate(file) {
    if (typeof file?.alternate === "boolean") return file.alternate;
    return file?.workbook?.cells?.B1 === "7C";
  }

  // The workbook on entry to Excel skill 9 is the earlier version on a first
  // save. This also reconstructs the comparison for unversioned Phase 2B files.
  function original(file, prior) {
    const alt = alternate(file);
    return {
      alternate: alt, workbook: ExcelTasks.start(8, alt, prior),
      version: versionOf(file) - 1, modified: Math.max(0, dateOf(file) - 60000),
    };
  }
  function versioned(next, old, prior) {
    if (!old?.workbook) return { ...next, version: 2, previous: original(next, prior) };
    if (JSON.stringify(old.workbook) === JSON.stringify(next.workbook)) return old;
    // Only one prior workbook. A chain of prior files would grow on every edit.
    const previous = { workbook: structuredClone(old.workbook), alternate: alternate(old),
      version: versionOf(old), modified: dateOf(old) };
    return { ...next, previous, version: previous.version + 1,
      modified: Math.max(dateOf(next), previous.modified + 1) };
  }

  function snapshot(file, current, sample) {
    const book = file?.workbook, chart = book?.chart;
    const version = versionOf(file);
    const source = sample ? (alternate(file) ? "sample-activities" : "sample-clubs") : "survey";
    const out = {
      id: source + "-v" + version, name, version, modified: dateOf(file), sample,
      label: (sample ? "Sample · " : "") + (current ? "Current" : "Earlier"),
      title: typeof chart?.title === "string" ? chart.title.trim() : "",
      type: ["column", "bar", "pie", "scatter"].includes(chart?.type) ? chart.type : "column",
      ranges: [chart?.labels, chart?.values].map(r => typeof r === "string" ? r : ""),
      labels: [], values: [], winner: "", votes: 0, total: 0,
    };
    const problem = error => ({ ...out, error });
    if (!book?.cells || !chart || !out.title)
      return problem("Open your survey in Excel and save a chart with a title.");
    if (!["column", "bar"].includes(chart.type))
      return problem("Use a bar or column chart in Excel to compare the clubs.");
    if (X.refs(out.ranges[0]).join() !== X.refs("A2:A6").join() ||
        X.refs(out.ranges[1]).join() !== X.refs("D2:D6").join())
      return problem("In Excel, use A2:A6 for club names and D2:D6 for totals. Leave out the summary rows.");
    if (book.filter) return problem("Clear the Excel filter and save the survey so all five clubs are visible.");

    // Recompute the chart from its actual ranges. The old content cache may
    // contain stale numbers after a correction or a change of formula.
    const { labels, values } = X.chartData(book);
    if (labels.length !== 5 || labels.some(v => typeof v !== "string" || !v.trim() || v.startsWith("#")) ||
        new Set(labels.map(v => v.trim().toLowerCase())).size !== 5)
      return problem("Give each club a different name in A2:A6 and save your Excel survey.");
    const count = n => Number.isSafeInteger(n) && n >= 0;
    for (let i = 0; i < 5; i++) {
      const row = i + 2, a = X.value(book, "B" + row), b = X.value(book, "C" + row);
      if (!count(a) || !count(b)) return problem("Check B" + row + " and C" + row + " in Excel. Use whole vote counts of zero or more.");
      if (!X.isFormula(book, "D" + row) || !count(values[i]) || values[i] !== a + b)
        return problem("Check D" + row + " in Excel. Use a formula that adds both class counts in the same row.");
    }
    const total = values.reduce((sum, v) => sum + v, 0);
    if (!count(total) || !X.isFormula(book, "D7") || X.value(book, "D7") !== total)
      return problem("Check the overall total in D7. Sum D2:D6 in Excel and save the file again.");
    const votes = Math.max(...values);
    if (values.indexOf(votes) !== values.lastIndexOf(votes))
      return problem("The top clubs are tied. Check the source counts in Excel or use a sample with one leader.");
    return { ...out, labels, values, winner: labels[values.indexOf(votes)], votes, total };
  }

  function pair(file, sample) {
    return [snapshot(file, true, sample), snapshot(file.previous || original(file), false, sample)];
  }
  function sample(alt = false) {
    const workbook = ExcelTasks.start(8, alt);
    // Follow the same one-vote transfer the student performs in Excel.
    workbook.cells.B2 = String(X.value(workbook, "B2") - 1);
    workbook.cells.B3 = String(X.value(workbook, "B3") + 1);
    return pair({ alternate: alt, workbook, modified: sampleTime, version: 2 }, true);
  }
  function list(alt = false) {
    // progressBook initialises the profile. Reading the picker must not create
    // a profile, overwrite a missing file, or touch any saved Excel attempt.
    const shelf = state?.pathways?.shelf?.[11];
    const file = Array.isArray(shelf) && shelf.find(f => f?.name === name);
    if (alt) return sample(!alternate(file));
    return file ? pair(file, false) : sample();
  }
  function same(a, b) {
    if (!a || !b || a.error || b.error || !a.id || !b.id) return false;
    return ["id", "name", "version", "modified", "sample", "title", "type", "winner", "votes", "total"]
      .every(k => a[k] === b[k]) && ["ranges", "labels", "values"].every(k =>
        Array.isArray(a[k]) && Array.isArray(b[k]) && a[k].length === b[k].length &&
        a[k].every((v, i) => v === b[k][i]));
  }
  return { list, sample, same, versioned };
})();
