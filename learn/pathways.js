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
  [
    "Files & folders",
    "FolderOpen",
    7,
    "Build a subject folder and give a document a useful name.",
  ],
  [
    "OneDrive",
    "Cloud",
    5,
    "Keep a cloud copy, check its sync status and find it again.",
  ],
  [
    "School portal & downloads",
    "Download",
    8,
    "Find an assignment in the school portal, choose a resource and organise your download.",
  ],
  [
    "Save & submit",
    "ClipboardCheck",
    10,
    "Keep the Word file, submit only the PDF and check the filename and status on your receipt.",
  ],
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
    13,
    "Set up an accessible workspace, plan a focus session and compare sources.",
  ],
  [
    "Microsoft Word",
    "FileText",
    8,
    "Update a notice heading in Word, keep the message intact and save.",
  ],
  [
    "Microsoft Excel",
    "Table2",
    8,
    "Record data, calculate a total and chart a survey.",
  ],
  [
    "PowerPoint",
    "PanelTop",
    6,
    "Create a title slide, add findings and present your work.",
  ],
  [
    "Research & references",
    "Globe",
    8,
    "Verify an AI draft against a source, credit its author and respect copyright.",
  ],
  [
    "Email & sharing",
    "Mail",
    5,
    "Decide who can edit, who can read and when to send a separate copy.",
  ],
  [
    "Cybersecurity",
    "LockKeyhole",
    5,
    "Recognise a phishing message, report it and protect your data.",
  ],
  [
    "Troubleshooting",
    "Settings",
    5,
    "Diagnose a connection problem, fix it and verify your work.",
  ],
  [
    "Proficiency challenge",
    "Trophy",
    8,
    "Turn new survey data into a presentation and send it safely.",
  ],
  [
    "Archive rescue",
    "Files",
    6,
    "Organise three subjects and keep a separate backup.",
  ],
  [
    "Data detective",
    "FileSearch",
    6,
    "Find and correct an error in a spreadsheet, then present the results.",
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
    4,
    "Make and confirm a passphrase for a fictional student.",
  ],
  [
    "Productivity power user",
    "Monitor",
    9,
    "Set up desktops, two displays, Snap Layouts and a keyboard-only study session.",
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
  [0, 1, 2, 3, 4, 5, 6, 7, passwordSkill, 8],
  [9, 10, 11, 12, 13, 14, 15, 16, 17],
  [18, 19, 20, 22],
];
const trackOf = (i) => pathwayOrder.findIndex((ids) => ids.includes(i));
const courseIds = (track) => pathwayOrder[track];
const skillOrder = pathwayOrder.flat();
const pathwayXP = (profile) =>
  Object.keys(profile.pathways?.passed || {}).length * 100 +
  Object.keys(profile.pathways?.taught || {}).length * 25;
