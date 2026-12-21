// Reproduce the classroom walkthrough mistakes through the visible controls.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  const p = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e);
  });
  p.setDefaultTimeout(4800);
  p.setDefaultNavigationTimeout(30000);
  try {
    await p.goto(process.env.URL || "http://localhost:3000");
    async function start(id, v = 0) {
      await p.mouse.move(350, 5);
      const target = await p.evaluate((id) =>
        [1, 9, 22].find((i) => courseSteps(i, "test").some((s) => s.multi === id)),
      id);
      assert.ok(target, "Unknown workspace task " + id);
      await require("./prerequisites.cjs")(p, target);
      await p.evaluate(
        ([i, id, v]) => {
          const b = progressBook();
          const step = courseSteps(i, "test").findIndex((s) => s.multi === id);
          const run = { ...freshPC(i), i, mode: "test", step };
          if (v) {
            const original = structuredClone(run);
            original.alternate = v === 2;
            run.review = { pending: [original], total: 1 };
          }
          delete b.passed[i];
          b.runs[i + "test"] = run;
          if (i === 1) academy.launch(i, "test", false, !!v);
          else {
            // Exercise the underlying window engine in isolation. Mission cards
            // 9 and 21 now open the project workspace, covered separately.
            const tasks = courseSteps(i, "test", run);
            installCheck(run, tasks, !!v);
            startPC({ i, k:i+"test", mode:"test", steps:tasks, run });
          }
        },
        [target, id, v],
      );
      await stage(id);
    }
    const stage = (id) =>
      p.waitForFunction((id) => current()?.multi === id, id);
    const click = (s) => p.locator(s).first().click();
    const right = (s) => p.locator(s).first().click({ button: "right" });
    const key = (k) => p.keyboard.press(k);
    const tab = (k) => '#browser [data-page="' + k + '"] .webSelect';
    const close = (k) => '#browser [data-page="' + k + '"] .webClose';
    const edge = '#tasks [title="Microsoft Edge"]',
      word = '#tasks [title="Word documents"]';
    const keys = async (...labels) => {
      for (const label of labels)
        await click('#virtualKeys [data-code="' + label + '"]');
    };
    const layout = async (index, slot, id = "browser") => {
      await p.hover("#" + id + " .sysControls button:nth-child(2)");
      await click('[data-layout="' + index + '"][data-slot="' + slot + '"]');
    };
    async function drag(selector, dx, dy) {
      const rect = await p.locator(selector).first().boundingBox();
      const x = rect.x + rect.width / 2,
        y = rect.y + rect.height / 2;
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(x + dx, y + dy, { steps: 8 });
      await p.mouse.up();
    }
    const copyPart = async (end) => {
      const [a, b] = await p.evaluate((end) => {
        const node = document.querySelector(".webFact").firstChild;
        function at(i) {
          const rng = new Range();
          rng.setStart(node, i);
          rng.setEnd(node, i + 1);
          const r = rng.getBoundingClientRect();
          return [r.x + 0.8, r.y + r.height / 2];
        }
        return [at(0), at(end || node.length - 1)];
      }, end);
      await p.mouse.move(...a);
      await p.mouse.down();
      await p.mouse.move(...b, { steps: 20 });
      await p.mouse.up();
      await key("Control+c");
    };
    async function resume() {
      await p.reload();
      await click(".acFeature .acPrimary");
    }
    async function snap(name) {
      if (process.env.SHOTS)
        await p.screenshot({ path: process.env.SHOTS + "/" + name + ".png" });
    }
    await start("tab");
    await click("#landmarks");
    await click('[data-landmark="3"]');
    await click(close("ocean"));
    await stage("tab");
    await click("#taskHint");
    assert.match(await p.innerText("#cue"), /Restore your tabs/);
    await click("#restoreTabs");
    await click(tab("reef"));
    await stage("maximise");
    await p.dblclick(".webHandle");
    await stage("restore");
    await click('#browser [title="Minimise"]');
    await click("footer button:first-of-type");
    assert.match(await p.innerText("#cue"), /taskbar/);
    await click(edge);
    await p.dblclick(".webHandle");
    await stage("new");
    await click(".webPlus");
    await resume();
    assert.equal(await p.evaluate(() => web.currentPage("browser")), "new");
    await click('[data-link="forest"]');
    await stage("closeTab");
    await click("#multiRetry");
    assert.deepEqual(await p.evaluate(() => pc.tabs.map(web.page)), [
      "ocean",
      "reef",
      "library",
      "forest",
    ]);
    await start("closeTab");
    await click('#browser [title="Close"]');
    await click(edge);
    await snap("closed");
    await click("#restoreTabs");
    await click(close("reef"));
    await right(tab("ocean"));
    await click('#menu [title="Reopen closed tab"]');
    assert.equal(await p.innerText("#feedback"), "");
    await click(close("library"));
    await stage("notes");
    console.log(
      "Tab protection, recovery, window size, task reset and desktop resume passed",
    );
    await start("pair");
    await layout(1, "wide");
    await click('[data-window="office"]');
    await stage("transfer");
    await resume();
    await stage("transfer");
    assert.ok(
      await p.evaluate(
        () => $("#browser").offsetWidth > $("#office").offsetWidth * 1.8,
      ),
    );
    await drag("#wmDivider", -171, 0);
    await stage("transfer");
    await start("transfer");
    await copyPart(9);
    await resume();
    await stage("transfer");
    assert.equal(await p.evaluate(() => pc.text), "The Great");
    await click("#observation");
    await key("Control+v");
    assert.equal(await p.innerText("#observation"), "The Great");
    await click("#multiRetry");
    await copyPart();
    await click("#observation");
    await key("Control+v");
    await stage("transfer");
    assert.match(await p.innerText("#feedback"), /full stop/);
    await key("Control+End");
    await key(".");
    await stage("saveNotes");
    await key("Control+a");
    await key("Backspace");
    await key("Control+s");
    await stage("saveNotes");
    assert.match(await p.innerText("#feedback"), /empty/);
    await click("#multiRetry");
    await click("#saveDoc");
    await click("#office .sysControls .exit");
    await resume();
    await stage("saveNotes");
    assert.equal(
      await p.evaluate(() => file(80).content),
      "The Great Barrier Reef is off the coast of Queensland.",
    );
    assert.equal(await p.isVisible("#office"), false);
    await start("cycle");
    await click(".webPlus");
    await click(tab("reef"));
    await stage("recover");
    await start("group");
    await right(tab("reef"));
    await click('#menu [title="Add tab to new group"]');
    await p.fill("#groupName", "Scince");
    await key("Enter");
    assert.match(
      await p.evaluate(() => nextAction(current()).text),
      /Rename or change colour/,
    );
    await right(".webGroup");
    await click('#menu [title="Rename or change colour"]');
    await p.fill("#groupName", "Science");
    await click("[aria-label=Purple]");
    await click("#createGroup");
    await right(tab("ocean"));
    await click('#menu [title="Add to Science"]');
    await stage("compare");
    await click(tab("reef"));
    await click(".webSplit");
    await click("#menu [title=Oceans]");
    await click('[data-answer="2"]');
    await stage("compare");
    await snap("compare");
    await click('[data-answer="1"]');
    await stage("plain");
    await click(".webCopy");
    await click("#observation");
    await key("Control+v");
    await snap("rich");
    assert.match(await p.innerText("#feedback"), /colour|bold/);
    assert.equal(await p.evaluate(() => passedSkill(9)), false);
    await key("Control+z");
    await right("#observation");
    await click('#menu [title="Paste as plain text"]');
    await p.waitForFunction(() => passedSkill(9));
    console.log(
      "Asymmetric snap, clipboard fidelity, document repair, groups, comparison and paste styles passed",
    );
    await start("desktop");
    await click('[title="Task view"]');
    await click("#wmNewDesk");
    await stage("return");
    await click(edge);
    assert.equal(await p.evaluate(() => pc.layout.desk), 0);
    await stage("display");
    await click('[onclick="shortcuts()"]');
    await p
      .getByText("Practise Snap right with on-screen keys", { exact: true })
      .click();
    await keys("Win", "→");
    await stage("display");
    assert.equal(await p.evaluate(() => pc.layout.monitors.browser), 1);
    await click("#multiKeys");
    await keys("Win", "Shift", "→");
    await stage("three");
    await layout(2, "left");
    await snap("assist");
    await click('[data-window="office"]');
    await key("Escape");
    await click("footer button:first-of-type");
    assert.match(await p.innerText("#cue"), /Explorer/);
    await start("history");
    await click("#multiKeys");
    await keys("Win", "V");
    await click('[data-clip="0"]');
    assert.match(
      await p.evaluate(() => nextAction(current()).text),
      /Ctrl \+ A.*Win \+ V/,
    );
    await click(".webCopy");
    await click("#observation");
    await key("Control+a");
    await key("Control+v");
    assert.equal(await p.evaluate(() => !!current().ok()), false);
    await key("Control+a");
    await click("#multiKeys");
    await keys("Win", "V");
    await click('[data-clip="0"]');
    await stage("keyboard");
    await click("#multiKeys");
    assert.ok((await p.locator("#virtualKeys button:enabled").count()) > 45);
    await keys("Ctrl", "Tab");
    assert.equal(await p.evaluate(() => pc.active), "office");
    await snap("keyboard");
    await keys("Alt", "Tab");
    await p.waitForFunction(() => pc.active === "browser");
    await click("#multiKeys");
    await keys("Ctrl", "Tab");
    await stage("workspace");
    await layout(3, "tl");
    await key("Escape");
    await click(word);
    await layout(3, "bl", "office");
    await key("Escape");
    await click(".webCopy");
    await click("#observation");
    await key("Control+v");
    await click("#saveDoc");
    await p.waitForFunction(() => passedSkill(22));
    console.log(
      "Desktop ownership, display movement, clipboard source, independent keyboard and stacked workspace passed",
    );
    // Practise desktop management outside the auto-advancing desktop tasks.
    await start("pair");
    const view = '[title="Task view"]';
    await click(view);
    await click("#wmNewDesk");
    await click(view);
    await click('[data-rename="1"]');
    await p.fill(".deskItem input", "Maths");
    await key("Enter");
    assert.match(await p.innerText(".wmDesks"), /Maths/);
    await click('[data-desktop="0"]');
    await click(view);
    await p.dragAndDrop(
      '#wmPopup [data-window="browser"]',
      '[data-desktop="1"]',
    );
    assert.equal(await p.evaluate(() => wm.owner("browser")), 1);
    await click('[data-desktop="1"]');
    await click(view);
    await click('[data-remove="1"]');
    await key("Escape");
    assert.equal(await p.evaluate(() => pc.layout.desks.length), 1);
    assert.equal(await p.isVisible("#browser"), true);
    await start("keyboard", 1);
    await click("#multiKeys");
    await keys("Alt", "Tab");
    await p.waitForFunction(() => pc.active === "browser");
    await click("#multiKeys");
    await keys("Ctrl", "Shift", "Tab");
    await p.waitForFunction(() => passedSkill(22));
    console.log(
      "Desktop drag, rename, close and reverse tab quick check passed",
    );
    assert.deepEqual(errors, []);
  } catch (e) {
    console.error(
      await p.evaluate(() => [
        current()?.multi,
        pc.active,
        pc.word?.text,
        pc.layout.scene,
        $("#feedback").innerText,
      ]),
    );
    if (process.env.SHOTS)
      await p.screenshot({ path: process.env.SHOTS + "/error.png" });
    throw e;
  } finally {
    await browser.close();
  }
})();
