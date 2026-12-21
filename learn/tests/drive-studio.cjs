// Run against the same browser and local web server as tests/pathways.cjs.
const assert = require("node:assert/strict");
const subjects = ["Maths", "English", "Science", "Humanities", "Health and PE", "Technologies", "Arts"];
function controls(page) {
  const panel = page.locator("dialog.ds-app[open]");
  const cmd = name => panel.locator('[data-cmd="' + name + '"]').click();
  const go = id => panel.locator('.ds-tree [data-go="' + id + '"]').click();
  const row = id => panel.locator('[data-row="' + id + '"]');
  const open = id => row(id).dblclick();
  const step = async name => {
    await panel.waitFor();
    assert.equal(await panel.getAttribute("data-step"), name);
  };
  const typeName = async name => {
    const input = panel.locator("#ds-name");
    await input.fill(name);
    await input.press("Enter");
  };
  const make = async name => { await cmd("new"); await typeName(name); };
  const move = async (i, s, term) => {
    await go("down");
    await row("f" + i).click();
    await cmd("cut");
    await go("s" + s);
    await open("s" + s + "t" + term);
    await cmd("paste");
  };
  return { panel, cmd, go, row, open, step, typeName, make, move };
}

// Entry point for the complete student journey, with the lesson already open.
async function complete(page, id, extended = false) {
  const { panel, cmd, go, row, open, step, typeName, make, move } = controls(page);
  if (id === 4) {
    await step("year");
    if (extended) {
      await make("2025");
      assert.match(await panel.locator(".ds-feedback").innerText(), /2026/);
      await typeName("2026");
    } else await make("2026");
    await step("subjects");
    await open("year");
    for (const name of subjects) await make(name);
    await step("terms");
    await open("s0");
    for (const n of [1, 2, 3, 4]) await make("Term " + n);
    if (extended) {
      await cmd("exit");
      await panel.waitFor({state:"hidden"});
      await page.reload();
      await page.waitForSelector(".acFeature");
      await page.click(".acNav button:has-text('Missions')");
      await page.click('[data-skill="4"]');
      await step("terms");
      assert.equal(await panel.locator("[data-row]").count(), 4);
      await page.keyboard.press("Control+a");
      await page.keyboard.press("Control+c");
    } else {
      await cmd("all");
      await cmd("copy");
    }
    for (let i = 1; i < subjects.length; i++) {
      await go("s" + i);
      await cmd("paste");
    }
    await step("rename");
    await row("f0").click();
    await cmd("rename");
    if (extended) {
      await typeName("Reef notes.pdf");
      assert.match(await panel.locator(".ds-feedback").innerText(), /docx/);
    }
    await typeName("Reef notes.docx");
    await cmd("cut");
    await go("s2");
    await open("s2t1");
    await cmd("paste");
    await step("copy");
    await row("f0").click();
    await cmd("copy");
    await go("s1");
    await open("s1t2");
    await cmd("paste");
    await step("find");
    if (extended) {
      await go("docs");
      assert.match(await row("backup").innerText(), /Reading log/);
    }
    await go("s2");
    await open("s2t1");
    await open("f0");
    await cmd("dismiss");
    await step("sync");
    if (extended) {
      await panel.locator('[data-sync="2"]').click();
      assert.match(await panel.locator(".ds-event").innerText(), /Sync in progress/);
    }
    for (const i of [0,1,2]) await panel.locator('[data-sync="' + i + '"]').click();
  } else {
    await step("sort");
    if (extended) {
      await cmd("hint");
      await row("f0").click();
      await cmd("cut");
      await go("s0");
      await open("s0t3");
      await cmd("paste");
      assert.match(await panel.locator(".ds-feedback").innerText(), /term/i);
      assert.equal(await page.evaluate(() => progressBook().driveStudio[5].filed.length),0);
    }
    await move(0,0,1);
    await move(1,1,3);
    await move(2,2,2);
    await move(3,6,4);
    if (extended) {
      await step("sort");
      assert.equal(await page.evaluate(() => !!passedSkill(5)),false);
      assert.match(await panel.locator(".ds-tag").innerText(),/Independent/);
      await move(0,2,3);
    }
  }
  await panel.waitFor({state:"hidden"});
  assert.ok(await page.evaluate(id => passedSkill(id), id));
}
module.exports = { complete };
if (require.main === module) (async () => {
  const { chromium } = require("playwright");
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await browser.newPage({viewport:{width:1024,height:640}, reducedMotion:"reduce"});
    const errors = [];
    p.on("pageerror", e => errors.push(String(e)));
    p.setDefaultTimeout(8500);
    await p.goto(process.env.URL || "http://localhost:3000/");
    await require("./prerequisites.cjs")(p,4);
    for (const id of [4,5]) {
      await p.keyboard.press("Escape");
      await p.click(".acNav button:has-text('Missions')");
      await p.click('[data-skill="' + id + '"]');
      await complete(p,id,true);
      const result = await p.evaluate(id => progressBook().driveStudio[id],id);
      assert.ok(result.done);
      assert.ok(result.folders.every(folder => folder.length === 4));
      assert.equal(result.step,result.total);
      if (id === 5) {
        assert.equal(result.carry,true);
        assert.equal(result.usedHelp,true);
      }
    }
    assert.deepEqual(errors,[]);
    console.log("OneDrive folders, reload, extension, backup, sync, Downloads and fresh independent check passed.");
  } finally { await browser.close(); }
})();
