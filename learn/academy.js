// Dashboard, skill progression and certificates.
const academy = (() => {
  const hub = $("#hub"),
    labFooter = $("footer").innerHTML;
  let page = "home",
    track = 0;
  const count = (t) => courseIds(t).filter(passedSkill).length;
  const nextTrack = () => trackOf(nextSkill() < 0 ? 18 : nextSkill());
  // Shared illustrations for the pathway cards, skill tabs and awards.
  const emblem = (
    t,
  ) => `<svg class="emblem tier${t}" aria-hidden="true" viewBox="0 0 80 80" fill="none">
    <circle cx="40" cy="40" r="39" fill="var(--wash)"/>
    <path d="M11 24q6 0 6-8 0 8 6 8-6 0-6 7 0-7-6-7M58 58q5 0 5-6 0 6 6 6-6 0-6 6 0-6-5-6" fill="var(--tier)"/>
    <path d="M55 17q5 0 5-6 0 6 6 6-6 0-6 6 0-6-5-6M9 50q5 0 5-6 0 6 6 6-6 0-6 6 0-6-5-6" fill="var(--gold)"/>
    ${
      [
        '<path d="M40 14 61 23V39Q61 54 40 66Q19 54 19 39V23Z" fill="var(--tier)"/><path d="M40 14 61 23V39Q61 54 40 66" fill="var(--deep)"/><path d="m40 26 4 8 9 1-7 7 2 9-8-5-8 5 2-9-7-7 9-1Z" fill="white"/>',
        '<path d="m14 35 12-14h28l12 14-26 29Z" fill="var(--tier)"/><path d="m14 35 26 29 26-29ZM26 21h28L40 35Z" fill="var(--deep)"/><path d="m27 35 13-14 13 14Z" fill="white" opacity=".8"/><path d="m27 35 13 29 13-29Z" fill="var(--tier)"/>',
        '<path d="m17 30 13 8 10-18 10 18 13-8-6 26H23Z" fill="var(--tier)"/><path d="m40 20 10 18 13-8-6 26H40Z" fill="var(--deep)"/><rect x="22" y="54" width="36" height="6" rx="3" fill="var(--tier)"/><g fill="var(--gold)"><circle cx="17" cy="30" r="4"/><circle cx="40" cy="20" r="4"/><circle cx="63" cy="30" r="4"/></g><path d="m40 34 6 8-6 8-6-8Z" fill="white"/>',
      ][t]
    }
  </svg>`;
  function meter(t) {
    const n = count(t),
      length = courseIds(t).length,
      percent = Math.round((n * 100) / length);
    return `<span class="acMeter"><i style="width:${percent}%"></i></span>
      <span class="acRow acCounts"><span>${n} / ${length} skills</span><b>${percent}%</b></span>`;
  }
  const button = (label, action, ic = "ArrowRight", style = "acPrimary") =>
    `<button class="${style}" onclick="${action}">${label}${icon(ic, 17)}</button>`;
  const link = (id, ic, label) =>
    `<button ${page === id ? 'aria-current="page"' : ""} onclick="academy.home('${id}')">${icon(ic, 20)} ${label}</button>`;
  const addedPractice = (i) =>
    [1, 9].includes(i) &&
    passedSkill(i) &&
    !progressBook().workspacePassed?.[i];
  const lessonTag = (i) => {
    const b = progressBook();
    const run = b.runs[i + "test"] || b.runs[i + "learn"];
    if (run?.review?.total) return checksLeft(run);
    if (run) return "In progress";
    if (passedSkill(i)) return icon("CheckCircle2", 16) + " Completed";
    return b.taught[i] ? "Try again" : catalogue[i][2] + " min";
  };
  function checksLeft(run) {
    const n = run.review.pending.length;
    return n === 1 ? "1 check left" : n + " checks left";
  }
  function home(view = "home", chosen = nextTrack(), result = null) {
    if (demo) return;
    wm.reset();
    if ($("#pwNew")) {
      clearPasswordPractice();
      $("#studio").replaceChildren();
    }
    // Clear the fictional key from memory when leaving the practice desktop.
    passwordForge.clear();
    if (view === "pc") return launchScreen(() => startLab());
    if (!$("main").hidden && r && !activity?.finished) {
      rememberExplorer();
      save();
    }
    activity = null;
    lab = false;
    $("footer").innerHTML = labFooter;
    coaching = null;
    page = view;
    track = chosen;
    dialog.close();
    clearCue();
    closePanels();
    window.speechSynthesis?.cancel();
    document.body.classList.remove("playing", "inLab", "details", "inCourse");
    document.body.classList.add("atHome");
    $("header").hidden = $("#awardPage").hidden = $("main").hidden = true;
    $("#awardPage").replaceChildren();
    hub.hidden = false;
    hub.innerHTML = `<div class="acBar"><div class="acWrap">
   <button class="acLogo bqBrand" aria-label="ByteQuest home" onclick="academy.home()"><img class="logo bqMascot" src="assets/mascots/click.png" alt=""><span class="bqWord">Byte<span>Quest</span></span></button>
   ${
     page === "home"
       ? `<div class="acNav acShort" role="navigation" aria-label="ByteQuest navigation">
     ${link("skills", "BookOpen", "Missions")}${link("pc", "Monitor", "Sandbox")}
   </div>
   <button class="acMenu" aria-label="ByteQuest menu" aria-haspopup="dialog" onclick="academy.menu()">
     <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
   </button>`
       : `<div class="acNav" role="navigation" aria-label="ByteQuest navigation">${link("home", "House", "Quest Hub")}${link("skills", "BookOpen", "Missions")}${link("awards", "Trophy", "Achievements")}${link("pc", "Monitor", "Sandbox")}</div>
   <div class="acTools"><button title="Rewards shop" aria-label="Rewards shop" onclick="shop()">${icon("Gift", 20)} <span>ByteShop</span></button><button title="Settings" aria-label="Settings" onclick="practice.settings()">${icon("Settings", 21)}</button></div>`
   }
   </div></div>
   <div class="acWrap acBody">
   ${
     page === "home"
       ? today()
       : `<div class="acRow acTitle">
    <h1>${view === "skills" ? "Your missions" : "Achievements"}</h1>
    <div class="acStats">
      <button onclick="academy.home('awards')" title="See achievements">${icon("Zap", 22)} ${experience(state)} XP</button>
      <button onclick="academy.home('awards')" title="Skills completed">${icon("CheckCircle2", 21)} ${courseCount()} ${courseCount() === 1 ? "skill" : "skills"}</button>
      <button onclick="shop()" title="Spend coins">${coin} <span data-coin-count>${coins()}</span> coins</button>
    </div></div>
    ${page === "skills" ? skills(result) : awards()}`
   }
    <div class="acBottom">${icon("Monitor", 16)}<span id="saveNote" role="status">${practice.statusText()}</span><button onclick="academy.help()">How it works ${icon("CircleHelp", 16)}</button></div>
   </div>`;
    score();
    save();
    scrollTo(0, 0);
    animateIn($(".acBody"));
    if (view === "skills")
      requestAnimationFrame(() => {
        // A newly earned certificate is the final level of this pathway.
        // Leave the next pathway's normal unlock marker for when it is opened.
        if (result?.earned) revealCertificate(trackOf(result.i));
        else revealSkill();
      });
  }
  function menu() {
    modal(
      "ByteQuest menu",
      `
      <button class="choice" onclick="academy.home('awards')">${icon("Trophy")} Achievements · ${experience(state)} XP</button>
      <button class="choice" onclick="academy.basics()">${icon("MousePointer2")} ${state.basicsComplete ? "Replay Computer Basics" : "Computer Basics"}</button>
      <button class="choice" id="acOpenShop">${icon("Gift")} ByteShop · ${coins()} coins</button>
      <button class="choice" onclick="practice.settings()">${icon("Settings")} Settings</button>`,
    );
    // Wait for this dialog to close before the shop attaches its cleanup listener.
    $("#acOpenShop").onclick = () => {
      dialog.addEventListener("close", () => shop(), { once: true });
      dialog.close();
    };
  }
  function enterPC() {
    if (!activity) $("footer").innerHTML = labFooter;
    hub.hidden = true;
    $("header").hidden = false;
    document.body.classList.remove("atHome");
    document.body.classList.toggle("inCourse", !!activity);
    applyCoachLayout();
  }
  function launchScreen(action) {
    enterPC();
    dialog.close();
    if (!state.screenSkill && !state.screenSkipped && $("main").hidden)
      return screenWarmup(action);
    action();
  }
  function homeProgress(t) {
    const ids = courseIds(t);
    return `<button class="acProgress" onclick="academy.home('skills',${t})">
      ${tracks[t]} <span aria-hidden="true">${ids
        .map(
          (id) =>
            `<i class="${passedSkill(id) ? "filled" : ""}"></i>`,
        )
        .join("")}</span>
      <small>${count(t)} of ${ids.length} skills complete</small>${icon("ChevronRight", 18)}
    </button>`;
  }

  function resumeText(run) {
    if (run.review?.total) return checksLeft(run);
    const steps = courseSteps(run.i, run.mode, run);
    const step = steps[run.step];
    return step
      ? `Step ${run.step + 1} of ${steps.length} · ${step.title}`
      : catalogue[run.i][3];
  }

  function today() {
    const b = progressBook(),
      d = b.diagnostic;
    const last = b.runs[b.last];
    // Placement checks can leave a partially completed skill without a last run.
    const next = nextSkill();
    const saved =
      last && last.mode !== "diagnostic" && canLaunch(last.i, last.mode)
        ? last
        : b.runs[next + "test"] || b.runs[next + "learn"];
    const checking = d.started && !d.declined && d.index < 6;
    const i = checking ? d.index : (saved?.i ?? next);
    const fresh =
      !saved && !courseCount() && !d.started && !d.declined;
    const t = i < 0 ? 2 : trackOf(i);
    const name = state.agent
      ? `, <span class="${state.agent.length > 12 ? "acLongName" : ""}">${esc(state.agent)}</span>`
      : "";
    let title = `Welcome back${name}!`,
      label = "",
      body,
      action;
    if (fresh) {
      title = "Learn. Explore. <span>Level up.</span>";
      label = '<div class="bqEyebrow">Your digital adventure starts here</div>';
      body =
        "Join Byte to master real-world digital skills through hands-on missions, earn XP and unlock rewards.";
      action =
        button("Start learning", "academy.begin()") +
        button(
          "Skill Scan · 5-minute skills check",
          "academy.diagnostic()",
          "Target",
          "acLink",
        );
    } else if (i < 0) {
      title = "You’ve mastered every skill!";
      body =
        "All three certificates are ready. Revisit your missions or explore Byte’s Sandbox (Practice PC).";
      action = button("View certificates", "academy.home('awards')");
    } else if (checking) {
      body = `Skill Scan ${i + 1} of 6 · ${catalogue[i][0]}`;
      action = button("Continue check", `academy.launch(${i},'diagnostic')`);
      if (next >= 0)
        action += button(
          "Start learning",
          "academy.begin()",
          "BookOpen",
          "acLink",
        );
    } else {
      body = saved ? resumeText(saved) : catalogue[i][3];
      action = button(
        saved ? "Continue mission" : "Start next mission",
        `academy.choose(${i})`,
      );
    }
    const heading =
      !fresh && !checking && i >= 0
        ? `<h2>${catalogue[i][0]}</h2>`
        : "";
    return `<section class="acFeature ${fresh ? "bqFresh" : ""}">
      <div class="acCopy">${label}<h1>${title}</h1>${heading}
        <p>${body}</p><div class="acActions">${action}</div>
      </div>
      <div class="acScene" aria-hidden="true"><span class="bqOrbit"></span>${rewardArt.buddy("click")}
        </div>
    </section>
    <div class="acHomeLinks">
      ${fresh ? "" : homeProgress(t)}
      <div class="bqBalance"><button onclick="academy.home('awards')" aria-label="View achievements: ${experience(state)} XP">${icon("Zap", 18)} <b>${experience(state)} XP</b></button><button onclick="shop()" aria-label="ByteShop: ${coins()} coins">${coin} <b><span data-coin-count>${coins()}</span> coins</b></button></div>
    </div>
    <div id="savingFor"></div>`;
  }
  function card(art, title, desc, fn) {
    return `<button class="acCard acItem" onclick="${fn}">${art}<span><b>${title}</b><small>${desc}</small></span>${icon("ChevronRight", 18)}</button>`;
  }
  const skillNumber = (i) => String(skillOrder.indexOf(i) + 1).padStart(2, "0");
  function skillCard(i) {
    const locked = !unlocked(i),
      passed = passedSkill(i),
      // A diagnostic or an older save may already cover the preceding card.
      prior =
        locked &&
        skillOrder
          .slice(0, skillOrder.indexOf(i))
          .findLast((id) => !passedSkill(id)),
      number = skillNumber(i),
      title = catalogue[i][0];
    const action = locked
      ? icon("Lock", 15) + " Complete skill " + skillNumber(prior)
      : (addedPractice(i)
          ? "Try new tasks"
          : passed
            ? "Practise again"
            : "Open skill") + icon("ArrowRight", 16);
    return `<button class="acCard acModule ${locked ? "acLocked" : passed ? "" : "acCurrent"}" data-skill="${i}"
      ${locked ? `disabled aria-label="Skill ${number}, ${esc(title)}. Locked until you finish skill ${skillNumber(prior)}."` : `onclick="academy.choose(${i})"`}>
    <span class="acRow"><span class="acTile">${mascot(skillMascot(i))}<i>${icon(catalogue[i][1], 16)}</i></span><span class="acStatus ${passed ? "acPassed" : ""}">${locked ? icon("Lock", 15) + " Locked" : lessonTag(i)}</span></span>
    <strong><span class="acNumber">${number}</span> ${title}</strong><small>${catalogue[i][3]}</small>
    <span class="acMore">${action}</span></button>`;
  }
  function completion({ i, earned, xp, details }) {
    const t = trackOf(i);
    const action = earned
      ? button("Get my certificate", `academy.certificate(${t},'skills')`, "Medal", "acWhite")
      : nextSkill() < 0
        ? button("View achievements", "academy.home('awards')")
        : "";
    return `<section class="acComplete" role="status">
      <div class="acRow"><strong>${catalogue[i][0]} complete! ${earned ? tracks[t] + " earned!" : ""}</strong>
      ${payout(xp)}${action}</div>${details}
    </section>`;
  }
  function certificateCard(t) {
    const ready = certified(t), remaining = courseIds(t).length - count(t);
    const desc = ready
      ? "Enter your name and download your personal A4 certificate."
      : `Complete ${remaining > 0 ? remaining + " remaining " + (remaining === 1 ? "skill" : "skills") : "the pathway"} to unlock your certificate.`;
    return `<button class="acCard acCertificate tier${t} ${ready ? "acCertificateReady" : "acCertificateLocked"}" data-certificate="${t}"
      ${ready ? `onclick="academy.certificate(${t},'skills')"` : "disabled"}>
      <span class="acCertEmblem">${emblem(t)}</span>
      <span class="acCertCopy"><span class="acCertLabel">Final level</span><strong>${tracks[t]} certificate</strong><small>${desc}</small></span>
      <span class="acCertEnd"><span class="acStatus ${ready ? "acPassed" : ""}">${icon(ready ? "CheckCircle2" : "Lock", 16)} ${ready ? "Unlocked" : "Locked"}</span><span class="acCertAction">${ready ? "Open certificate " + icon("FileDown", 18) : icon("Lock", 18)}</span></span>
    </button>`;
  }
  function revealCertificate(t) {
    if (page !== "skills" || track !== t || hub.hidden || dialog.open) return;
    const card = hub.querySelector(`[data-certificate="${t}"]`);
    if (!card || card.disabled) return;
    card.scrollIntoView({ block: "nearest", behavior: "instant" });
    card.focus({ preventScroll: true });
    if (motion()) card.classList.add("acCertificateNew");
  }
  function skills(result) {
    const b = progressBook();
    const hint =
      track && !certified(track - 1)
        ? "Earn " + tracks[track - 1] + " to unlock these skills."
        : courseIds(track).every(passedSkill)
          ? "All skills complete! Open the final certificate level below, or choose any skill to practise again."
          : track === 2
            ? "These challenges are optional. Complete each one to unlock the next."
            : "Complete each skill on your own to unlock the next card. If you use help, you’ll retry just those tasks.";
    return `<div class="acTabs">${tracks.map((name, j) => `<button aria-pressed="${track === j}" onclick="academy.home('skills',${j})">${emblem(j)}${name}</button>`).join("")}</div>
    ${result ? completion(result) : ""}
    <div class="acRow acIntro"><div><h2>${tracks[track]} · ${count(track)} / ${courseIds(track).length}</h2>
    <p>${hint}</p></div>
    ${track === 0 && b.diagnostic.index < 6 ? button(b.diagnostic.started ? "Resume Skill Scan" : "5-minute Skill Scan", "academy.diagnostic()", "Target", "acWhite") : ""}</div>
    <div class="acModules tier${track}">${courseIds(track)
      .map(skillCard)
      .join("")}
      ${certificateCard(track)}</div>
      ${track === 2 ? masteryGame() : ""}`;
  }
  // A result or certificate dialog may still be covering the skills grid.
  // Consume the saved reveal only when the student can see the card.
  function revealSkill() {
    if (page !== "skills" || hub.hidden || dialog.open || document.hidden)
      return;
    const book = progressBook(),
      i = book.reveal;
    if (trackOf(i) !== track || !unlocked(i) || passedSkill(i)) return;
    const card = hub.querySelector(`.acModule[data-skill="${i}"]`);
    if (!card) return;
    delete book.reveal;
    save();
    card.querySelector(".acStatus").innerHTML =
      icon("Sparkles", 15) + " Unlocked!";
    const bounds = card.getBoundingClientRect();
    if (bounds.top < 8 || bounds.bottom > innerHeight - 8)
      card.scrollIntoView({ block: "center", behavior: "instant" });
    card.focus({ preventScroll: true });
    if (!motion()) return chime("unlock");

    const veil = document.createElement("span");
    veil.className = "acUnlockVeil";
    veil.setAttribute("aria-hidden", "true");
    veil.innerHTML = `<svg viewBox="0 0 64 64" width="64" height="64" fill="none">
      <path class="acShackle" d="M20 31V20a12 12 0 0124 0v11" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
      <rect x="11" y="26" width="42" height="32" rx="8" fill="currentColor"/>
      <path d="M32 41v6" stroke="white" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="40" r="4" fill="white"/>
    </svg>`;
    card.append(veil);
    card.classList.add("acRevealing");
    // Sync the chime and paper burst with the shackle opening.
    setTimeout(() => {
      if (card.isConnected && !hub.hidden && !dialog.open && !document.hidden)
        celebrateUnlock(card);
    }, 440);
    setTimeout(() => veil.remove(), 1300);
  }
  dialog.addEventListener("close", revealSkill);
  document.addEventListener("visibilitychange", revealSkill);

  function masteryGame() {
    return `<section class="acCard acGame">
      ${mascot("zap")}
      <div><small>Optional · No XP</small><h2>The Password Game</h2>
      <p>Can you keep up as the rules get sillier? This puzzle opens on neal.fun in a new tab. Use made-up text only. Never enter a real password.</p></div>
      ${certified(1) ? '<a class="acPrimary" href="https://neal.fun/password-game/" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Play on neal.fun ' + icon("ArrowRight", 16) + "</a>" : '<span class="acStatus">' + icon("Lock", 15) + " Earn Proficiency to play</span>"}
    </section>`;
  }
  function awards() {
    return `<div class="acExtras">${tracks
      .map(
        (
          title,
          t,
        ) => `<section class="acCard acAward tier${t} ${certified(t) ? "earned" : ""}">${emblem(t)}<h2>${title}</h2><p>${certified(t) ? "Earned · " + dateLabel(t) : "Certificate of achievement"}</p>${meter(t)}
    ${certified(t) ? button("Get certificate", "academy.certificate(" + t + ",'awards')", "FileDown") : button("View missions", "academy.home('skills'," + t + ")", "ArrowRight", "acWhite")}</section>`,
      )
      .join("")}</div>
   <div class="acExtras acPair">${card(mascot("zap"), "ByteShop", `<span data-coin-count>${coins()}</span> coins to spend`, "shop()")}${card(rewardArt.profile(), "Nickname and avatar", esc(state.agent || "Choose an avatar"), "locker()")}</div>
   ${state.basicsComplete ? `<div class="bqBasicsBadge">${icon("Medal", 34)}<span><strong>Computer Ready</strong>Computer Basics completed</span></div>` : ""}
   <div class="acIntro"><h2>My skills passport</h2><p>Earn 100 XP for demonstrating every task on your own. If you use help, you earn 25 XP for practice before checking just those tasks. Each reward is paid once.</p></div>
   <div class="acPassport">${tracks
     .map(
       (title, t) =>
         `<section class="acCard"><h3>${emblem(t)} ${title}</h3>${courseIds(t)
           .map(
             (i) =>
               `<div class="acRow"><span>${catalogue[i][0]}</span><small class="${passedSkill(i) ? "acPassed" : ""}">${passedSkill(i) ? icon("CheckCircle2", 16) + " Independent" : progressBook().taught[i] ? "With support" : "Still to try"}</small></div>`,
           )
           .join("")}</section>`,
     )
     .join("")}</div>`;
  }
  function choose(i) {
    if (!unlocked(i)) return;
    // Preserve unfinished sessions from the old two-choice screen.
    const { runs } = progressBook();
    const old = runs[i + "learn"];
    if (addedPractice(i) && !old && !runs[i + "test"]) {
      const step = courseSteps(i, "test").findIndex((s) => s.multi);
      runs[i + "test"] = { ...freshPC(i), i, mode: "test", step };
    }
    if (old?.focused && !runs[i + "test"]) {
      // Earlier hints made a copy of a test under a practice key.
      runs[i + "test"] = { ...old, mode: "test", helpStep: old.step };
      delete runs[i + "learn"];
    }
    launch(i, old && !runs[i + "test"] ? "learn" : "test");
  }
  function begin() {
    const b = progressBook();
    b.diagnostic.declined = true;
    save();
    home("skills");
    const card = $(".acCurrent");
    card?.focus({ preventScroll: true });
    card?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }
  function diagnostic() {
    const d = progressBook().diagnostic;
    if (d.index >= 6) return summary();
    modal(
      d.started ? "Continue your Skill Scan" : "Skill Scan · Find your starting point",
      `<div class="briefing">${byteArt}<p>Hi, I’m Byte! Try six skill checks with 17 short steps in total. Each skill you demonstrate counts towards Digital Essentials.</p></div><p class="note">About five minutes · No timer. Choose <b>Practise later</b> to pause this skill and keep completed steps. Your progress saves here.</p>
   <button class="primary" id="beginCheck" onclick="academy.launch(${d.index},'diagnostic')">${d.started ? "Continue" : "Start Skill Scan"} ${icon("ArrowRight")}</button>`,
    );
  }
  function launch(i, mode, reset = false, freshCheck = false) {
    if (!catalogue[i] || !canLaunch(i, mode)) return;
    const b = progressBook(),
      k = i + mode;
    if (mode === "diagnostic") {
      b.diagnostic.started = true;
      b.diagnostic.declined = false;
    } else if (b.diagnostic.index < 6) b.diagnostic.declined = true;
    if (b.reveal === i && mode !== "diagnostic") delete b.reveal;
    if (reset && mode === "test") delete b.runs[i + "learn"];
    const createRun = () => ({ ...coursePC(i), i, mode });
    let run = reset ? createRun() : b.runs[k] || createRun();
    let steps = courseSteps(i, mode, run);
    if (run.step >= steps.length) {
      run = createRun();
      steps = courseSteps(i, mode, run);
    }
    b.runs[k] = run;
    if (i === 8 && !run.review?.total) {
      const draft = run.files.find((f) => f.id === 5);
      if (draft?.p === "bin")
        Object.assign(draft, { name: "Map Notes.txt", prev: "docs" });
    }
    installCheck(run, steps, freshCheck);
    b.last = k;
    save();

    const open = () => startPC({ i, mode, k, steps, run: b.runs[k] });
    if (mode === "diagnostic") return launchScreen(open);
    open();
  }
  function diagnosticNext(ok) {
    const b = progressBook(),
      d = b.diagnostic,
      i = activity.i;
    if (!d.passed.includes(i) && !d.skips.includes(i))
      d[ok ? "passed" : "skips"].push(i);
    if (!ok && r.step && !b.runs[i + "test"] && !passedSkill(i)) {
      rememberExplorer();
      b.runs[i + "test"] = { ...structuredClone(r), mode: "test" };
    }
    delete b.runs[activity.k];
    delete b.last;
    d.index = i + 1;
    save();
    if (d.index >= 6) return summary();
    if (!ok) return launch(d.index, "diagnostic");
    home();
    modal(
      "Skill demonstrated",
      `<p>${i === 1 && !passedSkill(i) ? "You’ve covered the File Explorer tasks. Continue with tabs and split screen in Windows & multitasking." : catalogue[i][0] + " counts towards Digital Essentials. You can move on."}</p>
    <button class="primary" id="nextCheck" onclick="academy.launch(${d.index},'diagnostic')">Next · ${catalogue[d.index][0]} ${icon("ArrowRight")}</button>`,
    );
  }
  function summary() {
    const d = progressBook().diagnostic;
    home();
    modal(
      "Your starting point",
      `<div class="briefing">${mascot("zap")}<p>You passed <b>${d.passed.length} of 6 checks</b>.</p></div>
   ${d.passed.includes(1) && !passedSkill(1) ? `<p>${d.passed.length - 1} full skills complete. File Explorer basics are done too. Continue with tabs and split screen.</p>` : ""}
   ${d.passed.length ? '<p class="note">Already covered · ' + d.passed.map((i) => (i === 1 && !passedSkill(i) ? "File Explorer basics" : catalogue[i][0])).join(", ") + "</p>" : ""}
   <p>${d.skips.length ? "Practise next · " + d.skips.map((i) => catalogue[i][0]).join(", ") : "You can move straight to the remaining challenges."}</p>
   <button class="primary" onclick="academy.home('skills',0)">See my pathway</button>`,
    );
    chime(state.gear?.Sound || "level");
  }
  function finish() {
    const { i, k, mode } = activity,
      b = progressBook(),
      t = trackOf(i),
      before = experience(state);
    const was = certified(t),
      replay = passedSkill(i);
    const locked = rewardBook.items.filter(
      (x) => x.unlock && !rewardBook.owns(x),
    );
    // The short diagnostic covers only the original Explorer section.
    if (mode === "diagnostic" && i === 1) {
      if (!passedSkill(i) && !b.runs["1test"] && !b.runs["1learn"])
        b.runs["1test"] = {
          ...freshPC(i),
          i,
          mode: "test",
          step: activity.steps.length,
          boot: 3,
        };
      return diagnosticNext(true);
    }
    if ([1, 9].includes(i))
      b.workspacePassed = { ...b.workspacePassed, [i]: true };
    const completedFiles = r.review?.courseFiles || r.files;
    const backup = backupSummary(i, completedFiles);
    keepCourseFiles(i, completedFiles);
    const available = skillOrder.filter(unlocked);
    b.passed[i] = true;
    delete b.runs[i + "learn"];
    delete b.runs[i + "test"];
    if (courseIds(t).every(passedSkill) && !was) b.awards[t] = Date.now();
    const reveal = skillOrder.find(
      (id) => !available.includes(id) && !passedSkill(id) && unlocked(id),
    );
    if (reveal !== undefined) b.reveal = reveal;
    delete b.runs[k];
    delete b.last;
    save();
    score();
    chime(state.gear?.Sound || "level");
    if (mode === "diagnostic") return diagnosticNext(true);
    const xp = experience(state) - before,
      earned = certified(t) && !was;
    // Only this render celebrates the pass. Reloads and later visits resume normally.
    if (replay) return home("skills", t);
    const details =
      backup +
      locked
        .filter(rewardBook.owns)
        .map(
          (x) => `<p class="rpUnlock">${icon("Gift")} Unlocked · ${x.name}</p>`,
        )
        .join("");
    // Stay on the completed pathway for its final certificate level; its
    // successor's pending reveal remains saved for the next visit.
    home("skills", earned ? t : reveal === undefined ? t : trackOf(reveal), { i, earned, xp, details });
    playEffect($(".acComplete"), state.gear?.Effect || "classic");
  }
  function skipDiagnostic() {
    if (activity?.mode === "diagnostic") diagnosticNext(false);
  }
  function restart() {
    const { i, mode } = activity;
    if (r.review?.total)
      return modal(
        "Restart this task?",
        `<p>Your other tasks are safe. You’ll start this check again.</p><button class="primary" onclick="restartTaskCheck()">Restart task</button>`,
      );
    modal(
      "Restart this skill?",
      `<p>Start again from task 1 of this skill. You keep completed skills and XP.</p><button class="primary" onclick="academy.launch(${i},'${mode === "diagnostic" ? mode : "test"}',true)">Restart skill</button>`,
    );
  }
  function help() {
    modal(
      "How ByteQuest works",
      `<div class="bqGuide">
        <div class="bqGuideBanner">
          <div class="bqEyebrow">Quick guide</div>
          <div class="bqGuideIntro">Try a skill, earn XP and unlock the next one.</div>
          ${mascot("click")}
        </div>
        <ol>
          <li><h3>Pick a starting point</h3>Jump into your first mission or take the optional 5-minute Skill Scan to see what you already know.</li>
          <li><h3>Try it yourself</h3>Stuck? Choose <b>Hint</b> for a clue or <b>Show me</b> for a demo. Then give it another go.</li>
          <li><h3>Unlock the next skill</h3>Complete a skill to open the next card. You can replay any skill you’ve finished.</li>
        </ol>
        <div class="bqGuideSave">${icon("Monitor", 20)}${practice.statusText()}</div>
        <div class="bqGuideActions">
          <details>
            <summary>Levels &amp; safety tips ${icon("ChevronDown", 18)}</summary>
            <div><b>Pace.</b> Aim for 15–20 minutes a day. You can finish Essentials in one sitting or over two or three days.</div>
            <div><b>Checks.</b> If you use help, you’ll try a new example on your own at the end. Pass ten checks for Essentials and nine more for Proficiency. Mastery is optional and includes four challenges. Completing a pathway unlocks your personalised certificate.</div>
            <div><b>Stay safe.</b> Files, emails and uploads are simulated. Always use made-up information.</div>
          </details>
          <button onclick="dialog.close(); academy.begin()">Start learning ${icon("ArrowRight", 20)}</button>
        </div>
      </div>`,
    );
    const title = dialog.querySelector("h2");
    title.id = "guideTitle";
    dialog.querySelector(".bqGuideIntro").before(title);
    dialog.setAttribute("aria-labelledby", title.id);
    dialog.addEventListener("close", () => dialog.removeAttribute("aria-labelledby"), { once: true });
  }
  function practiseScreen() {
    enterPC();
    screenWarmup(() => {
      home();
      firstSteps();
    });
  }
  const dateLabel = (t) =>
    new Date(progressBook().awards[t]).toLocaleDateString("en-AU", {
      dateStyle: "long",
    });
  function certificate(t, origin = page === "awards" ? "awards" : "skills") {
    if (!Number.isInteger(t) || !tracks[t] || !certified(t)) return;
    const qualification = tracks[t],
      date = dateLabel(t),
      skills = courseIds(t).filter(passedSkill).map((i) =>
        i === 14 ? "Email, attachments & sharing" : catalogue[i][0]
      ),
      back = origin === "awards" ? "academy.home('awards')" : `academy.home('skills',${t})`,
      award = $("#awardPage");
    if (dialog.open) dialog.close();
    dialog.replaceChildren();
    hub.hidden = $("header").hidden = $("main").hidden = true;
    award.hidden = false;
    award.innerHTML = `<div class="bqCertScreen bqCertTier${t}">
      <div class="bqCertNav" role="navigation" aria-label="Certificate navigation"><button onclick="${back}" class="bqCertBack">${icon("ArrowLeft", 19)} Back to ${origin === "awards" ? "achievements" : "missions"}</button>
        <span class="bqCertNavBrand"><img src="${mascotSources.click}" alt=""> <span class="bqWord">Byte<span>Quest</span></span></span></div>
      <div class="bqCertHeading"><div class="bqCertHeadingBadge">${emblem(t)}</div><div><span class="bqCertLabel">Final level · Complete</span>
        <h1>${qualification} certificate</h1><p>You've earned it! Personalise your certificate and keep a copy.</p></div></div>
      <div class="bqCertLayout">
        <div class="bqCertControls">
          <div class="bqCertTalk"><img src="${mascotSources.click}" alt="Byte"><p><b>Quest complete!</b><br>I'm proud of your progress. Add your name to make this certificate yours.</p></div>
          <form id="award" autocomplete="off">
            <label for="certName">Your name</label>
            <input id="certName" name="certificate-name" required maxlength="64" autocomplete="off" spellcheck="false" placeholder="Enter your full name" aria-describedby="certPrivacy">
            <p id="certPrivacy">Your name is only used for this certificate. It isn't saved or sent anywhere.</p>
            <button type="submit" id="certDownload" class="primary" disabled>${icon("FileDown", 20)} Download PDF</button>
            <button type="button" id="certPrint" disabled>${icon("Printer", 18)} Print certificate</button>
            <span id="certStatus" role="status" class="bqCertStatus">Enter your name to download.</span>
          </form>
          <button class="bqCertContinue" onclick="${t < 2 ? `academy.home('skills',${t+1})` : "academy.home('awards')"}">${t < 2 ? "Continue to " + tracks[t+1] : "View achievements"} ${icon("ArrowRight", 17)}</button>
        </div>
        <section class="bqCertPreview" aria-label="Certificate preview">
          <div class="bqCertPreviewLabel"><span>Live preview</span><span>A4 landscape · PDF</span></div>
          <figure class="paper bqCertPaper"><canvas id="certCanvas" width="2526" height="1785" role="img"></canvas></figure>
          <p class="bqCertCaption">Awarded ${date} · ${skills.length} skills demonstrated</p>
        </section>
      </div>
    </div>`;
    const canvas = $("#certCanvas"),
      input = $("#certName"),
      download = $("#certDownload"),
      print = $("#certPrint"),
      status = $("#certStatus"),
      mascotImage = new Image();
    mascotImage.src = mascotSources.click;
    let ready = false;
    function render() {
      // Pending asset promises must not change a later certificate or view.
      if (!canvas.isConnected || award.hidden) return;
      const name = input.value.trim();
      drawCertificate(canvas, t, name, date, skills, mascotImage);
      canvas.setAttribute("aria-label", `${qualification} certificate of achievement. Presented to ${name || "your name"}. Awarded ${date}. ${skills.length} skills demonstrated: ${skills.join(", ")}.`);
      download.disabled = print.disabled = !ready || !name;
      status.textContent = name ? (ready ? "Your certificate is ready." : "Preparing your certificate…") : "Enter your name to download.";
    }
    input.addEventListener("input", render);
    $("#award").addEventListener("submit", (event) => {
      event.preventDefault();
      if (!ready || !input.value.trim()) return;
      render();
      certificatePDF(qualification);
    });
    print.onclick = () => {
      if (!ready || !input.value.trim()) return;
      render();
      window.print();
    };
    render();
    // Fonts and the original mascot are local assets, also embedded offline.
    Promise.allSettled([document.fonts?.load('700 88px "Space Grotesk"'), document.fonts?.load("600 29px Inter"), mascotImage.decode()]).then(() => {
      ready = true;
      render();
    });
    scrollTo(0, 0);
    input.focus({ preventScroll: true });
  }
  return {
    home,
    menu,
    enterPC,
    choose,
    launch,
    diagnostic,
    begin,
    finish,
    skipDiagnostic,
    restart,
    help,
    basics: firstSteps,
    practiseScreen,
    certificate,
  };
})();

