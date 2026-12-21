// A read-only snapshot. The reflection exists only while this view is open.
(() => {
  const dateLabel = (time) => new Date(time).toLocaleDateString("en-AU", {
    day: "numeric", month: "short", year: "numeric",
  });

  function skillStatus(book, id) {
    if (window.projectStudio?.handles(id)) return projectStudio.status(book,id);
    const run = book.runs[id + "test"] || book.runs[id + "learn"];
    const key = skillProgress.studios[id], studio = book[key], drive = book.driveStudio?.[id];
    if ([17,19].includes(id)) {
      const challenge=book.challenges?.[id], result=challenge?.credit?.[0];
      if (passedSkill(id)) return !result ? "Earlier credit" :
        result.retries ? "Independent after practice" : "Independent";
      const main=challenge?.runs?.[0];
      if (main?.helped) return "Practising with help";
      if (main?.retries) return "Independent case due";
      return main ? "In progress" : "Not yet completed";
    }
    if (passedSkill(id)) {
      if (key && studio?.completed !== 9) return "Earlier credit";
      if ([4, 5].includes(id) && !drive?.done) return "Earlier credit";
      // Historical partial credit for Explorer did not complete skill 1.
      if (id !== 1 && book.diagnostic?.passed?.includes(id)) return "Earlier credit";
      if ([1, 9].includes(id) && !book.workspacePassed?.[id]) return "Earlier credit";
      const help = key ? studio.usedCoreHelp : book.taught[id] || drive?.usedHelp;
      return help ? "Independent after practice" : "Independent";
    }
    if (studio) {
      if (studio.completed === 9) return "Ready to finish";
      const check = studio.retries?.[studio.completed] || studio.assisted?.[studio.completed];
      return studio.completed + " of 9 core tasks" + (check ? " · Check due" : "");
    }
    // A retired desktop checkpoint retains its XP, but carries no checks
    // into the replacement studio.
    if (key) return "Not yet completed";
    if ([4, 5].includes(id) && drive) return "In progress";
    if (run?.review?.total || book.taught[id]) return "Independent check due";
    if (!run && window.bridgeTasks.some(t => t.i === id && book.bridge?.[t.id]))
      return "Practice started";
    if ((run && run.helpStep === run.step) || run?.review?.pending?.length)
      return "Practising with help";
    return run ? "In progress" : "Not yet completed";
  }

  function practiceStatus(entry) {
    if (entry?.passed) return entry.helped ? "Independent after practice" : "Independent";
    if (entry?.helped) return "Independent check due";
    return entry ? "In progress" : "Not yet completed";
  }

  function group(title, rows, earned) {
    const total = rows.filter(row => row.complete).length;
    return `<section class="prGroup">
      <h2><span>${esc(title)}</span><small>${total} of ${rows.length} complete</small></h2>
      ${earned ? `<p class="prEarned">Certificate earned · ${esc(dateLabel(earned))}</p>` : ""}
      <dl>${rows.map(({ name, status, complete }) =>
        `<div><dt>${esc(name)}</dt><dd class="${complete ? "prComplete" : ""}">${esc(status)}</dd></div>`
      ).join("")}</dl>
    </section>`;
  }

  function progressSummary(book) {
    return skillOrder.filter(id => skillProgress.studios[id]).map(id => {
      const studio = book[skillProgress.studios[id]];
      const core = studio?.completed || 0, optional = studio?.extensions.filter(Boolean).length || 0;
      return `<p class="prSummary"><b>${esc(catalogue[id][0])}</b> · ${core} of 9 core tasks · ${optional} of 6 optional extensions</p>`;
    }).join("");
  }

  function outcome(row) {
    if (row.earlier) return "Earlier credit";
    if (row.passed) {
      if (row.retries) return "Independent after practice · " + row.retries + (row.retries === 1 ? " check" : " checks");
      return row.helped ? "Independent after practice" : "Independent";
    }
    if (row.retries) return "Independent check due";
    if (row.helped) return "Practising with help";
    return row.optional ? "Optional" : "No result yet";
  }

  function evidence(book) {
    return skillOrder.map((id, position) => {
      const rows = skillProgress.rows(book, id);
      if (!rows.length) return "";
      const tasks = rows.filter(row => !row.optional);
      const extras = rows.filter(row => row.optional);
      const total = list => list.filter(row => row.passed).length + " of " + list.length;
      const summary = total(tasks) + (extras.length ? ([18,22].includes(id) ? " checks · " : " core · ") + total(extras) + " optional" : " complete");
      const pending = tasks.filter(row => !row.passed && (row.helped || row.retries)).length;
      const label = String(position + 1).padStart(2, "0") + " · " + catalogue[id][0];
      return `<section class="prEvidence">
        <h3><button type="button" aria-expanded="${pending || nextSkill() === id ? "true" : "false"}" aria-controls="prSkills${id}">
          <span>${esc(label)}</span><small>${summary}${pending ? " · Check due" : ""}</small>
        </button></h3>
        <dl id="prSkills${id}">${rows.map((row, i) => {
          const badge = row.optional ? "Optional " + (i + 1 - tasks.length) : String(i + 1);
          return `<div><dt>${badge}. ${esc(row.name)}</dt><dd class="${row.passed ? "prComplete" : row.helped || row.retries ? "prDue" : ""}">${outcome(row)}</dd></div>`;
        }).join("")}</dl>
      </section>`;
    }).join("");
  }

  function recommendation(book) {
    const task = window.nextBridgeTask?.();
    if (task) return "Complete the practice task “" + task.title + "”, then return to your mission.";
    const id = nextSkill();
    if (id < 0) return "Try a new class assignment independently and explain your process to a partner.";
    const title = catalogue[id][0];
    const studio = book[skillProgress.studios[id]];
    if (book.projects?.[id] && projectStudio.sequence(id)) {
      const next=projectStudio.evidence(book,id).find(row=>!row.optional && !row.passed);
      if (next) return "Continue " + title + " with “" + next.name + "”." +
        (next.helped ? " Finish the practice round, then try a new example on your own." :
        next.retries ? " Try the changed example independently." : "");
    }
    if (studio) {
      const row = skillProgress.rows(book, id)[studio.completed];
      if (studio.completed === 9) return "Return to “" + title + "” to finish your mission.";
      if (row.helped) return "Finish “" + row.name + "” in " + title + ", then try a new example on your own.";
      if (row.retries) return "Try “" + row.name + "” in " + title + " on a new example without help.";
      return "Continue " + title + " with “" + row.name + "”.";
    }
    const run = book.runs[id + "test"] || book.runs[id + "learn"];
    if (!skillProgress.studios[id] && (book.taught[id] || run?.review?.total))
      return "Return to “" + title + "” and complete the remaining checks without help.";
    if (trackOf(id) === 2) return "Core missions complete. Try “" + title + "” as an optional challenge.";
    return "Continue with “" + title + "”. " + catalogue[id][3];
  }

  window.openProgressReport = function openProgressReport() {
    const hub = document.getElementById("hub");
    if (hub.hidden || document.getElementById("progressReport")) return;
    if (dialog.open) dialog.close();
    const origin = document.activeElement;
    const scroll = window.scrollY;
    const book = progressBook();
    const pathways = tracks.map((title, track) =>
      group(track === 2 ? title + " · Optional" : title, courseIds(track).map(id => ({
        name: catalogue[id][0],
        complete: passedSkill(id),
        status: skillStatus(book, id),
      })), book.awards[track])
    ).join("");
    const tasks = (window.bridgeTasks || []).map(task => {
      const entry = book.bridge?.[task.id];
      return { name: task.title, complete: !!entry?.passed, status: practiceStatus(entry) };
    });
    const details = evidence(book);
    const date = dateLabel(Date.now());
    const view = document.createElement("article");
    view.id = "progressReport";
    view.setAttribute("aria-labelledby", "prTitle");
    view.innerHTML = `
      <div class="prControls">
        <button type="button" id="prBack">${icon("ArrowLeft", 18)} Back</button>
        <button type="button" id="prPrint">${icon("Printer", 18)} Print or save as PDF</button>
      </div>
      <div class="prSheet">
        <p class="prBrand">ByteQuest Learn · ${date}</p>
        <h1 id="prTitle" tabindex="-1">My progress report</h1>
        <p class="prSummary">${courseIds(0).concat(courseIds(1)).filter(passedSkill).length} of ${courseIds(0).length + courseIds(1).length} core skills complete · ${experience(state)} XP${state.basicsComplete ? " · Computer Ready badge" : ""}</p>
        <p class="prNext"><b>Next step</b> &nbsp;${esc(recommendation(book))}</p>
        ${pathways}
      </div>
      <div class="prSheet">
        <p class="prBrand">ByteQuest Learn · ${date}</p>
        ${progressSummary(book)}
        ${tasks.length ? group("Practice tasks", tasks) : ""}
        ${practiceBadges().length ? `<p class="prEarned"><b>Practice badges</b> · ${practiceBadges().join(" · ")}</p>` : ""}
        <section class="prNotes">
          <h2>How to read this report</h2>
          <p>Independent means the student completed the simulated skill without help or passed a follow-up check. After practice means assisted work preceded an independent pass. Earlier credit comes from a previous version.</p>
          <p>If a student uses help, ask them to tackle an unfamiliar example independently. For the classroom pilot, observe the same skill before and after the program using two different real tasks. Record those observations separately.</p>
          <p>This report reflects one browser profile. On shared computers, check whose progress is showing before sharing the report.</p>
        </section>
        <section class="prReflection">
          <h2><label for="prText">My reflection (optional)</label></h2>
          <p class="prScreen" id="prInfo">What can you do independently now? What will you practise next? Leave out personal details. Your words appear in the printed report and are discarded when you go back.</p>
          <textarea id="prText" class="prScreen" rows="4" autocomplete="off" maxlength="400" aria-describedby="prInfo"></textarea>
          <p id="prPrinted"></p>
        </section>
      </div>
      ${details ? `<div class="prSheet prDetailSheet">
        <p class="prBrand">ByteQuest Learn · ${date}</p>
        <h2>Skill details</h2>
        <p class="prScreen">Open a mission to see your skills. All these details print with your report.</p>
        <p>Checks count fresh examples after help. Replays keep the original result. Optional work never blocks the next mission.</p>
        ${details}
      </div>` : ""}
      <div class="prControls">
          <button type="button" id="prDone">Back</button>
          <button type="button" id="prSave">Print or save as PDF</button>
      </div>`;
    for (const button of view.querySelectorAll(".prEvidence button")) {
      button.onclick = () => button.setAttribute("aria-expanded", button.getAttribute("aria-expanded") !== "true");
    }
    hub.hidden = true;
    document.body.append(view);
    const close = () => {
      view.remove();
      hub.hidden = false;
      const target = hub.contains(origin) ? origin : hub.querySelector(".acMenu, .acLogo");
      target?.focus({ preventScroll: true });
      window.scrollTo(0, scroll);
    };
    view.querySelector("#prBack").onclick = view.querySelector("#prDone").onclick = close;
    view.querySelector("#prPrint").onclick = view.querySelector("#prSave").onclick = () => window.print();
    view.querySelector("#prText").oninput = event => {
      // Never interpolate a learner's reflection as HTML.
      view.querySelector("#prPrinted").textContent = event.target.value.trim().replace(/\s+/g, " ");
    };
    view.addEventListener("keydown", event => {
      if (event.key === "Escape" && !event.isComposing) close();
    });
    window.scrollTo(0, 0);
    view.querySelector("#prTitle").focus({ preventScroll: true });
  };
})();
