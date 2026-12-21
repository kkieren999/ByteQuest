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
