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
  const launch = async (i) => {
    await require("./prerequisites.cjs")(p, i);
    await p.evaluate((i) => {
      document.querySelector("dialog[open]")?.close();
      delete progressBook().passed[i];
      progressBook().runs[i + "test"] = freshPC(i);
      academy.launch(i, "test", true);
    }, i);
  };
  const wrong = async (n, pattern) => {
    assert.equal(await p.evaluate(() => r.step), n);
    assert.equal(await p.evaluate(() => current()?.ok()), false);
    assert.match(await p.innerText("#feedback"), pattern);
    assert.equal(await p.evaluate(() => r.helpStep), undefined);
  };
  const attach = async (button, filename) => {
    await click(button);
    await click("#pick-docs");
    await p
      .locator("#pickItems")
      .getByText(filename, { exact: true })
      .dblclick();
  };
  try {
    await p.goto(process.env.URL || "http://localhost:3000/");
    await p.getByRole("button", { name: "Start learning" }).click();
    await click(".acModule:first-child");
    await p.waitForFunction(() => activity?.i === 0 && current()?.wifi);
    await launch(17);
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
        ].map((v) => isVoteFormula(v, current().cells)),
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
    await field("B2", "13");
    await field("B3", "8");
    await field("B4", "11");
    await action("save");
    await step(1);
    assert.deepEqual(
      await p.evaluate(
        () =>
          r.files.find((f) => f.name === current().book && f.p === "docs")
            ?.content?.values,
      ),
      ["13", "8", "11"],
    );
    await p.fill("#cellContent", "=SUM(B2:B3)");
    await press("Enter");
    await wrong(1, /formula/);
    await p.fill("#cellContent", "=SUM($B$2:$B$4)");
    await press("Enter");
    await step(2);
    assert.equal(await p.inputValue("#ws-B5"), "32");
    await click("#ws-B5");
    assert.equal(await p.inputValue("#ws-B5"), "32");
    assert.equal(await p.inputValue("#cellContent"), "=SUM($B$2:$B$4)");
    await press("F2");
    assert.equal(await p.inputValue("#ws-B5"), "=SUM($B$2:$B$4)");
    await click('[data-tab="Formulas"]');
    assert.equal(
      await p.evaluate(() => nextAction(current()).target),
      "#insertTab",
    );
    await click("#insertTab");
    await action("chart");
    await wrong(2, /names and votes/);
    await click('[data-cell="A2"]');
    await p.locator("#ws-B4").click({ modifiers: ["Shift"] });
    await click("#insertTab");
    await action("chart");
    await field("B2", "14");
    await action("keep");
    await wrong(2, /B2/);
    await field("B2", "13");
    await action("keep");
    await step(3);
    await field("title", "Club survey");
    await press("Control+s");
    assert.equal(
      await p.evaluate(
        () =>
          r.files.find((f) => f.p === "docs" && f.name === current().deck)
            ?.content.title,
      ),
      "Club survey",
    );
    await press("Control+m");
    await step(4);
    await attach("#insertFromFile", "Challenge Clubs.xlsx");
    await field("finding", "Art came last with 13 votes. Sport won.");
    await action("play");
    await wrong(4, /longest bar/);
    await p.selectOption("#winner", "Art");
    await p.fill("#voteCount", "13");
    assert.equal(await p.inputValue("#ws-finding"), "Art won with 13 votes.");
    await p.reload();
    await click(".acFeature .acPrimary");
    await step(4);
    assert.equal(await p.inputValue("#voteCount"), "13");
    await action("play");
    await step(5);
    assert.match(await p.innerText(".presentation"), /Club survey/);
    await press("Escape");
    await press("Control+s");
    await wrong(5, /title slide/);
    await action("play");
    await press("ArrowLeft");
    assert.match(await p.innerText(".presentation"), /Club survey/);
    await press("ArrowRight");
    await press("Escape");
    await field("finding", "Art won with thirteen votes.");
    await press("Control+s");
    await step(6);
    await field("to", "year7@school.example");
    await field("subject", "Club results");
    await field("body", "Hello a a a a a");
    await attach("#mailAttach", "Challenge Clubs.pptx");
    await action("send");
    await wrong(6, /six/);
    await field("body", "Hello purple banana presentation please review.");
    await action("send");
    await wrong(6, /review your presentation/);
    await click("#mailBuild");
    await p.selectOption("#mailHello", { index: 1 });
    await p.selectOption("#mailItem", "presentation");
    await p.selectOption("#mailAsk", { index: 1 });
    await click("#mailUse");
    assert.equal(await p.evaluate(() => current().valid(r.work)), true);
    await field(
      "body",
      "Good evening, please review the attached presentation for our class.",
    );
    await attach("#mailAttach", "Challenge Clubs.xlsx");
    await action("send");
    await wrong(6, /Clubs.xlsx.*Clubs.pptx/);
    await attach("#mailAttach", "Challenge Clubs.pptx");
    await p.reload();
    await click(".acFeature .acPrimary");
    await step(6);
    assert.match(await p.innerText("#removeAttach"), /Clubs.pptx/);
    await field(
      "body",
      "Hi team, could you tell me what you think of our presentation?",
    );
    await press("Control+Enter");
    await p.waitForFunction(() => passedSkill(17));
    await launch(13);
    await field("query", "coral");
    await action("search");
    await action("institute");
    await field("cite", "Reef Institute (20250)");
    await action("cite");
    await wrong(2, /four-digit/);
    await field("cite", "Reef Institute (2025). Coral science, Volume 1.");
    await action("cite");
    await p.waitForFunction(() => passedSkill(13));
    await launch(10);
    await fieldReport();
    async function fieldReport() {
      await p.fill("#observation", "Reef survey");
      await click("#saveDoc");
      await wrong(0, /original second line/);
      await p.fill("#observation", "Reef survey\nMeet at the lab at 8 am.");
      await click("#saveDoc");
      await wrong(0, /original second line/);
      await p.fill("#observation", "Reef survey\nMeet at the lab at 9 am.");
      await step(1);
      await press("Control+a");
      await press("Control+b");
      await press("Control+s");
      await wrong(1, /title is already bold.*second line/i);
      await press("Control+End");
      await press("Shift+Home");
      await press("Control+b");
      await step(2);
      assert.equal(
        await p.evaluate(
          () => $(".wordRibbon").scrollWidth <= $(".wordRibbon").clientWidth,
        ),
        true,
      );
      await click(".wordOverflow");
      assert.ok(await p.isVisible('#menu [title="Find"]'));
      await press("Escape");
    }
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
    await launch(16);
    await click("#tray");
    await click("#wifiList");
    await click("#chooseCampus");
    await click("#connectWifi");
    await step(2);
    await press("Control+r");
    await step(3);
    await launch(4);
    assert.match(await p.evaluate(() => nextAction(current()).text), /Copy/);
    await click('.files [data-id="2"]');
    await press("Control+c");
    await click('nav [data-id="cloud"]');
    await press("Control+v");
    await step(1);
    assert.match(await p.evaluate(() => nextAction(current()).text), /once/);
    assert.deepEqual(errors, []);
    console.log(
      "Passed alternate formulas, incorrect findings, email content and files, references, direct reconnect and contextual hints.",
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
