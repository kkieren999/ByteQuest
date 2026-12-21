// The formula exercise understands sums of cell references only. Never
// execute input as JavaScript. Check the references, not just the total.
function voteMatches(value, expected) {
  return (
    /^\d+(?:\.0+)?$/.test(String(value ?? "").trim()) &&
    Number(value) === expected
  );
}
function isVoteFormula(value, cells) {
  // Parse a small Excel grammar. Only whole tokens may be separated by
  // whitespace. A range is meaningful inside SUM, not as a scalar addend.
  const text = String(value ?? "")
    .trim()
    .toUpperCase();
  if (text.length > 120 || !text.startsWith("=")) return false;
  const tokens = text.slice(1).match(/\$?B\$?[1-9]\d*|SUM|[^\s]/g) || [];
  let i = 0;
  const take = (token) => {
    if (tokens[i] !== token) return false;
    i++;
    return true;
  };
  const refs = [];
  function ref() {
    const key = tokens[i]?.replaceAll("$", "");
    if (!cells.includes(key)) return null;
    i++;
    return cells.indexOf(key);
  }
  function term(inSum) {
    if (take("SUM")) {
      if (!take("(") || !expr(true)) return false;
      const separator = tokens[i];
      if (separator === "," || separator === ";")
        while (take(separator)) if (!expr(true)) return false;
      return take(")");
    }
    if (take("(")) return expr(false) && take(")");
    const a = ref();
    if (a == null) return false;
    const b = inSum && take(":") ? ref() : a;
    if (a !== b && tokens[i] === "+") return false;
    if (b == null) return false;
    for (let j = Math.min(a, b); j <= Math.max(a, b); j++) refs.push(cells[j]);
    return true;
  }
  function expr(inSum) {
    if (!term(inSum)) return false;
    while (take("+")) if (!term(false)) return false;
    return true;
  }
  return (
    expr(false) &&
    i === tokens.length &&
    refs.length === cells.length &&
    cells.every((c) => refs.includes(c))
  );
}

