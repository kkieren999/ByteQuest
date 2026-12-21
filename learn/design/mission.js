// A small File Explorer exercise for comparing independent and coached practice.
// All file and clipboard operations stay in memory, separate from the student app.
const mission = $("#mission");
let attempt;
function openMission(mode = "try", example = nextExample) {
  const harder = mode === "stretch";
  const subject = harder || example === 0 ? "Science" : "English";
  const files = harder
    ? [
        ["Reef FINAL.docx", "12 Mar, 10:00"],
        ["Reef draft.docx", "14 Mar, 09:00"],
        ["Reef copy.docx", "11 Mar, 14:30"],
      ]
    : example === 0
      ? [
          ["Science – Cells.docx", "10 Mar, 08:00"],
          ["English – Poems.docx", "10 Mar, 09:15"],
          ["Science – Reefs.pdf", "11 Mar, 11:30"],
          ["Maths – Fractions.pdf", "12 Mar, 09:10"],
        ]
      : [
          ["Maths – Ratio.pdf", "14 Mar, 09:00"],
          ["English – Play.pdf", "14 Mar, 11:20"],
          ["Science – Rocks.pdf", "15 Mar, 12:00"],
          ["English – Story.docx", "15 Mar, 12:15"],
        ];
  const target = harder ? [1] : example === 0 ? [0, 2] : [1, 3];
  const folders = ["Downloads", "Science", "English", "Maths"];
  const a = (attempt = {
    place: 0,
    selected: new Set(),
    cut: [],
    moved: new Set(),
    help: mode === "hint",
    demo: mode === "show",
    finished: false,
  });
  const task = harder
    ? "Move only the most recently edited Reef report into Science."
    : `Move both ${subject} files into Year 7 → ${subject}.`;
  mission.innerHTML = `<div class="row intro"><div><small>${harder ? "Optional challenge" : a.demo ? "Byte’s demonstration" : a.help ? "Guided practice" : "Your turn"}</small><h2>${task}</h2></div><button aria-label="Close practice" onclick="mission.close()">${icon("X")}</button></div>
    <section class="explorer" ${a.demo ? "inert" : ""}>
    <div class="address"><img src="../assets/explorer.png" alt="">File Explorer ${icon("ChevronRight", 15)}<b></b></div>
    <div class="tools"><button id="cut">${icon("Scissors", 16)} Cut</button><button id="paste">${icon("ClipboardPaste", 16)} Paste</button><small></small></div>
    <div class="panes">
      <div class="folders">${folders.map((f, i) => `${i === 1 ? "<span>Year 7</span>" : ""}<button data-place="${i}"><img src="../assets/${i ? "folder" : "down"}.png" alt="">${f}</button>`).join("")}</div>
      <div><div class="columns"><span>Name</span><span>Date modified</span></div><div id="files"></div></div>
    </div>
    </section>
    <div class="assist"><img src="../assets/bot.svg" alt="Byte"><p role="status" id="message"></p><div class="toolsRow"></div></div>
    <span id="mouse" hidden>${icon("MousePointer2", 33)}</span>`;
  const msg = (s, bad = false) => {
    $("#message").textContent = s;
    $("#message").classList.toggle("bad", bad);
  };
  const startMessage = harder
    ? "Which matters more, the filename or the date?"
    : "Try any method you know. The files here are for practice.";
  function paint() {
    $(".address b").textContent =
      (a.place ? "Year 7  ›  " : "") + folders[a.place];
    $("#cut").disabled = !a.selected.size;
    $("#paste").disabled = !a.cut.length;
    $(".tools small").textContent = a.cut.length
      ? a.cut.length + " cut"
      : a.selected.size
        ? a.selected.size + " selected"
        : "";
    document
      .querySelectorAll("[data-place]")
      .forEach((b, i) => b.setAttribute("aria-pressed", a.place === i));
    $("#files").innerHTML =
      files
        .map(([file, date], i) => {
          if ((a.moved.has(i) ? folders.indexOf(subject) : 0) !== a.place)
            return "";
          return `<button draggable="true" class="file ${a.cut.includes(i) ? "faded" : ""}" aria-pressed="${a.selected.has(i)}" data-file="${i}">
      <span><i>${a.selected.has(i) ? icon("Check", 14) : ""}</i>${file.endsWith("pdf") ? icon("FileText", 19) : '<img src="../assets/winWord.png" alt="">'}${file}</span><time>${date}</time></button>`;
        })
        .join("") || '<p class="empty">This folder is empty.</p>';
    for (const b of document.querySelectorAll(".file")) {
      const id = Number(b.dataset.file);
      b.onclick = () => {
        select(id);
        $('[data-file="' + id + '"]')?.focus({ preventScroll: true });
      };
      b.ondragstart = (e) => {
        if (!a.selected.has(id)) a.selected = new Set([id]);
        e.dataTransfer.setData("text/plain", "practice");
        e.dataTransfer.effectAllowed = "move";
      };
    }
  }
  function select(id) {
    if (a.selected.has(id)) a.selected.delete(id);
    else a.selected.add(id);
    a.cut = [];
    paint();
    if (a.help) guide();
  }
  function go(i) {
    a.selected.clear();
    a.place = i;
    paint();
    if (a.help) guide();
  }
  function cut() {
    if (!a.selected.size) return;
    a.cut = [...a.selected];
    paint();
    if (a.help) guide();
  }
  function mistake(text) {
    a.help = true;
    a.cut = [];
    a.selected.clear();
    a.place = 0;
    paint();
    msg(text, true);
  }
  function move(ids, destination) {
    if (!ids.length || a.finished) return;
    if (folders[destination] !== subject)
      return mistake(
        "Check the destination. The files are still safe. Try the " +
          subject +
          " folder.",
      );
    if (ids.some((i) => !target.includes(i)))
      return mistake(
        harder
          ? "That copy is older. Compare the dates and try again."
          : "One file belongs to a different subject. Look for " +
              subject +
              " at the start of the name.",
      );
    ids.forEach((id) => a.moved.add(id));
    a.selected.clear();
    a.cut = [];
    a.place = destination;
    paint();
    if (a.moved.size === target.length) complete();
    else
      msg(
        "One file is in the right place. Go back to Downloads for the other one.",
      );
  }
  function guide() {
    a.help = true;
    if (!harder) $(".intro small").textContent = "Guided practice";
    msg(
      a.cut.length
        ? folders[a.place] === subject
          ? "Choose Paste to finish the move."
          : "Open the " + subject + " folder under Year 7."
        : a.place
          ? "Open Downloads to find the remaining files."
          : a.selected.size
            ? "When you’ve selected the right files, choose Cut or press Ctrl + X."
            : harder
              ? "Compare Date modified. Choose the latest date, even if another file says FINAL."
              : "Tick the files that start with " +
                subject +
                ". You can move them together.",
    );
  }
  function complete() {
    a.finished = true;
    if (a.demo) return;
    if (harder) stretch = true;
    else {
      evidence = Math.max(evidence, a.help ? 1 : 2);
      nextExample = 1 - example;
    }
    render();
    const redo = a.help && !harder;
    mission.innerHTML = `<div class="result">${tag("CheckCheck", "mint")}
      <h2>${harder ? "You found the latest draft!" : redo ? "You did it with Byte" : "You did it independently!"}</h2>
      <p>${harder ? "The 14 March version was the newest. A filename like FINAL can be misleading." : redo ? "The files are in the right folder. Try a different subject without a clue to show you can do it on your own." : "Both files are in " + subject + " and everything else stayed in Downloads. Your skills passport has been updated."}</p>
      <div class="actions">${redo ? btn("Try a new example", "openMission('try'," + (1 - example) + ")") : harder ? btn("Return to Today", "mission.close();location.hash='today'") : btn("Go further", "openMission('stretch')", "Zap")}
      ${btn(harder ? "Try again" : "Finish", "mission.close()" + (harder ? ";openMission('stretch')" : ""), harder ? "RotateCcw" : "Check", "white")}</div></div>`;
  }
  function controls() {
    $(".toolsRow").innerHTML = a.demo
      ? btn(
          "Let me try",
          "openMission('try'," + (1 - example) + ")",
          "ArrowRight",
          "white",
        )
      : `<button id="hint">${icon("Lightbulb", 16)} Hint</button>${harder ? "" : btn("Show me", "openMission('show'," + example + ")", "Play", "white")}`;
    if (!a.demo) $("#hint").onclick = guide;
  }
  for (const b of document.querySelectorAll("[data-place]")) {
    const dest = Number(b.dataset.place);
    b.onclick = () => go(dest);
    b.ondragover = (e) => {
      e.preventDefault();
      b.classList.add("over");
    };
    b.ondragleave = () => b.classList.remove("over");
    b.ondrop = (e) => {
      e.preventDefault();
      b.classList.remove("over");
      move([...a.selected], dest);
    };
  }
  $("#cut").onclick = cut;
  $("#paste").onclick = () => move(a.cut, a.place);
  mission.onkeydown = (e) => {
    if (a.demo || a.finished || !(e.ctrlKey || e.metaKey) || e.altKey) return;
    if (e.key.toLowerCase() === "x") {
      e.preventDefault();
      cut();
    }
    if (e.key.toLowerCase() === "v") {
      e.preventDefault();
      move(a.cut, a.place);
    }
  };
  paint();
  controls();
  if (!mission.open) mission.showModal();
  mission.scrollTop = 0;
  if (a.help) guide();
  else msg(startMessage);
  if (a.demo) requestAnimationFrame(demonstrate);

  async function demonstrate() {
    if (attempt !== a || !mission.open) return;
    const mouse = $("#mouse");
    mouse.hidden = false;
    const actions = [
      ...target.map((t, i) => [
        '[data-file="' + t + '"]',
        i
          ? "Select the other " + subject + " file too."
          : "Tick the first " + subject + " file.",
        () => select(t),
      ]),
      ["#cut", "Choose Cut. Ctrl + X works too.", cut],
      [
        '[data-place="' + folders.indexOf(subject) + '"]',
        "Open Year 7 → " + subject + ".",
        () => go(folders.indexOf(subject)),
      ],
      ["#paste", "Choose Paste or press Ctrl + V.", () => move(a.cut, a.place)],
    ];
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const active = () => attempt === a && mission.open;
    for (const [selector, caption, action] of actions) {
      if (!active()) return;
      msg(caption);
      const el = $(selector),
        rect = el.getBoundingClientRect(),
        base = mission.getBoundingClientRect();
      mouse.style.left =
        rect.left - base.left + Math.min(30, rect.width / 2) + "px";
      mouse.style.top =
        rect.top - base.top + mission.scrollTop + rect.height / 2 + "px";
      await wait(650);
      if (!active()) return;
      el.classList.add("pointed");
      await wait(480);
      if (!active()) return;
      el.classList.remove("pointed");
      action();
      await wait(350);
    }
    if (!active()) return;
    mouse.hidden = true;
    msg("Both files have moved. Now try it yourself with a different subject.");
    $(".toolsRow").innerHTML = btn(
      "My turn",
      "openMission('try'," + (1 - example) + ")",
    );
  }
}
