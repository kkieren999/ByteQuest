// A simulated Windows file tree. Store only known folder IDs and exercise
// flags. No real files, paths, typed names or clipboard contents leave the page.
(() => {
  const subjects = ["Maths", "English", "Science", "Humanities", "Health and PE", "Technologies", "Arts"];
  const terms = [1, 2, 3, 4];
  const tasks = ["year", "subjects", "terms", "rename", "copy", "find", "sync"];
  const names = { od: "OneDrive", year: "2026", down: "Downloads", docs: "Documents", bin: "Recycle Bin" };
  const item = (name, subject, term, title = name) => ({
    name, subject, term, title, target: "s" + subject + "t" + term,
  });
  const downloadSet = [
    item("Fractions.xlsx", 0, 1), item("Poetry.docx", 1, 3),
    item("Ecosystems.pdf", 2, 2), item("Poster.pptx", 6, 4),
  ];
  const extra = [
    item("Water cycle.pdf", 2, 3), item("Coordinates.xlsx", 0, 2),
    item("Speech plan.docx", 1, 4), item("Maps.pptx", 3, 1),
  ];
  const notice = item("Worksheet.docx", 2, 1, "Reef notes.docx");
  const backup = item("Reading log.docx", 1, 2);
  const normal = s => s.trim().toLowerCase().replace(/\s+/g, " ");
  const isSubject = id => /^s\d$/.test(id);
  const isTerm = id => /^s\dt[1-4]$/.test(id);
  function label(id) {
    if (isSubject(id)) return subjects[+id[1]];
    if (isTerm(id)) return "Term " + id[3];
    return names[id];
  }
  function up(id) {
    if (isTerm(id)) return id.slice(0, 2);
    if (isSubject(id)) return "year";
    if (id === "year") return "od";
  }
  function path(id) {
    return up(id) ? [...path(up(id)), id] : [id];
  }
  const validTerms = v => Array.isArray(v) && v.length <= 4 &&
    v.every(n => terms.includes(n)) && new Set(v).size === v.length;
  const validTree = v => Array.isArray(v) && v.length === subjects.length &&
    v.every(folder => folder === null || validTerms(folder));
  const completeTree = v => validTree(v) && v.every(subject => subject?.length === 4);
  function fresh(id) {
    const setup = id === 4;
    // Bring the learner’s actual tree into Downloads. Older saves and isolated
    // teacher samples can start this lesson without a completed studio tree.
    const prior = progressBook().driveStudio?.[4];
    const carry = !setup && prior?.done && completeTree(prior.folders);
    return {
      id, version: 1, done: false, step: 0, total: setup ? tasks.length : 1,
      at: setup ? "od" : "down", year: !setup,
      carry,
      folders: carry ? prior.folders.map(folder => [...folder]) :
        subjects.map(() => setup ? null : [...terms]),
      renamed: false, filed: [], sync: 0, retry: [], variant: 0, helped: false,
    };
  }
  function canResume(r, id) {
    if (r?.version !== 1 || r.id !== id || !validTree(r.folders)) return false;
    const checks = id === 4 ? ["structure","rename","copy","find","sync"] : ["sort"];
    if (!Array.isArray(r.retry) || !r.retry.every(t => checks.includes(t))) return false;
    if (![r.sync,r.step,r.total,r.variant].every(n => Number.isSafeInteger(n) && n >= 0) ||
      r.total !== Math.max(r.step,base.length) + r.retry.length || r.step >= r.total ||
      !Array.isArray(r.filed) || !r.filed.every(i => Number.isInteger(i) && i >= 0 && i < 4)) return false;
    const current = base[r.step] || r.retry[0];
    if (!current || (current === "sync" && r.sync > (r.step >= base.length ? 1 : 2))) return false;
    if (current === "terms" && !r.folders.every(Boolean)) return false;
    if (!["year","subjects","terms","structure"].includes(current) && !completeTree(r.folders)) return false;
    return typeof r.at === "string" && (["od","docs","down"].includes(r.at) ||
      (r.year && r.at === "year") ||
      ((isSubject(r.at) || isTerm(r.at)) && !!r.folders[+r.at[1]]));
  }
  const subjectPath = f => subjects[f.subject] + " › Term " + f.term;
  const fileIcon = filename => {
    const type = { docx: "winWord", pptx: "powerpoint", xlsx: "excel" }[filename.split(".").pop()];
    return type ? img(type) : icon("FileText", 21, "#c0353f");
  };
  const folderIcon = key => img(({ od: "onedrive", down: "down", docs: "docs" })[key] || "folder");
  const tick = good => good ? icon("CheckCircle2", 16, "#00735f") : '<i></i>';

  let pane, run, base, selected, clip, history, feedback, guidance, editor, viewer;
  const get = selector => pane.querySelector(selector);
  const task = () => run.step < base.length ? base[run.step] : run.retry[0];
  const checking = () => run.step >= base.length;
  const filled = n => run.folders[n]?.length === 4;
  const bulk = () => run.folders.every((_, i) => filled(i));
  const active = () => {
    if (!checking()) return { rename: notice, copy: backup, find: notice }[task()];
    const f = extra[run.variant % extra.length];
    return task() === "rename" ? { ...f, name: "Draft." + f.name.split(".").pop() } : f;
  };
  const files = () => task() === "sort" ? (checking() ? [active()] : downloadSet) :
    ["copy", "rename", "find"].includes(task()) ? [active()] : [];
  const source = () => task() === "copy" ? "docs" : "down";
  const fileName = f => task() === "rename" && !run.renamed ? f.name : f.title;
  function entries() {
    const a = run.at, rows = [];
    if (a === "od" && run.year) rows.push("year");
    if (a === "year") run.folders.forEach((v, i) => { if (v) rows.push("s" + i); });
    if (isSubject(a)) rows.push(...run.folders[+a[1]].map(n => a + "t" + n).sort());
    files().forEach((f, i) => {
      const filed = run.filed.includes(i) || task() === "find";
      if ((a === source() && (!filed || task() === "copy")) || (filed && a === f.target))
        rows.push("f" + i);
    });
    // Keep the finished work in the tree while practising the next step.
    if ((run.id === 4 && !checking()) || run.carry) {
      if ((run.carry || run.step > 3) && task() !== "find" && a === notice.target) rows.push("notice");
      if ((run.carry || run.step > 4) && (a === backup.target || a === "docs")) rows.push("backup");
    }
    return rows;
  }
  const isFile = key => /^f\d$/.test(key);
  const fileByKey = key => isFile(key) ? files()[+key[1]] : { notice, backup }[key];
  const rowName = key => fileByKey(key) ? fileName(fileByKey(key)) : label(key);
  function describe() {
    const f = active();
    switch (task()) {
      case "year": return [
        "Start your school year",
        "Create a folder named <b>2026</b> in OneDrive. This is where you’ll keep this year’s schoolwork.",
        "Use the New folder command at the top of File Explorer.",
        "Choose OneDrive, select New folder, type 2026 and press Enter. Double-click a folder to open it.",
      ];
      case "subjects": return [
        "Set up your subjects",
        "Inside <b>OneDrive › 2026</b>, create a folder for each of the seven subjects below.",
        "Open 2026 first. Subject folders should sit beside each other.",
        "Double-click 2026. Use New folder, type the subject and press Enter. Repeat for each remaining subject.",
      ];
      case "terms": return [
        "Organise every term",
        "Inside each subject, create <b>Term 1</b>, <b>Term 2</b>, <b>Term 3</b> and <b>Term 4</b>. You can copy all four folders together.",
        "Make one complete set of term folders. Select all four and copy them into the other subjects.",
        "Open Maths and use New folder for each term. Choose Select all, then Copy. Open English from the left and Paste. Open each remaining subject and Paste again.",
      ];
      case "structure": return [
        "Rebuild a subject folder",
        "A new practice drive needs a <b>2026</b> folder. Inside it, create <b>" + subjects[f.subject] + "</b> and all four term folders. Your school folders are safe.",
        "Start at OneDrive and work one level at a time.",
        "Create 2026 in OneDrive. Open 2026, create " + subjects[f.subject] + ", open that folder and create Term 1, Term 2, Term 3 and Term 4.",
      ];
      case "rename": return [
        "Give the file a useful name",
        "In Downloads, rename <b>" + f.name + "</b> to <b>" + f.title + "</b>. Then move it into <b>OneDrive › 2026 › " + subjectPath(f) + "</b>.",
        "Keep the file extension. Cut moves the original, while Copy leaves it behind.",
        "In Downloads, select the file and choose Rename. Change only the part before the dot, then press Enter. Choose Cut. Open " + subjectPath(f) + " and Paste.",
      ];
      case "copy": return [
        "Keep a cloud copy",
        "Copy <b>" + f.name + "</b> from Documents to <b>OneDrive › 2026 › " + subjectPath(f) + "</b>. Keep the original in Documents.",
        "Use Copy instead of Cut so the original stays in Documents.",
        "Open Documents. Select " + f.name + ", then Copy. Choose " + subjects[f.subject] + " on the left. Open Term " + f.term + " and Paste.",
      ];
      case "find": return [
        "Find it again",
        "Another lesson has started. Find and open <b>" + f.title + "</b> in your OneDrive " + subjects[f.subject] + " folder for Term " + f.term + ".",
        "Use the subject and term to find the correct file.",
        "Open OneDrive, 2026, " + subjects[f.subject] + " and Term " + f.term + ". Double-click " + f.title + " or select it and choose Open.",
      ];
      case "sync": return [
        "Is your work ready?",
        "You’re changing laptops. Read the OneDrive status for <b>" + (checking() ? f.title : notice.title) + "</b>. Decide what to do before leaving this device.",
        "Moving a file into OneDrive starts a sync. Wait for confirmation that it has finished.",
        "If it’s syncing, wait. If sync failed, check your connection and retry. Only switch devices once OneDrive reports Up to date.",
      ];
      case "sort": return [
        "File your downloads",
        "Move each file from <b>Downloads</b> to the right subject and term inside <b>OneDrive › 2026</b>. Leave no copy in Downloads.",
        "Move one file at a time. Use Cut and Paste. Check the whole path at the top before you paste.",
        "In Downloads, select a file and choose Cut. Choose its subject on the left, then open the matching term. Choose Paste. Return to Downloads for the next file.",
      ];
    }
  }
  function say(message, error = false) {
    feedback = { message, error };
    const node = get(".ds-feedback");
    if (node) {
      node.classList.toggle("error", error);
      node.textContent = message;
    }
  }
  const warn = message => say(message, true);
  function persist() {
    if (!run.replay) save();
  }
  function end(success) {
    const id = run.id;
    if (success && !run.replay) {
      run.done = true;
      persist();
    }
    window.speechSynthesis?.cancel();
    pane.close();
    pane.remove();
    pane = null;
    if (success) window.completeDriveSkill(id);
    else window.exitDriveStudio();
  }
  function beginStep() {
    run.at = ({ rename: "down", copy: "docs", sort: "down" })[task()] || "od";
    if (task() === "terms") run.at = "year";
    if (task() === "structure") {
      // Use a temporary empty tree for a new, independent check.
      run.year = false;
      run.folders = subjects.map(() => null);
    }
    if (task() === "sync") run.at = (checking() ? active() : notice).target;
    selected = []; clip = null; history = [];
    guidance = ""; editor = viewer = null;
    run.renamed = run.helped = false;
    run.filed = [];
    run.sync = 0;
  }
  function recordStep(event) {
    if (run.replay) return;
    // One shared check revisits the three folder-building steps together.
    const steps = task() === "structure" ? [0, 1, 2] : [base.indexOf(task())];
    for (const i of steps) skillProgress.record(run.id, i, event);
  }
  function advance() {
    const previous = task();
    recordStep(run.helped ? "retry" : checking() ? "checked" : "pass");
    if (previous === "structure") {
      run.year = true;
      run.folders = subjects.map(() => [...terms]);
    }
    const again = run.helped;
    if (checking()) run.retry.shift();
    if (again) {
      const retry = ["year", "subjects", "terms"].includes(previous) ? "structure" : previous;
      if (!run.retry.includes(retry)) run.retry.push(retry);
    }
    if (checking()) run.variant++;
    run.step++;
    run.total = run.step + Math.max(0, base.length - run.step) + run.retry.length;
    if (!task()) return end(true);
    beginStep();
    say(checking() ? "Now try a fresh example on your own." : "Correct. Next task unlocked.");
    persist();
    render();
    get("h2").focus({ preventScroll: true });
    speak();
  }
  function speak() {
    const [title, body] = describe();
    practice.speak({ title, body });
  }
  function open(id) {
    if (pane || ![4, 5].includes(id) || !unlocked(id)) return;
    const book = progressBook();
    if (!book.driveStudio || typeof book.driveStudio !== "object" || Array.isArray(book.driveStudio))
      book.driveStudio = {};
    const state = book.driveStudio;
    base = id === 4 ? tasks : ["sort"];
    const previous = state[id];
    if (previous?.done === true) run = { ...fresh(id), replay: true };
    else if (canResume(previous, id)) run = previous;
    else run = state[id] = fresh(id);
    selected = []; clip = null; history = []; feedback = null;
    guidance = ""; editor = viewer = null;
    pane = document.createElement("dialog");
    pane.className = "ds-app";
    pane.setAttribute("aria-labelledby", "ds-title");
    pane.oncancel = e => {
      e.preventDefault();
      if (editor || viewer) { editor = viewer = null; render(); }
      else end(false);
    };
    pane.onclick = click;
    pane.onkeydown = keydown;
    pane.ondblclick = e => {
      const row = e.target.closest("[data-row]");
      if (row) openRow(row.dataset.row);
    };
    pane.ondragstart = drag;
    pane.ondragover = e => {
      if (dropKey(e.target)) e.preventDefault();
    };
    pane.ondrop = drop;
    document.body.append(pane);
    render();
    pane.showModal();
    get("h2").focus();
    persist();
    speak();
  }
  function button(command, symbol, title, shortcut = "") {
    return `<button type="button" data-cmd="${command}" title="${title}${shortcut ? " (" + shortcut + ")" : ""}" aria-label="${title}">${icon(symbol, 17)}<span>${title}</span></button>`;
  }
  function pathLink(id, nav = false) {
    return `<button data-go="${id}"${id === run.at ? ' aria-current="location"' : ""} class="${nav && isSubject(id) ? "ds-subject" : ""}">${nav ? folderIcon(id) : ""}${label(id)}</button>`;
  }
  function row(key) {
    const file = fileByKey(key), name = rowName(key);
    const synced = path(run.at)[0] === "od";
    const kind = !file ? "File folder" : { docx:"Word document", xlsx:"Excel worksheet", pptx:"Presentation", pdf:"PDF document" }[name.split(".").pop()];
    const count = isSubject(key) ? run.folders[+key[1]].length + " of 4 terms" : kind;
    return `<button class="ds-row" data-row="${key}" draggable="true" aria-label="${name}" aria-pressed="false"><span>${file ? fileIcon(name) : img("folder")}<b>${name}</b></span>
      <span>${synced ? icon("CheckCircle2", 15, "#11805a") + " Synced" : "On this PC"}</span><span>${count}</span></button>`;
  }
  function syncCard() {
    const f = checking() ? active() : notice;
    const statuses = [
      ["RefreshCw", "#146fc7", "Sync in progress"],
      ["TriangleAlert", "#bb4b13", "Sync failed"],
      ["CheckCircle2", "#087361", "Up to date"],
    ];
    const [mark, colour, text] = statuses[syncIndex()];
    return `<div class="ds-sync">${img("onedrive")}<div class="ds-sync-title">OneDrive · School</div>
      <div class="ds-event">${icon(mark, 22, colour)}<b>${text}</b></div>
      <div>${fileIcon(f.title)} ${f.title}</div>
      <div class="ds-options">
        <button data-sync="2">Switch to the other laptop</button>
        <button data-sync="0">Wait for syncing to finish</button>
        <button data-sync="1">Check the connection and retry</button>
      </div></div>`;
  }
  function syncIndex() {
    const sequence = !checking() ? [0, 1, 2] : run.variant % 2 ? [1, 2] : [0, 2];
    return sequence[run.sync];
  }
  function previewCard() {
    const f = fileByKey(viewer);
    return `<div class="ds-preview">
      <b>${fileIcon(f.title)} ${rowName(viewer)}</b>
      <p>${path(run.at).map(label).join(" › ")}</p>
      <div class="ds-sheet"><strong>${f.title.split(".")[0]}</strong>
      <p>${subjects[f.subject]} · Term ${f.term}</p>
      ${f === notice || f.title === notice.title ? "Reef observations from the class field trip." : "A practice file for the class project."}</div>
      <button data-cmd="dismiss">${task() === "find" && isFile(viewer) ? "Confirm location" : "Close preview"}</button>
    </div>`;
  }
  function editing() {
    const rename = editor === "rename";
    return `<form class="ds-editor">
      ${rename ? fileIcon(active().name) : img("folder")}
      <input id="ds-name" aria-label="${rename ? "File name" : "Folder name"}" autocomplete="off" spellcheck="false" maxlength="60" value="${rename ? active().name : ""}" placeholder="New folder">
      <button type="submit">${rename ? "Rename" : "Create"}</button>
      <button type="button" data-cmd="cancel">Cancel</button></form>`;
  }
  function checklist() {
    if (task() === "sort") return `<div class="ds-jobs">${files().map((f, i) =>
      `<div class="${run.filed.includes(i) ? "ds-ok" : ""}">${tick(run.filed.includes(i))}<div><b>${f.name}</b><small>${subjectPath(f)}</small></div></div>`).join("")}</div>`;
    if (task() === "structure")
      return `<div class="ds-jobs"><div>${tick(run.year)}2026</div><div>${tick(!!run.folders[active().subject])}${subjects[active().subject]}</div><div>${tick(filled(active().subject))}Four term folders</div></div>`;
    if (["subjects", "terms"].includes(task()))
      return `<div class="ds-jobs ds-compact">${subjects.map((name, i) => {
        const termsStep = task() === "terms";
        const ok = termsStep ? filled(i) : !!run.folders[i];
        return `<div class="${ok ? "ds-ok" : ""}">${tick(ok)}${name}${termsStep ? "<small>" + run.folders[i].length + " / 4</small>" : ""}</div>`;
      }).join("")}</div>`;
    if (["rename", "copy"].includes(task())) {
      const f = active();
      return `<div class="ds-route">${fileIcon(f.title)}<b>${f.title}</b><div>OneDrive › 2026 › ${subjectPath(f)}</div></div>`;
    }
    return "";
  }
  function render() {
    const [title, body] = describe(), location = label(run.at);
    const rows = entries(), sync = task() === "sync";
    const count = task() === "sort" ? run.filed.length + " of " + files().length + " filed" : "Task " + (run.step + 1) + " of " + run.total;
    const pct = (run.step + (task() === "sort" ? run.filed.length / files().length : 0)) / run.total;
    const shortcuts = run.folders.map((v,i) => v ? pathLink("s"+i,true) : "").join("");
    pane.dataset.step = task();
    pane.innerHTML = `
      <div class="ds-bar"><div>${img(run.id === 4 ? "onedrive" : "down")}<b id="ds-title">${run.id === 4 ? "OneDrive" : "Downloads"}</b><span>Digital Essentials</span></div>
        <button data-cmd="exit">${icon("X",18)} Exit mission</button></div>
      <div class="ds-layout">
        <div class="ds-window">
          <div class="ds-tabstrip"><span>${folderIcon(run.at)}${location}</span><small>File Explorer · Simulation</small></div>
          <div class="ds-nav">
            ${button("back","ArrowLeft","Back","Alt + ←")}${button("up","ArrowUp","Up","Alt + ↑")}
            <div class="ds-address">${img("explorer")}${path(run.at).map(id => icon("ChevronRight",14) + pathLink(id)).join("")}</div>
          </div>
          <div class="ds-tools">
            ${button("new","FolderPlus","New folder")}
            ${button("cut","Scissors","Cut","Ctrl + X")}${button("copy","Copy","Copy","Ctrl + C")}
            ${button("paste","ClipboardPaste","Paste","Ctrl + V")}
            ${button("rename","TextCursorInput","Rename","F2")}
            ${button("all","CheckSquare","Select all","Ctrl + A")}
            ${button("open","FolderOpen","Open","Enter")}
          </div>
          <div class="ds-files">
            <div class="ds-tree" role="navigation" aria-label="File locations">
              ${pathLink("down", true)}${pathLink("docs", true)}
              <hr>${pathLink("od", true)}
              ${run.year ? pathLink("year", true) : ""}${shortcuts}
            </div>
            <div class="ds-content">
              ${sync ? syncCard() : viewer ? previewCard() : `
                <div class="ds-head"><span>Name ${icon("ArrowUp",12)}</span><span>Status</span><span>Type</span></div>
                ${editor ? editing() : ""}
                <div class="ds-list">${rows.map(row).join("")}</div>
                ${!editor && !rows.length ? '<div class="ds-empty">' + img("folder") + 'This folder is empty.</div>' : ""}`}
            </div>
          </div>
          <div class="ds-foot"><span></span><span></span></div>
        </div>
        <section class="ds-task" aria-label="Mission instructions">
          <div class="ds-tag">${checking() ? "Independent check" : run.replay ? "Replay" : "Your mission"}<span>${count}</span></div>
          <div class="ds-progress"><div style="width:${Math.round(pct*100)}%"></div></div>
          <h2 tabindex="-1">${title}</h2>
          <p>${body}</p>${checklist()}
          <div class="ds-feedback" role="status"></div>
          <div class="ds-help">${button("hint","Lightbulb","Hint")}${button("steps","BookOpen","Show steps")}</div>
          <div class="ds-advice" aria-live="polite"></div>
        </section>
      </div>`;
    if (feedback) say(feedback.message, feedback.error);
    get(".ds-advice").textContent = guidance;
    for (const b of pane.querySelectorAll("[data-go]")) b.disabled = !!(sync || editor || viewer);
    updateSelection();
    if (editor) {
      const input = get("#ds-name");
      get("form").onsubmit = e => { e.preventDefault(); editName(input.value); };
      input.focus();
      input.setSelectionRange(0, editor === "rename" ? input.value.lastIndexOf(".") : input.value.length);
    } else if (pane.open) {
      // Rebuilding the file list removes the focused row. Keep keyboard
      // shortcuts in the simulator after opening a folder or creating a file.
      pane.focus({ preventScroll: true });
    }
  }
  function updateSelection() {
    const locked = !!(task() === "sync" || viewer || editor);
    const any = !!selected.length;
    const disabled = {
      back: !history.length, up: !up(run.at), all: !entries().length,
      open: selected.length !== 1, cut: !any, copy: !any, paste: !clip,
      new: !["year","subjects","terms","structure"].includes(task()),
      rename: task() !== "rename" || run.renamed || selected[0] !== "f0",
    };
    for (const [cmd, off] of Object.entries(disabled)) get('[data-cmd="' + cmd + '"]').disabled = locked || off;
    for (const row of pane.querySelectorAll("[data-row]")) {
      row.setAttribute("aria-pressed", selected.includes(row.dataset.row));
      row.classList.toggle("ds-cut", !!(clip?.cut && clip.from === run.at && clip.keys.includes(row.dataset.row)));
      row.draggable = !locked;
    }
    const foot = get(".ds-foot");
    foot.firstElementChild.textContent = any ? selected.length + " selected" : entries().length + (entries().length === 1 ? " item" : " items");
    foot.lastElementChild.textContent = clip
      ? (clip.cut ? "Cut" : "Copied") + " · " + (clip.keys.length > 1 ? clip.keys.length + " folders" : rowName(clip.keys[0]))
      : "Practice files only";
  }
  function navigate(id, back = false) {
    if (run.at === id || editor || viewer || task() === "sync") return;
    if (!back) history.push(run.at);
    run.at = id;
    selected = [];
    feedback = null;
    persist();
    render();
  }
  function openRow(key) {
    if (editor || viewer || !entries().includes(key)) return;
    if (fileByKey(key)) {
      viewer = key;
      render();
      get('[data-cmd="dismiss"]').focus();
    } else navigate(key);
  }
  function naming(key) {
    if (key === "rename") {
      editor = "rename";
    } else {
      if (task() === "year" && run.at !== "od")
        return warn("Start in OneDrive. The year sits at the top level.");
      if (task() === "subjects" && run.at !== "year")
        return warn("Open 2026 before creating a subject folder.");
      if (task() === "terms" && !isSubject(run.at))
        return warn("Open the subject folder that needs term folders first.");
      if (task() === "structure" &&
          run.at !== (!run.year ? "od" : !run.folders[active().subject] ? "year" : "s" + active().subject))
        return warn("Check the path at the top. Work from the year to the subject, then to terms.");
      editor = "new";
    }
    feedback = null;
    render();
  }
  function editName(raw) {
    const value = normal(raw);
    const invalid = msg => {
      warn(msg);
      get("#ds-name").select();
    };
    if (!value) return invalid("Type a name first.");
    if (editor === "rename") {
      const f = active();
      if (value !== normal(f.title)) {
        const suffix = "." + f.name.split(".").pop();
        return invalid(value.endsWith(suffix)
          ? "Check the new filename in your instructions, including spaces."
          : "Keep the " + suffix + " ending so the right app can open the file.");
      }
      run.renamed = true;
      editor = null;
      selected = ["f0"];
      say("Named correctly. Move this file into its term folder.");
      persist();
      render();
      return;
    }
    if (run.at === "od") {
      if (value !== "2026") return invalid("Use the four digits of this school year, 2026.");
      run.year = true;
    } else if (run.at === "year") {
      const index = subjects.findIndex(s => normal(s) === value);
      if (index < 0 || (task() === "structure" && index !== active().subject))
        return invalid("Use the subject name as written in the task.");
      if (run.folders[index]) return invalid("That subject already has a folder. Try another subject.");
      run.folders[index] = [];
    } else {
      const n = terms.find(term => value === "term " + term);
      if (!n) return invalid("Use the word Term, a space, and a number from 1 to 4.");
      const folder = run.folders[+run.at[1]];
      if (folder.includes(n)) return invalid("This term already exists here. Create the next missing term.");
      folder.push(n);
    }
    editor = null;
    selected = [];
    if (task() === "year" || (task() === "subjects" && run.folders.every(Boolean)) ||
        (task() === "terms" && bulk()) || (task() === "structure" && filled(active().subject)))
      return advance();
    say(isSubject(run.at) && filled(+run.at[1])
      ? "This subject is ready. Select all four terms and copy them to another subject."
      : "Folder created.");
    persist();
    render();
    get('[data-cmd="new"]').focus();
  }
  function capture(cut) {
    if (!selected.length) return;
    if (task() === "terms" && selected.every(isTerm)) {
      if (cut) return warn("Cut would remove these terms. Copy them so both subjects have folders.");
    } else if (["sort", "copy", "rename"].includes(task()) && selected.every(isFile) && run.at === source()) {
      if (task() === "rename" && !run.renamed) return warn("Rename the file before moving it.");
      if (task() === "copy" && cut) return warn("Keep the original in Documents by using Copy.");
      if (task() !== "copy" && !cut) return warn("Copy leaves the original in Downloads. Choose Cut to move it.");
      if (selected.length > 1) return warn("These files go to different folders. Move them one at a time.");
      if (run.filed.includes(+selected[0][1])) return warn("That file is already in the right folder.");
    } else return warn("Check which folders or file you need to select for this task.");
    clip = { from: run.at, keys: [...selected], cut };
    say(cut ? "Ready to move. Open the destination and paste." : "Copied. Navigate to the destination and paste.");
    updateSelection();
    return true;
  }
  function paste(destination) {
    if (!clip) return;
    const first = clip.keys[0];
    if (isTerm(first)) {
      if (!isSubject(destination)) return warn("Open a subject folder before pasting term folders.");
      const folder = run.folders[+destination[1]];
      const toAdd = clip.keys.map(k => +k[3]).filter(t => !folder.includes(t));
      if (!toAdd.length) return warn("Those terms are already in this subject. Choose another subject.");
      folder.push(...toAdd);
      if (bulk()) return advance();
      say(toAdd.length + (toAdd.length === 1 ? " folder" : " folders") + " added to " + label(destination) + ". You can paste again.");
    } else {
      const f = fileByKey(first);
      if (destination !== f.target) {
        if (destination !== "year" && !isSubject(destination) && !isTerm(destination))
          return warn("This file belongs in your school year folder on OneDrive.");
        return warn(isTerm(destination) && destination[1] !== String(f.subject)
          ? "Check the subject in the filing list for " + f.title + "."
          : "Check the subject and term for " + f.title + ". The file is still on your clipboard.");
      }
      run.filed.push(+first[1]);
      if (run.filed.length === files().length) return advance();
      clip = null;
      say("Filed " + f.title + " correctly. Return to Downloads for the next file.");
    }
    selected = [];
    persist();
    render();
  }
  function toggle(key, multiple) {
    selected = multiple ? (selected.includes(key)
      ? selected.filter(k => k !== key)
      : [...selected, key]) : [key];
    updateSelection();
  }
  function dropKey(target) {
    const link = target.closest("[data-go],[data-row]");
    return link?.dataset.go || (link?.dataset.row && !fileByKey(link.dataset.row) ? link.dataset.row : null);
  }
  // Display the simulation's drop target only. Never read the system clipboard.
  function drag(e) {
    const key = e.target.closest("[data-row]")?.dataset.row;
    if (!key || viewer || editor) return e.preventDefault();
    if (!selected.includes(key)) toggle(key, false);
    const cut = task() !== "terms" && task() !== "copy";
    if (!capture(cut)) return e.preventDefault();
    e.dataTransfer.effectAllowed = cut ? "move" : "copy";
    e.dataTransfer.setData("application/x-bytequest", "practice");
  }
  function drop(e) {
    e.preventDefault();
    if (!e.dataTransfer.types.includes("application/x-bytequest") || !clip) return;
    const target = dropKey(e.target);
    if (target) paste(target);
  }
  function act(cmd) {
    if (cmd === "exit") return end(false);
    if (cmd === "steps" || cmd === "hint") {
      run.usedHelp = run.helped = true;
      recordStep("help");
      guidance = describe()[cmd === "hint" ? 2 : 3];
      const advice = get(".ds-advice");
      advice.textContent = guidance + " Then try a fresh example on your own.";
      advice.scrollIntoView({ block: "nearest" });
      practice.speak({ title: describe()[0], body: guidance });
      persist();
      return;
    }
    if (cmd === "dismiss") {
      if (task() === "find" && isFile(viewer) && run.at === active().target) return advance();
      viewer = null;
      render();
      return;
    }
    if (cmd === "cancel") { editor = null; render(); return; }
    if (editor || viewer || task() === "sync" || get('[data-cmd="' + cmd + '"]')?.disabled) return;
    switch (cmd) {
      case "back": return navigate(history.pop(), true);
      case "up": return navigate(up(run.at));
      case "open": return openRow(selected[0]);
      case "new":
      case "rename": return naming(cmd);
      case "cut":
      case "copy": return capture(cmd === "cut");
      case "paste": return paste(run.at);
      case "all": selected = entries(); updateSelection(); break;
    }
  }
  function click(e) {
    const button = e.target.closest("button");
    if (!button || button.disabled) return;
    const { row, go, cmd, sync } = button.dataset;
    if (cmd) act(cmd);
    else if (row && !viewer && !editor) toggle(row, e.ctrlKey || e.metaKey);
    else if (go) navigate(go);
    else if (sync != null) {
      if (+sync !== syncIndex()) return warn("Read the OneDrive status again. Is it finished, still working or showing an error?");
      if (+sync === 2) return advance();
      run.sync++;
      say(+sync === 0 ? "You waited. Check the updated status." : "You restored the connection. Check the status again.");
      persist();
      render();
    }
  }
  function keydown(e) {
    if (viewer || editor || task() === "sync") return;
    const key = e.key.toLowerCase();
    const ctrl = e.ctrlKey || e.metaKey;
    let cmd;
    if (ctrl && e.shiftKey && key === "n") cmd = "new";
    else if (ctrl) cmd = {a:"all", x:"cut", c:"copy", v:"paste"}[key];
    else if (e.altKey) cmd = {arrowup:"up", arrowleft:"back"}[key];
    else if (key === "f2") cmd = "rename";
    else if (key === "enter" && e.target.closest("[data-row]")) {
      selected = [e.target.closest("[data-row]").dataset.row];
      updateSelection();
      cmd = "open";
    }
    if (cmd) {
      e.preventDefault();
      e.stopPropagation();
      act(cmd);
    }
  }
  // The archive and Windows projects use the same folder IDs and ordering
  // as OneDrive. Their practice files cannot damage the learner’s originals.
  function tree() {
    const { folders, carry } = fresh(5);
    return { subjects:[...subjects], folders, carry, label, path, up };
  }
  window.driveStudio = { open, tree };
})();
