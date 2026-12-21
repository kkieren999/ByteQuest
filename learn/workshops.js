// Focused school app simulations. Nothing leaves the practice desktop.
const appNames = {
  password: ["Microsoft Edge", "edge", "#007687"],
  excel: ["Excel", "excel", "#147447"],
  slides: ["PowerPoint", "powerpoint", "#b34427"],
  research: ["Microsoft Edge", "edge", "#225da4"],
  email: ["Outlook", "Mail", "#1064b8"],
  phishing: ["Outlook", "Mail", "#1064b8"],
  share: ["OneDrive", "onedrive", "#106eb7"],
  cloud: ["OneDrive", "onedrive", "#106eb7"],
  safety: ["Windows Security", "ShieldCheck", "#1666b9"],
  privacy: ["School portal", "Globe", "#454fc5"],
  offline: ["Microsoft Edge", "edge", "#1064b8"],
  verify: ["Microsoft Edge", "edge", "#1064b8"],
};
const appBadge = (app) => {
  const [, image, color] = appNames[app];
  return icons[image] ? icon(image, 20, color) : img(image);
};
const studioTask = '#tasks [title="School apps"]';
const studyText = (n) =>
  String(n ?? "")
    .trim()
    .toLowerCase();
const wsField = (k, label, value = "", attrs = "") =>
  `<input id="ws-${k}" data-field="${k}" aria-label="${label}" autocomplete="off" value="${esc(r.work[k] ?? value)}" ${attrs}>`;
const wsButton = (id, label, primary = false) =>
  `<button type="button" data-do="${id}" class="${primary ? "wsBlue" : ""}">${label}</button>`;
const wsCommands = (...commands) =>
  '<div class="wsCommands">' + commands.join("") + "</div>";
