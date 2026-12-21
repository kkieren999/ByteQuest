// Try old answers against new examples through the same controls students use.
const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  const p = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(5500);
  p.setDefaultNavigationTimeout(30000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const click = (s) => p.locator(s).first().click();
  const row = (id) => `.files [data-id="${id}"]`;
  const check = async (i, step) => {
    await p.waitForFunction(
      ([i, n]) => activity?.i === i && r.step === n && r.variant === 1,
      [i, step],
    );
    assert.equal(await p.evaluate(() => current().ok()), false);
  };
  try {
    await p.goto(process.env.URL || "http://localhost:3000/");
    // Unlock the next pathway in this disposable profile to isolate Excel.
    await require("./prerequisites.cjs")(p, 11);
    await p.evaluate(() => academy.choose(11));
    await require("./excel-studio.cjs").core(p, true);
    assert.ok(await p.evaluate(() => passedSkill(11)));
    // The repeat example targets Desktop, where the student has already
    // copied Book Review.docx. Test both the preview and the real move.
    await p.evaluate(() => {
      dialog.close();
      const run = { ...freshPC(9), i: 9, step: 1, mode: "test" };
      run.files.push({
        id: 5000,
        p: "desktop",
        name: sample[2],
        inherited: true,
      });
      run.review = {
        pending: [{ ...structuredClone(run), alternate: true }],
        total: 1,
      };
      progressBook().runs["9test"] = run;
      state.demoSpeed = 0.65;
      academy.launch(9, "test", false, true);
    });
    await p.waitForSelector(".checkIntro");
    assert.match(await p.innerText("#lesson"), /Practice Book Review/);
    await p.reload();
    await click(".acFeature .acPrimary");
    assert.match(await p.innerText("#lesson"), /Practice Book Review/);
    await p.evaluate(async () => {
      state.demoSpeed = 0.65;
      await guide();
    });
    assert.match(await p.innerText("#feedback"), /Your turn/);
    assert.equal(await p.evaluate(() => file(5000).name), "Book Review.docx");
    await p.dragAndDrop(row(2), 'nav [data-id="desktop"]');
    await check(9, 1);
    assert.equal(await p.isVisible("#pcLayer"), false);
    assert.deepEqual(errors, []);
    console.log(
      "Fresh move and formula targets, old answers and reload passed.",
    );
  } finally {
    await browser.close();
  }
})();
