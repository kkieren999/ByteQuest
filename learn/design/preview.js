// Standalone design study. Sample progress exists only while this page is open.
const $ = (selector) => document.querySelector(selector);
const icon = (name, size = 19) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const views = [
  ["today", "Today", "House"],
  ["plan", "Course plan", "CalendarDays"],
  ["passport", "Skills passport", "BookMarked"],
];
const term = [
  [
    "Laptop essentials",
    "Laptop",
    "Get ready for class",
    "Connect to the school network, open the learning portal and lock your screen before you step away.",
  ],
  [
    "Windows & shortcuts",
    "LayoutGrid",
    "Work across two windows",
    "Open a document and a web page side by side. Copy a sentence into the document and undo your last edit.",
  ],
  [
    "Files & folders",
    "FolderClosed",
    "Organise your downloads",
    "Move the two Science files into Year 7 → Science. Leave the other files in Downloads.",
  ],
  [
    "OneDrive",
    "Cloud",
    "Find yesterday’s work",
    "Save a report to OneDrive, check the sync symbol, close it and find it again. Share it with just your teacher.",
  ],
  [
    "School assignments",
    "ClipboardCheck",
    "Submit the right version",
    "Download the template, complete the worksheet and attach the final copy. Find the submission receipt and your feedback.",
  ],
  [
    "Word & PDF",
    "FileText",
    "Publish a short report",
    "Add a title, headings and an image. Export a PDF and check it opens. Keep the editable Word file.",
  ],
  [
    "Research",
    "Globe",
    "Check a claim",
    "Compare two web pages about the same question. Explain which source you trust and credit it in your notes.",
  ],
  [
    "Safety & email",
    "ShieldCheck",
    "Spot the suspicious link",
    "Check a message from an unfamiliar sender. Report it safely and write a clear email asking your teacher for help.",
  ],
  [
    "Excel & PowerPoint",
    "Table2",
    "Explain your data",
    "Turn class survey results into a chart and add it to a slide with one clear conclusion.",
  ],
  [
    "Independent challenge",
    "Flag",
    "Rescue a missing assignment",
    "Find the latest safe copy of your missing project, fix the sync issue and turn it in. Explain what you checked.",
  ],
];
const sprint = [
  [
    "Windows essentials",
    "Laptop",
    "Get ready for class",
    "Open two apps, switch windows and create a Year 7 folder. Lock the screen before stepping away.",
  ],
  term[2],
  [
    "Save & submit",
    "ClipboardCheck",
    "Hand in a report",
    "Download a new brief, save it to OneDrive, check sync and submit a PDF. Find proof that it arrived.",
  ],
];
const groups = [
  [
    "Device & Windows",
    "Monitor",
    "blue",
    4,
    [
      "Sign in, lock and shut down safely",
      "Connect to school Wi-Fi",
      "Change volume and brightness",
      "Find and open an app",
      "Work across two windows",
      "Take a screenshot",
    ],
  ],
  [
    "Keyboard & mouse",
    "Keyboard",
    "mint",
    2,
    [
      "Edit a sentence accurately",
      "Cut, copy, paste and undo",
      "Use Windows shortcuts",
      "Select several files or words",
    ],
  ],
  [
    "Files & cloud",
    "FolderClosed",
    "gold",
    1,
    [
      "Create subject folders",
      "Move files into subject folders",
      "Recognise common file types",
      "Save in the right place",
      "Find a download",
      "Retrieve an earlier file",
      "Check OneDrive sync",
      "Share with the right people",
    ],
  ],
  [
    "Schoolwork",
    "NotebookPen",
    "violet",
    1,
    [
      "Open class resources",
      "Download a template",
      "Format a Word document",
      "Create a presentation",
      "Create an Excel chart",
      "Export a PDF",
      "Submit and check a receipt",
      "Find teacher feedback",
    ],
  ],
  [
    "Research & communication",
    "Globe",
    "rose",
    0,
    [
      "Search with useful keywords",
      "Check who wrote a source",
      "Credit a source",
      "Write a school email",
      "Co-edit a document",
    ],
  ],
  [
    "Safety & independence",
    "ShieldCheck",
    "sky",
    1,
    [
      "Protect passwords and privacy",
      "Spot a suspicious message",
      "Follow school device rules",
      "Report harmful behaviour",
      "Fix a common problem safely",
      "Describe a technical problem",
      "Explain responsible AI use",
    ],
  ],
];
let short = new URLSearchParams(location.search).has("short");
let week = short ? 1 : 2;
let evidence = 0,
  stretch = false,
  nextExample = 0;
const num = (n) => String(n).padStart(2, "0");
const plan = () => (short ? sprint : term);
const current = () => (short ? 1 : 2);
const unit = () => (short ? "Lesson" : "Week");
const route = () =>
  views.find(([id]) => location.hash === "#" + id)?.[0] || "today";
const btn = (text, action, ic = "ArrowRight", style = "primary") =>
  `<button class="${style}" onclick="${action}">${text}${icon(ic, 18)}</button>`;
