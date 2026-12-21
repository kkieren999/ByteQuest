// A check uses a working copy of the original checkpoint. Set up its example
// once, then rebuild only the instructions and validators when resuming.
function installCheck(run, steps, fresh) {
  if (!run.review?.total) return;
  if (fresh) run.variant = run.review.pending[0].alternate ? 2 : 1;
  if (!run.variant) return; // Finish a check already open in an older version.
  const task = checkExample(run, steps);
  if (fresh) {
    // Selections, search terms and clipboard contents may refer to the old goal.
    // Use Explorer's normal name sort so the same row need not be the answer.
    run.explorer = {
      sel: [],
      clip: null,
      query: "",
      sort: 0,
      grid: false,
      reverse: run.variant === 2,
    };
    task.prepare?.(run);
  }
  // Quick checks operate on a copy. Preserve both the student's previous
  // work and the incoming file, including checks resumed from older saves.
  if (["move", "copy"].includes(task.kind) && typeof task.dest === "string") {
    for (const id of task.ids) {
      const source = run.files.find((f) => f.id === id);
      if (!source || source.p === task.dest) continue;
      const old = source.name;
      const taken = (n) =>
        run.files.some(
          (f) =>
            f !== source &&
            [source.p, task.dest].includes(f.p) &&
            studyText(f.name) === studyText(n),
        );
      let serial = 1;
      while (taken(source.name)) {
        source.name = "Practice " + (serial > 1 ? serial + " " : "") + old;
        serial++;
      }
      // Regenerate the instruction from the persisted filename on resume.
      if (source.name.startsWith("Practice ") && sample[id])
        task.body = task.body.replace(sample[id], esc(source.name));
    }
  }
  steps[run.step] = task;
}
function checkExample(run, steps) {
  const { i, step: n, variant } = run;
  const original = steps[n],
    second = variant === 2;
  const pick = (a, b) => (second ? b : a);
  if (original.multi) return multiStep(original.multi, variant);
  if (original.app === "password") return passwordStep(variant);
  if (original.app) {
    const { app } = original;
    const index = steps.slice(0, n).filter((s) => s.app === app).length;
    return workshopSteps(app, i !== 19, [17, 19, 20].includes(i), variant)[
      index
    ];
  }
  if (original.network)
    return networkTasks(true, i === 16, variant)[i === 16 ? 0 : n];
  if (original.kind === "boot") return windowCheck(n, second);
  if (original.kind === "assignment") return assignmentCheck(original, second);
  if (original.method === "Recycle Bin") {
    const id = pick(1, 3);
    return {
      ...move(
        [id],
        "down",
        "Downloads",
        "Recycle Bin",
        `Restore ${sample[id]} from the Recycle Bin.`,
      ),
      title: "Restore a lost file",
      body: `Restore <b>${sample[id]}</b> to Downloads. Leave the other file in the Recycle Bin.`,
      where: "bin",
      focus: at(id),
      prepare(pc) {
        Object.assign(
          pc.files.find((f) => f.id === id),
          { p: "bin", prev: "down" },
        );
      },
    };
  }
  if (original.word) {
    const title = pick("Weather journal", "Ocean wildlife"),
      filename = pick("Weather.docx", "Oceans.docx");
    return {
      ...wordTasks(true, title, filename)[n],
      prepare(pc) {
        Object.assign(
          pc.files.find((f) => f.id === 0),
          {
            name: filename,
            content: second
              ? "How do sea animals live?"
              : "How do clouds form?",
          },
        );
        if (n)
          pc.wordDraft = {
            text: title + "\n" + reportLine(title),
            rich:
              (n === 2 ? `<b>${title}</b>` : title) +
              "<div>" +
              reportLine(title) +
              "</div>",
            dirty: true,
          };
      },
    };
  }
  const pair = pick([0, 7], [3, 8]);
  const savedFolder = (pc, label) =>
    pc.files.find(
      (f) =>
        f.dir && f.p === "docs" && f.name.toLowerCase() === label.toLowerCase(),
    );
  const folderTask = (name, where = "docs", path = "Documents") =>
    make(where, path, name);
  const copy = (ids, where, label) =>
    move(
      ids,
      where,
      label,
      "Toolbar",
      `Copy the selected files and paste into ${label}.`,
      true,
    );
  const moveTo = (ids, where, label) =>
    move(
      ids,
      where,
      label,
      "Cut and paste",
      `Cut the files, open ${label} and paste.`,
    );
  switch (i) {
    case 1:
      return second ? visit("desktop", "Desktop") : visit("docs", "Documents");
    case 2:
      if (n === 0)
        return goal(
          {
            ...selectTask(pair, false),
            tip: `Select ${sample[pair[0]]}, then hold Ctrl and click ${sample[pair[1]]}.`,
          },
          `Select only ${pair.map((id) => sample[id]).join(" and ")} together.`,
        );
      return {
        ...copy(pair, pick("docs", "cloud"), pick("Documents", "OneDrive")),
        prepare(pc) {
          pc.loc = "down";
          pc.explorer.sel = pair;
        },
      };
    case 3: {
      const subject = pick("History", "Geography"),
        filename = pick("Castle Report.docx", "River Report.docx");
      if (!n) return folderTask(pick("School Projects", "Class Work"));
      if (n === 1)
        return folderTask(subject, schoolFolder, "Documents → Year 7");
      if (n === 2) {
        const target = pick("Lava Report.docx", "Volcano Survey.docx");
        return goal(
          renameTask(0, target, "Keep the file extension."),
          `Rename ${sample[0]} to ${target} in Downloads.`,
        );
      }
      return {
        ...moveTo(
          [2],
          () => folder(schoolFolder(), subject),
          `Documents → Year 7 → ${subject}`,
        ),
        body: `Move <b>${filename}</b> into <b>Documents → Year 7 → ${subject}</b>.`,
        prepare(pc) {
          pc.files.find((f) => f.id === 2).name = filename;
          const year = savedFolder(pc, "Year 7");
          pc.files.find((f) => f.dir && f.p === year.id).name = subject;
        },
      };
    }
    case 4: {
      const id = pick(0, 3);
      if (!n) return copy([id], "cloud", "OneDrive");
      const saved = () =>
        r.files.find((f) => f.source === id && f.p === "cloud").id;
      return {
        ...original,
        body: `Open OneDrive and select your copy of <b>${sample[id]}</b>.`,
        prepare(pc) {
          pc.files.push({
            id: pc.next++,
            name: sample[id],
            source: id,
            p: "cloud",
          });
        },
        focus: () => (r.loc === "cloud" ? at(saved()) : side("cloud")),
        ok: () =>
          pc.active === "win" &&
          r.loc === "cloud" &&
          sel.length === 1 &&
          sel[0] === saved(),
        async show({ navigate, mark }) {
          showApp("win");
          await navigate("cloud");
          await mark([saved()]);
        },
      };
    }
    case 5: {
      const worksheet = pick("Leaves.pdf", "Seeds.pdf");
      if (!n)
        return {
          ...download,
          worksheet,
          body: `Download <b>${worksheet}</b> from the school portal in Edge. Select it in Downloads.`,
          tip: `Choose ${worksheet}, then Show in folder.`,
        };
      const dest = pick("Desktop", "OneDrive");
      return {
        ...moveTo([9], pick("desktop", "cloud"), dest),
        body: `Move <b>${worksheet}</b> into <b>${dest}</b>.`,
        prepare(pc) {
          pc.files.find((f) => f.id === 9).name = worksheet;
        },
      };
    }
    case 8: {
      const folderName = pick("Fieldwork", "Research");
      if (!n) return folderTask(folderName);
      if (n === 1)
        return {
          ...moveTo(
            [pick(3, 0)],
            () => folder("docs", folderName),
            `Documents → ${folderName}`,
          ),
          prepare(pc) {
            savedFolder(pc, "Geography").name = folderName;
          },
        };
      return copy([pick(2, 7)], "cloud", "OneDrive");
    }
    case 9: {
      const id = pick(0, 2),
        term = pick("vol", "book");
      if (!n)
        return {
          ...original,
          id,
          term,
          title: "Find the document",
          body: `Use Search Downloads to find and select <b>${sample[id]}</b>.`,
          tip: `Type ${term} in Search Downloads, then click ${sample[id]}.`,
          ok: () =>
            r.loc === "down" &&
            !!query.trim() &&
            visible().some((f) => f.id === id) &&
            sel.length === 1 &&
            sel[0] === id,
        };
      if (n === 1)
        return second
          ? move([id], "desktop", "Desktop")
          : move([id], "docs", "Documents");
      return {
        ...moveTo(
          pick([1, 7], [2, 8]),
          pick("desktop", "cloud"),
          pick("Desktop", "OneDrive"),
        ),
        groupMove: true,
        title: "Move the files together",
      };
    }
    case 18: {
      const names = pick(
        ["Biology", "Geometry", "Creative Writing"],
        ["Physics", "Statistics", "Literature"],
      );
      if (n < 3) return folderTask(names[n]);
      if (n === 6) return copy([pick(3, 6)], "cloud", "OneDrive");
      const j = n - 3,
        folderName = names[j];
      return {
        ...moveTo(
          [j, j + 3, j + 6],
          () => folder("docs", folderName),
          `Documents → ${folderName}`,
        ),
        prepare(pc) {
          savedFolder(pc, subjects[j]).name = folderName;
          for (const id of [j, j + 3, j + 6])
            pc.files.find((f) => f.id === id).p = "down";
          pc.loc = "down";
        },
      };
    }
  }
  throw new Error("Missing quick check for " + i + "/" + n);
}

