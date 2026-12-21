// Check the same UI with a development server or an isolated classroom HTML file.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const offline = !!process.env.STANDALONE;
const url = offline
  ? "http://localhost/Ctrl-Academy.html"
  : process.env.URL || "http://localhost:3000/";

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1024, height: 640 } });
    p.setDefaultTimeout(6500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (req) => {
      const target = new URL(req.url());
      if (offline ? target.href !== url : target.origin !== new URL(url).origin)
        errors.push(target.href.slice(0, 100));
    });
    if (offline) {
      // Load just the generated file from disk at a test origin so browser
      // storage works without network access or file URL permissions.
      await p.route(url, (route) =>
        route.fulfill({
          path: path.resolve(__dirname, "../Ctrl-Academy.html"),
          contentType: "text/html; charset=utf-8",
        }),
      );
      await p.context().setOffline(true);
    }
    await p.goto(url, { timeout: 30000 });
    await p.waitForSelector(".acFeature");
    const assets = await p.evaluate(async () => {
      await document.fonts.ready;
      await document.fonts.load('14px "JetBrains Mono"');
      const names = Object.keys(mascotSources);
      for (const key of names) {
        const image = new Image();
        image.src = mascotSources[key];
        await image.decode();
        if (image.naturalWidth !== 480) throw Error(key);
      }
      return {
        mascots: names.length,
        fonts: Array.from(document.fonts)
          .filter((f) => f.status === "loaded")
          .map((f) => f.family.replaceAll('"', ""))
          .sort(),
        tagline: $(".acFeature h1").innerText,
        visible: $(".bqDash .metrics").getBoundingClientRect().bottom <= innerHeight,
      };
    });
    assert.deepEqual(assets, {
      mascots: 8,
      fonts: ["Inter", "JetBrains Mono", "Space Grotesk"],
      tagline: "Learn. Explore. Level up.",
      visible: true,
    });
    const help = p.getByRole("button", { name: "How it works" });
    const guide = p.getByRole("dialog", { name: "How ByteQuest works" });
    await help.click();
    assert.equal(await guide.locator("li").count(), 3);
    await guide.locator("summary").click();
    assert.ok(await guide.getByText("Stay safe.").isVisible());
    await p.keyboard.press("Escape");
    assert.ok(await guide.isHidden());
    await help.click();
    await guide.getByRole("button", { name: "Start learning" }).click();
    await p.waitForSelector(".acCurrent");
    assert.ok(await guide.isHidden());

    await require("./prerequisites.cjs")(p, 0);
    // Exercise an old save with a mascot ID and perk. Opening the shop and
    // spending credits should immediately update both visible balances.
    await p.evaluate(() => {
      const record = JSON.parse(localStorage.ctrlAcademyWeek);
      Object.assign(record, {
        avatar: "🐙",
        agent: "Demo",
        bonus: 100,
        screenSkipped: true,
        reduced: true,
        contrast: true,
        large: true,
      });
      record.pathways.passed[0] = true;
      localStorage.ctrlAcademyWeek = JSON.stringify(record);
    });
    await p.reload({ timeout: 30000 });
    await p.waitForSelector("body.lowMotion.contrast.bigText .acFeature");
    assert.equal(await p.innerText(".acFeature h1"), "Welcome back, Demo!");
    assert.equal(await p.evaluate(() => document.getAnimations().length), 0);
    await p.click(".bqDash .pathItem:first-child");
    assert.equal(await p.innerText(".acStats [data-coin-count]"), "120");
    assert.equal(await p.evaluate(() => document.getAnimations().length), 0);
    await p.click(".acNav button:nth-child(3)");
    assert.equal(await p.locator(".acPassport .acRow").count(), 21);
    assert.equal(await p.locator(".acPassport .acPassed").count(), 1);
    await p.click(".acTools [title='Rewards shop']");
    await p.click('[data-item="mint"]');
    assert.equal(await p.evaluate(() => coins()), 120);
    await p.click('[data-action="buy"]');
    await p.click('[data-action="equip"]');
    await p.click('[data-action="exit"]');
    assert.deepEqual(
      await p.locator("#hub [data-coin-count]").allTextContents(),
      ["70", "70"],
    );
    await p.click(".acItem:has-text('Nickname and avatar')");
    assert.equal(
      await p.getAttribute(".avatars input:checked + span img", "alt"),
      "inky",
    );
    await p.click("#identity .primary");
    assert.equal(await p.getAttribute(".acPair .portrait", "alt"), "inky");
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await p.click(".acNav button:first-child");
    await p.click(".acNav button:has-text('Missions')");
    await p.click('[data-skill="1"]');
    await p.waitForSelector(".playing #hero");
    assert.ok(
      await p.evaluate(
        () => parseFloat(getComputedStyle($("#lesson > p")).fontSize) >= 18,
      ),
    );
    await p.click("#backHome");
    await p.reload({ timeout: 30000 });
    assert.equal(await p.innerText(".acFeature h2"), "Windows & multitasking");
    await p.click(".bqDash .pathItem:first-child");
    assert.equal(await p.innerText(".acStats [data-coin-count]"), "70");
    assert.deepEqual(errors, []);
    console.log(
      offline ? "Standalone" : "Hosted",
      "Digital Playground assets, progress, rewards, accessibility and resume passed.",
    );
  } finally {
    await browser.close();
  }
})();
