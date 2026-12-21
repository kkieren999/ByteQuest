const $ = (s) => document.querySelector(s),
  win = $("#win"),
  menu = $("#menu"),
  desk = $("#desktop"),
  dialog = $("dialog");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const icon = (name, size = 18, color = "currentColor") =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="${color}" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const asset = (n) => "assets/" + n + ".png";
const img = (n) => `<img src="${asset(n)}" alt="">`;
document
  .querySelectorAll("[data-icon]")
  .forEach((el) =>
    el.insertAdjacentHTML(
      "afterbegin",
      icon(el.dataset.icon, el.className === "logo" ? 23 : 18),
    ),
  );
const places = {
  home: ["Home", "House", "#ef6656"],
  cloud: ["OneDrive", "Cloud", "#167ae0"],
  desktop: ["Desktop", "Monitor", "#067dcc"],
  down: ["Downloads", "Download", "#009976"],
  docs: ["Documents", "FileText", "#3384db"],
  pics: ["Pictures", "Image", "#167ddf"],
  music: ["Music", "Music", "#dc4756"],
  videos: ["Videos", "Film", "#af50c5"],
  drive: ["Local Disk (C:)", "Laptop", "#2885c5"],
  pc: ["This PC", "Laptop", "#4488aa"],
  bin: ["Recycle Bin", "Trash2", "#489ea9"],
};
const roots = ["desktop", "down", "docs", "pics", "music", "videos"];
const sample = [
  "Volcanoes.docx",
  "Fractions.pdf",
  "Book Review.docx",
  "Solar System.pptx",
  "Times Tables.xlsx",
  "Story Ideas.txt",
  "Rainforest.jpg",
  "Algebra.docx",
  "Poetry.pdf",
];
const subjects = ["Science", "Maths", "English"];
const types = {
  docx: ["Word Document", "winWord"],
  pptx: ["PowerPoint Presentation", "powerpoint"],
  xlsx: ["Excel Worksheet", "excel"],
  pdf: ["PDF Document", "FileText", "#e43939"],
  txt: ["Text Document", "FileText", "#338aca"],
  jpg: ["JPG File", "Image", "#278bd5"],
  png: ["PNG File", "Image", "#278bd5"],
};
const keys = (s) =>
  '<div class="keys">' +
  s
    .split("+")
    .map((k) => "<kbd>" + k + "</kbd>")
    .join(" + ") +
  "</div>";
let activity = null;
let state = { m: 0, runs: [], earned: [] };
let demo = null;
const save = () => {
  if (!demo) practice.save();
};
let r,
  sel = [],
  clip,
  undo = [],
  redo = [],
  back = [],
  forward = [],
  query = "",
  sort = -1,
  reverse = false,
  grid = false;
const file = (id) => r.files.find((f) => f.id === id),
  name = (id) => places[id]?.[0] || file(id)?.name || "",
  parent = (id) => file(id)?.p || "pc";
const folder = (p, n) =>
  r.files.find(
    (f) => f.dir && f.p === p && f.name.toLowerCase() === n.toLowerCase(),
  )?.id;
