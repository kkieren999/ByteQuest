const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    const errors = [];
    p.on("pageerror", (err) => errors.push(err.message));
    p.setDefaultTimeout(2300);
    await p.goto(process.env.URL || "http://localhost:3000/");
    const click = (s) => p.locator(s).click(),
      key = (k) => p.keyboard.press(k),
      type = async (t) => {
        await p.keyboard.type(t);
        await key("Enter");
      },
      row = (i) => '.files [data-id="' + i + '"]',
      step = async (n) =>
        assert.equal(
          await p.evaluate(() => r.step),
          n,
          await p.locator("#cue").textContent(),
        ),
      right = (s) => p.locator(s).click({ button: "right" }),
      lab = ".acNav button:last-child";
    await click(lab);
    await click("#skipScreen");
    await click('#win [title="Close"]');
    await click('[title="Start"]');
    await p.fill("#flyout input", "file explorer");
    await key("Enter");
    await click('#tasks [title="File Explorer"]');
    await click('#tasks [title="File Explorer"]');
    await key("F4");
    await type("Documents");
    assert.equal(await p.evaluate(() => r.loc), "docs");
    await key("Control+Shift+n");
    await type("Projects");
    await click("nav [data-id=down]");
    await key("Home");
    await key("Shift+ArrowDown");
    await key("Shift+ArrowDown");
    assert.deepEqual(await p.evaluate(() => sel), [0, 1, 2]);
    await key("Control+c");
    await key("F4");
    await type("Desktop");
    await key("Control+v");
    assert.equal(await p.locator(".files [data-id]").count(), 3);
    await click("nav [data-id=down]");
    await click(row(1));
    await key("Control+x");
    await right("nav [data-id=docs]");
    await click("#menu [title=Paste]");
    assert.equal(await p.evaluate(() => file(1).p), "docs");
    await p.locator(row(6)).dragTo(p.locator("nav [data-id=pics]"));
    assert.equal(await p.evaluate(() => file(6).p), "pics");
    await p.locator(row(5)).dragTo(p.locator("#icons [data-id=bin]"));
    assert.equal(await p.evaluate(() => file(5).p), "bin");
    await key("Control+z");
    assert.equal(await p.evaluate(() => file(5).p), "down");
    await click("#backHome");
    await require("./prerequisites.cjs")(p, 3);
    await click(".acNav button:has-text('Missions')");
    await click('[data-skill="3"]');
    await right(".files");
    await click('#menu [title="New folder"]');
    await type("Year 7");
    await step(1);
    await p.dblclick(row(101));
    await key("Control+Shift+n");
    await type("English");
    await step(2);
    assert.deepEqual(errors, []);
    console.log("Alternative Windows methods passed");
  } finally {
    await browser.close();
  }
})();
