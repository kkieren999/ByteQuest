// Start isolated lesson tests with the same prerequisites as a returning student.
module.exports = (page, target) =>
  page.evaluate((target) => {
    const book = progressBook();
    for (const id of skillOrder) {
      if (id === target) break;
      book.passed[id] = true;
    }
    for (let t = 0; t < trackOf(target); t++) book.awards[t] ??= Date.now();
    return pathwayXP(state);
  }, target);
