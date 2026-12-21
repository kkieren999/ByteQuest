// Try common beginner mistakes and alternate solutions with disposable data.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  const p = await browser.newPage({
    viewport: { width: 1024, height: 640 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(6000);
  p.setDefaultNavigationTimeout(30000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const click = (s) => p.locator(s).first().click();
  const press = (k) => p.keyboard.press(k);
  const step = (n) => p.waitForFunction((n) => r.step === n, n);
  const action = (id) => click('[data-do="' + id + '"]');
  const field = (k, v) => p.fill("#ws-" + k, v);
  // Keep the original citation and network engine checks separate from
  // the new Proficiency missions that replaced these two launch routes.
  const launchWorkshop = async (i) => {
    await require("./prerequisites.cjs")(p, i);
    await p.evaluate((i) => {
      document.querySelector("dialog[open]")?.close();
      delete progressBook().passed[i];
      const mode = "test", k = i + mode;
      const run = { ...coursePC(i), i, mode };
      progressBook().runs[k] = run;
      startPC({ i, mode, k, steps: courseSteps(i, mode, run), run });
    }, i);
  };
  const wrong = async (n, pattern) => {
    assert.equal(await p.evaluate(() => r.step), n);
    assert.equal(await p.evaluate(() => current()?.ok()), false);
    assert.match(await p.innerText("#feedback"), pattern);
    assert.equal(await p.evaluate(() => r.helpStep), undefined);
  };
  try {
    await p.goto(process.env.URL || "http://localhost:3000/");
    await p.waitForSelector(".acFeature");
    await require("./prerequisites.cjs")(p, 17);
    await p.evaluate(() => academy.choose(17));
    await require("./challenges.cjs").core(p, 17);
    // Earlier saved work can still contain these legacy expressions.
    assert.deepEqual(
      await p.evaluate(() =>
        [
          "=SUM($B$2:$B$4)",
          "=B4+B3+B2",
          "=SUM(B2,B3,B4)",
          "=SUM(B2:B3)+99",
          "=SUM(B2:B4,B4)",
          "=SUM(B2:B3)+B4",
          "=SUM(B4)+SUM(B3,B2)",
          "=S U M(B2:B4)",
          "=B2+B 3+B4",
          "=32",
          "=SUM(A2:A4)",
        ].map((v) => isVoteFormula(v, ["B2", "B3", "B4"])),
      ),
      [true, true, true, false, false, true, true, false, false, false, false],
    );
    assert.deepEqual(
      await p.evaluate(() => [
        correctFinding(
          "Music got 12 votes, the most of any club.",
          "Music",
          12,
        ),
        correctFinding(
          "Music was winning, but Sport won with 16 votes.",
          "Sport",
          16,
          "Music",
        ),
        correctFinding(
          "Music was winning, but Sport won with 15 votes.",
          "Sport",
          16,
          "Music",
        ),
        correctFinding("Sport won with 16 votes.", "Sport", 16, "Music"),
      ]),
      [true, true, false, false],
    );
    await launchWorkshop(13);
    await field("query", "coral");
    await action("search");
    await action("institute");
    await field("cite", "Reef Institute (20250)");
    await action("cite");
    await wrong(2, /four-digit/);
    await field("cite", "Reef Institute (2025). Coral science, Volume 1.");
    await action("cite");
    await p.waitForFunction(() => passedSkill(13));
    await require("./prerequisites.cjs")(p, 20);
    await p.evaluate(() => {
      const book = progressBook();
      book.runs["20test"] = { ...freshPC(20), i: 20, step: 3, mode: "test" };
      academy.launch(20, "test");
    });
    await field("cite", "Reef Institute (2025)");
    await field("fact", "Corals are plants.");
    await action("cite");
    await wrong(3, /reference is correct.*corrected fact/i);
    assert.equal(
      await p.evaluate(() => nextAction(current()).target),
      "#ws-fact",
    );
    await field("fact", "Corals are animals.");
    await action("cite");
    await step(4);
    await p.evaluate(() => {
      progressBook().runs["7test"] = {
        ...freshPC(7),
        i: 7,
        step: 1,
        mode: "test",
      };
      academy.launch(7, "test");
    });
    await click('nav [data-id="bin"]');
    await p.dblclick('.files [data-id="5"]');
    await click("#taskHint");
    assert.match(await p.innerText("#cue"), /Restore here.*Downloads/);
    await click("#restoreProp");
    await launchWorkshop(16);
    await click("#tray");
    await click("#wifiList");
    await click("#chooseCampus");
    await click("#connectWifi");
    await step(2);
    await press("Control+r");
    await step(3);
    assert.deepEqual(errors, []);
    console.log(
      "Passed connected presentation and delivery, legacy expressions, references, direct reconnect and contextual hints.",
    );
  } catch (e) {
    console.error(
      errors,
      await p.evaluate(() => [
        activity?.i,
        r?.step,
        current()?.title,
        document.querySelector("#feedback")?.innerText,
      ]),
    );
    throw e;
  } finally {
    await browser.close();
  }
})();
