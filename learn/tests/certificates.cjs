// Certificate final levels and three actual PDF exports using disposable
// browser profiles. STANDALONE=1 runs the same UI on the offline copy.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const offline = !!process.env.STANDALONE;
const url = offline ? "http://localhost/Ctrl-Academy.html" : process.env.URL || "http://localhost:3000/";
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await browser.newPage({ viewport: { width: 1024, height: 640 }, reducedMotion: "reduce" });
    const errors = [];
    p.on("pageerror", e => errors.push(e.message));
    if (offline) {
      await p.route(url, r => r.fulfill({ path: path.resolve(__dirname, "../Ctrl-Academy.html"), contentType: "text/html; charset=utf-8" }));
      await p.context().setOffline(true);
    }
    await p.goto(url);
    await p.locator(".acNav button:has-text('Missions')").click();
    for (let t = 0; t < 3; t++) {
      await p.locator(`.acTabs button:nth-child(${t+1})`).click();
      const certificate = p.locator(`[data-certificate="${t}"]`);
      assert.equal(await certificate.isDisabled(), true);
      assert.equal(await p.locator(".acModules > :last-child").getAttribute("data-certificate"), String(t));
      await p.evaluate(t => academy.certificate(t), t);
      assert.equal(await p.locator("#awardPage").isVisible(), false);
    }
    // Existing earned awards are the entitlement. Use a disposable synthetic
    // record to isolate the certificate UI without replaying all 21 skills.
    await require("./prerequisites.cjs")(p, 0);
    await p.evaluate(() => {
      const book = progressBook();
      for (let t = 0; t < 3; t++) {
        for (const i of courseIds(t)) book.passed[i] = true;
        book.awards[t] = new Date(2026, 0, 1).getTime();
      }
      save();
      academy.home("skills", 0);
    });
    const xp = await p.evaluate(() => experience(state));
    const names = ["Avery Quick", "Jordan-Lee Nguyễn", "Avery Elizabeth McDonald-Smith"];
    const tracks = ["Digital Essentials", "Digital Proficiency", "Mastery Challenges"];
    for (let t = 0; t < 3; t++) {
      await p.locator(`.acTabs button:nth-child(${t+1})`).click();
      await p.locator(`[data-certificate="${t}"]:enabled`).click();
      assert.equal(await p.locator("#certCanvas").isVisible(), true);
      assert.equal(await p.locator("#certDownload").isDisabled(), true);
      assert.match(await p.locator("#awardPage h1").innerText(), new RegExp(tracks[t]));
      const input = p.locator("#certName");
      await input.fill(names[t]);
      await p.waitForSelector("#certDownload:not([disabled])");
      assert.ok((await p.getAttribute("#certCanvas","aria-label")).includes(names[t]));
      await input.fill("   ");
      assert.equal(await p.locator("#certDownload").isDisabled(), true);
      await input.fill(names[t]);
      const [d] = await Promise.all([p.waitForEvent("download"), p.locator("#certDownload").click()]);
      assert.equal(d.suggestedFilename(), "ByteQuest - "+tracks[t]+".pdf");
      const pdf = await fs.readFile(await d.path());
      assert.equal(pdf.subarray(0, 8).toString(), "%PDF-1.4");
      assert.ok(pdf.includes(Buffer.from("/MediaBox [0 0 842 595]")));
      assert.ok(pdf.includes(Buffer.from("/Width 2526 /Height 1785")));
      assert.equal(await p.evaluate(name => localStorage.ctrlAcademyWeek.includes(name), names[t]), false);
      assert.equal(await p.evaluate(() => experience(state)), xp);
      await p.locator(".bqCertBack").click();
    }
    await p.reload();
    await p.locator(".acMenu").click();
    await p.locator("dialog button:has-text('Achievements')").click();
    assert.equal(await p.locator(".acAward button:has-text('Get certificate')").count(), 3);
    await p.locator(".acAward").last().locator("button:has-text('Get certificate')").click();
    assert.equal(await p.locator("#certName").inputValue(), "");
    assert.deepEqual(errors, []);
    console.log("All three certificate levels, privacy, eligibility, PDFs and repeat access passed.");
  } finally { await browser.close(); }
})();