const moved = (i, p) => !!p && file(i)?.p === p;
const at = (id) => '.files [data-id="' + id + '"]';
const side = (id) => 'nav [data-id="' + id + '"]';
const findFolder = (p, n) => folder(resolve(p), n);
const resolve = (x) => (typeof x === "function" ? x() : x);
const schoolFolder = () => folder("docs", "Year 7");
function make(p, location, n) {
  return {
    title: "Create " + n,
    body:
      "In <b>" + location + "</b>, create a folder called <b>" + n + "</b>.",
    method: "Toolbar",
    tip: "Click New → Folder in File Explorer. Type " + n + " and press Enter.",
    where: p,
    focus: "[title=New]",
    ok: () => !!findFolder(p, n),
    kind: "new",
    wanted: n,
  };
}
function visit(p, location) {
  return {
    title: "Find " + location,
    body:
      "Open <b>" +
      location +
      "</b>. The address bar at the top shows your location. Each part of the path is a folder.",
    method: "Navigation",
    tip: "Click " + location + " in the left sidebar.",
    where: p,
    focus: () => side(resolve(p)),
    ok: () => r.loc === resolve(p),
    kind: "visit",
  };
}
function renameTask(id, n, reason) {
  return {
    title: "Rename a file",
    body:
      "Rename <b>" +
      sample[id] +
      "</b>. Type <b>" +
      n.split(".")[0] +
      "</b> and keep the ." +
      n.split(".")[1] +
      " ending. " +
      reason,
    method: "Right-click",
    tip:
      "Right-click the file and choose Rename. Type " +
      n.split(".")[0] +
      " and press Enter. Keep the extension.",
    where: () => parent(id),
    focus: at(id),
    ok: () => name(id).toLowerCase() === n.toLowerCase(),
    kind: "rename",
    id,
    wanted: n,
  };
}
function move(
  ids,
  dest,
  label,
  method = "Drag and drop",
  tip = "",
  copy = false,
) {
  const missing = () =>
    ids.filter((i) =>
      copy
        ? !r.files.some((f) => f.source === i && f.p === resolve(dest))
        : !moved(i, resolve(dest)),
    );
  return {
    title: copy
      ? "Keep a second copy"
      : ids.length === 1
        ? "Move a file"
        : "Move a group",
    body:
      (copy ? "Copy " : "Move ") +
      ids.map((i) => "<b>" + (sample[i] || "Cells.pdf") + "</b>").join(", ") +
      " " +
      (copy ? "to " : "into ") +
      "<b>" +
      label +
      "</b>." +
      (copy ? " Leave the original where it is." : ""),
    method,
    tip:
      tip ||
      "Drag the file onto " +
        label +
        ". This works well when you can see both items.",
    where: () => parent(missing()[0] ?? ids[0]),
    focus: () => at(missing()[0] ?? ids[0]),
    ok: () => !missing().length,
    kind: copy ? "copy" : "move",
    dest,
    ids,
    missing,
  };
}
function selectTask(ids, range) {
  return {
    title: range ? "Select a range" : "Select separate files",
    body:
      (range
        ? "Shift selects neighbours. Ctrl adds separate files. "
        : "Hold Ctrl while clicking the second file. ") +
      "Select only <b>" +
      ids.map((i) => sample[i]).join(", ") +
      "</b>. Keep them selected for the next step.",
    method: range ? "Shift + click" : "Ctrl + click",
    tip: range
      ? "Click Volcanoes, hold Shift and click Book Review. Shift selects everything between them."
      : "Click Fractions, hold Ctrl and click Algebra. Ctrl adds individual files.",
    where: "down",
    focus: at(ids[0]) + "," + at(ids.at(-1)),
    kind: "select",
    ids,
    range,
    ok: () => sel.length === ids.length && ids.every((i) => sel.includes(i)),
  };
}
const download = {
  title: "Download a worksheet",
  body: "Open <b>Microsoft Edge</b> on the taskbar. Download <b>Cells.pdf</b> from the school portal and select it in Downloads. Show in folder selects it for you.",
  method: "School portal",
  tip: "Click the blue and green swirl. Download Cells.pdf and click Show in folder.",
  where: "down",
  focus: '#tasks [title="Microsoft Edge"]',
  kind: "download",
  ok: () =>
    moved(9, "down") &&
    sel.length === 1 &&
    sel[0] === 9 &&
    r.loc === "down" &&
    pc.active === "win" &&
    !win.hidden,
};
const bootSteps = [
  [
    "Open File Explorer",
    "Click the yellow folder on the taskbar to open <b>File Explorer</b>.",
    "The taskbar is the strip at the bottom. Click once, or search for File Explorer in Start.",
    "#tasks [title='File Explorer']",
  ],
  [
    "Minimise the window",
    "Click the <b>−</b> at the top right to hide File Explorer. It stays open on the taskbar.",
    "Choose the minus sign at the top right. Closing with × ends the window instead.",
    "#win [title=Minimise]",
  ],
  [
    "Bring it back",
    "Click the yellow folder once on the taskbar to bring File Explorer back.",
    "Click its yellow folder again. The line under the icon means the app is still open.",
    "#tasks [title='File Explorer']",
  ],
].map(([title, body, tip, focus], index) => ({
  title,
  body,
  tip,
  focus,
  kind: "boot",
  index,
  method: "Window controls",
  where: () => r.loc,
  ok: () => r.boot > index,
}));
// Earlier players who already used Explorer keep their completed steps and rewards.
function migrateProfile() {
  if (!state.pathVersion) {
    if (state.runs[0] && (state.runs[0].step || state.earned.includes("0-0"))) {
      state.runs[0].step += bootSteps.length;
      state.runs[0].boot = bootSteps.length;
      state.earned = state.earned.map((id) =>
        id.startsWith("0-")
          ? "0-" + (Number(id.slice(2)) + bootSteps.length)
          : id,
      );
      state.earned.push(...bootSteps.map((_, i) => "0-" + i));
    }
    state.pathVersion = 1;
    save();
  }
}
function current() {
  return activity && r ? activity.steps[r.step] : undefined;
}
let lab = false;
function startPC(session = null) {
  activity = session;
  lab = !session;
  academy.enterPC();
  document.body.classList.toggle("inLab", lab);
  document.body.classList.add("playing");
  r = lab ? state.lab : session.run;
  r.files = r.files.filter((f) => !f.pendingName);
  tabs = [{}];
  activeTab = 0;
  cursor = rangeStart = null;
  expanded.clear();
  const snap = r.explorer;
  sel = snap?.sel?.filter((id) => file(id)?.p === r.loc) || [];
  clip =
    snap?.clip?.ids?.length && snap.clip.ids.every((id) => file(id))
      ? structuredClone(snap.clip)
      : null;
  if (!lab && clip && !["move", "copy"].includes(current()?.kind)) clip = null;
  undo = [];
  redo = [];
  back = [];
  forward = [];
  query = snap?.query || "";
  sort = snap?.sort ?? -1;
  reverse = !!snap?.reverse;
  grid = !!snap?.grid;
  dialog.close();
  $("main").hidden = false;
  fullscreen(true);
  closePanels();
  win.hidden = current()?.kind === "boot" && current().index !== 1;
  resetPC();
  resetWindows();
  $("aside").scrollTop = 0;
  chime("open");
  clearCue();
  lesson();
  render();
  window.scrollTo(0, 0);
  // Keep desktop hit targets stable when switching skills in full screen.
  animateIn($("#lesson"), "fade");
  if (current()?.ok()) advance();
  else refreshCoach();
}
function lesson() {
  if (activity) return pathwayLesson();
  if (lab) labLesson();
}
function advance() {
  if (activity) return advancePathway();
}
function score() {
  applyGear();
  $("#score").innerHTML = icon("Zap") + experience(state) + " XP";
  $("#sound").innerHTML =
    icon(state.muted ? "VolumeX" : "Volume2") + (state.muted ? "Off" : "On");
  $("#sound").title = state.muted ? "Enable sound" : "Mute sound";
}
function toggleSound() {
  state.muted = !state.muted;
  save();
  score();
  if (state.muted) {
    audio?.close();
    audio = null;
  } else tone(true);
}
function clearCue() {
  $("#cue").hidden = true;
  document
    .querySelectorAll(".glow")
    .forEach((el) => el.classList.remove("glow"));
}
function destination(s) {
  if (!clip?.ids.length) return;
  if (s.kind === "move" || s.kind === "copy") return resolve(s.dest);
}
function point(s) {
  if (!s) return;
  const { target } = nextAction(s);
  if (!target) return;
  const elements = document.querySelectorAll(target);
  elements.forEach((el) => el.classList.add("glow"));
  const el = elements[0];
  el?.scrollIntoView({ block: "nearest", inline: "nearest" });
  keepCueClear(el);
}
function correction(title, msg, wrong = true) {
  if (activity && r.helpStep !== r.step)
    return checkFeedback(title, msg, wrong);
  const s = current();
  if (!s || demo) return;
  clearCue();
  menu.hidden = true;
  if (wrong && (msg === s.tip || msg === s.body?.replace(/<[^>]*>/g, "")))
    msg = nextAction(s).text;
  if (wrong) tone(false);
  else chime("tap");
  const cue = $("#cue");
  cue.className = wrong ? "wrong" : "";
  cue.innerHTML =
    '<button aria-label="Dismiss" onclick="clearCue()">' +
    icon("X", 16) +
    "</button>" +
    rewardArt.buddy(wrong ? "bug" : "click") +
    "<b>" +
    (rewardArt.reaction(3)
      ? rewardBook.voices[rewardArt.companion()][0]
      : "Byte") +
    " · " +
    esc(title) +
    "</b><div>" +
    esc(msg) +
    '</div><button onclick="guide()">Show me ' +
    icon("ArrowRight", 15) +
    "</button>";
  cue.hidden = false;
  if (wrong) {
    animateIn(cue, "shake");
    if (state.hints !== false) coaching = s;
  }
  if (!wrong || state.hints !== false) point(s);
}
function hint(requested = false) {
  if (requested) requestSkillHelp();
  if (activity && r.helpStep !== r.step) return checkFeedback();
  const s = current();
  if (s) {
    coaching = s;
    correction("Try this", nextAction(s).text, false);
    $(".files input")?.focus({ preventScroll: true });
  }
}
function allowName(fresh, n, id) {
  const s = current();
  if (!s) return true;
  if (
    (fresh ? s.kind === "new" : s.kind === "rename" && s.focus === at(id)) &&
    r.loc === resolve(s.where) &&
    (s.acceptName
      ? s.acceptName(n)
      : n.toLowerCase() === s.wanted.toLowerCase())
  )
    return true;
  correction(
    "Let’s fix that",
    s.wanted
      ? "Use the name “" +
          s.wanted +
          "” in " +
          name(resolve(s.where)) +
          ". " +
          s.tip
      : s.tip,
  );
  return false;
}
function eligibleFiles(s) {
  if (s.archive) return s.remaining();
  return s.ids;
}
function allowed(ids, cut, p) {
  const s = current();
  if (!s) return true;
  if (s.groupMove && ids.length !== s.ids.length) {
    correction(
      "Move the group together",
      "Keep the files selected for one move. Moving them separately practises a different skill.",
    );
    return false;
  }
  if (!["move", "copy"].includes(s.kind)) {
    correction("Pause here", s.tip);
    return false;
  }
  if (cut === (s.kind === "copy")) {
    correction(
      cut ? "Keep the original" : "That makes a duplicate",
      cut
        ? "Use Copy so the original stays put."
        : "Copy leaves a second file. Use Cut or drag to move the original.",
    );
    return false;
  }
  const eligible = eligibleFiles(s);
  const bad = ids.find((i) => !eligible.includes(i));
  if (bad !== undefined) {
    correction(
      "Check your selection",
      name(bad) +
        " is not part of this move. " +
        s.body.replace(/<[^>]*>/g, ""),
    );
    return false;
  }
  if (s.archive && ids.some((i) => i % 3 !== ids[0] % 3)) {
    correction(
      "Mixed subjects",
      "Select one subject at a time. " +
        "These files belong in different folders.",
    );
    return false;
  }
  if (p !== undefined) {
    const dest = s.destFor ? s.destFor(ids[0]) : resolve(s.dest);
    if (p !== dest) {
      correction(
        "Wrong destination",
        name(ids[0]) + " belongs in " + name(dest) + ". Your files are safe.",
      );
      return false;
    }
  }
  return true;
}
// Finish the Explorer operation before changing steps or rebuilding the view.
function report() {
  if (demo) return;
  const s = current();
  if (!s) return;
  if (s.multi && !pc.layout.building) updateMission(s);
  if (s.ok()) {
    if (s.multi && showWorkspaceResult(s)) return;
    queueMicrotask(() => {
      if (current() === s) advance();
    });
  } else if (s.archive) {
    $("#sortedCount").textContent = s.counts();
    $("#feedback").textContent =
      s.remaining().length +
      (s.remaining().length === 1
        ? " file left to sort."
        : " files left to sort across all subjects.");
  } else if (s.missing)
    $("#feedback").textContent = s.missing().length + " more to go.";
}
function selectionFeedback() {
  if (demo) return;
  const s = current();
  if (!s) return;
  if (s.ok()) return report();
  if (s.kind === "select") {
    showCount(s);
    if (sel.some((id) => !s.ids.includes(id)))
      correction("Check the highlighted files", selectionPlan(s).text);
  } else if (s.kind === "search" && sel.length)
    correction(
      s.title,
      sel.includes(s.id ?? 6)
        ? "You found it by sight! Now use Search Downloads. " + s.tip
        : nextAction(s).text,
    );
  else if (s.kind === "rename" && sel.some((id) => id !== s.id))
    correction("Select " + name(s.id), s.tip);
  else if (
    s.ids &&
    sel.some((id) => !file(id)?.dir && !eligibleFiles(s).includes(id))
  )
    correction("Check your selection", s.body.replace(/<[^>]*>/g, ""));
}
function modal(title, html) {
  menu.hidden = true;
  dialog.innerHTML =
    '<button class="close" aria-label="Close" onclick="dialog.close()">' +
    icon("X") +
    "</button><h2>" +
    esc(title) +
    "</h2>" +
    html;
  dialog.classList.remove("edgeDialog");
  if (demo) dialog.show();
  else dialog.showModal();
}
// Browsers can intercept these combinations before a page sees any key event.
// Clicking a keycap calls the simulator action only, never a native key event.
function practiceKeys(option = 0) {
  const task = practiceOptions()[option];
  if (!task) return;
  const [action, sequence, run] = task;
  if (current()?.multi || (r?.variant && action === "New folder"))
    return openPracticeBoard(action, sequence, run);
  modal(
    action + " · On-screen practice",
    '<p class="keyNotice">Use your mouse here. Do not press these keys on your keyboard. Your browser may run a different command.</p><p id="practiceStatus" aria-live="polite"></p><div id="virtualKeys"></div>',
  );
  let index = 0;
  const update = () => {
    $("#practiceStatus").textContent =
      "Click " + sequence[index] + " on screen.";
    $("#virtualKeys").innerHTML = sequence
      .map(
        (key, i) =>
          '<button type="button" ' +
          (i === index ? "" : "disabled") +
          ' class="' +
          (i < index ? "held" : "") +
          '">' +
          key +
          "</button>",
      )
      .join("");
    const next = $("#virtualKeys button:enabled");
    next.focus();
    next.onclick = () => {
      if (++index < sequence.length) return update();
      dialog.close();
      run();
    };
  };
  update();
}
function shortcuts() {
  const tasks = practiceOptions();
  modal(
    "Keyboard shortcuts",
    '<div class="keyNotice"><b>Keep your practice in this tab</b><p>Windows and your browser may use these shortcuts first. Click the on-screen keys here to practise safely.</p>' +
      tasks
        .map(
          ([action], i) =>
            '<button class="' +
            (i ? "otherPractice" : "primary") +
            '" onclick="practiceKeys(' +
            i +
            ')">Practise ' +
            action +
            " with on-screen keys</button>",
        )
        .join("") +
      '</div><label class="keyToggle"><input type="checkbox" ' +
      (showKeys ? "checked" : "") +
      ' onchange="toggleKeyDisplay(this.checked)"> Light up my shortcuts and mouse clicks</label>' +
      "<h3>File Explorer reference</h3><p>Click inside File Explorer first. If you are typing, press Escape to leave the box.</p>" +
      Object.entries({
        "Move selection": "↑ / ↓",
        "Extend selection": "Shift+↓",
        Rename: "F2",
        Copy: "Ctrl+C",
        Cut: "Ctrl+X",
        Paste: "Ctrl+V",
        "Select all": "Ctrl+A",
        "Select several": "Ctrl+Click",
        "Select range": "Shift+Click",
        Undo: "Ctrl+Z",
        Redo: "Ctrl+Y",
        Delete: "Delete",
        Open: "Enter",
        Properties: "Alt+Enter",
        "Right-click menu": "Shift+F10",
        "Go back": "Alt+←",
        "Go up a folder": "Alt+↑",
        "Search this folder": "F3",
        "Cancel or close": "Esc",
        "Bold in Word": "Ctrl+B",
        "Italic in Word": "Ctrl+I",
        "Underline in Word": "Ctrl+U",
      })
        .map(([a, k]) => '<div class="between">' + a + keys(k) + "</div>")
        .join(""),
  );
}
function restart() {
  if (activity) return academy.restart();
  if (lab)
    return modal(
      "Reset the practice lab?",
      '<p>Only your lab files will be replaced. Your skills and rewards stay safe.</p><button class="primary" onclick="startLab(true)">Reset lab</button>',
    );
}
// Request once from the click that opens the simulator. Never fight Escape
// or keep asking if the school browser blocks fullscreen.
let automaticFullscreen = true;
document.addEventListener("fullscreenchange", () => {
  automaticFullscreen = false;
  const active = !!document.fullscreenElement;
  const toggle = $("#screenToggle");
  toggle.title = active ? "Exit full screen" : "Full screen";
  toggle.setAttribute("aria-label", toggle.title);
  toggle.innerHTML = icon(active ? "Shrink" : "Maximize", 23);
  $("#screenTip")?.remove();
});
async function fullscreen(automatic = false) {
  if (
    automatic &&
    (!automaticFullscreen ||
      document.fullscreenElement ||
      !document.fullscreenEnabled ||
      navigator.userActivation?.isActive === false)
  )
    return;
  automaticFullscreen = false;
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    return true;
  } catch {
    // A blocked automatic request must never interrupt a skill.
    if (!automatic && !$("#screenLesson"))
      modal(
        "Full screen is unavailable",
        "<p>Your browser didn’t allow the change. You can keep practising in this window.</p>",
      );
    return false;
  }
}
const button = (fn, html, title = "", disabled = false, cls = "") =>
  `<button onclick="${fn}" title="${title}" ${disabled ? "disabled" : ""} class="${cls}">${html}</button>`;
