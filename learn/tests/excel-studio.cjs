// End-to-end student controls. Only earlier mission credits are seeded.
// STANDALONE=1 runs this same suite from the offline student build.
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");
const prerequisites = require("./prerequisites.cjs");

const screenshot = async (page, name) => {
  if (process.env.BQ_SCREENSHOTS)
    await page.screenshot({path: path.join(process.env.BQ_SCREENSHOTS, name + ".png")});
};
const progress = page => page.evaluate(() => progressBook().excelStudio);
const passed = page => page.evaluate(() => passedSkill(11));
const xp = page => page.evaluate(() => pathwayXP(state));

async function launch(page) {
  await page.locator(".acNav button:has-text('Missions')").click();
  await page.locator(".acTabs button").nth(1).click();
  await page.locator('.acModule[data-skill="11"]').click();
  await page.waitForSelector("#excelStudio[open]");
}

function studio(page) {
  const app = page.locator("#excelStudio");
  const field = id => app.locator("#xq-" + id);
  const click = id => field(id).click();
  const command = name => app.locator('[data-x="' + name + '"]').click();
  const tab = name => app.locator('[data-x-tab="' + name + '"]').click();
  const cell = ref => app.locator('[data-cell="' + ref + '"]');
  const amount = async ref => Number(await cell(ref).innerText());
  async function enter(input, text) {
    await input.fill(text);
    await input.press("Enter");
  }
  const select = range => enter(app.locator(".xg-name"), range);
  async function edit(ref, raw) {
    await select(ref);
    await enter(app.locator(".xg-formula"), raw);
  }
  async function series(range) {
    await select(range);
    await command("fill");
  }
  async function chart(type, title, labels = "A2:A6", values = "D2:D6") {
    await tab("Insert");
    await command("chart");
    await app.locator("#xc-type").selectOption(type);
    await app.locator("#xc-labels").fill(labels);
    await app.locator("#xc-values").fill(values);
    await app.locator("#xc-title").fill(title);
    await app.locator("#xc-apply").click();
    await app.locator(".xc-plot svg").waitFor();
  }
  async function current(index) {
    assert.equal(await field("pick").inputValue(), String(index), "Excel step " + (index + 1));
  }
  async function reject(index) {
    await current(index);
    await click("check");
    assert.equal(await field("next").isVisible(), false, "Incorrect work accepted at " + (index + 1));
  }
  async function check(index) {
    await current(index);
    await click("check");
    assert.ok(await field("next").isVisible(),
      "Excel step " + (index + 1) + " failed. " + await field("feedback").innerText());
    await click("next");
  }
  return { app, field, click, command, tab, cell, amount, enter, select, edit, series, chart, current, reject, check };
}

