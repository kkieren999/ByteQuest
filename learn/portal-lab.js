// School portal scenarios use only fixed, fictional classroom data.
// Rendering a new example discards every previous answer and pending choice.
(() => {
  const classes = [
    {
      subject: "Science", assignment: "Water survey", old: "Water survey draft",
      job: "Compare the two river samples in the editable report template.",
      file: "River report.docx", other: ["River report.pdf", "River map.png"],
      note: "Label the axes on your graph before handing it back.",
      edit: "Add axis labels", deadline: "Thursday 14 May", time: "2 pm"
    },
    {
      subject: "Humanities", assignment: "Local history", old: "Local history draft",
      job: "Annotate the photograph. Download the original image file.",
      file: "Town hall.png", other: ["Town hall notes.docx", "Town hall.pdf"],
      note: "Please credit the photographer under the image.",
      edit: "Add a photo credit", deadline: "Tuesday 19 May", time: "11 am"
    },
    {
      subject: "Mathematics", assignment: "Class poll", old: "Class poll draft",
      job: "Use the spreadsheet to total the votes. Download the editable workbook.",
      file: "Vote counts.xlsx", other: ["Vote counts.pdf", "Ballot form.docx"],
      note: "Include the total number of votes in your final table.",
      edit: "Add the vote total", deadline: "Friday 22 May", time: "3 pm"
    }
  ];
  // Only a fixed scenario number is carried into the simulated Edge download.
  window.portalResource = variant => classes[variant === 1 || variant === 2 ? variant : 0];
  const safety = [
    ["A sign-in approval appears while you are reading a report.", "class photos", "a group chat"],
    ["A message asks for a second sign-in code while you are drawing.", "a contact list", "a game"],
    ["A sign-in request arrives during a video lesson.", "individual results", "a club chat"]
  ];

  function portal(host, section, variant, answer) {
    const index = [1, 2].includes(variant) ? variant : 0;
    const data = classes[index];
    const panel = document.createElement("div");
    panel.className = "bq-portal";
    panel.innerHTML = `<div class="bqp-top"><strong>School portal</strong><span>Simulation</span></div>
      <div class="bqp-panel"><strong>${section}</strong><div class="bqp-body"></div></div>`;
    host.replaceChildren(panel);
    const body = panel.querySelector(".bqp-body");

    function action(text, cb) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = text;
      button.addEventListener("click", cb);
      body.append(button);
      return button;
    }
    function order(options) {
      const shift = (index + 1) % options.length;
      return options.slice(shift).concat(options.slice(0, shift));
    }
    function choice(label, options) {
      const row = document.createElement("label");
      row.textContent = label;
      const select = document.createElement("select");
      select.add(new Option("Choose…", ""));
      for (const value of order(options)) select.add(new Option(value, value));
      row.append(select);
      body.append(row);
      return select;
    }
    function check(text, fields, success) {
      action(text, () => {
        for (const [field, expected, feedback] of fields) {
          if (field.value !== expected) {
            field.focus();
            answer(false, field.value ? feedback : "Choose an option for each field first.");
            return;
          }
        }
        answer(true, success);
      }).className = "bqp-save";
    }
    return { body, data, index, action, order, choice, check };
  }

  window.portalTasks = [
    {
      id: "portal-brief",
      title: "Find your assignment",
      goal: "Read the announcement and open the current assignment for the requested subject.",
      hint: "Check both the subject and the task name. Leave the draft alone.",
      demo: "Read the announcement. Select Assignments and open the matching current task.",
      render(host, variant, answer) {
        const { body, data, index, action, order } = portal(host, "Announcements", variant, answer);
        body.innerHTML = `<p>${data.subject} update · Please open <b>${data.assignment}</b> for this week’s lesson. Your draft has closed.</p>`;
        const show = action("Assignments", () => {
          show.remove();
          const next = classes[(index + 1) % classes.length];
          const list = order([
            [data.subject, data.assignment],
            [next.subject, next.assignment],
            [data.subject, data.old]
          ]);
          const buttons = list.map(([subject, title]) =>
            action(subject + " · " + title, () => {
              if (subject !== data.subject) return answer(false, "Check the subject in the announcement.");
              if (title !== data.assignment) return answer(false, "That draft has closed. Open the current task.");
              answer(true, "You found the current assignment.");
            })
          );
          buttons[0].focus();
        });
      }
    },
    {
      id: "portal-file",
      title: "Choose a resource",
      goal: "Read the brief and choose the right file. You’ll download it in Edge in the next step.",
      hint: "Match the file extension to the type of work the teacher wants.",
      demo: "Read the instructions. Open Resources and choose DOCX for an editable report, PNG for an image or XLSX for a workbook.",
      render(host, variant, answer) {
        const { body, data, action, order } = portal(host, "Assessment instructions", variant, answer);
        body.innerHTML = `<p><b>${data.assignment}</b> · ${data.job}</p>`;
        const show = action("Resources", () => {
          show.remove();
          const buttons = order([data.file, ...data.other]).map(file =>
            action("Choose " + file, () => {
              if (file !== data.file) return answer(false, "That file has a different format. Check what the brief asks you to edit.");
              answer(true, "Correct format. Open Edge in the mission to download " + file + ".");
            })
          );
          buttons[0].focus();
        });
      }
    },
    {
      id: "portal-calendar",
      title: "Schedule a revision",
      goal: "Use your teacher’s feedback to record the change and its due date in the practice calendar.",
      hint: "Read what needs changing. Match the calendar entry to both the day and time.",
      demo: "Choose the revision the teacher requested, then the exact due date and time. Select Save to calendar.",
      render(host, variant, answer) {
        const { body, data, index, choice, check } = portal(host, "Teacher feedback", variant, answer);
        body.innerHTML = `<p><b>${data.assignment}</b> · ${data.note} Due ${data.deadline} at ${data.time}.</p>`;
        const deadline = data.deadline + " · " + data.time;
        const next = classes[(index + 1) % classes.length];
        const edit = choice("Revision", [data.edit, ...classes.filter(c => c !== data).map(c => c.edit)]);
        const date = choice("Due", [data.deadline + " · " + next.time, deadline, next.deadline + " · " + data.time]);
        check("Save to calendar", [
          [edit, data.edit, "Read the feedback again. What change is requested?"],
          [date, deadline, "Check the day and time together."]
        ], "Your practice calendar now shows the revision and its deadline.");
      }
    },
    {
      id: "portal-safety",
      title: "Manage sign-ins and interruptions",
      goal: "Protect your account and personal information, then limit distractions while studying.",
      hint: "Only approve sign-ins you started. Keep private details within their intended audience and silence interruptions.",
      demo: "Reject and report the unexpected multifactor request. Keep private files restricted. Remember that screenshots can outlast a deleted post. Pause distracting alerts during study time.",
      render(host, variant, answer) {
        const { body, index, choice, check } = portal(host, "Account and focus settings", variant, answer);
        const [message, file, distraction] = safety[index];
        body.innerHTML = `<p>${message} You didn’t try to sign in. Your ${file} must stay private, and alerts from ${distraction} keep interrupting you.</p>`;
        const login = choice("Multifactor sign-in", ["Approve now", "Reject and report", "Share the code"]);
        const access = choice("File access", ["Anyone with a link", "Entire school", "Only intended recipients"]);
        const footprint = choice("What if a public post is deleted?", ["Every copy disappears", "Screenshots can remain", "Only teachers can see it"]);
        const focus = choice("Social alerts", ["Pause while studying", "Show all", "Play every sound"]);
        check("Apply settings", [
          [login, "Reject and report", "You didn’t start this sign-in. Keep authentication codes private."],
          [access, "Only intended recipients", "Check who needs to see the personal information."],
          [footprint, "Screenshots can remain", "Think about what someone could save before a post is removed."],
          [focus, "Pause while studying", "Which setting protects your study time?"]
        ], "You protected the account, restricted sharing and limited distractions.");
      }
    }
  ];
})();
