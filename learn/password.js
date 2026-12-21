// The only data passed back to a run is a success flag. Never use [data-field]
// or the general workshop/clipboard handlers for these two temporary inputs.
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

function passwordStep(variant = 0) {
  const student = practiceStudents[variant];
  const { first, word, example } = student;
  const objective = word
    ? `Make a different practice password for ${first}. Include the word <b>${word}</b> this time. Type it twice, then choose <b>Change password</b>.`
    : `Make up a password for ${first}. Try combining three unrelated words, a number and a symbol. Type it twice, then choose <b>Change password</b>.`;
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
          : "Mix three unrelated words with a number and a symbol.",
      );
      await show(
        "The ticks show which rules you’ve met. Aim for 14 characters or more.",
        [],
        1800,
      );
      await typeDemo(
        "#pwConfirm",
        "Type it again. Match the capitals and symbols exactly.",
      );
      await show(
        "Always pick a fresh password. Avoid the last 13 you used.",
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

function passwordChecks(value, confirm, student) {
  const { first, last, user, dob, word } = student;
  const types = [
    /[A-Z]/,
    /[a-z]/,
    /[0-9]/,
    /[\x21-\x2f\x3a-\x40\x5b-\x60\x7b-\x7e]/,
  ].map((pattern) => pattern.test(value));
  // The printable punctuation ranges exclude letters, digits and spaces.
  const lower = value.toLowerCase();
  const compact = lower.replace(/[^a-z0-9]/g, "");
  const [day, month, year] = dob.split("/");
  const hasBirthday = [year, day + month, day + Number(month)].some((part) =>
    compact.includes(part),
  );
  const personal = [];
  // Practise avoiding recognisable fragments (three or more consecutive letters).
  for (const text of [user, first, last]) {
    for (let i = 0; i + 3 <= text.length; i++)
      personal.push(text.slice(i, i + 3));
  }
  const hasName = personal.some((part) => compact.includes(part.toLowerCase()));
  const length = [...value].length;
  // A practice safeguard, separate from any live school policy.
  const simple = compact.match(/^([a-z]*)([0-9]*)$/);
  const predictable =
    !!compact &&
    !!simple &&
    [
      "",
      "abc",
      "abcd",
      "abcde",
      "abcdef",
      "qwerty",
      "asdf",
      "letmein",
      "welcome",
      "admin",
      "pass",
      "test",
      "school",
    ].includes(simple[1]) &&
    (simple[2].length <= 2 ||
      ["1234567890", "0123456789", "9876543210"].some((sequence) =>
        sequence.startsWith(simple[2]),
      ));
  const checks = [
    [
      length >= 8,
      "At least 8 characters",
      "Use at least 8 characters. Try three unrelated words and aim for 14 or more.",
    ],
    [
      types.filter(Boolean).length >= 3,
      "At least 3 of these 4 types",
      "Mix capital letters, small letters, numbers and symbols. Use at least three types.",
    ],
    [
      !hasBirthday && !hasName,
      "No name, username or birth date",
      hasBirthday
        ? `Leave out ${first}’s birth date, including the year.`
        : `Remove ${first}’s name or username. Even three characters in a row from them can give it away.`,
    ],
    [
      !/(password|1234567890|qwertyuiop)/i.test(value),
      "No Password, 1234567890 or QWERTYUIOP",
      "Avoid “Password”, “1234567890” and “QWERTYUIOP”, even inside a longer phrase.",
    ],
    [
      !/(.)\1{3,}/i.test(value) && !/^(.{1,4})\1+$/i.test(value),
      "Avoid repeated patterns",
      "A repeated pattern is easy to guess. Try longer, unrelated words.",
    ],
    [
      !predictable &&
        !/^(?:1234?5?6?7?8?9?0?)(?:abc|abcd|qwerty)$/.test(compact),
      "Practice challenge · avoid easy sequences",
      "A sequence can meet the minimum rules and still be easy to guess. Try three unrelated words.",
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
  return { types, length, checks };
}

function passwordAdvice() {
  if ($("#studio").hidden || pc.active !== "studio" || !$("#pwNew"))
    return {
      target: studioTask,
      text: "Open the practice password window from the taskbar.",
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
      <input id="${id}" type="password" aria-describedby="pwWarning" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-1p-ignore data-lpignore="true" data-bwignore>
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
      <div class="pwBrand">${icon("ShieldCheck", 27)}ByteQuest <span>Education Queensland · Simulation</span></div>
      <div id="pwWarning">${icon("Info", 18)} Practice only. Never enter a real password.</div>
      <div class="pwInner">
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
            <h3>Password requirements</h3>
            <ul id="pwRules"></ul>
            <div class="pwHistory"><b>Remember</b> · Don’t reuse any of your last 13 passwords. We can’t check your history here.</div>
          </div>
        </div>
      </div>
    </div>`;
  bindWindow(box, $(".pwEdge"));
  showApp("studio");
  const firstBox = $("#pwNew"),
    secondBox = $("#pwConfirm"),
    message = $("#pwMessage");
  const status = (valid, started) =>
    !started ? "pending" : valid ? "met" : "missing";
  function update() {
    const { checks, types, length } = passwordChecks(
      firstBox.value,
      secondBox.value,
      step.student,
    );
    const typed = length > 0;
    const confirmed = !!secondBox.value;
    const matched = checks.at(-1)[0];
    const missing = checks.findIndex(([valid]) => !valid);
    const categories = ["A–Z", "a–z", "0–9", "! # $ %"];
    $("#pwRules").innerHTML = checks
      .map(([valid, label, help], i) => {
        const last = i === checks.length - 1;
        const met = status(valid, last ? confirmed : typed);
        const mark = met === "pending" ? "○" : valid ? "✓" : "×";
        return `<li class="${met}" ${!valid ? `data-help="${esc(help)}" data-field-target="${last ? "#pwConfirm" : "#pwNew"}"` : ""}>
        <span>${mark}</span><div>${label}${i === 0 && typed ? ` (${length})` : ""}
        ${i === 1 ? `<div class="pwTypes">${categories.map((name, j) => `<span class="${types[j] ? "met" : ""}">${types[j] ? "✓ " : ""}${name}</span>`).join("")}</div>` : ""}</div></li>`;
      })
      .join("");
    firstBox.setAttribute(
      "aria-invalid",
      typed && missing >= 0 && missing < checks.length - 1,
    );
    secondBox.setAttribute("aria-invalid", confirmed && !matched);
    message.className = missing < 0 ? "met" : "";
    message.textContent = !typed
      ? "Try 14 or more characters for a stronger passphrase."
      : missing < 0
        ? length < 14
          ? "Meets the practice minimum. Longer, unrelated words make it harder to guess."
          : "Both entries match. Ready to check."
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
