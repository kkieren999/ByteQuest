// No file, search, volume or network action here touches the host PC.
function startLab(reset = false) {
  if (reset || !state.lab)
    state.lab = {
      files: sample.map((name, id) => ({ name, id, p: "down" })),
      next: 100,
      step: 0,
      loc: "home",
    };
  startPC();
}
function labLesson() {
  $("footer .reset").textContent = "Reset lab";
  $("#lesson").innerHTML =
    `<div id="hero">${rewardArt.buddy("axo")}<div><label>Bonus practice</label><h1>Open lab</h1></div></div>
  <h2>Try it yourself</h2><p>Explore a separate PC. Your lab files stay here when you return.</p>
  <div class="tip">File detective<p>Sort Downloads by Date modified. Copy the most recent Word document to Documents and rename the copy <b>Research.docx</b>.</p>
  <button onclick="checkLab()">Check my files</button></div>`;
  $("#feedback").textContent = "";
  $("footer button").hidden = true;
  $("footer .primary").innerHTML = icon("House") + " Back to Home";
  $("footer .primary").onclick = () => academy.home();
  save();
}
function checkLab() {
  const f = r.files.find(
    (x) => x.name.toLowerCase() === "research.docx" && x.p === "docs",
  );
  const pass = f?.source === 0 && moved(0, "down");
  $("#feedback").textContent = pass
    ? "Great detective work! Volcanoes was the newest Word document."
    : !moved(0, "down")
      ? "Keep the original in Downloads."
      : !f
        ? "Look for the latest .docx file, then copy and rename it in Documents."
        : "Check the modification dates. Copy the most recent Word document.";
  if (pass) success("Case solved!");
  else {
    tone(false);
    animateIn($("#feedback"), "shake");
  }
}
function newText() {
  if (!lab || !writable(r.loc)) return warn("Open a writable folder first.");
  const id = r.next++;
  r.files.unshift({
    id,
    p: r.loc,
    name: "New Text Document.txt",
    modified: Date.now(),
    content: "",
  });
  sel = [id];
  query = "";
  render();
  rename(true);
}
function closePanels() {
  $("#flyout").hidden = true;
  menu.hidden = true;
  $("#success").hidden = true;
}
function openPasswordForge() {
  if (!lab) return;
  for (const id of ["browser", "edgeOther"]) {
    const m = web.model(id);
    const index = m.tabs.findIndex((tab) => web.page(tab) === "password-forge");
    if (index < 0) continue;
    if (index !== m.index) web.select(id, index);
    showApp(id);
    return;
  }
  web.open("browser", "password-forge", true);
}
function syncDesktop() {
  updateTasks();
  $("#icons")
    .querySelectorAll(".virtual")
    .forEach((el) => el.remove());
  const shortcut = $("#passwordForgeShortcut");
  if (!lab) shortcut?.remove();
  else if (!shortcut) {
    const b = document.createElement("button");
    b.id = "passwordForgeShortcut";
    b.innerHTML = icon("KeyRound", 44, "#096c65") + "<span>Password Forge</span>";
    b.title = "Password Forge · Open in Edge";
    b.ondblclick = openPasswordForge;
    b.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        openPasswordForge();
      }
    };
    $("#icons").append(b);
  }
  for (const f of r.files.filter(
    (f) => f.p === "desktop" && (r.showHidden || !f.hidden),
  )) {
    const b = document.createElement("button");
    b.className = "virtual";
    b.innerHTML = glyph(f.id) + "<span>" + esc(f.name) + "</span>";
    b.title = f.name;
    b.ondblclick = (e) => {
      if (!e?.target.closest("input")) go(f.id);
    };
    b.onkeydown = (e) => {
      if (e.key === "Enter") b.ondblclick();
    };
    b.dataset.virtual = f.id;
    b.draggable = true;
    b.ondragstart = (e) => {
      sel = [f.id];
      e.dataTransfer.setData("text/plain", "virtual");
    };
    if (f.dir) b.dataset.id = f.id;
    $("#icons").append(b);
  }
}
function closeExplorer() {
  if (current()?.kind === "boot")
    return correction(
      "Keep Explorer running",
      "The × closes the app. Minimise hides it and keeps it running.",
    );
  win.hidden = true;
  win.dataset.closed = "yes";
  raiseApp(
    pc.stack
      .slice()
      .reverse()
      .find((k) => !$("#" + k).hidden) || null,
  );
  menu.hidden = true;
  tabs = [{}];
  activeTab = 0;
  back = [];
  forward = [];
  sel = [];
  query = "";
  cursor = null;
  render();
  chime("down");
}
function resetWindows() {
  for (const el of appWindows()) {
    el.classList.remove("max");
    el.removeAttribute("style");
    delete el.dataset.snap;
  }
  win.dataset.closed =
    current()?.kind === "boot" && r.step === 0 ? "yes" : "no";
}
function resizeWindow(el) {
  wm.dismiss();
  if (el.dataset.snap) {
    wm.unplace(el);
  }
  el.classList.toggle("max");
  const control = el.querySelector(
    ".control[title='Maximise'],.control[title='Restore down']",
  );
  if (control) {
    control.title = el.classList.contains("max") ? "Restore down" : "Maximise";
    control.innerHTML = icon(
      el.classList.contains("max") ? "Copy" : "Square",
      14,
    );
  }
  updateTasks();
  wm.changed();
  chime("tap");
}
function bindWindow(el, handle) {
  wm.bind(el, handle);
}
function startMenu() {
  menu.hidden = true;
  const f = $("#flyout");
  if (!f.hidden && f.className === "startPanel") return closePanels();
  f.hidden = false;
  f.className = "startPanel";
  const apps = [
    ["File Explorer", "explorer", "if(win.hidden)toggleWin();else go('home')"],
    [
      "Microsoft Edge",
      "edge",
      appNames[current()?.app]?.[1] === "edge"
        ? "workshopOpen(current())"
        : "openEdgeHome()",
    ],
    ["Word", "winWord", "wordApp()"],
    ...(current()?.app &&
    current().app !== "cloud" &&
    appNames[current().app][1] !== "edge"
      ? [
          [
            appNames[current().app][0],
            ["excel", "powerpoint", "edge", "onedrive"].includes(
              appNames[current().app][1],
            )
              ? appNames[current().app][1]
              : "docs",
            "workshopOpen(current())",
          ],
        ]
      : []),
    ["This PC", "thispc", "go('pc')"],
    ["Downloads", "down", "go('down')"],
    ["Documents", "docs", "go('docs')"],
    ["OneDrive", "onedrive", "go('cloud')"],
    ["Pictures", "pics", "go('pics')"],
    ["Recycle Bin", "bin", "go('bin')"],
  ];
  f.innerHTML = `<div class="searchBox">${icon("Search")}<input type="search" aria-label="Search this PC" placeholder="Search for apps and files"></div><div class="matches"></div><div class="account">${esc(state.avatar || "🦊")} &nbsp; ${esc(state.agent || "Student")}<span class="space"></span>School PC</div>`;
  const input = $("#flyout input");
  function results() {
    const term = input.value.trim().toLowerCase();
    const links = apps
      .filter(([n]) => n.toLowerCase().includes(term))
      .map(([n, p, fn]) => button("closePanels();" + fn, img(p) + n, n));
    const files = r.files
      .filter(
        (v) =>
          !paths(v.id).includes("bin") &&
          (r.showHidden || !v.hidden) &&
          v.name.toLowerCase().includes(term),
      )
      .slice(0, 6)
      .map((v) =>
        button(
          "closePanels();locate(" + v.id + ")",
          glyph(v.id) + esc(v.name),
          "Show in folder",
        ),
      )
      .join("");
    $(".matches").innerHTML =
      "<b>" +
      (term ? "Apps" : "Pinned") +
      '</b><div class="pinned">' +
      links.join("") +
      "</div><b>" +
      (term ? "Files" : "Recommended") +
      '</b><div class="recent">' +
      (files || "No matching files.") +
      "</div>";
  }
  input.oninput = results;
  results();
  input.focus();
  input.onkeydown = (e) => {
    if (e.key === "Enter") $(".matches button")?.click();
  };
  chime("tap");
}
function locate(id) {
  go(parent(id));
  if (r.loc === parent(id)) {
    choose(id, {});
    $(at(id))?.scrollIntoView({ block: "nearest" });
  }
}
function quickSettings(refresh = false) {
  const f = $("#flyout");
  if (!f.hidden && f.className === "quick" && refresh !== true)
    return closePanels();
  f.hidden = false;
  f.className = "quick";
  if (
    current()?.network ||
    current()?.app === "offline" ||
    current()?.app === "verify"
  )
    return networkPanel(f);
  f.innerHTML = `<b>Quick settings</b><div class="rowflex">${icon("Wifi")} Campus Wi-Fi · Connected</div><label for="volume">Simulation volume</label><div class="rowflex">${icon("Volume2")}<input id="volume" type="range" value="${state.volume ?? 70}"></div><button onclick="toggleSound();quickSettings(true)">${state.muted ? "Enable" : "Mute"} sound</button>`;
  $("#volume").oninput = (e) => {
    state.volume = Number(e.target.value);
    save();
  };
  $("#volume").onchange = () => chime("step");
}
function initDesktop() {
  const f = $("#flyout");
  initPC();
  new ResizeObserver(fitWindows).observe(desk);
  document.addEventListener("pointerdown", (e) => {
    if (
      !f.hidden &&
      !f.contains(e.target) &&
      !e.target.closest(
        "#tasks [title=Start],#tasks [title=Search],#tray,#taskHint",
      )
    )
      f.hidden = true;
  });
  $("#tray").role = "button";
  $("#tray").tabIndex = 0;
  $("#tray").title = "Quick settings";
  $("#tray").onclick = quickSettings;
  $("#tray").onkeydown = (e) => {
    if (["Enter", " "].includes(e.key)) {
      e.preventDefault();
      quickSettings();
    }
  };
  desk.addEventListener("pointerdown", (e) => {
    if (e.target !== desk && !e.target.closest("#icons")) return;
    if (e.target.closest("input")) return;
    raiseApp(null);
    pc.desktopId = Number(e.target.closest(".virtual")?.dataset.virtual);
  });
  desk.addEventListener("contextmenu", (e) => {
    if (
      e.defaultPrevented ||
      e.target.closest(
        "#win,.pcWindow,#pcLayer,#taskbar,#menu,#flyout,input,#cue",
      )
    )
      return;
    e.preventDefault();
    const btn = e.target.closest("#icons button");
    if (btn?.dataset.virtual) {
      const id = Number(btn.dataset.virtual);
      const item = file(id);
      return popup(e.clientX, e.clientY, [
        ["go(" + id + ")", "FolderOpen", "Open"],
        [() => copyDesktop(id, true), "Scissors", "Cut"],
        [() => copyDesktop(id, false), "Copy", "Copy"],
        ...(item.dir
          ? [["pasteInto(" + id + ")", "ClipboardPaste", "Paste", "", !clip]]
          : []),
        [() => editDesktopName(id), "TextCursorInput", "Rename"],
        ["transfer([" + id + "],'bin',true)", "Trash2", "Delete"],
        ["properties(" + id + ")", "Info", "Properties"],
      ]);
    }
    if (btn)
      return popup(e.clientX, e.clientY, [
        [
          "openDesktopIcon(" + [...$("#icons").children].indexOf(btn) + ")",
          "FolderOpen",
          "Open",
        ],
      ]);
    popup(e.clientX, e.clientY, [
      [() => createFolder(true), "FolderPlus", "New folder"],
      ["go('desktop')", "Monitor", "Open Desktop"],
      ["syncDesktop()", "RotateCw", "Refresh"],
      ["pasteInto('desktop')", "ClipboardPaste", "Paste", "", !clip],
      ["shop(true)", "Image", "Personalise"],
    ]);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !demo && !dialog.open) f.hidden = true;
  });
}
function openDesktopIcon(i) {
  $("#icons").children[i]?.ondblclick();
}
function applyCoachLayout() {
  const expanded = state.details ?? !!activity;
  document.body.classList.toggle("details", expanded);
  $("#expandCoach").innerHTML = icon(
    expanded ? "PanelRightClose" : "PanelRightOpen",
  );
}
function toggleCoach() {
  state.details = !document.body.classList.contains("details");
  applyCoachLayout();
  save();
  resetWindows();
  updateTasks();
  animateIn($("aside"));
}
// Animate a non-interactive frame instead of scaling live click targets.
function windowMotion(el, closing = false) {
  if (!motion() || demo || el.hidden) return;
  const frame = document.createElement("div");
  frame.className = "windowMotion";
  Object.assign(frame.style, {
    top: el.offsetTop + "px",
    left: el.offsetLeft + "px",
    width: el.offsetWidth + "px",
    height: el.offsetHeight + "px",
  });
  desk.append(frame);
  const dx = desk.clientWidth / 2 - el.offsetLeft - el.offsetWidth / 2;
  const dy = desk.clientHeight - el.offsetTop - el.offsetHeight / 2 - 32;
  const frames = [
    { transform: "none", opacity: 0.7 },
    {
      transform: "translate(" + dx + "px," + dy + "px) scale(.05)",
      opacity: 0.05,
    },
  ];
  frame.animate(closing ? frames : frames.reverse(), {
    duration: 185,
    easing: "ease-in-out",
  }).onfinish = () => frame.remove();
}
function fitWindows() {
  if ($("main").hidden) return;
  for (const el of appWindows()) {
    if (el.hidden || el.dataset.snap || el.classList.contains("max")) continue;
    const x = Math.max(0, desk.clientWidth - el.offsetWidth),
      y = Math.max(0, desk.clientHeight - 50 - el.offsetHeight);
    if (el.offsetLeft > x) el.style.left = x + "px";
    if (el.offsetTop > y) el.style.top = y + "px";
  }
}
