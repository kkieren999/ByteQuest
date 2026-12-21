// Disposable local simulator. Training mail never leaves this browser.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const p = await browser.newPage({
    viewport: { width: 1024, height: 640 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(7000);
  p.setDefaultNavigationTimeout(30000);
  const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  const click = s => p.locator(s).first().click();
  try {
    await p.goto(process.env.URL || "http://localhost:3000/");
    await p.getByRole("button", {name: "Start learning"}).click();
    await click(".acModule:first-child");
    await p.waitForFunction(() => activity?.i === 0 && current()?.wifi);
    await require("./prerequisites.cjs")(p, 14);
    await p.evaluate(() => {
      document.querySelector("dialog[open]")?.close();
      // Exercise the original Outlook workshop independently of the new
      // mission card, which opens its own assessed mailbox.
      const i = 14, mode = "test", k = i + mode;
      const run = { ...coursePC(i), i, mode };
      progressBook().runs[k] = run;
      startPC({ i, mode, k, steps: courseSteps(i, mode, run), run });
    });
    await p.selectOption("#ws-recipient", "Year 7 team");
    await p.selectOption("#ws-permission", "Can view");
    await click('[data-do="share"]');
    await p.waitForFunction(() => current()?.app === "email");
    assert.equal(await p.isVisible("#ws-to"), false);
    await click("#owOther");
    assert.match(await p.innerText(".owRows"), /House sports news/);
    await click("#owFocused");
    const search = p.getByRole("searchbox", {name: "Search mail"});
    await search.fill("field notes");
    assert.equal(await p.locator(".owRow").count(), 1);
    await search.clear();
    await click("#outlookNew");
    assert.equal(await p.inputValue("#ws-subject"), "");
    await click("#owPick-to");
    await click('[data-contact="year7@school.example"]');
    assert.equal(await p.inputValue("#ws-to"), "year7@school.example");
    await click("#owCc");
    await p.fill("#ws-cc", "class@school.example");
    await p.fill("#ws-subject", "Project update");
    const body = "Good morning, attached is my report for feedback.";
    await p.fill("#ws-body", body);
    await click("#insertTab");
    await click("#mailAttach");
    await click("#pick-cloud");
    await p.locator("#pickItems").getByText("Report.docx", {exact: true}).dblclick();
    await p.waitForSelector("#removeAttach");
    assert.equal(await p.inputValue("#ws-body"), body);
    await click("#owSend");
    assert.match(await p.innerText("#feedback"), /extra recipients/);
    assert.equal(await p.evaluate(() => current().ok()), false);
    await p.fill("#ws-cc", "");
    await click("#owClose");
    await p.setViewportSize({width: 1440, height: 900});
    assert.equal(await p.isVisible(".owReader"), true);
    await click('[data-folder="1"]');
    assert.equal(await p.inputValue("#ws-body"), body);
    assert.match(await p.innerText("#removeAttach"), /Report.docx/);
    await p.keyboard.press("Control+Enter");
    await p.waitForFunction(() => passedSkill(14));
    assert.deepEqual(errors, []);
    console.log("Passed Outlook inbox, contacts, draft, access check, attachment and send.");
  } finally {
    await browser.close();
  }
})();
