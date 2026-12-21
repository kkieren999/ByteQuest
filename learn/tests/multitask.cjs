// Walk the new tasks with real pointer and keyboard input, including the safe keycaps.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
async function complete(p, course) {
  const click = (s) => p.locator(s).first().click();
  const task = (id) =>
    p.waitForFunction((id) => current()?.multi === id, id, { timeout: 8000 });
  const tab = (k) => `#browser [data-page="${k}"] .webSelect`;
  const edge = '#tasks [title="Microsoft Edge"]',
    word = '#tasks [title="Word documents"]';
  const drag = async (selector, destination) => {
    const rect = await p.locator(selector).first().boundingBox();
    assert.ok(rect, selector);
    const d = await p.locator("#desktop").boundingBox();
    const start = [rect.x + rect.width / 2, rect.y + rect.height / 2];
    await p.mouse.move(...start);
    await p.mouse.down();
    await p.mouse.move(...destination(...start, d), { steps: 12 });
    await p.mouse.up();
  };
  const keys = async (...chords) => {
    await click("#multiKeys");
    await p.waitForSelector("#virtualKeys.keyBoardGrid");
    for (const k of chords) await click(`#virtualKeys [data-code="${k}"]`);
    await p.waitForSelector("#virtualKeys", { state: "hidden" });
  };
  const menu = async (k, label) => {
    await p.locator(tab(k)).click({ button: "right" });
    await click(`#menu [title="${label}"]`);
  };
  const group = async (k, b, label) => {
    await menu(k, "Add tab to new group");
    await p.fill("#groupName", label);
    await p.press("#groupName", "Enter");
    await menu(b, "Add to " + label);
  };
  const layout = async (index, slot, windows) => {
    await p.hover("#browser .sysControls button:nth-child(2)");
    await click(`[data-layout="${index}"][data-slot="${slot}"]`);
    for (const name of windows) await click(`#wmPopup [data-window="${name}"]`);
  };
  const copy = async () => {
    await click("#browser .webCopy");
    await click("#observation");
    await p.keyboard.press("Control+v");
  };
  try {
    if (course === 1) {
      await task("tab");
      await click(tab("reef"));
      await task("maximise");
      await click("#browser [title=Maximise]");
      await task("restore");
      await click('#browser [title="Restore down"]');
      await task("new");
      await click("#browser .webPlus");
      await click('#browser [data-link="forest"]');
      await task("closeTab");
      await click("#browser [data-page=library] .webClose");
      await task("notes");
      await click(word);
      await task("pair");
      await click(edge);
      await layout(0, "left", ["office"]);
      await task("transfer");
      assert.equal(await p.evaluate(() => web.currentPage("browser")), "reef");
      await copy();
      await task("saveNotes");
      await p.keyboard.press("Control+s");
      await click("#office .sysControls .exit");
      await click("#browser .sysControls .exit");
    } else if (course === "practice") {
      const saved = await p.evaluate(() => JSON.stringify(progressBook()));
      await click(".acMenu");
      await click("dialog button:has-text('Skill practice')");
      await click("#windowPractice summary");
      const start = async id => {
        await click(`.bqBridge[open] [data-window-practice="${id}"]`);
        await task(id);
        assert.equal(await p.innerText("footer .reset"), "Back to practice");
      };
      await start("resize");
      await click("#taskHint");
      await click("footer .reset");
      await start("resize");
      await drag("#browser [data-edge=se]", (x, y) => [x - 80, y - 60]);
      await start("moveTab");
      await drag(tab("reef"), (x, y, d) => [d.x + 32, y]);
      await start("detach");
      await drag(tab("reef"), (x, y) => [x + 70, y + 145]);
      await start("research");
      await p.locator("#edgeOther [data-page=reef] .webSelect").click({ button: "right" });
      await click('#menu [title="Move to other window"]');
      await start("divider");
      await drag("#wmDivider", (x, y) => [x - 70, y]);
      await p.waitForSelector(".bqBridge[open] #windowPractice[open]");
      assert.match(await p.innerText("#windowPractice p"), /Well done/);
      assert.equal(await p.evaluate(() => JSON.stringify(progressBook())), saved);
      await p.keyboard.press("Escape");
      return;
    } else if (course === 22) {
      const studio = p.locator("#projectStudio[open]");
      const xp = await p.evaluate(() => pathwayXP(state));
      const extra = async (n, solve) => {
        await studio.locator("#project-case").selectOption(String(n));
        await p.waitForFunction(n => activity?.specialist === n, n);
        assert.equal(await p.innerText("footer .reset"), "Back to challenge");
        await solve();
        await studio.waitFor();
        assert.equal(await studio.locator("#project-case").inputValue(), "0");
        const evidence = await p.evaluate(() => projectStudio.evidence(progressBook(), 22));
        assert.equal(evidence.length, 15);
        assert.ok(evidence.slice(0, 9).every(row => !row.passed));
        assert.ok(evidence.slice(9).every((row, i) => row.optional && row.passed === (i < n)));
        assert.equal(await p.evaluate(() => passedSkill(22) || certified(2)), false);
        assert.equal(await p.evaluate(() => pathwayXP(state)), xp);
      };
      await extra(1, async () => {
        await task("desktop");
        await click('#tasks [title="Task view"]');
        await click("#wmNewDesk");
        await task("return");
        await keys("Win", "Ctrl", "←");
      });
      await extra(2, async () => {
        await task("display");
        assert.equal(await p.evaluate(() => pc.layout.monitors.browser), 1);
        await click("#taskHint");
        await keys("Win", "Shift", "→");
        // Help leads to another example, this time in the other direction.
        await p.waitForFunction(() => current()?.multi === "display" && current().scene.v === 1);
        assert.equal(await p.evaluate(() => !!progressBook().projects[22].credit[2]), false);
        await keys("Win", "Shift", "←");
      });
      assert.equal(await p.evaluate(() => progressBook().projects[22].credit[2].retries), 1);
      await extra(3, async () => {
        await task("three");
        await layout(2, "left", ["office", "win"]);
      });
      await extra(4, async () => {
        await task("four");
        // This desktop starts from scratch. All three remaining corners
        // must be filled even if the student finished the previous extra.
        await layout(3, "tl", ["office", "win", "notepad"]);
        await click("[data-answer='0']");
      });
      await extra(5, async () => {
        await task("groups");
        await group("forest", "river", "Geography");
      });
      await extra(6, async () => {
        await task("history");
        await click("#observation");
        await keys("Win", "V");
        await click('[data-clip="1"]');
        await task("keyboard");
        await keys("Alt", "Tab");
        await p.waitForFunction(() => pc.active === "browser");
        assert.notEqual(await p.evaluate(() => web.currentPage("browser")), "reef");
        await keys("Ctrl", "Tab");
      });
      await studio.locator("#project-exit").click();
      return;
    } else throw new Error("Unexpected workspace course " + course);
    await p.waitForFunction((i) => passedSkill(i), course, { timeout: 3500 });
  } catch (e) {
    console.error(
      "Failed in",
      course,
      await p.evaluate(() => [
        current()?.multi,
        pc.active,
        document.querySelector("#feedback")?.textContent,
      ]),
    );
    throw e;
  }
}
module.exports = complete;
if (require.main === module)
  (async () => {
    const browser = await chromium.launch({
      executablePath: process.env.CHROMIUM,
    });
    try {
      const p = await browser.newPage({
        viewport: { width: 1024, height: 640 },
        reducedMotion: "reduce",
      });
      const errors = [];
      p.on("pageerror", (e) => {
        console.error(e);
        errors.push(e.message);
      });
      p.setDefaultTimeout(8500);
      p.setDefaultNavigationTimeout(30000);
      await p.goto(process.env.URL || "http://localhost:3000");
      await require("./prerequisites.cjs")(p, 1);
      assert.equal(await p.evaluate(() => courseSteps(1, "test").length), 13);
      await p.evaluate(() => {
        const b = progressBook();
        b.runs["1test"] = { ...freshPC(1), i: 1, mode: "test", step: 1 };
        b.last = "1test";
        save();
      });
      await complete(p, "practice");
      console.log("Five optional workspace drills preserve mission progress and XP");
      await p.evaluate(() => {
        const b = progressBook();
        const step = courseSteps(1, "test").findIndex(s => s.multi);
        b.runs["1test"] = { ...freshPC(1), i: 1, mode: "test", step };
        academy.choose(1);
      });
      await complete(p, 1);
      console.log("Completed Windows and multitasking");
      await require("./prerequisites.cjs")(p, 22);
      await p.evaluate(() => academy.choose(22));
      await complete(p, 22);
      console.log("All six specialist extras recorded independently of the main case, XP and certificate");
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  })();