function windowCheck(index, second) {
  const id = second ? "office" : "browser",
    label = second ? "Word" : "Microsoft Edge";
  const task = second ? wordTask : edgeTask,
    minimise = `#${id} [title="Minimise"]`;
  const title = ["Open ", "Minimise ", "Bring back "][index] + label;
  const focus = () => (index === 1 && pc.active === id ? minimise : task);
  return {
    kind: "skill",
    windowTask: true,
    title,
    body: title + (index === 1 ? " without closing it." : "."),
    tip:
      index === 1
        ? `Use the minus sign at the top right of ${label}.`
        : `Click ${label} on the taskbar.`,
    where: () => r.loc,
    focus,
    setup() {
      if (index) taskApp(id);
      if (index === 2) minimiseApp(id);
    },
    ok: () =>
      index === 1
        ? !!$("#" + id).firstChild && $("#" + id).hidden
        : pc.active === id && !$("#" + id).hidden,
    async show({ click }) {
      if (index === 1 && pc.active !== id)
        await click(task, "Return to " + label + ".", () => taskApp(id));
      await click(focus(), title + ".", (el) => el.click());
    },
  };
}
function assignmentCheck(original, second) {
  const template = second ? "Dive Log.docx" : "Ocean Notes.docx";
  const report = second ? "Lagoon Survey" : "Ocean Report";
  const observation = second ? "Starfish" : "Seahorse";
  const index = original.phase;
  const body = [
    `Download <b>${template}</b> from the school portal in Edge.`,
    `Open <b>${template}</b> from Downloads.`,
    `Save a Word copy called <b>${report}</b> in OneDrive.`,
    `Record <b>${observation}</b> as the observation and save the change.`,
    `Publish a PDF called <b>${report}.pdf</b> in OneDrive. Keep your Word document.`,
    `Attach <b>${report}.pdf</b> to your assignment in Edge.`,
    `Submit the draft with <b>${report}.pdf</b> attached.`,
    `Check which file and status the receipt confirms.`,
  ][index];
  return {
    ...original,
    body,
    objective: body,
    template,
    report,
    observation: index === 3 ? observation : undefined,
    tip: original.tip
      .replaceAll("Field Notes.docx", template)
      .replaceAll("Reef Report", report),
    prepare(pc) {
      const f = (id) => pc.files.find((item) => item.id === id);
      if (f(90)) f(90).name = template;
      if (f(91) && index !== 4) f(91).name = report + ".docx";
      if (f(92)) f(92).name = report + ".pdf";
      if (index === 5)
        pc.files.push({ id: pc.next++, p: "cloud", name: "Reef Report.pdf" });
    },
  };
}