const paths = (id) => {
  let a = [id];
  while (file(a[0])) a.unshift(parent(a[0]));
  return a;
};
const idOf = (el) =>
  /^\d+$/.test(el.dataset.id) ? +el.dataset.id : el.dataset.id;
function go(id, history = true) {
  clearCue();
  if (win.hidden && current()?.kind === "boot") {
    toggleWin();
    return;
  }
  win.hidden = false;
  menu.hidden = true;
  closePanels();
  raiseApp("win");
  if (current()?.kind === "boot") return hint();
  if (typeof id === "number" && file(id)) {
    if (r.loc === "bin" && parent(id) === "bin") return properties(id);
    if (!file(id).dir) return preview(id);
  }
  if (
    current()?.kind === "visit" &&
    !["home", "pc"].includes(id) &&
    !paths(resolve(current().where)).includes(id) &&
    !current().ok()
  ) {
    correction("Look in the sidebar", current().tip);
    return;
  }
  if (history && r.loc !== id) {
    back.push(r.loc);
    forward = [];
  }
  if (!demo) {
    cursor = rangeStart = null;
    prefix = "";
  }
  r.loc = id;
  query = "";
  sel = [];
  render();
  if (demo) return;
  const s = current();
  if (s?.ok()) return report();
  chime("tap");
  if (phase() === 1 && id !== "down")
    return correction(
      "Find your template",
      `Open Downloads and double-click ${resourceName(90)}.`,
    );
  if (!s || id === "home" || id === "pc" || s.kind === "download") return;
  const to = destination(s);
  const goal = to ?? resolve(s.where);
  if (!paths(goal).includes(id) && !paths(resolve(s.where)).includes(id)) {
    correction(
      "Try " + name(goal),
      to ? "Open " + name(to) + " and paste your selection there." : s.tip,
    );
  }
}
function travel(a, b) {
  while (a.length) {
    let id = a.pop();
    if (name(id)) {
      b.push(r.loc);
      go(id, false);
      break;
    }
  }
}
function type(f) {
  return f.dir
    ? ["File folder", "folder"]
    : Object.hasOwn(types, extension(f.name))
      ? types[extension(f.name)]
      : ["File", "FileText", "#777"];
}
function glyph(id) {
  const art = {
    desktop: "desk",
    cloud: "onedrive",
    down: "down",
    docs: "docs",
    pics: "pics",
    music: "music",
    videos: "vid",
    bin: "bin",
    pc: "thispc",
  };
  if (art[id]) return img(art[id]);
  if (places[id]) return icon(places[id][1], 17, places[id][2]);
  const [, i, c] = type(file(id));
  return c ? icon(i, 20, c) : img(i);
}
function render() {
  if (!name(r.loc)) r.loc = "down";
  rememberExplorer();
  save();
  menu.hidden = true;
  const loc = r.loc,
    l = esc(name(loc));
  const tool = (fn, i, t, d = false, c) => button(fn, icon(i, 17, c), t, d);
  win.innerHTML = `<div class="caption">${tabStrip()}${tool("switchTab(tabs.length)", "Plus", "New tab")}<div class="space"></div>${["Minus", "Square", "X"].map((i, j) => button(j === 1 ? "maximize()" : j === 2 ? "closeExplorer()" : "toggleWin()", icon(i, 14), ["Minimise", win.classList.contains("max") ? "Restore down" : "Maximise", "Close"][j], false, "control " + (j === 2 ? "exit" : ""))).join("")}</div>
 <div class="address">${tool("travel(back,forward)", "ArrowLeft", "Back", !back.length)}${tool("travel(forward,back)", "ArrowRight", "Forward", !forward.length)}${tool("go(" + JSON.stringify(parent(loc)).replaceAll('"', "'") + ")", "ArrowUp", "Up", loc === "pc")}${tool("render()", "RotateCw", "Refresh")}
 <div class="crumb" title="Edit folder path" onclick="if(!event.target.closest('button,input'))editPath()">${icon("Laptop", 18)}${paths(
   loc,
 )
   .map(
     (i) =>
       icon("ChevronRight", 13) +
       button(
         "go(" + (typeof i === "number" ? i : "'" + i + "'") + ")",
         esc(name(i)),
       ),
   )
   .join(
     "",
   )}</div><div class="search"><input type="search" placeholder="Search ${l}" value="${esc(query)}" oninput="query=this.value;sel=[];cursor=null;rows();syncToolbar();clearCue();refreshCoach()">${icon("Search", 16)}</div></div>
 <div class="toolbar">${button("newMenu(this)", icon("CirclePlus", 18, "#0874c9") + " New " + icon("ChevronDown", 12), "New")}<i></i>${tool("copy(true)", "Scissors", "Cut", !sel.length, "#268bc2")}${tool("copy(false)", "Copy", "Copy", !sel.length, "#2876ba")}${tool("paste()", "ClipboardPaste", "Paste", !clip)}${tool("rename()", "TextCursorInput", "Rename", sel.length !== 1, "#215dab")}${tool("removeFiles()", "Trash2", "Delete", !sel.length)}<i></i>${button("sortMenu(this)", icon("ArrowDownWideNarrow", 16, "#0774b7") + " Sort " + icon("ChevronDown", 12))}${button("viewMenu(this)", icon("List", 17) + " View " + icon("ChevronDown", 12))}<i></i>${tool("more(this)", "Ellipsis", "More")}</div>
 <div class="body"><nav>${Object.keys(places)
   .filter((id) => id !== "drive")
   .map((id) => (["desktop", "pc"].includes(id) ? "<hr>" : "") + treeItem(id))
   .join("")}</nav><div class="files"></div></div><div class="status"></div>`;
  if (r.loc === "bin") {
    $(".toolbar").innerHTML =
      button(
        "restore()",
        icon("Undo2", 16) + " Restore selected items",
        "Restore",
        !sel.length,
      ) +
      button(
        "removeFiles()",
        icon("Trash2", 16) + " Delete",
        "Delete",
        !sel.length,
      ) +
      button(
        "emptyBin()",
        icon("Trash2", 16) + " Empty Recycle Bin",
        "Empty Recycle Bin",
        !visible().length,
      ) +
      button("more(this)", icon("Ellipsis"), "More");
  }
  const step = current();
  if (step?.app === "cloud" && r.loc === "cloud") {
    const panel = document.createElement("div");
    panel.id = "syncPanel";
    panel.innerHTML = step.screen();
    $(".status").before(panel);
    bindWorkshop(panel, step);
  }
  rows();
  bindWindow(win, $(".caption"));
  if (!demo && cursor !== null && !$(at(cursor))) cursor = null;
  $(".tabs .front")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  if (!demo && cursor !== null) highlight(cursor);
  syncDesktop();
  refreshCoach();
}
function info(f) {
  if (places[f.id]) return [name(f.id), "", "System folder", ""];
  return [
    f.name,
    f.modified
      ? displayDate(f.modified)
      : new Date(2026, 2, 18 - (f.id % 14)).toLocaleDateString("en-GB") +
        "  09:15",
    type(f)[0],
    f.dir ? "" : 34 + f.id * 53 + " KB",
  ];
}
function displayDate(value) {
  const d = new Date(Number(value));
  return (
    d.toLocaleDateString("en-GB") +
    "  " +
    d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
  );
}
function columns() {
  return r.loc === "bin"
    ? ["Name", "Original location", "Date deleted", "Size"]
    : ["Name", "Date modified", "Type", "Size"];
}
function rowInfo(f) {
  const details = info(f);
  if (r.hideExtensions && !f.dir && extension(f.name))
    details[0] = f.name.slice(0, f.name.lastIndexOf("."));
  if (r.loc === "bin") {
    details[1] = pcPath(restoreLocation(f));
    details[2] = f.deleted ? displayDate(f.deleted) : "—";
  }
  return details;
}
function visible() {
  let items =
    r.loc === "pc"
      ? [{ id: "drive", name: name("drive"), dir: true }]
      : ["home", "drive"].includes(r.loc)
        ? roots.map((id) => ({ id, name: name(id), dir: true }))
        : r.files.filter((f) => f.p === r.loc);
  items = items.filter(
    (f) =>
      (!f.hidden || r.showHidden || r.loc === "bin") &&
      f.name.toLowerCase().includes(query.toLowerCase()),
  );
  if (sort >= 0)
    items.sort(
      (a, b) =>
        (reverse ? -1 : 1) *
        (r.loc === "bin" && sort === 2
          ? (a.deleted || 0) - (b.deleted || 0)
          : r.loc !== "bin" && sort === 1
            ? (a.modified || Date.UTC(2026, 2, 18 - (a.id % 14))) -
              (b.modified || Date.UTC(2026, 2, 18 - (b.id % 14)))
            : rowInfo(a)[sort].localeCompare(rowInfo(b)[sort], undefined, {
                numeric: true,
              })),
    );
  return items.sort((a, b) => Number(!!b.dir) - Number(!!a.dir));
}
function order(i) {
  reverse = sort === i && !reverse;
  sort = i;
  render();
}
function rows() {
  const list = visible(),
    box = $(".files");
  box.classList.toggle("grid", grid);
  box.innerHTML =
    '<div class="line head">' +
    columns()
      .map(
        (n, i) =>
          '<div onclick="order(' +
          i +
          ')">' +
          n +
          (sort === i ? (reverse ? " ↓" : " ↑") : "") +
          "</div>",
      )
      .join("") +
    "</div>" +
    list
      .map((f) => {
        const [n, ...details] = rowInfo(f);
        return `<div class="line ${sel.includes(f.id) ? "sel" : ""} ${clip?.cut && clip.ids.includes(f.id) ? "cut" : ""}" data-id="${f.id}" draggable="${!!file(f.id)}"><div>${glyph(f.id)}<span title="${esc(n)}">${esc(n)}</span></div>${details.map((a) => "<div>" + esc(a) + "</div>").join("")}</div>`;
      })
      .join("") +
    (list.length
      ? ""
      : '<div class="empty">' +
        (query ? "No matching items" : "This folder is empty.") +
        "</div>");
  $(".status").innerHTML =
    list.length +
    (list.length === 1 ? " item " : " items ") +
    (sel.length ? " &nbsp; | &nbsp; " + sel.length + " selected" : "") +
    '<div class="space"></div>' +
    button("grid=false;rows()", icon("List", 16), "Details") +
    button("grid=true;rows()", icon("LayoutGrid", 16), "Icons");
  explorerHighlights();
  if (r.loc === "cloud")
    document
      .querySelectorAll(".files [data-id] > div:first-child")
      .forEach((el) => {
        const s = current();
        const checking =
          s?.app === "cloud" &&
          file(Number(el.parentElement.dataset.id))?.name === s.filename;
        el.insertAdjacentHTML(
          "beforeend",
          checking
            ? '<span class="checkSync">' + s.symbol + "</span>"
            : '<b title="Synced to school OneDrive" class="synced">✓</b>',
        );
        if (checking) el.scrollIntoView({ block: "nearest" });
      });
  if (!demo && current()?.kind === "select") showCount(current());
}
function maximize() {
  resizeWindow(win);
}
function toggleWin() {
  closePanels();
  if (pc.active !== "win" || win.hidden) {
    showApp("win");
  } else minimiseApp("win");
  menu.hidden = true;
  syncDesktop();
  const s = current();
  if (s?.kind === "download" && s.ok()) return report();
  if (s?.kind === "boot" && win.hidden === (s.index === 1)) {
    r.boot = s.index + 1;
    if (!demo) advance();
  } else chime(win.hidden ? "down" : "up");
}
function choose(id, e) {
  if (!demo && !e.keyboard) {
    cursor = id;
    rangeStart = id;
    prefix = "";
  }
  if (!file(id)) {
    highlight(id);
    return;
  }
  if (e.ctrlKey || e.metaKey) {
    sel = sel.includes(id) ? sel.filter((i) => i !== id) : [...sel, id];
  } else if (e.shiftKey && sel.length) {
    let ids = visible().map((f) => f.id),
      a = ids.indexOf(sel[0]),
      b = ids.indexOf(id);
    sel = ids.slice(Math.min(a, b), Math.max(a, b) + 1);
  } else sel = [id];
  selectionFeedback();
  if (!demo && !e.keyboard) highlight(id);
  // Preserve row nodes so the second click opens the item.
  document
    .querySelectorAll(".files [data-id]")
    .forEach((el) => el.classList.toggle("sel", sel.includes(idOf(el))));
  $(".status").firstChild.textContent =
    visible().length + " items   |   " + sel.length + " selected";
  syncToolbar();
  refreshCoach();
}
function syncToolbar() {
  document.querySelectorAll(".toolbar button").forEach((b) => {
    if (["Cut", "Copy", "Delete", "Rename", "Restore"].includes(b.title))
      b.disabled = b.title === "Rename" ? sel.length !== 1 : !sel.length;
  });
}
win.addEventListener("click", (e) => {
  let row = e.target.closest(".files [data-id]");
  if (row && row.isConnected && !e.target.closest("input"))
    choose(idOf(row), e);
  else if (e.target.matches(".files, .files .empty")) {
    cursor = null;
    sel = [];
    render();
  }
});
win.ondblclick = (e) => {
  let el = e.target.closest(".files [data-id]");
  if (el && !e.target.closest("input")) go(idOf(el));
};
function popup(x, y, items) {
  // Local callbacks keep selections and dialog state out of HTML attributes.
  const actions = items.map(([action]) => action);
  items = items.map(([action, ...rest], index) => [
    typeof action === "function" ? "menu.run(" + index + ")" : action,
    ...rest,
  ]);
  menu.run = (index) => actions[index]();
  menu.inert = false;
  menu.origin = document.activeElement;
  const compact = items.some((a) => a[2] === "Rename");
  const strip = compact
    ? items.filter((item) =>
        ["Cut", "Copy", "Paste", "Rename", "Delete"].includes(item[2]),
      )
    : [];
  menu.innerHTML =
    (compact
      ? '<div class="actions">' +
        strip
          .map(([fn, i, t, k, d]) =>
            button(
              fn,
              icon(i, 19, t === "Delete" ? "#be3434" : "#1965a9") + t,
              t,
              d,
            ),
          )
          .join("") +
        "</div>"
      : "") +
    items
      .filter((item) => !strip.includes(item))
      .map(([fn, i, t, k, d]) =>
        button(fn, icon(i, 16) + t + "<small>" + (k || "") + "</small>", t, d),
      )
      .join("");
  menu.hidden = false;
  menu.scrollTop = 0;
  chime("tap");
  let rect = desk.getBoundingClientRect();
  menu.style.left =
    Math.max(0, Math.min(x - rect.left, desk.clientWidth - menu.offsetWidth)) +
    "px";
  menu.style.top =
    Math.max(0, Math.min(y - rect.top, desk.clientHeight - menu.offsetHeight)) +
    "px";
}
function anchor(el, items) {
  let b = el.getBoundingClientRect();
  popup(b.left, b.bottom, items);
}
const newItem = ["createFolder()", "FolderPlus", "Folder"];
function newMenu(el) {
  anchor(
    el,
    lab ? [newItem, ["newText()", "FileText", "Text Document"]] : [newItem],
  );
}
function more(el) {
  anchor(el, [
    ["historyChange(undo,redo)", "Undo2", "Undo", "Ctrl+Z", !undo.length],
    ["historyChange(redo,undo)", "RotateCw", "Redo", "Ctrl+Y", !redo.length],
    ["allFiles()", "List", "Select all", "Ctrl+A"],
    ["properties(sel[0])", "Info", "Properties", "Alt+Enter", sel.length !== 1],
  ]);
}
function viewMenu(el) {
  anchor(el, [
    ["grid=true;rows()", "LayoutGrid", "Large icons", grid ? "✓" : ""],
    ["grid=false;rows()", "List", "Details", !grid ? "✓" : ""],
    [
      "r.hideExtensions=!r.hideExtensions;render()",
      "FileText",
      "File name extensions",
      !r.hideExtensions ? "✓" : "",
    ],
    [
      "r.showHidden=!r.showHidden;render()",
      "Eye",
      "Hidden items",
      r.showHidden ? "✓" : "",
    ],
  ]);
}
function sortMenu(el) {
  anchor(
    el,
    columns().map((n, i) => ["order(" + i + ")", "ArrowDownWideNarrow", n]),
  );
}
document.addEventListener("pointerdown", (e) => {
  if (!menu.contains(e.target)) menu.hidden = true;
});
menu.onclick = () => (menu.hidden = true);
win.oncontextmenu = (e) => {
  if (e.target.closest("input")) return;
  e.preventDefault();
  const recent = e.target.closest("[data-recent]");
  if (recent) {
    const id = Number(recent.dataset.recent);
    return popup(e.clientX, e.clientY, [
      [() => preview(id), "FileText", "Open"],
      [() => locate(id), "FolderOpen", "Open file location"],
      [() => properties(id), "Info", "Properties"],
    ]);
  }
  const tab = e.target.closest(".tabs > *");
  if (tab) return explorerTabMenu(e, tab);
  let el = e.target.closest(".files [data-id]");
  const targetFolder = e.target.closest("nav [data-id]") || el;
  const dest = targetFolder && idOf(targetFolder);
  if (targetFolder && (places[dest] || (!el && file(dest)?.dir)))
    return popup(e.clientX, e.clientY, [
      ["go(" + jsId(dest) + ")", "FolderPlus", "Open", "Enter"],
      ["pasteInto(" + jsId(dest) + ")", "ClipboardPaste", "Paste", "", !clip],
      ["switchTab(tabs.length," + jsId(dest) + ")", "Plus", "Open in new tab"],
    ]);
  if (el && file(idOf(el))) {
    if (!sel.includes(idOf(el))) choose(idOf(el), {});
    if (r.loc === "bin")
      return popup(e.clientX, e.clientY, [
        ["restore()", "Undo2", "Restore"],
        ["removeFiles()", "Trash2", "Delete", "Del"],
        [
          "properties(sel[0])",
          "Info",
          "Properties",
          "Alt+Enter",
          sel.length !== 1,
        ],
      ]);
    popup(e.clientX, e.clientY, [
      [() => go(dest), "FolderOpen", "Open", "Enter"],
      ...(file(idOf(el)).dir
        ? [
            ["pasteInto(" + dest + ")", "ClipboardPaste", "Paste", "", !clip],
            ["switchTab(tabs.length," + dest + ")", "Plus", "Open in new tab"],
          ]
        : []),
      ["copy(true)", "Scissors", "Cut", "Ctrl+X"],
      ["copy(false)", "Copy", "Copy", "Ctrl+C"],
      ["rename()", "TextCursorInput", "Rename", "F2", sel.length !== 1],
      ["removeFiles()", "Trash2", "Delete", "Del"],
      [() => properties(dest), "Info", "Properties", "Alt+Enter"],
    ]);
  } else if (r.loc === "bin")
    popup(e.clientX, e.clientY, [
      ["emptyBin()", "Trash2", "Empty Recycle Bin", "", !visible().length],
      ["render()", "RefreshCw", "Refresh"],
    ]);
  else
    popup(e.clientX, e.clientY, [
      [newItem[0], newItem[1], "New folder"],
      ["paste()", "ClipboardPaste", "Paste", "Ctrl+V", !clip],
      ["historyChange(undo,redo)", "Undo2", "Undo", "Ctrl+Z", !undo.length],
    ]);
};
function snapshot() {
  return structuredClone(r.files);
}
function record() {
  undo.push(snapshot());
  if (undo.length > 50) undo.shift();
  redo = [];
}
function historyChange(a, b) {
  if (!a.length) return warn("No more changes to undo or redo in this step.");
  b.push(snapshot());
  r.files = a.pop();
  report();
  sel = [];
  clip = null;
  render();
}
function warn(msg) {
  if (current()) return correction("Try again", msg);
  $("#feedback").textContent = msg;
  menu.hidden = true;
}
function writable(p) {
  return !["home", "pc", "drive", "bin"].includes(p);
}
function createFolder(onDesktop = false) {
  clearCue();
  const s = current();
  const place = onDesktop ? "desktop" : r.loc;
  if (s && (s.kind !== "new" || place !== resolve(s.where)))
    return correction(
      "Check your location",
      s.kind === "new"
        ? "Open " +
            name(resolve(s.where)) +
            " before creating " +
            s.wanted +
            "."
        : s.tip,
    );
  if (!writable(place))
    return warn("Open a location such as Downloads or Documents first.");
  if (!onDesktop) query = "";
  while ([90, 91, 92].includes(r.next)) r.next++;
  let id = r.next++,
    n = uniqueName("New folder", place);
  r.files.unshift({
    id,
    p: place,
    name: n,
    dir: true,
    modified: Date.now(),
    pendingName: true,
  });
  if (onDesktop) {
    syncDesktop();
    editDesktopName(id, true);
    return;
  }
  sel = [id];
  render();
  rename(true);
}
function rename(fresh = false) {
  if (r.loc === "bin") return warn("Restore an item before you rename it.");
  if (sel.length !== 1) return warn("Select one file to rename first.");
  const f = file(sel[0]),
    span = $('.files [data-id="' + f.id + '"] span');
  if (!span) return;
  editFileName(f, span, fresh);
}
function editFileName(f, span, fresh) {
  const input = document.createElement("input");
  input.setAttribute("aria-label", fresh ? "New item name" : "Rename item");
  span.replaceWith(input);
  input.value = rowInfo(f)[0];
  input.scrollIntoView({ block: "nearest" });
  input.focus();
  input.setSelectionRange(
    0,
    !f.dir && f.name.includes(".") ? f.name.lastIndexOf(".") : f.name.length,
  );
  let done = false;
  function finish(cancel) {
    if (done) return;
    done = true;
    let n = input.value.trim();
    const target = current();
    if (
      !cancel &&
      activity &&
      !demo &&
      target?.wanted &&
      (fresh || target.id === f.id) &&
      !(target.acceptName
        ? target.acceptName(n)
        : studyText(n) === studyText(target.wanted) ||
          (!fresh &&
            studyText(n.replace(/(\.docx)+$/i, "")) ===
              studyText(target.wanted.replace(/\.docx$/i, ""))))
    ) {
      done = false;
      const reason = target.acceptName
        ? "Choose a remaining subject. Each needs a separate folder."
        : n.replace(/\s/g, "").toLowerCase() ===
            target.wanted.replace(/\s/g, "").toLowerCase()
          ? "Check the spaces in the name."
          : "Check the spelling and spaces in the name.";
      correction("Check the name", reason);
      input.setAttribute("aria-invalid", "true");
      const gap = target.wanted?.indexOf(" ") ?? -1;
      if (gap > 0 && studyText(n) === studyText(target.wanted.replace(" ", "")))
        input.setSelectionRange(gap, gap);
      else input.select();
      return;
    }
    if (!f.dir && !lab) n = cleanEnding(n, extension(f.name));
    if (
      !f.dir &&
      n &&
      extension(f.name) &&
      (!n.includes(".") ||
        (r.hideExtensions && extension(n) !== extension(f.name)))
    )
      n += f.name.slice(f.name.lastIndexOf("."));
    if (fresh) r.files = r.files.filter((a) => a.id !== f.id);
    if (!cancel) {
      if (!validName(n)) warn("Choose a valid Windows filename.");
      else if (
        r.files.some(
          (a) =>
            a.id !== f.id &&
            a.p === f.p &&
            a.name.toLowerCase() === n.toLowerCase(),
        )
      )
        warn("That name is already taken in this folder.");
      else {
        const apply = () => {
          if (allowName(fresh, n, f.id)) {
            record();
            if (fresh) {
              delete f.pendingName;
              r.files.unshift(f);
            }
            if (!f.dir && extension(f.name) !== extension(n))
              f.originalType ??= extension(f.name);
            f.name = n;
            if (pc.word?.id === f.id) wordStatus();
            report();
          }
        };
        if (!f.dir && !fresh && extension(n) !== extension(f.name)) {
          pcPrompt(
            "Rename",
            "If you change a file name extension, the file might become unusable.<br><br>Renaming does not convert the file. Are you sure you want to change it?",
            [
              [
                "Yes",
                () => {
                  apply();
                  render();
                },
              ],
              ["No"],
            ],
            1,
          );
        } else apply();
      }
    }
    sel = activity && !cancel && !fresh && file(f.id) ? [f.id] : [];
    render();
    if (!$("#cue").hidden) point(current());
  }
  input.onblur = (e) => {
    if (e.relatedTarget?.id === "taskHint") return;
    finish(input.getAttribute("aria-invalid") === "true");
  };
  input.oninput = () => input.removeAttribute("aria-invalid");
  refreshCoach();
  input.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
      e.preventDefault();
      return openKeyboardMenu(input);
    }
    if (
      (e.ctrlKey || e.metaKey) &&
      ["n", "s", "t", "o", "p"].includes(e.key.toLowerCase())
    ) {
      e.preventDefault();
      return shortcutHelp(
        "Finish the name",
        "Press Enter to keep this name or Escape to cancel before trying another shortcut.",
      );
    }
    if (["Enter", "Escape"].includes(e.key)) {
      e.preventDefault();
      finish(e.key === "Escape");
    }
  };
}
function copy(cut, key = false) {
  if (sel.some((id) => file(id)?.p === "bin"))
    return warn("Restore an item before copying it.");
  if (!sel.length) return warn("Select a file first.");
  if (!allowed(sel, cut)) {
    return;
  }
  clearCue();
  $("#feedback").textContent =
    (cut ? "Cut" : "Copied") +
    " · " +
    sel.length +
    " selected. Open the destination and paste.";
  clip = { cut, ids: [...sel], key };
  $("#feedback").textContent =
    (cut ? "Cut · " : "Copied · ") +
    sel.length +
    " on the clipboard. " +
    (cut ? "Paste finishes the move." : "Paste makes another copy.");
  animateIn($("#feedback"));
  chime("tap");
  render();
}
function pasteInto(p) {
  if (clip) transfer(clip.ids, p, clip.cut);
}
function paste(key = false) {
  if (!clip) return warn("Select files and cut or copy before pasting.");
  pasteInto(r.loc);
}
function transfer(ids, p, cut, key = false, choices = {}) {
  if (!ids.length || ids.some((i) => !file(i)))
    return warn("Select an existing item first.");
  if (!allowed(ids, cut, p)) return;
  if (!writable(p) && p !== "bin") return warn("Choose a folder first.");
  if (ids.some((i) => paths(p).includes(i)))
    return warn("A folder cannot go inside itself.");
  if (cut && ids.every((i) => parent(i) === p))
    return warn("These items are already here.");
  if (p === "bin" && !cut)
    return warn("Drag without Ctrl to move a file to the Recycle Bin.");
  for (const id of ids) {
    const source = file(id);
    if (p === "bin" || source.p === p || choices[id]) continue;
    const conflict = r.files.find(
      (f) => f.p === p && f.name.toLowerCase() === source.name.toLowerCase(),
    );
    if (!conflict) continue;
    const decide = (choice) =>
      transfer(ids, p, cut, key, { ...choices, [id]: choice });
    const compare = () =>
      pcPrompt(
        "Compare file information",
        `<b>${esc(source.name)}</b><br>From ${esc(name(source.p))} · ${esc(info(source)[1])} · ${esc(info(source)[3])}<br>In ${esc(name(p))} · ${esc(info(conflict)[1])} · ${esc(info(conflict)[3])}`,
        [["Keep both", () => decide("both")], ["Cancel"]],
      );
    const options = [
      ["Skip this file", () => decide("skip")],
      ["Compare info", compare],
      ["Cancel"],
    ];
    if (
      !conflict.dir &&
      !source.dir &&
      !pc.notes.has(conflict.id) &&
      pc.word?.id !== conflict.id
    )
      options.unshift([
        "Replace the file in the destination",
        () => decide("replace"),
      ]);
    pcPrompt(
      "Replace or Skip Files",
      `The destination already has an item named <b>${esc(source.name)}</b>.`,
      options,
      0,
      icon("Files", 19, "#1064ad"),
    );
    $(".sysDlg").classList.add("conflict");
    return;
  }
  ids = ids.filter((id) => choices[id] !== "skip");
  if (!ids.length) return;
  const orig = snapshot();
  if (!cut && orig.length > 500)
    return warn("Practice storage full. Restart this activity.");
  record();
  function duplicate(f, p, n) {
    const id = r.next++;
    r.files.push({ ...f, p, id, name: n, source: f.source ?? f.id });
    orig.filter((a) => a.p === f.id).forEach((a) => duplicate(a, id, a.name));
  }
  for (let i of ids) {
    let f = file(i),
      n = f.name;
    if (cut && f.p === p) continue;
    if (choices[i] === "replace")
      r.files = r.files.filter(
        (a) => a.p !== p || a.name.toLowerCase() !== n.toLowerCase(),
      );
    if (p !== "bin") n = uniqueName(n, p);
    if (p === "bin") f.deleted = Date.now();
    else if (cut) delete f.deleted;
    if (cut) {
      f.prev = f.p;
      f.p = p;
      f.name = n;
      if (pc.word?.id === i) pc.word.place = p;
    } else duplicate(f, p, n);
  }
  report();
  if (lab) success((cut ? "Moved" : "Copied") + " to " + name(p), true);
  else if (current() && !current().ok()) success("File organised!", true);
  if (cut) clip = null;
  if (!demo) cursor = null;
  sel = [];
  render();
}
function removeFiles(permanent = false) {
  if (!sel.length) return warn("Select a file to delete first.");
  if (r.loc === "bin" || permanent === true) return permanentDelete([...sel]);
  transfer(sel, "bin", true);
}
function emptyBin() {
  permanentDelete(r.files.filter((f) => f.p === "bin").map((f) => f.id));
}
function permanentDelete(ids) {
  if (!lab)
    return correction(
      "Keep the practice files",
      "Choose Restore to recover your file. You can practise permanent deletion in Open lab.",
    );
  const blocked = r.files
    .filter((f) => ids.some((id) => paths(f.id).includes(id)))
    .map((f) => f.id);
  if ([pc.word?.id, ...pc.notes.keys()].some((id) => blocked.includes(id)))
    return warn("Close the open document before deleting it permanently.");
  pcPrompt(
    "Delete " + (ids.length === 1 ? "item" : "items"),
    "Are you sure you want to permanently delete " +
      (ids.length === 1
        ? "<b>" + esc(name(ids[0])) + "</b>"
        : ids.length + " items") +
      "?",
    [
      [
        "Yes",
        () => {
          r.files = r.files.filter((f) => !blocked.includes(f.id));
          sel = [];
          clip = null;
          undo = [];
          redo = [];
          cursor = null;
          render();
        },
      ],
      ["No"],
    ],
    1,
    icon("Trash2", 18),
  );
}
function restoreLocation(f) {
  const id = f.prev;
  return (typeof id === "number" &&
    file(id)?.dir &&
    !paths(id).includes("bin")) ||
    (typeof id === "string" && Object.hasOwn(places, id) && writable(id))
    ? id
    : "down";
}
function restore() {
  for (const id of [...sel])
    if (file(id)?.p === "bin") transfer([id], restoreLocation(file(id)), true);
}
function allFiles() {
  sel = visible()
    .map((f) => f.id)
    .filter(file);
  render();
  selectionFeedback();
}
win.ondragstart = (e) => {
  let el = e.target.closest(".files [data-id]");
  if (!el || !file(idOf(el))) return e.preventDefault();
  if (!sel.includes(idOf(el))) choose(idOf(el), {});
  e.dataTransfer.setData("text/plain", "virtual");
};
function target(e) {
  let el = e.target.closest("[data-id]");
  if (el && (places[idOf(el)] || file(idOf(el))?.dir)) return el;
}
desk.ondragover = (e) => {
  let el = target(e);
  if (!el && e.target.closest(".files") && writable(r.loc)) {
    e.preventDefault();
    return;
  }
  if (el || e.target === desk || e.target === $("#icons")) {
    e.preventDefault();
    el?.classList.add("over");
  }
};
desk.ondragleave = (e) => e.target.closest(".over")?.classList.remove("over");
desk.ondrop = (e) => {
  e.preventDefault();
  let el = target(e);
  el?.classList.remove("over");
  if (sel.length && e.dataTransfer.getData("text/plain") === "virtual") {
    if (el && idOf(el) === "bin" && sel.every((i) => parent(i) === "bin"))
      return;
    if (el) transfer(sel, idOf(el), !e.ctrlKey);
    else if (e.target.closest(".files") && writable(r.loc))
      transfer(sel, r.loc, !e.ctrlKey);
    else if (e.target === desk || e.target === $("#icons"))
      transfer(sel, "desktop", !e.ctrlKey);
  }
};
// The active tab uses the same Explorer state as toolbar and mouse actions.
let tabs = [],
  activeTab = 0,
  cursor = null,
  rangeStart = null,
  prefix = "",
  lastKey = 0;
