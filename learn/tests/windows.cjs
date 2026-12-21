// Desktop regressions, using only a disposable browser profile.
const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(4500);
    const click = (s) => p.locator(s).click(),
      key = (k) => p.keyboard.press(k),
      row = (i) => '.files [data-id="' + i + '"]',
      open = (i) => p.dblclick(row(i)),
      folder = (k) => click('nav [data-id="' + k + '"]'),
      task = (n) => click('#tasks [title="' + n + '"]'),
      answer = (s) =>
        p
          .locator("#pcLayer")
          .getByRole("button", { name: s, exact: true })
          .click(),
      ctrl = (key) => p.keyboard.press("Control+" + key);
    await p.goto(process.env.URL || "http://localhost:3000/");
    await click(".acNav button:last-child");
    await click("#skipScreen");
    await folder("down");
    await open(0);
    assert.match(await p.innerText("#wordTitle"), /Volcanoes/);
    await p.fill("#observation", "Lava");
    await click("#office [title=Minimise]");
    assert(await p.isVisible('#tasks .minimised[title="Word documents"]'));
    await task("Word documents");
    assert.equal(await p.innerText("#observation"), "Lava");
    await click("#office [title=Close]");
    await answer("Cancel");
    await ctrl("s");
    await p.fill("#observation", "Magma");
    await click("#office [title=Close]");
    await answer("Don’t Save");
    await task("Word documents");
    await p.locator(".recentDoc").filter({ hasText: "Volcanoes" }).click();
    assert.equal(await p.innerText("#observation"), "Lava");
    await click("#wordFile");
    await click("#saveAs");
    await click("#browseSave");
    await click("#pick-docs");
    await p.fill("#saveName", "My work");
    await key("Enter");
    await p.fill("#observation", "Copy");
    await p.locator("#observation").selectText();
    await click("[data-command=bold]");
    await click("#saveDoc");
    assert.equal(await p.evaluate(() => file(0).content), "Lava");
    await task("File Explorer");
    await folder("docs");
    await open(100);
    assert.equal(await p.innerText("#observation"), "Copy");
    assert(await p.isVisible("#observation b,#observation strong"));
    await click("#office [title=Close]");
    await open(100);
    assert(await p.isVisible("#observation b,#observation strong"));
    await key("F12");
    await click("#confirmSave");
    await answer("No");
    await key("Escape");
    await click("#office [title=Close]");
    await folder("down");
    await click(row(0));
    await ctrl("c");
    await folder("docs");
    await ctrl("v");
    await ctrl("v");
    assert.equal(await p.innerText("#pcTitle"), "Replace or Skip Files");
    await answer("Compare info");
    await answer("Keep both");
    assert.equal(
      await p.evaluate(() => r.files.filter((f) => f.p === "docs").length),
      3,
    );
    await click(row(100));
    await key("F2");
    await ctrl("a");
    await p.keyboard.type("Mistake.pdf");
    await key("Enter");
    await answer("No");
    assert.equal(await p.evaluate(() => name(100)), "My work.docx");
    await click(row(100));
    await key("Delete");
    await folder("bin");
    assert.match(await p.innerText(".files"), /Original location/);
    await p.click(row(100), { button: "right" });
    assert.doesNotMatch(await p.innerText("#menu"), /Cut|Rename|Copy/);
    await click("#menu [title=Delete]");
    await answer("No");
    await click(".toolbar [title=Restore]");
    assert.equal(await p.evaluate(() => parent(100)), "docs");
    await folder("down");
    await open(5);
    await p.fill("#notepad textarea", "A note");
    await click("#notepad [title='New tab']");
    await p.fill("#notepad textarea", "Second note");
    await p.locator("#notepad .edgeTab button").first().click();
    assert.equal(await p.inputValue("#notepad textarea"), "A note");
    await p.locator("#notepad .edgeTab [title='Close tab']").last().click();
    await answer("Don’t Save");
    await click("#notepad [title=Close]");
    await answer("Save");
    await open(5);
    assert.equal(await p.inputValue("#notepad textarea"), "A note");
    await click("#notepad [title=Close]");
    await open(1);
    assert(await p.isVisible(".pdfPage"));
    await click("#browser [title=Close]");
    await click("#backHome");
    assert.deepEqual(errors, []);
    console.log(
      "Windows app switching, draft prompts, file identity, format, dialogs, keyboard, collision and Recycle Bin passed",
    );
  } finally {
    await b.close();
  }
})();
