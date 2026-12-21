// Recreate the official record from a case number, independently of editable
// files. A saved slide is always checked against the actual Excel calculation.
window.ChallengeData = (() => {
  const X = ExcelEngine;
  const lines = [2, 3, 4, 5, 6];
  const activities = ["Dance", "Yoga", "Walk", "Music", "Art"];
  const houses = ["Coral", "Banksia", "Jarrah", "Wattle", "Indigo"];
  const totalOf = ([, a, b]) => a + b;
  const sum = values => values.reduce((a, b) => a + b, 0);
  const normal = s => String(s ?? "").trim().toLowerCase();
  const freeze = obj => {
    for (const value of Object.values(obj))
      if (value && typeof value === "object") freeze(value);
    return Object.freeze(obj);
  };

  function sheet(c, rows) {
    const scores = c.id === 19;
    const book = {
      sheetName: scores ? "Scores" : "Votes", cells: {}, formats: {},
      widths: { A: 114, B: 79, C: 79, D: 88, E: 92 },
      chart: scores ? { type: "column", title: "House points", labels: "A2:A6", values: "D2:D6" } : null,
      conditional: null, validation: null, filter: null,
    };
    const { cells, formats } = book;
    c.headers.forEach((s, i) => { cells["ABCD"[i] + "1"] = s; });
    rows.forEach(([label, b, d], i) => {
      const r = i + 2;
      cells["A" + r] = label;
      cells["B" + r] = String(b);
      cells["C" + r] = String(d);
      if (scores) cells["D" + r] = "=SUM(B" + r + ":C" + r + ")";
    });
    if (scores && c.variation === 5)
      Object.assign(cells, { E1: "Share", A7: "Total", D7: "=SUM(D2:D6)" });
    for (const k of X.refs("A1:E1")) if (cells[k]) formats[k] = { bold: true };
    return book;
  }

  function survey(v, seed) {
    const c = {
      id: 17, variation: v, seed, headers: ["Activity", "7A", "7B", "Votes"],
      bookName: "Wellbeing.xlsx", deckName: "Wellbeing.pptx",
    };
    const lead = (2 * seed + v) % 5;
    const values = [[6, 7], [6, v === 3 ? 7 : 6], [5, 4], [4, 4], [4, 3]];
    // Counts and position both change on an independent attempt.
    const shift = (seed + v) % 3;
    values[0][1] += shift;
    values[1][1] += shift;
    values[2][0] -= shift;
    c.rows = activities.map((name, i) => [name, ...values[(i - lead + 5) % 5]]);
    c.earlier = structuredClone(c.rows);
    // A late batch increases the class count. In other cases a vote was
    // attributed to the wrong activity and the class total is unchanged.
    const column = 1 + seed % 2;
    c.earlier[lead][column] -= v === 4 ? 2 : 1;
    if (v !== 4) c.earlier[(lead + 1) % 5][column]++;
    c.book = sheet(c, c.earlier);
    return c;
  }

  function scores(v, seed) {
    const c = {
      id: 19, variation: v, seed, headers: ["House", "Relay", "Jump", "Points"],
      bookName: "House scores.xlsx", deckName: "Results.pptx",
    };
    const lead = (2 * seed + v) % 5;
    const fault = v === 0 ? ["entry", "omit", "chart", "entry", "double", "entry"][seed % 6]
      : ["", "omit", "double", "entry", "chart", "entry", "entry"][v];
    const stays = v === 6 || (v === 0 && seed % 6 === 3);
    const values = [
      [18, 17 + seed % 3], [17, (stays ? 10 : 16) + seed % 3],
      v === 3 ? [27, 2] : [13, 14], [11, 12], [10, 9],
    ];
    if (seed % 2) values[0].reverse();
    c.rows = houses.map((name, i) => [name, ...values[(i - lead + 5) % 5]]);
    c.earlier = structuredClone(c.rows);
    c.earlier[lead][1 + seed % 2] = 13;
    c.cause = ["omit", "double"].includes(fault) ? "formula" : fault;
    c.book = sheet(c, fault === "entry" ? c.earlier : c.rows);
    if (fault === "omit") {
      const r = lead + 2;
      c.book.cells["D" + r] = "=SUM(B" + r + ":B" + r + ")";
    } else if (fault === "double") {
      const r = (lead + 1) % 5 + 2;
      c.book.cells["D" + r] += "+" + (seed % 2 ? "B" : "C") + r;
    }
    // A stale announcement can be the sole fault. In that case the supplied
    // workbook is already correct and editing a genuine score would be wrong.
    c.stale = snapshot(c, fault === "chart" ? sheet(c, c.earlier) : c.book, 0);
    c.oldWinner = c.stale.winner;
    c.oldTotal = c.stale.votes;
    return c;
  }

  function create(id, variation = 0, seed = 0) {
    if (![17, 19].includes(id) || !Number.isInteger(variation) || variation < 0 || variation > 6 ||
        !Number.isSafeInteger(seed) || seed < 0) throw new RangeError("Invalid challenge case");
    const c = id === 17 ? survey(variation, seed) : scores(variation, seed);
    c.total = Math.max(...c.rows.map(totalOf));
    c.winners = c.rows.filter(row => totalOf(row) === c.total).map(row => row[0]);
    c.subtotal = sum(c.rows.map(totalOf));
    return freeze(c);
  }

  function chartData(c, b) {
    const chart = b?.chart;
    if (!b?.cells || b.filter || typeof chart?.title !== "string" || !["column", "bar"].includes(chart.type) ||
        X.refs(chart.labels).join() !== X.refs("A2:A6").join() ||
        X.refs(chart.values).join() !== X.refs("D2:D6").join()) return null;
    const title = normal(chart.title);
    if (!(c.id === 17 ? /\b(votes?|well[ -]?being)\b/ : /\b(points?|scores?)\b/).test(title)) return null;
    const { labels, values } = X.chartData(b);
    if (labels.some(s => typeof s !== "string" || !s.trim() || s.startsWith("#")) ||
        new Set(labels.map(normal)).size !== 5 || values.some(x => !Number.isSafeInteger(x) || x < 0)) return null;
    return { labels, values };
  }

  function snapshot(c, book, version) {
    const data = chartData(c, book);
    if (!data) return null;
    const { labels, values } = data, chart = book.chart;
    const votes = Math.max(...values);
    const leaders = labels.filter((_, i) => values[i] === votes);
    return {
      id: [c.id, c.variation, c.seed, version].join("-"), name: c.bookName, version,
      modified: Date.UTC(2026, 3, 20, 2, 30) + version * 60000,
      sample: false, label: version ? "Current" : "Earlier",
      title: chart.title.trim(), type: chart.type, ranges: [chart.labels, chart.values],
      labels, values, winner: leaders.join(" and "), votes, total: sum(values),
    };
  }

  // Change one source value at a time on disposable copies. A numeric answer
  // or a formula that quietly counts a different event cannot pass by chance.
  function check(c, b) {
    const percentage = c.id === 19 && c.variation === 5;
    if (!b?.cells) return { inputs: false, formulas: false, chart: false, extra: !percentage };
    const labels = lines.map(r => normal(X.value(b, "A" + r)));
    const inputs = c.headers.every((s, i) => normal(X.value(b, "ABCD"[i] + "1")) === normal(s)) &&
      new Set(labels).size === 5 && lines.every((r, i) => {
        const row = c.rows.find(item => normal(item[0]) === labels[i]);
        return row && ["B", "C"].every((col, j) =>
          !X.isFormula(b, col + r) && X.value(b, col + r) === row[j + 1]);
      });
    let formulas = lines.every(r => X.isFormula(b, "D" + r));
    let extra = percentage && X.isFormula(b, "D7") && lines.every(r =>
      b.formats?.["E" + r]?.format === "percent" && X.isFormula(b, "E" + r) &&
      /\$D\$7\b/i.test(b.cells["E" + r]));
    if (formulas || extra) {
      for (const key of [null, ...X.refs("B2:C6")]) {
        const t = key ? { ...b, cells: { ...b.cells, [key]: String(Number(X.value(b, key)) + 7) } } : b;
        const sums = lines.map(r => X.value(t, "B" + r) + X.value(t, "C" + r));
        const total = sum(sums);
        formulas = formulas && lines.every((r, i) => Number.isInteger(sums[i]) && X.value(t, "D" + r) === sums[i]);
        extra = extra && X.value(t, "D7") === total && lines.every((r, i) => {
          const ratio = X.value(t, "E" + r);
          return typeof ratio === "number" && Math.abs(ratio - sums[i] / total) < 1e-8;
        });
        if (!formulas && !extra) break;
      }
    }
    return { inputs, formulas, chart: !!chartData(c, b), extra: !percentage || extra };
  }
  return { create, check, snapshot };
})();
