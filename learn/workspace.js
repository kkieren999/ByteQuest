// Only the classroom PC is serialised. No browser or system clipboard access.
function rememberMulti() {
  const s = current(),
    l = pc?.layout;
  if (
    !s?.multi ||
    demo ||
    l?.building ||
    l?.scene !== s.multi ||
    activity?.finished
  )
    return;
  const windows = {};
  for (const el of appWindows()) {
    if (el === win ? el.dataset.closed === "yes" : !el.firstChild) continue;
    const { left, top, width, height } = el.style;
    windows[el.id] = {
      hidden: el.hidden,
      snap: el.dataset.snap,
      max: el.classList.contains("max"),
      left,
      top,
      width,
      height,
    };
  }
  const {
    tabs,
    index,
    split,
    webRatio,
    side,
    closedTabs,
    stack,
    active,
    text,
    ribbonCopy,
    word,
  } = pc;
  r.work.resume = structuredClone({
    id: s.multi,
    v: s.scene.v,
    version: 2,
    windows,
    layout: l,
    tabs,
    index,
    split,
    webRatio,
    side,
    closedTabs,
    stack,
    active,
    text,
    ribbonCopy,
    savedDocument: file(80),
    checklist: pc.note?.id === 81 ? pc.note : null,
    word:
      word?.id === 80
        ? { text: word.text, rich: word.rich, dirty: word.dirty }
        : null,
  });
}
function restoreWorkspace(data) {
  const l = pc.layout;
  if (data.version !== 2) {
    // Old saves only recorded a yes/no flag for Copy. Never infer the answer.
    if (data.text && $("#observation")) {
      $("#observation").textContent = data.text;
      wordChanged();
    }
    if (data.groups)
      for (const t of pc.tabs) t.group = data.groups[web.page(t)] || "";
    if (pc.tabs.length) renderEdge();
    return;
  }
  const saved = structuredClone(data);
  Object.assign(l, saved.layout, { building: true });
  if (saved.savedDocument && file(80))
    Object.assign(file(80), saved.savedDocument);
  for (const key of [
    "tabs",
    "index",
    "split",
    "webRatio",
    "side",
    "closedTabs",
    "text",
    "ribbonCopy",
  ])
    pc[key] = saved[key];
  for (const id of ["browser", "edgeOther"]) {
    if (web.model(id).tabs.length) web.render(id);
    else $("#" + id).replaceChildren();
  }
  if (saved.word) {
    if (pc.word?.id !== 80) openWord(80, true);
    Object.assign(pc.word, saved.word, { rich: safeDocument(saved.word) });
    wordReturn();
  } else if (!saved.windows.office) {
    pc.word = null;
    $("#office").replaceChildren();
  }
  if (saved.windows.notepad && !$("#notepad").firstChild && file(81))
    openNote(81);
  if (saved.checklist && pc.note?.id === 81) {
    Object.assign(pc.note, saved.checklist);
    $("#notepad textarea").value = pc.note.text;
  }
  win.dataset.closed = saved.windows.win ? "no" : "yes";
  for (const el of appWindows()) {
    const rec = saved.windows[el.id];
    wm.unplace(el);
    if (!rec) {
      el.hidden = true;
      continue;
    }
    if (rec.snap || rec.max) wm.place(el.id, rec.max ? "max" : rec.snap);
    if (!rec.snap || l.dual)
      for (const k of ["left", "top", "width", "height"])
        el.style[k] = rec[k] || "";
    el.hidden = rec.hidden;
  }
  pc.stack = saved.stack;
  pc.active = saved.active;
  $("#wmDivider")?.remove();
  fitWindows();
}
function usableWorkspace() {
  const edge = $("#browser"),
    word = $("#office");
  if (edge.hidden || word.hidden || !edge.firstChild || !word.firstChild)
    return false;
  const a = edge.getBoundingClientRect(),
    b = word.getBoundingClientRect();
  return (
    [a, b].every((rect) => rect.width >= 200 && rect.height >= 185) &&
    (a.right <= b.left + 4 ||
      b.right <= a.left + 4 ||
      a.bottom <= b.top + 4 ||
      b.bottom <= a.top + 4)
  );
}
function readyQuestion(s) {
  const { id, a, b, v, titleControl } = s.scene;
  if (id === "compare") {
    const panes = [web.currentPage("browser"), web.page(pc.tabs[pc.split])];
    return !$("#browser").hidden && panes.includes(a) && panes.includes(b);
  }
  if (id === "four") {
    const slots = ["win", "office", "browser", "notepad"].map((id) =>
      $("#" + id).hidden ? null : $("#" + id).dataset.snap,
    );
    return (
      $("#" + titleControl).dataset.snap === ["tl", "bl", "tr"][v] &&
      ["tl", "tr", "bl", "br"].every((x) => slots.includes(x))
    );
  }
  return false;
}
function missionQuestion({ id, v }) {
  return (
    id === "compare"
      ? [
          ["Which ocean is the largest?", ["Atlantic", "Pacific", "Indian"], 1],
          [
            "Which river is Australia’s longest?",
            ["Murray", "Brisbane", "Yarra"],
            0,
          ],
          [
            "What does the Moon reflect?",
            ["Earth’s heat", "Ocean waves", "Light from the Sun"],
            2,
          ],
        ]
      : [
          [
            "Which item is second in Checklist.txt?",
            ["First draft", "Research", "Review"],
            0,
          ],
          [
            "What comes after Edit in Checklist.txt?",
            ["Plan", "Outline", "Submit"],
            2,
          ],
          ["What comes before Proofread?", ["Plan", "Write", "Submit"], 1],
        ]
  )[v];
}
function answerMission(step, index) {
  if (!readyQuestion(step)) return;
  if (index !== missionQuestion(step.scene)[2])
    return multiMessage(
      step.multi === "compare"
        ? `Read the key fact on ${web.title(step.scene.b)} and try again.`
        : "Read Checklist.txt again. Look at the order of the lines.",
    );
  pc.layout.answered = true;
  wm.changed();
}
function updateMission(s = current()) {
  if (!s?.multi || demo || pc.layout.building || pc.layout.scene !== s.multi)
    return;
  const host = $("#missionCheck");
  if (!host) return;
  const { id, a, b, other, c, target, extra, third, fact, v } = s.scene,
    l = pc.layout;
  const has = (k) => pc.tabs.find((t) => web.page(t) === k);
  let body = "";
  if (id === "moveTab" && $("#browser").classList.contains("max"))
    body = "Edge is enlarged so you can see the tab row.";
  const ticks = (items) =>
    items
      .map(
        ([done, label]) =>
          `<span class="${done ? "done" : ""}">${done ? icon("CheckCircle2", 16) : '<i class="emptyTick"></i>'}${label}</span>`,
      )
      .join("");
  if (id === "pair" && pc.active === "office" && !$("#office").dataset.snap)
    body = "Your notes are open. Edge is behind Word.";
  if (id === "switch" && $("#" + s.scene.titleControl).hidden)
    body = "Restore the hidden window so both apps stay visible.";
  if (id === "cycle" && pc.active !== "browser")
    body = "Bring Edge forward using the taskbar first.";
  if (id === "new" && has("new"))
    body = `Choose <strong>${third}</strong> in your new tab.`;
  if (id === "pin" && has(other)?.pin) {
    if (web.currentPage("browser") === a) l.visited = true;
    body = l.visited
      ? `Now return to the pinned <b>${extra}</b> icon.`
      : `Pinned. Visit <b>${target}</b> next.`;
  }
  if (id === "saveNotes" && l.saved && file(80)?.content?.trim() === fact)
    body = ticks([
      [true, "Research saved"],
      [!pc.word, "Close Word"],
      [!pc.tabs.length && !pc.side.tabs.length, "Close Edge"],
    ]);
  if (id === "workspace")
    body = ticks([
      [usableWorkspace(), "Arrange the two windows"],
      [l.pasted && pc.word?.text.trim() === fact, "Paste the key fact"],
      [l.saved && file(80)?.content?.trim() === fact, "Save the document"],
    ]);
  if (id === "keyboard")
    body = ticks([
      [l.viaKeys.includes("Switch app"), "Switch to Edge"],
      [l.viaKeys.includes(s.scene.keys), "Switch tabs"],
    ]);
  if (readyQuestion(s)) {
    const [question, choices] = missionQuestion(s.scene);
    body = `<strong>${question}</strong><div class="missionChoices">${choices.map((opt, i) => `<button data-answer="${i}">${opt}</button>`).join("")}</div>`;
  }
  if (host.innerHTML !== body) {
    host.innerHTML = body;
    for (const x of host.querySelectorAll("[data-answer]"))
      x.onclick = () => answerMission(s, +x.dataset.answer);
  }
}
function workspaceHint(step) {
  const {
    id,
    a,
    b,
    c,
    d,
    third,
    other,
    titleControl,
    fact,
    groupTitle,
    secondGroup,
    target,
    side,
    opposite,
  } = step.scene;
  const l = pc.layout;
  const hint = (target, text) => ({ target, text });
  const task = (id) => `#tasks [title="${pcApps[id]}"]`;
  const tab = (k) => `#browser [data-page="${k}"] .webSelect`;
  const has = (k) => pc.tabs.find((t) => web.page(t) === k);
  const done = (key) => l.viaKeys.includes(key);
  if (readyQuestion(step))
    return hint(
      "#missionCheck",
      id === "four"
        ? "Read the list in Notepad, then choose an answer."
        : "Read the two key facts. Choose your answer in the side panel.",
    );
  if (!$("#restoreTabs") && (l.closedWindow || missingTabs(step)?.length))
    missingPage(step, !!l.closedWindow, true);
  if ($("#restoreTabs"))
    return hint(
      "#restoreTabs",
      "Restore your tabs first, then try this step again.",
    );
  if (
    id === "keyboard" &&
    pc.active !== (done("Switch app") ? "browser" : "office")
  ) {
    const k = done("Switch app") ? "browser" : "office";
    return hint(
      task(k),
      "Click " + wm.appTitle(k) + " on the taskbar to continue.",
    );
  }
  if (id === "keyboard")
    return hint(
      "#multiKeys",
      done("Switch app")
        ? `Choose ${step.scene.v === 1 ? "Ctrl + Shift + Tab" : "Ctrl + Tab"} to move between tabs.`
        : "Choose Alt + Tab on the practice keyboard to switch apps.",
    );
  if (id === "saveNotes" && l.saved && file(80)?.content?.trim() === fact) {
    const k = pc.word ? "office" : pc.tabs.length ? "browser" : "edgeOther";
    return $("#" + k).hidden
      ? hint(
          task(k),
          "Bring the window back from the taskbar before closing it.",
        )
      : hint(
          "#" + k + " .sysControls .exit",
          "Your work is safe. Close the window with the large ×.",
        );
  }
  if (id === "return" || id === "desktop") {
    if ($(".wmDesks"))
      return hint(
        id === "return" ? `[data-desktop="${step.scene.v}"]` : "#wmNewDesk",
        id === "return"
          ? "Select the desktop with your article."
          : "Choose New desktop.",
      );
  } else if (id === "research" && $("#edgeOther").hidden && pc.side.tabs.length)
    return hint(
      task("edgeOther"),
      "Click the second Edge icon on the taskbar.",
    );
  else if (
    ["maximise", "restore", "resize", "display", "lost"].includes(id) &&
    $("#" + titleControl).hidden
  )
    return hint(
      task(titleControl),
      `Click ${wm.appTitle(titleControl)} on the taskbar to bring it back.`,
    );
  else if (
    ["notes", "saveNotes", "history", "switch"].includes(id) &&
    $("#office").hidden &&
    titleControl === "browser"
  )
    return hint(
      task("office"),
      "Click the blue W on the taskbar to bring up Word.",
    );
  else if (
    ![
      "lost",
      "switch",
      "saveNotes",
      "history",
      "notes",
      "display",
      "restore",
      "maximise",
      "resize",
    ].includes(id) &&
    $("#browser").hidden
  )
    return hint(
      task("browser"),
      "Click Edge on the taskbar to bring your article back.",
    );
  if (id === "new" && has("new"))
    return hint(
      has("new") === pc.tabs[pc.index]
        ? `#browser [data-link="${c}"]`
        : tab("new"),
      `Open ${third} in the new tab.`,
    );
  if (id === "pin" && has(other)?.pin)
    return hint(
      tab(l.visited ? other : a),
      l.visited
        ? "Select the small pinned icon on the left."
        : `Click ${target}, then return to the pinned tab.`,
    );
  if (id === "switch" && $("#" + titleControl).hidden)
    return hint(
      task(titleControl),
      "Bring the hidden window back. Keep it open while switching to the other app.",
    );
  if (["pair", "three", "four"].includes(id)) {
    const assist = $(".wmAssist [data-window]");
    if (assist)
      return hint(
        ".wmAssist [data-window]",
        "Select a window preview to fill the highlighted space.",
      );
    const targets =
      id === "pair"
        ? { browser: side, office: opposite }
        : id === "three"
          ? { [titleControl]: "left", other: ["tr", "br"] }
          : {
              [titleControl]: ["tl", "bl", "tr"][step.scene.v],
              other: ["tl", "tr", "bl", "br"],
            };
    const names =
      id === "pair"
        ? ["browser", "office"]
        : ["browser", "office", "win", ...(id === "four" ? ["notepad"] : [])];
    const used = names
      .filter((k) => !$("#" + k).hidden)
      .map((k) => $("#" + k).dataset.snap);
    const next =
      names.find(
        (k) =>
          targets[k] &&
          ($("#" + k).hidden || $("#" + k).dataset.snap !== targets[k]),
      ) ||
      names.find(
        (k) =>
          !targets[k] &&
          ($("#" + k).hidden ||
            !targets.other?.includes($("#" + k).dataset.snap)),
      );
    if (next) {
      const slot =
        targets[next] || targets.other?.find((slot) => !used.includes(slot));
      const where =
        {
          tl: "top left",
          tr: "top right",
          bl: "bottom left",
          br: "bottom right",
        }[slot] || slot;
      const label = wm.appTitle(next);
      const layout = id === "pair" ? 0 : id === "three" ? 2 : 3;
      if ($(".wmLayouts"))
        return hint(
          `[data-layout="${layout}"][data-slot="${slot}"]`,
          `Choose the ${where} space for ${label}.`,
        );
      if (pc.active !== next)
        return hint(
          task(next),
          `Bring ${label} forward using its taskbar icon. Snap it to the ${where}.`,
        );
      return hint(
        "#" + next + " .sysControls button:nth-child(2)",
        `Rest your pointer on the square button in ${label}. Choose the ${where} space in the ${layout === 0 ? "two" : layout + 1}-window layout.`,
      );
    }
  }
  if (id === "group" || id === "groups") {
    const label = id === "group" ? groupTitle : secondGroup;
    const want = id === "group" ? [a, b] : [c, d];
    const ok = (k) => has(k)?.group?.toLowerCase() === label.toLowerCase();
    const key = want.find((k) => !ok(k));
    if ($("#groupName"))
      return hint("#groupName", `Type ${label} and press Enter.`);
    const typo = want
      .map(has)
      .find((t) => t?.group && t.group.toLowerCase() !== label.toLowerCase());
    if (typo && !want.some(ok)) {
      const index = pc.tabs.findIndex((t) => t.group === typo.group);
      return hint(
        '#browser [data-group="' + index + '"]',
        "Right-click the group label. Choose Rename or change colour, then type " +
          label +
          ".",
      );
    }
    if (key)
      return hint(
        tab(key),
        `Right-click ${web.title(key)}. ${want.some(ok) ? "Choose Add to " + label + "." : "Choose Add tab to new group. Name it " + label + "."}`,
      );
  }
  if (["plain", "transfer", "workspace"].includes(id)) {
    if (id === "workspace" && !usableWorkspace())
      return hint(
        task("browser"),
        "Make both windows visible. Snap them into separate parts of the desktop.",
      );
    if (pc.text !== fact && !l.pasted) {
      if (web.currentPage("browser") !== a && has(a))
        return hint(
          tab(a),
          "Return to the " + target + " tab to copy its fact.",
        );
      return hint(
        "#browser .webCopy",
        `Choose Copy fact in ${target}, or select its whole sentence and press Ctrl + C.`,
      );
    }
    if ($("#office").hidden)
      return hint(task("office"), "Bring Word back using the taskbar.");
    if (pc.word?.text.trim() === fact && id === "workspace")
      return hint("#saveDoc", "Save the document in Word.");
    return hint(
      "#observation",
      `Click the Word page. ${pc.word?.text.trim() ? "Use Ctrl + A to replace the current text. " : ""}Paste with ${id === "plain" ? "Ctrl + Shift + V" : "Ctrl + V"}.`,
    );
  }
  if (id === "compare" && ![a, b].includes(web.currentPage("browser")))
    return hint(tab(a), `Select ${target} before splitting the page.`);
  if (id === "compare" && pc.split != null)
    return hint(
      "#browser .webSplit",
      "Click Split screen again to close this split. Then select the two articles.",
    );
  if (id === "compare" && web.currentPage("browser") === b)
    return hint(
      "#browser .webSplit",
      "Click Split screen, then choose " + target + ".",
    );
  if (id === "cycle" && pc.active !== "browser")
    return hint(
      task("browser"),
      "Choose Edge on the taskbar first. Then switch tabs.",
    );
  if (id === "history" && $(".wmClipboard"))
    return hint(".wmClipboard", "Choose the sentence from " + target + ".");
  if (id === "history" && pc.word?.text.trim())
    return hint(
      "#observation",
      "Click inside your Word text and press Ctrl + A to select it all. Use On-screen keys for Win + V, then choose the fact about " +
        target +
        " to replace it.",
    );
  if (id === "history" && $("#observation") === document.activeElement)
    return hint(
      "#multiKeys",
      "Choose Win + V on the practice keyboard and select the matching fact.",
    );
  return hint(
    typeof step.focus === "function" ? step.focus() : step.focus,
    step.tip,
  );
}

