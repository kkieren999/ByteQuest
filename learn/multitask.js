// A checkpoint describes a goal, not a click sequence. Each alternate has
// its own starting PC so an individual task can be assessed out of order.
const multiCourses = {
  essentials: [
    "tab",
    "maximise",
    "restore",
    "new",
    "closeTab",
    "notes",
    "pair",
    "transfer",
    "saveNotes",
  ],
  proficiency: [
    "lost",
    "switch",
    "cycle",
    "recover",
    "pin",
    "group",
    "compare",
    "plain",
  ],
  mastery: [
    "desktop",
    "return",
    "display",
    "three",
    "four",
    "groups",
    "history",
    "keyboard",
    "workspace",
  ],
};
function multiCourse(course) {
  return multiCourses[course].map((id) => multiStep(id));
}
// Original zero-based positions also let older saves skip the optional drills.
const windowExtras = { resize: 7, moveTab: 9, detach: 11, research: 12, divider: 15 };
function windowPracticeMenu(el) {
  if (!unlocked(1)) return;
  el.insertAdjacentHTML("beforeend", `<details id="windowPractice">
    <summary>Optional windows and tabs</summary>
    <p role="status">Choose a task to practise. Each opens a fresh desktop and leaves your mission progress and XP unchanged.</p>
    ${Object.keys(windowExtras).map(id =>
      `<button class="choice" data-window-practice="${id}" onclick="this.closest('dialog').close(); startWindowPractice('${id}')">${icon("LayoutGrid", 17)} ${multiStep(id).title}</button>`
    ).join("")}
  </details>`);
}
function startWindowPractice(id, variant = 0) {
  if (!unlocked(1) || !Object.hasOwn(windowExtras, id)) return;
  // This short-lived desktop is never registered in the progress book.
  const run = { ...freshPC(1), i: 1, mode: "practice" };
  startPC({ i: 1, mode: run.mode, steps: [multiStep(id, variant)], run });
}
function leaveWindowPractice(done = false) {
  const step = current();
  if (demo || activity?.mode !== "practice") return;
  if (activity.specialist) return projectStudio.endSpecialist(done);
  activity.finished = true;
  academy.home();
  openBridgeLibrary();
  const list = $(".bqBridge[open] #windowPractice");
  list.open = true;
  const button = list.querySelector(`[data-window-practice="${step.multi}"]`);
  if (done) {
    list.querySelector("[role=status]").textContent =
      "Well done! You completed “" + step.title + "”. Try another task or close practice.";
    chime("open");
  }
  (done && button.nextElementSibling || button).focus();
}
const scenarios = [
  ["reef", "ocean", "forest", "river", "Library"],
  ["forest", "river", "space", "moon", "Atlas"],
  ["space", "moon", "reef", "ocean", "Classwork"],
];
function multiStep(id, v = 0) {
  const [a, b, c, d, extra] = scenarios[v],
    other = extra.toLowerCase() === "classwork" ? "plan" : extra.toLowerCase();
  const [target, , fact, , , subject] = web.pages[a],
    second = web.title(b),
    third = web.title(c);
  const alternateTopic = web.pages[c][5];
  const groupTitle = subject === alternateTopic ? "Astronomy" : subject;
  const secondGroup =
    subject === alternateTopic ? "Marine Science" : alternateTopic;
  const side = v === 1 ? "right" : "left",
    opposite = side === "left" ? "right" : "left";
  const noteName = target + " notes.docx";
  const keys = v === 1 ? "Previous tab" : "Next tab";
  const sourceTab = (key) => `#browser [data-page="${key}"] .webSelect`;
  const taskBar = (app) => `#tasks [title="${pcApps[app]}"]`;
  const tab = (key) => pc.tabs.find((t) => web.page(t) === key);
  const active = (app) => pc.active === app && !$("#" + app).hidden;
  const visible = (app) => !$("#" + app).hidden;
  const atSlot = (app, slot) =>
    visible(app) && $("#" + app).dataset.snap === slot;
  const paired = () => atSlot("browser", side) && atSlot("office", opposite);
  const hasFact = () => pc.word?.id === 80 && pc.word.text.trim() === fact;
  const kept = (...pages) => pages.every((key) => !!tab(key));
  const transferred = () => !!pc.layout.pasted && hasFact();
  const saved = () => pc.layout.saved && file(80)?.content?.trim() === fact;
  const named = (key, group) =>
    tab(key)?.group?.toLowerCase() === group.toLowerCase();
  const pick = (options) => options[v];
  const focusTab = sourceTab(a);
  const titleControl = v === 1 ? "office" : "browser";
  const app = titleControl === "office" ? "Word" : "Edge";
  const full = () => $("#" + titleControl).classList.contains("max");
  const pairTip = `Hover over Edge’s maximise button. Pick the ${side} half, then choose Word in Snap Assist. Or drag each title bar to its edge.`;
  const groupTip = `Right-click ${target} and choose Add tab to new group. Name it ${groupTitle}. Right-click ${second} and add it to that group.`;
  const picker = '#browser .control[title="Maximise"]';
  const actions = {
    tab: [
      "What’s a tab?",
      `Edge is an <b>app</b>. Its window holds several pages. Each page has a <b>tab</b> at the top. Switch to <b>${target}</b>. Keep all three pages open.`,
      `Click the ${target} tab at the top of Edge.`,
      focusTab,
      () =>
        web.currentPage("browser") === a &&
        active("browser") &&
        kept(a, b, other),
    ],
    maximise: [
      "Fill the desktop",
      `Maximise the ${app} window so it fills your practice desktop.`,
      "Click the square at the top right, or double-click an empty part of the title bar.",
      `#${titleControl} [title="Maximise"]`,
      () => visible(titleControl) && full(),
    ],
    restore: [
      "Restore down",
      `Return ${app} to a smaller window. Keep the app open.`,
      "Choose the overlapping squares beside Close. The window will return to its previous size.",
      `#${titleControl} [title="Restore down"]`,
      () =>
        visible(titleControl) && !full() && !$("#" + titleControl).dataset.snap,
    ],
    resize: [
      "Make your own window size",
      `Make the ${app} window a little smaller by dragging an edge or corner.`,
      "Point at the bottom right corner until you see a two-headed arrow. Hold the left button, drag inwards, then let go.",
      `#${titleControl} [data-edge="se"]`,
      () =>
        pc.layout.resized === titleControl &&
        ($("#" + titleControl).offsetWidth < pc.layout.startW - 2 ||
          $("#" + titleControl).offsetHeight < pc.layout.startH - 2),
    ],
    new: [
      "Make room for another page",
      `Open a <b>new tab</b> in Edge. Open <b>${third}</b> there. Keep your original tabs.`,
      `Click + beside the tabs, then choose ${third} on the new page.`,
      "#browser .webPlus",
      () => kept(a, b, other, c) && pc.layout.added && active("browser"),
    ],
    moveTab: [
      "Rearrange your tabs",
      `Move the <b>${target}</b> tab to the ${v === 1 ? "end" : "start"} of the row. Keep your other tabs open.`,
      "Point at the tab name. Hold the left button down, slide along the row past the other tabs, then release.",
      focusTab,
      () => kept(b, other, c) && web.page(pc.tabs.at(v === 1 ? -1 : 0)) === a,
    ],
    closeTab: [
      "Close just one tab",
      `Close <b>${extra}</b>. Leave ${target} and ${second} open.`,
      "Choose the small × on that tab. The larger × closes the whole window.",
      `#browser [data-page="${other}"] .webClose`,
      () => !tab(other) && !!tab(a) && !!tab(b),
    ],
    detach: [
      "Turn a tab into a window",
      `Give <b>${target}</b> its own Edge window. Keep ${second} in the first one.`,
      "Drag the tab name down into the page. You can also right-click it and choose Move to new window.",
      focusTab,
      () =>
        !!tab(b) && web.currentPage("edgeOther") === a && visible("edgeOther"),
    ],
    research: [
      "Bring your research together",
      `You now have two Edge windows. Move <b>${target}</b> back into the window with <b>${second}</b>.`,
      `Right-click the ${target} tab in its own window and choose Move to other window. You can also drag it back to the first tab row.`,
      `#edgeOther [data-page="${a}"] .webSelect`,
      () =>
        active("browser") &&
        kept(a, b) &&
        !pc.side.tabs.some((t) => web.page(t) === a),
    ],
    notes: [
      "Open your notes",
      `Bring up <b>Word</b> from the taskbar. Your teacher has prepared ${noteName}. Keep Edge open.`,
      "Click the blue W on the taskbar. You can switch back to Edge later.",
      taskBar("office"),
      () => active("office") && pc.word?.id === 80 && !!tab(a),
    ],
    pair: [
      "Work side by side",
      `Snap <b>Edge on the ${side}</b> and <b>Word on the ${opposite}</b>. Word is open. Fill the desktop with both windows, without overlap.`,
      pairTip,
      () =>
        $(".wmAssist [data-window=office]")
          ? ".wmAssist [data-window=office]"
          : active("browser")
            ? picker
            : taskBar("browser"),
      paired,
    ],
    divider: [
      "Give your notes more room",
      "Make <b>Word wider than Edge</b>. Keep both windows side by side.",
      `Drag the line between the windows towards the ${side} until Word has more room.`,
      "#wmDivider",
      () => paired() && $("#office").offsetWidth > $("#browser").offsetWidth,
    ],
    transfer: [
      "Collect a fact",
      `Copy the <b>key fact</b> from ${target} into your empty Word document.`,
      "Choose Copy fact or select the sentence and press Ctrl + C. Click the Word page, then press Ctrl + V.",
      () => (pc.text === fact ? "#observation" : "#browser .webCopy"),
      transferred,
    ],
    saveNotes: [
      "Keep your research",
      `Save the fact in <b>${noteName}</b>, then close Word and Edge.`,
      "Choose Save at the top left of Word or press Ctrl + S.",
      "#saveDoc",
      () => saved() && !pc.word && !pc.tabs.length && !pc.side.tabs.length,
    ],
    lost: [
      "Find a hidden window",
      `Your ${app} window is minimised. It’s hidden, but still running. Bring it back with one click on the taskbar.`,
      "A small line under an app on the taskbar means it’s running. Select its icon.",
      taskBar(titleControl),
      () => active(titleControl) && !!tab(a) && pc.word?.id === 80,
    ],
    switch: [
      "Switch apps",
      `Switch from ${app} to ${app === "Word" ? "Edge" : "Word"} without hiding or closing either window. Try Alt + Tab with On-screen keys.`,
      "Choose On-screen keys to try Alt + Tab, or click the other app on the taskbar.",
      taskBar(app === "Word" ? "browser" : "office"),
      () =>
        active(app === "Word" ? "browser" : "office") &&
        visible(titleControl) &&
        !!tab(a) &&
        pc.word?.id === 80,
    ],
    cycle: [
      "Switch tabs in one window",
      `In Edge, switch to <b>${target}</b> without closing any tabs. Try the on-screen ${keys === "Next tab" ? "Ctrl + Tab" : "Ctrl + Shift + Tab"}.`,
      "Use On-screen keys to move through tabs, or click the tab title.",
      focusTab,
      () =>
        active("browser") &&
        kept(a, b, other) &&
        web.currentPage("browser") === a,
    ],
    recover: [
      "Recover a closed tab",
      `You closed <b>${target}</b> by mistake. Reopen the closed tab.`,
      "Right-click an open tab and choose Reopen closed tab, or use the on-screen Ctrl + Shift + T.",
      "#browser .edgeTab .webSelect",
      () => pc.layout.reopened === a && !!tab(a),
    ],
    pin: [
      "Keep a useful page handy",
      `Pin <b>${extra}</b> for easy access. Visit ${target}, then return to the pinned page.`,
      `Right-click ${extra} and choose Pin tab. Then open ${target} and come back using the small pinned icon.`,
      sourceTab(other),
      () =>
        !!tab(other)?.pin &&
        pc.layout.visited &&
        web.currentPage("browser") === other,
    ],
    group: [
      "Group related tabs",
      `Put <b>${target}</b> and <b>${second}</b> in one tab group called <b>${groupTitle}</b>. Leave ${extra} out of the group.`,
      groupTip,
      () => (named(a, groupTitle) ? sourceTab(b) : focusTab),
      () =>
        named(a, groupTitle) &&
        named(b, groupTitle) &&
        !!tab(other) &&
        !tab(other).group,
    ],
    compare: [
      "Compare two pages",
      `Show <b>${target}</b> and <b>${second}</b> side by side <b>inside one Edge window</b>. Read the facts to answer a question.`,
      `Open ${target}, click the Split screen icon next to the address bar, then choose ${second}.`,
      "#browser .webSplit",
      () =>
        [web.currentPage("browser"), web.page(pc.tabs[pc.split])]
          .sort()
          .join() === [a, b].sort().join() && pc.layout.answered,
    ],
    plain: [
      "Keep the document style",
      `Copy the <b>${target}</b> fact into Word as plain text. Keep the document’s formatting.`,
      "Choose Copy fact. In Word press Ctrl + Shift + V or right-click the page and choose Paste as plain text.",
      () => (pc.text === fact ? "#observation" : "#browser .webCopy"),
      () =>
        transferred() && !/<(b|strong|span|font|i|em)\b/i.test(pc.word.rich),
    ],
    desktop: [
      "Another desktop",
      `Create a <b>virtual desktop</b> for ${subject}. It’s another workspace on the same PC, with the same files.`,
      "Choose Task view beside Search on the taskbar. Click New desktop.",
      '#tasks [title="Task view"]',
      () => pc.layout.created && pc.layout.desk === v + 1,
    ],
    return: [
      "Return to your work",
      `Switch to <b>Desktop ${v + 1}</b> to find your ${target} article.`,
      "Open Task view and click the numbered desktop at the bottom.",
      '#tasks [title="Task view"]',
      () => pc.layout.desk === v && visible("browser"),
    ],
    display: [
      "Two displays",
      `Move ${app} to <b>display ${v === 1 ? 1 : 2}</b>. These are two monitors. Both show the same virtual desktop.`,
      `Drag the ${app} title bar across the middle, or use the on-screen Win + Shift + arrow keys.`,
      `#${titleControl} .sysTop .space`,
      () =>
        visible(titleControl) &&
        pc.layout.monitors?.[titleControl] === (v === 1 ? 1 : 2),
    ],
    three: [
      "Arrange three windows",
      `Put ${app} on the left half. Put ${v === 1 ? "Edge" : "Word"} and File Explorer in the two right corners.`,
      "Hover over maximise, pick the large left box in the three-window layout, then choose both suggested apps.",
      `#${titleControl} [title=Maximise]`,
      () =>
        atSlot(titleControl, "left") &&
        ["tr", "br"].every((s) =>
          ["win", "browser", "office"].some((k) => atSlot(k, s)),
        ),
    ],
    four: [
      "Use four corners",
      `Snap ${app} to the <b>${v === 1 ? "bottom left" : v === 2 ? "top right" : "top left"}</b> corner. Fill the other corners with ${v === 1 ? "Edge" : "Word"}, File Explorer and Notepad. Read the checklist.`,
      "Choose a corner in the four-part Snap Layout, then pick a different window for each remaining space.",
      `#${titleControl} [title=Maximise]`,
      () =>
        pc.layout.answered &&
        atSlot(titleControl, pick(["tl", "bl", "tr"])) &&
        ["tl", "tr", "bl", "br"].every((s) =>
          ["win", "browser", "office", "notepad"].some((k) => atSlot(k, s)),
        ),
    ],
    groups: [
      "Separate two topics",
      `Keep the ${groupTitle} group. Create <b>${secondGroup}</b> for the <b>${third}</b> and <b>${web.title(d)}</b> tabs.`,
      "Right-click a tab to create another group. Add the matching tab to it.",
      sourceTab(c),
      () =>
        named(a, groupTitle) &&
        named(b, groupTitle) &&
        named(c, secondGroup) &&
        named(d, secondGroup),
    ],
    history: [
      "Use clipboard history",
      `Your last copy replaced a fact. Find the entry about <b>${target}</b> in clipboard history and paste it into Word.`,
      "Click the document. Use the on-screen Win + V, then choose the fact that matches the article.",
      "#observation",
      () => pc.layout.restored === fact && hasFact(),
    ],
    keyboard: [
      "Shortcut challenge",
      `Use <b>On-screen keys</b> to switch from Word to Edge. Then use them again to move to the ${v === 1 ? "previous" : "next"} tab, <b>${target}</b>.`,
      `Use Alt + Tab for apps, then ${v === 1 ? "Ctrl + Shift + Tab" : "Ctrl + Tab"} for tabs.`,
      "#multiKeys",
      () =>
        pc.layout.viaKeys.includes("Switch app") &&
        pc.layout.viaKeys.includes(keys) &&
        active("browser") &&
        web.currentPage("browser") === a,
    ],
    workspace: [
      "Set up for an assignment",
      `Choose a layout so you can read <b>${target}</b> in Edge and write in Word at once. Copy the key fact into Word, then save it.`,
      "Snap the windows side by side. Copy the fact, paste it on the Word page, then use Save.",
      () =>
        !visible("browser")
          ? taskBar("browser")
          : !visible("office")
            ? taskBar("office")
            : !pc.layout.copied
              ? "#browser .webCopy"
              : !hasFact()
                ? "#observation"
                : "#saveDoc",
      () => usableWorkspace() && transferred() && saved(),
    ],
  };
  const [title, objective, tip, focus, ok] = actions[id];
  const scene = {
    id,
    v,
    a,
    b,
    c,
    d,
    other,
    extra,
    third,
    target,
    second,
    side,
    opposite,
    keys,
    titleControl,
    groupTitle,
    secondGroup,
    noteName,
    fact,
  };
  const shortcuts = {
    new: "New tab",
    closeTab: "Close tab",
    pair: side === "left" ? "Snap left" : "Snap right",
    switch: "Switch app",
    cycle: keys,
    recover: "Reopen closed tab",
    desktop: "New desktop",
    return: "Previous desktop",
    history: "Clipboard history",
    display: v === 1 ? "Move to left display" : "Move to right display",
    three: "Snap layouts",
    four: "Snap layouts",
    plain: "Paste as plain text",
  };
  return {
    kind: "skill",
    multi: id,
    source: a,
    title,
    objective,
    body: objective,
    tip,
    focus,
    where: () => r.loc,
    get keyGoal() {
      return id === "pair" && pc.active === "office"
        ? opposite === "left"
          ? "Snap left"
          : "Snap right"
        : id === "keyboard"
          ? pc.layout.viaKeys.includes("Switch app")
            ? keys
            : "Switch app"
          : shortcuts[id];
    },
    ok: () => !pc.layout.building && pc.layout.scene === id && ok(),
    setup: () => prepareMulti(scene),
    scene,
    async show(player) {
      prepareMulti(scene, true);
      await showMulti(scene, player);
    },
  };
}