// Save the working file as soon as the student chooses Save. Only the
// required finished chart can be inserted into a later presentation.
function saveOfficeDraft(s, w) {
  if (s.app === "excel") {
    const values = s.cells.map((k) => w[k] ?? "");
    practiceDocument(s.book, {
      labels: s.labels,
      values,
      formula: w[s.total] || "",
      chart: !!w.chart,
      draft: true,
    });
  } else if (s.app === "slides") {
    practiceDocument(s.deck, {
      title: w.title || "Untitled presentation",
      labels: s.labels,
      values: w.insertedChart ? s.values : [],
      finding: w.finding || "",
      draft: true,
    });
  }
  save();
}
function practiceDocument(filename, data, place = "docs") {
  let doc = r.files.find(
    (f) => f.name === filename && f.p === place && f.lessonDoc,
  );
  if (!doc) {
    doc = { name: filename, id: r.next++, p: place, lessonDoc: true };
    r.files.push(doc);
  }
  if (data) Object.assign(doc, { content: data, modified: Date.now() });
  return doc;
}
function sheetUI(config) {
  const { labels, values, cells, total, stage, variant, detective } = config;
  const head = 1 + variant,
    range = "A" + (head + 1) + ":" + cells[2];
  const initial = detective ? [values[0], 99, values[2]] : [];
  const action = ["save", "apply", "keep"][stage];
  return `${officeTabs("Home", "Insert", "Formulas", "Data")}
    <div class="wsRibbon">${wsButton("save", icon("Save", 16) + " Save")}${wsButton("sum", "∑ AutoSum")}
    <button id="selectRange" title="Select labels and votes">${icon("Table2", 15)} Select data</button>
    ${wsButton("chart", icon("Table2", 15) + " Bar chart")}</div>
    <div class="formula"><input id="cellRef" aria-label="Name box" value="${cells[0]}"><i>fx</i><input id="cellContent" aria-label="Formula bar" autocomplete="off" placeholder="Enter a value or formula"></div>
    <div class="wsData"><table aria-label="Club votes"><thead><tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody>
    ${["Club", ...labels, "Total"].map((label, j) => `<tr><th>${head + j}</th><td data-cell="A${head + j}">${label}</td><td data-cell="B${head + j}">${j ? wsField("B" + (head + j), "Cell B" + (head + j), initial[j - 1] ?? "", 'maxlength="60"') : "Votes"}</td><td></td><td></td></tr>`).join("")}
    ${[6, 7].map((n) => `<tr><th>${n + variant}</th><td></td><td></td><td></td><td></td></tr>`).join("")}</tbody></table>
    <div class="surveyNotes"><b>Survey notes</b><p>${labels.map((l, j) => l + " · " + values[j]).join("<br>")}</p><small id="sheetAdvice"></small></div></div>
    ${stage === 2 ? '<div class="wsChartHere"></div>' : ""}
    <div class="wsCommands"><span class="wsTab">Sheet1</span><small id="sheetStatus" aria-live="polite"></small><span class="space"></span>${wsButton(action, ["Save values", "Apply formula", "Save chart"][stage], true)}</div>`;
}
function bindSheet(box, s) {
  const w = r.work,
    { cells, total, variant, stage } = s;
  const one = (q) => box.querySelector(q),
    bar = one("#cellContent"),
    ref = one("#cellRef"),
    out = one("#sheetStatus");
  const row = (key) => one("#ws-" + key);
  const coords = [...cells, total];
  let active = stage === 1 ? total : cells[0],
    anchor = null,
    dragging = false,
    editing = false;
  const allRange = "A" + (2 + variant) + ":" + cells[2];
  function update() {
    const vals = cells.map((c) => Number(w[c]));
    const valid = isVoteFormula(w[total], cells);
    if (!editing || document.activeElement !== row(total))
      row(total).value = valid
        ? String(vals.reduce((a, b) => a + b, 0))
        : w[total] || "";
    if (document.activeElement !== bar) bar.value = w[active] || "";
    one("#sheetAdvice").textContent =
      stage === 0
        ? "Column B · Votes"
        : valid
          ? "Check your data against the notes."
          : "Enter a formula in " + total;
    if (one(".wsChartHere") && w.chart)
      one(".wsChartHere").innerHTML = chartHTML(
        vals.map((n) => (Number.isFinite(n) ? Math.max(0, n) : 0)),
        variant,
      );
    for (const cell of box.querySelectorAll("[data-cell]")) {
      const k = cell.dataset.cell;
      cell.classList.toggle(
        "rangeSelected",
        !!w.range && cells.includes("B" + k.slice(1)),
      );
      cell.classList.toggle("cellActive", !w.range && active === k);
    }
  }
  function select(key, focus) {
    active = key;
    w.range = false;
    ref.value = key;
    out.textContent = "Ready";
    if (focus) row(key).select();
    update();
  }
  function range() {
    if (stage !== 2)
      return correction(
        "Save your total first",
        "Complete the values and formula before selecting chart data.",
      );
    ref.value = allRange;
    w.range = true;
    out.textContent = "6 cells · labels and votes";
    update();
    save();
  }
  for (const k of coords) {
    const cell = row(k);
    cell.onfocus = () => select(k, false);
    cell.onblur = () => {
      editing = false;
      queueMicrotask(update);
    };
    function edit() {
      if (editing) return;
      editing = true;
      cell.value = w[k] ?? "";
      cell.setSelectionRange(cell.value.length, cell.value.length);
      out.textContent = "Edit";
    }
    cell.ondblclick = edit;
    cell.onclick = () => {
      if (!editing && k === total && isVoteFormula(w[k], cells)) cell.select();
    };
    cell.oninput = () => {
      editing = true;
      w[k] = cell.value;
      $("#feedback").textContent = "";
      active = k;
      w.range = false;
      clearCue();
      update();
      save();
    };
    cell.onkeydown = (e) => {
      if (e.key === "F2") {
        e.preventDefault();
        return edit();
      }
      if (
        !editing &&
        e.key.length === 1 &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      )
        cell.select();
      if (!["Enter", "ArrowDown", "ArrowUp"].includes(e.key)) return;
      e.preventDefault();
      const delta = e.key === "ArrowUp" || e.shiftKey ? -1 : 1;
      const next = coords[coords.indexOf(k) + delta];
      if (next) select(next, true);
      else if (e.key === "Enter") one('[data-do="' + s.answer + '"]').click();
    };
  }
  ref.onkeydown = (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const key = ref.value.toUpperCase();
    if (coords.includes(key)) select(key, true);
    else if ([allRange, "A" + (1 + variant) + ":" + cells[2]].includes(key))
      range();
    else
      correction(
        "Check the cell reference",
        "Use the labels and votes only. Leave the total out of your chart.",
      );
  };
  bar.oninput = () => {
    w[active] = row(active).value = bar.value;
    clearCue();
    $("#feedback").textContent = "";
    w.range = false;
    update();
    save();
  };
  bar.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      row(active).dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    }
  };
  for (const cell of box.querySelectorAll("[data-cell]")) {
    cell.onpointerdown = (e) => {
      if (stage !== 2) return;
      const key = cell.dataset.cell;
      if (e.shiftKey && anchor) {
        e.preventDefault();
        endRange(key);
        return;
      }
      anchor = key;
      dragging = true;
    };
    function endRange(key) {
      const [lo, hi] = [Number(anchor.slice(1)), Number(key.slice(1))].sort(
        (a, b) => a - b,
      );
      if (
        key[0] !== anchor[0] &&
        lo >= 1 + variant &&
        lo <= 2 + variant &&
        hi === 4 + variant
      )
        range();
      else if (key !== anchor) {
        w.range = false;
        out.textContent = "Select " + allRange;
        update();
      }
      dragging = false;
    }
    cell.onpointerup = () => {
      if (dragging) endRange(cell.dataset.cell);
    };
  }
  one("#selectRange").onclick = range;
  one('[data-do="sum"]').onclick = () => {
    if (!stage)
      return correction(
        "No survey yet",
        "Enter the three votes first, then use AutoSum.",
      );
    const el = row(total);
    el.focus();
    el.value = s.formula;
    el.oninput();
    el.select();
  };
  one('[data-do="chart"]').onclick = () => {
    if (stage !== 2 || !w.range)
      return correction(
        "Select your data",
        stage !== 2
          ? "Save the numbers and total first."
          : "Select the club names and votes first. Leave out the total.",
      );
    w.chart = true;
    clearCue();
    $("#feedback").textContent = "";
    update();
    save();
  };
  ref.value = w.range ? allRange : active;
  update();
}