const courseCount = () => Object.keys(state.pathways?.passed || {}).length;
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
const wordNotices = [
  { title: "Reef survey", filename: "Fieldwork.docx", sentence: "Meet at the lab at 9 am." },
  { title: "Weather journal", filename: "Weather.docx", sentence: "Bring a pencil on Tuesday." },
  { title: "Ocean wildlife", filename: "Oceans.docx", sentence: "Join us in Room 8 at lunch." },
];
function noticeFile({ filename, sentence }) {
  return {
    name: filename,
    p: "docs",
    notice: true,
    content: "Class notice\n" + sentence,
    rich: "Class notice<div>" + esc(sentence) + "</div>",
  };
}
function wordTasks(test, variant = 0, run) {
  const brief = { ...wordNotices[variant] };
  if (!test && !variant) brief.title = "Science report";
  const { title, filename } = brief;
  // A learner already formatting or saving the old report can finish that text.
  const doc = run?.files?.find((f) => f.id === 0);
  if (run?.step && !doc?.notice && (!variant || doc?.name === filename))
    brief.sentence = [
      test ? "We spotted a turtle." : "The seeds grew quickly.",
      "Clouds covered the sky.",
      "We saw a dolphin.",
    ][variant];
  const { sentence } = brief;
  const matchText = (text) => text === title + "\n" + sentence;
  const body = "<div>" + esc(sentence) + "</div>";
  const formatted = "<b>" + esc(title) + "</b>" + body;
  const returnToWord = () => {
    if (pc.word?.id !== 0) openWord(0, true);
    else {
      wordReturn();
      showApp("office");
    }
  };
  const base = {
    kind: "skill",
    word: true,
    brief,
    where: () => r.loc,
    focus: "#observation",
  };
  const matches = () => pc.word?.id === 0 && matchText(pc.word.text);
  return [
    {
      ...base,
      title: "Update the notice",
      body: `Change only the first line to <b>${title}</b>. Keep the message underneath exactly as it is.`,
      tip: "Drag across just the first line, or click in the document and press Ctrl + Home then Shift + End. Type the new heading.",
      ok: matches,
      async show({ click, show }) {
        returnToWord();
        const ed = $("#observation");
        ed.innerHTML = noticeFile(brief).rich;
        await click("#observation", "Click inside the notice.", () => {});
        await show("Move to the start of the notice.", ["Ctrl", "Home"]);
        ed.innerHTML = '<span class="selectedHeading">Class notice</span>' + body;
        await show("Select just the first line.", ["Shift", "End"]);
        ed.innerHTML = esc(title) + body;
        wordChanged();
        await show("Type " + title + ". The message stays the same.");
      },
    },
    {
      ...base,
      title: "Format the title",
      body: "Make only the title <b>bold</b>. Keep the second line in regular text.",
      tip: "Select just the first line. Press Ctrl + B or choose Bold on Home.",
      focus: '.wordRibbon [data-command="bold"]',
      ok: () => matches() && hasBoldTitle(pc.word.rich, title),
      async show({ click, show }) {
        returnToWord();
        wordTab("Home");
        await click("#observation", "Select the title.", () => {});
        $("#observation").innerHTML =
          "<span class='selectedHeading'>" +
          esc(title) +
          "</span>" + body;
        await show("Select only the title. Leave the second line alone.", [
          "Shift",
          "End",
        ]);
        await click('.wordRibbon [data-command="bold"]', "Choose Bold.", () => {
          $("#observation").innerHTML = formatted;
          wordChanged();
        });
      },
    },
    {
      ...base,
      title: "Save your document",
      body: `Save <b>${filename}</b> with only the heading bold and the original message unchanged.`,
      tip: "Click the Save icon at the top of Word or press Ctrl + S.",
      focus: "#saveDoc",
      ok: () => matchText(file(0)?.content) && hasBoldTitle(file(0).rich, title),
      async show({ click }) {
        returnToWord();
        $("#observation").innerHTML = formatted;
        wordChanged();
        await click("#saveDoc", "Save your changes.", () => saveReport());
      },
    },
  ];
}
function headingFormatting(rich, title) {
  const root = document.createElement("div");
  root.innerHTML = safeDocument({ rich });
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let offset = 0,
    regularTitle = false,
    boldBody = false;
  const length = title.replace(/\s/g, "").length;
  for (let node; (node = walker.nextNode());) {
    const bold = !!node.parentElement.closest("strong,b,h2,h3");
    for (const c of node.data.replace(/\s/g, "")) {
      if (offset++ < length) {
        if (!bold) regularTitle = true;
      } else if (bold) boldBody = true;
    }
  }
  return { complete: offset >= length && !regularTitle, boldBody };
}
function hasBoldTitle(rich, title) {
  const fmt = headingFormatting(rich, title);
  return fmt.complete && !fmt.boldBody;
}
function reportAdvice(s) {
  const { title, sentence } = s.brief;
  const lines = pc.word.text.split("\n");
  if (lines[1] !== sentence || lines.length !== 2)
    return "Use Undo (Ctrl + Z) or restore the original second line exactly. It should say “" + sentence + "”";
  if (lines[0] !== title)
    return "Select only the first line by dragging or pressing Ctrl + Home then Shift + End. Type “" + title + "”";
  if (r.step === 0) return "";
  const fmt = headingFormatting(pc.word.rich, title);
  if (fmt.boldBody)
    return (
      (fmt.complete ? "The title is already bold. " : "") +
      "Select the second line and turn Bold off with Ctrl + B. Keep only the title bold."
    );
  if (!fmt.complete)
    return "Select just the first line. Press Ctrl + B or choose Bold on Home.";
  return "";
}
function courseSteps(i, mode, run) {
  const test = mode !== "learn",
    subject = test ? "English" : "Science",
    id = test ? (i === 4 ? (run?.cloudId ?? 2) : 2) : 0;
  const target = test ? "English Review.docx" : "Volcano Report.docx";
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
  const doc = () => folder(schoolFolder(), subject);
  const newSubject = () => make(schoolFolder, "Documents → Year 7", subject);
  const checkFile = () => ({
    title: "Find the cloud copy",
    body: `Open <b>OneDrive</b> and select the copy of <b>${sample[id]}</b>.`,
    kind: "skill",
    where: "cloud",
    tip: "In File Explorer, click OneDrive on the left. Click your saved file once.",
    focus: () =>
      r.loc === "cloud"
        ? at(r.files.find((f) => f.source === id)?.id)
        : side("cloud"),
    ok: () =>
      r.loc === "cloud" &&
      sel.length === 1 &&
      file(sel[0])?.source === id &&
      pc.active === "win",
    async show({ navigate, mark }) {
      showApp("win");
      await navigate("cloud");
      await mark([r.files.find((f) => f.source === id).id]);
    },
  });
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
    case 3:
      return [
        make("docs", "Documents", "Year 7"),
        newSubject(),
        goal(
          renameTask(id, target, "A clear name helps you find work later."),
          "Rename " +
            sample[id] +
            " to " +
            target +
            " in Downloads. Keep .docx so Windows recognises the Word file.",
        ),
        {
          ...move(
            [id],
            doc,
            subject,
            "Cut and paste",
            "Cut the renamed file. Go to Documents, open the subject folder and paste.",
          ),
          body:
            "Move <b>" +
            target +
            "</b> into <b>Documents → Year 7 → " +
            subject +
            "</b>.",
        },
      ];
    case 4:
      return [
        copy([id], "cloud", "OneDrive"),
        checkFile(),
        ...workshopSteps("cloud", test, false, 0, id),
      ];
    case 5: {
      // Complete an older Cells download in place. For a new attempt use
      // the resource chosen in the portal, including any independent retry.
      const legacy = run?.files?.some(f => f.id === 9 && f.name === "Cells.pdf");
      const resource = legacy ? null : portalResource(run?.portalVariant);
      const worksheet = resource?.file || "Cells.pdf";
      const destination = test ? "Documents" : "Desktop";
      const instruction = `Open <b>Microsoft Edge</b>. Download <b>${worksheet}</b> from the school portal and select it in Downloads.`;
      return [
        {
          ...download, resource, worksheet, destination,
          title: "Download your resource",
          body: instruction, objective: instruction,
          tip: `In Edge, choose ${worksheet}. Click Show in folder to select it in Downloads.`,
        },
        {
          ...move([9], test ? "docs" : "desktop", destination),
          resource, worksheet, destination,
          body: `Move <b>${worksheet}</b> into <b>${destination}</b>.`,
        },
      ];
    }
    case 6:
      return assignmentSteps().map((s, j) =>
        goal(
          s,
          [
            "New assignment · Open Edge and get Field Notes.docx. Keep a Word copy and submit only the PDF.",
            "Open Field Notes.docx from Edge or Downloads.",
            "Use Save As to save Reef Report in OneDrive. Leave the blank template in Downloads.",
            "Type just the word Turtle under Observation. Save your change.",
            "Publish Reef Report.pdf to OneDrive. A PDF keeps the layout for your teacher. Keep your editable Word file too.",
            "Return to the assignment in Edge. Attach your PDF. Attaching it makes a draft.",
            "Submit the draft with Reef Report.pdf attached. Check the complete filename first.",
            "Verify the exact filename and the Submitted status on the receipt.",
          ][j],
        ),
      );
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
    case 10:
      return wordTasks(test, 0, run);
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
  if (i === 10) Object.assign(files[0], noticeFile(wordNotices[0]));
  if ([7, 8].includes(i)) Object.assign(files[5], { p: "bin", prev: "down" });
  if (i === 8) Object.assign(files[5], { name: "Map Notes.txt", prev: "docs" });
  return {
    loc: i === 1 ? "home" : [0, 3, 8, 18].includes(i) ? "docs" : "down",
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
  } else if (task.word) {
    const { title, sentence } = task.brief;
    base.wordDraft = {
      text: title + "\n" + sentence,
      rich: esc(title) + "<div>" + esc(sentence) + "</div>",
    };
  } else if (task.kind === "assignment") {
    base.phase = task.phase;
    for (const id of [90, 91, 92].slice(0, Math.ceil(task.phase / 2))) {
      const item = structuredClone(file(id));
      if (task.phase === 3 && id === 91) item.content = item.rich = "";
      base.files.push(item);
    }
    if (task.phase >= 6) base.attachment = 92;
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
  } else if (task.kind === "new" && schoolFolder()) {
    base.files.push(structuredClone(file(schoolFolder())));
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
  $("footer .helpNote").textContent = taskHelpNote();
  if (!$("#restoreTabs")) $("#feedback").textContent = "";
  save();
}
function taskHelpNote() {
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
  drawAssignment();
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
  if (s.word) {
    const firstOpen = !pc.tabs.length && !pc.word;
    // Migrate untouched templates only. Preserve edits, including unfinished drafts.
    if (firstOpen && file(0) && !file(0).notice) {
      const doc = file(0);
      if (doc.name === sample[0]) doc.name = s.brief.filename;
      const placeholders = [
        "Add your report title here",
        "How do sea animals live?",
        "How do clouds form?",
      ];
      if (!r.step && (!doc.content || placeholders.includes(doc.content)))
        Object.assign(doc, noticeFile(s.brief));
    }
    if (firstOpen) web.open("browser", "brief");
    if (pc.word?.id !== 0) {
      openWord(0, true);
      if (r.wordDraft) {
        if (
          !file(0).notice && r.step > 0 &&
          studyText(r.wordDraft.text) === studyText(s.brief.title)
        ) {
          r.wordDraft.text += "\n" + s.brief.sentence;
          r.wordDraft.rich =
            safeDocument(r.wordDraft) + "<div>" + s.brief.sentence + "</div>";
        }
        Object.assign(pc.word, {
          text: String(r.wordDraft.text),
          rich: safeDocument(r.wordDraft),
          dirty: true,
        });
        $("#observation").innerHTML = pc.word.rich;
        wordReturn();
      }
    }
    showApp("office");
    if (firstOpen && desk.clientWidth >= 650) {
      pc.layout.ratio = 0.39;
      wm.place("browser", "left");
      wm.place("office", "right");
    }
  }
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
    $("footer .reset").textContent = "Back to practice";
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
  if (r.review?.total) return completeTaskCheck();
  if (r.review && r.helpStep === r.step) r.review.pending.push(r.review.start);
  delete r.helpStep;
  if (r.step + 1 === activity.steps.length && r.review?.pending.length) {
    const { taught } = progressBook();
    const earned = !taught[activity.i];
    taught[activity.i] = true;
    r.review.courseFiles = structuredClone(r.files);
    r.review.total = r.review.pending.length;
    delete r.review.start;
    openTaskCheck();
    success(earned ? "Practice complete · +25 XP" : "Practice complete!");
    return;
  }
  r.step++;
  if (s.app === "offline" && r.connected && activity.steps[r.step]?.network)
    r.step++;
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

const assignmentInfo = [
  [
    "Get the template",
    "Open <b>Edge</b> and download <b>Field Notes.docx</b>.",
    "Download the editable DOCX from the portal. Click Show in folder to find it.",
    "#tasks [title='Microsoft Edge']",
  ],
  [
    "Open the worksheet",
    "Open <b>Field Notes.docx</b> from Downloads.",
    "In Edge, click Show in folder. In Downloads, double-click Field Notes or select it and press Enter.",
    ".files [data-id='90']",
  ],
  [
    "Protect the original",
    "Use <b>Save As</b> in OneDrive. Type <b>Reef Report</b> and keep the .docx ending.",
    "Select File → Save As → Browse. Choose OneDrive and name your copy Reef Report. This keeps the template blank.",
    "#wordFile",
  ],
  [
    "Finish your report",
    "Type <b>Coral</b> in the observation box. Save your changes.",
    "Click Save in Word to update the open file.",
    "#observation",
  ],
  [
    "Export a PDF",
    "Export <b>Reef Report.pdf</b> to OneDrive for your teacher.",
    "Choose File → Export → Create PDF/XPS. Publish to OneDrive. A PDF keeps the page layout.",
    "#wordFile",
  ],
  [
    "Upload the right copy",
    "Return to <b>Edge</b>. Attach <b>Reef Report.pdf</b> from OneDrive.",
    "Click Attach file, choose OneDrive, select the PDF and click Open. Then check its name.",
    "#tasks [title='Microsoft Edge']",
  ],
  [
    "Hand it in",
    "Find the draft with <b>Reef Report.pdf</b> attached, then press its <b>Submit</b> button.",
    "Uploading is only the first part. Look for a submission receipt.",
    "#handIn",
  ],
  [
    "Check the receipt",
    "Read the <b>receipt</b>. Which filename and status does it confirm?",
    "Check the whole filename, including .pdf. Make sure the portal says Submitted, not Draft.",
    "#confirmReceipt",
  ],
];
function assignmentSteps() {
  return assignmentInfo.map(([title, body, tip, focus], i) => ({
    title,
    body,
    tip,
    focus,
    method: [
      "Download",
      "File Explorer",
      "Save As",
      "Save",
      "Export",
      "Upload",
      "Submit",
      "Receipt",
    ][i],
    kind: "assignment",
    phase: i,
    where: () => r.loc,
    ok: () => r.phase > i,
  }));
}
function phase() {
  return current()?.kind === "assignment" ? current().phase : -1;
}
function progressAssignment() {
  clearCue();
  if (!demo) $("#publishNotice")?.remove();
  r.phase = (r.phase || 0) + 1;
  if (demo) drawAssignment(r.phase === 8 ? -1 : r.phase);
  else advance();
}
