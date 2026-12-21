// Student controls and cross-application evidence. Run from learn with
// URL=http://localhost:3000/ or STANDALONE=1 for the packaged student file.
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");
const prerequisites = require("./prerequisites.cjs");

const record = page => page.evaluate(() => progressBook().pptStudio);
const saved = page => page.evaluate(() => progressBook().shelf[12][0].deck);
const xp = page => page.evaluate(() => pathwayXP(state));
const claim = (name, votes) => "I recommend " + name + " because it led with " + votes + " votes.";

async function open(page, mission = 12) {
  await page.locator(".acNav button:has-text('Missions')").click();
  await page.locator(".acTabs button").nth(1).click();
  await page.locator('.acModule[data-skill="' + mission + '"]').click();
  await page.waitForSelector(mission === 12 ? "#pptStudio[open]" : "#excelStudio[open]");
}

function editor(page) {
  const app = page.locator("#pptStudio");
  const field = id => app.locator("#pq-" + id);
  const click = id => field(id).click();
  const set = (id, text) => field(id).fill(text);
  const select = (id, value) => field(id).selectOption(value);
  const cmd = name => app.locator('[data-p="' + name + '"]').click();
  const tab = name => app.locator('[data-p-tab="' + name + '"]').click();
  const slide = index => app.locator('[data-slide="' + index + '"]').click();
  async function current(index) {
    assert.equal(await field("pick").inputValue(), String(index), "PowerPoint task " + index);
  }
  async function reject(index) {
    await current(index);
    await click("check");
    assert.equal(await field("next").isVisible(), false, "Accepted invalid task " + index);
  }
  async function check(index) {
    await current(index);
    await click("check");
    assert.ok(await field("next").isVisible(),
      "PowerPoint task " + (index + 1) + " failed. " + await field("feedback").innerText());
    await click("next");
  }
  async function chart(index) {
    await slide(1);
    await tab("Insert");
    await cmd("chart");
    await app.locator('[data-source="' + index + '"]').click();
    await cmd("import");
  }
  async function plan(audience, purpose, title) {
    await select("audience", audience);
    await select("purpose", purpose);
    await set("title", title);
  }
  async function play() {
    await tab("Slide Show");
    await cmd("play");
  }
  return { app, field, click, set, select, cmd, tab, slide, current, reject, check, chart, plan, play };
}

// Also used in the full student journey after the student saves their own
// workbook. Only the isolated suite adds the retry, reload and invalid choices.
async function core(page, detailed = false) {
  const { app, field, click, set, select, cmd, tab, slide, current, reject, check, chart, plan, play } = editor(page);
  const shot = async name => {
    if (detailed && process.env.BQ_SCREENSHOTS)
      await page.screenshot({ path: path.join(process.env.BQ_SCREENSHOTS, name + ".png") });
  };
  const main = () => plan("school", "propose", "Which lunchtime club should we run?");
  await current(0);
  assert.ok(await field("pick").locator('option[value="1"]').isDisabled());
  await shot("pitch-title");
  if (detailed) {
    await reject(0);
    await click("hint");
  }
  await main();
  await check(0);
  if (detailed) {
    await current(0);
    assert.equal((await record(page)).completed, 0);
    await page.reload();
    await page.waitForSelector(".acFeature");
    await open(page);
    await current(0);
    assert.ok(await field("pick").locator('option[value="1"]').isDisabled());
    await main();
    await reject(0);
    await plan("students", "invite", "Which club would you join at lunch?");
    await check(0);
  }

  for (const [layout, title] of [["evidence", "Club votes"], ["action", "Our recommendation"]]) {
    await cmd("add");
    await select("layout", layout);
    await set("title", title);
  }
  await check(1);

  await slide(2);
  await cmd("up");
  await check(2);

  await slide(2);
  await set("text", "Meet at lunch\nInvite Year 7 students");
  await check(3);

  await tab("Design");
  await select("theme", "ocean");
  await select("size", "28");
  await check(4);

  await slide(2);
  await tab("Insert");
  await cmd("picture");
  await app.locator('[data-picture="lunch"]').click();
  await set("width", "36");
  await set("alt", "Sandwich and apple on a picnic blanket.");
  await shot("pitch-image");
  await check(5);

  if (detailed) {
    await chart(1);
    assert.match(await field("chart-data").innerText(), /Sport\s+12/);
    await reject(6);
    await click("reset");
  }
  await chart(0);
  assert.match(await field("chart-data").innerText(), /Music\s+12/);
  await shot("pitch");
  await check(6);

  await slide(2);
  if (detailed) {
    await set("text", claim("Sport", 12));
    await reject(7);
    await set("text", claim("Music", 11));
    await reject(7);
    await set("text", "I recommend Sport because Music led with 12 votes.");
    await reject(7);
  }
  await set("text", claim("Music", 12));
  await check(7);
  assert.equal((await record(page)).completed, 8);
  assert.equal(await page.evaluate(() => unlocked(13)), false);

  await play();
  await page.keyboard.press("ArrowRight");
  assert.match(await field("show").innerText(), /2\s*\/\s*3/);
  await shot("pitch-show");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await slide(1);
  await set("title", "Club votes");
  if (detailed) await reject(8);
  await click("save");
  await check(8);
  await page.waitForFunction(() => passedSkill(12));
  assert.equal((await record(page)).completed, 9);
  assert.equal(await page.evaluate(() => unlocked(13)), true);
  const transferred = (await saved(page)).slides[1].chart;
  assert.equal(transferred.winner, "Music");
  assert.equal(transferred.sample, false);
  assert.deepEqual(transferred.ranges, ["A2:A6", "D2:D6"]);
  assert.deepEqual(transferred.values, [11, 12, 8, 8, 6]);
}

