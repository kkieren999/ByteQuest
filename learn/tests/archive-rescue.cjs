// Exercise the same Explorer controls as a student. The isolated runner seeds
// prerequisite credits only. pathways.cjs instead starts at the real card.
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");
const prerequisites = require("./prerequisites.cjs");

const current = page => page.evaluate(() => projectStudio.current());
const savedResult = page => page.evaluate(() => progressBook().projects[18].result);
const xp = page => page.evaluate(() => pathwayXP(state));
const results = page => page.evaluate(() => skillProgress.rows(progressBook(), 18));
const project = (page, id) => page.locator("#projectStudio #project-" + id);
const file = (run, id) => run.files.find(f => f.id === id);

async function capture(page, name) {
  if (process.env.BQ_SCREENSHOTS && require.main === module)
    await page.screenshot({path:path.join(process.env.BQ_SCREENSHOTS, "archive-" + name + ".png")});
}

async function launch(page) {
  await page.locator(".acNav button:has-text('Missions')").click();
  await page.locator(".acTabs button").nth(2).click();
  await page.locator('.acModule[data-skill="18"]').click();
  await page.waitForSelector("#projectStudio[open] #projectDesk .ar-window");
}

function explorer(page) {
  const desk = page.locator("#projectDesk");
  const cmd = key => desk.locator('[data-ar="' + key + '"]:enabled').click();
  const go = key => desk.locator('[data-ar-go="' + key + '"]').click();
  const row = key => desk.locator('[data-ar-id="' + key + '"]');
  const open = key => row(key).dblclick();
  async function rename(key, name, duplicate = false) {
    await row(key).click();
    await cmd("rename");
    const field = desk.locator("#ar-name");
    if (duplicate) {
      await field.fill("Field report draft.docx");
      await field.press("Enter");
      assert.match(await desk.locator(".ar-edit .ar-error").innerText(), /name/i);
    }
    await field.fill(name);
    await field.press("Enter");
    await field.waitFor({state:"hidden"});
  }
  async function read(key, shot) {
    await row(key).click();
    await cmd("open");
    await desk.locator("[data-ar=close]").waitFor();
    const contents = await desk.locator(".ar-paper").innerText();
    if (shot) await capture(page, shot);
    await cmd("close");
    return contents;
  }
  async function target(run) {
    await go(run.target.split("t")[0]);
    await open(run.target);
  }
  return {desk, cmd, go, row, open, rename, read, target};
}

async function reject(page, reason) {
  await project(page, "check").click();
  assert.equal(await project(page, "next").isVisible(), false, reason);
  assert.ok(await project(page, "feedback").isVisible(), "Missing feedback for " + reason);
}

async function submit(page, run) {
  await project(page, "check").click();
  assert.ok(await project(page, "next").isVisible(),
    "Archive rescue case " + run.v + " failed. " + (await project(page, "feedback").allTextContents()).join(" "));
  await project(page, "next").click();
}

async function rescue(page, extended = false) {
  await page.waitForSelector("#projectStudio[open] #projectDesk .ar-window");
  const run = await current(page);
  const {desk, cmd, go, row, open, rename, read, target} = explorer(page);
  const subject = run.target.split("t")[0];
  if (extended) {
    await capture(page, "brief");
    await reject(page, "empty submission");
    await project(page, "hint").click();
    const search = desk.locator("#ar-search");
    await search.fill("report");
    await search.press("Enter");
    assert.equal(await desk.locator("[data-ar-id]").count(), 3);
    assert.ok(!(await read("decoy")).includes(run.clue));
    await cmd("clear");
  }
  // Follow the actual OneDrive tree. An empty practice profile must get
  // the same 2026 school folders as an existing OneDrive learner.
  await go("down");
  await go("od");
  assert.match(await row("year").innerText(), /2026/);
  await open("year");
  for (let i = 0; i < 7; i++) assert.equal(await row("s" + i).count(), 1);
  assert.ok((await row(subject).innerText()).includes(run.subject));
  await open(subject);
  for (const term of [1,2,3,4])
    assert.ok((await row(subject + "t" + term).innerText()).includes("Term " + term));
  await open(run.target);
  assert.ok(!(await read("older")).includes(run.clue));
  await rename("older", "Field report draft.docx");
  await go("bin");
  if (run.v === 4) {
    await target(run);
    await row("older").click();
    await cmd("history");
  } else {
    await row(run.v === 2 ? "bundle" : "report").click();
  }
  await cmd("restore");
  const recovered = await current(page);
  assert.ok(recovered.restored);
  assert.equal(file(recovered, "report").p, run.source);
  assert.equal(file(recovered, "older").text, file(run, "older").text);
  if (extended) {
    await reject(page, "restored but not yet filed");
    await page.reload();
    await page.waitForSelector(".acFeature");
    await launch(page);
    const resumed = await current(page);
    assert.equal(resumed.seed, run.seed);
    assert.equal(resumed.restored, true);
    assert.deepEqual(resumed.files, recovered.files);
  }

  await go("down");
  if (run.v === 2) await open("bundle");
  const contents = await read("report", extended ? "file" : null);
  assert.ok(contents.includes(run.clue) && contents.includes(run.date));
  await row("report").click();
  if (run.v === 6) await row("report").press("Control+x");
  else await cmd("cut");
  await target(run);
  await cmd("paste");
  if (run.v === 6) {
    const interrupted = await current(page);
    assert.ok(interrupted.interrupted);
    assert.equal(file(interrupted, "report").p, run.source);
    await reject(page, "interrupted move");
    // Locate the original before retrying. Revisit both paths afterwards.
    await go("down");
    await row("report").click();
    await cmd("cut");
    await target(run);
    await cmd("paste");
    await go("down");
    assert.equal(await row("report").count(), 0);
    await target(run);
  }
  if (run.v === 5) {
    assert.equal((await current(page)).sync, "conflict");
    await capture(page, "conflict");
    await cmd("keep");
  }
  await rename("report", "Field report latest.docx", extended);
  if (extended) await reject(page, "unconfirmed sync");
  await cmd("sync");
  assert.equal((await current(page)).sync, "synced");
  if (extended) await reject(page, "latest not reopened at destination");
  assert.ok((await read("report")).includes(run.clue));
  if (extended) await capture(page, "restored");
  const verified = await current(page);
  assert.ok(verified.verified);
  for (const id of ["older", "report"]) {
    assert.equal(file(verified, id).p, run.target);
    assert.equal(file(verified, id).text, file(run, id).text);
  }
  assert.notEqual(file(verified, "older").name, file(verified, "report").name);
  await submit(page, run);
  return run;
}