// Reused by pathways.cjs from the Excel card, with no step or data injection.
async function core(page, testRetry = false) {
  const { app, field, click, command, tab, cell, amount, enter, select, edit, series, chart, current, reject, check } = studio(page);
  await current(0);
  assert.ok(await field("pick").locator('option[value="1"]').isDisabled());
  if (testRetry) await screenshot(page, "navigation");
  if (testRetry) await reject(0);
  await cell("B4").click();
  await select("A2:C6");
  assert.equal(await app.locator('td[aria-selected="true"]').count(), 15);
  await click("notes");
  await click("main");
  await click("rename");
  await enter(field("sheetname"), "Clubs");
  await check(0);

  await edit("B2", "99");
  await click("undo");
  await edit("B1", "7A");
  await edit("C1", "7B");
  await edit("B2", "3");
  await edit("C2", "5");
  await edit("C5", "5");
  await check(1);

  await tab("Home");
  await select("A1:D1");
  await command("bold");
  await command("autofit");
  await select("B2:C6");
  await field("format").selectOption("number");
  await select("G2");
  await field("format").selectOption("currency");
  assert.match(await cell("G2").innerText(), /\$/);
  await check(2);

  await edit("D2", "=B2+C2");
  await edit("E2", "=B2-C2");
  await edit("F2", "=D2*G2");
  await edit("H2", "=F2/D2");
  await check(3);

  await series("D2:D6");
  await series("F2:F6");
  assert.equal(await amount("D6"), 6);
  assert.equal(await amount("F6"), 5);
  await check(4);

  if (testRetry) {
    await click("hint");
    await edit("D7", "45");
    await edit("D8", "=AVERAGE(D2:D6)");
    await field("answer").selectOption("meaning");
    await reject(5); // A typed total cannot pass, even when correct.
    await page.reload();
    await page.waitForSelector(".acFeature");
    await launch(page);
    await current(5);
    assert.equal(await amount("D7"), 45);
    assert.equal(await amount("D8"), 9);
  }
  if (testRetry) {
    await tab("Formulas");
    await select("D7");
    await command("sum");
  } else await edit("D7", "=SUM(D2:D6)");
  await edit("D8", "=AVERAGE(D2:D6)");
  await field("answer").selectOption("meaning");
  await check(5);
  if (testRetry) {
    await current(5);
    assert.equal((await progress(page)).completed, 5);
    assert.ok(await field("pick").locator('option[value="6"]').isDisabled());
    await edit("C7", "=SUM(D2:D6)");
    await edit("C8", "=AVERAGE(D2:D6)");
    await field("answer").selectOption("meaning");
    await reject(5); // A replay of the original ranges is not the new goal.
    await edit("C7", "=SUM(C2:C6)");
    await edit("C8", "=AVERAGE(C2:C6)");
    await check(5);
  }

  await tab("Data");
  await select("A1:D6");
  if (testRetry) {
    // A corrected sort may legitimately reverse the order of tied totals.
    await field("column").selectOption("B");
    await command("sort");
    await reject(6);
    await field("column").selectOption("D");
  }
  await command("sort");
  assert.equal(await cell("A2").innerText(), "Sport");
  assert.equal(await cell("A3").innerText(), "Music");
  assert.equal(await amount("D2"), 12);
  await command("filter");
  assert.equal(await cell("A6").isVisible(), false);
  await command("clear");
  assert.ok(await cell("A6").isVisible());
  await check(6);

  await chart("column", "Club votes");
  await check(7);
  assert.equal((await progress(page)).completed, 8);
  assert.equal(await passed(page), false);
  const chartSummary = () => app.locator(".xc-plot svg").getAttribute("aria-label");
  assert.match(await chartSummary(), /Sport · 12, Music · 11/);
  await edit("B2", "6");
  await edit("B3", "6");
  assert.match(await chartSummary(), /Sport · 11, Music · 12/);
  await field("answer").selectOption("Music");
  if (testRetry) await screenshot(page, "chart");
  assert.equal(await amount("D2"), 11);
  assert.equal(await amount("D3"), 12);
  assert.equal(await amount("D7"), 45);
  assert.equal(await amount("D8"), 9);
  if (testRetry) await reject(8); // An unsaved correction is incomplete.
  await click("save");
  await check(8);
  await page.waitForFunction(() => passedSkill(11));
  assert.equal((await progress(page)).completed, 9);
  assert.equal(await page.evaluate(() => unlocked(12)), true);
}

async function extensions(page) {
  const { field, click, command, tab, cell, select, edit, series, chart, current, reject, check } = studio(page);
  await field("pick").selectOption("9");
  for (const [offset, fn] of ["MIN", "MAX", "MEDIAN", "MODE.SNGL"].entries())
    await edit("D" + (9 + offset), "=" + fn + "(D2:D6)");
  await edit("D13", "=D10-D9");
  await check(9);

  await edit("E2", "=D2/$D$7");
  await series("E2:E6");
  await select("E2:E6");
  await field("format").selectOption("percent");
  assert.match(await cell("E6").innerText(), /%/);
  await check(10);

  await select("D2:D6");
  await field("threshold").fill("10");
  await command("highlight");
  await check(11);

  await edit("E2", '=IF(D2>=10,"Yes","No")');
  await series("E2:E6");
  await check(12);

  await tab("Data");
  await select("E2:E6");
  await field("options").fill("Yes,No");
  await command("validate");
  await cell("E2").locator("select").selectOption("Yes");
  await check(13);

  await reject(14);
  await click("steps");
  await chart("pie", "Vote share");
  await check(14);
  await current(14);
  assert.equal((await progress(page)).extensions[5], false);
  await chart("scatter", "Practice and points", "B2:B6", "C2:C6");
  await check(14);
  assert.deepEqual((await progress(page)).extensions, Array(6).fill(true));
}

