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
  const action = (id) => click(`[data-do="${id}"]`);
  const hint = () => click("footer button:first-of-type");
  const key = (k) => p.keyboard.press(k);
  const row = (id) => `.files [data-id="${id}"]`;
  const open = (id) => p.dblclick(row(id));
  const go = (id) => click(`nav [data-id="${id}"]`);
  const folder = async (name) => {
    await click('[title="New"]');
    await click('#menu [title="Folder"]');
    await p.keyboard.type(name);
    await key("Enter");
  };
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
    for (const [n, v] of [5, 12, 7].entries())
      await p.fill("#ws-B" + (n + 2), String(v));
    await action("save");
    await hint();
    await action("sum");
    await action("apply");
    await click("#selectRange");
    await action("chart");
    await action("keep");
    await check(11, 1);
    assert.match(await p.innerText("#lesson"), /B6/);
    await p.fill("#ws-B6", "=SUM(B2:B4)");
    await action("apply");
    await check(11, 1);
    await p.fill("#ws-B6", "=SUM(B3:B5)");
    await action("apply");
    await p.waitForSelector(".acComplete");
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
