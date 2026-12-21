// Exercise the actual first lesson, then isolate every subsequent card transition.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const order = [
  0, 1, 2, 4, 5, 7, 21, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
  22,
];
const notes = [659, 831, 988, 1319, 1661];

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1024, height: 640 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(9500);
    p.setDefaultNavigationTimeout(45000);
    await p.addInitScript(() => {
      window.played = [];
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function (...args) {
        window.played.push(this.frequency.value);
        return start.apply(this, args);
      };
    });
    const url = process.env.STANDALONE
      ? "http://localhost/Ctrl-Academy.html"
      : process.env.URL || "http://localhost:3000/";
    if (process.env.STANDALONE) {
      await p.route(url, (route) =>
        route.fulfill({
          path: path.resolve(__dirname, "../Ctrl-Academy.html"),
          contentType: "text/html; charset=utf-8",
        }),
      );
      await p.context().setOffline(true);
    }
    await p.goto(url);
    // Isolate the simulator unlocks without granting any simulator passes.
    await require("./prerequisites.cjs")(p, 0);
    const grid = () => p.click(".acNav button:has-text('Missions')");
    const card = (id) => p.locator(`.acModule[data-skill="${id}"]`);
    await grid();
    assert.equal(await p.locator(".acModule:disabled").count(), 7);
    assert.match(await card(8).innerText(), /Complete skill 07/);
    for (const tab of [2, 3]) {
      await p.click(`.acTabs button:nth-child(${tab})`);
      assert.equal(await p.locator(".acModule:enabled").count(), 0);
    }
    await p.evaluate(() => {
      academy.choose(1);
      academy.launch(3, "test");
      academy.launch(3, "diagnostic");
      academy.launch(0, "diagnostic"); // Even the old first entry is disabled.
    });
    assert.ok(await p.evaluate(() => !activity));
    // Legacy awards and gaps in a save cannot unlock a later pathway.
    assert.deepEqual(await p.evaluate(() => {
      const book = progressBook();
      book.awards[0] = Date.now();
      book.passed[2] = true;
      academy.launch(9, "test");
      const result = [nextSkill(), unlocked(9), !!activity];
      delete book.passed[2];
      delete book.awards[0];
      save();
      return result;
    }), [0, false, false]);
    await p.click(".acLogo");
    await p.click(".acFeature .acPrimary");
    assert.equal(await p.innerText(".acTitle h1"), "Your missions");
    assert.equal(await p.locator(".acModule:enabled").count(), 1);
    assert.ok(await card(0).evaluate(el => el === document.activeElement));
    await card(0).click();
    for (const s of ["#tray", "#wifiList", "#chooseCampus", "#connectWifi"])
      await p.click(s);
    await p.waitForFunction(() => r.step === 1);
    await p.click("#backHome");
    assert.match(await p.innerText(".acFeature"), /Step 2 of 2/);
    await p.reload();
    await p.click(".acFeature .acPrimary");
    await p.click("#tray");
    await p.fill("#volume", "40");
    await p.waitForSelector(".acComplete");
    assert.match(await p.innerText(".acComplete"), /100 XP/);
    await p.waitForSelector(".acUnlockVeil .acShackle");
    await p.waitForSelector(".acUnlockBurst");
    assert.equal(await card(1).locator(".acUnlockBurst i").count(), 18);
    assert.deepEqual(await p.evaluate(() => window.played.slice(-5)), notes);
    assert.ok(
      await card(1).evaluate(
        (el) => el === document.activeElement && !el.disabled,
      ),
    );
    await p.waitForSelector(".acUnlockVeil,.acUnlockBurst", {
      state: "detached",
    });
    await p.reload();
    await grid();
    assert.doesNotMatch(await card(1).innerText(), /Unlocked!/);
    assert.equal(await p.locator(".acUnlockVeil").count(), 0);

    const finish = (id) =>
      p.evaluate((id) => {
        if (skillProgress.studios[id]) {
          progressBook()[skillProgress.studios[id]] = { completed:9, extensions:Array(6).fill(false) };
          const complete = {10:completeWordCore, 11:completeExcelCore, 12:completePptCore};
          complete[id]();
        } else if (projectStudio.handles(id) || [17,19].includes(id)) {
          // challenges.cjs completes real cases. Only simulate the award here.
          if (!unlocked(id)) throw Error("Cannot enter " + id);
          academy.finish(id);
        } else if ([4,5].includes(id)) {
          (progressBook().driveStudio ??= {})[id] = { done:true };
          completeDriveSkill(id);
        } else {
          academy.choose(id);
          if (activity?.i !== id) throw Error("Cannot enter " + id);
          activity.finished = true;
          academy.finish();
        }
        window.played = [];
      }, id);
    await finish(0);
    assert.equal(await p.evaluate(() => pathwayXP(state)), 100);
    assert.equal(await p.evaluate(() => progressBook().reveal), undefined);
    await p.keyboard.press("Escape");
    await finish(1);
    await p.waitForSelector(".acComplete");
    await p.waitForSelector(".acUnlockBurst");
    assert.match(await card(2).innerText(), /Unlocked!/);

    for (let n = 2; n < order.length; n++) {
      const id = order[n],
        next = order[n + 1];
      assert.deepEqual(
        await p.evaluate(() => skillOrder.filter(unlocked)),
        order.slice(0, n + 1),
      );
      await p.evaluate((n) => {
        state.muted = n === 2;
        state.volume = n === 3 ? 0 : 70;
        state.reduced = n === 4;
      }, n);
      if (n === 5) await p.emulateMedia({ reducedMotion: "reduce" });
      if (n === 6) await p.emulateMedia({ reducedMotion: "no-preference" });
      await finish(id);
      assert.equal(await p.innerText(".acTitle h1"), "Your missions");
      assert.equal(await p.locator(".acComplete").count(), 1);
      const tier = await p.evaluate((id) => trackOf(id), id);
      const followingTier = next === undefined ? -1 : await p.evaluate((id) => trackOf(id), next);
      if (tier !== followingTier) {
        const cert = p.locator(`[data-certificate="${tier}"]`);
        await p.waitForFunction((tier) => document.activeElement?.dataset.certificate === String(tier), tier);
        assert.equal(await cert.isEnabled(), true);
        assert.equal(await p.locator(".acUnlockVeil").count(), 0);
        if (next === undefined) break;
        // The final certificate does not grant bonus XP or block the next
        // pathway; opening the next tab consumes its saved skill reveal.
        await p.click(`.acTabs button:nth-child(${followingTier + 1})`);
      }
      await p.waitForFunction(() =>
        $(".acCurrent .acStatus")?.innerText.includes("Unlocked!"),
      );
      assert.ok(
        await card(next).evaluate(
          (el) => el === document.activeElement && !el.disabled,
        ),
      );
      if (n !== 4 && n !== 5) await p.waitForSelector(".acUnlockBurst");
      else
        assert.equal(
          await p.locator(".acUnlockVeil,.acUnlockBurst").count(),
          0,
        );
      assert.deepEqual(
        await p.evaluate(() => window.played),
        n < 4 ? [] : notes,
      );
    }
    assert.equal(await p.evaluate(() => nextSkill()), -1);
    assert.ok(await p.evaluate(() => [0, 1, 2].every(certified)));
    assert.deepEqual(errors, []);
    console.log(
      "All 21 cards, one-time reveals, sound, mute, motion, replay and resume passed.",
    );
  } finally {
    await browser.close();
  }
})();