async function verifySaved(page) {
  const file = await page.evaluate(() => {
    const [file] = progressBook().shelf[11];
    const book = file.workbook;
    return {
      name: file.name, title: book.chart.title, type: book.chart.type,
      labels: book.chart.labels, values: book.chart.values, formula: book.cells.D7,
      series: ExcelEngine.chartData(book), mean: ExcelEngine.value(book, "D8"),
    };
  });
  assert.equal(file.name, "Club votes.xlsx");
  assert.equal(file.type, "column");
  assert.equal(file.title, "Club votes");
  assert.equal(file.labels, "A2:A6");
  assert.equal(file.values, "D2:D6");
  assert.equal(file.formula, "=SUM(D2:D6)");
  assert.deepEqual(file.series.labels.slice(0, 2), ["Sport", "Music"]);
  assert.deepEqual(file.series.values, [11, 12, 8, 8, 6]);
  assert.equal(file.mean, 9);
}

// This second profile resembles the pre-studio Excel mission, including a
// passed lesson that the student had begun replaying on the practice PC.
async function legacy(page) {
  await prerequisites(page, 12);
  const before = await page.evaluate(() => {
    const b = progressBook();
    b.runs["11test"] = { ...freshPC(11), i: 11, mode: "test", step: 2 };
    b.last = "11test";
    b.shelf = { 11: [{ name: "Clubs.xlsx", id: 900, p: "docs", lessonDoc: true }] };
    save();
    return { award: b.awards[0], xp: pathwayXP(state) };
  });
  await page.reload();
  await page.waitForSelector(".acFeature");
  assert.equal(await passed(page), true);
  assert.equal(await xp(page), before.xp);
  assert.equal(await page.evaluate(() => progressBook().awards[0]), before.award);
  assert.equal(await page.evaluate(() => progressBook().shelf[11][0].name), "Clubs.xlsx");
  assert.equal(await page.evaluate(() => progressBook().runs["11test"]), undefined);
  assert.equal(await page.evaluate(() => unlocked(12)), true);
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
    const initial = await prerequisites(page, 11);
    await launch(page);
    await core(page, true);
    const earned = await xp(page);
    assert.equal(earned, initial + 100);
    await page.reload();
    await page.waitForSelector(".acFeature");
    assert.equal((await progress(page)).usedCoreHelp, true);
    assert.equal((await progress(page)).retries[5], 1);
    assert.equal(await xp(page), earned);
    await verifySaved(page);

    await launch(page);
    const { tab, command, edit, amount, click, field, check } = studio(page);
    await tab("File");
    await command("reopen");
    assert.equal(await amount("D3"), 12);
    await edit("B3", "7");
    assert.equal(await amount("D3"), 13);
    assert.equal(await amount("D7"), 46);
    assert.equal(await amount("D8"), 9.2);
    await tab("File");
    await command("reopen");
    assert.equal(await amount("D3"), 12);
    assert.equal(await amount("D7"), 45);
    await extensions(page);
    assert.equal((await progress(page)).retries[14], 1);
    assert.equal(await xp(page), earned);
    await verifySaved(page);
    await click("exit");
    await page.evaluate(() => openProgressReport());
    const details = page.locator('#prSkills11');
    if (!await details.isVisible()) await page.locator('button[aria-controls="prSkills11"]').click();
    assert.match(await details.innerText(), /Independent after practice/);
    await page.emulateMedia({media:"print"});
    assert.ok(await details.isVisible());
    await page.emulateMedia({media:"screen"});
    await page.click("#prBack");
    await launch(page);
    await field("pick").selectOption("8");
    await edit("B2", "6");
    await edit("B3", "6");
    await field("answer").selectOption("Music");
    await click("save");
    await check(8);
    assert.equal(await xp(page), earned);
    await page.reload();
    await page.waitForSelector(".acFeature");
    assert.deepEqual((await progress(page)).extensions, Array(6).fill(true));
    assert.equal(await xp(page), earned);
    // Edit a reopened file and persist it independently of replay or XP.
    await launch(page);
    await tab("File");
    await command("reopen");
    assert.equal(await field("pick").inputValue(), "saved");
    await edit("C2", "10");
    await click("save");
    await click("exit");
    await page.reload();
    await launch(page);
    await tab("File");
    await command("reopen");
    assert.equal(await amount("D7"), 50);
    assert.equal(await amount("D8"), 10);
    assert.equal(await xp(page), earned);
    await legacy(await start());
    assert.deepEqual(errors, []);
    console.log("Excel Studio passed 9 core and 6 optional tasks, independent retry, reload, saved formulas, chart, legacy credit and XP checks.");
  } finally {
    await browser.close();
  }
}

module.exports = { core };
if (require.main === module) test().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
