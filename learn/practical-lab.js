// Practice controls only. Nothing here reads the real clipboard, captures the
// screen, changes system settings or saves learner input.
(() => {
  function node(tag, text, cls) {
    const el = document.createElement(tag);
    if (text != null) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }

  function panel(host) {
    const box = node("div", null, "practicalLab");
    box.addEventListener("keydown", e => {
      if (e.key !== "Escape") e.stopPropagation();
    });
    host.replaceChildren(box);
    return box;
  }

  function button(caption, handler, primary = false) {
    const control = node("button", caption, primary ? "practicalAction" : "");
    control.type = "button";
    control.addEventListener("click", handler);
    return control;
  }

  function row(parent, ...items) {
    const group = node("div", null, "practicalRow");
    group.append(...items);
    parent.append(group);
    return group;
  }

  function field(parent, caption, input) {
    const label = node("label", caption);
    label.append(input);
    parent.append(label);
    return input;
  }

  function choice(parent, caption, options) {
    const select = node("select");
    select.append(new Option("Choose…", ""));
    for (const item of options) select.append(new Option(item, item));
    return field(parent, caption, select);
  }

  function toggle(parent, label, update) {
    const checkbox = node("input");
    checkbox.type = "checkbox";
    checkbox.addEventListener("change", update);
    const wrap = node("label", null, "practicalToggle");
    wrap.append(checkbox, label);
    parent.append(wrap);
    return checkbox;
  }

  function example(parent, caption, value) {
    const card = node("div", null, "practicalExample");
    card.append(node("strong", caption), node("span", value));
    parent.append(card);
    return card;
  }

  function edit(host, variant, answer) {
    const box = panel(host);
    const [old, target] = [
      ["Science club meting", "Science club meeting"],
      ["The drma rehearsal", "Drama rehearsal moved"],
      ["Sport carnival", "Sports carnival results"],
    ][variant];
    example(box, "New heading", target);
    const input = field(box, "Draft heading", node("input"));
    input.type = "text";
    input.value = old;
    input.autocomplete = "off";
    input.maxLength = 64;
    input.spellcheck = false;
    let usedShortcut = false;
    function selectAll() {
      input.focus();
      input.select();
      usedShortcut = true;
    }
    function save() {
      if (!usedShortcut)
        return answer(false, "Try the Select all shortcut in the heading first.");
      if (input.value.trim() !== target)
        return answer(false, "Compare each word and capital letter with the new heading.");
      answer(true, "You replaced the heading and saved your edit.");
    }
    input.addEventListener("keydown", e => {
      if (e.isComposing || e.shiftKey || e.altKey || !(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key !== "a" && key !== "s") return;
      e.preventDefault();
      if (!e.repeat) key === "a" ? selectAll() : save();
    });
    row(box, button("Ctrl + A · Select all", selectAll), button("Ctrl + S · Save", save, true));
  }

  function snip(host, variant, answer) {
    const box = panel(host);
    const idRow = ["Student ID", "Sample 042"];
    const rows = [
      [["Project", "River study"], ["Due date", "14 May"], idRow],
      [idRow, ["Venue", "Science lab"], ["Time", "2 pm"]],
      [["Match", "Volleyball"], ["Score", "25–18"], idRow],
    ][variant];
    const first = rows[0] === idRow ? 2 : 0;
    box.append(node("p", "Capture both columns of " + rows[first / 2][0] + " and " +
      rows[first / 2 + 1][0] + ". Keep the student ID out of the snip."));
    const mode = choice(box, "Snipping mode", ["Window", "Rectangle", "Full screen"]);
    const grid = node("div", null, "practicalSnip");
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", "Practice screen");
    const status = node("span", "", "practicalStatus");
    status.setAttribute("role", "status");
    let start = null, end = null, dragStart = null;
    function draw() {
      const last = end ?? start;
      cells.forEach((cell, i) => {
        const inRow = Math.floor(i / 2) >= Math.floor(Math.min(start, last) / 2) &&
          Math.floor(i / 2) <= Math.floor(Math.max(start, last) / 2);
        const inCol = start % 2 !== last % 2 || i % 2 === start % 2;
        cell.setAttribute("aria-pressed", String(start !== null && inRow && inCol));
      });
      status.textContent = start === null ? "Drag or choose two opposite corners." :
        end === null ? "Choose the opposite corner." : "Selection ready. Select a new corner to start again.";
    }
    const cells = rows.flat().map((text, i) => {
      const cell = button(text, () => {
        if (start === null || end !== null) {
          start = i;
          end = null;
        } else end = i;
        draw();
      });
      cell.addEventListener("mousedown", e => {
        if (e.button === 0) dragStart = i;
      });
      cell.addEventListener("mouseup", e => {
        if (e.button === 0 && dragStart !== null && dragStart !== i) {
          start = dragStart;
          end = i;
          draw();
        }
        dragStart = null;
      });
      return cell;
    });
    grid.addEventListener("mouseleave", () => { dragStart = null; });
    grid.append(...cells);
    draw();
    box.append(grid, status, button("Capture snip", () => {
      if (mode.value !== "Rectangle")
        return answer(false, "Choose a mode that lets you crop part of a window.");
      if (end === null) return answer(false, "Choose the opposite corner to finish your selection.");
      const selected = cells.map(c => c.getAttribute("aria-pressed") === "true");
      if (selected.some((on, i) => on && (i < first || i > first + 3)))
        return answer(false, "The snip includes a student ID. Crop out that entire row.");
      if (selected.filter(Boolean).length !== 4)
        return answer(false, "Include both labels and both values in one rectangle.");
      answer(true, "You captured just the required details and protected the student ID.");
    }, true));
  }

  function accountSafety(host, variant, answer) {
    const box = panel(host);
    const [message, file, distraction] = [
      ["A sign-in approval appears while you are reading a report.", "Class photos", "a group chat"],
      ["A message asks for a sign-in code while you are drawing.", "A contact list", "a game"],
      ["A sign-in request arrives during a video lesson.", "Individual results", "a club chat"],
    ][variant];
    box.append(node("p", message + " You didn’t try to sign in. " + file +
      " must stay private, and alerts from " + distraction + " keep interrupting you."));
    function setting(label, options) {
      // Students trying a new example need to read each option again.
      return choice(box, label, options.slice(variant).concat(options.slice(0, variant)));
    }
    const login = setting("Multifactor sign-in", ["Approve now", "Reject and report", "Share the code"]);
    const sharing = setting("File access", ["Anyone with a link", "Entire school", "Only intended recipients"]);
    const footprint = setting("What if a public post is deleted?", ["Every copy disappears", "Screenshots can remain", "Only teachers can see it"]);
    const alerts = setting("Social alerts", ["Pause while studying", "Show all", "Play every sound"]);
    box.append(button("Apply settings", () => {
      if (login.value !== "Reject and report")
        return answer(false, "You didn’t start this sign-in. Keep codes private and tell a teacher or school IT.");
      if (sharing.value !== "Only intended recipients")
        return answer(false, "Check who needs to see the personal information.");
      if (footprint.value !== "Screenshots can remain")
        return answer(false, "Think about what someone could save before a post is removed.");
      if (alerts.value !== "Pause while studying")
        return answer(false, "Which setting protects your study time?");
      answer(true, "You protected the account, restricted sharing and limited distractions.");
    }, true));
  }

  function access(host, variant, answer) {
    const box = panel(host);
    const [size, colour] = [["150%", "Dark"], ["125%", "Light"], ["175%", "Dark"]][variant];
    box.append(node("p", "Set the preview to " + size + " text with " + colour.toLowerCase() + " contrast."));
    const sizeField = choice(box, "Text size", ["100%", "125%", "150%", "175%"]);
    const theme = choice(box, "Contrast style", ["Standard", "Dark", "Light"]);
    const preview = example(box, "Reading preview", "The library opens at 8 am.");
    function update() {
      preview.dataset.contrast = theme.value;
      preview.lastElementChild.style.fontSize = sizeField.value || "100%";
    }
    sizeField.onchange = theme.onchange = update;
    box.append(button("Apply to preview", () => {
      if (sizeField.value !== size) return answer(false, "Match the text percentage to the requested size.");
      if (theme.value !== colour) return answer(false, "Check the contrast style against the requested background.");
      answer(true, "You adjusted text size and contrast in the practice window.");
    }, true));
  }

  function sourceCheck(host, variant, answer) {
    const box = panel(host);
    const [source, statement, claim, corrected, author] = [
      ["Garden diary", "The class planted 12 native shrubs in May.", "In May, 21 shrubs were planted.", "Students added a dozen native shrubs in May.", "Garden club"],
      ["Library report", "Our library lent 40 books in June.", "In June, 14 books were borrowed.", "June borrowing totalled forty books.", "Library team"],
      ["Travel survey", "Eight students rode bicycles to school on Monday.", "Eighteen students cycled on Monday.", "On Monday, eight students arrived by bike.", "Student council"],
    ][variant];
    example(box, source + " · " + author, statement);
    example(box, "AI draft", claim);
    const options = [claim, corrected, statement];
    options.push(...options.splice(0, variant));
    const wording = node("fieldset", null, "practicalPhrases");
    wording.append(node("legend", "Verified paraphrase"));
    let selectedPhrase = "";
    for (const phrase of options) {
      const input = node("input");
      input.type = "radio";
      input.name = "practical-source-" + variant;
      input.addEventListener("change", () => { if (input.checked) selectedPhrase = phrase; });
      const label = node("label", null, "practicalToggle");
      label.append(input, phrase);
      wording.append(label);
    }
    box.append(wording);
    const credit = choice(box, "Source credit", ["My own research", author + " · " + source, "No credit needed"]);
    const art = choice(box, "Illustration", ["Use my own drawing", "Copy a restricted image without permission"]);
    box.append(button("Check submission", () => {
      if (selectedPhrase === statement) return answer(false, "That repeats the source word for word. Choose a paraphrase.");
      if (selectedPhrase !== corrected) return answer(false, "Compare the number in the AI draft with the source.");
      if (credit.value !== author + " · " + source) return answer(false, "Credit the group and the work behind the fact.");
      if (art.value !== "Use my own drawing") return answer(false, "Choose artwork you have permission to use.");
      answer(true, "You corrected the AI claim, credited the source and chose original artwork.");
    }, true));
  }

  function focus(host, variant, answer) {
    const box = panel(host);
    const [task, minutes, tool] = [
      ["Prepare an excursion note", "20", "Word"],
      ["Prepare a speech", "15", "PowerPoint"],
      ["Review sports results", "25", "Excel"],
    ][variant];
    box.append(node("p", task + " in " + tool + " for " + minutes +
      " minutes. Keep your work open, silence chat and schedule a break."));
    const length = choice(box, "Focus session (minutes)", ["15", "20", "25"]);
    const summary = node("div", "", "practicalStatus");
    summary.setAttribute("role", "status");
    function review() {
      summary.textContent = [pause.checked ? "Chat paused" : "Chat active",
        close.checked ? tool + " closed" : tool + " open", rest.checked ? "Break scheduled" : "No break"].join(" · ");
    }
    const pause = toggle(box, "Pause social notifications", review);
    const close = toggle(box, "Close " + tool, review);
    const rest = toggle(box, "Remind me to take a break afterwards", review);
    review();
    box.append(summary, button("Start practice session", () => {
      if (length.value !== minutes) return answer(false, "Check how much time you have available.");
      if (close.checked) return answer(false, "Keep " + tool + " open for your schoolwork.");
      if (!pause.checked) return answer(false, "Chat is still active. Reduce the distraction.");
      if (!rest.checked) return answer(false, "Plan a break after the focus session.");
      answer(true, "You set aside focused work time and scheduled a break.");
    }, true));
  }

  window.practicalTasks = [
    {
      id: "edit-shortcuts", title: "Edit a heading",
      goal: "Select the whole draft using Ctrl + A, type the new heading and save with Ctrl + S. You can use the on-screen shortcut buttons.",
      hint: "Select all before you type so the old heading is replaced.",
      demo: "Click the draft heading. Press Ctrl + A, type the new heading exactly as shown, then press Ctrl + S in the field.",
      render: edit,
    },
    {
      id: "snip", title: "Snip only what you need",
      goal: "Use the practice snipping tool to capture two rows while keeping private information out.",
      hint: "Rectangle lets you choose two opposite corners. Include labels and values.",
      demo: "Choose Rectangle. Select the left cell of the first requested row, then the right cell of the last requested row. Check the student ID is outside the highlight and capture the snip.",
      render: snip,
    },
    {
      id: "account-safety", title: "Manage sign-ins and interruptions",
      goal: "Protect your account and personal information, then limit distractions while studying.",
      hint: "Only approve sign-ins you started. Keep private details within their intended audience and silence interruptions.",
      demo: "Reject and report the unexpected multifactor request. Keep private files restricted. Remember that screenshots can outlast a deleted post. Pause distracting alerts during study time.",
      render: accountSafety,
    },
    {
      id: "access", title: "Make text easier to read",
      goal: "Adjust the text size and contrast for a reader in the practice window.",
      hint: "Use both settings and check the reading preview.",
      demo: "Select the requested percentage, choose the requested contrast style and apply the settings to the preview.",
      render: access,
    },
    {
      id: "source-check", title: "Check an AI draft",
      goal: "Use the original source to correct the draft in fresh words. Credit the source and choose artwork you may use.",
      hint: "Compare the numbers. Credit the original group even when paraphrasing.",
      demo: "Choose a sentence with the right number in different words, select the original group and title, then use your own drawing and check your submission.",
      render: sourceCheck,
    },
    {
      id: "focus", title: "Plan a focus session",
      goal: "Set up a focused work period and a break in the practice planner.",
      hint: "Look at the duration, distraction settings, work app and break reminder.",
      demo: "Choose the requested number of minutes. Pause social notifications, leave the work app open, switch on the break reminder and start the practice session.",
      render: focus,
    },
  ];
})();
