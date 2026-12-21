// The practice PC and checks have separate workspaces.
const catalogue = [
  [
    "Laptop basics",
    "Laptop",
    4,
    "Connect to the school network and adjust your sound.",
  ],
  [
    "Windows & multitasking",
    "LayoutGrid",
    8,
    "Manage windows and tabs, then take notes with Edge and Word side by side.",
  ],
  [
    "Keyboard & mouse",
    "MousePointerClick",
    9,
    "Edit a heading, make a safe snip and copy files together.",
  ],
  null, // ID 3 is reserved for historical file management credit.
  [
    "OneDrive",
    "Cloud",
    13,
    "Set up your 2026 subject and term folders, rename a file and check that it has synced.",
  ],
  [
    "Downloads",
    "Download",
    6,
    "Move four downloads to the right subject and term in OneDrive.",
  ],
  null, // ID 6 is reserved for historical submission credit.
  [
    "Safety & recovery",
    "ShieldCheck",
    7,
    "Check sign-ins, protect your digital footprint and recover a deleted draft.",
  ],
  [
    "Essentials challenge",
    "Medal",
    5,
    "Organise a fresh set of work, protect a copy and recover a file.",
  ],
  [
    "Efficient workflows",
    "Keyboard",
    10,
    "Recover an excursion notice, compare the two times and save a clean note for a partner.",
  ],
  [
    "Microsoft Word",
    "FileText",
    20,
    "Edit, format, proofread and export schoolwork in 9 core tasks. Try 6 optional extensions.",
  ],
  [
    "Microsoft Excel",
    "Table2",
    30,
    "Compare club votes, build formulas and check a live chart in 9 core tasks. Try 6 optional extensions.",
  ],
  [
    "Microsoft PowerPoint",
    "PanelTop",
    25,
    "Pitch a club in 3 slides using your Excel chart. Complete 9 core tasks and try 6 optional extensions.",
  ],
  [
    "Research & references",
    "Globe",
    12,
    "Check a school garden claim against two sources, explain the numbers and give credit.",
  ],
  [
    "Email & sharing",
    "Mail",
    12,
    "Find the latest request in Outlook, deliver the final copy and share editing access safely.",
  ],
  [
    "Cybersecurity",
    "LockKeyhole",
    10,
    "Decide which school messages to keep, verify or report. Protect your account and private information.",
  ],
  [
    "Troubleshooting",
    "Settings",
    10,
    "Protect your draft, investigate why a class file will not open and test a safe fix.",
  ],
  [
    "Proficiency challenge",
    "Trophy",
    15,
    "Use Excel votes to pitch a Wellbeing Day activity in PowerPoint. Send the current slides safely in Outlook.",
  ],
  [
    "Archive rescue",
    "Files",
    12,
    "Restore a lost field report, protect the earlier draft and verify the synced copy in OneDrive.",
  ],
  [
    "Data detective",
    "FileSearch",
    15,
    "Check the house sports results in Excel. Fix the cause and explain in PowerPoint whether the winner changed.",
  ],
  [
    "Glitch’s last trick",
    "Sparkles",
    6,
    "Check a suspicious email and verify an AI claim against a source.",
  ],
  [
    "Create a secure password",
    "KeyRound",
    6,
    "Spot a predictable password, then make a unique passphrase for a fictional student.",
  ],
  [
    "Productivity power user",
    "Monitor",
    12,
    "Work on one laptop, recover from an interruption and save a note that cites two sources.",
  ],
];
// Illustrations follow stable skill IDs even when the order of a pathway changes.
const skillMascot = (i) =>
  [
    "click",
    "inky",
    "zap",
    "floppy",
    "nimbus",
    "orbit",
    "floppy",
    "bug",
    "floppy",
    "zap",
    "inky",
    "inky",
    "inky",
    "orbit",
    "nimbus",
    "bug",
    "bug",
    "inky",
    "floppy",
    "inky",
    "bug",
    "click",
    "inky",
  ][i] || "click";
