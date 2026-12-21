// A read-only snapshot. The reflection exists only while this view is open.
(() => {
  const dateLabel = (time) => new Date(time).toLocaleDateString("en-AU", {
    day: "numeric", month: "short", year: "numeric",
  });

  function skillStatus(book, id) {
    const run = book.runs[id + "test"] || book.runs[id + "learn"];
    const word = book.wordStudio, drive = book.driveStudio?.[id];
    if (passedSkill(id)) {
      if (id === 10 && word?.completed !== 9) return "Earlier credit";
      if ([4, 5].includes(id) && !drive?.done) return "Earlier credit";
      // Historical partial credit for Explorer did not complete skill 1.
      if (id !== 1 && book.diagnostic?.passed?.includes(id)) return "Earlier credit";
      if ([1, 9].includes(id) && !book.workspacePassed?.[id]) return "Earlier credit";
      const help = book.taught[id] || (id === 10 && word?.usedCoreHelp) || drive?.usedHelp;
      return help ? "Independent after practice" : "Independent";
    }
    if (id === 10 && word) return word.completed === 9
      ? "Ready to finish" : word.completed + " of 9 core tasks";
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

  function recommendation(book) {
    const task = window.nextBridgeTask?.();
    if (task) return "Complete the practice task “" + task.title + "”, then return to your mission.";
    const id = nextSkill();
    if (id < 0) return "Try a new class assignment independently and explain your process to a partner.";
    const title = catalogue[id][0];
    const run = book.runs[id + "test"] || book.runs[id + "learn"];
    if (book.taught[id] || run?.review?.total)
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
        <p class="prSummary"><b>Microsoft Word</b> · ${book.wordStudio?.completed || 0} of 9 core tasks · ${book.wordStudio?.extensions.filter(Boolean).length || 0} of 6 optional extensions</p>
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
        <div class="prControls">
          <button type="button" id="prDone">Back</button>
          <button type="button" id="prSave">Print or save as PDF</button>
        </div>
      </div>`;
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