function beginPresentation(w, index) {
  w.editing = false;
  w.slide = index;
  w.reviewedTitle = index === 0;
  w.reviewedResults = index === 1;
}
function deckUI(s) {
  const { stage, values, variant, detective } = s,
    w = r.work;
  const chart = chartHTML(values, variant);
  const index = w.slide ?? (stage ? 1 : 0);
  const finding = wsField(
    "finding",
    "Main finding",
    "",
    "placeholder='Click to add a finding' maxlength='125'",
  );
  const controls = `${officeTabs("Home", "Insert", "Slide Show")}
    <div class="wsRibbon">${wsButton("newSlide", icon("Plus", 16) + " New slide")}
    ${stage ? '<button id="insertChart">' + icon("Table2", 16) + " Insert chart</button>" : ""}
    ${wsButton("play", icon("Play", 15) + " From Beginning")}${wsButton("playCurrent", "From Current Slide")}<span class="space"></span>${wsButton("saveDeck", icon("Save", 16) + " Save")}</div>`;
  if (stage === 2 && !w.editing) {
    return `<div class="presentation"><div class="slide present">${index ? chart + "<p>" + esc(w.finding) + "</p>" : "<h2>" + esc(w.title) + "</h2>"}</div></div>
    ${wsCommands('<button data-slide="0">‹ Previous</button>', "<span>Slide " + (index + 1) + " of 2</span>", '<button data-slide="1">Next ›</button>', wsButton("end", "End show", true))}`;
  }
  const options =
    '<option value="">Club</option>' +
    s.labels.map((n) => `<option>${n}</option>`).join("");
  const builder = `<div class="findingBuilder">${detective ? '<select id="oldLeader" aria-label="Leader before correction">' + options + "</select> led before. " : ""}<select id="winner" aria-label="Winning club">${options}</select> won with <input id="voteCount" type="number" min="0" max="999" aria-label="Vote count"> votes. <button id="buildFinding" title="Your sentence updates as you type">Use sentence</button></div>`;
  const before = detective
    ? '<small class="beforeVotes">Before correction · ' +
      s.labels
        .map((label, j) => label + " " + (j === 1 ? 99 : values[j]))
        .join(" · ") +
      "</small>"
    : "";
  const results = w.insertedChart
    ? before + chart + finding + builder
    : `<button id="insertFromFile">${icon("Table2", 18)} Insert chart from workbook</button>`;
  return `${controls}<div class="wsDeck"><div>${[0, 1]
    .slice(0, stage ? 2 : 1)
    .map(
      (i) =>
        `<button class="thumb" data-slide="${i}" aria-pressed="${index === i}"><b>${i + 1}</b><br>${i ? "Results" : esc(w.title || "Title")}</button>`,
    )
    .join("")}</div>
    <div class="slide">${index ? results : wsField("title", "Slide title", "", "placeholder='Click to add title' maxlength='45'")}</div></div>
    ${wsCommands(`<span>Slide ${index + 1} of ${stage ? 2 : 1}</span><span class="space"></span>`, stage === 2 ? wsButton("saveDeck", "Save presentation", true) : stage ? wsButton("play", "Present slides", true) : wsButton("newSlide", "Add a slide", true))}`;
}
function bindDeck(box, s, submit) {
  const w = r.work;
  const repaint = () => workshopOpen(s);
  for (const b of box.querySelectorAll("[data-slide]"))
    b.onclick = () => {
      w.slide = Number(b.dataset.slide);
      if (s.stage === 2 && !w.editing) {
        if (w.slide) w.reviewedResults = true;
        else w.reviewedTitle = true;
      }
      repaint();
      save();
    };
  for (const b of box.querySelectorAll("#insertFromFile,#insertChart"))
    b.onclick = () => {
      filePicker("insert", "docs", (f) => {
        if (f.name !== s.book || !f.lessonDoc || !f.content?.chart)
          return correction(
            "Choose your workbook",
            "The saved chart is in " + s.book + " in Documents.",
          );
        w.insertedChart = true;
        w.slide = 1;
        repaint();
        save();
      });
    };
  for (const b of box.querySelectorAll("[data-do]")) {
    b.onclick = () => {
      const action = b.dataset.do;
      if (action === "end") {
        w.editing = true;
        w.slide = 1;
        repaint();
        save();
        return;
      }
      if (action === "newSlide" && s.stage) {
        w.slide = 1;
        repaint();
        return;
      }
      if (action === "play" || action === "playCurrent") {
        w.startFromCurrent = action === "playCurrent";
        if (s.stage !== 2) return submit("play");
        beginPresentation(w, w.startFromCurrent ? w.slide : 0);
        repaint();
        save();
        return;
      }
      if (action === "saveDeck" && s.stage < 2) {
        saveOfficeDraft(s, w);
        return success("Draft saved in Documents · " + s.deck);
      }
      submit(action);
    };
  }
}
function saveMailAttachment(f) {
  r.work.attach = f?.name || "";
  r.work.attachId = f?.id;
  workshopOpen(current());
  save();
}
function schoolKeys(e) {
  const step = current();
  if (
    !step?.app ||
    !$("#pcLayer").hidden ||
    demo ||
    dialog.open ||
    $("main").hidden
  )
    return;
  const ctrl = e.ctrlKey || e.metaKey;
  const k = e.key.toLowerCase();
  const press = (button) => {
    if (!button) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    button.click();
  };
  if (
    isSchoolWeb(step) &&
    pc.active === "browser" &&
    $("#browser .schoolWeb") &&
    (k === "f5" || (ctrl && k === "r"))
  )
    return press($("#browser [title=Refresh]"));
  if (pc.active !== "studio") return;
  if (step.app === "email" && ctrl && (k === "s" || k === "enter") && !$("#outlookNew")?.hidden)
    return press($("#outlookNew"));
  if (step.app === "email" && ctrl && k === "s") return press($("#saveDraft"));
  if (step.app === "email" && ctrl && k === "enter")
    return press($('#studio [data-do="send"]'));
  if (step.app !== "slides") return;
  if (ctrl && k === "s") return press($('#studio [data-do="saveDeck"]'));
  if (ctrl && k === "m") return press($('#studio [data-do="newSlide"]'));
  if (k === "f5")
    return press(
      $(
        e.shiftKey
          ? '#studio [data-do="playCurrent"]'
          : '#studio [data-do="play"]',
      ),
    );
  if (!$("#studio .presentation")) return;
  if (k === "escape") return press($('#studio [data-do="end"]'));
  if (["arrowleft", "arrowup", "pageup"].includes(k))
    return press($('#studio [data-slide="0"]'));
  if (["arrowright", "arrowdown", "pagedown", " "].includes(k))
    return press($('#studio [data-slide="1"]'));
}
window.addEventListener("keydown", schoolKeys, true);

