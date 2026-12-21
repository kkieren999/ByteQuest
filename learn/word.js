// Desktop Word practice. Text and formatting live on each virtual file.
const reefIntro =
  "You are studying wildlife on a coral reef. Record the animal you spotted during your survey.";
const wordFonts = [
  "Aptos (Body)",
  "Arial",
  "Calibri",
  "Georgia",
  "Times New Roman",
  "Verdana",
];
const wordScale = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 36];
const wordTabs = [
  "File",
  "Home",
  "Insert",
  "Draw",
  "Design",
  "Layout",
  "References",
  "Mailings",
  "Review",
  "View",
  "Help",
];
// Rebuild a restricted set of formatting tags, including when loading imported progress.
function schoolPicture() {
  return '<img data-school-picture="true" alt="Byte, your learning companion" src="assets/mascots/click.png" width="110">';
}
function observationTarget() {
  return (
    current()?.observation ||
    (activity?.i === 6 && activity.mode === "test" ? "Turtle" : "Coral")
  );
}
function validObservation(text) {
  if (activity?.i === 6)
    return studyText(text) === studyText(observationTarget());
  return new RegExp(`^${observationTarget()}\\b`, "i").test(text.trim());
}
function safeDocument(f) {
  if (!f.rich) return esc(f.content || "").replaceAll("\n", "<br>");
  const tmp = document.createElement("template");
  tmp.innerHTML = String(f.rich).slice(0, 24000);
  function clean(node, depth = 0) {
    if (node.nodeType === 3) return esc(node.nodeValue);
    if (depth > 40) return "";
    const tag = node.nodeName.toLowerCase();
    if (tag === "br") return "<br>";
    if (tag === "img" && node.hasAttribute("data-school-picture"))
      return schoolPicture();
    const inner = Array.from(node.childNodes, (c) => clean(c, depth + 1)).join(
      "",
    );
    if (tag === "font") {
      const colour = node.getAttribute("color");
      if (/^#[0-9a-f]{6}$/i.test(colour))
        return '<font color="' + colour + '">' + inner + "</font>";
    }
    if (
      [
        "table",
        "tbody",
        "tr",
        "td",
        "th",
        "div",
        "p",
        "b",
        "i",
        "u",
        "strong",
        "em",
        "s",
        "strike",
        "ul",
        "ol",
        "li",
        "sub",
        "sup",
        "h2",
        "h3",
      ].includes(tag)
    )
      return "<" + tag + ">" + inner + "</" + tag + ">";
    return inner;
  }
  return clean(tmp.content);
}
function wordData() {
  const d = pc.word;
  return {
    content: d.text,
    rich: d.rich,
    format: { ...d.format },
    worksheet: d.worksheet,
  };
}
function wordApp() {
  closePanels();
  if ($("#office").firstChild) return showApp("office");

  if (current()?.multi && file(80)) return openWord(80);
  if (phase() >= 2) return openWord(phase() === 2 ? 90 : 91);
  pc.word = null;
  showApp("office");
  wordBack("Home");
}
function openWord(id, force = false) {
  const f = file(id);
  if (id != null && !f) return warn("Choose an existing Word document.");
  if (!force && pc.word?.id === id) {
    showApp("office");
    return wordReturn();
  }
  if (!force && pc.word?.dirty)
    return unsaved("office", () => openWord(id, true));
  if (f) rememberOpened(f.id);
  const worksheet = !!f?.worksheet || [90, 91].includes(id);
  const recovered =
    id === 91 &&
    phase() === 3 &&
    typeof r.draft === "string" &&
    r.draft !== (f.content || "");
  const examples = {
    0: "Volcanoes\n\nHow do volcanoes form?",
    2: "Book review\n\nTitle and author\n\nMy favourite chapter",
    7: "Algebra\n\nSolve for x.\n\n2x + 5 = 17",
  };
  const text = recovered
    ? r.draft
    : (f?.content ?? examples[f?.source ?? id] ?? "");
  const defaults = {
    font: 0,
    size: 11,
    align: "left",
    spacing: 1.45,
    margin: 9,
    colour: "#164c93",
  };
  pc.word = {
    id,
    worksheet,
    place: f?.p || "docs",
    text,
    rich: recovered ? esc(text) : safeDocument({ ...f, content: text }),
    dirty: recovered || !f,
    zoom: 100,
    tab: "Home",
    format: { ...defaults, ...f?.format },
    ruler: true,
  };
  const w = $("#office");
  w.replaceChildren();
  showApp("office");
  wordReturn();
  if (id === 91 && phase() === 3 && !demo)
    $("#observation").focus({ preventScroll: true });
}
function wordReturn() {
  $(".backstage")?.remove();
  const d = pc.word,
    w = $("#office");
  if (!d) {
    closeApp("office");
    return;
  }
  if ($("#wordBody")) {
    $("#wordBody").hidden = false;
    wordStatus();
    return;
  }
  const sheet = d.worksheet
    ? `<div class="reportLine">YEAR 7 SCIENCE <span>FIELD NOTES</span></div><h2>Life on the reef</h2><p>${reefIntro}</p><b>Observation</b>`
    : "";
  const editable = d.id !== 90 || lab;
  d.read = !editable;
  w.innerHTML = `<div id="wordBody"><div class="sysTop wordTop">${img("winWord")}<button id="autoSave" onclick="toggleWordAuto()" title="AutoSave to OneDrive">AutoSave <span>Off</span></button>
 <button id="saveDoc" onclick="saveReport()" title="Save (Ctrl+S)">${icon("Save", 17, "#4f327c")}</button>
 ${wordAction("undo", "Undo2", "Undo")}${wordAction("redo", "Redo2", "Redo")}
 <button id="wordTitle" onclick="wordBack('Info')"><span></span>${icon("ChevronDown", 13)}</button>
 <div class="space"></div><button class="wordSearch" onclick="wordSearch()">${icon("Search", 16)} Search</button><div class="space"></div><div class="wordAvatar">Y7</div>${pcControls("office")}</div>
 <div class="wordTabs">${wordTabs.map((t, i) => `<button ${i ? "" : 'id="wordFile"'} onclick="wordTab('${t}')">${t}</button>`).join("")}<div class="space"></div><button class="wordEdit" onclick="wordRead()">${icon("PenLine", 15)} Editing ${icon("ChevronDown", 11)}</button></div>
 <div class="wordRibbon"></div>
 <div class="wordWork"><div class="wordRule">${Array.from({ length: 15 }, (_, i) => "<span>" + (i + 1) + "</span>").join("")}</div>
 <div class="wordPaper">${sheet}<div role="textbox" aria-label="${d.worksheet ? "Observation" : "Document text"}" aria-multiline="true" spellcheck="true" id="observation" contenteditable="${editable}" data-placeholder="${editable ? "Click or tap here to enter text." : "Save a copy to start writing."}">${d.rich}</div></div></div>
 <div class="docFoot"><span>Page 1 of 1</span><span id="wordCount"></span><span class="wordLanguage">English (United Kingdom)</span><span class="space"></span><span id="wordState"></span><button title="Read mode" onclick="wordRead()">${icon("BookOpen", 14)}</button><button title="Zoom out" onclick="wordZoom(-10)">${icon("Minus", 14)}</button><input type="range" min="60" max="180" step="10" value="100" aria-label="Zoom" oninput="wordZoom(0,+this.value)"><button title="Zoom in" onclick="wordZoom(10)">${icon("Plus", 14)}</button><span id="wordPercent"></span></div></div>`;
  bindWindow(w, $(".wordTop"));
  wordTab(d.tab);
  const ed = $("#observation");
  if (!editable) ed.onclick = () => saveReport();
  ed.oninput = wordChanged;
  ed.oncopy = ed.oncut = () => {
    const text = window.getSelection().toString();
    if (text) {
      pc.text = text;
      pc.ribbonCopy = false;
      wm.remember(pc.text);
    }
  };
  ed.onpaste = (e) => {
    e.preventDefault();
    document.execCommand(
      "insertText",
      false,
      (pc.ribbonCopy ? pc.text : e.clipboardData.getData("text/plain")).slice(
        0,
        6000,
      ),
    );
  };
  ed.ondrop = (e) => e.preventDefault();
  ed.onbeforeinput = (e) => {
    if (ed.innerText.length >= 6000 && e.inputType.startsWith("insert"))
      e.preventDefault();
  };
  ed.onkeyup = ed.onmouseup = wordStatus;
  $(".wordRibbon").onmousedown = (e) => {
    if (e.target.closest("button")) e.preventDefault();
  };
  wordStatus();
}
function wordStatus() {
  const d = pc.word;
  if (!d || !$("#wordBody")) return;
  const f = file(d.id),
    fmt = d.format,
    ed = $("#observation");
  $("#wordTitle span").textContent =
    (f?.name || "Document1") + (d.id === 90 && !lab ? " · Read-Only" : "");
  $("#wordState").textContent = d.dirty
    ? "Unsaved changes"
    : name(f?.p) + (f?.p === "cloud" ? " · ✓ Synced" : "");
  $("#wordCount").textContent =
    $("#office .wordPaper").innerText.trim().split(/\s+/).filter(Boolean)
      .length + " words";
  $("#wordPercent").textContent = d.zoom + "%";
  $("#office input[type=range]").value = d.zoom;
  $("#office .wordPaper").style.zoom = d.zoom + "%";
  $("#office .wordPaper").style.paddingInline = Number(fmt.margin) + "%";
  $("#office .wordPaper").style.setProperty(
    "--docBlue",
    /^#[0-9a-f]{6}$/i.test(fmt.colour) ? fmt.colour : "#164c93",
  );
  $(".wordRule").hidden = !d.ruler;
  ed.style.fontFamily =
    '"' + (wordFonts[fmt.font] || "Calibri") + '",Calibri,Arial,sans-serif';
  ed.style.fontSize = Number(fmt.size) + "pt";
  ed.style.textAlign = fmt.align;
  ed.style.lineHeight = Number(fmt.spacing);
  $("#autoSave span").textContent = d.auto ? "On" : "Off";
  $("#autoSave").setAttribute("aria-pressed", !!d.auto);
  $(".wordEdit").innerHTML =
    icon(d.read ? "BookOpen" : "PenLine", 15) +
    (d.read ? " Viewing" : " Editing") +
    icon("ChevronDown", 11);
  for (const b of document.querySelectorAll("[data-command]")) {
    const cmd = b.dataset.command;
    if (
      [
        "bold",
        "underline",
        "italic",
        "strikeThrough",
        "insertUnorderedList",
        "insertOrderedList",
        "subscript",
        "superscript",
      ].includes(cmd)
    )
      b.setAttribute("aria-pressed", document.queryCommandState(cmd));
    if (cmd.startsWith("align"))
      b.setAttribute("aria-pressed", cmd.slice(5) === fmt.align);
  }
}
function wordChanged() {
  const d = pc.word,
    ed = $("#observation");
  d.text = ed.innerText;
  d.rich = safeDocument({ rich: ed.innerHTML });
  d.dirty = true;
  if (current()?.multi && d.id === 80) {
    if (!pc.layout.building) {
      pc.layout.saved = false;
      reviewDocument("edit");
    }
    save();
    report();
  }
  if (current()?.word && d.id === 0) {
    r.wordDraft = { text: d.text, rich: d.rich, dirty: true };
    save();
    report();
  }
  if (d.id === 91 && phase() === 3) {
    r.draft = d.text;
    save();
  }
  wordStatus();
  scheduleWordSave();
}
function scheduleWordSave() {
  const d = pc.word;
  if (!d) return;
  clearTimeout(d.timer);
  if (!d.auto || !d.dirty || demo) return;
  d.timer = setTimeout(() => {
    if (
      d !== pc.word ||
      !d.dirty ||
      !d.auto ||
      demo ||
      dialog.open ||
      $("main").hidden ||
      !$("#pcLayer").hidden ||
      pc.active !== "office"
    )
      return;
    if (!lab && phase() === 3 && !validObservation(d.text)) return;
    saveReport();
  }, 1100);
}
function wordRead() {
  const d = pc.word;
  if (d.id === 90 && !lab) return hint();
  d.read = !d.read;
  $("#observation").contentEditable = String(!d.read);
  wordStatus();
}
function wordZoom(delta, value) {
  pc.word.zoom = Math.min(180, Math.max(60, value || pc.word.zoom + delta));
  wordStatus();
}
function toggleWordAuto() {
  const d = pc.word;
  if (d.place !== "cloud") return wordBack("Save As");
  d.auto = !d.auto;
  wordStatus();
  scheduleWordSave();
}
function wordAction(cmd, ic, label, large = false) {
  return `<button class="${large ? "rLarge" : ""}" title="${label}" aria-label="${label}" data-command="${cmd}" onclick="wordCommand('${cmd}')">${icon(ic, large ? 24 : 16)}${large ? label : ""}</button>`;
}
function wordTab(tab) {
  if (tab === "File") return wordBack("Home");
  const d = pc.word;
  d.tab = tab;
  document
    .querySelectorAll(".wordTabs button:not(.wordEdit)")
    .forEach((b) => b.setAttribute("aria-selected", b.textContent === tab));
  const group = (label, html, cls = "") =>
    `<div class="rGroup ${cls}"><div>${html}</div><small>${label}</small></div>`;
  const a = wordAction,
    large = (...args) => a(...args, true);
  const pick = (key, arr) =>
    `<select aria-label="${key === "font" ? "Font" : "Font size"}" onchange="wordFormat('${key}',+this.value)">${arr
      .map((v, i) => {
        const n = key === "font" ? i : v;
        return `<option value="${n}" ${d.format[key] === n ? "selected" : ""}>${v}</option>`;
      })
      .join("")}</select>`;
  const font = `<div class="rRow">${pick("font", wordFonts)}${pick("size", wordScale)}${a("grow", "ZoomIn", "Increase font size")}${a("shrink", "ZoomOut", "Decrease font size")}</div><div class="rRow">${a("bold", "Bold", "Bold")}${a("italic", "Italic", "Italic")}${a("underline", "Underline", "Underline")}${a("strikeThrough", "Strikethrough", "Strikethrough")}${a("subscript", "Subscript", "Subscript")}${a("superscript", "Superscript", "Superscript")}${a("foreColor", "Type", "Font colour")}${a("removeFormat", "Eraser", "Clear formatting")}</div>`;
  const para = `<div class="rRow">${a("insertUnorderedList", "List", "Bullets")}${a("insertOrderedList", "ListOrdered", "Numbering")}${a("outdent", "IndentDecrease", "Decrease indent")}${a("indent", "IndentIncrease", "Increase indent")}${a("spacing", "ListCollapse", "Line spacing")}</div><div class="rRow">${["Left", "Center", "Right", "Justify"].map((v) => a("align" + v.toLowerCase(), "Align" + v, "Align " + v)).join("")}</div>`;
  const style = `<div class="rStyles">${["Normal", "No Spacing", "Heading 1"].map((v, i) => `<button onclick="wordCommand('style${i}')">${v}</button>`).join("")}</div>`;
  const clip = `<div class="rRow">${large("paste", "Clipboard", "Paste")}<div class="rStack">${a("cut", "Scissors", "Cut")}${a("copy", "Copy", "Copy")}</div></div>`;
  const home =
    group("Clipboard", clip) +
    group("Font", font) +
    group("Paragraph", para) +
    group("Styles", style) +
    group(
      "Editing",
      large("find", "Search", "Find") +
        large("selectAll", "MousePointer2", "Select"),
    );
  const groups = {
    Home: home,
    Insert:
      group("Tables", large("table", "Table2", "Table")) +
      group("Illustrations", large("picture", "Image", "Pictures")) +
      group(
        "Text",
        large("date", "CalendarDays", "Date and time") +
          large("symbol", "Sigma", "Symbol") +
          large("rule", "Minus", "Horizontal line"),
      ),
    Draw: group(
      "Pens",
      large("foreColor", "PenLine", "Red pen") +
        large("removeFormat", "Eraser", "Eraser"),
    ),
    Design: group(
      "Document formatting",
      large("theme", "Palette", "Colours") +
        large("spacing", "ListCollapse", "Paragraph spacing"),
    ),
    Layout:
      group(
        "Page setup",
        large("margin", "PanelLeft", "Margins") +
          large("spacing", "Rows3", "Line spacing"),
      ) + group("Paragraph", para),
    References: group(
      "References",
      large("reference", "BookMarked", "Insert citation") +
        large("footnote", "Type", "Insert footnote"),
    ),
    Mailings: group(
      "Write & insert fields",
      large("greeting", "Mail", "Greeting Line"),
    ),
    Review: group(
      "Proofing",
      large("count", "ListChecks", "Word Count") +
        large("find", "Search", "Find"),
    ),
    View:
      group(
        "Views",
        large("read", "BookOpen", "Read Mode") +
          large("ruler", "PanelTop", "Ruler"),
      ) +
      group(
        "Zoom",
        large("zoomIn", "ZoomIn", "Zoom in") +
          large("reset", "FileText", "100%") +
          large("zoomOut", "ZoomOut", "Zoom out"),
      ),
    Help: group(
      "Help",
      large("guide", "CircleHelp", "Help") +
        large("keys", "Keyboard", "Shortcuts"),
    ),
  };
  const ribbon = $(".wordRibbon");
  ribbon.dataset.tab = tab;
  ribbon.innerHTML =
    groups[tab] +
    '<button class="wordOverflow" aria-haspopup="menu" title="More commands">•••<br>More</button>';
  const more = ribbon.querySelector(".wordOverflow");
  more.onclick = () => {
    // Reuse the actual hidden controls, preserving the text selection
    // when the pop-up takes focus.
    const selection = getSelection();
    const range =
      selection.rangeCount && $("#observation").contains(selection.anchorNode)
        ? selection.getRangeAt(0).cloneRange()
        : null;
    const hidden = [...ribbon.querySelectorAll(".rGroup button")].filter(
      (b) => !b.getClientRects().length,
    );
    const items = hidden.map((b) => [
      () => {
        if (range) {
          $("#observation").focus();
          selection.removeAllRanges();
          selection.addRange(range);
        }
        b.click();
      },
      "ChevronRight",
      b.title || b.innerText || b.textContent,
    ]);
    if (items.length) anchor(more, items);
  };
  wordStatus();
}
function wordFormat(key, val) {
  const d = pc.word;
  if (d.read || !$("#observation").isContentEditable) return hint();
  d.format[key] = val;
  wordChanged();
  wordTab(d.tab);
}
function wordCommand(cmd) {
  const d = pc.word,
    ed = $("#observation"),
    f = d.format;
  const view = {
    guide: academy.help,
    keys: shortcuts,
    find: wordSearch,
    count: () =>
      pcPrompt(
        "Word Count",
        esc($("#wordCount").textContent) +
          "<br>" +
          d.text.length +
          " characters in the editable text.",
        [["OK"]],
        0,
        img("winWord"),
      ),
    read: wordRead,
    ruler: () => {
      d.ruler = !d.ruler;
      wordStatus();
    },
    zoomIn: () => wordZoom(10),
    zoomOut: () => wordZoom(-10),
    reset: () => wordZoom(0, 100),
  };
  if (Object.hasOwn(view, cmd)) return view[cmd]();
  if (d.read || !ed.isContentEditable) return hint();
  if (cmd.startsWith("align")) return wordFormat("align", cmd.slice(5));
  if (cmd === "spacing")
    return wordFormat(
      "spacing",
      f.spacing === 1.45 ? 2 : f.spacing === 2 ? 1 : 1.45,
    );
  if (cmd === "margin") return wordFormat("margin", f.margin === 9 ? 4 : 9);
  if (cmd === "theme")
    return wordFormat("colour", f.colour === "#164c93" ? "#256752" : "#164c93");
  if (cmd === "grow" || cmd === "shrink")
    return wordFormat(
      "size",
      wordScale[
        Math.max(
          0,
          Math.min(
            wordScale.length - 1,
            wordScale.indexOf(f.size) + (cmd === "grow" ? 1 : -1),
          ),
        )
      ],
    );
  if (cmd.startsWith("style")) {
    f.spacing = cmd === "style1" ? 1 : 1.45;
    return wordFormat("size", cmd === "style2" ? 20 : 11);
  }
  ed.focus();
  if (cmd === "table" || cmd === "picture") {
    const html =
      cmd === "table"
        ? "<table><tbody><tr><td>Topic</td><td>Notes</td></tr><tr><td><br></td><td><br></td></tr></tbody></table><br>"
        : schoolPicture();
    document.execCommand("insertHTML", false, html);
    return;
  }
  const insert = {
    symbol: "°",
    date: new Date().toLocaleDateString("en-GB"),
    rule: "──────────",
    reference: "(Author, Year)",
    footnote: "¹",
    greeting: "Dear class,",
  };
  if (cmd === "copy" || cmd === "cut") {
    pc.text = window.getSelection().toString();
    pc.ribbonCopy = !!pc.text;
    wm.remember(pc.text);
    if (cmd === "cut") document.execCommand("delete");
    return;
  }
  if (cmd === "plainPaste") return web.paste();
  if (cmd === "paste" && !pc.text)
    return pcPrompt(
      "Paste",
      "Copy text in the practice document first, or press Ctrl + V inside the page.",
      [["OK"]],
      0,
      img("winWord"),
    );
  if (cmd === "paste" && current()?.multi && pc.word?.id === 80)
    return insertResearch();
  if (cmd === "paste" || Object.hasOwn(insert, cmd))
    document.execCommand(
      "insertText",
      false,
      cmd === "paste" ? pc.text : insert[cmd],
    );
  else document.execCommand(cmd, false, cmd === "foreColor" ? "#b82a22" : null);
  wordStatus();
}
function wordSearch() {
  const ed = $("#observation");
  systemDialog(
    "Find",
    '<div class="sysMessage"><label>Find in document <input id="wordFind" type="search"></label><p id="findStatus"></p></div><div class="sysFoot"><button class="sysPrimary">Find</button><button onclick="dismissPC()">Cancel</button></div>',
    { kind: "sysPrompt", focus: "#wordFind", art: img("winWord") },
  );
  const find = () => {
    const q = $("#wordFind").value.toLowerCase();
    const it = document.createTreeWalker(
      $("#office .wordPaper"),
      NodeFilter.SHOW_TEXT,
    );
    for (let n = it.nextNode(); n; n = it.nextNode()) {
      const idx = n.data.toLowerCase().indexOf(q);
      if (q && idx >= 0) {
        dismissPC(false);
        const range = new Range();
        range.setStart(n, idx);
        range.setEnd(n, idx + q.length);
        const s = getSelection();
        s.removeAllRanges();
        s.addRange(range);
        n.parentElement.scrollIntoView({ block: "nearest" });
        return;
      }
    }
    $("#findStatus").textContent = "No matches";
  };
  $(".sysPrimary").onclick = find;
  $("#wordFind").onkeydown = (e) => {
    if (e.key === "Enter") find();
  };
}
function wordBack(tab) {
  const w = $("#office"),
    d = pc.word;
  $(".backstage")?.remove();
  if ($("#wordBody")) $("#wordBody").hidden = true;
  const actions = [
    ["Home", "House"],
    ["New", "FilePlus2"],
    ["Open", "FolderOpen"],
    ...(d
      ? [
          ["Info", "Info"],
          ["Save", "Save", "fileSave"],
          ["Save As", "SaveAll", "saveAs"],
          ["Print", "Printer"],
          ["Export", "FileOutput", "exportPDF"],
          ["Close", "X"],
        ]
      : []),
  ];
  const items = actions
    .map(
      ([label, ic, id]) =>
        `<button ${id ? 'id="' + id + '"' : ""} aria-pressed="${label === tab}" onclick="wordBack('${label}')">${icon(ic, 18)}${label}</button>`,
    )
    .join("");
  const recent = recentFiles()
    .filter((f) => extension(f.name) === "docx")
    .map(
      (f) =>
        `<button class="recentDoc" id="recent${f.id}" onclick="preview(${f.id})">${img("winWord")}<span>${esc(f.name)}<small>${esc(pcPath(f.p))}</small></span></button>`,
    )
    .join("");
  const browse = `<button id="browseSave" onclick="${tab === "Open" ? "filePicker('open','down')" : "saveDialog()"}">${icon("FolderOpen", 21)} Browse</button>`;
  let content = "";
  switch (tab) {
    case "Save":
      wordReturn();
      return saveReport();
    case "Close":
      wordReturn();
      return closeApp("office");
    case "New":
      if (lab) return openWord(null);
      content =
        "<p>Use the supplied worksheet for this activity. Try a blank document in Open lab.</p>";
      break;
    case "Info":
      content = `<h3>${esc(name(d.id) || "Document1")}</h3><p>${esc(pcPath(d.place))}</p>${d.id != null ? '<button onclick="properties(pc.word.id)">Properties</button>' : ""}`;
      break;
    case "Save As":
      content = `<div class="savePlaces"><div><button onclick="saveDialog('cloud')">${img("onedrive")} OneDrive – School</button><button onclick="saveDialog('docs')">${img("thispc")} This PC</button>${browse}</div><div><h3>Recent folders</h3>${["down", "docs", "desktop"].map((k) => `<button onclick="saveDialog('${k}')">${glyph(k)}${name(k)}</button>`).join("")}</div></div>`;
      break;
    case "Export":
      content = `<div class="savePlaces"><div><button id="createPDF" onclick="exportReport()">${icon("FileOutput", 24)} Create PDF/XPS</button><button onclick="saveDialog()">Change File Type</button></div><div><h3>Create PDF/XPS Document</h3><p>Keep your layout and formatting when you share a copy. You can still edit your Word document.</p></div></div>`;
      break;
    case "Print":
      content = `<h3>Print preview</h3><p>Practice printer · No paper will be printed</p><button onclick="pcPrompt('Print','Sent one page to the practice printer.',[['OK']],0,icon('Printer'))">${icon("Printer")} Print</button><div class="printPreview">${$("#office .wordPaper").innerHTML.replace('id="observation"', "").replace('contenteditable="true"', 'contenteditable="false"')}</div>`;
      break;
    default:
      content =
        (tab === "Open"
          ? browse
          : lab
            ? "<button onclick=\"wordBack('New')\">Blank document</button>"
            : "") +
        "<h3>Recent</h3>" +
        (recent || "No recent documents.");
  }
  w.insertAdjacentHTML(
    "beforeend",
    `<div class="backstage"><div class="sysTop">${img("winWord")} Microsoft Word <span class="space"></span>${pcControls("office")}</div><div class="backNav"><button title="Back to document" onclick="wordReturn()">${icon("ArrowLeft", 23)}</button>${items}</div><div class="backBody"><h2>${tab}</h2>${content}</div></div>`,
  );
  bindWindow(w, $(".backstage .sysTop"));
  if (!demo) $(".backNav button").focus({ preventScroll: true });
  if (phase() === 4) $("#exportPDF")?.scrollIntoView({ block: "nearest" });
}
function saveReport(after) {
  const d = pc.word;
  if (!d) return;
  if (d.id == null) return saveDialog("docs", after);
  if (!lab && d.id === 90) {
    if (phase() === 2 && after) return saveDialog("down", after);
    return phase() === 2
      ? correction(
          "Protect the original",
          "Choose File → Save As → Browse and save your copy in OneDrive.",
        )
      : correction(
          "Open your working copy",
          `Choose File, then open ${name(91)} in Recent.`,
        );
  }
  const f = file(d.id);
  let savedWithIssue = false;
  if (!f || f.p === "bin") return saveDialog("docs", after);
  if (!lab && d.id === 91 && !validObservation(d.text))
    return correction(
      "Check your observation",
      `Type ${observationTarget()} in the observation box, then choose Save.`,
    );
  record();
  Object.assign(f, wordData(), { modified: Date.now() });
  d.dirty = false;
  if (current()?.multi && d.id === 80) {
    pc.layout.saved = true;
    reviewDocument("save");
    report();
  }
  if (current()?.word && d.id === 0) {
    delete r.wordDraft;
    if (!current().ok() && !demo) {
      const advice = reportAdvice(current());
      if (advice) {
        savedWithIssue = true;
        correction("Check your document", "Draft saved. " + advice);
      }
    }
    report();
  }
  wordStatus();
  render();
  if (!lab && d.id === 91 && phase() === 3) {
    r.draft = d.text;
    progressAssignment();
  } else if (
    !savedWithIssue &&
    (!current()?.multi || !$("#feedback").classList.contains("byteAdvice"))
  )
    success("Saved · " + f.name);
  if (typeof after === "function") after();
}
function wordKeys(e) {
  const k = e.key.toLowerCase(),
    ctrl = e.ctrlKey || e.metaKey;
  if (k === "escape" && $(".backstage")) {
    e.preventDefault();
    wordReturn();
    return;
  }
  if (e.altKey && k === "f") {
    e.preventDefault();
    wordBack("Home");
    return;
  }
  if (!pc.word) return;
  if (ctrl && k === "v" && pc.ribbonCopy && e.target.id === "observation") {
    e.preventDefault();
    return wordCommand("paste");
  }
  if (k === "f12" || (ctrl && ["s", "p", "o", "f"].includes(k))) {
    e.preventDefault();
    if (k === "f12") return saveDialog();
    if (k === "s" && e.shiftKey) {
      wordReturn();
      return pcPrompt(
        "Apply Styles",
        "Choose a style for your text.",
        ["Normal", "No Spacing", "Heading 1"]
          .map((label, j) => [label, () => wordCommand("style" + j)])
          .concat([["Cancel"]]),
        0,
        img("winWord"),
      );
    }
    if (k === "s") {
      wordReturn();
      return saveReport();
    }
    if (k === "f") {
      wordReturn();
      return wordSearch();
    }
    wordBack(k === "o" ? "Open" : "Print");
  }
}
