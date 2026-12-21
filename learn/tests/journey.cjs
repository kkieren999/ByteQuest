const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 720 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(3500);
    const click = (s) => page.locator(s).click(),
      key = (s) => page.keyboard.press(s);
    const url = new URL(process.env.URL || "http://localhost:3000/");
    url.searchParams.set("rescue", "1");
    await page.goto(url.href);
    await page.waitForSelector(".acFeature");
    assert.equal(await page.locator("#map,[data-icon=Map],#stop0").count(), 0);
    assert.equal(await page.locator(".acHomeLinks button").count(), 2);
    assert.doesNotMatch(await page.innerText("#hub"), /Computer Basics|My progress/i);
    await click(".bqBalance button:first-child");
    assert.doesNotMatch(
      await page.innerText("#hub"),
      /File Rescue|bonus missions/i,
    );
    await click(".acNav button:last-child");
    await click("#skipScreen");
    await click("#tray");
    await page.locator("#volume").fill("35");
    await key("Escape");
    await click("nav [data-id=down]");
    await click('.files [data-id="0"]');
    await key("Alt+Enter");
    assert.match(await page.innerText("#pcLayer"), /Properties/);
    await key("Escape");
    await key("Control+c");
    await click("nav [data-id=docs]");
    await key("Control+v");
    await click('.files [data-id="100"]');
    await key("F2");
    await page.keyboard.type("Research");
    await key("Enter");
    await click(".tip button");
    assert.match(await page.innerText("#feedback"), /Great detective/);
    await click("[title=New]");
    await click('[title="Text Document"]');
    await page.keyboard.type("Notes");
    await key("Enter");
    await page.dblclick('.files [data-id="101"]');
    await page.fill("textarea", "A virtual note.");
    await key("Control+s");
    await page.reload();
    await click(".acNav button:last-child");
    await page.dblclick('.files [data-id="101"]');
    assert.equal(await page.inputValue("textarea"), "A virtual note.");
    await key("Escape");
    await click("footer .primary");
    await page.waitForSelector(".acFeature");
    await page.evaluate(() => {
      localStorage.ctrlAcademyWeek = JSON.stringify({
        m: 1,
        runs: [{ loc: "docs", step: 4, files: [], next: 11 }],
        earned: ["0-0", "0-1", "0-2", "0-3"],
      });
    });
    await page.reload();
    await page.waitForSelector(".acFeature");
    await click(".bqBalance button:first-child");
    assert.equal(await page.innerText(".acStats button:first-child"), "350 XP");
    assert.equal(await page.innerText("[data-coin-count]"), "95");
    // A fully completed profile retains every old task and completion bonus.
    await page.evaluate(() => {
      const save = JSON.parse(localStorage.ctrlAcademyWeek);
      save.earned = [7, 3, 4, 3, 3, 7, 3, 3, 13].flatMap((n, i) =>
        Array.from({ length: n }, (_, j) => i + "-" + j),
      );
      Object.assign(save, {
        bonus: 90,
        spent: 60,
        owned: ["sky"],
        gear: { Wallpaper: "sky" },
      });
      localStorage.ctrlAcademyWeek = JSON.stringify(save);
    });
    await page.reload();
    await page.waitForSelector(".acFeature");
    await click(".bqBalance button:first-child");
    assert.equal(
      await page.innerText(".acStats button:first-child"),
      "2300 XP",
    );
    assert.equal(await page.innerText("[data-coin-count]"), "715");
    await click(".acTools [title='Rewards shop']");
    assert.equal(await page.locator('[data-item="sky"].wearing').count(), 1);
    await key("Escape");
    for (const width of [360, 820, 1024, 1366]) {
      await page.setViewportSize({ width, height: 768 });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "overflow at " + width,
      );
    }
    assert.deepEqual(errors, []);
    console.log(
      "Old bookmarks, quick settings, Practice PC, reload, saved rewards and widths passed.",
    );
  } finally {
    await browser.close();
  }
})();
