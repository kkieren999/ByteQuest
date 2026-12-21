// Verify that getting help and watching a demo cannot pass a check.
const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const p = await b.newPage({ viewport: { width: 1024, height: 640 } });
  const errors = [];
  p.setDefaultTimeout(5500);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  try {
    const click = (s) => p.locator(s).first().click();
    const url = process.env.URL || "http://localhost:3000/";
    await p.goto(url, { timeout: 30000 });
    const checkTask = async () => {
      await p.waitForSelector("main");
      assert.equal(await p.locator("dialog[open]").count(), 0);
      assert.doesNotMatch(
        await p.innerText("aside"),
        /Teach me|Test me|Independent check/i,
      );
      assert.match(await p.innerText("footer"), /Hint/);
      assert.match(await p.innerText("footer"), /Show me/);
      assert.ok(await p.locator("body.details aside").isVisible());
    };
    // The first skill opens directly even on a new device.
    await click(".acNav button:has-text('Missions')");
    await click(".acModule:first-child");
    await checkTask();
    assert.ok(await p.locator("#tray svg:nth-child(2)").isVisible());
    await click("footer .primary");
    await p.waitForSelector("#playback");
    await click("#playback button.primary");
    await p.waitForSelector("#playback", { state: "hidden" });
    assert.deepEqual(
      await p.evaluate(() => [r.step, r.helpStep, !!r.connected]),
      [0, 0, false],
    );
    await click("#backHome");
    await click(".acFeature .acPrimary");
    await checkTask();
    await p.evaluate(() => localStorage.removeItem("ctrlAcademyWeek"));
    await p.reload({ timeout: 30000 });
    assert.doesNotMatch(await p.innerText("#hub"), /Skill Scan/i);
    await require("./prerequisites.cjs")(p, 0);
    await click(".acFeature .acPrimary");
    assert.doesNotMatch(await p.innerText("#hub"), /Skill Scan/i);
    assert.equal(await p.locator(".acModule:enabled").count(), 1);
    const challenge = p.locator(".acModule[data-skill='8']");
    assert.ok(await challenge.isDisabled());
    assert.match(await challenge.innerText(), /Complete skill 09/);
    await click(".acModule:first-child");
    await checkTask();
    await click("#tray");
    await click("#wifiList");
    await click("#choosePublic");
    assert.match(await p.innerText("#feedback"), /try again/);
    await click("#chooseCampus");
    await click("#connectWifi");
    assert.equal(await p.evaluate(() => r.helpStep), undefined);
    await click("footer button:first-of-type");
    await p.waitForSelector("#cue");
    await checkTask();
    assert.deepEqual(
      await p.evaluate(() => [r.step, r.helpStep, r.connected]),
      [1, 1, true],
    );
    await click("#backHome");
    await p.reload({ timeout: 30000 });
    await click(".acFeature .acPrimary");
    await checkTask();
    assert.deepEqual(
      await p.evaluate(() => [r.step, r.helpStep, r.connected]),
      [1, 1, true],
    );
    const snapshot = () =>
      p.evaluate(() => JSON.stringify([state, localStorage.ctrlAcademyWeek]));
    const before = await snapshot();
    await click("footer .primary");
    await p.waitForSelector("#playback", { state: "hidden", timeout: 15000 });
    assert.equal(await snapshot(), before);
    await click("#tray");
    await p.fill("#volume", "40");
    const checkVolumeOnly = async (target = 65) => {
      await p.waitForFunction(() => r.review?.total === 1);
      await checkTask();
      assert.match(await p.innerText("#lesson"), /Quick check 1 of 1/);
      assert.match(await p.innerText("#lesson"), /Set the volume/);
      assert.ok((await p.innerText("#lesson")).includes(target + "%"));
      assert.deepEqual(
        await p.evaluate(() => [
          r.step,
          r.connected,
          r.loudness,
          r.helpStep ?? null,
          r.review.pending.length,
          courseCount(),
          pathwayXP(state),
        ]),
        [1, true, 10, null, 1, 0, 25],
      );
    };
    await checkVolumeOnly();
    await click("#backHome");
    await p.reload({ timeout: 30000 });
    assert.match(await p.innerText(".acFeature"), /1 check left/);
    await click(".acFeature .acPrimary");
    await checkVolumeOnly();
    // Repeating the original answer cannot pass the new example.
    await click("#tray");
    await p.fill("#volume", "40");
    assert.equal(await p.evaluate(() => r.helpStep), undefined);
    assert.equal(await p.evaluate(() => current().ok()), false);
    await click("footer button:first-of-type");
    assert.equal(await p.isVisible("#volume"), true);
    assert.match(await p.innerText("#cue"), /40%.*right.*65%/);
    await p.fill("#volume", "65");
    await checkVolumeOnly(25);
    await click("footer .reset");
    assert.match(await p.innerText("dialog"), /Restart this task/);
    await click("dialog .primary");
    await checkVolumeOnly(25);
    await click("#tray");
    await p.fill("#volume", "25");
    await p.waitForSelector(".acComplete");
    assert.equal(await p.evaluate(() => courseCount()), 1);
    assert.match(await p.innerText(".acComplete"), /100 XP/);
    assert.equal(await p.evaluate(() => pathwayXP(state)), 125);
    await p.waitForSelector('[data-skill="1"].acCurrent');
    await click('[data-skill="1"]');
    await checkTask();
    assert.ok(await p.locator("#tray svg:nth-child(2)").isVisible());
    await click("footer .primary");
    await p.waitForSelector("#playback");
    await click("#playback button.primary");
    await p.waitForSelector("#playback", { state: "hidden" });
    assert.deepEqual(
      await p.evaluate(() => [r.step, r.helpStep, !!r.connected]),
      [0, 0, false],
    );
    await click("#backHome");
    await click(".acNav button:last-child");
    await click("#skipScreen");
    await p.waitForSelector("body.inLab");
    await click("footer .primary");
    await p.waitForSelector(".acFeature");
    await click(".acNav button:last-child");
    await p.waitForSelector("body.inLab");
    await click("#backHome");
    for (const n of [320, 375, 460, 768, 980, 1024, 1140, 1366]) {
      await p.setViewportSize({ width: n, height: 740 });
      for (const index of [2, 3, 1]) {
        await click(
          index === 2
            ? ".acNav button:has-text('Missions')"
            : ".acNav button:nth-child(" + index + ")",
        );
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          "overflow at " + n + " page " + index,
        );
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      "Direct entry, sequential gating, help, resume, Show me isolation, task-only checks, Practice PC and responsive layouts passed.",
    );
  } finally {
    await b.close();
  }
})();
