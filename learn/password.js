// The only data passed back to a run is a success flag. Never use [data-field]
// or the general workshop/clipboard handlers for these two temporary inputs.
const practicePhraseLength = 15;
const practiceStudents = [
  {
    first: "Maya",
    last: "Chen",
    user: "mchen47",
    dob: "16/04/2013",
    word: "",
    example: "Tuba7!ReefMango",
  },
  {
    first: "Luis",
    last: "Diaz",
    user: "ldiaz52",
    dob: "23/08/2012",
    word: "kite",
    example: "Kite4!OliveDrum",
  },
  {
    first: "Zara",
    last: "Park",
    user: "zpark68",
    dob: "18/03/2013",
    word: "moon",
    example: "Moon8!PianoPlum",
  },
];

// The lesson uses only public, invented examples. Its decisions live on the
// current screen. Reopening the window in the same attempt keeps the lesson.
const passwordLessonSeen = new WeakSet();
const samplePhrase = "velvet otter lantern";
const weekDays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const weekdaySequences = weekDays.map((day, i) =>
  day + weekDays[(i + 1) % 7] + weekDays[(i + 2) % 7]);
const passwordLesson = [
  {
    title: "Which would be hardest to guess?",
    intro: "Maya Chen needs a school passphrase. She was born in 2013. Choose the strongest of these practice examples.",
    clue: "Length helps. Look for at least 15 characters and three words that don’t go together. Leave out Maya’s personal details.",
    options: [
      ["Names", "MayaChenSchool2013!", "Long enough, but a classmate might know Maya’s name, school and birth year. Leave out personal clues."],
      ["Distinct", samplePhrase],
      ["Sequence", "Monday Tuesday Wednesday", "This is long, but the days follow a familiar pattern. Look for words that are harder to predict."],
    ],
  },
  {
    title: "One phrase for two accounts?",
    intro: "Maya already uses those words for a game. What should she do for school?",
    result: "Those three unrelated words make a long phrase that’s harder to predict.",
    clue: "If someone learns the game password, protect the school account with completely different words.",
    options: [
      ["Reuse", "Use the same phrase", "If the game password leaks, someone could also open Maya’s school account. Try another choice."],
      ["Suffix", "Add a 1 to the end", "A small change is easy to predict if the original leaks. Choose entirely new words."],
      ["Fresh", "Make a completely different phrase"],
    ],
  },
  {
    title: "Your turn to protect Maya",
    result: "A different passphrase for each account limits the harm if one leaks.",
    intro: "Picture three unrelated things, such as an object, a place and a sound. Invent your own words for this exercise.",
    clue: "Choose Create a practice phrase, then type an invented example twice.",
  },
];

function teachPassphrases(host, start) {
  function draw(index) {
    const { title, intro, options, result } = passwordLesson[index];
    host.dataset.round = index;
    host.innerHTML = `<div class="pwJourney" aria-label="Part ${index + 1} of 3">
      ${["Spot clues", "Keep it unique", "Create"].map((label, i) =>
        `<span class="${i <= index ? "active" : ""}"${i === index ? ' aria-current="step"' : ""}><b>${i < index ? "✓" : i + 1}</b> ${label}</span>`
      ).join("")}
    </div>
    ${result ? `<p class="pwWin">${icon("CheckCircle2", 20)}${result}</p>` : ""}
    <h2 tabindex="-1">${title}</h2>
    <p>${intro}</p>
    ${options
      ? `<div class="pwPicks">${options.map(([id, text], i) =>
          `<button type="button" id="pwLesson${id}"><b>${"ABC"[i]}</b>${text}</button>`
        ).join("")}</div><p id="pwReason" role="status"></p>`
      : `<ul class="pwRecap"><li>Use at least ${practicePhraseLength} characters. Spaces count between words.</li>
          <li>Avoid personal clues and familiar sequences.</li>
          <li>Keep real passwords private. Never use classroom examples for a real account.</li></ul>
         <button type="button" id="pwLessonContinue">Create a practice phrase ${icon("ArrowRight", 17)}</button>`}`;
    if (index && !demo) host.querySelector("h2").focus({ preventScroll: true });
    host.closest(".pwPage").scrollTop = 0;
    if (!options) {
      $("#pwLessonContinue").onclick = start;
      return;
    }
    for (const [id, , reason] of options) {
      const button = $("#pwLesson" + id);
      button.onclick = () => {
        clearCue();
        if (!reason) return draw(index + 1);
        button.classList.add("pwTried");
        const feedback = $("#pwReason");
        feedback.textContent = reason;
        feedback.scrollIntoView({ block: "nearest" });
      };
    }
  }
  draw(0);
}

