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
    assert.equal(await p.locator(".acModule").count(), 10);
    await click('.acModule[data-skill="21"]');
    await p.waitForSelector(first);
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
    assert.match(await p.innerText(".pwHistory"), /13 passwords/);
    assert.equal(await p.evaluate(() => unlocked(8)), false);
    // Try all four choices of three categories and all practice exclusions.
    const checks = await p.evaluate(() => {
      const passes = (s) =>
        passwordChecks(s, s, practiceStudents[0]).checks.every(([ok]) => ok);
      return [
        "PlumPie5",
        "PlumPie!",
        "plumpie5!",
        "PLUMPIE5!",
        "Plum777",
        "justletters",
        "alllower",
        "Plum Pie",
        "mCheN47!!",
        "Maya!Pie7",
        "TreeCHEN58",
        "Plum16042013!",
        "Mch5!Tree",
        "notPASSWORD4!",
        "QwErTyUiOp9!",
        "1234567890Ab",
        "ABC123!!",
        "Qwerty12!",
      ].map(passes);
    });
    assert.deepEqual(checks, [
      true,
      true,
      true,
      true,
      ...Array(14).fill(false),
    ]);
    // No app requests should result from typing, checking or revealing text.
    await p.waitForLoadState("networkidle");
    p.on("request", (request) =>
      requests.push(request.url() + " " + (request.postData() || "")),
    );
    await p.fill(first, "apple");
    assert.equal(await p.locator("#pwRules .missing").count(), 2);
    await click(submit);
    assert.match(await p.innerText("#pwMessage"), /at least 8/i);
    await p.fill(first, "MayaSoda7!");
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
    assert.match(await p.innerText("#cue"), /8 characters/);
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
      "Password rules, privacy, Show Me, quick checks, awards and Mastery link passed.",
    );
  } finally {
    await browser.close();
  }
})();