function clearMultiMessage() {
  $("#restoreTabs")?.remove();
  const host = $("#feedback");
  host.textContent = "";
  host.classList.remove("byteAdvice");
  host.removeAttribute("role");
  document
    .querySelectorAll(".coachFlash")
    .forEach((x) => x.classList.remove("coachFlash"));
}
function multiMessage(msg, target, repair) {
  if (demo || !current()?.multi || pc.layout.building) return;
  clearMultiMessage();
  $("#success").hidden = true;
  const el = $("#feedback");
  el.classList.add("byteAdvice");
  el.setAttribute("role", "alert");
  el.innerHTML = `<b>Byte</b> ${esc(msg)}`;
  if (repair) addTabRecovery(repair);
  if (target && state.hints !== false) $(target)?.classList.add("coachFlash");
  tone(false);
  animateIn(el, "shake");
  el.scrollIntoView({ block: "nearest" });
}
function addTabRecovery(repair) {
  const action = document.createElement("button");
  action.id = "restoreTabs";
  action.textContent = "Restore my tabs";
  action.onclick = repair;
  // Help text changes independently of the recovery action.
  $(".multiTools")?.prepend(action);
}
function missingTabs(step) {
  const { id, a, b, c, other } = step.scene;
  const needed = {
    tab: [a, b, other],
    new: [a, b, other],
    moveTab: [a, b, c, other],
    closeTab: [a, b],
    detach: [a, b],
    cycle: [a, b, other],
    pin: [a, b, other],
    group: [a, b, other],
    compare: [a, b],
    groups: [a, b, c, step.scene.d],
  }[id];
  return needed?.filter((k) => !pc.tabs.some((t) => web.page(t) === k));
}
function missingPage(step, closed = false, silent = false) {
  const { id, a, b } = step.scene;
  const missing = missingTabs(step);
  if (!missing?.length && !closed) return false;
  const restore = () => {
    if (pc.layout.closedWindow) {
      const copy = pc.layout.closedWindow;
      pc.tabs = copy.tabs;
      pc.index = copy.index;
      delete pc.split;
      pc.closedTabs.splice(0, copy.tabs.length);
      delete pc.layout.closedWindow;
    } else
      for (const key of missing || []) {
        const entry = pc.closedTabs.findIndex((t) => web.page(t.tab) === key);
        if (entry < 0) pc.tabs.push(web.make(key));
        else {
          const rec = pc.closedTabs.splice(entry, 1)[0];
          pc.tabs.splice(rec.index, 0, rec.tab);
        }
      }
    pc.index = Math.min(pc.index, pc.tabs.length - 1);
    if (!pc.tabs.length) return $("#multiRetry").click();
    if (["tab", "cycle"].includes(id))
      pc.index = Math.max(
        0,
        pc.tabs.findIndex((t) => web.page(t) === b),
      );
    web.render("browser");
    showApp("browser");
    clearMultiMessage();
    wm.changed();
    success("Your tabs are back");
  };
  if (silent) return addTabRecovery(restore);
  multiMessage(
    pc.layout.closedWindow
      ? "You closed the Edge window. The small × closes just one tab."
      : `You still need ${web.title(missing?.[0] || a)}. Reopen the closed tab or restore your pages here.`,
    null,
    restore,
  );
  return true;
}
function windowFeedback(id, close) {
  const s = current();
  if (demo || !s?.multi || pc.layout.building) return;
  wm.changed();
  if (s.ok()) return;
  if (
    s.multi === "saveNotes" &&
    pc.layout.saved &&
    file(80)?.content?.trim() === s.scene.fact
  ) {
    delete pc.layout.closedWindow;
    save();
    return;
  }
  if (close && id === "browser") return missingPage(s, true);
  if (
    ["browser", "office", "edgeOther"].includes(id) &&
    $("#" + id).hidden &&
    !(s.multi === "return" || s.multi === "desktop")
  ) {
    const title = wm.appTitle(id);
    multiMessage(
      `${title} is ${close ? "closed" : "minimised"}. Click its icon on the taskbar to bring it back.`,
      `#tasks [title="${pcApps[id]}"]`,
    );
  }
}
function reviewDocument(action) {
  const s = current();
  if (!s?.multi || demo || pc.layout.building || pc.word?.id !== 80) return;
  const { id, fact } = s.scene;
  if (!["plain", "transfer", "history", "workspace", "saveNotes"].includes(id))
    return;
  const text = pc.word.text.trim();
  clearMultiMessage();
  if (s.ok()) return;
  if (!text && action === "save")
    return multiMessage(
      "The file was saved empty. Undo or paste the key fact again, then save.",
      "#observation",
    );
  if (!text) return;
  if (text.indexOf(fact) !== text.lastIndexOf(fact))
    return multiMessage(
      "You pasted the fact twice. Press Ctrl + Z once to undo the second paste.",
      "#observation",
    );
  if (id === "history" && (text !== fact || pc.layout.restored !== fact))
    return multiMessage(
      "Use an earlier copy. Select the text with Ctrl + A and replace it using Win + V on the practice keyboard.",
      "#multiKeys",
    );
  if (text === fact) {
    if (id === "plain" && /<(b|strong|span|font|i|em)\b/i.test(pc.word.rich))
      return multiMessage(
        "The colour or bold style came with the text. Undo, then paste as plain text with Ctrl + Shift + V.",
        "#observation",
      );
    if (id !== "saveNotes" && !pc.layout.pasted)
      return multiMessage(
        "The words match. This task also checks copying and pasting. Copy the fact, select your text and paste over it.",
        "#observation",
      );
    if (id === "workspace" && !usableWorkspace())
      return multiMessage(
        "Your fact is here. Arrange the two windows so neither covers the other.",
      );
    return;
  }
  if (action === "edit") return;
  const msg =
    text === fact.slice(0, -1)
      ? "Add the full stop at the end."
      : fact.includes(text)
        ? "Part of the sentence is missing. Copy the whole key fact."
        : "This doesn’t match the key fact. Select your text with Ctrl + A and replace it with the right sentence.";
  multiMessage(
    msg + (action === "save" ? " Then save again." : ""),
    "#observation",
  );
}
function landmarks() {
  const cards = [
    [
      "App",
      "#tasks [title='Microsoft Edge']",
      "Edge is an app. Its icon lives on the taskbar.",
    ],
    [
      "Window",
      "#browser",
      "A window holds the app. Drag the title bar to move it.",
    ],
    ["Tab", "#browser .edgeTab", "Each tab is a page inside this Edge window."],
    ["Taskbar", "#taskbar", "Click an app icon to open it or bring it back."],
    [
      "Minimise",
      "#browser .sysControls button:first-child",
      "Hide a window while it keeps running.",
    ],
    [
      "Size",
      "#browser .sysControls button:nth-child(2)",
      "One square fills your desktop. Two squares return to the previous size.",
    ],
    [
      "Close",
      "#browser .sysControls .exit",
      "The large × closes the window. Each tab has its own small ×.",
    ],
  ];
  const box = $("#landmarkList");
  box.hidden = !box.hidden;
  clearCue();
  if (box.hidden) return;
  box.innerHTML =
    cards
      .map(([label], i) => `<button data-landmark="${i}">${label}</button>`)
      .join("") + "<p></p>";
  box.querySelectorAll("button").forEach(
    (el, i) =>
      (el.onclick = () => {
        clearCue();
        const [, selector, msg] = cards[i];
        const node = $(selector);
        if (node) node.classList.add("glow");
        box.querySelector("p").textContent = msg;
        chime("tap");
      }),
  );
}