const expanded = new Set();
const jsId = (id) => (typeof id === "number" ? id : "'" + id + "'");
function tabStrip() {
  const locations = tabs.map((t, i) => (i === activeTab ? r.loc : t.loc));
  return (
    '<div class="tabs">' +
    locations
      .map(
        (id, i) =>
          `<div class="tab ${i === activeTab ? "front" : ""}"><button class="tabName" onclick="switchTab(${i})">${glyph(name(id) ? id : "home")}<span>${esc(name(id) || "Home")}</span></button>${button("closeTab(" + i + ")", icon("X", 14), "Close tab")}</div>`,
      )
      .join("") +
    "</div>"
  );
}
function switchTab(i, loc = "home") {
  if (i === activeTab) return;
  tabs[activeTab] = { loc: r.loc, back, forward, query, grid, sort, reverse };
  const t = tabs[i] ?? {
    loc,
    back: [],
    forward: [],
    query: "",
    grid: false,
    sort: -1,
    reverse: false,
  };
  tabs[i] = t;
  activeTab = i;
  ({ back, forward, query, grid, sort, reverse } = t);
  go(name(t.loc) ? t.loc : "home", false);
  query = t.query;
  render();
}
function closeTab(i) {
  if (tabs.length === 1) return closeExplorer();
  if (i === activeTab) switchTab(i ? i - 1 : 1);
  tabs.splice(i, 1);
  if (activeTab > i) activeTab--;
  render();
}
function treeItem(id, depth = 0) {
  const kids = r.files.filter(
    (f) => f.p === id && f.dir && id !== "bin" && (!f.hidden || r.showHidden),
  );
  const open = expanded.has(id);
  const label = esc(name(id));
  return (
    `<div class="branch" style="--indent:${depth * 13}px">${kids.length ? button("toggleTree(" + jsId(id) + ")", icon(open ? "ChevronDown" : "ChevronRight", 12), open ? "Collapse" : "Expand", false, "twist") : ""}<button data-id="${id}" title="${label}" class="${r.loc === id ? "active" : ""}" onclick="go(${jsId(id)})">${glyph(id)}<span>${label}</span>${roots.includes(id) ? icon("Pin", 12) : ""}</button></div>` +
    (open ? kids.map((k) => treeItem(k.id, depth + 1)).join("") : "")
  );
}
function toggleTree(id) {
  if (expanded.has(id)) expanded.delete(id);
  else expanded.add(id);
  const scroll = $("nav").scrollTop;
  render();
  $("nav").scrollTop = scroll;
}
function editPath() {
  const bar = $(".crumb");
  bar.innerHTML = '<input aria-label="Folder path" spellcheck="false">';
  const field = bar.firstChild;
  field.value = paths(r.loc).map(name).join("\\");
  field.focus();
  field.select();
  field.onblur = () => {
    if (field.isConnected) render();
  };
  field.onkeydown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      return render();
    }
    if (e.key !== "Enter") return;
    e.preventDefault();
    const parts = field.value
      .trim()
      .replaceAll("/", "\\")
      .replace(/^c:\\users\\[^\\]+\\/i, "")
      .split("\\")
      .filter(Boolean);
    const first = parts[0]?.toLowerCase();
    let id = Object.keys(places).find((k) => name(k).toLowerCase() === first);
    if (id) parts.shift();
    else id = r.loc;
    for (const part of parts) {
      if (part === "..") id = parent(id);
      else if (part !== ".") id = folder(id, part);
      if (id == null) {
        field.select();
        return warn("Folder not found. Check the path or use the sidebar.");
      }
    }
    go(id);
  };
}
function focusSearch() {
  const input = $(".search input");
  input.focus();
  input.select();
}
function highlight(id) {
  cursor = id;
  document
    .querySelectorAll(".files [data-id]")
    .forEach((el) => el.classList.toggle("focused", idOf(el) === id));
  $(at(id))?.scrollIntoView({ block: "nearest", inline: "nearest" });
}
function keyboardSelect(id, e) {
  if (document.activeElement.closest("button")) document.activeElement.blur();
  clearCue();
  if (!e.shiftKey) rangeStart = id;
  if (
    e.shiftKey &&
    rangeStart != null &&
    visible().some((f) => f.id === rangeStart)
  )
    sel = [rangeStart];
  if (file(id))
    choose(id, {
      shiftKey: e.shiftKey,
      ctrlKey: e.key === " " && e.ctrlKey,
      keyboard: true,
    });
  else sel = [];
  highlight(id);
}
function navigateList(e) {
  const list = visible().map((f) => f.id);
  if (!list.length) return;
  const currentIndex = list.indexOf(cursor ?? sel.at(-1));
  const col = grid
    ? Math.max(1, Math.floor(($(".files").clientWidth - 10) / 112))
    : 1;
  const change = {
    ArrowUp: -col,
    ArrowDown: col,
    ArrowLeft: -1,
    ArrowRight: 1,
    Home: -list.length,
    End: list.length,
  }[e.key];
  const id =
    list[
      Math.min(
        list.length - 1,
        Math.max(
          0,
          currentIndex < 0 && e.key !== "End" ? 0 : currentIndex + change,
        ),
      )
    ];
  if (e.ctrlKey) {
    if (document.activeElement.closest("button")) document.activeElement.blur();
    highlight(id);
  } else keyboardSelect(id, e);
}
function typeAhead(e) {
  const time = Date.now(),
    ch = e.key.toLowerCase();
  prefix = time - lastKey < 900 ? prefix + ch : ch;
  lastKey = time;
  const match = visible().find((f) => f.name.toLowerCase().startsWith(prefix));
  if (match) keyboardSelect(match.id, {});
}
function contextKey() {
  const el = $(at(cursor ?? sel[0])) || $(".files");
  const b = el.getBoundingClientRect();
  el.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      clientX: b.left + 40,
      clientY: b.top + 24,
    }),
  );
  $("#menu button:not(:disabled)")?.focus();
}
function menuKeys(e) {
  if (menu.hidden) return false;
  const items = Array.from(menu.querySelectorAll("button:not(:disabled)"));
  const i = items.indexOf(document.activeElement);
  if (e.key === "Escape" || e.key === "Tab") {
    menu.hidden = true;
    if (menu.origin?.isConnected && !menu.origin.closest("#menu"))
      menu.origin.focus({ preventScroll: true });
    return true;
  }
  if ((e.key === "Enter" || e.key === " ") && items.length) {
    items[Math.max(0, i)].click();
    return true;
  }
  if (e.key.startsWith("Arrow") && items.length) {
    const inc = ["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 1;
    items[
      i < 0
        ? inc === 1
          ? 0
          : items.length - 1
        : (i + inc + items.length) % items.length
    ].focus();
    return true;
  }
  return false;
}
function keyboardAction(e) {
  const k = e.key.toLowerCase();
  if (e.altKey)
    return {
      enter: () => properties(cursor ?? sel[0]),
      arrowleft: () => travel(back, forward),
      arrowright: () => travel(forward, back),
      arrowup: () => go(parent(r.loc)),
      d: editPath,
    }[k];
  if (e.ctrlKey || e.metaKey) {
    if (e.shiftKey) {
      if (k === "z") return () => historyChange(redo, undo);
      return;
    }
    const fn = {
      a: allFiles,
      x: () => copy(true, true),
      c: () => copy(false, true),
      v: () => paste(true),
      z: () => historyChange(undo, redo),
      y: () => historyChange(redo, undo),
      f: focusSearch,
      e: focusSearch,
      l: editPath,
      insert: () => copy(false, true),
    }[k];
    if (fn) return fn;
    if (!e.key.startsWith("Arrow") && !["home", "end", " "].includes(k)) return;
  }
  if (e.shiftKey && k === "insert") return paste;
  if (e.key.startsWith("Arrow") || k === "home" || k === "end")
    return () => navigateList(e);
  if (k === " " && cursor != null) return () => keyboardSelect(cursor, e);
  if (
    e.key.length === 1 &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.shiftKey &&
    /[a-z0-9]/i.test(k)
  )
    return () => typeAhead(e);
  return {
    delete: () => removeFiles(e.shiftKey),
    f2: () => rename(),
    f3: focusSearch,
    f4: editPath,
    f5: render,
    contextmenu: contextKey,
    f10: e.shiftKey && contextKey,
    backspace: () => travel(back, forward),
    escape: () => {
      clearCue();
      sel = [];
      cursor = null;
      render();
    },
    enter: () => {
      const id = cursor ?? sel[0];
      if (id != null) go(id);
    },
  }[k];
}
document.onkeydown = (e) => {
  if (demo) {
    if (e.key === "Escape") stopDemo();
    return;
  }
  if ($("main").hidden || dialog.open) return;
  if (e.defaultPrevented || e.isComposing) return;
  if (!$("#flyout").hidden) {
    if (e.key === "Escape") closePanels();
    return;
  }
  if (
    e.target.closest("#tasks, #icons, header, footer, #cue, #tray") &&
    ["Enter", " "].includes(e.key)
  )
    return;
  if (wm.shortcut(e) || routeShortcut(e) || pcKeys(e)) return;
  if (win.hidden || !pc.active) return;
  if (
    e.target.matches("input, textarea, select") ||
    e.target.isContentEditable
  ) {
    if (
      e.target.closest(".search") &&
      ["Enter", "ArrowDown", "Escape"].includes(e.key)
    ) {
      e.preventDefault();
      e.target.blur();
      if (e.key === "Escape") {
        query = "";
        render();
      } else if (visible().length) keyboardSelect(visible()[0].id, e);
      else warn("No results. Try a shorter part of the filename.");
    }
    return;
  }
  if (
    ["Enter", " "].includes(e.key) &&
    e.target.closest("button") &&
    cursor === null
  )
    return;
  const fn = keyboardAction(e);
  if (typeof fn === "function") {
    e.preventDefault();
    if (!e.repeat || e.key.startsWith("Arrow")) {
      fn();
      queueMicrotask(refreshCoach);
    }
  }
};
$("#icons").innerHTML = [
  ["thispc", "This PC", "go('pc')"],
  ["bin", "Recycle Bin", "go('bin')"],
  ["edge", "Microsoft Edge", "portal()"],
]
  .map(
    ([i, n, a]) =>
      `<button ${i === "bin" ? 'data-id="bin"' : ""} ondblclick="${a}" onkeydown="if(event.key==='Enter')${a}">${img(i)}${n}</button>`,
  )
  .join("");
$("#tasks").innerHTML =
  button("startMenu()", "<i></i>", "Start") +
  button("startMenu()", icon("Search", 24), "Search") +
  button("wm.taskView()", icon("Copy", 21), "Task view") +
  button(
    "if(event.detail<2) toggleWin()",
    img("explorer"),
    "File Explorer",
    false,
    "running",
  ) +
  button("taskApp('browser')", img("edge"), "Microsoft Edge") +
  button("taskApp('edgeOther')", img("edge"), "Second Edge window", true) +
  button("taskApp('office')", img("winWord"), "Word documents") +
  button("taskApp('notepad')", icon("NotebookPen", 24, "#1669ac"), "Notepad") +
  button("taskApp('viewer')", icon("Image", 24, "#1269ac"), "Preview") +
  button("taskApp('studio')", icon("LayoutGrid", 24), "School apps");
function clock() {
  let d = new Date();
  $("#tray").innerHTML =
    [
      "ChevronUp",
      current()?.network && !r.connected ? "WifiOff" : "Wifi",
      "Volume2",
      "BatteryFull",
    ]
      .map((i) => icon(i, 17))
      .join("") +
    "<div>" +
    d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) +
    "<br>" +
    d.toLocaleDateString("en-GB") +
    "</div>";
}
initDesktop();
clock();
setInterval(clock, 30000);
window.addEventListener("load", () => $("#loading").remove());
document.addEventListener(
  "pointerdown",
  (e) => {
    if (!e.target.closest("#cue") && !$("#cue").hidden) clearCue();
  },
  true,
);