function passwordStep(variant = 0) {
  const student = practiceStudents[variant];
  const { first, word, example } = student;
  const objective = `${word ? "" : "Help Maya choose safely. "}Invent a new passphrase for ${first} with at least ${practicePhraseLength} characters. Combine three unrelated words${word ? `, including <b>${word}</b>` : ""}. Type it twice, then choose <b>Change password</b>.`;
  return {
    kind: "skill",
    app: "password",
    student,
    title: word ? "A new student, a new phrase" : "Make a practice passphrase",
    body: objective,
    objective,
    where: () => r.loc,
    get tip() {
      return passwordAdvice().text;
    },
    focus: () => passwordAdvice().target,
    ok: () => !!r.work.passwordDone,
    async show({ click, show }) {
      if ($("#pwLessonDistinct")) {
        await click("#pwLessonDistinct", "Choose unrelated words. Names and days of the week are predictable.", (el) => el.click());
        await click("#pwLessonFresh", "Give each account its own passphrase.", (el) => el.click());
        await click("#pwLessonContinue", "Now make a fresh example.", (el) => el.click());
      }
      const typeDemo = async (selector, message) => {
        await click(selector, message, () => {});
        const field = $(selector);
        for (const char of example) {
          field.value += char;
          field.dispatchEvent(new Event("input"));
          const keys =
            char === "!"
              ? ["Shift", "1"]
              : /[A-Z]/.test(char)
                ? ["Shift", char]
                : [char.toUpperCase()];
          await show(message, keys, 170);
        }
      };
      await click(
        '[aria-controls="pwNew"]',
        "Show this made-up example.",
        (el) => el.click(),
      );
      await typeDemo(
        "#pwNew",
        word
          ? `Include “${word}” and two unrelated words.`
          : "Pick three unrelated words. Capitals, spaces, numbers or symbols can separate them.",
      );
      await show(
        `Use at least ${practicePhraseLength} characters. Long phrases can still be easy to guess. Avoid names and patterns.`,
        [],
        1800,
      );
      await typeDemo(
        "#pwConfirm",
        "Type it again. Match the capitals and symbols exactly.",
      );
      await show(
        "Use a unique passphrase for every account. Follow your school’s rules.",
        [],
        1600,
      );
      await click(
        "#pwSubmit",
        "Check the practice password. No real account changes.",
        (el) => el.click(),
      );
    },
  };
}

function passwordChecks(value, confirm, student, demonstration = false) {
  const { first, last, user, dob, word } = student;
  // Word boundaries are a teaching aid for this exercise. The simulation
  // cannot judge how closely words relate or check a student's real accounts.
  const words =
    value
      .replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2")
      .toLowerCase()
      .match(/\p{L}[\p{L}\p{M}]+/gu) || [];
  const lower = value.toLowerCase();
  const compact = lower.replace(/[^a-z0-9]/g, "");
  const [day, month, year] = dob.split("/");
  const hasBirthday = [year, day + month, day + Number(month)].some((part) =>
    compact.includes(part),
  );
  // A name embedded in an unrelated word (e.g. Chen in kitchen) is accidental.
  const hasName =
    compact.includes(user.toLowerCase()) ||
    compact.includes((first + last).toLowerCase()) ||
    [first, last].some((part) => words.includes(part.toLowerCase()));
  const length = [...value.trim()].length;
  const copied = !demonstration &&
    [samplePhrase, ...practiceStudents.map(s => s.example)].some(text =>
      compact.includes(text.toLowerCase().replace(/[^a-z0-9]/g, "")));
  const checks = [
    [
      length >= practicePhraseLength,
      `At least ${practicePhraseLength} characters`,
      `Use at least ${practicePhraseLength} characters. Try three unrelated words with spaces between them.`,
    ],
    [
      new Set(words).size >= 3,
      "Practice task · 3 different words",
      "Show three different words of two or more letters. Separate them with spaces, capitals, numbers or symbols.",
    ],
    [
      !hasBirthday && !hasName,
      "No name, username or birth date",
      hasBirthday
        ? `Leave out ${first}’s birth date, including the year.`
        : `Remove ${first}’s name or username. Choose words unrelated to the student.`,
    ],
    [
      !/(password|12345|54321|qwerty|abcde|letmein)/.test(compact) &&
        !weekdaySequences.some(sequence => compact.includes(sequence)),
      "No obvious sequences like QWERTY",
      "Avoid familiar sequences such as consecutive days, 12345 or QWERTY, and phrases like “password” or “let me in”.",
    ],
    [
      !/(.)\1{3,}/iu.test(value) && !/^(.+)\1+$/iu.test(compact),
      "Avoid repeated patterns",
      "A repeated pattern is easy to guess. Try longer, unrelated words.",
    ],
    [
      !copied,
      "Your own invented phrase",
      "That contains a classroom example. Invent a different phrase with three unrelated words.",
    ],
    ...(word
      ? [
          [
            lower.includes(word),
            `This task only · include “${word}”`,
            `For this quick check, include “${word}” in your made-up phrase.`,
          ],
        ]
      : []),
    [
      !!value && value === confirm,
      "Both passwords match",
      confirm
        ? "The two entries differ. Check every capital, number and symbol."
        : "Type the same practice password in the second box.",
    ],
  ];
  return { length, checks };
}

