// Drive both connected challenges through the student controls. The only
// injected progress is for prerequisite missions in the isolated test suite.
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");
const prerequisites = require("./prerequisites.cjs");

const dc = (page, id) => page.locator("#dataChallenge #dc-" + id);
const current = page => page.evaluate(() => dataChallenge.current());
const attempt = page => page.evaluate(() => dataChallenge.attempt());
const passed = (page, id) => page.evaluate(id => passedSkill(id), id);
const xp = page => page.evaluate(() => pathwayXP(state));

async function capture(page, name) {
  if (process.env.BQ_SCREENSHOTS && require.main === module)
    await page.screenshot({path:path.join(process.env.BQ_SCREENSHOTS, "challenge-" + name + ".png")});
}

async function launch(page, id) {
  await page.locator(".acNav button:has-text('Missions')").click();
  await page.locator(".acTabs button").nth(id === 17 ? 1 : 2).click();
  await page.locator('.acModule[data-skill="' + id + '"]').click();
  await page.waitForSelector("#dataChallenge[open]");
}

async function begin(page, id, variation = 0) {
  await page.waitForSelector("#dataChallenge[open]");
  if (variation) await dc(page, "variation").selectOption(String(variation));
  const c = await current(page);
  assert.equal(c.id, id);
  assert.equal(c.variation, variation);
  await dc(page, "source").selectOption("latest");
  if (id === 17) {
    await dc(page, "folder").selectOption("Health and PE / Term 3");
  } else {
    await dc(page, "old").selectOption(c.oldWinner);
    await dc(page, "score").fill(String(c.oldTotal));
  }
  if (!c.seed && !variation) await capture(page, id === 17 ? "brief" : "investigation");
  await dc(page, "start").click();
  if (id === 17 && !c.seed && !variation) await capture(page, "workspace");
  return c;
}

async function workbook(page, c, changeChart = false) {
  await dc(page, "excel").click();
  const excel = page.locator("#excelStudio[open]");
  const cell = ref => excel.locator('[data-cell="' + ref + '"]');
  async function enter(selector, value) {
    const control = excel.locator(selector);
    await control.fill(String(value));
    await control.press("Enter");
  }
  async function edit(ref, value) {
    await enter(".xg-name", ref);
    await enter(".xg-formula", value);
  }
  // Compare the real worksheet with the official score sheet. Preserve every
  // valid score and formula, including outliers and an already correct book.
  for (const [i, [, b, d]] of c.rows.entries()) {
    const row = i + 2;
    for (const [col, value] of [["B", b], ["C", d]]) {
      if (Number(await cell(col + row).innerText()) !== value) await edit(col + row, value);
    }
    if (c.id === 19 && Number(await cell("D" + row).innerText()) !== b + d)
      await edit("D" + row, "=SUM(B" + row + ":C" + row + ")");
  }
  if (c.id === 17) {
    if (!changeChart) {
      await edit("D2", "=B2+C2");
      await enter(".xg-name", "D2:D6");
      await excel.locator("[data-x=fill]").click();
    }
    await excel.locator("[data-x-tab=Insert]").click();
    await excel.locator("[data-x=chart]").click();
    await excel.locator("#xc-type").selectOption(changeChart ? "bar" : "column");
    await excel.locator("#xc-labels").fill("A2:A6");
    await excel.locator("#xc-values").fill("D2:D6");
    await excel.locator("#xc-title").fill("Wellbeing Day votes");
    await excel.locator("#xc-apply").click();
  }
  if (c.id === 19 && c.variation === 5) {
    await edit("E2", "=D2/$D$7");
    await enter(".xg-name", "E2:E6");
    await excel.locator("[data-x=fill]").click();
    await enter(".xg-name", "E2:E6");
    await excel.locator("#xq-format").selectOption("percent");
    assert.match(await cell("E6").innerText(), /%/);
  }
  await excel.locator(".xc-plot svg").waitFor();
  for (const [i, [, b, d]] of c.rows.entries())
    assert.equal(Number(await cell("D" + (i + 2)).innerText()), b + d);
  if (!changeChart && c.id === 19 && !c.variation) await capture(page, "excel");
  await excel.locator("#xq-save").click();
  await excel.locator("#xq-exit").click();
}

