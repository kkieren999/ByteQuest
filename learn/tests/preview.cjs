// Exercise only the packaged teacher preview, with no web server or external assets.
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await browser.newPage({ viewport:{width:1024,height:640}, reducedMotion:"reduce" });
    const errors = [];
    p.on("pageerror", e => errors.push(e.message));
    p.setDefaultTimeout(9000);
    p.setDefaultNavigationTimeout(30000);
    await p.context().setOffline(true);
    await p.goto(pathToFileURL(process.env.PREVIEW || process.argv[2]).href);
    assert.equal(await p.inputValue("#previewPick"),"13");
    assert.equal(await p.inputValue("#previewSlide"),"0");
    assert.equal(await p.locator("#previewSlide option").count(),15);
    await p.click("#previewFull");
    await p.waitForSelector(".acFeature");
    const original = await p.evaluate(() => localStorage.byteQuestClassroomPreview);
    assert.ok(original);
    for (const [id, selector, index] of [
      [18,"#project-case",0], [18,"#project-case",4], [22,"#project-case",0],
      [9,"#project-case",6], [9,"#project-case",14], [17,"#dc-variation",0], [19,"#dc-variation",6],
      [12,"#pq-pick",0], [12,"#pq-pick",6], [12,"#pq-pick",8], [12,"#pq-pick",14],
      [11,"#xq-pick",0], [11,"#xq-pick",8], [11,"#xq-pick",14],
      [10,"#wq-pick",0], [10,"#wq-pick",8], [10,"#wq-pick",14],
      [4,'.ds-app[data-step="year"]'], [5,'.ds-app[data-step="sort"]'],
      [21,"#pwLessonDistinct"],
      ...[13,14,15,16].flatMap(id=>[0,5,8,14].map(i=>[id,"#project-case",i])),
    ]) {
      await p.reload();
      await p.selectOption("#previewPick",String(id));
      assert.equal(await p.isVisible("#previewPart"),id===10);
      assert.equal(await p.isVisible("#previewSheet"),id===11);
      assert.equal(await p.isVisible("#previewSlide"),id===12);
      const selectors = {9:"#previewCase",18:"#previewCase",22:"#previewCase",17:"#previewCase",19:"#previewCase",10:"#previewPart",11:"#previewSheet",12:"#previewSlide"};
      if (index!=null) await p.selectOption(selectors[id] || "#previewCase",String(index));
      const lesson=[13,14,15,16].includes(id);
      assert.equal(await p.isVisible("#previewVariant"),lesson);
      if (lesson && index>0) await p.selectOption("#previewVariant","1");
      await p.click("#previewSample");
      await p.waitForSelector(selector);
      if(lesson) {
        assert.equal(await p.evaluate(()=>projectStudio.current().seed),Number(index>0));
        assert.equal(await p.locator("#project-case option").count(),15);
        await p.waitForSelector("#projectDesk > :first-child");
      }
      if (index!=null) assert.equal(await p.inputValue(selector),String(index));
      assert.deepEqual(await p.evaluate(() => [localStorage.byteQuestClassroomPreview,localStorage.getItem("ctrlAcademyWeek")]), [original,null]);
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
    }
    assert.deepEqual(errors,[]);
    console.log("Offline preview, shortcuts and isolated profiles passed.");
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