async function extensions(page) {
  const { click, set, select, cmd, tab, slide, check, play } = editor(page);
  await select("pick", "9");
  await slide(1);
  await set("notes", "Explain how Music received 12 votes in our two classes.");
  await check(9);

  await slide(2);
  await tab("Review");
  await select("order", "title");
  await cmd("earlier");
  await select("order", "title");
  await cmd("earlier");
  await check(10);

  await slide(2);
  await tab("Arrange");
  await cmd("align");
  await cmd("distribute");
  await check(11);

  await slide(2);
  await tab("Insert");
  await select("crop", "square");
  await check(12);

  await slide(2);
  await tab("Insert");
  for (const label of ["Survey", "Compare", "Decide"]) {
    await cmd("shape");
    await set("shape", label);
  }
  await check(13);

  await slide(0);
  await tab("Insert");
  await select("target", "1");
  await set("link", "See the votes");
  await cmd("link");
  await play();
  await click("follow");
  await page.keyboard.press("Escape");
  await check(14);
  assert.deepEqual((await record(page)).extensions, Array(6).fill(true));
}

async function updateEvidence(page) {
  const previous = await saved(page);
  await open(page, 11);
  await page.click('#excelStudio [data-x-tab="File"]');
  await page.click('#excelStudio [data-x="reopen"]');
  assert.equal(await page.inputValue("#xq-pick"), "saved");
  await page.fill(".xg-name", "B2");
  await page.press(".xg-name", "Enter");
  await page.fill(".xg-formula", "10");
  await page.press(".xg-formula", "Enter");
  assert.equal(Number(await page.innerText('[data-cell="D2"]')), 15);
  await page.click("#xq-save");
  await page.click("#xq-exit");

  // The previous deck is a snapshot, so an edit in Excel must not silently
  // alter the student's conclusion or replace the chart already on the slide.
  assert.deepEqual(await saved(page), previous);
  await open(page);
  const { field, click, set, slide, tab, cmd, current } = editor(page);
  await current("saved");
  assert.ok(await field("version").isVisible(), "Earlier snapshot should show a warning");
  await slide(1);
  await tab("Insert");
  await cmd("refresh");
  assert.match(await field("chart-data").innerText(), /Sport\s+15/);
  assert.equal(await field("version").isVisible(), false);
  await slide(2);
  assert.equal(await field("text").inputValue(), claim("Music", 12));
  await click("save");
  assert.deepEqual(await saved(page), previous, "A stale recommendation must block saving");
  assert.ok(await field("feedback").isVisible());
  await set("text", claim("Sport", 15));
  await click("save");
  await click("exit");

  await page.reload();
  await page.waitForSelector(".acFeature");
  const updated = await saved(page);
  assert.equal(updated.slides[1].chart.winner, "Sport");
  assert.equal(updated.slides[1].chart.votes, 15);
  assert.ok(updated.slides[1].chart.version > previous.slides[1].chart.version);
  assert.deepEqual(updated.slides[1].chart.values, [15, 12, 8, 8, 6]);
  assert.equal(updated.slides[2].text, claim("Sport", 15));
  await open(page);
  await current("saved");
  await slide(2);
  assert.equal(await field("text").inputValue(), claim("Sport", 15));

  // Replaying a skill must not re-award XP or replace the corrected presentation.
  await field("pick").selectOption("0");
  const { plan, check } = editor(page);
  await plan("school", "propose", "Which lunchtime club should we run?");
  await check(0);
  await click("exit");
  assert.deepEqual(await saved(page), updated);
}

