// Use the visible desktop controls for every action. The fixtures unlock only
// earlier missions and the two bridge activities covered by phase1-browser.
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");
const prerequisites = require("./prerequisites.cjs");

const run = page => page.evaluate(() => projectStudio.current());
const xp = page => page.evaluate(() => pathwayXP(state));
const studio = page => page.locator("#projectStudio[open]");
const control = (page, key) => studio(page).locator("#project-" + key);
const desk = (page, key) => studio(page).locator("#projectDesk #wd-" + key);
const item = (page, key, value) => studio(page).locator('#projectDesk [data-wd-' + key + '="' + value + '"]');

async function capture(page, name) {
  if (require.main === module && process.env.BQ_SCREENSHOTS && !process.env.STANDALONE)
    await page.screenshot({path:path.join(process.env.BQ_SCREENSHOTS, "workflow-" + name + ".png")});
}

async function launch(page, id) {
  await page.locator(".acNav button:has-text('Missions')").click();
  await page.locator(".acTabs button").nth(id === 9 ? 1 : 2).click();
  await page.locator('.acModule[data-skill="' + id + '"]').click();
  await studio(page).waitFor();
  assert.equal((await run(page)).id, id);
}

async function reject(page, reason) {
  const before = await run(page);
  await control(page, "check").click();
  assert.equal(await control(page, "next").isVisible(), false, reason);
  assert.ok(await control(page, "feedback").isVisible(), "Missing feedback for " + reason);
  assert.equal((await run(page)).index, before.index);
  assert.equal(await page.evaluate(id => passedSkill(id), before.id), false);
}

async function advance(page) {
  const {id, index} = await run(page);
  await control(page, "check").click();
  assert.ok(await control(page, "next").isVisible(),
    "Mission " + id + " task " + index + " failed. " + (await control(page, "feedback").allTextContents()).join(" "));
  await control(page, "next").click();
}

async function switchTo(page, app) {
  if ((await run(page)).app !== app) await item(page, "app", app).click();
  assert.equal((await run(page)).app, app);
}

async function search(page, t, screen = false) {
  await switchTo(page, "files");
  await desk(page, "query").fill(t.fileName.replace(/\.pdf$/i, ""));
  await desk(page, "type").selectOption("PDF");
  await item(page, "file", t.file).click();
  if (screen) await capture(page, "search");
}

async function recover(page, t) {
  await switchTo(page, "edge");
  await desk(page, "recent").click();
  await item(page, "restore", t.tab).click();
}

async function compare(page, t) {
  await switchTo(page, "edge");
  if (!(await run(page)).split) await desk(page, "split").click();
  await desk(page, "time").fill(t.time);
}

async function saveNote(page, t) {
  await desk(page, "name").fill(t.name);
  await desk(page, "folder").selectOption(t.folder);
  await desk(page, "save").click();
}

async function reload(page, id) {
  const before = await run(page);
  await page.reload();
  await page.waitForSelector(".acFeature");
  await launch(page, id);
  const after = await run(page);
  for (const key of ["index", "seed", "target", "file", "tabs", "note", "saved"])
    assert.deepEqual(after[key], before[key], "Lost " + key + " on reload");
}

async function workflow(page, index, extraChecks) {
  const r = await run(page), t = r.target;
  assert.equal(r.index, index);
  switch (index) {
    case 2:
      await search(page, t, true);
      break;
    case 3:
      await switchTo(page, "note");
      break;
    case 4:
      await switchTo(page, "edge");
      await item(page, "tab", t.earlier).click();
      break;
    case 5:
      await recover(page, t);
      break;
    case 6:
      await compare(page, t);
      await capture(page, "tabs");
      if (extraChecks) {
        await desk(page, "time").fill(t.oldTime);
        await reject(page, "earlier notice");
        await desk(page, "time").fill(t.time);
      }
      break;
    case 7:
      await switchTo(page, "edge");
      if ((await run(page)).tab !== t.tab) await item(page, "tab", t.tab).click();
      await desk(page, "copy-time").click();
      await switchTo(page, "note");
      if (extraChecks) {
        await desk(page, "rich").click();
        await reject(page, "pasted styles");
        await desk(page, "note").fill("");
      }
      await desk(page, "plain").click();
      break;
    case 8:
      await switchTo(page, "note");
      await saveNote(page, t);
      if (extraChecks) {
        await reject(page, "note saved but not reopened");
        await reload(page, 9);
      }
      await desk(page, "reopen").click();
      assert.ok((await run(page)).saved.note.includes(t.time));
      await capture(page, "note");
      break;
    default:
      throw new Error("Unexpected desktop task " + index);
  }
  await advance(page);
}

async function extensions(page) {
  for (let index = 9; index <= 14; index++) {
    await control(page, "case").selectOption(String(index));
    const r = await run(page), t = r.target;
    assert.equal(r.index, index);
    switch (index) {
      case 9:
        await switchTo(page, "edge");
        await item(page, "tab", t.tab).click();
        await desk(page, "pin").click();
        break;
      case 10:
        await switchTo(page, "edge");
        for (const tab of r.tabs) {
          await item(page, "tab", tab.id).click();
          await desk(page, "group").fill(tab.subject);
          await desk(page, "assign").click();
        }
        break;
      case 11:
        await switchTo(page, "edge");
        await desk(page, "recent").click();
        await item(page, "restore-group", t.subject).click();
        break;
      case 12:
        await switchTo(page, "note");
        await desk(page, "history").click();
        await item(page, "item", r.history.indexOf(t.fact)).click();
        break;
      case 13: {
        await switchTo(page, "edge");
        const width = desk(page, "width");
        const step = Number(await width.getAttribute("step")) || 1;
        for (let i = r.width; i < t.width; i += step) await width.press("ArrowRight");
        break;
      }
      case 14:
        await item(page, "app", "note").press("Enter");
        break;
    }
    await advance(page);
    assert.equal((await run(page)).index, 2);
    assert.equal(await page.evaluate(() => passedSkill(9)), false);
  }
}

