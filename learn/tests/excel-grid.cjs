// Isolate the spreadsheet controls from progression, mission data and game state.
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");
const asset = name => path.join(__dirname, "..", name);

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM});
  try {
    const page = await browser.newPage({viewport:{width:1024,height:640}});
    const errors = [];
    page.on("pageerror", e => errors.push(String(e)));
    page.setDefaultTimeout(3500);
    await page.setContent('<div style="display:flex;width:665px;height:360px"><div id="host"></div></div>');
    for (const name of ["style.css","excel-grid.css"]) await page.addStyleTag({path:asset(name)});
    for (const name of ["excel-engine.js","excel-grid.js"]) await page.addScriptTag({path:asset(name)});
    await page.evaluate(() => {
      window.book = {
        cells:{A1:"Club",B1:"Votes",C1:"More",D1:"Total",A2:"Sport",B2:"7",C2:"5",A3:"Music",B3:"6",C3:"5"},
        formats:{A1:{bold:true},C3:{format:"currency"}},
        validation:{range:"E2:E6",options:["Yes","No"]},
        conditional:{range:"D2:D6",threshold:12}
      };
      window.commands = [];
      window.mount = readOnly => window.grid = ExcelGrid.mount(document.querySelector("#host"), {
        book, readOnly,
        onEdit(updates) {
          if (Object.entries(updates).some(([ref,v])=>!ExcelEngine.accepts(book,ref,v))) return false;
          Object.assign(book.cells,updates);
        },
        onCommand(cmd, detail) {
          if (cmd === "fill") { ExcelEngine.fill(book, detail); grid.refresh(); }
          commands.push([cmd,detail]);
        }
      });
      mount(false);
    });
    const name = page.locator(".xg-name");
    const formula = page.locator(".xg-formula");
    const cell = ref => page.locator('[data-cell="' + ref + '"]');
    const key = value => page.keyboard.press(value);
    const go = async range => { await name.fill(range); await name.press("Enter"); };
    const value = ref => page.evaluate(r=>book.cells[r], ref);
    const drag = async (from, to) => {
      const mid = async locator => { const b = await locator.boundingBox(); return [b.x+b.width/2,b.y+b.height/2]; };
      await page.mouse.move(...await mid(from));
      await page.mouse.down();
      await page.mouse.move(...await mid(to), {steps:8});
      await page.mouse.up();
    };
    assert.equal(await cell("C3").innerText(),"$5.00");
    await go("b4");
    assert.equal(await name.inputValue(),"B4");
    await key("Shift+ArrowLeft");
    await key("Shift+ArrowUp");
    assert.equal(await name.inputValue(),"A3:B4");
    await drag(cell("A2"),cell("C6"));
    assert.equal(await name.inputValue(),"A2:C6");
    await page.locator('[data-column="B"]').click();
    assert.equal(await name.inputValue(),"B1:B24");
    await page.locator('[data-row="3"]').click();
    assert.equal(await name.inputValue(),"A3:H3");
    await cell("D2").click();
    await page.keyboard.type("=");
    await cell("B2").click();
    await page.keyboard.type("+");
    await cell("C2").click();
    await key("Enter");
    assert.equal(await value("D2"),"=B2+C2");
    assert.equal(await cell("D2").innerText(),"12");
    assert.match(await cell("D2").getAttribute("class"), /xg-highlight/);
    await cell("D2").dblclick();
    await page.locator(".xg-editor").fill("=C2");
    await key("Escape");
    assert.equal(await value("D2"),"=B2+C2");
    await key("Control+c");
    await key("ArrowDown");
    await key("Control+v");
    assert.equal(await value("D3"),"=B3+C3");
    await go("D2:D3");
    await key("Delete");
    assert.equal(await value("D2"),"");
    await go("D2");
    await formula.fill("=SUM(");
    await drag(cell("B2"),cell("C2"));
    await page.keyboard.type(")");
    await key("Enter");
    assert.equal(await value("D2"),"=SUM(B2:C2)");
    await go("D2");
    await drag(page.locator(".xg-handle"),cell("D3"));
    assert.equal(await value("D3"),"=SUM(B3:C3)");
    assert.equal(await cell("D3").innerText(),"11");
    await go("B2");
    await key("F2");
    await page.locator(".xg-editor").fill("8");
    await key("Tab");
    assert.equal(await name.inputValue(),"C2");
    assert.equal(await cell("D2").innerText(),"13");
    await formula.fill("20");
    await page.locator('[data-xg-action="cancel"]').click();
    assert.equal(await value("C2"),"5");
    await go("A5");
    await page.evaluate(() => {
      const data = new DataTransfer();
      data.setData("text/plain","Art\t3\r\nChess\t6\r\n");
      document.activeElement.dispatchEvent(new ClipboardEvent("paste",{clipboardData:data,bubbles:true}));
    });
    assert.equal(await value("B6"),"6");
    await cell("E2").locator("select").selectOption("Yes");
    assert.equal(await value("E2"),"Yes");
    await go("E2");
    await page.keyboard.type("Invalid");
    await key("Enter");
    assert.equal(await value("E2"),"Yes");
    await key("Control+s");
    await key("Control+z");
    await page.locator('[data-column="B"] .xg-edge').dblclick();
    assert.deepEqual(await page.evaluate(()=>commands.slice(-3).map(([cmd])=>cmd)),["save","undo","autofit"]);
    await page.evaluate(() => { book.filter={range:"A1:D6",column:"B",min:7}; grid.refresh(); });
    assert.equal(await cell("A3").isVisible(),false);
    await go("B2");
    await key("ArrowDown");
    assert.equal(await name.inputValue(),"B7");
    await go("H24");
    await page.keyboard.type("<b>safe</b>");
    await key("Enter");
    assert.equal(await cell("H24").innerText(),"<b>safe</b>");
    await page.evaluate(() => { grid.destroy(); mount(true); });
    await cell("B2").click();
    await page.keyboard.type("100");
    await key("Delete");
    assert.equal(await value("B2"),"8");
    assert.deepEqual(errors, []);
    console.log("Excel worksheet input, navigation, clipboard, formula references, fill, formatting, validation and filters passed.");
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode=1; });
