// Only completed practice files cross skill boundaries. Challenge data and
// quick-check examples are isolated so that old answers cannot pass new tasks.
function keepCourseFiles(i, files) {
  if (![2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 14, 17, 19].includes(i)) return;
  const book = progressBook();
  const shelf = (book.shelf ??= {});
  const roots = files.filter(
    (f) => !f.inherited && !f.pendingName && !["down", "bin"].includes(f.p),
  );
  shelf[i] = structuredClone(
    roots.filter(
      (f) => typeof f.p === "string" || roots.some((d) => d.id === f.p),
    ),
  );
}
function coursePC(i) {
  const run = freshPC(i);
  const book = progressBook();
  if ([8, 9, 17, 18, 19, 20].includes(i)) run.freshSet = true;
  if ([8, 18].includes(i)) return run;
  let next = 5000;
  for (const [source, items] of Object.entries(book.shelf || {})) {
    if (Number(source) === i) continue;
    const map = new Map(items.map((f) => [f.id, next++]));
    for (const original of items) {
      // Migrate old project shelves in memory, leaving browser saves intact.
      const item =
        original.lessonDoc &&
        /^Clubs\.(xlsx|pptx)$/.test(original.name) &&
        ["17", "19"].includes(source)
          ? {
              ...original,
              name:
                (source === "19" ? "Corrected " : "Challenge ") + original.name,
            }
          : original;
      const p = map.get(item.p) ?? item.p;
      if (typeof p === "number" && !items.some((d) => map.get(d.id) === p))
        continue;
      if (
        run.files.some(
          (f) => f.p === p && studyText(f.name) === studyText(item.name),
        )
      )
        continue;
      // Workshop files are supplied by the current task when it needs them.
      if (
        item.lessonDoc &&
        [11, 12, 14, 17, 19].includes(i) &&
        !(i === 12 && source === "11" && item.name === "Clubs.xlsx")
      )
        continue;
      const f = {
        ...structuredClone(item),
        id: map.get(item.id),
        p,
        inherited: true,
      };
      delete f.source;
      run.files.push(f);
    }
  }
  // Keep the original file out of Downloads after it has been moved.
  // Some later challenges and their checks deliberately use a fresh set.
  if (!run.freshSet && i > 3 && book.shelf?.[3]?.some((f) => f.id === 2))
    run.files = run.files.filter((f) => f.id !== 2);
  // Freeze the approved resource for this run, including a reload mid-download.
  if (i === 5) run.portalVariant = book.bridge?.["portal-file"]?.variant || 0;
  if (i === 4) run.cloudId = run.files.some((f) => f.id === 2) ? 2 : 7;
  return run;
}

function independentFeedback(s, title, msg) {
  if (title === "Keep Explorer running")
    return "The × closes an app. Minimise hides it while it keeps running.";
  if (s.kind === "select")
    return sel.length > s.ids.length
      ? "Shift selects a range, including the files in between. These files are separate."
      : "Check the highlighted filenames. A plain click starts a new selection.";
  if (s.kind === "search" && sel.includes(s.id ?? 6))
    return "You found it by sight. This step checks that you can use Search Downloads.";
  if (s.kind === "assignment" && s.phase === 3)
    return "Enter just the animal name in the observation box, then save.";
  if (title === "Wrong destination") return msg;
  if (title === "Check your location" && s.kind === "new") return msg;
  if (title === "Check your location")
    return (
      "Check the folder path above your files. You’re in " + name(r.loc) + "."
    );
  if (
    title === "Check the name" ||
    title === "Check the network" ||
    title === "Move the group together"
  )
    return msg;
  if (s.app && s.app !== "password" && title === "Check your work")
    return workshopProblem(s);
  if (
    msg &&
    msg !== s.tip &&
    msg !== s.body &&
    !msg.includes("<") &&
    msg.length < 170
  )
    return msg;
  if (s.kind === "boot")
    return "Check whether File Explorer is visible or just running on the taskbar.";
  return (
    (title && title !== "Try again" ? title + ". " : "") +
    "Check the current goal."
  );
}

