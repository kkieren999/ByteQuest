// Exercise each new practice activity in its parent mission using a disposable
// browser profile. Use URL to point at learn/ or STANDALONE=1 for the offline build.
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await browser.newPage({
      viewport: { width: 1024, height: 640 }, reducedMotion: "reduce",
    });
    const errors = [];
    p.on("pageerror", error => errors.push(error.message));
    p.setDefaultTimeout(6500);
    p.setDefaultNavigationTimeout(45000);
    const url = process.env.STANDALONE
      ? "http://localhost/Ctrl-Academy.html"
      : process.env.URL || "http://localhost:3000/";
    if (process.env.STANDALONE) {
      await p.route(url, route => route.fulfill({
        path: path.resolve(__dirname, "../Ctrl-Academy.html"),
        contentType: "text/html; charset=utf-8",
      }));
      await p.context().setOffline(true);
    }
    await p.goto(url);
    await p.waitForSelector(".acFeature");
    assert.doesNotMatch(await p.innerText("#hub"), /Skill Scan/i);
    const modal = p.locator("dialog.bqBridge[open]");
    const task = async id => {
      await modal.waitFor();
      assert.equal(await modal.getAttribute("data-task"), id);
      assert.equal(await modal.locator(".bridgeNext").isVisible(), false);
      assert.equal(await p.evaluate(() => !activity), true);
    };
    const press = name => modal.getByRole("button", { name, exact: true }).click();
    const submitChoices = async (values, label) => {
      const controls = modal.locator("select");
      assert.equal(await controls.count(), values.length);
      for (const [i, value] of values.entries()) await controls.nth(i).selectOption(value);
      await press(label);
    };
    const next = () => modal.locator(".bridgeNext").click();
    const record = id => p.evaluate(id => progressBook().bridge[id], id);
    const open = async id => {
      // Only grant earlier simulator credit. Never pre-grant a practice task.
      await p.evaluate(id => {
        const b = progressBook();
        for (const earlier of skillOrder.slice(0, skillOrder.indexOf(id))) b.passed[earlier] = true;
        for (let t = 0; t < trackOf(id); t++) b.awards[t] ??= Date.now();
        save();
        academy.home("skills", trackOf(id));
      }, id);
      await p.locator(`[data-skill="${id}"].acCurrent`).click();
    };
    const resume = async id => {
      await next();
      await p.waitForFunction(id => activity?.i === id, id);
      assert.equal(await modal.count(), 0);
      assert.equal(await p.evaluate(id => !!passedSkill(id), id), false);
      await p.click("#backHome");
      await p.waitForSelector(".acFeature");
    };

    await p.click(".acMenu");
    await p.click("dialog button:has-text('Skill practice')");
    assert.equal(await modal.locator(".choice:disabled").count(), 10);
    await p.keyboard.press("Escape");
    await modal.waitFor({ state: "hidden" });

    await open(2);
    await task("edit-shortcuts");
    for (let i = 0; i < 4; i++) await press("Ctrl + S · Save");
    assert.match(await modal.innerText(), /teacher/i);
    await modal.locator(".bridgeHint").click();
    await p.reload();
    await p.click(".acFeature .acPrimary");
    await task("edit-shortcuts");
    assert.ok((await record("edit-shortcuts")).needsCheck);
    const edit = async target => {
      const heading = modal.locator('input[type="text"]');
      await heading.press("Control+a");
      await p.keyboard.type(target);
      await heading.press("Control+s");
    };
    await edit("Science club meeting");
    assert.ok(!(await record("edit-shortcuts")).passed);
    await next();
    await task("edit-shortcuts");
    assert.match(await modal.innerText(), /Drama rehearsal moved/);
    await modal.locator(".bridgeSteps").click();
    await edit("Drama rehearsal moved");
    await next();
    await task("edit-shortcuts");
    assert.match(await modal.innerText(), /Sports carnival results/);
    await edit("Sports carnival results");
    assert.ok((await record("edit-shortcuts")).passed);
    await next();
    await task("snip");
    await modal.locator("select").selectOption("Rectangle");
    await press("Project");
    await press("Sample 042");
    await press("Capture snip");
    assert.match(await modal.locator(".bridgeFeedback").innerText(), /student ID/);
    await press("Project");
    await press("14 May");
    await press("Capture snip");
    await resume(2);

    await open(5);
    await task("portal-brief");
    await press("Assignments");
    await press("Science · Water survey draft");
    assert.match(await modal.locator(".bridgeFeedback").innerText(), /closed/);
    await press("Science · Water survey");
    await next();
    await task("portal-file");
    await press("Resources");
    await press("Choose River report.docx");
    await next();
    await p.waitForFunction(() => activity?.i === 5);
    await p.click('#tasks [title="Microsoft Edge"]');
    assert.match(await p.innerText(".sheet"), /Water survey/);
    assert.match(await p.innerText("#getCells"), /River report.docx/);
    await p.click("#getCells");
    await p.click('[data-show="9"]');
    await p.waitForFunction(() => r.step === 1);
    assert.equal(await p.evaluate(() => file(9).name), "River report.docx");
    await p.click("#backHome");
    await p.waitForSelector(".acFeature");

    await open(6);
    await task("print-pdf");
    await submitChoices(["Habitat.docx", "Microsoft Print to PDF", "2"], "Print in simulation");
    await next();
    await task("portal-calendar");
    await submitChoices(["Add axis labels", "Thursday 14 May · 2 pm"], "Save to calendar");
    await resume(6);

    await open(7);
    await task("portal-safety");
    await submitChoices([
      "Reject and report", "Only intended recipients", "Screenshots can remain", "Pause while studying",
    ], "Apply settings");
    await resume(7);

    await open(9);
    await task("access");
    await submitChoices(["150%", "Dark"], "Apply to preview");
    await next();
    await task("focus");
    await modal.getByLabel("Pause social notifications").check();
    await modal.getByLabel("Remind me to take a break afterwards").check();
    await submitChoices(["20"], "Start practice session");
    await resume(9);

    await open(13);
    await task("source-check");
    await modal.getByLabel("Students added a dozen native shrubs in May.").check();
    await submitChoices(["Garden club · Garden diary", "Use my own drawing"], "Check submission");
    await resume(13);
    await p.reload();
    await p.click(".acMenu");
    await p.click("dialog button:has-text('Progress report')");
    assert.match(await p.innerText("#progressReport"), /10 of 10 complete/);
    assert.match(await p.innerText(".prNext"), /Research & references/);
    const editStatus = p.locator(".prGroup dl div").filter({ hasText: "Edit a heading" });
    assert.match(await editStatus.innerText(), /Independent after practice/);
    const note = "My private reflection <em>check</em>";
    await p.fill("#prText", note);
    assert.equal(await p.textContent("#prPrinted"), note);
    assert.equal(await p.locator("#prPrinted em").count(), 0);
    await p.emulateMedia({ media: "print" });
    assert.equal(await p.isVisible("#prText"), false);
    assert.equal(await p.isVisible("#prPrinted"), true);
    await p.emulateMedia({ media: "screen" });
    await p.click("#prBack");
    assert.ok(await p.evaluate(note => !JSON.stringify([state, localStorage]).includes(note), note));
    await p.click(".acNav button:has-text('Missions')");
    await p.click(".acIntro button:has-text('Progress report')");
    assert.equal(await p.inputValue("#prText"), "");
    await p.keyboard.press("Escape");
    assert.equal(await p.isVisible("#hub"), true);
    assert.deepEqual(errors, []);
    console.log("All ten practice tasks, assisted retries, persistence, mission handoff and report passed.");
  } finally {
    await browser.close();
  }
})();