// Accept a short, checkable finding. The sentence builder is an accessible
// alternative for students who know the result but phrase it differently.
const countWords = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];
// Totals can be larger than any one club's count. Accept words such as
// "twenty-four" as well as digits without guessing a total from a winner.
function voteNumber(n) {
  if (n >= 100) return String(n);
  const tens = [
    "", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety",
  ];
  const words = n < 20
    ? countWords[n]
    : tens[Math.floor(n / 10)] + (n % 10 ? " " + countWords[n % 10] : "");
  return "(?:" + n + "|" + words + ")";
}
function pollTotal(values) {
  return values.reduce((sum, value) => sum + Number(value), 0);
}
function correctFinding(text, winner, n, previous = "", values = []) {
  // Check one claim and (for the detective) one earlier leader. Avoid
  // accepting a losing statement just because it mentions the right number.
  if (/[-−]\d/.test(text)) return false;
  const statement = studyText(text)
    .replace(/[.!?,;:–—-]+/g, " ")
    .replace(/\//g, " out of ")
    .trim()
    .replace(/\s+/g, " ");
  const count = voteNumber(n);
  const total = values.length
    ? "|(?: votes?)? (?:out of|of|from) (?:(?:the|all) |(?:a |the )?total of )?" +
      voteNumber(pollTotal(values)) + "(?: total)?(?: votes?)?"
    : "";
  const votes = count + "(?: votes?" + total + ")";
  const score = "(?:" + votes + "|" + count + ")";
  const change = previous
    ? "(?:(?:before|originally|at first) )?" +
      previous +
      " (?:led|was (?:first|winning|in the lead|the leader))(?: before| at first| originally)? (?:(?:but|and|then) )?(?:now )?"
    : "";
  const most = "(?:the )?most(?: votes)?(?: of (?:any|all|the) clubs?)?";
  const result = [
    "(?:won|wins|came first|led|(?:is|was) (?:the )?(?:winner|most popular(?: club)?|first)) (?:with |on |at )?" +
      score,
    "(?:had|got|received) " + most + " (?:with |at )?" + score,
    "(?:had|got|received|scored|earned) " +
      votes +
      "(?: (?:and won|which was )?" +
      most +
      "| and won)?",
    votes,
  ].join("|");
  const fact = winner + " (?:club )?(?:" + result + ")";
  return new RegExp(
    "^" +
      change +
      "(?:" +
      fact +
      "|with " +
      votes +
      " " +
      winner +
      " (?:won|led))$",
    "i",
  ).test(statement);
}

// This checks the structure of a short school message, not writing quality.
// Match a request about the work or an explanation of why it's attached.
// The sentence builder offers an equivalent route for unfamiliar phrasing.
function messageProblem(body, integrated, result = {}) {
  const text = studyText(body).replace(/[’]/g, "'").replace(/\s+/g, " ");
  const greeting =
    /^(?:hello|dear|hi|hey|g'day|gday|greetings|good (?:morning|afternoon|evening)|morning|afternoon|evening)\b/;
  if (!greeting.test(text))
    return "Start with a greeting such as Hello or Good evening.";
  const words = text.match(/[a-z]+/g) || [];
  if (words.length < 6 || new Set(words.filter((w) => w.length > 1)).size < 4)
    return "Use at least six words to greet the reader, name the file and explain why you’re sending it.";
  const topic = integrated
    ? "(?:slides?|presentation|powerpoint|survey results?|club results?|slideshow)"
    : "(?:report|draft|project|assignment|research|homework)";
  const item = integrated ? "presentation" : "report";
  if (!new RegExp("\\b" + topic + "\\b").test(text))
    return "Tell the reader which " + item + " you’re sending.";
  const doc =
    "(?:(?:my|your|our|this|the|attached|school|science|class|club|survey|group|final|draft|project|year 7|updated) )*" +
    topic +
    "\\b";
  const request =
    "(?:review|read|check|mark|open|look (?:at|over)|give (?:me |us )?(?:some )?feedback on|tell (?:me|us) what you think (?:of|about)|let (?:me|us) know what you think (?:of|about))";
  const asks = new RegExp(
    "\\b(?:please |(?:can|could|would) you (?:please )?)" + request + " " + doc,
  );
  const feedback = new RegExp(
    "\\b(?:what do you think (?:of|about)|(?:i|we)(?:'d| would) (?:like|love) (?:your )?feedback on) " +
      doc,
  );
  const sends = new RegExp(
    "\\b(?:(?:(?:i|we)(?:'ve| have)? (?:attached|included|sent|enclosed)|(?:i'm|i am|we're|we are) (?:sending|sharing|submitting)|here(?:'s| is| are)|please find|(?:attached|enclosed) (?:is|are)) " +
      doc +
      "|" +
      doc +
      " (?:is|are) attached)\\b",
  );
  const purpose =
    /\b(?:for (?:your )?(?:review|feedback|class|marking|assessment|our |the |my )|so (?:you|we) can |to (?:show|explain|share|submit|help|review|check|read|mark)|please (?:read|review|check|mark|open|give|let|tell|share)|(?:can|could|would) you (?:please )?(?:read|review|check|mark|give|let|tell|share)|what do you think)\b/;
  if (
    !asks.test(text) &&
    !feedback.test(text) &&
    !(sends.test(text) && purpose.test(text))
  ) {
    // A possible request in a form we don't recognise needs confirmation.
    // A message that only mentions an attachment still needs a purpose.
    result.unconfirmed = purpose.test(text) ||
      /\b(?:review|feedback|comments?|thoughts?|check|advice)\b/.test(text);
    return (
      "I couldn’t check the purpose. Ask the reader to review your " +
      item +
      " or explain why it’s attached. You can also choose Build message."
    );
  }
  return "";
}
function buildMailMessage() {
  const body = $("#ws-body");
  systemDialog(
    "Build a message",
    `<div class="sysMessage mailBuilder">
    <p>Choose a greeting, the work you’re sending and what you want the reader to do. Inserting this message replaces the draft text.</p>
    <label>Greeting<select id="mailHello"><option value="">Choose…</option><option>Hello team</option><option>Good morning</option><option>Hi everyone</option></select></label>
    <label>Attachment<select id="mailItem"><option value="">Choose…</option><option>report</option><option>presentation</option><option>photo</option></select></label>
    <label>Request<select id="mailAsk"><option value="">Choose…</option><option>Could you give me feedback on it?</option><option>Please review it before our next lesson.</option><option>Please check it for mistakes.</option></select></label>
    <p id="mailPreview" role="status"></p></div><div class="sysFoot"><button class="sysPrimary" id="mailUse" disabled>Insert message</button><button onclick="dismissPC()">Cancel</button></div>`,
    { focus: "#mailHello" },
  );
  const inputs = [...document.querySelectorAll(".mailBuilder select")];
  const preview = $("#mailPreview");
  for (const input of inputs)
    input.onchange = () => {
      const [hello, item, ask] = inputs.map((el) => el.value);
      preview.textContent =
        (hello || "…") +
        ", I’ve attached my " +
        (item || "…") +
        ". " +
        (ask || "…");
      $("#mailUse").disabled = !hello || !item || !ask;
    };
  $("#mailUse").onclick = () => {
    body.value = preview.textContent;
    dismissPC();
    body.dispatchEvent(new Event("input", { bubbles: true }));
    body.focus();
  };
}
function referenceProblem(w, s) {
  const ref = studyText(w.cite);
  const publisher = new RegExp("\\b" + s.source + "\\b", "i").test(ref);
  const dates = ref.match(/\b\d{4,}\b/g) || [];
  const dated = dates.length === 1 && dates[0] === s.year;
  const normal = (value) =>
    studyText(value)
      .replace(/[.!]+$/, "")
      .replace(/\s+/g, " ");
  if (s.integrated && normal(w.fact) !== normal(s.fact))
    return {
      target: "#ws-fact",
      text:
        (publisher && dated ? "Your reference is correct. " : "") +
        "Check the corrected fact. Replace Glitch’s claim with the highlighted finding above.",
    };
  if (!publisher)
    return {
      target: "#ws-cite",
      text: "Include the organisation shown above the evidence.",
    };
  if (!dated)
    return {
      target: "#ws-cite",
      text: "Check the four-digit publication year beside Research team.",
    };
}
function emailProblem(w, s, result) {
  if (studyText(w.cc) || studyText(w.bcc))
    return "Remove extra recipients from Cc and Bcc. Only the requested person or group should receive this file.";
  if (studyText(w.to) !== s.address)
    return "Check the To address, including everything after @.";
  if (studyText(w.subject) !== studyText(s.subject))
    return "The subject line needs to match the task.";
  const issue = messageProblem(w.body, s.integrated, result);
  if (issue) return issue;
  const f = file(w.attachId);
  if (
    !f?.lessonDoc ||
    f.name !== s.filename ||
    w.attach !== f.name ||
    f.p !== s.place
  )
    return (
      "Check the attachment. " +
      (f ? "You attached " + f.name + ". " : "") +
      "Look in " +
      name(s.place) +
      " for " +
      s.filename +
      "."
    );
  return "";
}
// The structured builders require the learner's own choices. When the issue
// may just be phrasing, offer them without a mistake tone or an extra miss.
function workshopCorrection(s) {
  const result = {};
  const message = workshopProblem(s, result);
  if (result.unconfirmed) return correction("Confirm your wording", message, false);
  return correction("Check your work", message);
}
function workshopProblem(s, result = {}) {
  const w = r.work;
  if (s.app === "excel") {
    const wrong = s.cells.find((c, j) => !voteMatches(w[c], s.values[j]));
    if (wrong)
      return (
        wrong + " differs from the survey notes. Check the number in that row."
      );
    if (!isVoteFormula(w[s.total], s.cells))
      return "Use a formula that includes each of the three votes once. Start with =.";
    return "Select the names and votes, then insert a bar chart before saving.";
  }
  if (s.app === "slides") {
    if (studyText(w.title) !== studyText(s.slideTitle))
      return "Check the title on slide 1.";
    if (s.stage && !w.insertedChart)
      return "Insert your saved Excel chart on slide 2 first.";
    if (s.stage === 2 && w.reviewedTitle && !w.reviewedResults)
      return "You checked the title slide. Start From Beginning and press the right arrow to check slide 2 before saving.";
    if (s.stage === 2 && !w.reviewedTitle)
      return "The title slide still needs a check. Start Slide Show and use the arrows to review both slides.";
    if (!s.stage) return "Add a second slide before you start the slide show.";
    if (s.detective && !studyText(w.finding).includes(studyText(s.previous)))
      return "Check the earlier votes above the chart. Which club led before the correction?";
    const text = studyText(w.finding);
    const total = text.match(
      /(?:\b(?:of|from) |\/\s*)(?:(?:the|all) )?(\d+)\b/,
    );
    if (total && Number(total[1]) !== pollTotal(s.values))
      return "Check the total votes by adding all three bars. You can leave out the total and give just the winner and their votes.";
    const count = Math.max(...s.values);
    const winner = s.labels[s.values.indexOf(count)];
    if (
      new RegExp("\\b" + winner + "\\b", "i").test(text) &&
      new RegExp("\\b" + voteNumber(count) + "\\b").test(text) &&
      !/\b(?:last|lost|least|fewest|not|never)\b/.test(text)
    ) {
      result.unconfirmed = true;
      return "I couldn’t check that wording. Use the sentence builder below the chart to confirm the leader and vote count.";
    }
    return "Check the longest bar and its value. You can also use the sentence builder below the chart.";
  }
  if (s.app === "email") return emailProblem(w, s, result);
  if (s.app === "share")
    return w.recipient === s.school
      ? "Do they need to see updates, change the original, or keep a separate file? Match the access to their task."
      : "Limit access to the named person or group.";
  return (
    {
      safety:
        "A sign-in code can unlock your account just like a password. Keep both private.",
      phishing:
        "Look closely at the sender’s domain and the pressure to act quickly. The link could steal a sign-in.",
      research:
        s.answer === "cite"
          ? referenceProblem(w, s)?.text || "Choose Save reference."
          : "Look for the subject, who wrote it and whether there is evidence.",
      privacy:
        "Check for personal details, unsupported claims and whether AI help is declared.",
      offline: "Check the connection before changing Windows or any files.",
      verify:
        "Describe the problem, checks you tried and what you need. Never include a password.",
      cloud: "Check the symbol beside the filename. Is the copy still syncing?",
    }[s.app] || "Look at the task again."
  );
}
function workshopAdvice(s) {
  const w = r.work;
  const cue = (target, text) => ({ target, text });
  if (pc.picker && ["mail", "insert"].includes(pc.picker.kind)) {
    const mail = pc.picker.kind === "mail",
      p = mail ? s.place : "docs",
      label = mail ? s.filename : s.book;
    const doc = r.files.find(
      (f) => f.name === label && f.p === p && f.lessonDoc,
    );
    if (pc.picker.place !== p)
      return cue("#pick-" + p, "Choose " + name(p) + " on the left.");
    if (!doc || !$('[data-upload="' + doc.id + '"]'))
      return cue("#pickSearch", "Clear the search to see your saved file.");
    return pc.picker.selected === doc.id
      ? cue("#confirmOpen", "Choose Open to use your file.")
      : cue(
          '[data-upload="' + doc.id + '"]',
          "Choose " + label + " and click Open.",
        );
  }
  if (s.app === "excel") {
    const incorrect = s.cells.find((c, j) => !voteMatches(w[c], s.values[j]));
    if (incorrect)
      return cue(
        "#ws-" + incorrect,
        "Look at " +
          incorrect +
          " (column B, row " +
          incorrect.slice(1) +
          "). Compare that vote with the survey notes.",
      );
    if (!s.stage)
      return cue(
        '.wsCommands [data-do="save"]',
        "The entries match. Choose Save values.",
      );
    if (s.stage && !isVoteFormula(w[s.total], s.cells))
      return cue(
        "#ws-" + s.total,
        "Use " + s.formula + " in " + s.total + " or choose AutoSum.",
      );
    if (s.stage === 1)
      return cue(
        '[data-do="apply"]',
        "The formula adds each vote once. Apply formula to continue.",
      );
    if (s.stage === 2 && !w.chart) {
      if ($("#selectRange")?.hidden || $('[data-do="chart"]')?.hidden)
        return cue(
          "#insertTab",
          "Open Insert above the worksheet to find Select data and Bar chart.",
        );
      return w.range
        ? cue(
            '[data-do="chart"]',
            "Insert a bar chart of the selected names and votes.",
          )
        : cue(
            "#selectRange",
            "Drag across the names and votes or choose Select data. Leave out Total.",
          );
    }
    if (s.stage === 2 && w.chart)
      return cue(
        '[data-do="keep"]',
        "Your bar chart is ready. Choose Save chart.",
      );
  }
  if (s.app === "slides") {
    if (
      s.stage === 2 &&
      w.editing &&
      (!w.reviewedResults || !w.reviewedTitle) &&
      $('[data-do="play"]')?.hidden
    )
      return cue(
        '[data-tab="Slide Show"]',
        "Open Slide Show, then choose From Beginning.",
      );
    if (s.stage === 2 && !w.reviewedResults)
      return w.editing
        ? cue(
            '[data-do="play"]',
            "Choose From Beginning, then press the right arrow to review slide 2.",
          )
        : cue(
            '[data-slide="1"]',
            "Press the right arrow or choose Next to review your chart on slide 2.",
          );
    if (s.stage === 2 && !w.reviewedTitle)
      return w.editing
        ? cue(
            '[data-do="play"]',
            "Choose From Beginning to review both slides before saving.",
          )
        : cue(
            '[data-slide="0"]',
            "Use the left arrow to check the title slide. Then return to your results.",
          );
    if (s.stage === 2 && !w.editing)
      return cue(
        '[data-do="end"]',
        "Use the arrow keys to review the slides. Press Esc or End show to return and save.",
      );
    if (studyText(w.title) !== studyText(s.slideTitle))
      return $("#ws-title")
        ? cue("#ws-title", "Type " + s.slideTitle + " in the title box.")
        : cue('[data-slide="0"]', "Open slide 1 to check the title.");
    if (s.stage && w.insertedChart && $("#ws-finding") && !s.valid(w))
      return cue(
        "#ws-finding",
        workshopProblem(s) + " " + (s.stage === 1 ? s.tip : ""),
      );
    if (s.stage === 1 && s.valid(w))
      return cue(
        '.wsCommands [data-do="play"]',
        "Your finding matches. Choose Present slides to review both slides.",
      );
    if (s.stage === 2 && s.valid(w))
      return cue(
        '.wsCommands [data-do="saveDeck"]',
        "Both slides reviewed. Choose Save presentation.",
      );
    if (s.stage && !$("#ws-finding") && !$("#insertFromFile"))
      return cue(
        '[data-slide="1"]',
        "Click the second thumbnail to review the result.",
      );
    if ($("#insertFromFile"))
      return cue(
        "#insertFromFile",
        "Insert your chart from " + s.book + " in Documents.",
      );
  }
  if (s.app === "email" && $("#mailUse")) {
    const incomplete = [
      ...document.querySelectorAll(".mailBuilder select"),
    ].find((el) => !el.value);
    return incomplete
      ? cue(
          "#" + incomplete.id,
          "Choose a greeting, the type of file and a question for the reader.",
        )
      : cue(
          "#mailUse",
          "Read the preview. Choose Insert message to put it into your email.",
        );
  }
  if (s.app === "research" && s.answer === "cite") {
    const issue = referenceProblem(w, s);
    if (issue) return issue;
  }
  if (s.app === "email") {
    if ($("#outlookNew") && !$("#outlookNew").hidden)
      return cue("#outlookNew", "Choose New mail to start or continue writing.");
    if (studyText(w.cc) || studyText(w.bcc))
      return cue(studyText(w.cc) ? "#ws-cc" : "#ws-bcc", emailProblem(w, s));
    const problem = emailProblem(w, s);
    if (problem)
      return cue(
        problem.includes("address")
          ? "#ws-to"
          : problem.includes("subject")
            ? "#ws-subject"
            : problem.startsWith("Check the attachment")
              ? "#mailAttach"
              : "#ws-body",
        problem +
          " " +
          (problem.includes("six")
            ? "Try “Hello team, please review my attached " +
              (s.integrated ? "presentation" : "report") +
              ".”"
            : ""),
      );
  }
  if (
    s.app === "share" &&
    w.recipient === s.school &&
    w.permission !== s.permission
  )
    return cue(
      "#ws-permission",
      "You have the right recipient. Set access to " + s.permission + ".",
    );
  if (s.valid(w) && s.inputs.length)
    return cue(
      '[data-do="' + s.answer + '"]',
      "Your entries are ready. Choose " +
        ($('[data-do="' + s.answer + '"]')?.innerText || "Save") +
        ".",
    );
  return cue(
    s.inputs.find((k) => !w[k])
      ? "#ws-" + s.inputs.find((k) => !w[k])
      : resolve(s.focus),
    s.tip,
  );
}

function officeTabs(home, ...extra) {
  return (
    '<div class="officeTabs">' +
    ["File", home, ...extra]
      .map(
        (label) =>
          '<button type="button" data-tab="' +
          label +
          '" aria-pressed="' +
          (label === home) +
          '" ' +
          (label === "Insert" ? 'id="insertTab"' : "") +
          ">" +
          label +
          "</button>",
      )
      .join("") +
    "</div>"
  );
}
function bindRibbon(box, s) {
  const ribbon = box.querySelector(".wsRibbon");
  const tabs = box.querySelectorAll(".officeTabs button");
  const controls = [...ribbon.querySelectorAll("button")];
  const info = document.createElement("small");
  const filename =
    s.app === "email"
      ? "Outlook draft · Byte’s Sandbox"
      : "Documents  ›  " + (s.app === "excel" ? s.book : s.deck);
  ribbon.append(info);
  const commands = {
    File: ["save", "saveDeck", "saveDraft"],
    Insert: [
      "selectRange",
      "chart",
      "newSlide",
      "insertChart",
      "mailAttach",
      "mailBuild",
    ],
    Formulas: ["sum"],
    Data: ["selectRange", "chart"],
    "Slide Show": ["play", "playCurrent"],
  };
  if (s.app === "email") {
    const draft = document.createElement("button");
    draft.id = "saveDraft";
    draft.hidden = true;
    draft.textContent = "Save draft";
    draft.onclick = () => {
      save();
      success("Draft saved on your practice PC");
    };
    ribbon.prepend(draft);
    controls.push(draft);
  }
  for (const b of controls) if (b.dataset.do === "playCurrent") b.hidden = true;
  for (const tab of tabs) {
    tab.onclick = () => {
      for (const other of tabs)
        other.setAttribute("aria-pressed", String(other === tab));
      const label = tab.dataset.tab;
      for (const el of controls) {
        const id = el.dataset.do || el.id;
        el.hidden = commands[label]
          ? !commands[label].includes(id)
          : id === "saveDraft" || id === "playCurrent";
      }
      info.textContent =
        label === "File"
          ? filename
          : label === "Formulas"
            ? "Add values with SUM"
            : label === "Slide Show"
              ? "Review slides with the arrow keys"
              : "";
      const shortcut = ribbon.querySelector("small");
      if (shortcut !== info) shortcut.hidden = label !== "Message";
    };
  }
}