async function legacy(page) {
  const initial = await prerequisites(page, 13);
  const award = await page.evaluate(() => {
    const book = progressBook();
    book.runs["12test"] = { ...freshPC(12), i: 12, mode: "test", step: 1 };
    book.last = "12test";
    book.shelf = { 12: [{ id: 901, name: "Clubs.pptx", p: "docs", lessonDoc: true }] };
    save();
    return book.awards[0];
  });
  await page.reload();
  await page.waitForSelector(".acFeature");
  assert.equal(await xp(page), initial);
  assert.equal(await page.evaluate(() => progressBook().awards[0]), award);
  assert.equal(await page.evaluate(() => progressBook().shelf[12][0].name), "Clubs.pptx");
  assert.equal(await page.evaluate(() => progressBook().runs["12test"]), undefined);
  assert.equal(await page.evaluate(() => passedSkill(12) && unlocked(13)), true);
}

async function test() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const errors = [];
  async function start() {
    const page = await browser.newPage({
      viewport: { width: 1024, height: 640 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(8500);
    page.setDefaultNavigationTimeout(45000);
    page.on("pageerror", error => errors.push(error.message));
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
    return page;
  }
  try {
    const page = await start();
    const initial = await prerequisites(page, 12);
    await page.evaluate(() => {
      const book = progressBook();
      const workbook = ExcelTasks.start(8, false);
      workbook.cells.B2 = workbook.cells.B3 = "6";
      book.excelStudio = { completed: 9, extensions: Array(6).fill(false) };
      book.shelf = { 11: [{
        name: "Club votes.xlsx", id: 1101, p: "docs", lessonDoc: true, workbook, modified: Date.UTC(2026, 1, 9, 1, 30),
      }] };
      save();
    });
    await open(page);
    await core(page, true);
    const earned = await xp(page);
    assert.equal(earned, initial + 100);
    await page.reload();
    await page.waitForSelector(".acFeature");
    assert.equal((await record(page)).retries[0], 1);
    assert.equal((await record(page)).usedCoreHelp, true);
    const deck = await saved(page);
    assert.equal(deck.slides.length, 3);
    assert.equal(deck.slides[1].chart.votes, 12);
    assert.equal(deck.slides[2].text, claim("Music", 12));

    await open(page);
    const { current, click, cmd, tab, set, slide, field } = editor(page);
    await current("saved");
    await slide(2);
    await set("text", "Unsaved draft");
    await tab("File");
    await cmd("reopen");
    await slide(2);
    assert.equal(await field("text").inputValue(), claim("Music", 12));
    await extensions(page);
    await click("exit");
    assert.deepEqual(await saved(page), deck, "Optional work must not overwrite the completed deck");
    assert.equal(await xp(page), earned);
    await page.evaluate(() => openProgressReport());
    const details = page.locator("#prSkills12");
    if (!await details.isVisible()) await page.click('button[aria-controls="prSkills12"]');
    assert.match(await details.innerText(), /Independent after practice/);
    assert.equal(await details.locator(".prComplete").count(), 15);
    await page.click("#prBack");

    await updateEvidence(page);
    assert.equal(await xp(page), earned);
    assert.deepEqual((await record(page)).extensions, Array(6).fill(true));
    await legacy(await start());
    assert.deepEqual(errors, []);
    console.log("PowerPoint passed 9 core and 6 optional tasks, retry, reopening, revised Excel evidence, stale claims and prior credit.");
  } finally {
    await browser.close();
  }
}

module.exports = { core };
if (require.main === module) test().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
