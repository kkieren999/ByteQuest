// Test exercises through their visible controls. Each mission runs in an
// isolated browser with earlier missions complete and no credit for this one.
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");
const modules = {13:"research",14:"mail",15:"safety",16:"fix"};
const steps = id => require("./"+modules[id]+"-desk.cjs");
const task = p => p.evaluate(() => projectStudio.current());
const xp = p => p.evaluate(() => pathwayXP(state));
const read = (p,id) => p.evaluate(id => skillProgress.rows(progressBook(),id),id);
const picker = "#project-case";
const offline = !!process.env.STANDALONE;

async function shot(p,id,index) {
  if (process.env.BQ_SCREENSHOTS && require.main===module && !offline)
    await p.screenshot({path:path.join(process.env.BQ_SCREENSHOTS,"desk-"+id+"-"+index+".png")});
}
async function launch(p,id) {
  await p.click(".acNav button:has-text('Missions')");
  await p.click(".acTabs button:nth-child(2)");
  await p.click('.acModule[data-skill="'+id+'"]');
  await p.waitForSelector("#projectStudio[open]");
}
async function step(p,id,n) {
  const ready=await task(p);
  assert.equal(ready.index,n);
  assert.equal(await p.inputValue(picker), String(n));
  await steps(id).solve(p,n);
  if ((steps(id).shots || [0,5,8,13]).includes(n)) await shot(p,id,n);
  await p.click("#project-check");
  const feedback=await p.locator("#project-feedback").allTextContents();
  assert.ok(await p.isVisible("#project-next"),id+"."+(n+1)+" seed "+ready.seed+" failed. "+feedback.join(" "));
  await p.click("#project-next");
}
async function retry(p,id,n) {
  const current=await task(p);
  await p.click(n===0?"#project-hint":"#project-show");
  await p.waitForSelector("#project-advice");
  await p.click("#project-advice [aria-label='Hide help']");
  await step(p,id,n);
  const changed=await task(p);
  assert.equal(changed.index,n);
  assert.equal(changed.seed,current.seed+1);
  const rows=await read(p,id);
  assert.equal(rows[n].passed,false);
  assert.equal(rows[n].retries,1);
  assert.equal(await p.evaluate(id=>unlocked(id+1),id),false);
}
async function resume(p,id) {
  const before=await task(p);
  await p.reload();
  await p.waitForSelector(".acFeature");
  await launch(p,id);
  assert.deepEqual(await task(p),before,"Reload must keep this example and any changes");
}
async function core(p,id,extensive=false) {
  await p.waitForSelector("#projectStudio[open]");
  const before=await xp(p);
  assert.equal(await p.locator("#project-case option").count(),15);
  if(extensive) {
    assert.equal(await p.locator("#project-case option:disabled").count(),8);
    // A completed extension must not skip any required skill or unlock a mission.
    for(let n=9;n<15;n++) {
      await p.selectOption(picker,String(n));
      if(n===9) await retry(p,id,n);
      await step(p,id,n);
      assert.equal(await p.inputValue(picker),"0");
      assert.equal(await xp(p),before);
    }
    await retry(p,id,0);
    await resume(p,id);
  }
  for(let n=0;n<9;n++) {
    assert.equal(await p.evaluate(id=>passedSkill(id)||unlocked(id+1),id),false);
    if(extensive && n===4) await resume(p,id);
    await step(p,id,n);
    if(n<8) assert.equal((await task(p)).index,n+1);
  }
  await p.waitForFunction(id=>passedSkill(id),id);
  assert.equal(await xp(p),before+100);
  assert.equal(await p.evaluate(id=>unlocked(id+1),id),true);
  const rows=await read(p,id);
  assert.equal(rows.length,15);
  assert.ok(rows.slice(0,9).every(row=>row.passed&&!row.optional));
  if(extensive) {
    assert.ok(rows.slice(9).every(row=>row.optional&&row.passed));
    assert.equal(rows[0].retries,1);
  }
}
async function negativeChecks(p,id) {
  const before=await xp(p);
  const rows=await read(p,id);
  await launch(p,id);
  // Replays change the example and cannot revoke the original pass.
  for (const n of steps(id).negatives) {
    await p.selectOption(picker,String(n));
    await steps(id).wrong(p,n);
    await p.click("#project-check");
    assert.equal(await p.isVisible("#project-next"),false,id+" accepted wrong work on "+n);
    assert.ok(await p.isVisible("#project-feedback"));
    await p.click("#project-reset");
    await p.click("#project-confirm");
    await step(p,id,n);
    if(n===8) await launch(p,id);
  }
  await p.click("#project-exit");
  assert.equal(await xp(p),before);
  assert.deepEqual(await read(p,id),rows);
  await p.click(".acIntro button:has-text('Progress report')");
  assert.equal(await p.locator("#prSkills"+id+" > div").count(),15);
  assert.match(await p.locator("#prSkills"+id).textContent(),/Independent after practice/);
}
async function exercise(browser,id) {
  const p=await browser.newPage({viewport:offline?{width:1280,height:720}:{width:1024,height:640},reducedMotion:"reduce"});
  p.setDefaultTimeout(9500);
  p.setDefaultNavigationTimeout(45000);
  const errors=[];
  p.on("pageerror",e=>{errors.push(e.message);console.error("Lesson "+id,e);});
  try {
    const url=offline?"http://localhost/Ctrl-Academy.html":process.env.URL||"http://localhost:3000/";
    if (offline) {
      await p.route(url,r=>r.fulfill({path:path.resolve(__dirname,"../Ctrl-Academy.html"),contentType:"text/html; charset=utf-8"}));
      await p.context().setOffline(true);
    }
    p.on("request",req=>{if(/^https?:/.test(req.url()) && new URL(req.url()).origin!==new URL(url).origin)errors.push("External request");});
    await p.goto(url);
    await p.waitForSelector(".acFeature");
    await require("./prerequisites.cjs")(p,id);
    await launch(p,id);
    await core(p,id,true);
    if (!offline) await negativeChecks(p,id);
    assert.deepEqual(errors,[]);
    console.log(offline?"Offline":"Online",id,modules[id],"passed 9 core skills, 6 extensions, changed examples, resume, unlocks and XP.");
  } catch(e) {
    const state=await task(p).catch(()=>null);
    console.error("Failure",id,state?.index,"seed",state?.seed,await p.locator("#project-feedback").allTextContents(),errors);
    await shot(p,id,"failure");
    throw e;
  } finally { await p.close(); }
}
module.exports={core};
if(require.main===module)(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    for(const id of [13,14,15,16]) {
      try { await exercise(browser,id); }
      catch(e){console.error(e); process.exitCode=1;}
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