// Leave a changed layout visible long enough to learn from it before
// a different exercise replaces the desktop. Recheck if the student edits it.
function showWorkspaceResult(step) {
  const captions = {
    new: "Your new page is open in the same window.",
    lost: "There it is. Click once to bring a hidden window back.",
    notes: "Your notes are open. Edge is still running behind Word.",
    cycle: "You switched tabs. Next, practise recovering a closed page.",
    detach: "You now have two separate Edge windows.",
    display: "The app is on the other display.",
    desktop: "A new desktop gives you a clean workspace.",
    return: "Your windows are still here.",
    pin: "A pinned page uses a small icon at the start.",
    group: "Your related tabs share a group.",
    groups: "Each topic has its own group.",
    compare: "Two pages, one Edge window.",
    three: "Three windows share the screen.",
    four: "Each window has its own corner.",
    recover: "Your closed tab is back.",
    history: "You pasted an earlier copy.",
    keyboard: "You switched both apps and tabs.",
  };
  const label = captions[step.multi];
  if (!label) return false;
  if (step.showing) return true;
  step.showing = true;
  clearMultiMessage();
  $("#feedback").textContent = "✓ " + label;
  setTimeout(() => {
    step.showing = false;
    if (!activity || current() !== step || demo) return;
    if (step.ok()) advance();
    else if ($("#feedback").textContent.startsWith("✓"))
      $("#feedback").textContent = "";
  }, 1100);
  return true;
}
function multiFeedback(step, action) {
  const { id, a, b, c, d, other, side, groupTitle, secondGroup } = step.scene;
  const has = (key) => pc.tabs.some((tab) => web.page(tab) === key);
  if (["closed", "selected"].includes(action) && missingPage(step)) return;
  if (
    action === "selected" &&
    id === "cycle" &&
    web.currentPage("browser") === a
  )
    return;
  if (id === "pin" && pc.tabs.some((t) => web.page(t) === other && t.pin))
    return;
  if (
    id === "pin" &&
    action === "reorder" &&
    pc.tabs.some((t) => t.pin && web.page(t) !== other)
  )
    return multiMessage(
      "That’s a different page. Right-click the small icon to unpin it. Pin " +
        web.title(other) +
        " instead.",
      ".webPinned",
    );
  if (id === "research" && action === "detach")
    return multiMessage(
      "Put " +
        web.title(a) +
        " back with " +
        web.title(b) +
        " in the original window.",
    );
  if (
    id === "pair" &&
    action === "snap" &&
    ["tl", "tr", "bl", "br"].includes($("#" + pc.active)?.dataset.snap)
  )
    return multiMessage(
      "That fills a corner. Choose a layout for two windows so both fill the desktop.",
    );
  if (id === "display" && action === "snap")
    return multiMessage(
      "That snaps inside one monitor. Move the window across the middle or choose Win + Shift + an arrow on the practice keyboard.",
    );
  if (id === "divider" && action === "divider")
    return multiMessage(
      "Slide the divider towards Edge until Word is wider.",
      "#wmDivider",
    );
  if (id === "resize" && action === "resize")
    return multiMessage(
      "Try dragging towards the middle to make the window smaller.",
      "#" + step.scene.titleControl + " [data-edge=se]",
    );
  if (action === "grouped" && ["group", "groups"].includes(id)) {
    const label = id === "group" ? groupTitle : secondGroup;
    const pair = id === "group" ? [a, b] : [c, d];
    const typo = pc.tabs.find(
      (t) =>
        pair.includes(web.page(t)) &&
        t.group &&
        t.group.toLowerCase() !== label.toLowerCase(),
    );
    if (typo)
      return multiMessage(
        "Right-click the group label to rename it " + label + ".",
        ".webGroup",
      );
  }
  const messages = {
    selected: ["tab", "cycle"].includes(id)
      ? "That’s another page. Look for the " + web.title(a) + " tab."
      : "",
    closed:
      id === "closeTab"
        ? "You still need that page. Reopen the closed tab, then close " +
          web.title(other) +
          "."
        : "That tab is closed. Reopen it from the tab menu or reset just this task.",
    reorder:
      id === "moveTab"
        ? "Keep holding the tab until it reaches the end named in the task."
        : id === "detach"
          ? "That moved the tab along the row. Drag it down into the page to make a window."
          : id === "pin"
            ? "Check which tab is now pinned. You can right-click to unpin it."
            : "",
    detach:
      id === "moveTab"
        ? "You made a new window. Drag back to the tab row or reset this task."
        : id === "detach"
          ? "Check which tab is in the new window. Reset this task to try again."
          : "",
    snap:
      id === "pair" &&
      ($("#browser").dataset.snap === step.scene.opposite ||
        $("#office").dataset.snap === side)
        ? "Swap the sides. Edge belongs on the " + side + "."
        : "",
    split:
      id === "compare"
        ? "Choose the two pages named in the task. Click Split screen again to start over."
        : "",
  };
  if (action === "grouped" && ["group", "groups"].includes(id)) {
    const label = id === "group" ? groupTitle : secondGroup;
    const wanted = id === "group" ? [a, b] : [c, d];
    const done = wanted.filter((key) =>
      pc.tabs.some(
        (t) =>
          web.page(t) === key && t.group?.toLowerCase() === label.toLowerCase(),
      ),
    );
    if (done.length === 1 && wanted.every(has)) {
      $("#feedback").textContent =
        "Now add " +
        web.title(wanted.find((key) => !done.includes(key))) +
        " to the same group.";
      return;
    }
    messages.grouped =
      "Check the group name and the two tabs. You can remove a tab from the group and try again.";
  }
  if (messages[action]) multiMessage(messages[action]);
}
function multiControls(s) {
  const keys = s.keyGoal;
  clearMultiMessage();
  $("#lesson").insertAdjacentHTML(
    "beforeend",
    `<div id="missionCheck"></div><div class="multiTools">
 ${s.multi === "tab" ? '<button id="landmarks">Explore the desktop</button>' : ""}
 ${keys ? `<button id="multiKeys">${icon("Keyboard", 16)} On-screen keys</button>` : ""}
 <button id="multiRetry">${icon("RotateCcw", 15)} Reset this task only</button></div><div id="landmarkList" hidden></div>
 ${keys ? '<small class="multiWarning">Use on-screen keys for shortcuts that could switch real apps or tabs.</small>' : ""}`,
  );
  if ($("#landmarks")) $("#landmarks").onclick = landmarks;
  $("#multiRetry").onclick = () => {
    clearMultiMessage();
    clearCue();
    dismissPC(false);
    // Replay the starting arrangement for this task, including the learner's earlier tabs.
    const start = r.review?.start?.work?.resume;
    r.work.resume =
      start?.id === s.multi && start.v === s.scene.v
        ? structuredClone(start)
        : null;
    s.setup();
    render();
    updateMission(s);
    $("#feedback").textContent = "Task reset. Your other work is safe.";
  };
  if (keys)
    $("#multiKeys").onclick = () => {
      if (s.multi === "cycle" && pc.active !== "browser")
        return multiMessage(
          "Choose Edge on the taskbar first, then switch tabs.",
          '#tasks [title="Microsoft Edge"]',
        );
      const index = practiceOptions().findIndex(
        ([action]) => action === s.keyGoal,
      );
      if (index < 0)
        return multiMessage(
          s.multi === "plain"
            ? "Click inside Word first."
            : "Bring the task window to the front first.",
        );
      practiceKeys(index);
    };
}
function prepareMulti(info, watch = false) {
  const {
    id,
    v,
    a,
    b,
    c,
    d,
    other,
    side,
    opposite,
    titleControl,
    groupTitle,
    noteName,
    fact,
  } = info;
  const resume =
    !watch && r.work.resume?.id === id && r.work.resume.v === v
      ? r.work.resume
      : null;
  const match = (...ids) => ids.includes(id);
  const chain = Object.values(multiCourses).find((list) => list.includes(id));
  const carry =
    !watch &&
    !resume &&
    !r.review?.total &&
    chain?.indexOf(id) > 0 &&
    chain[chain.indexOf(id) - 1] === pc.layout.scene;
  wm.dismiss();
  if (!carry) {
    resetPC();
    resetWindows();
    win.hidden = true;
    win.dataset.closed = "yes";
    pc.stack = [];
    pc.active = null;
  }
  const l = pc.layout;
  l.building = true;
  l.scene = id;
  l.saved = false;
  for (const key of [
    "answered",
    "visited",
    "added",
    "pasted",
    "restored",
    "reopened",
    "created",
    "resized",
  ])
    delete l[key];
  if (id === "keyboard") l.viaKeys = [];
  if (match("notes", "research")) {
    if (!file(80)) r.files.push({ id: 80, p: "docs", content: "" });
    file(80).name = noteName;
  }
  const onEdge = (pages, index = 0) => {
    pc.tabs = pages.map(web.make);
    pc.index = index;
    renderEdge();
    showApp("browser");
  };
  const notes = () => {
    let f = file(80);
    if (!f) {
      f = { id: 80, name: noteName, p: "docs" };
      r.files.push(f);
    }
    Object.assign(f, { name: noteName, content: "", rich: "" });
    openWord(80, true);
  };
  const pair = () => {
    onEdge([a]);
    notes();
    l.ratio =
      id === "transfer" || id === "saveNotes"
        ? side === "left"
          ? 0.42
          : 0.58
        : 0.5;
    wm.place("browser", side);
    wm.place("office", opposite);
  };
  const checklist = () => {
    const lines = [
      ["Research", "First draft", "Review"],
      ["Outline", "Edit", "Submit"],
      ["Plan", "Write", "Proofread"],
    ][v];
    let f = file(81);
    if (!f) {
      f = { id: 81, name: "Checklist.txt", p: "docs" };
      r.files.push(f);
    }
    f.content = lines.join("\n");
    openNote(81);
  };
  const showExplorer = () => {
    win.dataset.closed = "no";
    win.hidden = false;
    raiseApp("win");
  };
  const ensureEdge = (pages, index = 0) => {
    if (!pc.tabs.length) return onEdge(pages, index);
    for (const key of pages)
      if (!pc.tabs.some((t) => web.page(t) === key))
        pc.tabs.push(web.make(key));
    pc.index = pc.tabs.findIndex((t) => web.page(t) === pages[index]);
    delete pc.split;
    renderEdge();
    showApp("browser");
  };
  const trio = v === 1 ? [a, b, other] : [b, a, other];
  const startIndex = v === 1 ? 1 : 0;
  if (!carry) {
    if (match("tab", "new", "cycle", "lost", "switch", "keyboard"))
      onEdge(trio, startIndex);
    if (match("maximise", "restore", "resize")) {
      if (titleControl === "office") notes();
      else onEdge([a, b, other]);
      if (id === "restore") wm.place(titleControl, "max");
    }
    if (id === "moveTab")
      onEdge(v === 1 ? [a, other, b, c] : [other, b, a, c], 3);
    if (id === "closeTab") onEdge([a, other, b, c], 1);
    if (id === "detach") onEdge([a, b, c]);
    if (id === "research") {
      onEdge([b, c]);
      pc.side.tabs = [web.make(a)];
      web.render("edgeOther");
      showApp("edgeOther");
    }
    if (id === "notes") onEdge([a, b]);
    if (match("lost", "switch")) {
      notes();
      raiseApp(titleControl);
      if (id === "lost") minimiseApp(titleControl);
    }
    if (id === "pair") {
      onEdge([a]);
      notes();
      raiseApp("browser");
    }
    if (match("divider", "transfer", "saveNotes", "plain", "history")) pair();
    if (id === "recover") {
      onEdge([b, other]);
      pc.closedTabs.push({ tab: web.make(a), index: 1 });
    }
    if (match("pin", "group", "compare")) onEdge([other, b, a], 2);
    if (match("desktop", "return")) {
      onEdge([a, b]);
      l.desks = Array.from({ length: v + 1 }, () => ({}));
      l.desk = v;
      if (id === "return") {
        l.desks[v].browser = true;
        l.desks.push({});
        l.desk++;
        minimiseApp("browser");
      }
    }
    if (match("display", "three", "four", "workspace")) {
      if (match("three", "four")) showExplorer();
      onEdge([a]);
      notes();
      raiseApp(titleControl);
    }
    if (id === "groups") {
      onEdge([a, b, c, d], 2);
      pc.tabs.slice(0, 2).forEach((t) => (t.group = groupTitle));
      renderEdge();
    }
    if (id === "keyboard") notes();
    if (id === "saveNotes") {
      $("#observation").textContent = fact;
      wordChanged();
    }
  } else {
    // Preserve the actual tab objects, document and window geometry while the
    // activity continues. Only stage a change the next challenge describes.
    // Closing the library can leave the new article active. Return to the
    // required source without relying on the optional detach/rejoin drills.
    if (id === "notes" || id === "transfer") ensureEdge([a]);
    if (id === "recover") {
      const index = pc.tabs.findIndex((t) => web.page(t) === a);
      web.select("browser", index, true);
    }
    if (id === "plain") {
      // The two sources stay in the group. Exit split view before adding Word.
      delete pc.split;
      pc.index = pc.tabs.findIndex((t) => web.page(t) === a);
      if (pc.word?.id !== 80) notes();
      l.ratio = 0.5;
      wm.place("browser", side);
      wm.place("office", opposite);
      renderEdge();
    }
    if (id === "three") {
      delete l.dual;
      delete l.monitors;
      delete desk.dataset.dual;
      $("#wmScreens")?.remove();
      wm.unplace($("#browser"));
      wm.unplace($("#office"));
      showExplorer();
      showApp("office");
      showApp("browser");
    }
    if (id === "groups") {
      ensureEdge([a, b, c, d], 2);
      pc.tabs.forEach((t) => {
        if ([a, b].includes(web.page(t))) t.group = groupTitle;
      });
      renderEdge();
    }
    if (id === "history") {
      ensureEdge([a, b]);
      l.ratio = 0.5;
      if (pc.word?.id !== 80) notes();
      wm.place("browser", side);
      wm.place("office", opposite);
    }
    if (id === "keyboard") {
      // A standalone clipboard exercise may only have one source open.
      ensureEdge([a, b]);
      const pos = pc.tabs.findIndex((t) => web.page(t) === a);
      pc.index = (pos + pc.tabs.length + (v === 1 ? 1 : -1)) % pc.tabs.length;
      renderEdge();
      showApp("browser");
      showApp("office");
    }
    if (id === "workspace") {
      wm.unplace($("#office"));
      wm.unplace($("#browser"));
      // Keep the earlier research saved in its own file for this new assignment.
      if (pc.word?.text) {
        const past = {
          ...file(80),
          id: r.next++,
          name: "Clipboard research.docx",
          content: pc.word.text,
          rich: pc.word.rich,
        };
        r.files.push(past);
      }
      notes();
      ensureEdge([a, b]);
      delete l.copied;
    }
  }
  if (id === "resize") {
    const el = $("#" + titleControl);
    l.startW = el.offsetWidth;
    l.startH = el.offsetHeight;
  }
  if (id === "display") {
    if (!pc.word) notes();
    l.dual = true;
    l.monitors = { [titleControl]: v === 1 ? 2 : 1 };
    wm.place(titleControl, v === 1 ? "right" : "left");
    minimiseApp(titleControl === "browser" ? "office" : "browser");
  }
  if (id === "four") {
    checklist();
    raiseApp(titleControl);
  }
  if (id === "history") {
    l.clips = [web.pages[b][2], fact, web.pages[c][2]];
    if (v === 1) l.clips.reverse();
    if (v === 2) l.clips.push(l.clips.splice(1, 1)[0]);
    pc.text = l.clips[0];
    pc.ribbonCopy = true;
  }
  if (
    id === "moveTab" ||
    (!carry && match("cycle", "group", "compare")) ||
    id === "groups"
  )
    wm.place("browser", "max");
  if (resume) restoreWorkspace(resume);
  l.building = false;
  updateTasks();
}