// Opening the key picker moves focus out of Word. Restore the original
// selection when the practice shortcut completes, including a Select All.
function keepResearchRange() {
  const ed = $("#observation"),
    selection = getSelection();
  if (
    !ed ||
    !selection.rangeCount ||
    !ed.contains(selection.anchorNode) ||
    !ed.contains(selection.focusNode)
  )
    return;
  pc.researchRange = selection.getRangeAt(0).cloneRange();
}
document.addEventListener(
  "pointerdown",
  (e) => {
    if (
      current()?.multi &&
      pc?.active === "office" &&
      e.target.closest('#multiKeys, [onclick="shortcuts()"], .wmClipboard')
    )
      keepResearchRange();
  },
  true,
);
function insertResearch(plain = false, history = false) {
  const ed = $("#observation"),
    l = pc.layout;
  if (!ed || !pc.text) return;
  const step = current(),
    value = pc.text.slice(0, 6000);
  const range = pc.researchRange;
  delete pc.researchRange;
  const viaBoard = history || (plain && range);
  ed.focus();
  if (
    viaBoard &&
    range &&
    ed.contains(range.startContainer) &&
    ed.contains(range.endContainer)
  ) {
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }
  l.pasted =
    !!l.copied &&
    l.copied === value &&
    step.scene.fact.includes(value.trim()) &&
    value.trim().length >= Math.min(8, step.scene.fact.length);
  if (step.multi === "history") l.restored = history ? value : null;
  if (demo) {
    ed.textContent = value;
    wordChanged();
  } else if (!plain && l.webStyle && l.copied === value)
    document.execCommand(
      "insertHTML",
      false,
      `<b><font color="#a52a55">${esc(value)}</font></b>`,
    );
  else document.execCommand("insertText", false, value);
  reviewDocument("paste");
  save();
  report();
}
function practiceKeyboard() {
  const rows = [
    [
      "Esc",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "0",
      "F12",
      "Backspace",
    ],
    ["Tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["Caps", "A", "S", "D", "F", "G", "H", "J", "K", "L", "Enter"],
    ["Shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "↑"],
    ["Ctrl", "Win", "Alt", "Space", "←", "↓", "→"],
  ];
  return `<div class="keyBoardGrid" id="virtualKeys">${rows.map((row) => `<div>${row.map((k) => `<button class="boardKey" type="button" data-code="${k}" aria-pressed="false">${k}</button>`).join("")}</div>`).join("")}</div>`;
}
function openPracticeBoard(action, sequence, run) {
  const question = current(),
    guided = r.helpStep === r.step;
  keepResearchRange();
  modal(
    action + " · On-screen keys",
    `<p class="keyNotice">Click the keys here, one at a time. The purple keys stay held down. Don’t press real shortcuts in your browser.</p><p id="practiceStatus" aria-live="polite"></p>${practiceKeyboard()}<div class="boardFooter"><button id="clearChord">Clear keys</button><button id="keyTip">Hint</button></div>`,
  );
  const status = $("#practiceStatus");
  let held = [],
    helped = guided;
  const buttons = Array.from(dialog.querySelectorAll("[data-code]"));
  function paint() {
    status.textContent = helped
      ? "Try " + sequence.join(" + ")
      : held.length
        ? held.join(" + ") + " + …"
        : "Choose a shortcut for “" + action.toLowerCase() + "”.";
    buttons.forEach((b) => {
      b.setAttribute("aria-pressed", held.includes(b.dataset.code));
      b.classList.toggle(
        "suggested",
        helped &&
          sequence.includes(b.dataset.code) &&
          !held.includes(b.dataset.code),
      );
    });
  }
  for (const button of buttons)
    button.onclick = () => {
      const k = button.dataset.code;
      if (k === "Esc") return dialog.close();
      if (["Ctrl", "Win", "Shift", "Alt"].includes(k)) {
        held = held.includes(k) ? held.filter((v) => v !== k) : [...held, k];
        chime("tap");
        return paint();
      }
      const goal =
        sequence.at(-1) === k &&
        sequence.length === held.length + 1 &&
        held.every((v) => sequence.includes(v));
      if (goal) {
        dialog.close();
        clearMultiMessage();
        run();
      } else {
        held = [];
        paint();
        tone(false);
        animateIn(status, "shake");
        status.textContent =
          "Byte · Try another combination for " +
          action.toLowerCase() +
          "." +
          (helped ? " Use " + sequence.join(" + ") + "." : "");
      }
    };
  $("#clearChord").onclick = () => {
    held = [];
    paint();
  };
  $("#keyTip").onclick = () => {
    requestSkillHelp();
    helped = true;
    held = [];
    paint();
  };
  paint();
  if (question.multi === "keyboard")
    dialog.querySelector("h2").textContent = "Shortcut challenge";
}
// Use the same keyboard layout during playback. Keep it inside the simulated
// desktop, below the animated pointer and away from system key handlers.
async function demonstrateKeys(command, player) {
  const [name, sequence] = command;
  $("#wmLayer").insertAdjacentHTML(
    "beforeend",
    `<div id="demoBoard"><button id="openKeys">${icon("Keyboard")} On-screen keys</button><section hidden><strong>${esc(name)}</strong>${practiceKeyboard()}</section></div>`,
  );
  const box = $("#demoBoard");
  try {
    await player.click(
      "#openKeys",
      "Choose On-screen keys beside your task.",
      () => {
        $("#openKeys").hidden = true;
        box.querySelector("section").hidden = false;
      },
    );
    for (const key of sequence) {
      const selector = `#demoBoard [data-code="${key}"]`;
      await player.click(
        selector,
        "Select " + key + " on the practice keyboard.",
        (el) => el.setAttribute("aria-pressed", "true"),
      );
    }
    await player.show(name + ".", sequence, 850);
  } finally {
    box.remove();
  }
  wm.invoke(command);
  await player.wait(500);
}
