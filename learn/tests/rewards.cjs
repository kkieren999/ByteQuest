// Simulate pupils in isolated browser profiles. No real rewards or accounts.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1024, height: 640 } });
    const errors = [];
    p.on("pageerror", (err) => errors.push(err.message));
    p.setDefaultTimeout(5500);
    await p.goto(process.env.URL || "http://localhost:3000/", {
      timeout: 30000,
    });
    const click = (s) => p.locator(s).first().click(),
      act = (id) => click('[data-action="' + id + '"]'),
      go = (id) => click('[data-go="' + id + '"]'),
      open = (id) => click('[data-item="' + id + '"]');
    const store = async () => {
      await click(".acMenu");
      await click("dialog button:has-text('ByteShop')");
    };
    const balance = () => p.evaluate(() => coins());
    const reload = async () => {
      await p.reload({ timeout: 30000 });
      await p.waitForSelector(".acFeature");
    };
    const checkWidth = async () =>
      assert.ok(
        await p
          .locator("dialog")
          .evaluate((d) => d.scrollWidth <= d.clientWidth + 1),
      );
    await store();
    await open("inky");
    assert.ok(await p.isDisabled('[data-action="buy"]'));
    await act("wish");
    await act("exit");
    assert.match(await p.innerText(".rpGoal"), /40 coins to go/);
    await reload();
    await click(".rpGoal");
    await act("back");
    await act("afford");
    assert.equal(await p.locator(".rsCard").count(), 0);
    await act("exit");
    await p.evaluate(() => {
      const save = JSON.parse(localStorage.ctrlAcademyWeek);
      Object.assign(save, {
        screenSkipped: true,
        bonus: 980,
        agent: "Learner",
        reduced: true,
        muted: true,
      });
      save.pathways.passed[2] = true;
      localStorage.ctrlAcademyWeek = JSON.stringify(save);
    });
    await reload();
    await store();
    assert.equal(await balance(), 1000);
    await act("owned");
    for (const id of ["ninja", "pin", "click", "classic"])
      assert.equal(await p.locator('[data-item="' + id + '"]').count(), 1);
    assert.equal(await p.locator('[data-item="folder"]').count(), 0);
    await act("shop");
    for (const width of [360, 768, 1024, 1366]) {
      await p.setViewportSize({ width, height: 700 });
      await checkWidth();
    }
    await p.setViewportSize({ width: 1024, height: 640 });
    await act("open:orbitSky");
    assert.equal(await balance(), 1000);
    await act("buy");
    assert.equal(await balance(), 940);
    await act("setup");
    await p.locator(".psDesk").click({ position: { x: 250, y: 140 } });
    assert.match(await p.innerText(".psMessage"), /left click/);
    await p
      .locator(".psDesk")
      .click({ button: "right", position: { x: 250, y: 140 } });
    await go("Personalisation");
    await go("Colours");
    assert.ok(await p.isVisible(".psWarn"));
    await go("Background");
    await go("choose:Wallpaper:default");
    await go("apply");
    assert.equal(await balance(), 940);
    await go("choose:Wallpaper:orbitSky");
    await go("apply");
    assert.equal(await balance(), 945);
    await act("setup");
    await p.keyboard.press("Shift+F10");
    await go("Personalisation");
    await go("Background");
    await go("choose:Wallpaper:orbitSky");
    await go("apply");
    assert.equal(await balance(), 945);
    await act("back");
    for (const [id, slot, group, path] of [
      ["purple", "Cursor", "Accessibility", "Mouse pointer and touch"],
      ["iris", "Accent", "Personalisation", "Colours"],
      ["night", "Theme", "Personalisation", "Colours"],
    ]) {
      await open(id);
      await act("buy");
      const paid = await balance();
      await act("setup");
      await go("menu");
      await go("Personalisation");
      if (group !== "Personalisation") await go(group);
      await go(path);
      await go("expand:" + slot);
      await go("choose:" + slot + ":" + id);
      await go("apply");
      assert.equal(await balance(), paid + 5);
      await act("back");
    }
    for (const id of [
      "orbit",
      "shoot",
      "helmet",
      "inky",
      "star",
      "arcade",
      "shades",
    ]) {
      await open(id);
      await act("buy");
      await act("equip");
      await act("back");
    }
    assert.equal(await p.locator(".rpSpark").count(), 0);
    await act("sets");
    await act("open:set0");
    await act("equip");
    await act("exit");
    await reload();
    assert.equal(await p.locator(".rpGoal").count(), 0);
    assert.equal(await p.locator(".rpSummary .rpBanner").count(), 1);
    assert.equal(
      await p.locator(".bqDash .scene .pal .pet").getAttribute("alt"),
      "Inky",
    );
    assert.equal(await p.locator(".bqDash .scene .pal > svg").count(), 1);
    assert.deepEqual(
      await p.evaluate(() => [
        experience(state),
        state.setups.length,
        state.gear.Banner,
        state.gear.Theme,
        state.gear.Accent,
        state.gear.Cursor,
        state.gear.Sound,
        state.gear.Effect,
      ]),
      [100, 4, "set0", "night", "iris", "purple", "arcade", "shoot"],
    );
    await require("./prerequisites.cjs")(p, 3);
    await click(".acNav button:has-text('Missions')");
    await click('[data-skill="3"]');
    await p.waitForSelector("#hero");
    const checkpoint = () =>
      p.evaluate(() => [r.step, activity.i, r.files.map((x) => x.name)]);
    const before = await checkpoint();
    await click("#wallet");
    await open("inky");
    await act("remove");
    await act("exit");
    assert.deepEqual(await checkpoint(), before);
    assert.equal(await p.getAttribute("#desktop", "data-wall"), "orbitSky");
    assert.ok(
      await p.evaluate(() =>
        getComputedStyle(desk).backgroundImage.includes(mascotSources.orbit),
      ),
    );
    assert.equal(await p.locator("#hero .pet").getAttribute("alt"), "Floppy");
    assert.deepEqual(errors, []);
    console.log(
      "Rewards passed. Previews, goals, budgets, desktop setup, bonuses, equipped gear, achievements, sets, saved progress and lesson continuity.",
    );
  } finally {
    await browser.close();
  }
})();
