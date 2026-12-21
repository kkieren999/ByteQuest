// Exercise the real app with made-up input in a disposable browser profile.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  const p = await browser.newPage({
    viewport: { width: 1024, height: 640 },
    reducedMotion: "reduce",
  });
  const errors = [],
    requests = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.setDefaultTimeout(6000);
  p.setDefaultNavigationTimeout(30000);
  // Check every storage write, even if a later one overwrites the same key.
  await p.addInitScript(() => {
    window.savedValues = [];
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      window.savedValues.push(String(key), String(value));
      return set.call(this, key, value);
    };
  });
  const click = (s) => p.locator(s).first().click();
  const first = "#pwNew",
    confirm = "#pwConfirm",
    submit = "#pwSubmit";
  const madeUp = "Pencil!Moon3Swan",
    other = "KiTeOrchard6Tree",
    last = "moon!flute6mint";
  async function privacy() {
    const clean = await p.evaluate(
      (examples) => {
        const record = JSON.stringify([
          state,
          localStorage,
          sessionStorage,
          window.savedValues,
          window.location.href,
          pc?.text,
        ]);
        return examples.every((s) => !record.includes(s));
      },
      [madeUp, other, last, "Pencil!Moon"],
    );
    assert.ok(
      clean,
      "An entry reached the clipboard, browser storage, URL or state",
    );
    assert.ok(
      requests.every(
        (url) =>
          ![madeUp, other, last].some((s) =>
            decodeURIComponent(url).includes(s),
          ),
      ),
      "An entry reached the network",
    );
    assert.ok(
      !requests.some((url) => url.includes("neal.fun")),
      "The game should not load in the background",
    );
  }
  async function fillBoth(val) {
    await p.fill(first, val);
    await p.fill(confirm, val);
  }
  async function lesson(checkFeedback = false) {
    await p.waitForSelector("#pwLessonDistinct");
    assert.ok(await p.isHidden(first));
    if (checkFeedback) {
      await click("#pwLessonNames");
      assert.match(await p.innerText("#pwReason"), /personal clues/i);
      await click("#pwLessonSequence");
      assert.match(await p.innerText("#pwReason"), /familiar pattern/i);
    }
    await click("#pwLessonDistinct");
    assert.match(await p.innerText("#pwLesson .pwWin"), /unrelated words/i);
    if (checkFeedback) {
      await click("#pwLessonReuse");
      assert.match(await p.innerText("#pwReason"), /leaks/i);
      await click("#pwLessonSuffix");
      assert.match(await p.innerText("#pwReason"), /new words/i);
    }
    await click("#pwLessonFresh");
    assert.match(await p.innerText(".pwRecap"), /at least 15 characters/i);
    assert.equal(await p.evaluate(() => !!r.work.passwordDone), false);
    await click("#pwLessonContinue");
    await p.waitForSelector(first);
  }
  async function demo() {
    await click("footer .primary");
    await p.waitForSelector("#playback");
    await p.waitForSelector("#keyboard .lit", { timeout: 9000 });
    await p.waitForSelector("#playback", { state: "hidden", timeout: 30000 });
    assert.doesNotMatch(
      await p.innerText("#feedback"),
      /Try this step yourself/,
    );
    assert.equal(await p.evaluate(() => !!r.work.passwordDone), false);
  }
  try {
    await p.goto(process.env.URL || "http://localhost:3000/");
    const initialXP = await require("./prerequisites.cjs")(p, 21);
    await click(".acNav button:has-text('Missions')");
    assert.equal(await p.locator(".acModule").count(), 8);
    await click('.acModule[data-skill="21"]');
    await lesson(true);
    assert.equal(
      await p
        .locator(".pwInputs [data-field],.pwInputs [name],.pwInputs form")
        .count(),
      0,
    );
    assert.equal(await p.locator("#pwNew").getAttribute("type"), "password");
    assert.match(
      await p.innerText("#pwWarning"),
      /Never enter a real password/,
    );
    assert.match(await p.innerText(".pwBrand"), /Fictional school/);
    assert.match(await p.innerText(".pwHistory"), /unique, unpredictable/);
    assert.match(await p.innerText(".pwHistory"), /school’s rules/);
    assert.match(await p.innerText("#pwRules"), /At least 15 characters/);
    assert.equal(await p.evaluate(() => {
      const page = document.querySelector(".pwPage");
      return page.scrollWidth <= page.clientWidth;
    }), true);
    assert.equal(await p.evaluate(() => unlocked(8)), false);
    // No app requests should result from typing, checking or revealing text.
    await p.waitForLoadState("networkidle");
    p.on("request", (request) =>
      requests.push(request.url() + " " + (request.postData() || "")),
    );
    await p.fill(first, "apple");
    assert.equal(await p.locator("#pwRules .missing").count(), 2);
    await click(submit);
    assert.match(await p.innerText("#pwMessage"), /at least 15/i);
    await fillBoth("Tuba7!ReefMang");
    await click(submit);
    assert.match(await p.innerText("#pwMessage"), /at least 15/i);
    await fillBoth("velvet otter lantern");
    await click(submit);
    assert.match(await p.innerText("#pwMessage"), /classroom example/);
    await fillBoth("torch lime kite");
    assert.equal(await p.locator("#pwRules .missing").count(), 0);
    await p.fill(first, "MayaSoda7!Orchid");
    assert.match(await p.innerText("#pwMessage"), /Remove Maya/);
    await p.fill(first, madeUp);
    await p.fill(confirm, madeUp.toLowerCase());
    assert.match(await p.innerText("#pwMessage"), /differ/);
    await click(submit);
    assert.equal(
      await p.evaluate(() => document.activeElement.id),
      "pwConfirm",
    );
    await click('[aria-controls="pwNew"]');
    assert.equal(await p.getAttribute(first, "type"), "text");
    await p.focus(first);
    for (const key of ["Control+a", "Control+c", "Control+x", "Shift+F10"])
      await p.keyboard.press(key);
    assert.equal(await p.inputValue(first), madeUp);
    assert.ok(await p.isHidden("#menu"));
    await p.evaluate(() => {
      save();
    });
    await privacy();
    await click("#pwClear");
    assert.equal(await p.inputValue(first), "");
    assert.equal(await p.getAttribute(first, "type"), "password");
    assert.deepEqual(requests, []);
    await fillBoth(madeUp);
    await click('#studio [title="Close"]');
    await click('#tasks [title="School apps"]');
    assert.equal(await p.inputValue(first), "");
    await fillBoth(madeUp);
    await click("footer .reset");
    await click("dialog .primary");
    await lesson();
    assert.equal(await p.inputValue(first), "");
    await p.fill(first, madeUp);
    await demo();
    assert.equal(await p.inputValue(first), madeUp);
    assert.equal(await p.inputValue(confirm), "");
    assert.equal((await p.evaluate(() => pathwayXP(state))) - initialXP, 0);
    await privacy();
    await p.fill(confirm, madeUp);
    await click(submit);
    await p.waitForSelector(".checkIntro");
    assert.equal((await p.evaluate(() => pathwayXP(state))) - initialXP, 25);
    assert.match(await p.innerText("#lesson"), /kite/);
    assert.equal(await p.inputValue(first), "");
    await fillBoth(madeUp);
    await click(submit);
    assert.match(await p.innerText("#pwMessage"), /kite/);
    await privacy();
    await click("#backHome");
    assert.equal(await p.locator(first).count(), 0);
    await privacy();
    await p.reload();
    await click(".acFeature .acPrimary");
    await p.waitForSelector(first);
    assert.equal(await p.inputValue(first), "");
    assert.match(await p.innerText("#lesson"), /kite/);
    await click("footer button:first-of-type");
    assert.match(await p.innerText("#cue"), /15 characters/);
    await fillBoth(other);
    await click(submit);
    await p.waitForFunction(() => r.variant === 2);
    assert.match(await p.innerText("#lesson"), /moon/);
    assert.equal((await p.evaluate(() => pathwayXP(state))) - initialXP, 25);
    await fillBoth(other);
    await click(submit);
    assert.match(await p.innerText("#pwMessage"), /moon/);
    await p.fill(first, last);
    await p.press(first, "Enter");
    assert.equal(
      await p.evaluate(() => document.activeElement.id),
      "pwConfirm",
    );
    await p.fill(confirm, last);
    await p.press(confirm, "Enter");
    await p.waitForSelector(".acComplete");
    assert.equal((await p.evaluate(() => pathwayXP(state))) - initialXP, 125);
    assert.equal(await p.locator(first).count(), 0);
    await privacy();
    await p.keyboard.press("Escape");
    await click(".acTabs button:nth-child(3)");
    assert.match(await p.innerText(".acGame"), /Earn Proficiency/);
    assert.equal(await p.locator(".acGame a").count(), 0);
    // Keep previously earned certificates and replays. A gap in Essentials
    // still blocks new work in Mastery Challenges on the same device.
    await p.evaluate(() => {
      const book = progressBook();
      delete book.passed[passwordSkill];
      for (let i = 0; i <= 17; i++) book.passed[i] = true;
      book.awards[0] = book.awards[1] = Date.now();
      save();
    });
    await p.reload();
    assert.equal(
      await p.evaluate(
        () => unlocked(8) && !unlocked(18) && certified(0) && certified(1),
      ),
      true,
    );
    assert.equal(await p.evaluate(() => nextSkill()), 21);
    await click(".acNav button:has-text('Missions')");
    await click(".acTabs button:nth-child(3)");
    assert.ok(await p.locator('.acModule[data-skill="18"]').isDisabled());
    const game = p.locator(".acGame a");
    assert.equal(
      await game.getAttribute("href"),
      "https://neal.fun/password-game/",
    );
    assert.equal(await game.getAttribute("target"), "_blank");
    assert.equal(await game.getAttribute("rel"), "noopener noreferrer");
    assert.equal(await game.getAttribute("referrerpolicy"), "no-referrer");
    await privacy();
    assert.deepEqual(errors, []);
    console.log(
      "Passphrase lesson, rules, privacy, Show Me, quick checks, awards and Mastery link passed.",
    );
  } finally {
    await browser.close();
  }
})();
