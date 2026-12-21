// The classroom workbook is plain JSON. Never execute a formula as JavaScript.
// Each calculation owns its cache so an edit or a reopened file cannot use stale values.
(() => {
  "use strict";
  const errors = {
    "#REF!": "Check the cell addresses. A copied formula may have moved outside the sheet.",
    "#DIV/0!": "Check the divisor. Use a non-zero number, or give AVERAGE some numbers.",
    "#VALUE!": "Check for text in a calculation. Use a single cell or put a range inside a function.",
    "#NAME?": "Check the function name and put text such as “Yes” in double quotes.",
    "#NUM!": "The number is too large for this workbook. Check the values in your calculation.",
    "#N/A": "A mode needs at least one repeated number.",
    "#CIRC!": "The formula refers back to its own cell. Check the last cell in each range.",
    "#ERROR!": "Check your formula for missing values, operators, quotation marks or brackets.",
    "#LIMIT!": "Try a shorter formula, a smaller range or fewer linked cells.",
  };
  const explain = error => Object.hasOwn(errors, error) ? errors[error] : "";
  function fail(code = "#ERROR!") { throw new Error(code); }
  const numeric = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
  const letter = col => String.fromCharCode(64 + col);
  function address(text) {
    const m = /^\$?([A-Z])\$?([1-9]\d{0,2})$/.exec(String(text).trim().toUpperCase());
    return m && Number(m[2]) <= 200 ? { col: m[1].charCodeAt(0) - 64, row: Number(m[2]) } : null;
  }
  function rectangle(range) {
    const parts = String(range).split(":");
    const a = address(parts[0]), b = parts.length === 1 ? a : address(parts[1]);
    if (!a || !b || parts.length > 2) return null;
    const left = Math.min(a.col, b.col), right = Math.max(a.col, b.col);
    const top = Math.min(a.row, b.row), bottom = Math.max(a.row, b.row);
    return (bottom - top + 1) * (right - left + 1) <= 1024 ? { left, right, top, bottom } : null;
  }
  function refs(range) {
    const area = rectangle(range), keys = [];
    if (area)
      for (let row = area.top; row <= area.bottom; row++)
        for (let col = area.left; col <= area.right; col++) keys.push(letter(col) + row);
    return keys;
  }
  function isFormula(book, ref) {
    const cell = address(ref);
    return !!cell && String(book.cells[letter(cell.col) + cell.row] ?? "").trimStart().startsWith("=");
  }
  function shift(formula, deltaRows, deltaCols = 0) {
    if (!String(formula).trimStart().startsWith("=")) return formula;
    // Eat complete quoted strings so that text such as "Meet at B4" never moves.
    return formula.replace(/"(?:[^"]|"")*"|(?<![\w.$])(\$?)([A-Z])(\$?)([1-9]\d*)\b/gi,
      (token, colLock, name, rowLock, index) => {
        if (!name) return token;
        const col = name.toUpperCase().charCodeAt(0) - 64 + (colLock ? 0 : deltaCols);
        const row = Number(index) + (rowLock ? 0 : deltaRows);
        return col < 1 || col > 26 || row < 1 || row > 200
          ? "#REF!" : colLock + letter(col) + rowLock + row;
      });
  }

  function scalar(v) {
    if (Array.isArray(v)) fail("#VALUE!");
    return v ?? 0;
  }
  function number(v) {
    v = scalar(v);
    if (typeof v === "string" && !numeric.test(v.trim())) fail("#VALUE!");
    if (!Number.isFinite(Number(v))) fail("#NUM!");
    return Number(v);
  }
  function binary(op, a, b) {
    if (["=", "<>", ">", "<", ">=", "<="].includes(op)) {
      a = scalar(a);
      b = scalar(b);
      if (typeof a === "string") a = a.toUpperCase();
      if (typeof b === "string") b = b.toUpperCase();
      return { "=": a === b, "<>": a !== b, ">": a > b, "<": a < b, ">=": a >= b, "<=": a <= b }[op];
    }
    a = number(a);
    b = number(b);
    if (op === "/" && !b) fail("#DIV/0!");
    return number(op === "+" ? a + b : op === "-" ? a - b : op === "*" ? a * b : a / b);
  }
  function calculate(name, args) {
    if (name === "IF") {
      if (args.length !== 3) fail();
      // Only the chosen branch is evaluated, including any cells it references.
      return scalar(args[scalar(args[0]()) ? 1 : 2]());
    }
    if (!["SUM", "AVERAGE", "MIN", "MAX", "MEDIAN", "MODE", "MODE.SNGL", "COUNT"].includes(name))
      fail("#NAME?");
    if (!args.length) fail();
    const ns = args.flatMap(arg => arg()).filter(v => typeof v === "number");
    if (name === "COUNT") return ns.length;
    if (name === "SUM" || name === "AVERAGE") {
      if (name === "AVERAGE" && !ns.length) fail("#DIV/0!");
      return number(ns.reduce((a, b) => a + b, 0) / (name === "AVERAGE" ? ns.length : 1));
    }
    if (name.startsWith("MODE")) {
      const counts = new Map();
      for (const v of ns) counts.set(v, (counts.get(v) || 0) + 1);
      let mode, count = 1;
      for (const [v, n] of counts) if (n > count) { mode = v; count = n; }
      if (mode === undefined) fail("#N/A");
      return mode;
    }
    if (!ns.length) return 0;
    if (name === "MAX") return Math.max(...ns);
    if (name === "MIN") return Math.min(...ns);
    ns.sort((a, b) => a - b);
    const mid = Math.floor(ns.length / 2);
    return ns.length % 2 ? ns[mid] : number((ns[mid - 1] + ns[mid]) / 2);
  }

  // Parse the lesson's small grammar into delayed operations. Everything from
  // the first '=' to the last token must be accounted for, even in an IF.
  function formula(text, read) {
    if (text.length > 512) fail("#LIMIT!");
    const tokens = text.slice(1).match(/"(?:[^"]|"")*"|#REF!|\$?[a-z]\$?\d+\b|[a-z][\w.]*|(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|<>|<=|>=|\S/gi) || [];
    let i = 0;
    const take = t => tokens[i] === t && !!tokens[i++];
    const need = t => { if (!take(t)) fail(); };
    function primary() {
      if (take("(")) {
        const inner = expression();
        need(")");
        return inner;
      }
      if (take("-")) {
        const child = primary();
        return () => -number(child());
      }
      if (take("+")) {
        const child = primary();
        return () => number(child());
      }
      const token = tokens[i++];
      if (!token) fail();
      if (numeric.test(token)) return () => number(token);
      if (token.length >= 2 && token.startsWith('"')) return () => token.slice(1, -1).replaceAll('""', '"');
      if (token === "#REF!") return () => fail("#REF!");
      if (/^\$?[a-z]\$?\d+$/i.test(token)) {
        if (!address(token)) fail("#REF!");
        if (!take(":")) return () => read(token);
        const end = tokens[i++];
        if (!address(end)) fail("#REF!");
        const cells = refs(token + ":" + end);
        if (!cells.length) fail("#LIMIT!");
        return () => cells.map(read);
      }
      if (!/^[a-z]/i.test(token)) fail();
      if (/^(true|false)$/i.test(token)) return () => token.toUpperCase() === "TRUE";
      if (!take("(")) fail("#NAME?");
      const args = [];
      do { args.push(expression()); } while (take(",") || take(";"));
      need(")");
      return () => calculate(token.toUpperCase(), args);
    }
    const precedence = { "=": 1, "<>": 1, "<": 1, "<=": 1, ">": 1, ">=": 1, "+": 2, "-": 2, "*": 3, "/": 3 };
    function expression(min = 1) {
      let left = primary();
      if (take("%")) {
        const base = left;
        left = () => number(base()) / 100;
      }
      while (precedence[tokens[i]] >= min) {
        const op = tokens[i++], a = left, b = expression(precedence[op] + 1);
        left = () => binary(op, a(), b());
      }
      return left;
    }
    const evaluate = expression();
    if (i !== tokens.length) fail();
    return scalar(evaluate());
  }
  function value(book, ref) {
    const cache = new Map(), active = new Set();
    let visits = 0;
    function read(name) {
      if (++visits > 8192 || active.size > 64) fail("#LIMIT!");
      const at = address(name);
      if (!at) fail("#REF!");
      const key = letter(at.col) + at.row;
      if (cache.has(key)) return cache.get(key);
      if (active.has(key)) fail("#CIRC!");
      active.add(key);
      const raw = String(book.cells[key] ?? "").trim();
      const result = !raw ? null : raw.startsWith("=") ? formula(raw, read)
        : numeric.test(raw) ? number(raw)
        : raw.endsWith("%") && numeric.test(raw.slice(0, -1)) ? number(raw.slice(0, -1)) / 100
        : raw;
      active.delete(key);
      cache.set(key, result);
      return result;
    }
    try { return read(ref) ?? ""; }
    catch (err) { return explain(err.message) ? err.message : "#ERROR!"; }
  }

  function accepts(book, ref, raw) {
    const rule = book.validation, cell = address(ref);
    if (!cell) return false;
    const text = String(raw ?? "").trim().toLowerCase();
    if (!rule || !text || !refs(rule.range).includes(letter(cell.col) + cell.row)) return true;
    return rule.options.some(option => String(option).trim().toLowerCase() === text);
  }
  function fill(book, range) {
    const area = rectangle(range);
    if (!area || (area.left !== area.right && area.top !== area.bottom)) return false;
    const keys = refs(range), [first, second] = keys;
    if (!second || !String(book.cells[first] ?? "").trim()) return false;
    const a = value(book, first), b = value(book, second);
    const sequence = !isFormula(book, first) && !isFormula(book, second)
      && typeof a === "number" && typeof b === "number";
    const changes = {};
    for (let i = sequence ? 2 : 1; i < keys.length; i++) {
      const next = sequence ? String(Number((a + (b - a) * i).toPrecision(15)))
        : shift(book.cells[first], area.left === area.right ? i : 0, area.top === area.bottom ? i : 0);
      if ((sequence && !numeric.test(next)) || !accepts(book, keys[i], next)) return false;
      changes[keys[i]] = next;
    }
    Object.assign(book.cells, changes);
    for (const key of Object.keys(changes))
      if (book.formats?.[first]) book.formats[key] = { ...book.formats[first] };
    return true;
  }
  function sort(book, range, column, descending = true) {
    const area = rectangle(range), col = String(column).toUpperCase();
    if (!area || area.bottom === area.top || !/^[A-Z]$/.test(col)
      || col < letter(area.left) || col > letter(area.right)) return false;
    const rows = [];
    for (let row = area.top + 1; row <= area.bottom; row++) rows.push({ row, key: value(book, col + row) });
    rows.sort(({ key: a }, { key: b }) => {
      if (a === "" || b === "") return Number(a === "") - Number(b === "");
      const cmp = typeof a === "number" && typeof b === "number"
        ? a - b : String(a).localeCompare(String(b), "en-AU", { numeric: true, sensitivity: "base" });
      return descending ? -cmp : cmp;
    });
    // Snapshot before moving any rows. Each formula moves the same distance as its club.
    const cells = { ...book.cells }, formats = { ...book.formats };
    rows.forEach(({ row }, index) => {
      const next = area.top + 1 + index;
      for (let c = area.left; c <= area.right; c++) {
        const src = letter(c) + row, dest = letter(c) + next;
        if (cells[src] != null) book.cells[dest] = shift(cells[src], next - row);
        else delete book.cells[dest];
        if (formats[src]) book.formats[dest] = formats[src];
        else if (book.formats) delete book.formats[dest];
      }
    });
    return true;
  }
  function hidden(book, row) {
    const f = book.filter, area = f && rectangle(f.range);
    if (!area || row <= area.top || row > area.bottom) return false;
    const num = value(book, f.column + row);
    return typeof num !== "number" || num < f.min;
  }
  function chartData(book) {
    const labels = [], values = [];
    if (book.chart) {
      const names = refs(book.chart.labels), counts = refs(book.chart.values);
      if (names.length === counts.length) names.forEach((key, i) => {
        if (hidden(book, address(key).row)) return;
        labels.push(value(book, key));
        values.push(value(book, counts[i]));
      });
    }
    return { labels, values };
  }
  const engine = { refs, value, shift, chartData, fill, sort, hidden, accepts, isFormula, explain };
  if (typeof window !== "undefined") window.ExcelEngine = engine;
  if (typeof module !== "undefined" && module.exports) module.exports = engine;
})();
