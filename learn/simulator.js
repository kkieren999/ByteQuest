// Each simulated window keeps its document and navigation when another app gains focus.
const pcApps = {
  win: "File Explorer",
  office: "Word documents",
  browser: "Microsoft Edge",
  notepad: "Notepad",
  viewer: "Preview",
  studio: "School apps",
  edgeOther: "Second Edge window",
};
let pc;
const appWindows = () => Object.keys(pcApps).map((id) => $("#" + id));
function initPC() {
  desk.addEventListener(
    "pointerdown",
    (e) => {
      const w = e.target.closest("#win,.pcWindow");
      if (w && pc.active !== w.id) raiseApp(w.id);
      if (!e.target.closest("#downloadPanel,#edgeDownloads"))
        $("#downloadPanel")?.remove();
    },
    true,
  );
  desk.addEventListener("focusin", (e) => {
    const w = e.target.closest("#win,.pcWindow");
    if (w && pc.active !== w.id) raiseApp(w.id);
  });
}
function resetPC() {
  wm.reset();
  clearPasswordPractice();
  passwordForge.clear();
  $("#publishNotice")?.remove();
  pc = {
    active: win.hidden ? null : "win",
    stack: ["win"],
    layout: wm.fresh(),
    side: { tabs: [], index: 0 },
    closedTabs: [],
    tabs: [],
    index: 0,
    lastPhase: null,
    word: null,
    note: null,
    notes: new Map(),
  };
  for (const el of appWindows().slice(1)) {
    el.hidden = true;
    el.replaceChildren();
    el.removeAttribute("style");
    el.className = "pcWindow";
    delete el.dataset.snap;
  }
  dismissPC(false);
  updateTasks();
  clock();
}
function updateTasks() {
  if (!pc) return;
  for (const w of appWindows()) {
    const t = $('#tasks [title="' + pcApps[w.id] + '"]');
    const running =
      w.id === "win" ? !w.hidden || w.dataset.closed !== "yes" : !!w.firstChild;
    if (!w.hidden && w === win) w.dataset.closed = "no";
    if (w.id === "edgeOther") t.disabled = false;
    t.hidden =
      w.id === "studio"
        ? !current()?.app || current().app === "cloud" || isSchoolWeb(current())
        : !running &&
          (["notepad", "viewer", "edgeOther"].includes(w.id) ||
            (w.id === "browser" && current()?.app === "password"));
    t.classList.toggle("running", running && w.id === pc.active);
    t.classList.toggle("minimised", running && w.id !== pc.active);
    w.style.zIndex = String(Math.max(0, pc.stack.indexOf(w.id)) + 1);
  }
  wm.sync();
}
function raiseApp(id) {
  pc.active = id;
  pc.stack = pc.stack.filter((k) => k !== id);
  if (id) pc.stack.push(id);
  updateTasks();
}
function showApp(id) {
  if (current()?.multi && !pc.layout.building && !demo && wm.follow(id)) return;
  closePanels();
  const w = $("#" + id),
    wasHidden = w.hidden;
  w.hidden = false;
  raiseApp(id);
  fitWindows();
  if (wasHidden) windowMotion(w);
  if (id === "office") scheduleWordSave();
  if (current()?.multi) {
    if (wasHidden && !demo && !pc.layout.building && !pc.layout.closedWindow)
      clearMultiMessage();
    wm.changed();
  } else if (current()?.windowTask) report();
  // On a pointer launch, the taskbar must not keep Enter and Space.
  if (document.activeElement.closest("#tasks")) document.activeElement.blur();
}
function minimiseApp(id, close = false) {
  const w = $("#" + id);
  windowMotion(w, true);
  w.hidden = true;
  if (close) {
    clearPasswordPractice(w);
    w.replaceChildren();
    w.removeAttribute("style");
    w.className = "pcWindow";
    delete w.dataset.snap;
  }
  raiseApp(
    pc.stack
      .slice()
      .reverse()
      .find((k) => !$("#" + k).hidden) || null,
  );
  if (pc.active === "win") report();
  if (pc.active === "office") scheduleWordSave();
  if (current()?.multi) windowFeedback(id, close);
  else if (current()?.windowTask) report();
}
function taskApp(id) {
  if (
    id === "browser" &&
    isSchoolWeb(current()) &&
    (pc.active !== "browser" || web.currentPage("browser") !== "study")
  )
    return openSchoolTab();
  if (wm.follow(id)) return;
  if (id === "studio" && !$("#studio").firstChild && current()?.app)
    return workshopOpen(current());
  if (id === pc.active && !$("#" + id).hidden) return minimiseApp(id);
  if (id === "browser" && !$("#browser").firstChild) return portal();
  if (id === "office" && !$("#office").firstChild) {
    wordApp();
    if (phase() === 1 && !demo && !current()?.multi)
      correction(
        "Find the worksheet",
        `Click File Explorer, open Downloads and double-click ${resourceName(90)}.`,
      );
    return;
  }
  showApp(id);
}
function pcControls(id) {
  const node = $("#" + id);
  return `<div class="sysControls">${[
    "Minus",
    node.classList.contains("max") ? "Copy" : "Square",
    "X",
  ]
    .map((ic, i) =>
      button(
        [
          "minimiseApp('" + id + "')",
          "resizeWindow($('#" + id + "'))",
          "closeApp('" + id + "')",
        ][i],
        icon(ic, 14),
        [
          "Minimise",
          node.classList.contains("max") ? "Restore down" : "Maximise",
          "Close",
        ][i],
        false,
        "control " + (i === 2 ? "exit" : ""),
      ),
    )
    .join("")}</div>`;
}
function closeApp(id) {
  if (id === "office" && pc.word?.dirty) return unsaved(id, () => closeApp(id));
  if (id === "notepad") {
    const dirty = [...pc.notes.values()].find((n) => n.dirty);
    if (dirty) {
      openNote(dirty.id);
      return unsaved(id, () => closeApp(id));
    }
    pc.notes.clear();
  }
  if (id === "office") {
    clearTimeout(pc.word?.timer);
    pc.word = null;
  }
  if (id === "notepad") pc.note = null;
  if (id === "browser" || id === "edgeOther") web.closeWindow(id);
  for (const desktop of pc.layout.desks) delete desktop[id];
  minimiseApp(id, true);
}
function unsaved(id, next) {
  const isWord = id === "office",
    doc = isWord ? pc.word : pc.note;
  pcPrompt(
    isWord ? "Microsoft Word" : "Notepad",
    `Save changes to <b>${esc(name(doc.id) || "Document1")}</b>?`,
    [
      [
        "Save",
        () => {
          if (isWord) saveReport(next);
          else {
            saveText();
            next();
          }
        },
      ],
      [
        "Don’t Save",
        () => {
          doc.dirty = false;
          if (isWord && doc.id === 91) {
            r.draft = file(91)?.content || "";
            save();
          }
          next();
        },
      ],
      ["Cancel"],
    ],
    0,
    isWord ? img("winWord") : icon("NotebookPen"),
  );
}
// Modal focus stays inside the simulated PC. The coach stays outside the desktop.
function dismissPC(restore = true) {
  const host = $("#pcLayer"),
    focus = pc.returnTo;
  menu.hidden = true;
  host.hidden = true;
  host.replaceChildren();
  host.onkeydown = null;
  for (const w of desk.children) w.inert = false;
  pc.cancel = null;
  pc.returnTo = null;
  pc.picker = null;
  if (restore) {
    clearCue();
    if (focus?.isConnected) focus.focus({ preventScroll: true });
  }
}
function systemDialog(title, html, options = {}) {
  const host = $("#pcLayer");
  if (host.hidden) pc.returnTo = document.activeElement;
  pc.cancel = options.cancel || dismissPC;
  host.hidden = false;
  closePanels();
  for (const w of desk.children) w.inert = w !== host && w.id !== "cue";
  host.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="pcTitle" class="sysDlg ${options.kind || ""}"><div class="sysCaption">${options.art || ""}<span id="pcTitle">${esc(title)}</span><span class="space"></span><button class="exit" title="Close">${icon("X", 15)}</button></div>${html}</div>`;
  $(".sysCaption button").onclick = () => pc.cancel();
  host.onkeydown = (e) => {
    if (e.key === "Tab") {
      const focusable = [
        ...host.querySelectorAll(
          "button:enabled, input:enabled, select:enabled, textarea:enabled",
        ),
      ].filter((el) => el.getClientRects().length);
      const idx = focusable.indexOf(document.activeElement);
      if (
        idx === -1 ||
        (idx === 0 && e.shiftKey) ||
        (idx === focusable.length - 1 && !e.shiftKey)
      ) {
        e.preventDefault();
        focusable[e.shiftKey ? focusable.length - 1 : 0].focus();
      }
    }
  };
  if (!demo)
    ($(options.focus || ".sysPrimary") || $(".sysCaption button")).focus({
      preventScroll: true,
    });
}
function pcPrompt(
  title,
  text,
  actions,
  primary = 0,
  art = icon("TriangleAlert", 19, "#ac6900"),
) {
  const cancel = actions.at(-1)[1];
  systemDialog(
    title,
    `<div class="sysMessage">${text}</div><div class="sysFoot">${actions.map(([t], i) => `<button class="${i === primary ? "sysPrimary" : ""}">${t}</button>`).join("")}</div>`,
    {
      art,
      kind: "sysPrompt",
      cancel: () => {
        dismissPC();
        cancel?.();
      },
    },
  );
  $("#pcLayer")
    .querySelectorAll(".sysFoot button")
    .forEach(
      (el, i) =>
        (el.onclick = () => {
          dismissPC();
          actions[i][1]?.();
        }),
    );
}
function pcKeys(e) {
  const k = e.key.toLowerCase(),
    ctrl = e.ctrlKey || e.metaKey;
  if (!$("#pcLayer").hidden) {
    if (k === "escape") {
      e.preventDefault();
      pc.cancel();
    }
    if (ctrl && ["s", "o", "p"].includes(k)) {
      e.preventDefault();
      if (!e.repeat && k === "s" && pc.picker?.saving)
        $("#confirmSave").click();
      else if (!e.repeat && k === "o" && pc.picker && !pc.picker.saving)
        $("#confirmOpen").click();
      else if (!e.repeat)
        shortcutHelp(
          "Finish this dialog",
          "Choose a file or click Cancel to return to your document.",
        );
    }
    return true;
  }
  if (!pc.active || pc.active === "win") return false;
  if (pc.active === "office") wordKeys(e);
  if (pc.active === "notepad" && k === "escape") $("#noteMenu")?.remove();
  if (pc.active === "notepad" && ctrl && k === "s") {
    e.preventDefault();
    saveText();
  }
  if (pc.active === "browser") {
    if (k === "escape") $("#downloadPanel")?.remove();
    if (e.altKey && ["arrowleft", "arrowright"].includes(k)) {
      e.preventDefault();
      edgeTravel(k === "arrowleft" ? -1 : 1);
    }
    if (ctrl && k === "j") {
      e.preventDefault();
      downloadPanel();
    }
  }
  return true;
}
function properties(id, done = dismissPC) {
  const f = file(id);
  if (!f) return warn("Select a file first.");
  const [label, date, kind, size] = info(f),
    ext = extension(label);
  const title = label + " Properties",
    app =
      {
        docx: "Microsoft Word",
        pdf: "Microsoft Edge",
        txt: "Notepad",
        jpg: "Photos",
        xlsx: "Microsoft Excel",
        pptx: "Microsoft PowerPoint",
      }[ext] || "File Explorer";
  const line = (k, v) => `<span>${k}</span><span>${esc(v)}</span>`;
  const general = `<div>${glyph(id)}</div><b>${esc(label)}</b><hr>${line("Type of file", kind + (ext ? " (." + ext + ")" : ""))}${line("Opens with", app)}<hr>${line("Location", pcPath(f.p))}${f.p === "bin" ? line("Original folder", pcPath(restoreLocation(f))) : ""}${line("Size", size || "Folder")}${line("Modified", date)}<hr><span>Attributes</span><span><label><input type="checkbox" id="hideItem" ${f.hidden ? "checked" : ""} ${!lab ? "disabled" : ""}> Hidden</label></span>`;
  const details =
    line("Name", label) +
    line("Item type", kind) +
    line("Folder path", pcPath(f.p)) +
    line("Date modified", date) +
    line("Size", size || "—") +
    line(
      "Availability",
      f.p === "cloud" ? "Synced to school OneDrive" : "On this PC",
    );
  systemDialog(
    title,
    `<div class="propTabs"><button aria-pressed="true">General</button><button aria-pressed="false">Details</button></div><div class="propGrid">${general}</div><div class="propGrid" hidden>${details}</div><div class="sysFoot">${f.p === "bin" ? '<button id="restoreProp" data-file="' + id + '">Restore</button>' : ""}<button class="sysPrimary">OK</button><button id="cancelProp">Cancel</button><button id="applyProp" disabled>Apply</button></div>`,
    { art: glyph(id), kind: "sysProperties", cancel: done },
  );
  if ($("#restoreProp"))
    $("#restoreProp").onclick = () => {
      done();
      sel = [id];
      restore();
    };
  $("#cancelProp").onclick = () => done();
  $(".propTabs")
    .querySelectorAll("button")
    .forEach(
      (b, i) =>
        (b.onclick = () => {
          [...document.querySelectorAll(".propTabs button")].forEach((tab, j) =>
            tab.setAttribute("aria-pressed", i === j),
          );
          document
            .querySelectorAll(".propGrid")
            .forEach((p, j) => (p.hidden = i !== j));
        }),
    );
  $("#hideItem").onchange = () => ($("#applyProp").disabled = false);
  const apply = () => {
    if (!$("#applyProp").disabled) {
      record();
      f.hidden = $("#hideItem").checked;
      sel = [];
      render();
      $("#applyProp").disabled = true;
    }
  };
  $("#applyProp").onclick = apply;
  $(".sysPrimary").onclick = () => {
    apply();
    done();
  };
}
const extension = (n) =>
  n.includes(".") ? n.split(".").at(-1).toLowerCase() : "";
const pcPath = (id) => "C:\\Users\\Student\\" + paths(id).map(name).join("\\");
function preview(id) {
  const f = file(id);
  if (!f) return;
  if (f.p === "bin") return properties(id);
  const ext = extension(f.name);
  if (f.originalType && f.originalType !== ext)
    return pcPrompt(
      "Open file",
      "The extension does not match the file format. Rename it back to ." +
        esc(f.originalType) +
        " to open it.",
      [["OK"]],
    );
  rememberOpened(id);
  if (ext === "docx") {
    if (id === 90 && phase() === 1) return openTemplate();
    return openWord(id);
  }
  if (ext === "txt") return openNote(id);
  if (ext === "pdf") return edgeOpen(id, true);
  const view = $("#viewer");
  let page =
    ext === "xlsx"
      ? '<table class="xls"><tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th></tr>' +
        Array.from(
          { length: 11 },
          (_, j) =>
            "<tr><th>" +
            (j + 1) +
            "</th>" +
            [1, 2, 3, 4]
              .map((n) => "<td>" + (j ? j * n : n + "×") + "</td>")
              .join("") +
            "</tr>",
        ).join("") +
        "</table>"
      : ext === "pptx"
        ? '<div class="slideView"><small>SCIENCE · YEAR 7</small><h1>Our Solar System</h1>Earth and its neighbours</div>'
        : ext === "jpg"
          ? '<div class="forestView" role="img" aria-label="Illustration of rainforest trees">' +
            Array.from(
              { length: 32 },
              (_, i) =>
                `<i style="left:${(i * 23) % 94}%;height:${25 + ((i * 71) % 54)}%;--h:${110 + (i % 9) * 5}"></i>`,
            ).join("") +
            "</div>"
          : "Preview unavailable";
  // Double-clicking the project currently being edited returns to its
  // live window, including any unsaved changes made since the last Save.
  const task = current();
  if (
    f.lessonDoc &&
    task &&
    ((task.app === "excel" && f.name === task.book) ||
      (task.app === "slides" && f.name === task.deck))
  ) {
    if ($("#studio").dataset.app === task.app && $("#studio").firstChild)
      return showApp("studio");
    return workshopOpen(task);
  }
  if (f.lessonDoc && f.content?.values) {
    const item = f.content,
      values = item.values;
    if (item.draft) {
      const rows = values
        .map(
          (v, j) =>
            `<tr><td>${esc(item.labels[j])}</td><td>${esc(String(v))}</td></tr>`,
        )
        .join("");
      page = `<section class="savedPreview"><small>Saved draft · Documents</small>
        <h2>${esc(item.title || "Club votes")}</h2>
        ${rows ? "<table>" + rows + "</table>" : ""}
        <p>${esc(item.formula || item.finding || "")}</p></section>`;
    } else
      page = `<section class="savedPreview"><h2>${esc(item.title || "Club votes")}</h2>
      ${item.labels.map((label, j) => `<div><span>${esc(label)}</span><i style="width:${(70 * Number(values[j])) / Math.max(...values)}%"></i>${Number(values[j])}</div>`).join("")}
      <p>${esc(item.finding || "Total votes · " + values.reduce((a, b) => a + b, 0))}</p></section>`;
  }
  view.innerHTML = `<div class="sysTop">${glyph(id)} ${esc(f.name)} · Preview <span class="space"></span>${pcControls("viewer")}</div><div class="docPreview">${page}</div>`;
  bindWindow(view, view.firstChild);
  showApp("viewer");
}
function openNote(id) {
  if (pc.note?.id === id) return showApp("notepad");
  const w = $("#notepad");
  if (!pc.notes.has(id))
    pc.notes.set(id, { id, dirty: false, text: file(id).content || "" });
  pc.note = pc.notes.get(id);
  const tabs = [...pc.notes.values()]
    .map(
      (n) =>
        `<div class="edgeTab ${n.id === id ? "edgeSelected" : ""}"><button onclick="openNote(${n.id})"><span ${n.id === id ? 'id="noteName"' : ""}>${n.dirty ? "● " : ""}${esc(name(n.id))}</span></button><button title="Close tab" onclick="closeNoteTab(${n.id})">${icon("X", 14)}</button></div>`,
    )
    .join("");
  w.innerHTML = `<div class="sysTop">${icon("NotebookPen", 20, "#006abb")}<div class="edgeStrip">${tabs}</div>${lab ? button("newNoteTab()", icon("Plus"), "New tab") : ""}<span class="space"></span>${pcControls("notepad")}</div><div class="noteBar"><button onclick="noteMenu('File')">File</button><button onclick="noteMenu('Edit')">Edit</button><button onclick="noteMenu('View')">View</button></div><textarea aria-label="Practice text" maxlength="1800"></textarea><div class="docFoot"></div>`;
  const area = w.querySelector("textarea");
  area.value = pc.note.text;
  area.onkeyup = area.oninput = area.onclick = noteStatus;
  bindWindow(w, w.firstChild);
  showApp("notepad");
  noteStatus();
  area.focus();
}
function closeNoteTab(id) {
  if (pc.notes.get(id)?.dirty) {
    openNote(id);
    return unsaved("notepad", () => closeNoteTab(id));
  }
  pc.notes.delete(id);
  if (!pc.notes.size) {
    pc.note = null;
    return closeApp("notepad");
  }
  const remaining = pc.notes.has(pc.note.id)
    ? pc.note.id
    : [...pc.notes.keys()].at(-1);
  pc.note = null;
  openNote(remaining);
}
function newNoteTab() {
  if (!lab) return hint();
  const f = {
    id: r.next++,
    p: writable(r.loc) ? r.loc : "docs",
    name: uniqueName("Untitled.txt", writable(r.loc) ? r.loc : "docs"),
    content: "",
  };
  const create = () => {
    record();
    r.files.unshift(f);
    render();
    openNote(f.id);
  };

  create();
}
function noteStatus() {
  const area = $("#notepad textarea"),
    f = file(pc.note.id);
  pc.note.text = area.value;
  pc.note.dirty = area.value !== (f?.content || "");
  $("#noteName").textContent =
    (pc.note.dirty ? "● " : "") + (f?.name || "Untitled");
  const parts = area.value.slice(0, area.selectionStart).split("\n");
  $("#notepad .docFoot").textContent =
    `Ln ${parts.length}, Col ${parts.at(-1).length + 1}      ${area.value.length} characters          Windows (CRLF)      UTF-8`;
}
function noteMenu(tab) {
  const area = $("#notepad textarea");
  const actions = {
    File: {
      "New tab": newNoteTab,
      Save: saveText,
      Close: () => closeApp("notepad"),
    },
    Edit: {
      "Select all": () => area.select(),
      Undo: () => document.execCommand("undo"),
      Redo: () => document.execCommand("redo"),
    },
    View: {
      "Word wrap": () => (area.wrap = area.wrap === "off" ? "soft" : "off"),
      "Zoom in": () =>
        (area.style.fontSize =
          Math.min(40, parseFloat(getComputedStyle(area).fontSize) + 2) + "px"),
      "Zoom out": () =>
        (area.style.fontSize =
          Math.max(10, parseFloat(getComputedStyle(area).fontSize) - 2) + "px"),
    },
  }[tab];
  $("#noteMenu")?.remove();
  const list = document.createElement("div");
  list.id = "noteMenu";
  list.style.left = ["File", "Edit", "View"].indexOf(tab) * 48 + "px";
  for (const [title, fn] of Object.entries(actions)) {
    const b = document.createElement("button");
    b.textContent = title;
    b.onclick = () => {
      list.remove();
      area.focus();
      fn();
    };
    list.append(b);
  }
  $("#notepad").append(list);
  area.onfocus = () => list.remove();
}
function saveText() {
  const f = file(pc.note.id);
  if (!f) return warn("This file has moved. Open it again.");
  record();
  f.content = $("#notepad textarea").value;
  f.modified = Date.now();
  noteStatus();
  save();
  success("Saved in " + name(f.p));
}
// Edge has local history for each tab, including the optional offline puzzle.
function portal() {
  if (isSchoolWeb(current())) return openSchoolTab();
  edgeOpen(current()?.multi ? current().source : "school");
}
function edgeOpen(page, newTab = false) {
  web.open("browser", page, newTab);
}
function edgeTravel(n) {
  web.travel("browser", n);
}
function edgeTab(i, close) {
  web.select("browser", i, close);
}
function pdfBody(f) {
  if (!f) return "File unavailable";
  if (f.content)
    return `<div class="reportLine">YEAR 7 SCIENCE <span>FIELD NOTES</span></div><h2>Life on the reef</h2><p>${reefIntro}</p><b>Observation</b><p>${safeDocument(f)}</p>`;
  return `<div class="reportLine">YEAR 7 <span>WORKSHEET</span></div><h2>${esc(f.name.replace(/\.pdf$/i, ""))}</h2><p>${{ 1: "Write three equivalent fractions for ½.", 8: "Write a four-line poem about the seasons." }[f.source ?? f.id] || "Draw a plant cell. Label the nucleus, cell wall and cytoplasm."}</p>`;
}
// Checking a submission is a separate action from attaching the file.
function receiptCheck() {
  const receipt = r.receipt || "FR-709";
  const choices = [
    reportName() + " draft.pdf · Submitted",
    reportName() + ".docx · Submitted",
    reportName() + ".pdf · Draft",
  ];
  const buttons = choices.map(
    (label) =>
      '<button class="checkAgain" onclick="checkReceiptAgain()">' +
      label +
      "</button>",
  );
  buttons.splice(
    (Number(receipt.slice(-1)) + (r.variant || 0)) % (buttons.length + 1),
    0,
    `<button id="confirmReceipt" onclick="progressAssignment()">${reportName()}.pdf · Submitted</button>`,
  );
  return `<p>Receipt <strong>${esc(receipt)}</strong> · Science</p><div class="checkReceipt"><b>Byte’s check · What does the receipt confirm?</b>${buttons.join("")}</div>`;
}
function checkReceiptAgain() {
  correction(
    "Check your receipt",
    "Check the whole filename beside the attachment. A submitted draft or a Word file is still the wrong copy. Read the status above the title.",
  );
}
function resourceName(id) {
  return id === 90
    ? current()?.template || "Field Notes.docx"
    : current()?.worksheet || "Cells.pdf";
}
function reportName() {
  return current()?.report || "Reef Report";
}
function schoolPage(i) {
  const assignment = i >= 0,
    submit = i >= 5;
  const id = assignment ? 90 : 9,
    label = resourceName(id);
  const brief = !assignment && current()?.resource;
  const resourceIcon = (filename) => {
    const [, symbol, colour] = type({ name: filename });
    return colour ? icon(symbol, 22, colour) : img(symbol);
  };
  const resource = `<button class="edgeResource" id="${assignment ? "getTemplate" : "getCells"}" onclick="downloadFile(${id})">${resourceIcon(label)} ${label}<span class="space"></span>${icon(file(id) ? "FolderOpen" : "Download")} ${file(id) ? "Show in folder" : "Download"}</button>${file(id) && lab ? '<button class="dlLink" id="downloadAgain" onclick="downloadAgain(' + id + ')">Download again</button>' : ""}`;
  const alternative = assignment ? "Field Notes.docx" : brief?.other[0] || "Cells.pdf";
  const other =
    label !== alternative && (i === 0 || i === -1)
      ? `<button class="edgeResource" onclick="correction('Check the file name','Look for ${label}.')">${resourceIcon(alternative)} ${alternative}<span class="space"></span>${icon("Download")} Download</button>`
      : "";
  const otherName = current()?.report ? "Reef Report.pdf" : "Reef Report draft.pdf";
  const otherDraft = i === 6
    ? `<div class="attached">${icon("FileText")} ${otherName}</div><button aria-label="Submit ${otherName}" onclick="correction('Check the draft','Check the full name. Choose ${reportName()}.pdf to submit the final copy.')">Submit</button>`
    : "";
  const draft =
    i < 6
      ? ""
      : `<div class="attached">${glyph(92)} ${reportName()}.pdf</div>${i === 6 ? `<button id="handIn" aria-label="Submit ${reportName()}.pdf" onclick="progressAssignment()">Submit</button>` : i === 7 ? receiptCheck() : ""}`;
  const choices = (extra, correct) =>
    r.variant === 2 ? correct + extra : extra + correct;
  const details = assignment
    ? `Keep your editable Word file in OneDrive. Submit only <b>${reportName()}.pdf</b>.`
    : brief
      ? `${brief.job} Download the resource and move it to ${current().destination}.`
      : current()?.worksheet
        ? "New task · Download the named worksheet and select it in Downloads."
        : "Download the worksheet, then move it to Documents.";
  return `<div class="siteBar">${icon("BookOpen")} School portal <span>Year 7 &nbsp; / &nbsp; ${brief?.subject || "Science"}</span></div><div class="siteBody"><section class="sheet">
 <label>${submit ? (i === 7 ? "✓ Submitted" : i === 6 ? "Draft · Not submitted" : "Awaiting upload") : "Class materials"}</label>
 <h2>${assignment ? "Life on the reef" : brief?.assignment || (current()?.worksheet ? "Science worksheet" : "Cells and living things")}</h2>
 <p>${details}</p>
 ${!submit ? choices(other, resource) : i === 5 ? '<button id="attach" onclick="pickUpload()">' + icon("Paperclip") + " Attach file</button>" : choices(otherDraft, draft)}
 </section></div>`;
}
function renderEdge(i = phase()) {
  web.render("browser", i);
}
function pdfZoom(delta) {
  const t = pc.tabs[pc.index];
  t.zoom = Math.min(200, Math.max(50, t.zoom + delta));
  renderEdge();
}
function downloadPanel(animate = false) {
  if ($("#downloadPanel")) {
    $("#downloadPanel").remove();
    if (!animate) return;
  }
  const items = r.files
    .filter((f) => ([90, 9].includes(f.id) || f.download) && f.p !== "bin")
    .map((f) => f.id);
  $("#browser").insertAdjacentHTML(
    "beforeend",
    `<div id="downloadPanel" class="${animate ? "justDownloaded" : ""}"><div><b>Downloads</b><span class="space"></span><button onclick="go('down')" title="Open downloads folder">${icon("FolderOpen")}</button><button onclick="downloadPanel()" title="Close downloads">${icon("X")}</button></div>${items.map((id) => `<div>${glyph(id)}<div><strong>${esc(name(id))}</strong><br><button class="dlLink" onclick="preview(${id})">Open file</button>${animate && id === items[0] ? '<span class="dlDone"> ✓ Downloaded</span>' : ""}</div><span class="space"></span><button data-show="${id}" title="Show in folder" onclick="showDownloaded(${id})">${icon("FolderOpen")} Show in folder</button></div>`).join("") || "<p>No downloads yet</p>"}${!lab && items.length ? '<small class="downloadTip">Open file to read or edit it. Choose Show in folder to move or organise it.</small>' : ""}</div>`,
  );
}
function showDownloaded(id) {
  $("#downloadPanel")?.remove();
  locate(id);
  report();
}
function downloadFile(id = 9) {
  if (file(id)) return showDownloaded(id);
  if (!lab && (id === 9 ? current()?.kind !== "download" : phase() !== 0))
    return hint();
  record();
  r.files.unshift({
    id,
    p: "down",
    modified: Date.now(),
    name: resourceName(id),
  });
  query = "";
  sel = [];
  render();
  renderEdge();
  downloadPanel(true);
  chime("down");
  if (id === 90 && !lab) progressAssignment();
  else if (lab) success("Cells.pdf · Downloaded");
}
function getTemplate() {
  downloadFile(90);
}
function openTemplate() {
  if (phase() === 1) progressAssignment();
  else openWord(90);
}
function drawAssignment(i = phase()) {
  if (pc.lastPhase === i) return;
  pc.lastPhase = i;
  if (i === 2 || i === 3 || i === 4) {
    const id = i === 2 ? 90 : 91;
    if (pc.word?.id !== id) openWord(id, true);
    else {
      wordReturn();
      showApp("office");
      if (i === 3 && !demo) $("#observation").focus({ preventScroll: true });
    }
  }
  if (i === 0 && pc.tabs.length) renderEdge(i);
  if (i === 5) {
    if (pc.tabs.length) renderEdge(i);
    if (r.portalOpen) portal();
  }
  if (i === 6 || i === 7) {
    if (i === 7 && !demo && !r.receipt) {
      r.receipt = "FR-" + String(Date.now()).slice(-6);
      save();
    }
    if (!pc.tabs.length) portal();
    renderEdge(i);
    showApp("browser");
  }
}
function downloadAgain(id) {
  const original = file(id);
  if (!original) return;
  if ([90, 91, 92].includes(r.next)) r.next = 93;
  const copy = {
    id: r.next++,
    p: "down",
    name: uniqueName(original.name, "down", 1),
    download: true,
    modified: Date.now(),
    worksheet: id === 90,
  };
  r.files.unshift(copy);
  render();
  downloadPanel(true);
  chime("down");
  $("#feedback").textContent =
    copy.name +
    " is another copy. Use the original " +
    original.name +
    " for this task.";
}
function publishNotice(f) {
  const w = $("#publishNotice") || document.createElement("div");
  w.id = "publishNotice";
  w.role = "status";
  w.innerHTML =
    icon("Check", 18, "#16805c") +
    "<span>" +
    esc(f.name) +
    " saved in " +
    esc(name(f.p)) +
    "</span><button>Show in folder</button><button aria-label='Dismiss'>×</button>";
  w.querySelector("button").onclick = () => {
    w.remove();
    locate(f.id);
  };
  w.lastChild.onclick = () => w.remove();
  desk.append(w);
  clearTimeout(w.timer);
  w.timer = setTimeout(() => w.remove(), 5500);
}
// Open, Save As and Publish share the same virtual folders, history and selection rules.
function pickUpload() {
  filePicker("attach", "down");
}
function saveDialog(place = pc.word?.place || "down", after) {
  filePicker("save", place, after);
}
function exportReport() {
  filePicker("pdf", pc.word?.place || "cloud");
}
function filePicker(kind, place, after) {
  const saving = ["save", "pdf"].includes(kind),
    pdf = kind === "pdf",
    browse = ["insert", "mail"].includes(kind),
    attach = kind === "attach" || browse;
  const p = {
    kind,
    place,
    selected: null,
    trail: [],
    future: [],
    saving,
    after,
  };
  pc.picker = p;
  const title = pdf ? "Publish as PDF or XPS" : saving ? "Save As" : "Open",
    verb = pdf ? "Publish" : saving ? "Save" : "Open";
  const value = saving
    ? (name(pc.word?.id) || "Document1.docx").replace(
        /\.docx$/i,
        pdf ? ".pdf" : ".docx",
      )
    : "";
  const choices = pdf
    ? [["pdf", "PDF (*.pdf)"]]
    : browse
      ? [
          ["", "All files (*.*)"],
          ["xlsx", "Excel workbook"],
          ["pptx", "PowerPoint presentation"],
          ["docx", "Word document"],
        ]
      : [
          ...(attach ? [["", "All files (*.*)"]] : []),
          ["docx", "Word Document (*.docx)"],
          ...(kind === "open" ? [] : [["pdf", "PDF (*.pdf)"]]),
        ];
  const show = () => {
    systemDialog(
      title,
      `<div id="${saving ? "savePrompt" : "openPrompt"}" class="sysPicker">
 <div class="pickPath"><button id="pickBack" title="Back">${icon("ArrowLeft", 16)}</button><button id="pickForward" title="Forward">${icon("ArrowRight", 16)}</button><button id="pickUp" title="Up">${icon("ArrowUp", 16)}</button><div id="pickCrumb"></div><input aria-label="Search folder" type="search" id="pickSearch"></div>
 <div class="pickTools"><button id="pickOrder">Organise ${icon("ChevronDown", 13)}</button>${lab && saving ? '<button id="pickNew">New folder</button>' : ""}<span class="space"></span>${icon("List", 15)}</div>
 <div class="pickMain"><div class="pickTree">${["cloud", "desktop", "down", "docs", "pics", "music", "videos"].map((k) => `<button id="pick-${k}" data-place="${k}">${glyph(k)}${k === "cloud" ? "OneDrive – School" : name(k)}</button>`).join("")}</div>
 <div class="pickList"><div class="pickHead"><span>Name</span><span>Date modified</span><span>Type</span></div><div id="pickItems"></div></div></div>
 <div class="pickOptions"><label>File name<input autocomplete="off" maxlength="120" id="saveName" value="${esc(p.filename ?? value)}"></label><label>${saving ? "Save as type" : "Files of type"}<select id="saveType">${choices.map(([val, n]) => `<option value="${val}">${n}</option>`).join("")}</select></label>
 ${pdf ? '<label class="publishOption"><input type="checkbox" id="afterPublish">Open file after publishing</label>' : ""}
 <div class="pickError" role="alert"></div></div>
 <div class="sysFoot"><button id="${saving ? "confirmSave" : "confirmOpen"}" class="sysPrimary">${verb}</button><button onclick="dismissPC()">Cancel</button></div></div>`,
      {
        art: attach ? icon("FolderOpen", 18, "#986300") : img("winWord"),
        kind: "fileDialog",
        focus: "#saveName",
      },
    );
    const input = $("#saveName"),
      type = $("#saveType"),
      search = $("#pickSearch"),
      ok = $(".sysPrimary");
    if (p.type) type.value = p.type;
    if (pdf) $("#afterPublish").checked = !!p.auto;
    function reset() {
      p.selected = null;
      ok.textContent = verb;
      $(".pickError").textContent = "";
    }
    function files() {
      return r.files
        .filter(
          (f) =>
            f.p === p.place &&
            (!f.hidden || r.showHidden) &&
            (f.dir || !type.value || extension(f.name) === type.value) &&
            f.name.toLowerCase().includes(search.value.trim().toLowerCase()),
        )
        .sort(
          (a, b) =>
            Number(!!b.dir) - Number(!!a.dir) ||
            (p.reverse ? -1 : 1) *
              a.name.localeCompare(b.name, undefined, { numeric: true }),
        );
    }
    function select(f, useName = true) {
      p.selected = f.id;
      ok.textContent = f.dir ? "Open" : verb;
      if (!f.dir && useName) input.value = f.name;
      $(".pickError").textContent = "";
      document
        .querySelectorAll("[data-upload]")
        .forEach((b) =>
          b.setAttribute("aria-pressed", +b.dataset.upload === f.id),
        );
    }
    function list() {
      const rows = files();
      $("#pickItems").innerHTML =
        rows
          .map(
            (f) =>
              `<button data-upload="${f.id}" aria-pressed="${p.selected === f.id}"><span>${glyph(f.id)}${esc(f.name)}</span><span>${esc(info(f)[1])}</span><span>${esc(typeName(f))}</span></button>`,
          )
          .join("") ||
        "<p>" +
          (search.value
            ? "No items match your search."
            : "This folder is empty.") +
          "</p>";
      document.querySelectorAll("[data-upload]").forEach((b, i) => {
        b.onclick = () => select(rows[i]);
        b.ondblclick = () => {
          select(rows[i]);
          submit();
        };
      });
    }
    function navigate(dest, history = true) {
      if (history && dest !== p.place) {
        p.trail.push(p.place);
        p.future = [];
      }
      p.place = dest;
      reset();
      search.value = "";
      if (!saving) input.value = "";
      const route = paths(dest);
      search.placeholder = "Search " + name(dest);
      $("#pickBack").disabled = !p.trail.length;
      $("#pickForward").disabled = !p.future.length;
      $("#pickUp").disabled = route.length === 1;
      $("#pickCrumb").innerHTML =
        glyph(route[0]) +
        route
          .map(
            (k) =>
              icon("ChevronRight", 13) +
              "<button>" +
              esc(k === "cloud" ? "OneDrive – School" : name(k)) +
              "</button>",
          )
          .join("");
      $("#pickCrumb")
        .querySelectorAll("button")
        .forEach((b, i) => (b.onclick = () => navigate(route[i])));
      document.querySelectorAll("[data-place]").forEach((b) => {
        b.setAttribute("aria-pressed", b.dataset.place === route[0]);
        b.onclick = () => navigate(b.dataset.place);
      });
      list();
    }
    function bad(msg, target = "#saveName") {
      if (target.includes("data-upload") && !$(target)) {
        type.value = "";
        search.value = "";
        list();
      }
      const t = $(target) || input;
      if (current()) correction("Check your file", msg);
      else tone(false);
      $(".pickError").textContent = msg;
      if (!current() || state.hints !== false) {
        document
          .querySelectorAll(".glow")
          .forEach((b) => b.classList.remove("glow"));
        t.classList.add("glow");
        t.scrollIntoView({ block: "nearest" });
      }
      if (!demo) t.focus({ preventScroll: true });
    }
    function submit() {
      const selected = file(p.selected);
      if (selected?.dir) return navigate(selected.id);
      const v = input.value.trim();
      const match = r.files.find(
        (f) => f.p === p.place && f.name.toLowerCase() === v.toLowerCase(),
      );
      if (match?.dir) return navigate(match.id);
      if (!saving) {
        if (browse) {
          if (!match) return bad("Choose a file in this folder.");
          dismissPC(false);
          return after?.(match);
        }
        if (attach && p.place !== "cloud")
          return bad("Choose OneDrive to find your report.", "#pick-cloud");
        if (attach && match?.id !== 92)
          return bad(
            `Select ${reportName()}.pdf. The Word file is your editable copy.`,
            '[data-upload="92"]',
          );
        if (!match || (!attach && extension(match.name) !== "docx"))
          return bad(
            "Choose an existing " +
              (attach ? "PDF" : "Word document") +
              " in this folder.",
          );
        dismissPC(false);
        if (attach) {
          r.attachment = match.id;
          progressAssignment();
        } else preview(match.id);
        return;
      }
      if (!validName(v)) return bad("Enter a valid Windows file name.");
      const suffix = type.value,
        asPDF = suffix === "pdf";
      let filename =
        cleanEnding(v, suffix).replace(/\.(docx|pdf)$/i, "") + "." + suffix;
      if (!lab) {
        if (asPDF && phase() !== 4)
          return bad(
            `Save your editable ${reportName()}.docx before publishing a PDF.`,
            "#saveType",
          );
        if (!asPDF && phase() !== 2 && phase() !== 4)
          return bad(
            "Use Save to update your working copy. Cancel to return to Word.",
          );
        if (p.place !== "cloud")
          return bad(
            "Choose OneDrive – School to protect your work.",
            "#pick-cloud",
          );
        if (phase() === 4 && !asPDF)
          return bad(
            "Choose PDF under Save as type for your teacher.",
            "#saveType",
          );
        if (
          filename.toLowerCase() !==
          reportName().toLowerCase() + "." + suffix
        )
          return bad(
            `Name this copy ${reportName()}. Keep the .${suffix} extension.`,
          );
        if (asPDF && (pc.word.id !== 91 || !validObservation(pc.word.text)))
          return bad(`Return to the completed ${name(91)} to publish it.`);
        if (!asPDF && pc.word.id !== 90)
          return bad(`Open ${resourceName(90)} from Downloads first.`);
        filename = reportName() + "." + suffix;
      }
      const exists = r.files.find(
        (f) =>
          f.p === p.place && f.name.toLowerCase() === filename.toLowerCase(),
      );
      const commit = () => {
        const originalPC = pc;
        dismissPC(false);
        record();
        const f = exists || {
          id: lab ? r.next++ : asPDF ? 92 : 91,
          p: p.place,
          name: filename,
        };
        if (!exists) r.files.push(f);
        Object.assign(f, wordData(), {
          originalType: suffix,
          modified: Date.now(),
        });
        if (!asPDF) {
          pc.word.dirty = false;
          openWord(f.id, true);
          if (!lab) {
            r.draft = f.content;
            progressAssignment();
          }
        } else if (!lab) {
          r.portalOpen = false;
          progressAssignment();
        }
        // Advancing a quick check can load the next task on a different desktop.
        if (pc !== originalPC || $("main").hidden) return;
        render();
        if (lab) success((asPDF ? "Published " : "Saved ") + f.name);
        if (asPDF && !dialog.open) {
          if (p.auto) edgeOpen(f.id, true);
          else {
            wordReturn();
            showApp("office");
          }
          if (!demo) publishNotice(f);
        }
        if (!asPDF) after?.();
      };
      p.auto = !!$("#afterPublish")?.checked;
      if (exists) {
        p.filename = filename;
        p.type = suffix;
        pcPrompt(
          "Confirm Save As",
          esc(filename) + " already exists.<br>Do you want to replace it?",
          [
            ["Yes", commit],
            [
              "No",
              () => {
                pc.picker = p;
                show();
              },
            ],
          ],
          1,
        );
      } else commit();
    }
    $("#pickBack").onclick = () => {
      p.future.push(p.place);
      navigate(p.trail.pop(), false);
    };
    $("#pickForward").onclick = () => {
      p.trail.push(p.place);
      navigate(p.future.pop(), false);
    };
    $("#pickUp").onclick = () => navigate(parent(p.place));
    $("#pickOrder").onclick = () => {
      p.reverse = !p.reverse;
      list();
      $("#pickOrder").textContent = "Name " + (p.reverse ? "↓" : "↑");
    };
    if ($("#pickNew"))
      $("#pickNew").onclick = () => {
        const id = r.next++;
        record();
        r.files.unshift({
          id,
          p: p.place,
          dir: true,
          modified: Date.now(),
          name: uniqueName("New folder", p.place),
        });
        render();
        navigate(id);
      };
    ok.onclick = submit;
    input.oninput = () => {
      reset();
      list();
    };
    type.onchange = () => {
      reset();
      if (saving)
        input.value =
          input.value.replace(/\.(docx|pdf)$/i, "") + "." + type.value;
      list();
    };
    search.oninput = () => {
      reset();
      list();
    };
    $(".sysPicker").onkeydown = (e) => {
      if (!menu.hidden) return;
      if (e.altKey && e.key === "Enter" && p.selected !== null) {
        e.preventDefault();
        const row = $('[data-upload="' + p.selected + '"]');
        if (row) inspect(file(p.selected));
        return;
      }
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (
        e.key === "Enter" &&
        (e.target === input || e.target.closest("[data-upload]"))
      ) {
        e.preventDefault();
        if (e.target !== input)
          select(file(+e.target.closest("[data-upload]").dataset.upload));
        submit();
      }
      if (["ArrowUp", "ArrowDown"].includes(e.key) && e.target !== type) {
        const rows = [...document.querySelectorAll("[data-upload]")];
        if (!rows.length) return;
        e.preventDefault();
        const idx = rows.findIndex((b) => +b.dataset.upload === p.selected);
        const b =
          rows[
            Math.min(
              rows.length - 1,
              Math.max(0, idx + (e.key === "ArrowDown" ? 1 : -1)),
            )
          ];
        b.click();
        b.focus();
      }
    };
    function inspect(f) {
      // Keep the incomplete filename, type, folder history and filter.
      const filter = search.value;
      p.filename = input.value;
      p.type = type.value;
      p.auto = !!$("#afterPublish")?.checked;
      pc.picker = null;
      properties(f.id, () => {
        pc.picker = p;
        show();
        $("#pickSearch").value = filter;
        $("#pickSearch").dispatchEvent(new Event("input"));
        $('[data-upload="' + f.id + '"]')?.click();
        if (saving) $("#saveName").value = p.filename;
      });
    }
    p.refresh = list;
    $(".sysPicker").oncontextmenu = (e) => {
      if (e.target.closest("input, select")) return;
      e.preventDefault();
      const row = e.target.closest("[data-upload]");
      const location = e.target.closest("[data-place]");
      const actions = [];
      if (row) {
        const f = file(+row.dataset.upload);
        select(f, !saving);
        actions.push([
          f.dir || !saving
            ? submit
            : () => {
                select(f);
                input.focus();
                input.select();
              },
          f.dir ? "FolderOpen" : "FileText",
          f.dir || !saving ? "Open" : "Use file name",
        ]);
        actions.push([() => inspect(f), "Info", "Properties", "Alt+Enter"]);
      } else if (location) {
        actions.push([
          () => navigate(location.dataset.place),
          "FolderOpen",
          "Open",
        ]);
      } else {
        actions.push([
          () => $("#pickOrder").click(),
          "ArrowUpDown",
          "Sort by name",
        ]);
        actions.push([list, "RotateCw", "Refresh", "F5"]);
        if ($("#pickNew"))
          actions.push([
            () => $("#pickNew").click(),
            "FolderPlus",
            "New folder",
          ]);
      }
      popup(e.clientX, e.clientY, actions);
    };
    navigate(p.place, false);
    if (saving)
      input.setSelectionRange(0, Math.max(0, input.value.lastIndexOf(".")));
  };
  show();
}
const typeName = (f) => type(f)[0];
function validName(n) {
  return (
    !!n &&
    !/[\\/:*?"<>|\x00-\x1f]/.test(n) &&
    !n.endsWith(".") &&
    !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(n)
  );
}
function uniqueName(n, place, start = 2) {
  const dot = n.lastIndexOf("."),
    stem = dot < 0 ? n : n.slice(0, dot),
    suffix = dot < 0 ? "" : n.slice(dot);
  let result = n,
    i = start;
  while (
    r.files.some(
      (f) => f.p === place && f.name.toLowerCase() === result.toLowerCase(),
    )
  )
    result = stem + " (" + i++ + ")" + suffix;
  return result;
}
