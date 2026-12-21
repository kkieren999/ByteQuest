// Reproduce errors from a first-time PC walkthrough on a small laptop.
// Shortcuts here target the virtual desktop in a disposable Chromium profile.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await b.newPage({ viewport: { width: 1024, height: 640 } });
    p.setDefaultTimeout(5500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await p.route("**/demo.js*", async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        body: (await response.text()).replace(
          "const speedFactor = 1",
          "const speedFactor = 0.003",
        ),
      });
    });
    const click = (s) => p.locator(s).click(),
      key = (k) => p.keyboard.press(k),
      row = (i) => '.files [data-id="' + i + '"]',
      nav = (i) => 'nav [data-id="' + i + '"]',
      task = (t) => '#tasks [title="' + t + '"]',
      edge = task("Microsoft Edge"),
      xp = task("File Explorer");
    const snap = async (n) => {
      if (process.env.SHOTS) {
        await p.waitForTimeout(300);
        await p.screenshot({ path: process.env.SHOTS + "/" + n + ".png" });
      }
    };
    const step = async (n) =>
      assert.equal(
        await p.evaluate(() => r.step),
        n,
        await p.innerText("#lesson"),
      );
    const watch = async () => {
      const snapshot = () =>
        p.evaluate(() =>
          JSON.stringify([
            r.step,
            r.files,
            sel,
            sort,
            query,
            clip,
            pc.active,
            pc.tabs,
            pc.word?.text,
            pc.picker?.place,
            document.querySelector("#saveName")?.value,
            state.earned,
          ]),
        );
      const before = await snapshot();
      await click("footer .primary");
      await p.waitForSelector("#playback", { state: "hidden", timeout: 10000 });
      assert.deepEqual(errors, []);
      assert.equal(await snapshot(), before);
    };
    await p.goto(process.env.URL || "http://localhost:3000/");
    await snap("home");
    await p.click(".acMenu");
    await p.getByRole("button", { name: "Computer Basics", exact: true }).click();
    await p.getByText("Practise full screen", { exact: true }).click();
    await require("./warmup.cjs")(p);
    await snap("intro");
    await click("#tourNext");
    await click("#tourFile");
    await p.dblclick("#tourFolder");
    await p.click("#tourFile", { button: "right" });
    await click("#tourRename");
    await p.fill("#training input", "Reef");
    await key("Enter");
    await snap("tourDrag");
    await p.dragAndDrop("#tourFile", "#tourFolder");
    await click("#training [title=Explorer]");
    await snap("tourPC");
    await click("#training [title=Maximise]");
    await click("#tourPath");
    await click("#training [title=Close]");
    assert.match(await p.innerText("#training"), /Computer Ready/);
    await click("#tourNext");
    await p.reload();
    await p.waitForSelector(".acFeature");
    assert.doesNotMatch(await p.innerText("#hub"), /Computer Basics/);
    await click(".acMenu");
    await p.getByText("Replay Computer Basics").click();
    await click("#tourSkip");
    await click(".acMenu");
    await click("dialog .choice:has-text('Achievements')");
    assert.match(await p.innerText(".bqBasicsBadge"), /Computer Ready/);
    await require("./prerequisites.cjs")(p, 1);
    await click(".acNav button:has-text('Missions')");
    await click('[data-skill="1"]');
    await click(xp);
    await step(1);
    await click("#win [title=Minimise]");
    await click(xp);
    await step(3);
    await click("#backHome");
    await require("./prerequisites.cjs")(p, 5);
    await click(".acNav button:has-text('Missions')");
    await click('[data-skill="5"]');
    await click(edge);
    await click("#getCells");
    await click('[data-show="9"]');
    await step(1);
    await click("#backHome");
    await require("./prerequisites.cjs")(p, 6);
    await click(".acNav button:has-text('Missions')");
    await click('[data-skill="6"]');
    await click(edge);
    await click("#getTemplate");
    await click('[data-show="90"]');
    await p.dblclick(row(90));
    await click("#wordFile");
    await click("#saveAs");
    await click("#browseSave");
    await click("#pick-cloud");
    await p.fill("#saveName", "Wrong.docx");
    await watch();
    await p.fill("#saveName", "Reef Report.docx.docx");
    await click("#confirmSave");
    await step(3);
    await p.fill("#observation", "Turtle");
    await click("#saveDoc");
    await step(4);
    await key("F12");
    await p.selectOption("#saveType", "pdf");
    await click("#confirmSave");
    await step(5);
    await click(edge);
    await click("#attach");
    await click("#pick-cloud");
    await click('[data-upload="92"]');
    await click("#confirmOpen");
    await step(6);
    await click("#handIn");
    await snap("receipt");
    await click("#confirmReceipt");
    await key("Escape");
    await p.evaluate(() => startLab(true));
    await click(nav("pc"));
    assert.match(await p.innerText(".files"), /Local Disk/);
    await click(".practiceDrive");
    await click(nav("down"));
    await p.dblclick(row(0));
    await p.getByRole("button", { name: "Insert", exact: true }).click();
    await click('[data-command="table"]');
    assert(await p.isVisible("#observation table"));
    await click('[data-command="picture"]');
    assert(await p.isVisible("#observation img"));
    await click("#saveDoc");
    await click("#office [title=Close]");
    await p.dblclick(row(0));
    assert(await p.isVisible("#observation table"));
    assert(await p.isVisible("#observation img"));
    assert.deepEqual(errors, []);
    console.log(
      "Beginner tour, Windows, Show Me, downloads, Word, PDF and upload passed at 1024 × 640",
    );
  } finally {
    await b.close();
  }
})();
