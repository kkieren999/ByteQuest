// Check the real local profile and the fictional community figures side by side.
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");
const offline = !!process.env.STANDALONE;
const url = offline ? "http://localhost/Ctrl-Academy.html" : process.env.URL || "http://localhost:3000/";
const desktop = { width: 1366, height: 900 };
const phone = { width: 390, height: 844 };

async function capture(p, name, errors) {
  for (const viewport of [desktop, phone]) {
    await p.setViewportSize(viewport);
    await p.evaluate(() => document.fonts.ready.then(() => window.scrollTo(0, 0)));
    if (!offline && process.env.BQ_SCREENSHOTS) {
      const filename = `dashboard-${name}-${viewport.width}.png`;
      await p.screenshot({ path: path.join(process.env.BQ_SCREENSHOTS, filename), fullPage: true });
    }
    const overflow = await p.locator(".bqDash").evaluate(root => {
      const nodes = [root, ...root.querySelectorAll(".metric, .pathItem, .rec, .sheet, .row, select")];
      return nodes.filter(el => {
        const rect = el.getBoundingClientRect();
        return rect.width && (rect.left < -1 || rect.right > window.innerWidth + 1);
      }).map(el => el.className || el.id);
    });
    if (overflow.length) errors.push(name + " overflow at " + viewport.width + " on " + overflow.join(", "));
  }
  await p.setViewportSize(desktop);
}

async function student(p) {
  await p.waitForSelector(".bqDash:not(.isPublic) .acFeature");
  const metrics = await p.innerText(".bqDash .metrics");
  assert.match(metrics, /12\s*\/\s*21/);
  assert.match(metrics, /1,?200/);
  assert.match(await p.innerText(".bqDash .acFeature"), /Research & references/i);
  assert.doesNotMatch(await p.innerText(".bqDash"), /6,398|matched task pairs|sample data/i);
  assert.equal(await p.locator(".bqDash .pathItem").count(), 3);
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const errors = [];
  try {
    const p = await browser.newPage({ viewport: desktop, reducedMotion: "reduce" });
    p.setDefaultTimeout(9500);
    p.setDefaultNavigationTimeout(45000);
    p.on("pageerror", e => { errors.push(e.message); console.error(e); });
    p.on("request", req => {
      if (/^https?:/.test(req.url()) &&
          (new URL(req.url()).origin !== new URL(url).origin || req.method() !== "GET"))
        errors.push("Unexpected request " + req.method() + " " + req.url());
    });
    if (offline) {
      await p.route(u => u.href.split("#")[0] === url, r => r.fulfill({
        path: path.resolve(__dirname, "../Ctrl-Academy.html"), contentType: "text/html; charset=utf-8",
      }));
      await p.context().setOffline(true);
    }
    await p.goto(url);
    await p.waitForSelector(".bqDash .acFeature");
    assert.match(await p.innerText(".bqDash .metrics"), /\b0\s*\/\s*21/);
    await capture(p, "fresh", errors);
    assert.equal(await p.locator(".bqDash .rec").count(), 3);
    await p.click(".bqDash [data-act='checks']");
    await p.click("dialog.bqDashDialog [data-act='report']");
    await p.waitForSelector("#progressReport");
    await p.keyboard.press("Escape");

    // Earlier mission credits and two completed studios, then a real hint on Research.
    await require("./prerequisites.cjs")(p, 13);
    await p.evaluate(() => {
      state.agent = "Quokka";
      for (const id of [11, 12]) {
        const studio = skillProgress.open(id);
        studio.completed = 9;
        studio.retries[4] = 1;
      }
      academy.choose(13);
    });
    await p.click("#project-hint");
    await p.click("#project-advice [aria-label='Hide help']");
    await p.click("#project-exit");
    await p.reload();
    await student(p);
    await capture(p, "progress", errors);
    const saved = () => p.evaluate(() => localStorage.getItem("ctrlAcademyWeek"));
    const before = await saved();
    assert.ok(before);
    await p.click("button[data-act='community']");
    await p.waitForSelector(".bqDash.isPublic #period");
    assert.equal(new URL(p.url()).hash, "#community");
    assert.equal(await saved(), before);
    await p.reload();
    await p.waitForSelector(".bqDash.isPublic #period");
    const publicText = await p.innerText(".bqDash");
    assert.match(publicText, /sample|fictional|demo/i);
    assert.doesNotMatch(publicText, /Quokka/);
    assert.match(await p.innerText(".bqDash .metrics"), /6,398/);
    assert.match(await p.innerText(".bqDash .metrics"), /72\.8%/);
    await capture(p, "community", errors);
    for (const [period, matches] of [["7", "1,505"], ["90", "18,346"], ["30", "6,398"]]) {
      await p.selectOption("#period", period);
      assert.ok((await p.innerText(".bqDash .metrics")).includes(matches));
      assert.equal(await p.locator("#chart .point").count(), period === "7" ? 7 : 10);
    }
    const modal = p.locator("dialog.bqDashDialog[open]");
    await p.click(".bqDash [data-act='method']");
    await modal.locator("[data-act='counts']").click();
    assert.match(await modal.innerText(), /1,298/); // 7,696 starts minus 6,398 matched pairs
    await p.keyboard.press("Escape");
    await p.locator("#chart .point").first().focus();
    assert.match(await p.innerText(".chartRead"), /48%.*68%/s);
    await p.click(".bqDash [data-act='table']");
    assert.equal(await modal.locator("tbody tr").count(), 10);
    await modal.locator("[data-act='close']").first().click();
    await p.selectOption("#sort", "change");
    await p.click(".bqDash [data-act='skill:5']");
    assert.match(await modal.innerText(), /671/);
    await p.keyboard.press("Escape");
    assert.equal(await saved(), before, "Sample filters and details must leave the profile untouched");
    await p.click("button[data-act='student']");
    await student(p);
    assert.equal(await saved(), before);
    await p.locator(".bqDash button.rec").first().click();
    await p.waitForSelector("#projectStudio[open]");
    assert.equal(await p.inputValue("#project-case"), "0");
    assert.match(await p.innerText("#project-heading"), /Ask a question/i);
    assert.equal(await p.evaluate(() => pathwayXP(state)), 1200);
    await p.click("#project-exit");
    await p.click(".acLogo");
    for (const [index,prefix] of [[1,"pq"],[2,"xq"]]) {
      await p.locator(".bqDash button.rec").nth(index).click();
      assert.equal(await p.inputValue("#"+prefix+"-pick"), "4");
      await p.reload();
      await student(p);
      assert.equal(await p.evaluate(() => pathwayXP(state)), 1200);
    }
    assert.deepEqual(errors, []);
    console.log(offline ? "Offline" : "Online", "dashboards passed profile, recommendation, community, privacy and layout checks.");
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