const clubs = [
  ["Art", "Music", "Sport"],
  ["Drama", "Chess", "Dance"],
  ["Coding", "Design", "Maths"],
];
function chartHTML(vals, variant = 0) {
  return `<div class="surveyChart"><b>Club votes</b>${clubs[variant].map((label, j) => `<div>${label}<span><i style="width:${(vals[j] / Math.max(...vals)) * 100}%"></i></span>${vals[j]}</div>`).join("")}</div>`;
}
function workshopSteps(
  app,
  test,
  integrated = false,
  variant = 0,
  cloudId = 2,
) {
  const results = [];
  const example = (normal, a, b) => [normal, a, b][variant];
  const labels = clubs[variant];
  const values = example(
    integrated
      ? test
        ? [13, 8, 11]
        : [7, 9, 16]
      : test
        ? [5, 12, 7]
        : [8, 6, 10],
    [11, 6, 14],
    integrated && !test ? [17, 10, 12] : [9, 17, 12],
  );
  const winner = labels[values.indexOf(Math.max(...values))];

  const school = example(
    test ? "Year 7 team" : "Science teacher",
    "Drama teacher",
    "Maths group",
  );
  const address = example(
    test ? "year7@school.example" : "science@school.example",
    "drama@school.example",
    "maths@school.example",
  );
  const report = example("Report.docx", "Drama Notes.docx", "Maths Notes.docx");
  const detective = integrated && !test;
  const project = detective ? "Corrected " : integrated ? "Challenge " : "";
  const deck =
    project + example("Clubs.pptx", "Choices.pptx", "Activities.pptx");
  const book = deck.replace(".pptx", ".xlsx");
  const permission = example(
    test ? "Can view" : "Can edit",
    "Can edit",
    "Send a copy",
  );
  const make = (
    title,
    body,
    tip,
    screen,
    actions,
    answer,
    valid = () => true,
    onPass = () => {},
  ) => {
    const focus = Object.keys(actions)[0];
    const task = {
      kind: "skill",
      variant,
      app,
      title,
      body,
      tip,
      screen,
      where: () => r.loc,
      answer,
      inputs: Object.keys(actions),
      stage: results.length,
      integrated,
      detective,
      book,
      deck,
      values,
      labels,
      valid,
      onPass,
      focus: () =>
        pc.active === "studio" || isSchoolWeb(task)
          ? focus
            ? "#ws-" + focus
            : '[data-do="' + answer + '"]'
          : studioTask,
      ok: () => !!r.work.checks?.[app + "-" + title],
      async show({ click, show }) {
        const tap = (selector, caption) =>
          click(selector, caption, (el) => el.click());
        const browse = async (selector, filename, place) => {
          await tap(selector, "Browse the practice PC.");
          await tap("#pick-" + place, "Open " + name(place) + ".");
          const file = r.files.find(
            (f) => f.name === filename && f.lessonDoc && f.p === place,
          );
          await tap(
            '[data-upload="' + file.id + '"]',
            "Choose " + filename + ".",
          );
          await tap("#confirmOpen", "Open the saved file.");
        };
        if (app === "slides" && task.stage === 2) {
          await show("Start on slide 1. Read the title first.", [], 800);
          await tap('[data-slide="1"]', "Check your chart and finding.");
          await tap('[data-do="end"]', "End show to return to editing.");
        }
        if (app === "slides" && task.stage === 1)
          await browse("#insertFromFile", book, "docs");
        for (const [field, value] of Object.entries(actions)) {
          const selector = "#ws-" + field;
          await click(
            selector,
            "Use " + $(selector).getAttribute("aria-label") + ".",
            () => {},
          );
          const el = $(selector);
          el.focus();
          el.value = value;
          el.dispatchEvent(new Event("input", { bubbles: true }));
          await show(
            el.tagName === "SELECT"
              ? "Choose " + el.selectedOptions[0].textContent
              : "Enter " + value + ".",
            el.tagName === "SELECT" ? [] : [String(value)[0].toUpperCase()],
            600,
          );
        }
        if (app === "email")
          await browse("#mailAttach", task.filename, task.place);
        await click('[data-do="' + answer + '"]', tip, (el) => el.click());
      },
    };
    results.push(task);
  };
  const pick = (title, body, tip, html, choices, correct) => {
    // Keep the answer order stable on reload, and change it on a retry.
    if (variant && app !== "cloud") {
      const offset = variant === 2 && choices.length > 2 ? 2 : 1;
      choices = choices.slice(offset).concat(choices.slice(0, offset));
    }
    make(
      title,
      body,
      tip,
      () =>
        `<section class="wsSheet">${html}<div class="wsChoices">${choices.map(([id, text]) => wsButton(id, text)).join("")}</div></section>`,
      {},
      correct,
    );
  };
  if (app === "excel") {
    const cells = [2, 3, 4].map((n) => "B" + (n + variant)),
      total = "B" + (5 + variant);
    const formula = `=SUM(${cells[0]}:${cells[2]})`;
    const sumOk = (w) => isVoteFormula(w[total], cells);
    const dataOk = (w) => values.every((v, j) => voteMatches(w[cells[j]], v));
    const data = Object.fromEntries(cells.map((c, j) => [c, values[j]]));
    const table = (stage) =>
      sheetUI({ stage, cells, total, variant, values, labels, detective });
    make(
      detective ? "Spot the error" : "Enter the votes",
      detective
        ? "One vote count is wrong. Compare the workbook with the survey notes. Correct the error and save."
        : `Type the survey votes in <b>${cells.join(", ")}</b>. ${cells[0]} means column B, row ${2 + variant}. Save the workbook.`,
      "Press Enter to move down. Save when the entries match.",
      () => table(0),
      data,
      "save",
      dataOk,
    );
    make(
      "Calculate a total",
      `Total the three votes in <b>${total}</b> using a formula. Press Enter or choose Apply formula.`,
      `Enter ${formula} in ${total}, or use AutoSum, then apply.`,
      () => table(1),
      { [total]: formula },
      "apply",
      (w) => dataOk(w) && sumOk(w),
    );
    make(
      "Compare the results",
      `Select the three club names and votes. Insert a bar chart. Save <b>${book}</b> in Documents.`,
      "Select data, choose Bar chart, then save.",
      () => table(2),
      {},
      "keep",
      (w) => dataOk(w) && sumOk(w) && w.chart,
      (w) => {
        w.values = values;
        practiceDocument(book, {
          chart: true,
          labels,
          values,
          formula: w[total],
        });
      },
    );
    results.forEach((s, j) =>
      Object.assign(s, {
        cells,
        total,
        formula,
        prepare(pc) {
          for (let j = 2; j <= 7; j++) delete pc.work["B" + j];
          delete pc.work.chart;
          delete pc.work.range;
          if (s.stage > 0) Object.assign(pc.work, data);
          if (s.stage === 2) pc.work[total] = formula;
        },
      }),
    );
    results[2].beforeDemo = async ({ click }) => {
      for (const [selector, tip] of [
        ["#insertTab", "Open the Insert tab."],
        ["#selectRange", "Select names and votes, leaving out the total."],
        ['[data-do="chart"]', "Insert the bar chart."],
      ])
        await click(selector, tip, (el) => el.click());
    };
  }
  if (app === "slides") {
    const slideTitle = example(
      test ? "Club survey" : "Student clubs",
      "Club choices",
      "Weekly activities",
    );
    const titleOk = (w) => studyText(w.title) === studyText(slideTitle);
    const previous = detective ? labels[1] : "";
    const finding =
      (previous ? previous + " led before. " : "") +
      winner +
      " won with " +
      Math.max(...values) +
      " votes.";
    const findingOk = (w) =>
      titleOk(w) &&
      w.insertedChart &&
      correctFinding(w.finding, winner, Math.max(...values), previous, values);
    const slide = (n) => deckUI(results[n]);
    make(
      "Build a presentation",
      `Title slide 1 <b>${slideTitle}</b>. Add a new slide.`,
      "Type the title, then choose New slide.",
      () => slide(0),
      { title: slideTitle },
      "newSlide",
      titleOk,
      (w) => {
        w.slide = 1;
        w.editing = false;
        w.insertedChart = false;
      },
    );
    make(
      "Explain your chart",
      `Insert the chart from <b>${book}</b> in Documents. ` +
        (detective
          ? "Name the leader before the correction, then the new winner and votes. "
          : "Name the winner and its vote count. You may include the total votes. ") +
        "Start the slide show.",
      `Compare the bars. Try “${finding}” then start Slide Show.`,
      () => slide(1),
      { finding },
      "play",
      findingOk,
      (w) => {
        beginPresentation(w, w.startFromCurrent ? (w.slide ?? 1) : 0);
      },
    );
    make(
      "Review and save",
      "Review both slides with the arrows. End the show, then save <b>" +
        deck +
        "</b> to Documents.",
      "Return to editing and choose Save.",
      () => slide(2),
      {},
      "saveDeck",
      (w) =>
        !!w.editing && w.reviewedTitle && w.reviewedResults && findingOk(w),
      (w) => {
        w.deck = deck;
        practiceDocument(deck, {
          title: w.title,
          values,
          labels,
          finding: w.finding,
        });
      },
    );
    results.forEach((s) =>
      Object.assign(s, {
        slideTitle,
        previous,
        prepare(pc) {
          Object.assign(pc.work, {
            values,
            title: s.stage ? slideTitle : "",
            finding: s.stage === 2 ? finding : "",
            slide: s.stage === 1 ? 1 : 0,
            editing: false,
            reviewedTitle: s.stage === 2,
            reviewedResults: false,
            builder: {},
            insertedChart: s.stage === 2,
          });
        },
      }),
    );
  }
  if (app === "research") {
    const topic = example(
      test ? "coral" : "volcanoes",
      "glaciers",
      "rainforests",
    );
    const source = example(
      test ? "Reef Institute" : "Earth Museum",
      "Polar Museum",
      "Forest Institute",
    );
    const year = example("2025", "2024", "2023");
    const fact = example(
      test ? "Corals are animals." : "Volcanoes can form islands.",
      "Glaciers flow slowly downhill.",
      "Rainforests have several layers.",
    );
    const claim = example(
      "Corals are plants.",
      "Glaciers never move.",
      "Rainforests have only one layer.",
    );
    const intro = integrated
      ? `<p class="claim"><b>Glitch’s AI draft</b> · “${claim}”</p>`
      : "";
    const search = `<h3>School search</h3>${intro}<p>Find evidence about ${topic}.</p>`;
    make(
      "Search the web",
      integrated
        ? "Glitch’s AI draft might be wrong. Search for <b>" +
            topic +
            "</b> to check the claim."
        : "Search for <b>" + topic + "</b> using the school search page.",
      "Type " + topic + " into the search field and choose Search.",
      () =>
        `<section class="wsSheet">${search}${wsField("query", "Search terms", "", "type=search maxlength=90")}${wsCommands(wsButton("search", "Search", true))}</section>`,
      { query: topic },
      "search",
      (w) =>
        new RegExp(
          "\\b" +
            example(
              test ? "corals?" : "volcano(?:es)?",
              "glaciers?",
              "rainforests?",
            ) +
            "\\b",
        ).test(studyText(w.query)),
    );
    const candidates = [
      [
        "blog",
        "Nature Journal · A. Lin · 2025 · Interview with one local guide",
      ],
      [
        "institute",
        source +
          " · Research team · " +
          year +
          " · Field observations and evidence",
      ],
      ["ad", "Science Centre · 2024 · Sponsored overview of " + topic],
    ];
    pick(
      "Check the source",
      "Which source gives the strongest evidence for a school report?",
      "Look for a named research organisation, its evidence and a date.",
      `<h3>Search results</h3><p>Practice sources · ${topic}</p>${intro}`,
      candidates,
      "institute",
    );
    const cite = source + " (" + year + ")";
    make(
      integrated ? "Correct the claim" : "Credit the author",
      (integrated
        ? "Compare Glitch’s claim with the evidence. Replace it with the exact finding. "
        : "") +
        "Credit the organisation and publication year in this format → Organisation (Year).",
      (integrated ? "Copy the finding into your correction. " : "") +
        "Use " +
        cite +
        " in the reference box.",
      () => `<section class="wsSheet">${intro}<h3>${source}</h3><p class="sourceLine">Research team · ${year} · Field observations</p><p class="factText">${fact}</p>
      ${integrated ? "<label>Corrected fact" + wsField("fact", "Corrected fact", "", "maxlength=120") + "</label>" : ""}
      <label>My reference · organisation and year${wsField("cite", "Author and year", "", "maxlength=100")}</label>${wsCommands(wsButton("cite", "Save reference", true))}</section>`,
      { ...(integrated ? { fact } : {}), cite },
      "cite",
      (w) => !referenceProblem(w, results[results.length - 1]),
    );
    results.forEach((s) => Object.assign(s, { source, topic, year, fact }));
  }
  if (app === "email") {
    const subject = example(
      integrated ? "Club results" : test ? "Project update" : "Science draft",
      integrated ? "Club choices" : "Drama project",
      integrated ? "Activity results" : "Maths project",
    );
    const file = integrated ? deck : report;
    const place = integrated ? "docs" : "cloud";
    const mail = () => `${officeTabs("Message", "Insert")}
    <div class="wsRibbon">${wsButton("send", icon("Mail", 16) + " Send", true)}<button id="mailAttach">${icon("Paperclip", 16)} Attach file</button><button id="mailBuild">Build message</button><small>Ctrl + Enter to send</small></div>
    <div class="wsMail"><label>To ${wsField("to", "To", "", "maxlength=64")}</label><label>Subject ${wsField("subject", "Subject", "", "maxlength=60")}</label>
    ${r.work.attach ? `<button id="removeAttach" title="Remove attachment">${icon("Paperclip", 16)} ${esc(r.work.attach)} ×</button>` : ""}
    <textarea id="ws-body" aria-label="Message" data-field="body" maxlength="460" placeholder="Write a greeting and tell the reader what you’re sending">${esc(r.work.body || "")}</textarea>
    <small>Practice message · Use made-up details. Nothing is sent outside this PC.</small></div>`;
    make(
      "Send a school email",
      (integrated ? "" : "Now send a separate copy for the class records. ") +
      `Email <b>${address}</b> with subject <b>${subject}</b>. In six or more words, greet the reader, name the ${integrated ? "presentation" : "report"} and say why you’re sending it. Write your own or choose Build message. Attach <b>${file}</b> from ${integrated ? "Documents" : "OneDrive"}.`,
      "Check the address, subject, message and attachment. Choose Send.",
      mail,
      {
        to: address,
        subject,
        body:
          "Hello team, please review my attached " +
          (integrated ? "presentation" : "report") +
          ". Thank you.",
      },
      "send",
      (w) => !emailProblem(w, results[0]),
    );
    Object.assign(results[0], { address, filename: file, place, subject });
  }
  if (app === "share") {
    const purpose = {
      "Can view": "They need to read the latest version as you update it, without changing it.",
      "Can edit": "They need to revise the same live document with you.",
      "Send a copy": "They need a separate file to keep as it is today, with no link to your live document.",
    }[permission];
    make(
      "Choose who has access",
      `Share <b>${report}</b> with the <b>${school}</b> only. ${purpose} Choose the safest way to share.`,
      "A view link lets people read updates. An edit link lets them make changes. A copy stays separate.",
      () =>
        `<section class="wsSheet"><h3>Share “${report}”</h3><p><span id="accessSummary">Choose who will receive the file or link.</span></p>${[
          [
            "recipient",
            "People",
            [
              "Choose a person or group",
              "Anyone with the link",
              "Year 7 team",
              "Science teacher",
              ...(variant ? [school] : []),
            ],
          ],
          [
            "permission",
            "Permission",
            ["Choose access", "Can view", "Can edit", "Send a copy"],
          ],
        ]
          .map(
            ([k, t, opts]) =>
              `<label>${t}<select id="ws-${k}" aria-label="${t}" data-field="${k}">${opts.map((v) => `<option value="${v}" ${r.work[k] === v ? "selected" : ""}>${v.startsWith("Can ") ? "Link · " : ""}${v}</option>`).join("")}</select></label>`,
          )
          .join("")}${wsCommands(wsButton("share", "Confirm choice", true))}</section>`,
      { recipient: school, permission },
      "share",
      (w) => w.recipient === school && w.permission === permission,
    );
    Object.assign(results[0], { school, permission, filename: report });
  }
  if (app === "cloud") {
    const options = [
      ["wait", "Sync in progress · Wait for it to finish"],
      ["ready", "Up to date · Safe to switch devices"],
      ["error", "Sync failed · Check the connection"],
    ];
    const status = example(test ? "ready" : "wait", "wait", "error");
    const filename = example(
      test ? sample[cloudId] : sample[0],
      sample[0],
      sample[3],
    );
    const symbol = {
      ready: icon("CheckCircle2", 20, "#06804c"),
      wait: icon("RefreshCw", 20, "#2672bf"),
      error: icon("TriangleAlert", 20, "#bf371b"),
    }[status];
    pick(
      "Check OneDrive",
      "Read the sync symbol beside " +
        filename +
        ". Decide whether you can safely switch PCs.",
      status === "error"
        ? "A warning symbol means sync failed. Check your connection before switching devices."
        : "Circular arrows mean syncing. A green tick means your work is up to date.",
      `<b>OneDrive · ${filename}</b>`,
      options,
      status,
    );
    Object.assign(results[0], {
      filename,
      symbol,
      focus: () => '#syncPanel [data-do="' + status + '"]',
    });
  }
  if (app === "safety")
    pick(
      "Protect your account",
      "A message asks for your private sign-in details. Respond safely.",
      "A teacher or technician should never ask for your password or security code.",
      example(
        `<h3>${test ? "Urgent account check" : "Message from a classmate"}</h3><p>${test ? "Send me your six-digit sign-in code to keep your account active." : "Can I borrow your password to finish a project?"}</p>`,
        "<h3>Group project</h3><p>A friend wants your password to upload the group slides from your account.</p>",
        "<h3>Unexpected sign-in</h3><p>A message asks you to approve a sign-in you didn’t start.</p>",
      ),
      example(
        test
          ? [
              ["send", "Send the code"],
              ["safe", "Report the request to school IT"],
              ["post", "Post the code in class chat"],
            ]
          : [
              ["safe", "Refuse and tell a trusted adult"],
              ["send", "Send my password privately"],
            ],
        [
          ["send", "Share it for a minute"],
          ["safe", "Keep it private and share the slides instead"],
          ["post", "Write the password in the slides"],
        ],
        [
          ["send", "Approve the sign-in"],
          ["safe", "Deny it and tell school IT"],
          ["post", "Send a screenshot of the code"],
        ],
      ),
      "safe",
    );
  if (app === "phishing" && integrated) {
    const sender = example(
      "help@sch00l-cloud.example",
      "library@school-gifts.example",
      "office@new-login.example",
    );
    pick(
      "Stop Glitch’s message",
      "Your school uses school.example. Inspect the sender before opening the shared project.",
      "Compare the domain after @ with the school’s domain. Report unexpected sign-in links.",
      `<h3>Glitch shared a project</h3><p>From &lt;${sender}&gt;</p><p>${example("Your reef report expires in 5 minutes.", "Your library card needs verification.", "There’s a problem with your timetable.")} Sign in now to keep access.</p>`,
      [
        ["reply", "Reply with my sign-in code"],
        ["report", "Report phishing"],
        ["open", "Open shared file"],
      ],
      "report",
    );
  } else if (app === "phishing")
    pick(
      "Inspect the sender",
      "Check this message and take the safest action.",
      "The sender is outside school. Use Report phishing. Never follow suspicious links.",
      example(
        `<h3>${test ? "Your school storage will close" : "Free games for students"}</h3><p>From &lt;support@school-prizes.example&gt;</p><p>${test ? "Sign in immediately to keep all your files." : "Download a free app and disable security checks."}</p>`,
        "<h3>School trip refund</h3><p>From &lt;refunds@quick-prize.example&gt;</p><p>Follow this link and enter your school password to get your refund today.</p>",
        "<h3>New timetable</h3><p>From &lt;admin@free-rewards.example&gt;</p><p>Open this link and type your sign-in code to see your classes.</p>",
      ),
      [
        ["open", "Open link"],
        ["forward", "Forward to class"],
        ["report", "Report phishing"],
      ],
      "report",
    );
  if (app === "privacy") {
    const topic = example(
      integrated ? "coral project" : "class survey",
      integrated ? "glacier project" : "library survey",
      integrated ? "rainforest project" : "habitat project",
    );
    const prompts = [
      `Suggest three questions for a ${topic}.`,
      `Suggest questions for Sam Lee using the class list.`,
      `Write a ${topic} for me to hand in.`,
    ];
    const choices = [
      "Check a reliable source and declare the help",
      "Cite the chatbot as my only source",
      "Copy the answer and just change a few words",
    ];
    const options = (name, label, list) =>
      `<label>${label}<select id="ws-${name}" data-field="${name}"><option value="">Choose an option</option>${list.map((v, j) => `<option value="${j}" ${r.work[name] === String(j) ? "selected" : ""}>${v}</option>`).join("")}</select></label>`;
    const order = (list, n) => [...list.slice(n), ...list.slice(0, n)];
    const a = order(prompts, 1 + (variant % 2)),
      b = order(choices, (2 + variant) % 3);
    const answers = {
      prompt: String(a.indexOf(prompts[0])),
      disclose: String(b.indexOf(choices[0])),
    };
    make(
      integrated ? "Publish the correction" : "Responsible AI",
      integrated
        ? "Choose a safe follow-up prompt and decide how to acknowledge the evidence and AI help."
        : "Choose a version that removes private details. Then decide how to check and acknowledge AI help.",
      "Choose a prompt without personal details. Verify evidence and declare any AI help.",
      () =>
        `<section class="wsSheet"><h3>${integrated ? "Glitch’s corrected draft" : "AI project planner"}</h3><p>${integrated ? esc(r.work.fact || example("Corals are animals.", "Glaciers flow slowly downhill.", "Rainforests have several layers.")) + " · " + esc(r.work.cite || "Practice source") : "Draft prompt · “Write my questions for Sam Lee using the class list.” Your teacher allows ideas only."}</p>${options("prompt", "My revised prompt", a)}${options("disclose", "Before handing it in", b)}${wsCommands(wsButton("safe", "Save choices", true))}</section>`,
      answers,
      "safe",
      (w) => w.prompt === answers.prompt && w.disclose === answers.disclose,
    );
  }
  if (app === "offline")
    pick(
      "Investigate an error",
      example(
        "The portal won’t open. Check the error and choose a safe first action.",
        "Your class page won’t load. What should you check first?",
        "OneDrive has stopped syncing. Choose a safe first action.",
      ),
      "Check the Wi-Fi connection before restarting or making changes.",
      example(
        "<h3>You’re not connected</h3><p>ERR_INTERNET_DISCONNECTED</p>",
        "<h3>Class page offline</h3><p>No internet access</p>",
        "<h3>Sync paused</h3><p>Connect to a network to continue.</p>",
      ),
      [
        ["delete", "Delete the document"],
        ["network", "Check the network connection"],
        ["reset", "Reset Windows"],
      ],
      "network",
    );
  if (app === "verify") {
    const site = example("School portal", "Library catalogue", "Class page");
    const issue = example(
      "your class is missing",
      "your loans are missing",
      "your homework is missing",
    );
    make(
      "Verify the fix",
      `Check that the ${site.toLowerCase()} now loads.`,
      "Choose Refresh to check the connection again.",
      () =>
        `<section class="wsSheet"><h3>${site}</h3><p>Connection restored. Try loading the page again.</p>${wsCommands(variant ? wsButton("reset", "Clear all data") : "", wsButton("retry", icon("RotateCw", 16) + " Refresh", true))}</section>`,
      {},
      "retry",
      () => r.connected,
    );
    const question = example(
      "Can you check my enrolment?",
      "Can you check my library account?",
      "Can you check my class access?",
    );
    const parts = [
      [
        "problem",
        "Problem",
        ["It’s broken.", issue.replace("your", "My") + "."],
      ],
      [
        "tried",
        "What I tried",
        ["I reconnected to Wi-Fi and refreshed.", "Here is my password."],
      ],
      ["ask", "Request", ["Fix it.", question]],
    ];
    const solution = {
      problem: parts[0][2][1],
      tried: parts[1][2][0],
      ask: question,
    };
    make(
      "Ask for help",
      "The page loads, but " +
        issue +
        ". Build a useful message to IT without sharing private details.",
      "Include the exact problem, what you tried and a clear request.",
      () =>
        `<section class="wsSheet"><h3>${site} · Connected</h3><p>${issue}. Write to IT support.</p>${parts.map(([id, label, options]) => `<label>${label}<select data-field="${id}" id="ws-${id}"><option value="">Choose a sentence</option>${options.map((v) => `<option ${v === r.work[id] ? "selected" : ""}>${v}</option>`).join("")}</select></label>`).join("")}${wsCommands(wsButton("clear", "Review request", true))}</section>`,
      solution,
      "clear",
      (w) => Object.entries(solution).every(([k, v]) => w[k] === v),
    );
  }
  return results;
}