function passwordAdvice() {
  if ($("#studio").hidden || pc.active !== "studio" || !$("#pwNew"))
    return {
      target: studioTask,
      text: "Open the practice password window from the taskbar.",
    };
  const lesson = $("#pwLesson");
  if (lesson && !lesson.hidden)
    return {
      target: lesson.dataset.round === "2" ? "#pwLessonContinue" : "#pwLesson .pwPicks",
      text: passwordLesson[lesson.dataset.round].clue,
    };
  const missing = $("#pwRules [data-help]");
  return missing
    ? { target: missing.dataset.fieldTarget, text: missing.dataset.help }
    : {
        target: "#pwSubmit",
        text: "Choose Change password to finish this practice.",
      };
}

function clearPasswordPractice(root = document) {
  for (const field of root.querySelectorAll(".pwField input")) {
    field.value = "";
    field.type = "password";
  }
}
window.addEventListener("pagehide", () => clearPasswordPractice());
window.addEventListener("pageshow", (event) => {
  if (event.persisted) $("#pwClear")?.click();
});

function openPasswordPractice(step) {
  const box = $("#studio");
  // Reopening Edge from Start should restore the current task, like the taskbar.
  if (box.querySelector("#pwNew")) return showApp("studio");
  const { first, last, user, dob } = step.student;
  const field = (id, label) => `<label for="${id}">${label}</label>
    <div class="pwField">
      <input id="${id}" type="password" maxlength="128" aria-describedby="pwWarning" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-1p-ignore data-lpignore="true" data-bwignore>
      <button type="button" aria-controls="${id}" aria-label="Show ${label.toLowerCase()}" aria-pressed="false">${icon("Eye", 19)}</button>
    </div>`;
  $(studioTask).innerHTML = appBadge("password");
  $(studioTask).setAttribute(
    "aria-label",
    "Microsoft Edge · Password practice",
  );
  box.classList.add("max");
  box.innerHTML = `<div class="sysTop pwEdge">
      <span>${appBadge("password")}Change password · Practice</span>
      <div class="space"></div>${pcControls("studio")}</div>
    <div class="pwAddress" aria-hidden="true">${icon("ArrowLeft", 16)}${icon("RotateCw", 15)}
      <span>${icon("Globe", 14)} https://school.example/password-practice</span>${icon("Ellipsis")}</div>
    <div class="pwPage">
      <div class="pwBrand">${icon("ShieldCheck", 27)}ByteQuest Academy <span>Fictional school · Simulation</span></div>
      <div id="pwWarning">${icon("Info", 18)} Practice only. Never enter a real password.</div>
      <section class="pwInner" id="pwLesson" hidden aria-label="Passphrase practice"></section>
      <div class="pwInner" id="pwCreation">
        <h2>Change password</h2>
        <div class="pwProfile">Fictional student <b>${first} ${last}</b> · ${user} · Born ${dob}</div>
        <div class="pwColumns">
          <div class="pwInputs">
            ${field("pwNew", "New password")}
            ${field("pwConfirm", "Confirm new password")}
            <div class="pwActions"><button id="pwSubmit">Change password</button><button id="pwClear">Clear</button></div>
            <div id="pwMessage" role="status"></div>
            <div class="pwPrivate">${icon("Lock", 15)} Only your progress is saved. ByteQuest never saves or sends your password.</div>
          </div>
          <div class="pwGuide">
            <h3>Practice rules</h3>
            <ul id="pwRules"></ul>
            <div class="pwHistory"><b>In real life</b> · Use a unique, unpredictable passphrase for each account. Follow your school’s rules. Never reuse a practice example.</div>
          </div>
        </div>
      </div>
    </div>`;
  bindWindow(box, $(".pwEdge"));
  showApp("studio");
  const firstBox = $("#pwNew"),
    secondBox = $("#pwConfirm"),
    message = $("#pwMessage"),
    lesson = $("#pwLesson"),
    creation = $("#pwCreation");
  if (!step.student.word && !passwordLessonSeen.has(step)) {
    creation.hidden = true;
    lesson.hidden = false;
    teachPassphrases(lesson, () => {
      clearCue();
      if (!demo) passwordLessonSeen.add(step);
      lesson.hidden = true;
      lesson.replaceChildren();
      creation.hidden = false;
      if (!demo) firstBox.focus();
    });
  }
  const status = (valid, started) =>
    !started ? "pending" : valid ? "met" : "missing";
  function update() {
    const { checks, length } = passwordChecks(
      firstBox.value,
      secondBox.value,
      step.student,
      !!demo,
    );
    const typed = length > 0;
    const confirmed = !!secondBox.value;
    const matched = checks.at(-1)[0];
    const missing = checks.findIndex(([valid]) => !valid);
    $("#pwRules").innerHTML = checks
      .map(([valid, label, help], i) => {
        const last = i === checks.length - 1;
        const met = status(valid, last ? confirmed : typed);
        const mark = met === "pending" ? "○" : valid ? "✓" : "×";
        return `<li class="${met}" ${!valid ? `data-help="${esc(help)}" data-field-target="${last ? "#pwConfirm" : "#pwNew"}"` : ""}>
        <span>${mark}</span><div>${label}${i === 0 && typed ? ` (${length})` : ""}</div></li>`;
      })
      .join("");
    firstBox.setAttribute(
      "aria-invalid",
      typed && missing >= 0 && missing < checks.length - 1,
    );
    secondBox.setAttribute("aria-invalid", confirmed && !matched);
    message.className = missing < 0 ? "met" : "";
    message.textContent = !typed
      ? "Pick three unrelated words. Try spaces between them. Leave out personal details."
      : missing < 0
        ? "Both entries match. Could someone who knows you guess those words?"
        : checks[missing][2];
  }
  function clear() {
    clearPasswordPractice(box);
    box.querySelectorAll(".pwField button").forEach((button) => {
      button.setAttribute("aria-pressed", "false");
      button.innerHTML = icon("Eye", 19);
    });
    update();
  }
  function submit() {
    if (!lesson.hidden) return;
    update();
    const missing = $("#pwRules [data-help]");
    if (missing) {
      message.className = "missing";
      message.textContent = missing.dataset.help;
      $(missing.dataset.fieldTarget).focus();
      tone(false);
      animateIn(message, "shake");
      return;
    }
    clear();
    r.work.passwordDone = true;
    report();
  }
  for (const input of [firstBox, secondBox]) {
    const eye = input.nextElementSibling;
    eye.onclick = () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      eye.setAttribute("aria-pressed", String(show));
      eye.innerHTML = icon(show ? "EyeOff" : "Eye", 19);
      if (!demo && document.activeElement === eye) input.focus();
    };
    input.oninput = () => {
      if (!demo) {
        clearCue();
        $("#feedback").textContent = "";
      }
      update();
    };
    input.onkeydown = (e) => {
      if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        if (input === firstBox) secondBox.focus();
        else submit();
      }
    };
    for (const event of [
      "copy",
      "cut",
      "paste",
      "contextmenu",
      "dragstart",
      "drop",
    ]) {
      input.addEventListener(event, (e) => {
        e.preventDefault();
        e.stopPropagation();
        message.className = "";
        message.textContent =
          "Type a made-up example here. The clipboard is off for this practice.";
      });
    }
  }
  $("#pwClear").onclick = () => {
    clear();
    firstBox.focus();
  };
  $("#pwSubmit").onclick = submit;
  update();
}