// Use the same artwork for print and download. Rendering the name in the
// browser supports installed fonts and keeps it out of the progress record.
function drawCertificate(canvas, tier, name, date, skills, mascotImage) {
  const ctx = canvas.getContext("2d"),
    w = 1684, h = 1190,
    ink = "#16182c", muted = "#50556d", purple = "#6246ea", mint = "#31d6c5",
    theme = [
      { accent: "#6246ea", deep: "#4129ac", wash: "#f0edff", rule: "#b9a7ff", mark: "shield" },
      { accent: "#087d72", deep: "#07564f", wash: "#e7faf6", rule: "#8de2d5", mark: "gem" },
      { accent: "#a46a0a", deep: "#66430c", wash: "#fff5df", rule: "#f2ce7f", mark: "crown" },
    ][tier],
    { accent, deep, wash, rule } = theme;
  // Every certificate has a white paper surface regardless of app/dark mode.
  // Draw in logical units at 1.5× resolution for sharp A4 PDF output.
  ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  const box = (x, y, width, height, r, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, r);
    ctx.fill();
  };
  const line = (x1, y1, x2, y2, stroke, width = 2) => {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
  };
  const text = (value, x, y, size, weight = 500, fill = ink,
    align = "center", maxWidth = 1420, family = "Inter, Arial, sans-serif") => {
    ctx.fillStyle = fill; ctx.textAlign = align; ctx.textBaseline = "alphabetic";
    // Reduce genuinely long names rather than distorting their letters.
    let chosen = size;
    ctx.font = `${weight} ${chosen}px ${family}`;
    if (ctx.measureText(value).width > maxWidth) {
      chosen = Math.max(17, size * maxWidth / ctx.measureText(value).width);
      ctx.font = `${weight} ${chosen}px ${family}`;
    }
    ctx.fillText(value, x, y, maxWidth);
    return ctx.measureText(value).width;
  };
  const circle = (x, y, r, fill) => {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  };
  const path = (d, fill) => { ctx.fillStyle = fill; ctx.fill(new Path2D(d)); };
  const spark = (x, y, r, fill) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(r / 24, r / 24);
    path("M0 -24Q3 -4 24 0Q3 4 0 24Q-3 4 -24 0Q-3 -4 0 -24", fill); ctx.restore();
  };
  const display = '"Space Grotesk", Inter, sans-serif';
  box(0, 0, w, h, 0, "#ffffff");
  box(0, 0, w, 20, 0, accent);
  box(0, h - 20, w, 20, 0, accent);
  ctx.strokeStyle = rule; ctx.lineWidth = 3; ctx.strokeRect(42, 42, w - 84, h - 84);
  // Decorative corners echo Byte's motion trails without competing with the name.
  for (const [x, y] of [[43, 43], [w - 43, h - 43]]) {
    ctx.save(); ctx.translate(x, y); if (x > w / 2) ctx.rotate(Math.PI);
    box(0, 0, 102, 12, 0, accent); box(0, 0, 12, 102, 0, accent);
    spark(42, 42, 17, rule); ctx.restore();
  }
  // Original Byte mascot and a compact ByteQuest wordmark.
  if (mascotImage?.complete && mascotImage.naturalWidth)
    ctx.drawImage(mascotImage, 79, 70, 132, 132);
  const brandX = 217;
  const byteWidth = text("Byte", brandX, 134, 57, 700, ink, "left", 220, display);
  text("Quest", brandX + byteWidth - 3, 134, 57, 700, purple, "left", 300, display);
  text("Learn. Explore. Level up.", brandX, 170, 24, 600, muted, "left", 400);
  // Tier medallion. Each design shares the brand but has its own emblem.
  circle(1470, 126, 58, wash);
  ctx.save(); ctx.translate(1470, 126); ctx.scale(1.12, 1.12);
  if (theme.mark === "shield") {
    path("M0 -43 34 -29V4Q34 29 0 43Q-34 29 -34 4V-29Z",accent);
    path("M0 -22 7 -7 23 -5 11 7 14 23 0 15 -14 23 -11 7 -23 -5 -7 -7Z","#ffffff");
  } else if (theme.mark === "gem") {
    path("M-39 -13 -20 -30H20L39 -13 0 40Z",accent);
    path("M-20 -30H20L0 -13Z","#ffffff");
    path("M-39 -13 0 -13 0 40Z", deep);
    path("M0 -13 20 -30 39 -13Z",rule);
  } else {
    path("M-39 -20 -20 -6 0 -38 20 -6 39 -20 28 25H-28Z",accent);
    box(-27, 29, 54, 7, 3, deep);
    path("M0 -10 10 2 0 14 -10 2Z","#ffffff");
    circle(-39,-20,5,rule);circle(0,-38,5,rule);circle(39,-20,5,rule);
  }
  ctx.restore();
  text("LEVEL " + (tier + 1), 1370, 131, 24, 700, deep, "right", 220);
  text("PATHWAY COMPLETE", 1370, 160, 20, 600, muted, "right", 260);
  line(100, 213, 1584, 213, rule);
  text("CERTIFICATE OF ACHIEVEMENT", w / 2, 275, 30, 700, deep);
  text(tracks[tier], w / 2, 384, 100, 700, ink, "center", 1470, display);
  text("Presented to", w / 2, 452, 33, 500, muted);
  text(name || "Your name appears here", w / 2, 554, name ? 88 : 60, 700,
    name ? deep : "#74788d", "center", 1400, display);
  line(345, 584, 1339, 584, rule, 4);
  text("For independently demonstrating practical digital skills in ByteQuest.", w / 2, 638, 30, 500, ink);
  // The two-column list is readable at print size even for the ten-skill award.
  box(112, 683, 1460, 354, 24, wash);
  text("SKILLS DEMONSTRATED", 147, 734, 25, 700, deep, "left");
  text(skills.length + " SKILLS", 1533, 734, 24, 700, deep, "right");
  const rows = Math.ceil(skills.length / 2),
    rowGap = rows <= 2 ? 73 : 53,
    firstY = rows <= 2 ? 827 : 786;
  skills.forEach((skill, i) => {
    const col = rows ? Math.floor(i / rows) : 0,
      row = rows ? i % rows : 0,
      x = 152 + col * 715, y = firstY + row * rowGap;
    circle(x + 12, y - 10, 11, accent);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 7, y - 10); ctx.lineTo(x + 11, y - 6); ctx.lineTo(x + 17, y - 14); ctx.stroke();
    text(skill, x + 35, y, 29, 600, ink, "left", 650);
  });
  line(112, 1061, 1572, 1061, rule);
  text("Awarded " + date, 120, 1111, 29, 600, deep, "left", 690);
  text("ByteQuest · Year 7 digital skills", 1560, 1111, 27, 600, muted, "right", 690);
  spark(842, 1102, 16, accent);
}
function certificatePDF(title) {
  const canvas = $("#certCanvas");
  const jpg = atob(canvas.toDataURL("image/jpeg", 0.96).split(",")[1]);
  const stream = "q 842 0 0 595 0 0 cm /PageImage Do Q";
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /PageImage 4 0 R >> >> /Contents 5 0 R >>",
    `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n${jpg}\nendstream`,
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n",
    xref = "xref\n0 6\n0000000000 65535 f \n";
  objs.forEach((o, i) => {
    xref += String(pdf.length).padStart(10, "0") + " 00000 n \n";
    pdf += i + 1 + " 0 obj\n" + o + "\nendobj\n";
  });
  pdf +=
    xref +
    "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" +
    pdf.length +
    "\n%%EOF";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([Uint8Array.from(pdf, (c) => c.charCodeAt(0))], {
      type: "application/pdf",
    }),
  );
  a.download = "ByteQuest - " + title + ".pdf";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
