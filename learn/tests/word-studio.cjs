// Browser regression coverage. The only seeded credits are for missions before Word.
// Set URL to the game root or STANDALONE=1 to exercise the offline student file.
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");

const progress = (page) => page.evaluate(() => progressBook().wordStudio);
const passed = (page) => page.evaluate(() => passedSkill(10));
const xp = (page) => page.evaluate(() => pathwayXP(state));

async function launch(page) {
  await page.locator(".acNav button:has-text('Missions')").click();
  await page.locator(".acTabs button").nth(1).click();
  await page.locator('.acModule[data-skill="10"]').click();
}

function studio(page) {
  const dialog = page.locator("#wordStudio");
  const byId = (id) => dialog.locator("#wq-" + id);
  const click = (id) => byId(id).click();
  const select = (id, value) => byId(id).selectOption(value);
  const fill = (id, value) => byId(id).fill(value);
  const tab = (name) => dialog.locator('[data-tab="' + name + '"]').click();
  const current = async (index) => {
    assert.equal(await byId("pick").inputValue(), String(index), "Word step " + (index + 1));
  };
  const check = async (index) => {
    await current(index);
    await click("check");
    try {
      await click("next");
    } catch (error) {
      console.error("Word step " + (index + 1), await dialog.innerText());
      throw error;
    }
  };
  return { byId, click, select, fill, tab, check, current };
}

// Reused in the full pathways walkthrough. Start immediately after the Word card.
async function core(page, testRetry = false) {
  const { byId, click, select, fill, tab, check, current } = studio(page);
  await current(0);
  if (testRetry) {
    const later = byId("pick").locator('option[value="1"]');
    assert.ok(await later.isDisabled());
    await fill("title", "Incomplete notice");
    await click("check");
    assert.equal(await byId("next").isVisible(), false);
    assert.equal((await progress(page)).completed, 0);
    await click("hint");
    await page.reload();
    await page.waitForSelector(".acFeature");
    await launch(page);
    await fill("title", "Coastal excursion");
    await check(0);
    await current(0);
    assert.equal((await progress(page)).completed, 0);
    assert.ok(await later.isDisabled());
  }
  await fill("title", testRetry ? "Forest excursion" : "Coastal excursion");
  await check(0);

  await click("title");
  await select("font", "Georgia");
  await select("size", "20");
  await select("colour", "Blue");
  await check(1);

  await click("title");
  await click("bold");
  await click("date");
  await click("italic");
  await click("deadline");
  await click("underline");
  await check(2);

  await click("title");
  await click("centre");
  await check(3);

  await click("title");
  await select("style", "Heading 1");
  await click("section");
  await select("style", "Heading 2");
  await check(4);

  await click("items");
  await click("bullets");
  await click("plan");
  await click("numbers");
  await check(5);

  await tab("Insert");
  await click("pictures");
  await click("coast");
  await fill("width", "8");
  await check(6);

  await tab("Review");
  await click("editor");
  await select("spelling", "permission");
  await select("grammar", "are");
  await click("apply");
  await check(7);

  assert.equal((await progress(page)).completed, 8);
  assert.equal(await passed(page), false);
  await tab("File");
  await fill("name", "Coastal excursion");
  await click("save");
  await click("check");
  assert.equal(await byId("next").isVisible(), false);
  assert.equal((await progress(page)).completed, 8);
  await click("export");
  await check(8);
  await page.waitForFunction(() => passedSkill(10));
  assert.equal((await progress(page)).completed, 9);
}

async function extensions(page) {
  const { click, select, fill, tab, check, current } = studio(page);
  await select("pick", "9");
  await click("deadline");
  await tab("Layout");
  await select("line", "1.5");
  await select("after", "8");
  await check(9);

  await tab("Insert");
  await click("table");
  await select("rows", "3");
  await select("cols", "2");
  await click("create-table");
  await fill("r1c1", "Bus");
  await fill("r1c2", "21");
  await click("check");
  assert.equal((await progress(page)).extensions[1], false);
  await fill("r1c2", "12");
  await check(10);

  await tab("Insert");
  await fill("header", "Year 7");
  await fill("footer", "Coastal excursion");
  await click("page-number");
  await check(11);

  await tab("Layout");
  await select("margins", "Narrow");
  await click("section");
  await click("break");
  await check(12);

  await tab("References");
  await click("toc");
  await check(13);

  await tab("Review");
  await click("track");
  await fill("deadline", "Return slips by Friday.");
  await fill("comment", "Can we confirm the date?");
  await click("post");
  await check(14);
  await current(0);
}

async function test() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({
      viewport: { width: 1024, height: 640 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(8500);
    page.setDefaultNavigationTimeout(45000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    let url = process.env.URL || "http://localhost:3000/";
    if (process.env.STANDALONE) {
      url = "http://localhost/Ctrl-Academy.html";
      await page.route(url, route => route.fulfill({
        path: path.resolve(__dirname, "../Ctrl-Academy.html"),
        contentType: "text/html; charset=utf-8",
      }));
      await page.context().setOffline(true);
    }
    await page.goto(url);
    await page.waitForSelector(".acFeature");
    await require("./prerequisites.cjs")(page, 10);
    await launch(page);
    const initial = await xp(page);
    await extensions(page);
    assert.equal(await passed(page), false);
    assert.equal(await xp(page), initial);
    assert.deepEqual((await progress(page)).extensions, Array(6).fill(true));
    await core(page, true);
    assert.ok(await passed(page));
    const earned = await xp(page);
    assert.ok(earned > initial);
    await page.reload();
    await page.waitForSelector(".acFeature");
    const saved = await progress(page);
    assert.equal(saved.completed, 9);
    assert.equal(saved.usedCoreHelp, true);
    assert.deepEqual(saved.extensions, Array(6).fill(true));
    assert.equal(await xp(page), earned);
    assert.deepEqual(errors, []);
    console.log("Word Studio passed all nine core tasks and six optional tasks, including retry, reload and XP checks.");
  } finally {
    await browser.close();
  }
}

module.exports = { core };
if (require.main === module) test().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