const tag = (ic, colour = "blue") =>
  `<span class="tile ${colour}">${icon(ic, 23)}</span>`;
const marker = (n) =>
  `<span class="marker ${n === 2 ? "done" : n === 1 ? "active" : ""}">${n === 2 ? icon("Check", 16) : n === 1 ? "<i></i>" : ""}</span>`;
const info = $("#info");
function openInfo(title, html, ic = "BookOpen") {
  info.innerHTML = `<div class="row">${tag(ic)}<button aria-label="Close" onclick="info.close()">${icon("X")}</button></div><h2 id="infoTitle">${title}</h2>${html}`;
  info.showModal();
}
function about() {
  openInfo(
    "Compare three starting points",
    `<p>This preview uses sample progress. You can switch between a three-lesson introduction and a ten-week course.</p>
    <p><b>Today</b> gives students one practical goal. Try moving the files yourself, or watch Byte first and then try a fresh example.</p>
    <p><b>Course plan</b> shows the class sequence. <b>Skills passport</b> shows which skills students can use on their own.</p>
    <p>Only the Downloads activity is playable here. Nothing in this preview changes your Ctrl Academy save.</p>
    ${btn("Explore Today", "info.close();location.hash='today'")}`,
  );
}
function switchPlan(value) {
  short = value === "short";
  week = current();
  history.replaceState(
    null,
    "",
    location.pathname + (short ? "?short" : "") + location.hash,
  );
  render();
}
function render() {
  const id = route();
  $("nav").innerHTML = views
    .map(
      ([path, title, ic]) =>
        `<a href="#${path}" ${id === path ? 'aria-current="page"' : ""}>${icon(ic, 17)}${title}</a>`,
    )
    .join("");
  const heading = {
    today: "Today’s practice",
    plan: short ? "Your three lessons" : "Your term plan",
    passport: "Skills passport",
  }[id];
  $("main").innerHTML =
    `<div class="pageTitle row"><div><small>Year 7 <em> / </em> Digital skills</small><h1>${heading}</h1></div>
    ${id === "passport" ? `<span class="count">${9 + (evidence === 2 ? 1 : 0)} <span>/ 38 independent</span></span>` : `<label class="pacing">${icon("CalendarDays", 17)}<select aria-label="Compare course lengths" onchange="switchPlan(this.value)"><option value="long">10-week course</option><option value="short" ${short ? "selected" : ""}>3 lessons</option></select>${icon("ChevronDown", 16)}</label>`}
  </div>${id === "plan" ? course() : id === "passport" ? passport() : today()}`;
}
function today() {
  const step = evidence === 2 ? 2 : 1;
  const subject = nextExample ? "English" : "Science";
  return `<div class="today grid">
  <section class="feature">
    <div class="heroCopy">
      <div class="eyebrow">${unit()} ${num(current() + 1)} <i></i> Files &amp; folders</div>
      <h2>${evidence === 2 ? "Downloads sorted!" : evidence === 1 ? "Try a fresh set of files" : "Organise your downloads"}</h2>
      <p>${evidence === 2 ? "You moved the right files on your own. Try choosing the latest draft when several versions look alike." : `Move both ${subject} files into Year 7 → ${subject}. Leave the other files in Downloads.`}</p>
      <div class="actions">${evidence === 2 ? btn("Go further", "openMission('stretch')", "Zap") + btn("Practise again", "openMission()", "RotateCcw", "white") : btn(evidence === 1 ? "Try again" : "Try it myself", "openMission()") + btn("Show me", "openMission('show')", "Play", "white")}</div>
    </div>
    <img class="art" src="folder.svg" alt="">
  </section>
  <section class="card list"><div class="row"><h2>${short ? "This lesson" : "This week"}</h2><span class="fraction">${step} of 3</span></div>
    <div class="track"><i style="width:${(step * 100) / 3}%"></i></div>
    ${["Create subject folders", "Organise your downloads", "Find a saved file"].map((t, i) => `<button class="goal ${i === step ? "now" : ""}" onclick="${i === 1 ? "openMission()" : "goalInfo(" + i + ")"}">${marker(i < step ? 2 : i === step ? 1 : 0)}<span>${t}<sub>${i < step ? "Independent" : i === 1 && evidence === 1 ? "Practised with Byte" : i === step ? "Up next · 5 min" : "3 min"}</sub></span>${icon("ChevronRight", 16)}</button>`).join("")}
    <a class="link" href="#plan">View course plan ${icon("ArrowRight", 16)}</a>
  </section>
  <div class="extras">
    <button class="card extra" onclick="showTip()"><img src="../assets/bot.svg" alt=""><span>Ask Byte<sub>Get a clue for this task</sub></span>${icon("ChevronRight")}</button>
    <button class="card extra" onclick="openMission('stretch')">${tag("Zap", "gold")}<span>Go further<sub>${stretch ? "Latest version found ✓" : "Spot the latest draft · Optional"}</sub></span>${icon("ChevronRight")}</button>
  </div>
  <a href="#passport" class="card extra progress">${tag("BookMarked", "mint")}<span>Skills passport<sub>${9 + (evidence === 2 ? 1 : 0)} skills demonstrated independently</sub></span>${icon("ChevronRight")}</a>
 </div>`;
}
function showTip() {
  openInfo(
    "Byte’s clue",
    `<p>Look at the subject at the start of each filename. Tick the two matching boxes, then choose <b>Cut</b>. Open the subject folder and choose <b>Paste</b>.</p><p>You can also drag the files onto the folder.</p>${btn("Practise with this clue", "info.close();openMission('hint')")}`,
    "Lightbulb",
  );
}
function goalInfo(n) {
  openInfo(
    n ? "Find a saved file" : "Create subject folders",
    n
      ? `<p>Close your work. Now find and reopen your report without using the list of recent files.</p><p>Check the filename, folder and date before opening it.</p>`
      : `<p>In Documents, create a Year 7 folder with a separate folder for each subject.</p><p class="pass">✓ Demonstrated independently</p>`,
    "FolderClosed",
  );
}
function pickWeek(index) {
  week = index;
  render();
  if (matchMedia("(max-width:940px)").matches)
    $(".spotlight").scrollIntoView({ block: "nearest" });
}
function course() {
  const [title, ic, task, brief] = plan()[week];
  return `<div class="grid course"><section class="card weeks">
 ${plan()
   .map(
     ([name, ic], i) =>
       `<button onclick="pickWeek(${i})" aria-pressed="${i === week}"><small>${unit()} ${num(i + 1)}</small>${icon(ic)}<span>${name}</span>${i < current() ? marker(2) : i === current() ? "<b>Current</b>" : icon("ChevronRight", 16)}</button>`,
   )
   .join("")}</section>
 <section class="card spotlight">${tag(ic)}<small>${unit()} ${num(week + 1)} · ${short ? "15–20 min" : "Practical task"}</small><h2>${task}</h2><p>${brief}</p>
 ${week === current() ? `<img src="folder.svg" alt="">${btn("Open Today", "location.hash='today'")}` : `<div class="box"><b>Independent check</b><p>Try a different example without hints. Explain how you checked your work.</p></div>${btn("Back to this " + unit().toLowerCase(), "pickWeek(current())", "ArrowLeft", "white")}`}</section></div>`;
}
function know(g, i) {
  if (g === 2 && i === 1) return evidence;
  return i < groups[g][3] ? 2 : 0;
}
function passport() {
  return `<div class="legend"><span>${marker(2)}Independent</span><span>${marker(1)}With support</span><span>${marker(0)}Still to try</span></div>
 <div class="groups">${groups
   .map(
     (
       [name, ic, colour, c, items],
       g,
     ) => `<button class="card group" onclick="showGroup(${g})"><span class="row">${tag(ic, colour)}<b>${c + (g === 2 && evidence === 2 ? 1 : 0)} / ${items.length}</b></span><strong>${name}</strong>
 <span class="ticks">${items.map((_, i) => `<i class="n${know(g, i)}"></i>`).join("")}</span>
 <span class="row">Review skills ${icon("ArrowRight", 16)}</span></button>`,
   )
   .join("")}</div>
 <button class="card extra certificate" onclick="certificateInfo()">${tag("GraduationCap", "violet")}<span>Digital essentials certificate<sub>See the five practical checks</sub></span>${icon("ChevronRight")}</button>`;
}
function showGroup(g) {
  const [name, ic, , , items] = groups[g];
  openInfo(
    name,
    `<p>Independent means you completed a fresh task without a prompt.</p>${items.map((item, i) => `<div class="check">${marker(know(g, i))}${item}<sub>${["To try", "With support", "Independent"][know(g, i)]}</sub></div>`).join("")}
 ${g === 2 ? btn("Practise in Downloads", "info.close();openMission()") : ""}`,
    ic,
  );
}
function certificateInfo() {
  openInfo(
    "Digital essentials",
    `<p>Complete one practical check in each area on your own. You can practise with Byte as often as you like.</p>
 ${["Open apps and manage windows", "Organise and retrieve files", "Save and check OneDrive sync", "Submit work and find the receipt", "Solve a problem safely or ask for help"].map((line, i) => `<div class="check">${marker(i === 0 ? 2 : i === 1 ? 1 : 0)}${line}</div>`).join("")}
 <p>Extra challenges and the rest of the 38 skills are for continued practice. They don’t hold up the certificate.</p>`,
    "GraduationCap",
  );
}
$("#brand").insertAdjacentHTML(
  "afterbegin",
  `<span>${icon("CornerDownLeft", 23)}</span>`,
);
$(".guide").insertAdjacentHTML("afterbegin", icon("Info", 16));
window.addEventListener("hashchange", () => {
  render();
  scrollTo(0, 0);
});
render();
