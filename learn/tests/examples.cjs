// Try old answers against new examples through the same controls students use.
const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  const p = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(5500);
  p.setDefaultNavigationTimeout(30000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  try {
    await p.goto(process.env.URL || "http://localhost:3000/");
    // Unlock the next pathway in this disposable profile to isolate Excel.
    await require("./prerequisites.cjs")(p, 11);
    await p.evaluate(() => academy.choose(11));
    await require("./excel-studio.cjs").core(p, true);
    assert.ok(await p.evaluate(() => passedSkill(11)));
    // Older PC checkpoints cannot be resumed in the project workspace.
    // Reopen 9 after a migration, independently verify the next example
    // and ensure neither the earlier qualification nor the saved files change.
    const previous = await p.evaluate(() => {
      const book=progressBook();
      const run={...freshPC(9),i:9,step:1,mode:"test"};
      run.review={pending:[{...structuredClone(run),alternate:true}],total:1};
      book.runs["9test"]=run;
      book.last="9test";
      book.shelf??={};
      book.shelf[9]=[{id:5000,p:"desktop",name:sample[2],inherited:true}];
      save();
      return [book.shelf[9],pathwayXP(state)];
    });
    await p.reload();
    await p.waitForSelector(".acFeature");
    assert.equal(await p.evaluate(() => progressBook().runs["9test"]), undefined);
    await p.evaluate(() => academy.choose(9));
    await p.waitForSelector("#projectStudio[open]");
    assert.equal(await p.inputValue("#project-case"),"2");
    const first=await p.evaluate(() => projectStudio.current().target.fileName);
    await p.click("#project-show");
    await p.fill("#wd-query",first);
    await p.selectOption("#wd-type","PDF");
    await p.locator("[data-wd-file]").first().click();
    await p.click("#project-check");
    await p.click("#project-next");
    const retry=await p.evaluate(() => projectStudio.current().target.fileName);
    assert.notEqual(retry,first);
    await p.reload();
    await p.waitForSelector(".acFeature");
    await p.evaluate(() => academy.choose(9));
    assert.equal(await p.evaluate(() => projectStudio.current().target.fileName),retry);
    await p.fill("#wd-query",first);
    await p.click("#project-check");
    await p.waitForSelector("#project-feedback");
    assert.equal(await p.inputValue("#project-case"),"2");
    assert.deepEqual(await p.evaluate(() => [progressBook().shelf[9],pathwayXP(state)]),previous);
    assert.deepEqual(errors, []);
    console.log("Old saved work, revised workflow and Excel targets, stale answers and reload passed.");
  } finally {
    await browser.close();
  }
})();