function statement(c) {
  const [winner] = c.winners;
  if (c.id === 17 && c.variation === 3)
    return c.winners.join(" and ") + " tied with " + c.total + " votes each. I suggest a run-off.";
  if (c.id === 17) return "I recommend " + winner + " because it led with " + c.total + " votes.";
  const impact = winner === c.oldWinner ? "stayed the same" : "changed";
  return "Originally " + c.oldWinner + " led with " + c.oldTotal + " points. Now " +
    winner + " wins with " + c.total + " points. The winner " + impact + ".";
}

async function deck(page, c, refresh = false) {
  await dc(page, "ppt").click();
  const ppt = page.locator("#pptStudio[open]");
  await ppt.locator('[data-slide="0"]').click();
  await ppt.locator("[data-p-tab=Insert]").click();
  if (refresh) {
    assert.ok(await ppt.locator("#pq-version").isVisible());
    await ppt.locator("[data-p=refresh]").click();
  } else {
    await ppt.locator("[data-p=chart]").click();
    await ppt.locator('[data-source="0"]').click();
    await ppt.locator("[data-p=import]").click();
  }
  assert.equal(await ppt.locator("#pq-version").isVisible(), false);
  const labels = await ppt.locator("#pq-chart-data").innerText();
  for (const [name, a, b] of c.rows) assert.ok(labels.includes(name + " " + (a + b)), labels);
  if (c.id === 17 && c.variation === 5)
    await ppt.locator("#pq-notes").fill(c.winners[0] + " received the most votes with " + c.total + " votes.");
  await ppt.locator('[data-slide="1"]').click();
  await ppt.locator("#pq-text").fill(statement(c));
  if (c.id === 19 && !c.variation) await capture(page, "slides");
  await ppt.locator("#pq-save").click();
  await ppt.locator("#pq-exit").click();
}

async function deliver(page, c, revise = false, access = "attachment") {
  await dc(page, "mail").click();
  const field = id => page.locator("#challengeMail #" + id);
  if (revise) {
    await field("cm-revise").click();
    await field("removeAttach").click();
  } else {
    await field("outlookNew").click();
    await field("ws-to").fill(c.variation === 1 ? "council@school.example" : "coordinator@school.example");
    await field("ws-subject").fill("Wellbeing Day proposal");
    await field("ws-body").fill(c.variation === 2
      ? "Hello, please review my linked slides for Wellbeing Day. Thank you."
      : "Hello, please review my attached presentation for Wellbeing Day. Thank you.");
  }
  await field("mailAttach").click();
  await field("cm-file").selectOption(c.deckName);
  await field("cm-access").selectOption(access);
  await field("cm-add").click();
  if (revise && access === "attachment" && !c.seed) await capture(page, "mail");
  await field("owSend").click();
  await field("cm-revise").waitFor();
  await field("cm-back").click();
}

async function finish(page, c, shouldPass = true) {
  await dc(page, "check").click();
  assert.ok(await dc(page, "next").isVisible(),
    "Mission " + c.id + ", case " + c.variation + " failed. " + (await dc(page, "errors").allTextContents()).join(" "));
  await dc(page, "next").click();
  if (shouldPass) await page.waitForFunction(id => passedSkill(id), c.id);
}

async function reject(page, c, reason) {
  await dc(page, "check").click();
  assert.equal(await dc(page, "next").isVisible(), false, reason);
  assert.ok(await dc(page, "errors").isVisible(), "Missing feedback for " + reason);
  assert.equal(await passed(page, c.id), false);
}

// Shared by the full journey and classroom regression suites.
async function core(page, id, variation = 0) {
  const c = await begin(page, id, variation);
  if (id === 17 && variation === 4) {
    // First save uses only the figures available before the late count.
    await workbook(page, {...c, rows:c.earlier});
    assert.match(await dc(page, "errors").innerText(), /two votes arrived/i);
    const first = (await attempt(page)).version;
    await workbook(page, c);
    assert.ok((await attempt(page)).version > first);
  } else await workbook(page, c);
  await deck(page, c);
  if (id === 17 && variation === 6) await dc(page, "spoke").check();
  if (id === 17) await deliver(page, c, false, variation === 2 ? "view" : "attachment");
  else {
    await dc(page, "cause").selectOption(c.cause);
    await dc(page, "subtotal").fill(String(c.subtotal));
  }
  await finish(page, c);
  return c;
}