function isSchoolWeb(s) {
  return ["research", "offline", "verify", "privacy"].includes(s?.app);
}
function workshopOpen(step, replay = false) {
  if (step.app === "password") return openPasswordPractice(step);
  const { app, stage, variant, labels, values, integrated, book, deck } = step;
  const [name, , colour] = appNames[app],
    box = $("#studio"),
    w = r.work;
  if (app === "cloud") {
    if (box.firstChild) minimiseApp("studio", true);
    let f = r.files.find((f) => f.p === "cloud" && f.name === step.filename);
    if (!f) {
      f = { id: r.next++, p: "cloud", name: step.filename };
      r.files.push(f);
    }
    r.loc = "cloud";
    sel = [f.id];
    query = "";
    render();
    showApp("win");
    return;
  }
  if (isSchoolWeb(step)) {
    if (box.firstChild) minimiseApp("studio", true);
    if (demo && app === "verify") r.connected = true;
    return openSchoolTab();
  }
  // Older progress used the same filename for every project. Keep file
  // identity, content and any linked attachment while upgrading a saved run.
  if (integrated && ["excel", "slides", "email"].includes(app)) {
    for (const label of [book, deck]) {
      const legacy = label.replace(/^(Challenge|Corrected) /, "");
      const prior = r.files.find(
        (f) =>
          f.lessonDoc && !f.inherited && f.p === "docs" && f.name === legacy,
      );
      if (prior && !r.files.some((f) => f.p === "docs" && f.name === label)) {
        prior.name = label;
        if (w.attachId === prior.id) w.attach = label;
      }
      if (w.deck === legacy) w.deck = label;
    }
  }
  if (app === "email" || app === "share") {
    // A retry has its own sample attachment. Normal challenges use the
    // actual file saved earlier in this run.
    if (
      !integrated ||
      variant ||
      (w.deck === step.filename &&
        !r.files.some((f) => f.name === step.filename && f.lessonDoc))
    ) {
      practiceDocument(
        step.filename,
        integrated
          ? {
              title: "Survey results",
              values,
              labels,
              finding: w.finding || "Club results",
            }
          : "Year 7 project report",
        step.place || "cloud",
      );
    }
    if (app === "email" && replay) {
      delete w.attach;
      delete w.attachId;
    }
  }
  if (app === "slides") {
    if (
      (!integrated || variant || w.values) &&
      !r.files.some((f) => f.p === "docs" && f.name === book && f.lessonDoc)
    )
      practiceDocument(book, { chart: true, values, labels });
    // Older saves entered presentation mode with the chart already on slide two.
    if (stage === 2) {
      w.insertedChart ??= true;
      // Existing saved presentations used to open on slide 2.
      if (w.reviewedResults == null) {
        w.reviewedResults = w.slide === 1;
        w.reviewedTitle ||= w.slide === 0;
      }
    }
    if (replay) {
      w.title = stage ? step.slideTitle : "";
      w.builder = {};
      w.slide = stage === 1 ? 1 : 0;
      if (stage === 2) beginPresentation(w, 0);
      w.editing = false;
      w.insertedChart = stage === 2;
      if (stage === 2)
        w.finding =
          (step.previous ? step.previous + " led before. " : "") +
          labels[values.indexOf(Math.max(...values))] +
          " won with " +
          Math.max(...values) +
          " votes.";
    }
  }
  if (app === "excel" && replay && stage) {
    step.cells.forEach((k, j) => (w[k] = String(step.values[j])));
    if (stage === 2) w[step.total] = step.formula;
    w.chart = w.range = false;
  }
  const doc =
    app === "excel" ? book + " · " : app === "slides" ? deck + " · " : "";
  $(studioTask).innerHTML = appBadge(app);
  $(studioTask).setAttribute("aria-label", name);
  box.style.setProperty("--tint", colour);
  box.dataset.app = app;
  box.innerHTML = `<div class="sysTop wsTop">${appBadge(app)} ${doc}${name}<span class="space"></span>${pcControls("studio")}</div>
    <div class="wsContent">${step.screen()}</div>`;
  bindWindow(box, $(".wsTop"));
  showApp("studio");
  bindWorkshop(box, step);
}
function openSchoolTab() {
  const id = "browser",
    m = web.model(id);
  const idx = m.tabs.findIndex((t) => web.page(t) === "study");
  if (idx < 0) return web.open(id, "study", true);
  m.index = idx;
  delete m.split;
  m.tabs[idx].folded = false;
  web.render(id);
  showApp(id);
}
function bindWorkshop(box, step) {
  const { app, answer } = step,
    w = r.work,
    one = (q) => box.querySelector(q);
  function submit(action) {
    if (current() !== step) return;
    if (app === "slides" && action === "saveDeck") saveOfficeDraft(step, w);
    if (
      app === "excel" &&
      (action === "save" || action === "apply" || action === "keep")
    )
      saveOfficeDraft(step, w);
    if (
      !(action === answer || (app === "excel" && action === "save")) ||
      !step.valid(w)
    ) {
      if (demo) throw Error("Invalid demonstration for " + step.title);
      return workshopCorrection(step);
    }
    step.onPass(w);
    (w.checks ??= {})[app + "-" + step.title] = true;
    report();
  }
  const summary = () => {
    if (one("#accessSummary"))
      one("#accessSummary").textContent = w.recipient?.startsWith("Choose")
        ? "Choose a recipient. Only share with the intended audience."
        : w.recipient + " · " + (w.permission || "Choose access");
  };
  for (const el of box.querySelectorAll("[data-field]")) {
    const key = el.dataset.field;
    w[key] = el.value;
    el.oninput = () => {
      w[key] = el.value;
      clearCue();
      $("#feedback").textContent = "";
      summary();
      save();
      if (key === "title" && el.value && one(".thumb"))
        one(".thumb").lastChild.textContent = el.value || "Title";
    };
    el.onkeydown = (e) => {
      if (e.key !== "Enter" || el.tagName !== "INPUT" || e.isComposing) return;
      e.preventDefault();
      if (app === "email") {
        one(key === "to" ? "#ws-subject" : "#ws-body").focus();
        return;
      }
      if (app === "slides" && key === "title" && step.stage) {
        one('[data-slide="1"]')?.click();
        return;
      }
      if (key === "fact") return one("#ws-cite").focus();
      one('[data-do="' + answer + '"]')?.click();
    };
  }
  summary();
  for (const el of box.querySelectorAll("[data-do]"))
    el.onclick = () => submit(el.dataset.do);
  if (one(".officeTabs")) bindRibbon(box, step);
  if (app === "excel") bindSheet(box, step);
  if (app === "slides") bindDeck(box, step, submit);
  if (app === "email") {
    one("#mailBuild").onclick = buildMailMessage;
    one("#mailAttach").onclick = () =>
      filePicker("mail", "down", saveMailAttachment);
    if (one("#removeAttach"))
      one("#removeAttach").onclick = () => saveMailAttachment(null);
  }
  if (one("#buildFinding")) {
    const builder = (w.builder ??= {});
    const fields = ["oldLeader", "winner", "voteCount"]
      .map((id) => one("#" + id))
      .filter(Boolean);
    function applyFinding(explicit) {
      const prev = one("#oldLeader")?.value || "",
        winner = one("#winner").value,
        n = one("#voteCount").value;
      if (!winner || !n || (step.detective && !prev)) {
        if (!explicit) {
          if (w.fromBuilder) {
            w.finding = one("#ws-finding").value = "";
            w.fromBuilder = false;
          }
          return save();
        }
        return correction(
          "Complete the sentence",
          "Select the club and enter the vote count first.",
        );
      }
      const field = one("#ws-finding");
      field.value =
        (prev ? prev + " led before. " : "") +
        winner +
        " won with " +
        n +
        " votes.";
      w.fromBuilder = true;
      field.oninput();
    }
    for (const el of fields) {
      el.value = builder[el.id] || "";
      el.oninput = () => {
        builder[el.id] = el.value;
        applyFinding(false);
      };
    }
    one("#ws-finding").addEventListener("input", () => {
      w.fromBuilder = false;
      for (const el of fields) builder[el.id] = el.value = "";
      save();
    });
    one("#buildFinding").onclick = () => applyFinding(true);
  }
}
