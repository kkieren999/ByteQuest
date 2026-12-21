// Store skill evidence in the existing local profile. Mission IDs are stable even
// when the pathway is reordered. No task text or student input is stored here.
window.skillProgress = (() => {
  const coreCount = 9, optionalCount = 6;
  const studios = { 10: "wordStudio", 11: "excelStudio", 12: "pptStudio" };
  const object = value => !!value && typeof value === "object" && !Array.isArray(value);
  const count = value => Number.isSafeInteger(value) && value > 0 ? value : 0;
  const done = (studio, index) => index < coreCount
    ? index < studio.completed : studio.extensions[index - coreCount] === true;
  const available = (studio, index) => Number.isInteger(index) && index >= 0 &&
    index < coreCount + optionalCount && (index >= coreCount || index <= studio.completed);

  // Keep Word's original storage shape. A null retry count marks older
  // completions for which task-level help history was never recorded.
  function initialise(studio) {
    if (!Number.isInteger(studio.completed) || studio.completed < 0 || studio.completed > coreCount)
      studio.completed = 0;
    for (const key of ["extensions", "alternate", "assisted"]) {
      const length = key === "extensions" ? optionalCount : coreCount + optionalCount;
      studio[key] = Array.from({ length }, (_, i) => studio[key]?.[i] === true);
    }
    studio.retries = Array.from({ length: coreCount + optionalCount }, (_, i) => {
      const n = studio.retries?.[i];
      if (n == null && done(studio, i)) return null;
      return count(n) || Number(studio.alternate[i]);
    });
    studio.usedCoreHelp = studio.usedCoreHelp === true || studio.assisted.slice(0, coreCount).some(Boolean)
      || studio.retries.slice(0, coreCount).some(Boolean);
    return studio;
  }

  function migrate(book) {
    for (const key of Object.values(studios)) {
      const studio = book[key];
      if (object(studio)) initialise(studio);
      else delete book[key];
    }
    if (!object(book.skillChecks)) delete book.skillChecks;
  }
  function open(id) {
    if (!Object.hasOwn(studios, id)) throw new RangeError("Unknown skill studio");
    const book = progressBook(), key = studios[id];
    if (!object(book[key])) book[key] = {};
    return initialise(book[key]);
  }
  function help(studio, index) {
    if (!available(studio, index) || done(studio, index)) return;
    studio.assisted[index] = true;
    if (index < coreCount) studio.usedCoreHelp = true;
  }
  // Call only after the task's own validator succeeds. Return true to request
  // another example. The caller saves the result and task state together.
  function pass(studio, index) {
    if (!available(studio, index) || done(studio, index)) return false;
    if (studio.assisted[index]) {
      studio.assisted[index] = false;
      studio.alternate[index] = !studio.alternate[index];
      studio.retries[index]++;
      return true;
    }
    studio.alternate[index] = false;
    if (index < coreCount) studio.completed++;
    else studio.extensions[index - coreCount] = true;
    return false;
  }

  // Desktop and Drive missions own their checkpoint queues. Mirror outcomes,
  // never their working copies, so the report survives removal of a finished run.
  function record(id, index, event) {
    const book = progressBook();
    if (book.passed[id] && !([1, 9].includes(id) && !book.workspacePassed?.[id])) return;
    const checks = book.skillChecks ??= {};
    if (!object(checks[id])) checks[id] = {};
    const rows = checks[id];
    if (!object(rows[index])) rows[index] = {};
    const row = rows[index];
    if (row.passed) return;
    if (event === "help") row.helped = true;
    if (event === "retry") {
      row.helped = true;
      row.retries = count(row.retries) + 1;
    }
    if (event === "checked" || event === "pass") {
      if (event === "checked") row.retries = count(row.retries) || 1;
      row.passed = true;
    }
  }

  const driveTitles = {
    4: ["Create a year folder", "Set up subjects", "Organise terms", "Rename and move",
      "Keep a cloud copy", "Find a saved file", "Check sync status"],
    5: ["File downloads by subject and term"],
  };
  // Read-only. Opening a report must not create a workbook, mark an attempt
  // or infer detailed independent results from a legacy mission-level pass.
  function rows(book, id) {
    if ([9,18,22].includes(id) && window.projectStudio) return projectStudio.evidence(book,id);
    if ([17,19].includes(id)) return window.ChallengeModel?.evidence(book.challenges?.[id],id) || [];
    const key = studios[id], studio = book[key];
    if (key) {
      if (!studio) return [];
      return window[key].titles.map((name, i) => ({
        name, optional: i >= coreCount, passed: done(studio, i),
        helped: !!studio.assisted?.[i], retries: count(studio.retries?.[i]),
        earlier: done(studio, i) && studio.retries?.[i] == null,
      }));
    }
    const checks = book.skillChecks?.[id];
    if (!object(checks)) return [];
    const titles = driveTitles[id] || courseSteps(id, "test").map(s => s.title);
    return titles.map((name, i) => {
      const row = checks[i];
      const label = id === 18 && i < 6 ? name + " · " + subjects[i % 3] : name;
      return { name: label, passed: row?.passed === true, helped: row?.helped === true,
        retries: count(row?.retries) };
    });
  }

  return { open, done, help, pass, record, rows, migrate, studios };
})();