function volumeAdvice(s) {
  return (
    "You’re at " +
    r.loudness +
    "%. Move the slider " +
    (r.loudness > s.volumeTarget ? "left" : "right") +
    " towards " +
    s.volumeTarget +
    "%, or use the arrow keys."
  );
}
function courseAdvice(s) {
  const cue = (target, text) => ({ target, text });
  if (s.multi || s.app === "password") return;
  if (s.word) {
    if (pc.active !== "office" || pc.word?.id !== 0) {
      if (!pc.word || pc.word.id !== 0)
        return cue(
          explorerTask,
          "Open " + s.brief.filename + " from Documents in File Explorer.",
        );
      return cue(
        wordTask,
        "Click the blue W on the taskbar to return to " +
          s.brief.filename +
          ".",
      );
    }
    if ($(".backstage"))
      return cue(
        ".backstage button",
        "Close the File menu with Esc to return to your document.",
      );
    const detail = reportAdvice(s);
    if (detail) return cue("#observation", detail);
    if (r.step === 2)
      return cue(
        "#saveDoc",
        "The formatting is ready. Choose Save or press Ctrl + S to save your document.",
      );
  }
  if (s.network) {
    if ($("#flyout").hidden) return cue("#tray", s.tip);
    if (s.volumeTarget != null && $("#volume"))
      return cue("#volume", volumeAdvice(s));
    if (s.wifi && $("#wifiList"))
      return cue(
        "#wifiList",
        "Choose the arrow beside Wi-Fi to see the networks.",
      );
    if (!s.wifi && !$("#volume") && $("#chooseCampus"))
      return cue(
        "#flyout button",
        "Go back to Quick Settings with the left arrow to find the volume slider.",
      );
    if (s.wifi && $("#connectWifi"))
      return cue("#connectWifi", "Choose Connect under " + s.wifi + ".");
    if (s.wifi && $("#chooseCampus"))
      return cue(
        "#chooseCampus",
        "Choose the secured network called " + s.wifi + ".",
      );
  }
  if (s.app === "cloud") {
    if (pc.active !== "win")
      return cue(explorerTask, "Return to File Explorer to check your file.");
    if (r.loc !== "cloud")
      return cue(
        side("cloud"),
        "Open OneDrive on the left to see the sync status.",
      );
    if (query)
      return cue(
        ".search input",
        "Clear the search to see your OneDrive files.",
      );
    return cue(resolve(s.focus), s.tip);
  }
  if (s.app) {
    if (isSchoolWeb(s)) {
      if (pc.active !== "browser" || !$("#browser .schoolWeb"))
        return cue(
          edgeTask,
          "Return to the school page using Microsoft Edge on the taskbar.",
        );
    } else if (pc.active !== "studio" || $("#studio").hidden)
      return cue(
        studioTask,
        "Click " +
          appNames[s.app][0] +
          " on the taskbar to bring your work back.",
      );
    return workshopAdvice(s);
  }
  if (
    s.title === "Find the cloud copy" &&
    pc.active === "win" &&
    r.loc === "cloud"
  )
    return cue(
      resolve(s.focus),
      "You’re in OneDrive. Click your copy once to select it.",
    );
  if (s.kind === "new" && r.loc === resolve(s.where)) {
    if ($(".files input"))
      return cue(".files input", "Type " + s.wanted + " and press Enter.");
    if (s.acceptName && menu.hidden)
      return cue(
        s.focus,
        "Create " + s.wanted + " here in Documents with New → Folder.",
      );
  }
  if (
    s.kind === "copy" &&
    s.ids.length === 1 &&
    r.loc !== resolve(s.where) &&
    !clip?.ids.length &&
    pc.active === "win" &&
    !win.hidden
  ) {
    const path = paths(resolve(s.where));
    return cue(
      side(path[0]),
      name(s.ids[0]) +
        " is in " +
        path.map(name).join(" → ") +
        ". Select it there, then choose Copy.",
    );
  }
  if (
    s.kind === "move" &&
    s.archive &&
    r.loc === "down" &&
    !clip?.ids.length &&
    sel.length !== s.missing().length
  )
    return cue(
      s.missing().map(at).join(","),
      "Move " +
        s.missing().map(name).join(", ") +
        " into " +
        name(resolve(s.dest)) +
        ". Ctrl-click to group them.",
    );
}

function archiveFolder(j) {
  const remaining = () => subjects.filter((n) => !folder("docs", n));
  const s = make("docs", "Documents", subjects[j]);
  return {
    ...s,
    title: "Build your subject folders",
    get wanted() {
      return remaining()[0] || subjects[j];
    },
    get body() {
      return (
        "In Documents, create three folders in any order.<br>" +
        subjects.map((n) => (folder("docs", n) ? "✓ " : "○ ") + n).join(" · ")
      );
    },
    acceptName: (n) => remaining().some((v) => studyText(v) === studyText(n)),
    ok: () => remaining().length <= 2 - j,
  };
}
function archiveGroup(j) {
  // Count completed subjects. The pupil can start with any group or work
  // through the files one at a time without a fixed sorting sequence.
  const ids = Array.from({ length: 9 }, (_, n) => n);
  const destFor = (id) => folder("docs", subjects[id % 3]);
  const pending = (k) =>
    [k, k + 3, k + 6].filter((id) => !moved(id, destFor(id)));
  const remaining = () => ids.filter((id) => !moved(id, destFor(id)));
  const chosen = () => {
    const left = remaining();
    return (
      ((clip?.ids || sel).find((id) => left.includes(id)) ?? left[0] ?? 0) % 3
    );
  };
  const counts = () =>
    subjects
      .map((label, k) => label + " " + (3 - pending(k).length) + "/3")
      .join(" · ");
  return {
    kind: "move",
    archive: true,
    method: "Cut and paste",
    title: "Organise the downloads",
    get body() {
      return (
        "Move the nine files from Downloads into the subject folders in Documents. Use the filenames to decide. Work in any order.<br><b id='sortedCount'>" +
        counts() +
        "</b>"
      );
    },
    tip: "Group files for the same subject with Ctrl, cut them, then paste in the subject folder.",
    ids,
    remaining,
    counts,
    destFor,
    dest: () => destFor(chosen()),
    where: () => "down",
    focus: () => at(pending(chosen())[0]),
    missing: () => pending(chosen()),
    ok: () => subjects.filter((_, k) => !pending(k).length).length > j,
  };
}

function backupSummary(i, files) {
  if (![8, 18].includes(i)) return "";
  const source = files.find((f) => f.id === (i === 8 ? 6 : 0));
  const folder = files.find((f) => f.dir && f.id === source?.p);
  const copy = files.find((f) => f.p === "cloud" && f.source === source?.id);
  if (!folder || !copy) return "";
  return (
    "<p>✓ " +
    esc(source.name) +
    " is in Documents → " +
    esc(folder.name) +
    "<br>✓ OneDrive copy synced on your practice PC</p>"
  );
}
