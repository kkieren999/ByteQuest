// Walk all 23 simulator missions in order through the student UI.
const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const p = await b.newPage({
    viewport: process.env.SMALL
      ? { width: 1024, height: 640 }
      : { width: 1280, height: 720 },
    reducedMotion: "reduce",
  });
  try {
    const errors = [];
    p.setDefaultTimeout(7200);
    p.setDefaultNavigationTimeout(30000);
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e);
    });
    const url = process.env.URL || "http://localhost:3000/";
    const click = (s) => p.locator(s).first().click(),
      key = (k) => p.keyboard.press(k),
      fill = (s, v) => p.fill(s, v),
      wait = (s) => p.waitForSelector(s);
    const row = (id) => '.files [data-id="' + id + '"]',
      open = (id) => p.dblclick(row(id)),
      go = (id) => click('nav [data-id="' + id + '"]');
    const multi = async (a, ...ids) => {
      await click(row(a));
      for (const id of ids)
        await p.locator(row(id)).click({ modifiers: ["Control"] });
    };
    const doIt = (a) => click('[data-do="' + a + '"]'),
      field = (id, v) => fill("#ws-" + id, v);
    const step = async (n) => p.waitForFunction((n) => r.step === n, n);
    const make = async (name) => {
      await click('[title="New"]');
      await click('#menu [title="Folder"]');
      await p.keyboard.type(name);
      await key("Enter");
    };
    const passed = async (i) => {
      await wait("dialog[open], .acComplete");
      assert.ok(await p.evaluate((i) => passedSkill(i), i), "skill " + i);
      console.log("Passed", i, await p.evaluate((i) => catalogue[i][0], i));
    };
    const launch = async (i) => {
      await key("Escape");
      await click(".acNav button:has-text('Missions')");
      await click(
        ".acTabs button:nth-child(" +
          (await p.evaluate((i) => trackOf(i) + 1, i)) +
          ")",
      );
      await click(`.acModule[data-skill="${i}"]`);
      await wait("main");
      assert.equal(await p.locator("dialog[open]").count(), 0);
      await p.waitForFunction((i) => activity?.i === i, i);
    };
    const verify = async (i) => {
      await click(".acComplete button:has-text('Get my certificate')");
      await fill("#award input", "Avery Quick");
      await p.waitForSelector("#certDownload:not([disabled])");
      assert.match(await p.getAttribute("#certCanvas", "aria-label"), /Avery Quick/);
      const [d] = await Promise.all([
        p.waitForEvent("download"),
        click("#certDownload"),
      ]);
      const names = ["Digital Essentials", "Digital Proficiency", "Mastery Challenges"];
      assert.equal(d.suggestedFilename(), "ByteQuest - " + names[i] + ".pdf");
      if (process.env.CERT_DIR)
        await d.saveAs(process.env.CERT_DIR + "/certificate" + i + ".pdf");
      assert.equal(
        await p.evaluate(() =>
          localStorage.ctrlAcademyWeek.includes("Avery Quick"),
        ),
        false,
      );
      await click("#awardPage button");
    };
    const browse = async (trigger, place, name) => {
      await click(trigger);
      await click("#pick-" + place);
      await p.locator("#pickItems").getByText(name, { exact: true }).dblclick();
    };
    const ai = async () => {
      await p.selectOption("#ws-prompt", "2");
      await p.selectOption("#ws-disclose", "1");
      await doIt("safe");
    };
    const spreadsheet = async (values) => {
      for (let j = 0; j < 3; j++) await field("B" + (j + 2), String(values[j]));
      await key("Control+s");
      await step(1);
      await doIt("sum");
      await doIt("apply");
      await step(2);
      await click("#selectRange");
      await doIt("chart");
      await doIt("keep");
      await step(3);
    };
    const slides = async (text, master = false) => {
      await field("title", master ? "Student clubs" : "Club survey");
      await doIt("newSlide");
      await browse(
        "#insertFromFile",
        "docs",
        await p.evaluate(() => current().book),
      );
      await field("finding", text);
      await doIt("play");
      await key("ArrowLeft");
      await key("ArrowRight");
      await key("Escape");
      await doIt("saveDeck");
    };
    const email = async (subject, name) => {
      await field("to", "year7@school.example");
      await field("subject", subject);
      await field(
        "body",
        name.endsWith("pptx")
          ? "Good evening team, please review the attached presentation for our class."
          : "Good morning, attached is my report for feedback.",
      );
      await browse(
        "#mailAttach",
        name.endsWith("pptx") ? "docs" : "cloud",
        name,
      );
      await doIt("send");
    };
    const connect = async () => {
      await click("#tray");
      await click("#wifiList");
      await click("#chooseCampus");
      await click("#connectWifi");
    };
    const download = async (id) => {
      await click('#tasks [title="Microsoft Edge"]');
      await click("#getCells,#getTemplate");
      await click('[data-show="' + id + '"]');
    };
    await p.goto(url);
    await require("./prerequisites.cjs")(p, 0);
    await launch(0);
    await connect();
    await step(1);
    await click("#tray");
    await p.fill("#volume", "40");
    await passed(0);
    await launch(1);
    const explorer = '#tasks [title="File Explorer"]';
    await click(explorer);
    await click("#win [title=Minimise]");
    await click(explorer);
    await go("pics");
    await step(4);
    assert.equal(await p.evaluate(() => passedSkill(1)), false);
    await require("./multitask.cjs")(p, 1);
    await passed(1);
    await launch(2);
    await multi(2, 8);
    await step(1);
    await key("Control+c");
    await go("desktop");
    await key("Control+v");
    await passed(2);
    await launch(3);
    await make("Year 7");
    await open(101);
    await make("English");
    await step(2);
    await p.reload();
    await click(".acFeature .acPrimary");
    await step(2);
    await go("down");
    await click(row(2));
    await key("F2");
    await p.keyboard.type("English Review");
    await key("Enter");
    await step(3);
    await key("Control+x");
    await go("docs");
    await open(101);
    await open(102);
    await key("Control+v");
    await passed(3);
    await launch(4);
    assert.equal(await p.locator(row(2)).count(), 0);
    await click(row(7));
    await key("Control+c");
    await go("cloud");
    await key("Control+v");
    await step(1);
    await click(row(101));
    await doIt("ready");
    await passed(4);
    await launch(5);
    await download(9);
    await step(1);
    assert.equal(await p.evaluate(() => file(9).name), "River report.docx");
    await key("Control+x");
    await go("docs");
    await key("Control+v");
    await passed(5);
    await launch(6);
    await download(90);
    await open(90);
    for (const selector of ["#wordFile", "#saveAs", "#browseSave"])
      await click(selector);
    await fill("#saveName", "Reef Report");
    await click("#pick-cloud");
    await click("#confirmSave");
    await fill("#observation", "Turtle");
    await click("#saveDoc");
    for (const selector of [
      "#wordFile",
      "#exportPDF",
      "#createPDF",
      "#confirmSave",
      '#tasks [title="Microsoft Edge"]',
      "#attach",
      "#pick-cloud",
      '[data-upload="92"]',
      "#confirmOpen",
    ])
      await click(selector);
    await click('.attached + button:not(#handIn)');
    await step(6);
    await click("#handIn");
    await click(".checkReceipt .checkAgain");
    await step(7);
    await click("#confirmReceipt");
    await passed(6);
    await launch(7);
    await doIt("safe");
    await go("bin");
    await open(5);
    await click("#restoreProp");
    await passed(7);
    await launch(21);
    for (const id of ["#pwNew", "#pwConfirm"])
      await fill(id, "Pencil!Moon3Swan");
    await click("#pwSubmit");
    await passed(21);
    await launch(8);
    await make("Geography");
    await go("down");
    await click(row(6));
    await key("Control+x");
    await go("docs");
    await open(101);
    await key("Control+v");
    await step(2);
    await click(row(6));
    await key("Control+c");
    await go("cloud");
    await key("Control+v");
    await step(3);
    await go("bin");
    await open(5);
    await click("#restoreProp");
    await doIt("safe");
    await passed(8);
    await key("Escape");
    await verify(0);
    await launch(9);
    await fill(".search input", "rain");
    await click(row(6));
    await step(1);
    await p.dragAndDrop(row(6), 'nav [data-id="pics"]');
    await step(2);
    await multi(0, 3);
    await key("Control+x");
    await go("docs");
    await key("Control+v");
    await require("./multitask.cjs")(p, 9);
    await passed(9);
    await launch(10);
    assert.match(await p.innerText(".webArticle"), /Fieldwork.docx/);
    assert.equal(await p.innerText("#observation"), "Class notice\nMeet at the lab at 9 am.");
    await wait("#wmDivider");
    await click("#observation");
    await key("Control+Home");
    await key("Shift+End");
    await p.keyboard.type("Reef survey");
    await step(1);
    await p.reload();
    await click(".acFeature .acPrimary");
    await step(1);
    assert.equal(
      await p.innerText("#observation"),
      "Reef survey\nMeet at the lab at 9 am.",
    );
    await click("#observation");
    await key("Control+Home");
    await key("Shift+End");
    await key("Control+b");
    await step(2);
    await key("Control+s");
    await passed(10);
    await launch(11);
    await spreadsheet([5, 12, 7]);
    await passed(11);
    await launch(12);
    await slides("Music led with 12 of the 24 votes.");
    await passed(12);
    await launch(13);
    await field("query", "coral");
    await doIt("search");
    await doIt("institute");
    await field("cite", "Reef Institute (2025)");
    await doIt("cite");
    await passed(13);
    await launch(14);
    await p.selectOption("#ws-recipient", "Year 7 team");
    await p.selectOption("#ws-permission", "Can edit");
    await doIt("share");
    await step(0);
    await p.selectOption("#ws-permission", "Can view");
    await doIt("share");
    await email("Project update", "Report.docx");
    await passed(14);
    await launch(15);
    await doIt("report");
    await ai();
    await passed(15);
    await launch(16);
    await doIt("network");
    await connect();
    await click('#browser [title="Refresh"]');
    for (const [id, index] of [
      ["problem", 2],
      ["tried", 1],
      ["ask", 2],
    ])
      await p.selectOption("#ws-" + id, { index });
    await doIt("clear");
    await passed(16);
    await launch(17);
    await spreadsheet([13, 8, 11]);
    await slides("Art won with 13 votes");
    await email("Club results", "Challenge Clubs.pptx");
    await passed(17);
    await key("Escape");
    await verify(1);
    await p.reload();
    assert.equal(await p.evaluate(() => courseCount()), 19);
    assert.equal(
      await p.locator(".acFeature h2").innerText(),
      "Archive rescue",
    );
    await launch(18);
    for (const name of ["English", "Science", "Maths"]) await make(name);
    for (const [index, [j, dest]] of [
      [2, 101],
      [0, 102],
      [1, 103],
    ].entries()) {
      await go("down");
      await multi(j, j + 3, j + 6);
      await key("Control+x");
      await go("docs");
      await open(dest);
      await key("Control+v");
      await step(4 + index);
    }
    await go("docs");
    await open(102);
    await click(row(0));
    await key("Control+c");
    await go("cloud");
    await key("Control+v");
    await passed(18);
    await launch(19);
    assert.equal(await p.inputValue("#ws-B3"), "99");
    await spreadsheet([7, 9, 16]);
    await slides("Music led before. Sport won with 16 votes.", true);
    await passed(19);
    await launch(20);
    await doIt("report");
    await field("query", "coral");
    await doIt("search");
    await doIt("institute");
    await field("fact", "Corals are animals.");
    await field("cite", "Reef Institute (2025)");
    await doIt("cite");
    await ai();
    await passed(20);
    await launch(22);
    await require("./multitask.cjs")(p, 22);
    await passed(22);
    assert.equal(await p.evaluate(() => courseCount()), 23);
    assert.equal(await p.evaluate(() => nextSkill()), -1);
    await key("Escape");
    await verify(2);
    await click(".acTools button[title=Settings]");
    await click("#resetProgress");
    await click("#confirmReset");
    await wait(".acFeature");
    await p.waitForFunction(() => courseCount() === 0);
    assert.equal(
      await p.evaluate(() => Object.keys(progressBook().awards).length),
      0,
    );
    assert.deepEqual(errors, []);
    console.log(
      "All three certificates, resume, reset and independent progression passed.",
    );
  } catch (e) {
    console.error(
      await p.evaluate(() => [
        activity?.i,
        r?.step,
        current()?.title,
        pc?.active,
        document.querySelector("#feedback")?.innerText,
        document.querySelector("#cue")?.innerText,
      ]),
    );
    if (process.env.CERT_DIR)
      await p.screenshot({ path: process.env.CERT_DIR + "/fail.png" });
    throw e;
  } finally {
    await b.close();
  }
})();
