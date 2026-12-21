// Alternate checks must work independently and restore the real PC after Show Me.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 1280, height: 720 },
      reducedMotion: "reduce",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.setDefaultTimeout(7500);
    p.setDefaultNavigationTimeout(30000);
    const click = (s) => p.locator(s).first().click();
    const url = process.env.URL || "http://localhost:3000/";
    // Speed up demonstration waits in the local sequence, keep the actual UI actions.
    if (url.includes("127.0.0.1") || url.includes("localhost")) {
      await p.route("**/demo.js*", async (route) => {
        const res = await route.fetch();
        await route.fulfill({
          response: res,
          body: (await res.text()).replace(
            "const speedFactor = 1;",
            "const speedFactor = 0.002;",
          ),
        });
      });
    }
    await p.goto(url);
    if (await p.evaluate(() => speedFactor < 0.01)) {
      await require("./prerequisites.cjs")(p, 1);
      const results = await p.evaluate(async () => {
        const failures = [];
        let tested = 0;
        for (const i of [1, 9, 22]) {
          const book = progressBook();
          for (const id of skillOrder.slice(0, skillOrder.indexOf(i)))
            book.passed[id] = true;
          for (let t = 0; t < trackOf(i); t++) book.awards[t] ??= Date.now();
          save();
          const steps = courseSteps(i, "test");
          const required = steps.length;
          if (i === 1)
            steps.push(...Object.keys(windowExtras).map(id => multiStep(id)));
          for (let n = 0; n < steps.length; n++) {
            const task = steps[n];
            if (!task.multi) continue;
            for (let v = 0; v <= 2; v++) {
              const run = { ...freshPC(i), i, mode: "test", step: n };
              if (v) {
                const original = structuredClone(run);
                original.alternate = v === 2;
                run.review = { pending: [original], total: 1 };
              }
              if (n >= required) startWindowPractice(task.multi, v);
              else {
                progressBook().runs[i + "test"] = run;
                if (i === 1) academy.launch(i, "test", false, !!v);
                else {
                  // Exercise the underlying window engine in isolation. Mission cards
                  // 9 and 21 now open the project workspace, covered separately.
                  const tasks = courseSteps(i, "test", run);
                  installCheck(run, tasks, !!v);
                  startPC({ i, k:i+"test", mode:"test", steps:tasks, run });
                }
              }
              // A learner can leave a caret in Notepad, then bring Edge or
              // Word forward with the taskbar before asking for help.
              if (task.multi === "four") {
                const front = pc.active;
                $("#notepad textarea").focus();
                raiseApp(front);
              }
              const snapshot = () =>
                JSON.stringify([
                  r.step,
                  pc.tabs,
                  pc.word?.text,
                  pc.active,
                  pc.layout,
                  pc.side,
                ]);
              const before = snapshot();
              if (current().ok())
                failures.push([task.multi, v, "already solved"]);
              await guide();
              if ($("#feedback").innerText.startsWith("Try this step"))
                failures.push([task.multi, v, "demo"]);
              if (snapshot() !== before)
                failures.push([task.multi, v, "isolation"]);
              tested++;
            }
          }
        }
        return { tested, failures };
      });
      assert.deepEqual(results.failures, []);
      assert.equal(results.tested, 93);
      console.log("93 demonstrations and isolated starting states passed");
      await p.evaluate(() => localStorage.removeItem("ctrlAcademyWeek"));
      await p.reload();
    }
    // Use help for one task near the end. Retake just that task with a different article.
    await require("./prerequisites.cjs")(p, 1);
    await p.evaluate(() => {
      const step = courseSteps(1, "test").findIndex(
        (t) => t.multi === "transfer",
      );
      progressBook().runs["1test"] = {
        ...freshPC(1),
        i: 1,
        mode: "test",
        step,
      };
      academy.choose(1);
    });
    const copy = async () => {
      await click(".webCopy");
      await click("#observation");
      await p.keyboard.press("Control+v");
    };
    const watch = async () => {
      await click("footer .primary");
      await p.waitForSelector("#playback");
      await p.waitForSelector("#playback", { state: "hidden", timeout: 30000 });
      assert.equal(await p.innerText("#observation"), "");
    };
    await watch();
    assert.equal(await p.evaluate(() => r.helpStep === r.step), true);
    await copy();
    await p.waitForFunction(() => current().multi === "saveNotes");
    await click("#saveDoc");
    await click("#office .sysControls .exit");
    await click("#browser .sysControls .exit");
    await p.waitForSelector(".checkIntro");
    assert.deepEqual(
      await p.evaluate(() => [
        r.variant,
        r.review.total,
        current().source,
        pathwayXP(state),
      ]),
      [1, 1, "forest", 125],
    );
    await click(".webCopy");
    await p.reload();
    await click(".acFeature .acPrimary");
    assert.equal(await p.evaluate(() => pc.text === web.pages.forest[2]), true);
    await click("footer button:first-of-type");
    await click("#observation");
    await p.keyboard.press("Control+v");
    await p.waitForFunction(() => r.variant === 2);
    assert.equal(await p.evaluate(() => current().source), "space");
    await p.fill("#observation", "That is the old answer.");
    assert.equal(await p.evaluate(() => passedSkill(1)), false);
    await click("#multiRetry");
    await copy();
    await p.waitForSelector(".acComplete");
    assert.deepEqual(
      await p.evaluate(() => [passedSkill(1), pathwayXP(state)]),
      [true, 225],
    );
    assert.deepEqual(errors, []);
    console.log(
      "Task-only retry, clipboard resume, alternate goals and XP passed",
    );
  } finally {
    await browser.close();
  }
})();