// Each offline run samples one variation per challenge. In the hosted suite
// complete the other ten and confirm that the report distinguishes 9 + 6.
async function remainingCases(page, id, done) {
  if (process.env.STANDALONE) return;
  for (let v = 1; v <= 6; v++) if (v !== done) await core(page, id, v);
  const rows = await page.evaluate(id => skillProgress.rows(progressBook(), id), id);
  assert.equal(rows.length, 15);
  assert.ok(rows.every((row, i) => row.passed && !!row.optional === (i >= 9)));
  console.log("Verified all six optional cases and nine core checks for mission", id);
}

async function proficiency(page) {
  const before = await prerequisites(page, 17);
  await launch(page, 17);
  const c = await begin(page, 17);
  await reject(page, c, "empty submission");
  await dc(page, "hint").click();
  await workbook(page, c);
  await deck(page, c);
  await deliver(page, c, false, "public");
  await reject(page, c, "public access");
  await deliver(page, c, true);
  const first = await attempt(page);
  assert.equal(first.sent.attachment.version, first.deckVersion);
  await page.reload();
  await page.waitForSelector(".acFeature");
  await launch(page, 17);
  const restored = await attempt(page);
  assert.deepEqual(restored.saved, first.saved);
  assert.deepEqual(restored.savedDeck, first.savedDeck);
  assert.deepEqual(restored.sent, first.sent);

  // Even with identical totals, an old chart or email must fail independently.
  await workbook(page, c, true);
  assert.ok((await attempt(page)).version > first.version);
  await reject(page, c, "outdated slide");
  await deck(page, c, true);
  assert.ok((await attempt(page)).deckVersion > first.deckVersion);
  await reject(page, c, "outdated attachment");
  await deliver(page, c, true);
  await finish(page, c, false);
  assert.equal(await passed(page, 17), false);
  assert.equal(await page.evaluate(() => certified(1)), false);
  const retry = await core(page, 17);
  assert.notDeepEqual(retry.winners, c.winners);
  assert.equal(await xp(page), before + 100);
  assert.ok(await page.evaluate(() => certified(1) && unlocked(18)));
  await launch(page, 17);
  await core(page, 17, 2);
  await remainingCases(page, 17, 2);
  await dc(page, "exit").click();
  assert.equal(await xp(page), before + 100);
}

async function detective(page) {
  const before = await prerequisites(page, 19);
  const certificate = await page.evaluate(() => progressBook().awards[1]);
  await launch(page, 19);
  const c = await begin(page, 19);
  await workbook(page, c);
  await dc(page, "cause").selectOption(c.cause);
  await dc(page, "subtotal").fill(String(c.subtotal));
  await reject(page, c, "original announcement");
  await deck(page, c);
  await dc(page, "cause").selectOption(c.cause === "entry" ? "formula" : "entry");
  await reject(page, c, "incorrect diagnosis");
  await dc(page, "cause").selectOption(c.cause);
  await dc(page, "subtotal").fill(String(c.subtotal + 1));
  await reject(page, c, "incorrect cross-check");
  await dc(page, "subtotal").fill(String(c.subtotal));
  await finish(page, c);
  assert.equal(await xp(page), before + 100);
  assert.equal(await page.evaluate(() => progressBook().awards[1]), certificate);
  await page.reload();
  await page.waitForSelector(".acFeature");
  await launch(page, 19);
  const optional = await core(page, 19, 6);
  assert.equal(optional.oldWinner, optional.winners[0]);
  assert.notEqual(optional.oldTotal, optional.total);
  await remainingCases(page, 19, 6);
  assert.equal(await xp(page), before + 100);
  await dc(page, "exit").click();
  await launch(page, 19);
  await core(page, 19);
  assert.equal(await xp(page), before + 100);
}

async function test() {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM});
  const errors = [];
  const page = await browser.newPage({viewport:{width:1024, height:640}, reducedMotion:"reduce"});
  page.setDefaultTimeout(8500);
  page.setDefaultNavigationTimeout(45000);
  page.on("pageerror", error => errors.push(error.message));
  try {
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
    await proficiency(page);
    await detective(page);
    assert.deepEqual(errors, []);
    console.log("Connected challenges passed workbook edits, slide refresh, safe delivery, resume, changed examples, optional play, certificates and XP.");
  } catch (error) {
    console.error(errors, await page.locator("dialog[open]").last().allTextContents()
      .then(items => items.join(" ").replace(/\s+/g, " ").slice(0, 700)));
    await capture(page, "failure");
    throw error;
  } finally {
    await browser.close();
  }
}

module.exports = { core };
if (require.main === module) test().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