async function mastery(page, extraChecks) {
  const r = await run(page), t = r.target;
  assert.equal(r.index, 0);
  await desk(page, "plan").selectOption("note");
  await desk(page, "planFile").selectOption(t.file);
  await desk(page, "planTab").selectOption(t.tab);
  await search(page, t);
  await switchTo(page, "edge");
  await item(page, "tab", t.tab).click();
  assert.ok((await run(page)).interrupted);
  await recover(page, t);
  assert.ok((await run(page)).recovered);
  await compare(page, t);
  await switchTo(page, "note");
  if (extraChecks) {
    await desk(page, "note").fill(t.fact + " Meet at " + t.oldTime + ".");
    await saveNote(page, t);
    await desk(page, "reopen").click();
    await reject(page, "uncited note using the old time");
  }
  const body = t.fact + " Meet at " + t.time + ".";
  const note = extraChecks ? body + "\n\nSources\n• " + t.fileName + "\n• " + t.tabTitle
    : body + " " + t.fileName + " " + t.tabTitle;
  if (extraChecks) {
    await desk(page, "note").fill(body);
    for (const source of [t.fileName, t.tabTitle]) {
      await desk(page, "cite").click();
      await item(page, "cite", source).click();
    }
  } else await desk(page, "note").fill(note);
  await saveNote(page, t);
  await desk(page, "reopen").click();
  assert.equal((await run(page)).saved.note, note);
  await capture(page, "mastery");
  await advance(page);
}

// Called by the end-to-end pathway test after the mission card is opened.
async function core(page, id, extraChecks = false) {
  await studio(page).waitFor();
  assert.equal((await run(page)).id, id);
  if (id === 9) {
    if (extraChecks) {
      await extensions(page);
      await reject(page, "empty search");
      const first = await run(page);
      await control(page, "hint").click();
      await workflow(page, 2, false);
      const retry = await run(page);
      assert.equal(retry.index, 2);
      assert.notEqual(retry.target.fileName, first.target.fileName);
      assert.equal(await page.evaluate(() => passedSkill(9) || unlocked(10)), false);
    }
    const excursion = (await run(page)).target;
    for (let index = 2; index <= 8; index++) {
      assert.deepEqual((await run(page)).target, excursion, "The same outing must continue after a retry");
      await workflow(page, index, extraChecks);
    }
  } else {
    assert.equal(id, 22);
    await mastery(page, extraChecks);
  }
  await studio(page).waitFor({state:"hidden"});
  await page.waitForFunction(id => passedSkill(id), id);
}

async function test() {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM});
  const page = await browser.newPage({viewport:{width:1024,height:640}, reducedMotion:"reduce"});
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(8500);
  page.setDefaultNavigationTimeout(45000);
  const offline = !!process.env.STANDALONE;
  try {
    let url = process.env.URL || "http://localhost:3000/";
    if (offline) {
      url = "http://localhost/Ctrl-Academy.html";
      await page.route(url, route => route.fulfill({
        path:path.resolve(__dirname, "../Ctrl-Academy.html"), contentType:"text/html; charset=utf-8",
      }));
      await page.context().setOffline(true);
    }
    await page.goto(url);
    await page.waitForSelector(".acFeature");
    for (const id of [9, 22]) {
      const before = await prerequisites(page, id);
      await launch(page, id);
      await core(page, id, !offline);
      const results = await page.evaluate(id => projectStudio.evidence(progressBook(), id), id);
      assert.equal(results.length, 15);
      assert.ok(results.slice(0, 9).every(row => row.passed && !row.optional));
      assert.ok(results.slice(9).every(row => row.optional && row.passed === (id === 9 && !offline)));
      assert.equal(await xp(page), before + 100);
      if (id === 9) assert.ok(await page.evaluate(() => unlocked(10)));
      else assert.ok(await page.evaluate(() => certified(2)));
      if (!offline && id === 9) {
        assert.equal(results[2].retries, 1);
        await launch(page, id);
        assert.equal((await run(page)).index, 2);
        await control(page, "exit").click();
        assert.equal(await xp(page), before + 100);
      }
    }
    assert.deepEqual(errors, []);
    console.log(offline ? "Offline desktop lessons passed." :
      "Desktop lessons passed clean paste, changed retry, six extensions, reload, cited note, recovery, certificates and XP.");
  } catch (e) {
    console.error(errors, await studio(page).allTextContents()
      .then(list => list.join(" ").replace(/\s+/g," ").slice(0, 850)));
    await capture(page, "failure");
    throw e;
  } finally {
    await browser.close();
  }
}

module.exports = {core};
if (require.main === module) test().catch(error => { console.error(error); process.exitCode = 1; });