async function core(page) {
  const run = await rescue(page);
  assert.equal(run.v, 0);
  const previous = await page.evaluate(() => progressBook().driveStudio?.[4]);
  if (previous?.done) {
    assert.ok(run.carry);
    assert.deepEqual(run.folders, previous.folders);
  }
  await page.waitForSelector("#projectStudio[open]", {state:"hidden"});
  await page.waitForFunction(() => passedSkill(18));
  const saved = await savedResult(page);
  assert.equal(saved.folder, run.target);
  assert.equal(saved.sync, "synced");
  assert.equal(saved.files.length, 2);
  assert.equal(file(saved, "older").text, file(run, "older").text);
  assert.equal(file(saved, "report").text, file(run, "report").text);
}

async function journey(page) {
  const initial = await prerequisites(page, 18);
  const certificate = await page.evaluate(() => progressBook().awards[1]);
  await launch(page);
  const first = await rescue(page, true);
  assert.equal(await page.evaluate(() => passedSkill(18)), false);
  assert.equal(await page.evaluate(() => unlocked(19)), false);
  const retry = await current(page);
  assert.notEqual(retry.seed, first.seed);
  assert.notEqual(retry.target, first.target);
  assert.notEqual(retry.clue, first.clue);
  assert.equal(retry.restored, false);
  await core(page);
  assert.equal(await xp(page), initial + 100);
  assert.ok(await page.evaluate(() => unlocked(19)));
  assert.equal(await page.evaluate(() => progressBook().awards[1]), certificate);

  await launch(page);
  const original = await savedResult(page);
  const cases = process.env.STANDALONE ? [6] : [1,2,3,4,5,6];
  for (const v of cases) {
    await project(page, "case").selectOption(String(v));
    const run = await rescue(page);
    assert.equal(run.v, v);
    assert.equal((await current(page)).v, 0);
    assert.equal(await xp(page), initial + 100);
  }
  await project(page, "exit").click();
  await page.reload();
  await page.waitForSelector(".acFeature");
  assert.deepEqual(await savedResult(page), original, "Optional cases must preserve the main result");
  const rows = await results(page);
  assert.equal(rows.length, 15);
  assert.ok(rows.slice(0, 9).every(row => row.passed && !row.optional && row.retries === 1));
  for (const v of cases) assert.ok(rows[8 + v].passed && rows[8 + v].optional);
  await launch(page);
  await core(page);
  assert.equal(await xp(page), initial + 100);
  assert.deepEqual(await results(page), rows);
}

async function test() {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM});
  const page = await browser.newPage({viewport:{width:1024,height:640}, reducedMotion:"reduce"});
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.setDefaultTimeout(8500);
  page.setDefaultNavigationTimeout(45000);
  try {
    let url = process.env.URL || "http://localhost:3000/";
    if (process.env.STANDALONE) {
      url = "http://localhost/Ctrl-Academy.html";
      await page.route(url, route => route.fulfill({
        path:path.resolve(__dirname, "../Ctrl-Academy.html"),
        contentType:"text/html; charset=utf-8",
      }));
      await page.context().setOffline(true);
    }
    await page.goto(url);
    await page.waitForSelector(".acFeature");
    await journey(page);
    assert.deepEqual(errors, []);
    console.log("Archive rescue passed recovery, filing, sync, verification, retry, resume, optional cases and replay.");
  } catch (error) {
    console.error(errors, (await page.locator("#projectStudio").allTextContents())
      .join(" ").replace(/\s+/g, " ").slice(0, 950));
    await capture(page, "failure");
    throw error;
  } finally {
    await browser.close();
  }
}

module.exports = {core};
if (require.main === module) test().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
