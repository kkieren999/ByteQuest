// Browser-only practice, including failure modes common on managed school PCs.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const url = process.env.URL || "http://localhost:3000/";
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });
    const errors = [],
      unexpected = [];
    context.on("weberror", (e) => errors.push(e.error().message));
    context.on("request", (req) => {
      if (
        req.method() !== "GET" ||
        new URL(req.url()).origin !== new URL(url).origin ||
        ["xhr", "fetch", "ping"].includes(req.resourceType())
      )
        unexpected.push(req.url());
    });
    const p = await context.newPage();
    p.setDefaultTimeout(6000);
    const click = (s) => p.click(s);
    const stored = () =>
      p.evaluate(() => JSON.parse(localStorage.ctrlAcademyWeek));
    await p.goto(url, { timeout: 30000 });
    await p.waitForSelector(".acFeature");
    assert.equal(
      await p
        .locator(
          "#ctrl-door, #exitAccount, #studentLogin, script[src*='sync.js']",
        )
        .count(),
      0,
    );
    assert.match(await p.textContent("#autosave"), /Progress saved/);
    await p.evaluate(() =>
      localStorage.setItem("otherSiteData", "leave alone"),
    );
    await click(".acMenu");
    await click("dialog button:has-text('Settings')");
    await click("details:first-of-type summary");
    for (const key of ["contrast", "reduced", "showKeys", "hints"])
      await click('[data-pref="' + key + '"]');
    await p.selectOption("#speed", "1.55");
    await click("details:nth-of-type(2) summary");
    await click('[data-pref="muted"]');
    await p.fill("#profileVolume", "40");
    await click("#localSettings .primary");
    await click(".acMenu");
    await click("dialog button:has-text('Achievements')");
    await click(".acItem:has-text('Nickname and avatar')");
    await p.fill("#identity input", "BlueBird");
    await click("#identity .primary");
    await click(".acNav button:last-child");
    await require("./warmup.cjs")(p);
    await click("#backHome");
    await require("./prerequisites.cjs")(p, 1);
    await click(".acNav button:has-text('Missions')");
    await click('[data-skill="1"]');
    await click('#tasks [title="File Explorer"]');
    await p.reload({ timeout: 30000 });
    const before = await stored();
    assert.ok(
      before.lab && before.pathways.runs["1test"].step && before.screenSkill,
    );
    assert.equal(before.agent, "BlueBird");
    assert.equal(before.volume, 40);
    assert.ok(
      await p.evaluate(
        () =>
          state.muted &&
          !showKeys &&
          !state.hints &&
          document.body.matches(".contrast.lowMotion"),
      ),
    );
    await click(".acFeature .acPrimary");
    await p.waitForSelector("main");
    await click("#settings");
    await click("#resetProgress");
    assert.ok(
      await p.evaluate(() => document.activeElement.id === "cancelReset"),
    );
    await click("#cancelReset");
    await click("#localSettings .primary");
    assert.equal(
      (await stored()).pathways.runs["1test"].step,
      before.pathways.runs["1test"].step,
    );
    const old = await context.newPage();
    await old.goto(url);
    await click("#settings");
    await click("#resetProgress");
    await Promise.all([
      p.waitForEvent("load", { timeout: 30000 }),
      click("#confirmReset"),
    ]);
    await p.waitForSelector(".acFeature");
    await old.waitForSelector("#storage");
    await old.evaluate(() => toggleSound());
    assert.match(await old.innerText("#storage"), /another tab/);
    await old.close();
    await p.reload({ timeout: 30000 });
    assert.equal(await p.evaluate(() => experience(state)), 0);
    const after = await stored();
    assert.deepEqual(after.runs, []);
    assert.deepEqual(after.earned, []);
    for (const name of [
      "lab",
      "agent",
      "screenSkill",
      "chests",
      "gear",
      "owned",
      "bonus",
      "spent",
    ])
      assert.equal(after[name], undefined);
    assert.ok(after.muted && after.contrast && after.reduced && !after.hints);
    assert.equal(after.demoSpeed, 1.55);
    assert.equal(
      await p.evaluate(() => localStorage.otherSiteData),
      "leave alone",
    );
    await click(".acFeature .acPrimary");
    await p.waitForSelector(".acModule.acCurrent:enabled");
    await p.evaluate(() => (localStorage.ctrlAcademyWeek = "broken data"));
    await p.reload({ timeout: 30000 });
    assert.match(await p.innerText("#storage"), /couldn’t be read/);
    await p.evaluate(() => toggleSound());
    assert.equal(
      await p.evaluate(() => localStorage.ctrlAcademyWeek),
      "broken data",
    );
    await click(".acMenu");
    await click("dialog button:has-text('Settings')");
    await click("#resetProgress");
    await Promise.all([
      p.waitForEvent("load", { timeout: 30000 }),
      click("#confirmReset"),
    ]);
    assert.equal((await stored()).runs.length, 0);
    assert.ok(await p.isHidden("#storage"));
    await p.addInitScript(() =>
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new Error("Disabled by policy");
        },
      }),
    );
    await p.reload({ timeout: 30000 });
    assert.match(await p.innerText("#storage"), /can’t save/);
    await click(".acFeature .acPrimary");
    await p.waitForSelector(".acModule.acCurrent:enabled");
    assert.deepEqual(errors, []);
    assert.deepEqual(unexpected, []);
    console.log(
      "Direct start, local saves, settings, reset, multiple tabs, invalid and blocked storage passed. No progress requests.",
    );
  } finally {
    await browser.close();
  }
})();