async function showMulti(info, { click, aim, drag, show, wait }) {
  const {
    id,
    v,
    a,
    b,
    c,
    d,
    other,
    side,
    opposite,
    keys,
    titleControl,
    groupTitle,
    secondGroup,
    fact,
  } = info;
  const tap = (sel, label) => click(sel, label, (el) => el.click());
  const tab = (k) => `#browser [data-page="${k}"] .webSelect`;
  const task = (k) => `#tasks [title="${pcApps[k]}"]`;
  async function shortcut(name) {
    return demonstrateKeys(
      wm.commands().find(([s]) => s === name),
      { click, show, wait },
    );
  }
  async function answer() {
    const [q, choices, i] = missionQuestion(info);
    await show(q, [], 1250);
    await show("Choose “" + choices[i] + "” in the task panel.", [], 1250);
    answerMission(current(), i);
  }
  async function context(k, label) {
    await click(
      tab(k),
      "Right-click the " + web.title(k) + " tab.",
      (el) => {
        const box = el.getBoundingClientRect();
        el.dispatchEvent(
          new MouseEvent("contextmenu", {
            bubbles: true,
            cancelable: true,
            clientX: box.left,
            clientY: box.bottom,
          }),
        );
      },
      "",
      "Right-click",
    );
    await tap(`#menu [title="${label}"]`, "Choose " + label + ".");
  }
  const position = async (app, slot, layout, others) => {
    const hover = await aim(
      `#${app} [title=Maximise]`,
      "Rest the pointer on the maximise button.",
    );
    wm.layoutsFor(app);
    await wait(660);
    hover.classList.remove("beacon");
    await tap(
      `[data-layout="${layout}"][data-slot="${slot}"]`,
      "Choose the highlighted part of the layout.",
    );
    for (const target of others)
      await tap(
        `#wmPopup [data-window="${target}"]`,
        "Fill the space with " + wm.appTitle(target) + ".",
      );
  };
  const transfer = async () => {
    await tap("#browser .webCopy", "Copy only the key fact.");
    await click("#observation", "Click the page in Word.", () => {});
    await show(
      id === "plain"
        ? "Paste without the original formatting."
        : "Paste the copied sentence.",
      id === "plain" ? ["Ctrl", "Shift", "V"] : ["Ctrl", "V"],
      1250,
    );
    web.paste();
  };
  switch (id) {
    case "tab":
      return tap(tab(a), "Select the tab by its title.");
    case "maximise":
      return tap(
        `#${titleControl} [title=Maximise]`,
        "The square fills the desktop.",
      );
    case "restore":
      return tap(
        `#${titleControl} [title="Restore down"]`,
        "The overlapping squares restore the window.",
      );
    case "resize":
      return drag(
        `#${titleControl} [data-edge=se]`,
        (el) => {
          const r = el.getBoundingClientRect();
          return [r.x - 86, r.y - 52];
        },
        "Drag the corner inwards to shrink the window.",
      );
    case "new":
      await tap("#browser .webPlus", "Add a tab in this window.");
      return tap(
        `#browser [data-link="${c}"]`,
        "Choose " + web.title(c) + " in the new tab.",
      );
    case "moveTab":
      return drag(
        tab(a),
        () => {
          const r = $("#browser .edgeStrip").getBoundingClientRect();
          return [v === 1 ? r.right - 4 : r.left + 3, r.y + 14];
        },
        "Drag the tab along the row and let go.",
      );
    case "closeTab":
      return tap(
        `#browser [data-page="${other}"] .webClose`,
        "Close the tab with its own ×.",
      );
    case "detach":
      return drag(
        tab(a),
        (el, d) => [d.left + d.width * 0.6, d.top + 185],
        "Drag down, away from the tab row. Release to make a new window.",
      );
    case "research":
      await click(
        `#edgeOther [data-page="${a}"] .webSelect`,
        "Right-click the tab in its separate window.",
        (el) => {
          const r = el.getBoundingClientRect();
          el.dispatchEvent(
            new MouseEvent("contextmenu", {
              bubbles: true,
              cancelable: true,
              clientX: r.x,
              clientY: r.bottom,
            }),
          );
        },
        "",
        "Right-click",
      );
      return tap(
        '#menu [title="Move to other window"]',
        "Put both articles in one window again.",
      );
    case "notes":
      return tap(task("office"), "Click the Word icon to open your notes.");
    case "pair":
      return position("browser", side, 0, ["office"]);
    case "divider":
      return drag(
        "#wmDivider",
        (el, d) => [
          d.left + d.width * (side === "left" ? 0.39 : 0.61),
          d.top + d.height * 0.45,
        ],
        "Drag the divider towards Edge.",
      );
    case "plain":
    case "transfer":
      return transfer();
    case "saveNotes":
      await tap("#saveDoc", "Save your work in the open document.");
      await tap(
        "#office .sysControls .exit",
        "Close Word now that your document is safe.",
      );
      return tap("#browser .sysControls .exit", "Close Edge with the large ×.");
    case "lost":
      return tap(task(titleControl), "Click the app with a line underneath.");
    case "switch":
      return shortcut("Switch app");
    case "cycle":
      return shortcut(keys);
    case "recover":
      return shortcut("Reopen closed tab");
    case "pin":
      await context(other, "Pin tab");
      await tap(tab(a), "Visit your research page.");
      return tap(tab(other), "Use the small pinned icon to return.");
    case "group":
    case "groups": {
      const label = id === "group" ? groupTitle : secondGroup;
      await context(id === "group" ? a : c, "Add tab to new group");
      await click(
        "#groupName",
        "Type the group name.",
        (el) => (el.value = label),
      );
      await show("Name the group " + label + ".", [label], 850);
      await tap("#createGroup", "Create the group.");
      return context(id === "group" ? b : d, "Add to " + label);
    }
    case "compare":
      await tap("#browser .webSplit", "Split the current tab.");
      await tap(
        `#menu [title="${web.title(b)}"]`,
        "Choose the page to compare.",
      );
      return answer();
    case "desktop":
    case "return":
      await tap('#tasks [title="Task view"]', "Open Task view.");
      return tap(
        id === "desktop" ? "#wmNewDesk" : `#wmPopup [data-desktop="${v}"]`,
        id === "desktop"
          ? "Add a clean desktop."
          : "Return to the desktop with Edge.",
      );
    case "display":
      return shortcut(
        v === 1 ? "Move to left display" : "Move to right display",
      );
    case "three":
    case "four":
      await position(
        titleControl,
        id === "three" ? "left" : ["tl", "bl", "tr"][v],
        id === "three" ? 2 : 3,
        [
          titleControl === "office" ? "browser" : "office",
          "win",
          ...(id === "four" ? ["notepad"] : []),
        ],
      );
      if (id === "four") await answer();
      return;
    case "history":
      await click("#observation", "Click where the text should go.", () => {});
      await shortcut("Clipboard history");
      return tap(
        `#wmPopup [data-clip="${pc.layout.clips.indexOf(fact)}"]`,
        "Choose the correct earlier copy.",
      );
    case "keyboard":
      await shortcut("Switch app");
      return shortcut(keys);
    case "workspace":
      if (pc.active !== "browser")
        await tap(task("browser"), "Bring Edge forward.");
      await position("browser", side, 0, ["office"]);
      await transfer();
      return tap("#saveDoc", "Save the fact before finishing.");
  }
}
