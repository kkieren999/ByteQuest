// Walk the new tasks with real pointer and keyboard input, including the safe keycaps.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
async function complete(p, course) {
  const click = (s) => p.locator(s).first().click();
  const task = (id) =>
    p.waitForFunction((id) => current()?.multi === id, id, { timeout: 3600 });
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
    } else if (course === 9) {
      await task("lost");
      await click(edge);
      await task("switch");
      await keys("Alt", "Tab");
      await task("cycle");
      await click(edge);
      await keys("Ctrl", "Tab");
      await task("recover");
      await menu("ocean", "Reopen closed tab");
      await task("pin");
      await menu("library", "Pin tab");
      await click(tab("reef"));
      await click(tab("library"));
      await task("group");
      await group("reef", "ocean", "Science");
      await task("compare");
      await click(tab("reef"));
      await click("#browser .webSplit");
      await click('#menu [title="Oceans"]');
      await click("[data-answer='1']");
      await task("plain");
      await click(".webCopy");
      await click("#observation");
      await p.keyboard.press("Control+Shift+v");
    } else {
      await task("desktop");
      await click('#tasks [title="Task view"]');
      await click("#wmNewDesk");
      await task("return");
      await keys("Win", "Ctrl", "←");
      await task("display");
      await drag("#browser .webHandle", (x, y, d) => [
        d.x + d.width - 60,
        y + 10,
      ]);
      await task("three");
      await layout(2, "left", ["office", "win"]);
      await task("four");
      await layout(3, "tl", ["notepad"]);
      await click("[data-answer='0']");
      await task("groups");
      await group("forest", "river", "Geography");
      await task("history");
      await click("#observation");
      await keys("Win", "V");
      await click('[data-clip="1"]');
      await task("keyboard");
      await keys("Alt", "Tab");
      await p.waitForFunction(() => pc.active === "browser");
      await keys("Ctrl", "Tab");
      await task("workspace");
      await drag("#browser .webHandle", (x, y, d) => [d.x + 4, d.y + 180]);
      await click('[data-window="office"]');
      await copy();
      await click("#saveDoc");
    }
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
      p.setDefaultTimeout(4200);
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
      for (const i of [1, 9, 22]) {
        await require("./prerequisites.cjs")(p, i);
        await p.evaluate((i) => {
          const b = progressBook();
          const step = courseSteps(i, "test").findIndex((s) => s.multi);
          b.runs[i + "test"] = { ...freshPC(i), i, mode: "test", step };
          academy.choose(i);
        }, i);
        await complete(p, i);
        console.log("Completed workspace tasks", i);
      }
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  })();
