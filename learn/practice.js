// One local save per browser profile. Reuse the original Guest practice slot.
// No account lookup, credentials, remote writes or personal certificate names.
const practice = (() => {
  const key = "ctrlAcademyWeek";
  const fresh = () => ({ m: 0, runs: [], earned: [], pathVersion: 1, windowTasks: 2 });
  const preferences = [
    "muted",
    "volume",
    "mistakes",
    "read",
    "large",
    "contrast",
    "reduced",
    "hints",
    "showKeys",
    "details",
    "demoSpeed",
  ];
  const messages = {
    saved:
      "Progress saves automatically. Use the same device and browser profile next time.",
    blocked:
      "This browser can’t save your progress. Keep this tab open to continue.",
    invalid:
      "This browser’s save couldn’t be read. To protect it, new work won’t save until you reset progress in Settings.",
    changed:
      "Progress changed in another tab. Reload to use the latest save. This tab won’t overwrite it.",
  };
  let status,
    last,
    resetting = false;
  function statusText() {
    return messages[status];
  }
  function report(next) {
    if (status === next) return;
    status = next;
    const ok = next === "saved";
    const bar = $("#autosave");
    bar.hidden = false;
    bar.title = statusText();
    bar.setAttribute("aria-label", bar.title);
    bar.dataset.state = ok ? "saved" : "error";
    bar.innerHTML =
      icon(ok ? "CheckCircle2" : "CircleHelp", 16) +
      "<span>" +
      (ok ? "Progress saved" : "Unsaved") +
      "</span>";
    $("#storage").hidden = ok;
    $("#storage").textContent = ok ? "" : bar.title;
    for (const el of document.querySelectorAll(
      "#saveNote, #progressNote, [data-shop-save]",
    ))
      el.textContent = bar.title;
  }
  function write(data) {
    try {
      // A second tab must never silently undo a reset or overwrite newer work.
      const current = localStorage.getItem(key);
      if (current !== last) {
        report("changed");
        return false;
      }
      const serial = JSON.stringify(data);
      if (serial !== last) localStorage.setItem(key, serial);
      last = serial;
      report("saved");
      return true;
    } catch {
      report("blocked");
      return false;
    }
  }
  function save() {
    if (resetting || demo || status === "changed" || status === "invalid")
      return;
    if (pc && current()?.multi) rememberMulti();
    write(state);
  }
  function applyPreferences() {
    document.body.classList.toggle("lowMotion", !!state.reduced);
    document.body.classList.toggle("bigText", !!state.large);
    document.body.classList.toggle("contrast", !!state.contrast);
    applyCoachLayout();
    showKeys = state.showKeys !== false;
  }
  function start() {
    state = fresh();
    try {
      last = localStorage.getItem(key);
    } catch {
      report("blocked");
    }
    if (last !== undefined) {
      if (last !== null) {
        try {
          const stored = JSON.parse(last);
          migrateStudios(stored?.pathways);
          validateState(stored);
          if (!stored.windowTasks) {
            migrateWindowTasks(stored.pathways);
            stored.windowTasks = 2;
          }
          // A damaged optional reward field should never block lesson recovery.
          for (const field of ["wishes", "setups"])
            if (!Array.isArray(stored[field])) delete stored[field];
          if (
            !stored.gear ||
            typeof stored.gear !== "object" ||
            Array.isArray(stored.gear)
          )
            delete stored.gear;
          state = stored;
        } catch {
          report("invalid");
        }
      }
      migrateProfile();
      save();
    }
    applyPreferences();
    academy.home(window.location?.hash === "#community" ? "community" : "home");
    window.addEventListener("storage", (event) => {
      if ((event.key === key || event.key === null) && event.newValue !== last)
        report("changed");
    });
    window.addEventListener("pagehide", () => {
      if (!resetting && !demo && !$("main").hidden) {
        rememberExplorer();
        save();
      }
    });
  }

  function settings() {
    if (demo) return;
    window.speechSynthesis?.cancel();
    const option = (name, label, defaultOn = false) =>
      `<label>${label}<input type="checkbox" data-pref="${name}" ${(state[name] ?? defaultOn) ? "checked" : ""}></label>`;
    modal(
      "Settings",
      `<section id="localSettings">
      <div class="savePanel">
        <b>${icon("Monitor", 19)} Progress in this browser</b>
        <p id="progressNote">${statusText()}</p>
        <p>Anyone using this browser profile shares the same progress. Use made-up details. <a href="https://kkieren999.github.io/ByteQuest/privacy/" target="_blank" rel="noopener noreferrer">Privacy &amp; safety</a></p>
        <div class="saveRow"><span>${courseCount()} skills · ${experience(state)} XP</span>
        <button id="resetProgress">${icon("RotateCcw", 16)} Reset progress</button></div>
      </div>
      <details><summary>${icon("BookOpen")} Learning and accessibility</summary>
        ${option("hints", "Automatic hints", true)}
        ${option("large", "Larger instructions")}
        ${option("contrast", "High contrast")}
        ${option("reduced", "Reduce motion")}
        ${option("showKeys", "Show shortcut keys and clicks", true)}
        <label>Show me speed<select id="speed">${[
          [1.55, "Slow"],
          [1, "Normal"],
          [0.65, "Fast"],
        ]
          .map(
            ([v, label]) =>
              `<option value="${v}" ${v === (state.demoSpeed || 1) ? "selected" : ""}>${label}</option>`,
          )
          .join("")}</select></label>
      </details>
      <details><summary>${icon("Volume2")} Sound and voice</summary>
        <label>Sound effects<input type="checkbox" data-pref="muted" ${state.muted ? "" : "checked"}></label>
        <label><span>Volume <b id="loud">${state.volume ?? 70}%</b></span>
        <input id="profileVolume" type="range" min="0" max="100" value="${state.volume ?? 70}"></label>
        ${option("mistakes", "Mistake sounds", true)}
        ${option("read", "Read instructions aloud")}
        <button id="testSound">Test sound</button><small id="soundNote" role="status"></small>
      </details>
      <button onclick="locker()">${icon("UserRound")} Nickname and avatar ${icon("ChevronRight", 16)}</button>
      <button class="primary" onclick="dialog.close()">Done</button>
    </section>`,
    );
    $("#resetProgress").onclick = confirmReset;
    $("#testSound").onclick = () => {
      $("#soundNote").textContent =
        state.muted || state.volume === 0
          ? "Turn up the volume and enable sound effects."
          : "";
      tone(true);
    };
    $("#localSettings").oninput = ({ target: el }) => {
      const name = el.dataset.pref;
      if (name) state[name] = name === "muted" ? !el.checked : el.checked;
      else if (el.id === "profileVolume") {
        state.volume = Number(el.value);
        $("#loud").textContent = state.volume + "%";
      } else if (el.id === "speed") state.demoSpeed = Number(el.value);
      else return;
      applyPreferences();
      save();
      score();
      $("#soundNote").textContent = "";
      if (state.muted || !state.read) window.speechSynthesis?.cancel();
      if (
        name === "read" &&
        state.read &&
        (state.volume === 0 || !speak({ title: "Byte", body: "Sound check" }))
      )
        $("#soundNote").textContent =
          "Check your volume, sound effects and local English voice.";
    };
  }
  function confirmReset() {
    modal(
      "Reset progress?",
      `<div id="resetNotice">
      <p>This clears <b>all missions, practice tasks and certificates</b>, the full screen warm-up, Open lab files, XP, coins, rewards, your nickname and avatar for everyone using this browser profile.</p>
      <p>Your sound and learning settings stay. Your real school files are safe. <b>You can’t undo this.</b></p>
      <p role="alert" id="resetError" hidden></p>
      <div><button id="cancelReset">Cancel</button><button id="confirmReset">Reset progress</button></div>
    </div>`,
    );
    $("#cancelReset").onclick = settings;
    $("#cancelReset").focus();
    $("#confirmReset").onclick = () => {
      const next = fresh();
      for (const name of preferences)
        if (Object.hasOwn(state, name)) next[name] = state[name];
      if (!write(next)) {
        if (last === undefined && status === "blocked") {
          // Storage is entirely disabled, so only this tab has any progress.
          resetting = true;
          location.reload();
          return;
        }
        $("#resetError").hidden = false;
        $("#resetError").textContent = "Progress wasn’t reset. " + statusText();
        return;
      }
      // Clear open windows, in-memory files and undo history as well.
      resetting = true;
      location.reload();
    };
  }
  // Version 1 had 18 numbered tasks. Validate against the original bounds,
  // then remap the current desktop and each independent retry exactly once.
  function migrateWindowTasks(book) {
    if (!book) return;
    const removed = Object.values(windowExtras);
    const index = n => n - removed.filter(old => old < n).length;
    function remap(pc) {
      if (removed.includes(pc.step)) delete pc.work.resume;
      pc.step = index(pc.step);
      if (removed.includes(pc.helpStep)) delete pc.helpStep;
      else if (Number.isInteger(pc.helpStep)) pc.helpStep = index(pc.helpStep);
    }
    for (const key of ["1test", "1learn"]) {
      const run = book.runs[key];
      if (!run) continue;
      const { review } = run;
      const skip = removed.includes(run.step);
      remap(run);
      if (!review) continue;
      if (review.start) remap(review.start);
      const count = review.pending.length;
      review.pending = review.pending.filter(pc => !removed.includes(pc.step));
      review.pending.forEach(remap);
      if (!review.total) continue;
      // A student whose only remaining rechecks were optional has already
      // demonstrated every required task without help.
      if (!review.pending.length) {
        book.passed[1] = true;
        book.workspacePassed = { ...book.workspacePassed, 1: true };
        delete book.runs[key];
        if (book.last === key) delete book.last;
        continue;
      }
      const steps = courseSteps(1, run.mode);
      review.total = Math.min(steps.length, review.total - count + review.pending.length);
      if (skip) {
        const next = { ...structuredClone(review.pending[0]), review };
        installCheck(next, steps, true);
        book.runs[key] = next;
      }
    }
  }
  function migrateStudios(book) {
    if (!book || typeof book !== "object") return;
    // Obsolete simulated PCs cannot be resumed inside the replacement studios.
    // Keep old passes, XP, certificates and files. Only retire their checkpoints.
    for (const [key, run] of Object.entries(book.runs || {})) {
      if (![3, 4, 5, 6, 17, 19].includes(run?.i) && !projectStudio.handles(run?.i) && !skillProgress.studios[run?.i]) continue;
      delete book.runs[key];
      if (book.last === key) delete book.last;
    }
    if ([3, 6].includes(book.reveal)) delete book.reveal;
    const tasks = book.bridge;
    if (tasks && typeof tasks === "object") {
      if (tasks["portal-safety"]) tasks["account-safety"] ??= tasks["portal-safety"];
      for (const id of ["portal-brief", "portal-file", "portal-calendar", "print-pdf", "portal-safety"])
        delete tasks[id];
    }
    // Old desktop steps do not map to the two new whole-task briefs.
    if (book.challenges && (typeof book.challenges !== "object" || Array.isArray(book.challenges)))
      delete book.challenges;
    for (const id of [17,19]) {
      const entry=book.challenges?.[id];
      if (entry && (typeof entry!=="object" || Array.isArray(entry) ||
          ["credit","runs","seeds"].some(key=>entry[key] && typeof entry[key]!=="object")))
        delete book.challenges[id];
    }
    projectStudio.migrate(book);
    skillProgress.migrate(book);
    if (book.driveStudio && typeof book.driveStudio !== "object") delete book.driveStudio;
  }

  function validateState(s) {
    const reject = () => {
      throw new Error("Invalid practice save");
    };
    if (
      !s ||
      typeof s !== "object" ||
      (s.volume != null &&
        (!Number.isInteger(s.volume) || s.volume < 0 || s.volume > 100))
    )
      reject();
    if (s.demoSpeed != null && ![1, 1.55, 0.65].includes(s.demoSpeed)) reject();
    for (const name of ["spent", "bonus"])
      if (s[name] != null && !Number.isSafeInteger(s[name])) reject();
    for (const name of ["chests", "owned", "traps"])
      if (s[name] != null && !Array.isArray(s[name])) reject();
    if (
      (s.screenSkill != null && !["live", "model"].includes(s.screenSkill)) ||
      !Array.isArray(s.earned) ||
      !Array.isArray(s.runs) ||
      !Number.isInteger(s.m) ||
      s.m < 0 ||
      s.m >= legacyStepCounts.length
    )
      reject();
    if (
      s.earned.length > legacyStepCounts.reduce((a, b) => a + b, 0) ||
      s.earned.some(
        (id) => typeof id !== "string" || !/^\d-\d{1,2}$/.test(id),
      ) ||
      s.runs.length > legacyStepCounts.length
    )
      reject();
    const checkpoints = [];
    if (s.pathways != null) {
      const { passed, taught, runs, awards, diagnostic: d } = s.pathways;
      for (const item of [passed, taught, runs, awards, d])
        if (!item || typeof item !== "object" || Array.isArray(item)) reject();
      const { bridge, started } = s.pathways;
      if (started !== undefined && typeof started !== "boolean") reject();
      if (bridge !== undefined) {
        if (!bridge || typeof bridge !== "object" || Array.isArray(bridge)) reject();
        const ids = new Set(window.bridgeTasks.map(task => task.id));
        for (const [id, entry] of Object.entries(bridge)) {
          if (!ids.has(id) || !entry || typeof entry !== "object" || Array.isArray(entry)) reject();
          for (const key of ["helped", "passed", "needsCheck"])
            if (key in entry && typeof entry[key] !== "boolean") reject();
          if ("variant" in entry && ![0, 1, 2].includes(entry.variant)) reject();
        }
      }
      const skill = (id) =>
        Number.isInteger(id) && id >= 0 && id < catalogue.length;
      if (
        !Number.isInteger(d.index) ||
        d.index < 0 ||
        d.index > 6 ||
        ![d.passed, d.skips].every((a) => Array.isArray(a) && a.every(skill))
      )
        reject();
      for (const records of [passed, taught])
        if (Object.entries(records).some(([i, v]) => !skill(+i) || v !== true))
          reject();
      for (const [key, run] of Object.entries(runs)) {
        if (
          !run ||
          !skill(run.i) ||
          !["diagnostic", "learn", "test"].includes(run.mode) ||
          key !== run.i + run.mode ||
          !run.work ||
          typeof run.work !== "object"
        )
          reject();
        let length = courseSteps(run.i, run.mode).length;
        if (!s.windowTasks && run.i === 1 && run.mode !== "diagnostic")
          length += Object.keys(windowExtras).length;
        if (run.step >= length) reject();
        if (
          run.variant != null &&
          (!run.review?.total || ![1, 2].includes(run.variant))
        )
          reject();
        if (!run.review) continue;
        const { pending, total, start } = run.review;
        if (
          run.mode === "diagnostic" ||
          !Array.isArray(pending) ||
          pending.length > length ||
          new Set(pending.map((p) => p.step)).size !== pending.length
        )
          reject();
        if (total != null) {
          if (
            !Number.isInteger(total) ||
            total < pending.length ||
            total > length ||
            start ||
            pending[0]?.step !== run.step
          )
            reject();
        } else if (
          start?.step !== run.step ||
          pending.some((p) => p.step >= run.step)
        )
          reject();
        // Check stored starting points just like the live simulated desktop.
        for (const p of start ? [...pending, start] : pending) {
          if (
            p.i !== run.i ||
            p.mode !== run.mode ||
            p.step >= length ||
            p.review ||
            p.helpStep != null ||
            !p.work ||
            typeof p.work !== "object"
          )
            reject();
          checkpoints.push(p);
        }
      }
    }
    const extra = [...Object.values(s.pathways?.runs || {}), ...checkpoints];
    for (const [i, run] of [...s.runs, s.lab, ...extra].entries()) {
      if (!run) continue;
      if (
        !Array.isArray(run.files) ||
        !Number.isInteger(run.step) ||
        !Number.isSafeInteger(run.next)
      )
        reject();
      if (
        run.step < 0 ||
        run.step >
          (i > s.runs.length
            ? 40
            : i === s.runs.length
              ? 0
              : legacyStepCounts[i]) ||
        run.files.length > 5000
      )
        reject();
      for (const k of ["phase", "boot", "attachment"])
        if (run[k] != null && !Number.isSafeInteger(run[k])) reject();
      const view = run.explorer;
      if (
        view &&
        (!Array.isArray(view.sel) ||
          typeof view.query !== "string" ||
          !Number.isInteger(view.sort) ||
          view.sort < -1 ||
          view.sort > 3 ||
          (view.clip &&
            (!Array.isArray(view.clip.ids) ||
              !view.clip.ids.every(Number.isSafeInteger) ||
              typeof view.clip.cut !== "boolean")))
      )
        reject();
      if (
        run.recent &&
        (!Array.isArray(run.recent) || !run.recent.every(Number.isSafeInteger))
      )
        reject();
      const ids = new Set(run.files.map((f) => f.id));
      const location = (id) =>
        (typeof id === "string" && Object.hasOwn(places, id)) || ids.has(id);
      if (!location(run.loc)) reject();
      const parents = new Map();
      for (const f of run.files) {
        if (
          !Number.isSafeInteger(f.id) ||
          !location(f.p) ||
          typeof f.name !== "string" ||
          f.name.length > 2048
        )
          reject();
        parents.set(f.id, f.p);
      }
      for (const id of ids) {
        let depth = 0;
        for (let p = id; parents.has(p); p = parents.get(p))
          if (++depth > ids.size) reject();
      }
    }
  }
  function speak(s) {
    if (!state.read || state.muted || demo || !s || !window.speechSynthesis)
      return false;
    const voice = speechSynthesis
      .getVoices()
      .find((v) => v.localService && v.lang.startsWith("en"));
    if (!voice) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(
      s.title + ". " + s.body.replace(/<[^>]+>/g, ""),
    );
    u.voice = voice;
    u.volume = (state.volume ?? 70) / 100;
    speechSynthesis.speak(u);
    return true;
  }
  return { start, save, settings, statusText, speak };
})();
practice.start();