const tracks = ["Digital Essentials", "Digital Proficiency", "Mastery Challenges"];
// Codes also identify saved runs, so presentation order is independent of ID.
const passwordSkill = 21;
const pathwayOrder = [
  [0, 1, 2, 4, 5, 7, passwordSkill, 8],
  [9, 10, 11, 12, 13, 14, 15, 16, 17],
  [18, 19, 20, 22],
];
const trackOf = (i) => pathwayOrder.findIndex((ids) => ids.includes(i));
const courseIds = (track) => pathwayOrder[track];
const skillOrder = pathwayOrder.flat();
const pathwayXP = (profile) =>
  Object.keys(profile.pathways?.passed || {}).length * 100 +
  Object.keys(profile.pathways?.taught || {}).length * 25;
// Historical passes still contribute to XP, but only current skills count towards completion.
const courseCount = () => skillOrder.filter((i) => state.pathways?.passed?.[i]).length;
function progressBook() {
  return (state.pathways ??= {
    passed: {},
    taught: {},
    runs: {},
    diagnostic: { index: 0, skips: [], passed: [] },
    awards: {},
  });
}
const certified = (t) => !!progressBook().awards[t];
const passedSkill = (i) => !!progressBook().passed[i];
// Keep earned credit and certificates, including those from older catalogues.
const unlocked = (i) => {
  const t = trackOf(i);
  if (t < 0) return false;
  if (passedSkill(i)) return true;
  if (t && !certified(t - 1)) return false;
  return i === nextSkill();
};
const canLaunch = (i, mode) => ["learn", "test"].includes(mode) && unlocked(i);
const nextSkill = () => skillOrder.find((i) => !passedSkill(i)) ?? -1;
const goal = (s, objective) => ({ ...s, objective });
function networkTasks(test, fix = false, variant = 0) {
  const target = [test ? 40 : 60, 65, 25][variant];
  const wifi = ["Campus Wi-Fi", "Library Wi-Fi", "Lab Wi-Fi"][variant];
  const pick = async ({ click }, selector, text) =>
    click(selector, text, (el) => el.click());
  return [
    {
      title: fix ? "Restore the connection" : "Join school Wi-Fi",
      kind: "skill",
      network: true,
      wifi,
      body: `Connect to <b>${wifi}</b>. Public hotspots can expose your work.`,
      objective: `Use the practice taskbar at the bottom of this desktop to connect to ${wifi}. Leave your real Wi-Fi alone.`,
      tip: `Click the Wi-Fi and speaker area on the taskbar. Open Wi-Fi, choose ${wifi} and connect.`,
      where: () => r.loc,
      focus: () =>
        $("#connectWifi")
          ? "#connectWifi"
          : $("#chooseCampus")
            ? "#chooseCampus"
            : $("#wifiList")
              ? "#wifiList"
              : "#tray",
      ok: () => !!r.connected,
      async show(d) {
        await pick(d, "#tray", "Open Quick Settings.");
        await pick(d, "#wifiList", "See the available networks.");
        await pick(d, "#chooseCampus", "Choose " + wifi + ".");
        await pick(d, "#connectWifi", "Connect to the approved network.");
      },
    },
    ...(fix
      ? []
      : [
          {
            title: "Set the volume",
            kind: "skill",
            network: true,
            volumeTarget: target,
            body: `Adjust the practice speaker volume to about <b>${target}%</b> (within 5%).`,
            objective: `Set the practice volume to ${target}% (anywhere from ${target - 5}% to ${target + 5}%).`,
            tip: "Open Quick Settings on the taskbar. Drag the volume slider or use its arrow keys.",
            where: () => r.loc,
            focus: () => ($("#volume") ? "#volume" : "#tray"),
            ok: () => Math.abs(r.loudness - target) <= 5,
            async show(d) {
              await pick(d, "#tray", "Open Quick Settings.");
              await d.click(
                "#volume",
                "Drag the speaker slider to " + target + "%.",
                (el) => {
                  el.value = target;
                  el.dispatchEvent(new Event("input"));
                },
                "",
                "Drag",
              );
            },
          },
        ]),
  ];
}
function networkPanel(f) {
  const wifi = current().wifi || r.wifiName || "Campus Wi-Fi";
  f.innerHTML = `<b>Quick Settings</b><button id="wifiList" title="Manage Wi-Fi connections"><span>${icon("Wifi")}</span>${r.connected ? wifi + " · Connected" : "Wi-Fi · Not connected"}<span class="space"></span>${icon("ChevronRight")}</button><label for="volume">Practice volume · <span id="loudness">${r.loudness}%</span></label><div class="rowflex">${icon("Volume2")}<input id="volume" type="range" value="${r.loudness}"></div>`;
  $("#wifiList").onclick = () => {
    f.innerHTML = `<button onclick="quickSettings(true)">${icon("ArrowLeft")} Wi-Fi</button><button id="chooseCampus">${icon("Wifi")} ${wifi} · Secured</button><div id="campusChoice"></div><button id="choosePublic">${icon("Wifi")} Free public Wi-Fi · Open</button>`;
    if (current().wifi && r.variant)
      f.insertBefore($("#choosePublic"), $("#chooseCampus"));
    $("#choosePublic").onclick = () =>
      correction(
        "Check the network",
        "Open hotspots can expose your work. Choose the secured school network.",
      );
    $("#chooseCampus").onclick = () => {
      $("#campusChoice").innerHTML =
        '<button id="connectWifi">Connect</button>';
      $("#connectWifi").onclick = () => {
        r.connected = true;
        r.wifiName = wifi;
        if (current()?.app === "offline")
          r.work.checks = {
            ...r.work.checks,
            ["offline-" + current().title]: true,
          };
        closePanels();
        report();
      };
    };
  };
  $("#volume").oninput = (e) => {
    r.loudness = +e.target.value;
    $("#loudness").textContent = r.loudness + "%";
    save();
  };
  $("#volume").onchange = () => {
    const step = current();
    if (step.volumeTarget != null && !step.ok())
      return correction("Adjust the volume", volumeAdvice(step));
    report();
  };
}
function courseSteps(i, mode, run) {
  const test = mode !== "learn";
  const pair = test ? [2, 8] : [1, 7];
  const selection = selectTask(pair, false);
  selection.tip =
    "Select " +
    sample[pair[0]] +
    ", then hold Ctrl and click " +
    sample[pair[1]] +
    ".";
  const copy = (ids, dest, label) =>
    move(
      ids,
      dest,
      label,
      "Toolbar",
      "Use Copy, open " +
        label +
        " and choose Paste. Leave the original in place.",
      true,
    );
  const retrieve = {
    title: "Restore a lost draft",
    body: "You still need <b>Story Ideas.txt</b>! Restore it to Downloads.",
    method: "Recycle Bin",
    tip: "Open Recycle Bin, right-click Story Ideas and choose Restore. Ctrl + Z also undoes a recent deletion.",
    where: "bin",
    focus: at(5),
    ok: () => moved(5, "down"),
    kind: "move",
    ids: [5],
    dest: "down",
  };
  switch (i) {
    case 0:
      return networkTasks(test);
    case 1:
      return [
        ...bootSteps.map((s, j) =>
          goal(
            s,
            [
              "An app is a program. Open the File Explorer app to see its window.",
              "Minimise File Explorer. Keep it running on the taskbar.",
              "Bring File Explorer back. The line beneath its icon means it is still running.",
            ][j],
          ),
        ),
        goal(
          visit(test ? "pics" : "docs", test ? "Pictures" : "Documents"),
          "Open " +
            (test ? "Pictures" : "Documents") +
            " in File Explorer. Click once in the sidebar or double-click a folder in the main list.",
        ),
        ...(mode === "diagnostic" ? [] : multiCourse("essentials")),
      ];
    case 2:
      return [
        goal(
          selection,
          "Select only " +
            pair.map((n) => sample[n]).join(" and ") +
            " together. Select means highlight without opening.",
        ),
        {
          ...copy(pair, "desktop", "Desktop"),
          objective:
            "Copy both selected files to Desktop. Desktop is a folder too. Leave both originals in Downloads.",
        },
      ];
    case 7:
      return [...workshopSteps("safety", test), retrieve];
    case passwordSkill:
      return [passwordStep()];
    case 8:
      return [
        make("docs", "Documents", "Geography"),
        move(
          [6],
          () => folder("docs", "Geography"),
          "Documents → Geography",
          "Cut and paste",
          "Move the image into the new Geography folder.",
        ),
        copy([6], "cloud", "OneDrive"),
        {
          ...move(
            [5],
            "docs",
            "Documents",
            "Recycle Bin",
            "Restore Map Notes.txt to Documents.",
          ),
          title: "Restore your map notes",
          body: "Rescue Map Notes.txt from the Recycle Bin. Check that its original location is Documents.",
          where: "bin",
        },
        ...workshopSteps("safety", false),
      ];
    case 9:
      return [
        goal(
          {
            title: "Find the photo",
            body: "Use <b>Search Downloads</b> to narrow the list, then select <b>Rainforest.jpg</b>. You can also sort by Name, Date modified, Type or Size.",
            method: "Search",
            tip: "Type rain in Search Downloads, then click Rainforest.jpg.",
            where: "down",
            focus: ".search",
            kind: "search",
            ok: () =>
              r.loc === "down" &&
              query.trim().length > 0 &&
              visible().some((f) => f.id === 6) &&
              sel.length === 1 &&
              sel.includes(6),
          },
          "Use Search Downloads to find and select Rainforest.jpg.",
        ),
        move([6], "pics", "Pictures"),
        {
          ...move(
            test ? [0, 3] : [2, 5, 8],
            "docs",
            "Documents",
            "Cut and paste",
            "Select a group with Ctrl, cut and paste into Documents.",
          ),
          groupMove: true,
          objective:
            "Move " +
            (test
              ? "Volcanoes.docx and Solar System.pptx"
              : "Book Review.docx, Story Ideas.txt and Poetry.pdf") +
            " together in one move to Documents.",
        },
        ...multiCourse("proficiency"),
      ];
    case 11:
      return workshopSteps("excel", test);
    case 12:
      return workshopSteps("slides", test);
    case 13:
      return workshopSteps("research", test);
    case 14:
      return [...workshopSteps("share", test), ...workshopSteps("email", test)];
    case 15:
      return [
        ...workshopSteps("phishing", test),
        ...workshopSteps("privacy", test),
      ];
    case 16:
      return [
        ...workshopSteps("offline", test),
        ...networkTasks(test, true),
        ...workshopSteps("verify", test),
      ];
    case 17:
      return [
        ...workshopSteps("excel", true, true),
        ...workshopSteps("slides", true, true),
        ...workshopSteps("email", true, true),
      ];
    case 18:
      return [
        ...subjects.map((_, i) => archiveFolder(i)),
        ...subjects.map((_, i) => archiveGroup(i)),
        copy([0], "cloud", "OneDrive"),
      ];
    case 19:
      return [
        ...workshopSteps("excel", false, true),
        ...workshopSteps("slides", false, true),
      ];
    case 22:
      return multiCourse("mastery");
    case 20:
      return [
        ...workshopSteps("phishing", false, true),
        ...workshopSteps("research", true, true),
        ...workshopSteps("privacy", false, true),
      ];
  }
}
function freshPC(i) {
  const files = sample.map((name, id) => ({ id, name, p: "down" }));
  if ([7, 8].includes(i)) Object.assign(files[5], { p: "bin", prev: "down" });
  if (i === 8) Object.assign(files[5], { name: "Map Notes.txt", prev: "docs" });
  return {
    loc: i === 1 ? "home" : [0, 8, 18].includes(i) ? "docs" : "down",
    files,
    step: 0,
    next: 101,
    phase: 0,
    boot: 0,
    loudness: 10,
    work: {},
  };
}
// Older in-progress saves recorded the most recent hint but no starting PC.
// Rebuild that one task with its prerequisites and without its finished answer.
function previousHelpCheckpoint() {
  const { i, mode, helpStep: step } = r;
  const task = activity.steps[step];
  const base = { ...freshPC(i), i, mode, step };
  if (!step || task.where === "bin") return base;
  if (task.app) {
    base.connected = r.connected;
    base.work = structuredClone(r.work);
    delete base.work.checks;
    delete base.work.chart;
    for (const input of task.inputs) delete base.work[input];
  } else if (task.kind === "boot") base.boot = task.index;
  else if (
    task.kind === "move" ||
    task.kind === "copy" ||
    task.where === "cloud"
  ) {
    base.files = structuredClone(r.files);
    if (task.kind === "move") {
      for (const item of base.files)
        if (task.ids.includes(item.id)) item.p = "down";
    } else if (task.kind === "copy") {
      base.files = base.files.filter((f) => !task.ids.includes(f.source));
    }
  }
  base.next = r.next;
  return base;
}
// A checkpoint contains only the simulated PC, never earlier checkpoints.
// Save it before the first edit, even if help is requested halfway through.
function rememberTaskStart() {
  if (activity.mode === "diagnostic") return;
  const review = (r.review ??= { pending: [] });
  if (review.total || review.start?.step === r.step) return;
  if (Number.isInteger(r.helpStep) && r.helpStep >= 0 && r.helpStep < r.step) {
    review.pending.push(previousHelpCheckpoint());
    delete r.helpStep;
  }
  rememberExplorer();
  const { review: ignored, helpStep, ...pcState } = r;
  review.start = structuredClone(pcState);
}
function requestSkillHelp() {
  if (!activity || activity.mode === "diagnostic" || demo || !current()) return;
  r.helpStep = r.step;
  if (activity.specialist) projectStudio.markHelp();
  if (activity.mode !== "practice") skillProgress.record(activity.i, r.step, "help");
  $("footer .helpNote").textContent = taskHelpNote();
  if (!$("#restoreTabs")) $("#feedback").textContent = "";
  save();
}
function taskHelpNote() {
  if (activity.specialist) return projectStudio.specialistNote();
  if (activity.mode === "practice") return "Try it as often as you like. Use help any time.";
  if (r.helpStep === r.step)
    return "You’ll try a new example of this task on your own.";
  if (r.review.total) return "Complete this task without help to tick it off.";
  return "If you use help, you’ll try a new example at the end.";
}
function openTaskCheck() {
  const { i, k, mode } = activity;
  const review = r.review;
  // Keep the original intact in case the student needs another demonstration.
  progressBook().runs[k] = { ...structuredClone(review.pending[0]), review };
  academy.launch(i, mode, false, true);
}
function restartTaskCheck() {
  if (r.helpStep === r.step) r.review.pending[0].alternate = r.variant === 1;
  openTaskCheck();
}
function completeTaskCheck() {
  const { pending } = r.review;
  const task = pending.shift();
  const helped = r.helpStep === r.step;
  if (helped) {
    task.alternate = r.variant === 1;
    pending.push(task);
  }
  if (!pending.length) {
    activity.finished = true;
    return academy.finish();
  }
  openTaskCheck();
  success(helped ? "Good practice! Try it on your own." : "Got it!");
}
function pathwayLesson() {
  const { mode, i, steps } = activity,
    s = current();
  if (!s) return;
  coaching = null;
  activity.misses = 0;
  clearCue();
  closePanels();
  clock();
  if (s.network) {
    win.hidden = true;
    raiseApp(null);
  }
  s.setup?.();
  if (s.network && !$("#browser").hidden && activity.i === 16)
    minimiseApp("browser");
  if (s.app) workshopOpen(s);
  else if ($("#studio").firstChild) minimiseApp("studio", true);
  if (s.multi) rememberMulti();
  rememberTaskStart();
  let body = mode === "learn" && !r.variant ? s.body : s.objective || s.body;
  if (!r.step && !r.variant && r.freshSet)
    body +=
      "<br><small>New practice files for this challenge. Your previous work is safe.</small>";
  const checking = !!r.review?.total;
  const optional = mode === "practice";
  const total = checking ? r.review.total : steps.length;
  const position = checking ? total - r.review.pending.length : r.step;
  const milestone =
    i === 1 && !checking
      ? position < 4
        ? "1 · File Explorer"
        : position < 7
          ? "2 · Windows"
          : position < 9
            ? "3 · Edge tabs"
            : "4 · Work side by side"
      : "";
  const label = optional ? "Optional practice" : milestone || tracks[trackOf(i)];
  $("#lesson").innerHTML =
    `<div id="hero">${rewardArt.buddy(skillMascot(i))}<div><label>${label}</label><h1>${catalogue[i][0]}</h1></div></div>
 <div class="between">${checking ? "Quick check" : "Task"} ${position + 1} of ${total}<span class="points">${optional ? "No XP" : icon("Zap", 15) + " 100 XP per skill"}</span></div>
 <div id="progress">${Array.from({ length: total }, (_, j) => '<i class="' + (j <= position ? "on" : "") + '"></i>').join("")}</div>
 ${checking ? `<div class="checkIntro">${icon("RotateCcw", 16)} Your turn${r.variant ? " · New example" : ""}</div>` : ""}
 <h2>${s.title}</h2><p>${body}</p>`;
  $("footer").innerHTML = `<small class="helpNote">${taskHelpNote()}</small><button id="taskHint" onmousedown="event.preventDefault()" onclick="hint(true)">${icon("Lightbulb")} Hint</button><button class="primary" onmousedown="event.preventDefault()" onclick="guide()">${icon("Play")} Show me</button><button class="reset" onclick="restart()">${checking ? "Restart this check" : "Restart this skill"}</button>`;
  if (optional) {
    $("footer .reset").textContent = activity.specialist ? "Back to challenge" : "Back to practice";
    $("footer .reset").onclick = () => leaveWindowPractice();
  }
  if (s.multi) multiControls(s);
  $("#feedback").removeAttribute("role");
  $("#feedback").textContent = "";
  if (s.multi) {
    updateMission(s);
    if (pc.layout.closedWindow) missingPage(s, true);
  }
  $("aside").scrollTop = 0;
  practice.speak({ title: checking ? "Your turn. " + s.title : s.title, body });
  score();
  save();
}
function checkFeedback(title, msg, wrong = true) {
  if (demo || !activity || !current()) return;
  if (wrong) tone(false);
  menu.hidden = true;
  $("#feedback").setAttribute("role", "alert");
  const s = current();
  const detail = independentFeedback(s, title, msg);
  const attempts = wrong ? (activity.misses = (activity.misses || 0) + 1) : 0;
  $("#feedback").textContent =
    (wrong && rewardArt.reaction(3) ? rewardArt.reaction(3) + " " : "") +
    detail +
    (wrong ? " Please try again." : "");
  if (
    attempts >= 2 &&
    state.hints !== false
  ) {
    const action = courseAdvice(s) || nextAction(s);
    const target = s.app && !s.inputs?.length ? null : action?.target;
    if (target)
      document
        .querySelectorAll(target)
        .forEach((el) => el.classList.add("glow"));
    $("#feedback").textContent += attempts >= 4
      ? " Ask your teacher to help you work through this step."
      : attempts === 3 ? " Choose Show me to see the steps."
      : " Hint gives you the next step.";
  }
  $("aside").scrollTop = 0;
  animateIn($("#feedback"), "shake");
}
function advancePathway() {
  const s = current();
  if (demo || !s?.ok() || activity.finished) return;
  if (activity.mode === "practice") return leaveWindowPractice(true);
  if (activity.mode !== "diagnostic")
    skillProgress.record(activity.i, r.step, r.helpStep === r.step ? "retry" : r.review?.total ? "checked" : "pass");
  if (r.review?.total) return completeTaskCheck();
  if (r.review && r.helpStep === r.step) r.review.pending.push(r.review.start);
  delete r.helpStep;
  if (r.step + 1 === activity.steps.length && r.review?.pending.length) {
    const { taught } = progressBook();
    const earned = !taught[activity.i] && !passedSkill(activity.i);
    if (earned) taught[activity.i] = true;
    r.review.courseFiles = structuredClone(r.files);
    r.review.total = r.review.pending.length;
    delete r.review.start;
    openTaskCheck();
    success(earned ? "Practice complete · +25 XP" : "Practice complete!");
    return;
  }
  r.step++;
  if (s.app === "offline" && r.connected && activity.steps[r.step]?.network) {
    // Connecting directly also demonstrates the second goal.
    skillProgress.record(activity.i, r.step, "pass");
    r.step++;
  }
  sel = ["select", "download", "search", "rename"].includes(s.kind)
    ? sel.filter((id) => file(id)?.p === r.loc)
    : [];
  clip = null;
  if (s.kind !== "search") query = "";
  undo = [];
  redo = [];
  if (r.step >= activity.steps.length) {
    activity.finished = true;
    academy.finish();
    return;
  }
  pathwayLesson();
  render();
  success("Correct!");
}
