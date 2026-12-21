// Browser smoke test: Forge opens in simulated Edge with cumulative validation.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM});
  try {
    const p = await browser.newPage({viewport:{width:1280,height:720}});
    const errors=[],external=[];
    p.on("pageerror",e=>errors.push(e.message));
    p.on("request",req=>{if(/neal\.fun/i.test(req.url()))external.push(req.url());});
    await p.goto(process.env.URL||"http://localhost:3000/");
    await p.waitForSelector(".acFeature");
    await p.click(".acNav button:last-child");
    await p.click("#skipScreen");
    const shortcut=p.locator("#passwordForgeShortcut");
    await shortcut.dblclick();
    const input=p.locator("#browser .forgeInput");await input.waitFor();
    assert.equal(await p.inputValue("#browser .edgeNav input"),"https://school.example/password-forge");
    assert.equal(await p.locator("#browser iframe").count(),0);
    const level=async()=>Number((await p.locator("[data-forge-level]").innerText()).match(/Level (\d+)/)[1]);
    const type=async value=>{await input.press("Control+a");await input.pressSequentially(value);};
    assert.equal(await level(),1);
    assert.equal(await p.locator("[data-forge-rules]").isVisible(),false);
    await type("a");
    assert.equal(await p.locator("[data-condition=\"1\"]").isVisible(),true);
    await type("abcdef");assert.equal(await level(),2);
    await type("Abcdef");assert.equal(await level(),3);
    await type("Abcdef1");assert.equal(await level(),4);
    await type("Abcdef1!");assert.equal(await level(),5);
    assert.equal(await p.locator(".forgeRule").first().getAttribute("data-condition"),"5");
    await type("abcdef1!");assert.equal(await level(),5);
    assert.equal(await p.locator('[data-condition="2"]').getAttribute("data-met"),"false");
    assert.equal(await p.locator(".forgeRule").first().getAttribute("data-condition"),"2");
    assert.equal(await p.locator("[data-forge-warning]").isVisible(),true);
    await type("abcdef1!pizza");assert.equal(await level(),5);
    await type("Abcdef1!pizza");assert.ok(await level()>=6);
    assert.equal(await p.locator("[data-forge-warning]").isVisible(),false);
    // The password stays at the top of the simulated browser while its rules scroll.
    const scroll=await p.locator(".forgePage").evaluate(page=>{
      page.scrollTop=page.scrollHeight;
      const bounds=page.getBoundingClientRect(),editor=page.querySelector(".forgeEditor").getBoundingClientRect();
      return {scrollTop:page.scrollTop, y:editor.top-bounds.top, paddingTop:parseFloat(getComputedStyle(page).paddingTop), inputVisible:page.querySelector(".forgeInput").getBoundingClientRect().bottom<=bounds.bottom};
    });
    assert.ok(scroll.scrollTop>0);
    assert.ok(scroll.y>=-1 && scroll.y<=scroll.paddingTop+2, "Editor must be pinned at top of game");
    assert.equal(scroll.inputVisible,true);
    await p.click("#browser .webPlus");
    await p.locator("#browser [data-page=password-forge] .webSelect").click();
    assert.equal(await input.inputValue(),"Abcdef1!pizza");
    await p.click("#browser [title=Close]");
    await shortcut.dblclick();assert.equal(await input.inputValue(),"");
    await p.click("#backHome");
    assert.equal(await p.locator(".forgeInput").inputValue(),"");
    assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
    console.log("Single-column Password Forge: Edge integration, empty starting password, 5 levels, earlier-rule repair, tab persistence and privacy passed.");
  } finally {await browser.close();}
})();
