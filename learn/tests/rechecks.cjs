// A real hand-in with help on two non-consecutive tasks, then a targeted retry.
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
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(5500);
  p.setDefaultNavigationTimeout(30000);
  try {
    const click = (s) => p.locator(s).first().click();
    const hint = () => click("footer button:first-of-type");
    const exportPDF = async (name) => {
      for (const s of ["#wordFile", "#exportPDF", "#createPDF"]) await click(s);
      if (name) {
        assert.ok((await p.innerText("#lesson")).includes(name + ".pdf"));
        await p.fill("#saveName", "Reef Report.pdf");
        await click("#confirmSave");
        assert.match(await p.innerText(".pickError"), new RegExp(name));
        await p.fill("#saveName", name + ".pdf");
      }
      await click("#confirmSave");
    };
    const pending = async (...steps) => {
      await p.waitForFunction(
        (n) => r.review?.total === 2 && r.step === n,
        steps[0],
      );
      assert.deepEqual(
        await p.evaluate(() => r.review.pending.map((t) => t.step)),
        steps,
      );
      assert.equal(await p.evaluate(() => passedSkill(6)), false);
      assert.equal(await p.evaluate(() => current().ok()), false);
      assert.match(await p.innerText("#lesson"), /Quick check/);
    };
    await p.goto(process.env.URL || "http://localhost:3000/");
    const initialXP = await require("./prerequisites.cjs")(p, 6);
    await click(".acNav button:has-text('Missions')");
    await click(".acModule:nth-child(7)");
    await click('#tasks [title="Microsoft Edge"]');
    await click("#getTemplate");
    await click('[data-show="90"]');
    await p.dblclick('.files [data-id="90"]');
    for (const s of ["#wordFile", "#saveAs", "#browseSave"]) await click(s);
    await p.fill("#saveName", "Reef Report");
    await click("#pick-cloud");
    await click("#confirmSave");
    await p.fill("#observation", "Turtle was not seen.");
    await click("#saveDoc");
    assert.equal(await p.evaluate(() => r.step), 3);
    await p.fill("#observation", "Turtle");
    await click("#saveDoc");
    await hint();
    await exportPDF();
    for (const s of [
      '#tasks [title="Microsoft Edge"]',
      "#attach",
      "#pick-cloud",
      '[data-upload="92"]',
      "#confirmOpen",
    ])
      await click(s);
    await hint();
    await click("#handIn");
    await click("#confirmReceipt");
    await pending(4, 6);
    assert.equal(await p.innerText("#observation"), "Turtle");
    assert.equal(await p.evaluate(() => !!file(92)), false);

    // Help on the first check moves it behind the other task.
    await hint();
    await exportPDF("Ocean Report");
    await pending(6, 4);
    assert.equal(await p.evaluate(() => name(92)), "Ocean Report.pdf");
    await click(".sheet .attached + button:not(#handIn)");
    await pending(6, 4);
    assert.equal(await p.evaluate(() => r.attachment), 92);
    await click("#handIn");
    await pending(4);
    await p.reload();
    await click(".acFeature .acPrimary");
    await pending(4);
    assert.equal(await p.innerText("#observation"), "Turtle");
    await exportPDF("Lagoon Survey");
    await p.waitForSelector(".acComplete");
    assert.ok(await p.evaluate(() => passedSkill(6)));
    assert.equal((await p.evaluate(() => pathwayXP(state))) - initialXP, 125);
    assert.deepEqual(errors, []);
    console.log(
      "Only export and submit repeated. Draft, attachment, retry order, resume and XP passed.",
    );
  } finally {
    await browser.close();
  }
})();
