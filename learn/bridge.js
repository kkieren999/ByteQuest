// Practice shares a parent mission. Its stable ID, simulator and XP remain intact.
(() => {
  const lessons = [
    [2, "edit-shortcuts", "snip"],
    [7, "account-safety"],
    [9, "focus", "access"],
    [13, "source-check"],
  ];
  const library = window.practicalTasks;
  const tasks = window.bridgeTasks = lessons.flatMap(([i, ...ids]) =>
    ids.map((id, n) => {
      const task = library.find(t => t.id === id);
      if (!task) throw new Error("Missing practice task " + id);
      return { ...task, i, number: n + 1, total: ids.length };
    })
  );
  const record = task => progressBook().bridge?.[task.id];
  const badges = [
    ["Digital citizen", ["account-safety", "source-check", "focus"]],
    ["Workspace ready", ["edit-shortcuts", "snip", "access"]],
  ];
  window.practiceBadges = () => badges
    .filter(([, ids]) => ids.every(id => progressBook().bridge?.[id]?.passed))
    .map(([name]) => name);
  const pending = i => tasks.find(t => t.i === i && !record(t)?.passed);
  function due(i) {
    const b = progressBook();
    // Existing saves can finish a mission in progress without losing work.
    // The earlier source check remains available via Skill practice.
    if (i === 13) return null;
    if (!unlocked(i) || (passedSkill(i) && i !== 9) || b.runs[i + "learn"] || b.runs[i + "test"]) return null;
    return pending(i) || null;
  }
  window.nextBridgeTask = () => due(nextSkill());

  function panel() {
    if (dialog.open) dialog.close();
    const el = document.createElement("dialog");
    el.className = "bqBridge";
    el.setAttribute("aria-labelledby", "bridgeTitle");
    el.addEventListener("close", () => el.remove(), { once: true });
    document.body.append(el);
    el.innerHTML = `<div class="bridgeHead">
      <img src="assets/mascots/click.png" alt="">
      <div><div class="bridgeOverline"></div><h2 id="bridgeTitle" tabindex="-1" autofocus></h2></div>
      <button class="bridgeClose" type="button" aria-label="Close practice">${icon("X", 20)}</button>
    </div>`;
    el.querySelector(".bridgeClose").onclick = () => el.close();
    return el;
  }

  function play(task, done, fromMenu = false) {
    const book = progressBook();
    const entry = ((book.bridge ??= {})[task.id] ??= {});
    // Replaying never alters an earned result or pays out a second reward.
    const replay = !!entry.passed;
    const variant = entry.variant || 0;
    let assisted = !replay && !!entry.needsCheck;
    let attempts = 0, finished = false;
    const el = panel(), find = selector => el.querySelector(selector);
    el.dataset.task = task.id;
    find(".bridgeOverline").textContent = catalogue[task.i][0] + " · " +
      (replay ? "Replay" : variant ? "Your turn · New example" : "Practice " + task.number + " of " + task.total);
    find("#bridgeTitle").textContent = task.title;
    el.insertAdjacentHTML("beforeend", `
      <p class="bridgeGoal"></p>
      <div class="bridgeHost"></div>
      <div class="bridgeFeedback" role="status"></div>
      <div class="bridgeActions">
        <button class="bridgeHint">${icon("Lightbulb", 16)} Hint</button>
        <button class="bridgeSteps">${icon("BookOpen", 16)} Show steps</button>
        <small>${replay ? "Replaying keeps your earlier result." : "Use help any time. Then try a new example on your own."}</small>
      </div>
      <div class="bridgeAdvice" aria-live="polite"></div>
      <button class="primary bridgeNext" hidden></button>`);
    find(".bridgeGoal").textContent = task.goal;
    const host = find(".bridgeHost"), next = find(".bridgeNext");
    const message = find(".bridgeFeedback"), advice = find(".bridgeAdvice");
    function help(text) {
      if (finished) return;
      assisted = true;
      if (!replay) {
        entry.helped = entry.needsCheck = true;
        save();
      }
      advice.textContent = text;
      practice.speak({ title: task.title, body: text });
      advice.scrollIntoView({ block: "nearest" });
    }
    find(".bridgeHint").onclick = () => help(task.hint);
    find(".bridgeSteps").onclick = () => help(task.demo);
    if (task.i === 9 && !fromMenu)
      find(".bridgeOverline").textContent = "Efficient workflows · Skill " + task.number + " of 9";
    if (assisted) advice.textContent = "Finish practising, then try a new example on your own.";
    function answer(ok, feedback) {
      if (finished || !el.open) return;
      message.textContent = feedback;
      if (!ok) {
        attempts++;
        if (attempts >= 2 && state.hints !== false) {
          host.classList.add("bridgeRetry");
          message.textContent += attempts >= 4 ? " Ask your teacher to try this step with you."
            : attempts === 3 ? " Choose Show steps for a walkthrough." : " Choose Hint for a clue.";
        }
        message.scrollIntoView({ block: "nearest" });
        return;
      }
      finished = true;
      host.inert = true;
      find(".bridgeActions").hidden = true;
      advice.textContent = "";
      message.classList.add("bridgeSuccess");
      next.hidden = false;
      if (assisted && !replay) {
        entry.needsCheck = false;
        entry.variant = variant === 1 ? 2 : 1;
        entry.retries = (entry.retries || 0) + 1;
        save();
        message.textContent += " Now try a different example without help.";
      } else if (!replay) {
        const before = practiceBadges();
        entry.passed = true;
        const earned = practiceBadges().find(name => !before.includes(name));
        if (earned) message.textContent += " Badge earned · " + earned;
        save();
      }
      const retry = assisted && !replay;
      next.textContent = retry ? "Try on my own" : fromMenu ? "Back to practice"
        : pending(task.i) ? "Next practice task" : "Start mission";
      if (task.i === 9 && !retry && !fromMenu) next.textContent = pending(9) ? "Next skill" : "Continue to workspace";
      next.onclick = () => {
        if (!el.open) return;
        el.close();
        if (retry) play(task, done, fromMenu);
        else done();
      };
      next.focus();
    }
    task.render(host, variant, answer);
    el.addEventListener("close", () => {
      if (!document.querySelector(".bqBridge[open]") && !activity) window.speechSynthesis?.cancel();
    }, { once: true });
    el.showModal();
    practice.speak({ title: task.title, body: task.goal });
    find("#bridgeTitle").focus({ preventScroll: true });
  }

  window.startBridge = (i, done) => {
    const task = due(i);
    if (!task) return false;
    if (!document.querySelector(".bqBridge[open]")) play(task, done);
    return true;
  };
  // Revisit either of the two opening skills from the workspace menu.
  window.revisitSetup = (index, done) => {
    const task = tasks.filter(t => t.i === 9)[index];
    if (task && record(task)?.passed && unlocked(9)) play(task,done);
  };
  window.openBridgeLibrary = function openLibrary() {
    const el = panel();
    el.querySelector("#bridgeTitle").textContent = "Skill practice";
    const complete = tasks.filter(t => record(t)?.passed).length;
    el.querySelector(".bridgeOverline").textContent = complete + " of " + tasks.length + " complete";
    const intro = document.createElement("p");
    intro.textContent = "Practice opens as you reach each mission. You can replay completed tasks here.";
    el.append(intro);
    windowPracticeMenu(el);
    for (const task of tasks) {
      const item = document.createElement("button");
      const passed = record(task)?.passed;
      item.className = "choice";
      item.disabled = !unlocked(task.i) || (!passed && pending(task.i) !== task);
      item.textContent = task.title + " · " + (passed ? "Replay" : catalogue[task.i][0]);
      item.onclick = () => {
        if (item.disabled) return;
        el.close();
        play(task, openLibrary, true);
      };
      el.append(item);
    }
    el.showModal();
  };
})();
