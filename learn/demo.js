// Rehearse on a separate file tree using the same Explorer controls as the learner.
const pointer = $("#pointer");
const speedFactor = 1;
const keyRows = [
  "1 2 3 4 5 6 7 8 9 0",
  "Q W E R T Y U I O P",
  "A S D F G H J K L",
  "Shift Z X C V B N M Delete",
  "Ctrl Win Alt Tab Space Enter ← →",
];
$("#keyboard").innerHTML = keyRows
  .map(
    (row) =>
      "<div>" +
      row
        .split(" ")
        .map((k) => "<span>" + k + "</span>")
        .join("") +
      "</div>",
  )
  .join("");
const keyboardKeys = document.querySelectorAll("#keyboard span");
function togglePause() {
  if (!demo) return;
  demo.paused = !demo.paused;
  $("#pauseDemo").textContent = demo.paused ? "Resume" : "Pause";
}
function stopDemo() {
  if (demo) demo.cancel.abort();
}
function practiceCopy() {
  const studio = $("#studio");
  const passwordDemo = current()?.app === "password";
  const clearDraft = () => clearPasswordPractice(studio);
  if (passwordDemo) window.addEventListener("pagehide", clearDraft);
  // Explorer lives outside the cloned app windows. Preserve an unfinished
  // rename, including its caret, without committing the student's text.
  const input = $(".files input");
  const draftName = input && {
    text: input.value,
    start: input.selectionStart,
    end: input.selectionEnd,
    invalid: input.getAttribute("aria-invalid"),
  };
  if (input) input.onblur = null;
  const saved = {
    r,
    sel,
    clip,
    undo,
    redo,
    back,
    forward,
    query,
    sort,
    reverse,
    grid,
    hidden: win.hidden,
    closed: win.dataset.closed,
    pc,
    cursor,
    rangeStart,
    tabs,
    activeTab,
    picker: pc.picker && {
      kind: pc.picker.kind,
      place: pc.picker.place,
      filename: $("#saveName")?.value,
      type: $("#saveType")?.value,
      search: $("#pickSearch")?.value,
      selected: pc.picker.selected,
      auto: $("#afterPublish")?.checked,
    },
    backstage: $(".backBody h2")?.textContent,
    downloads: !!$("#downloadPanel"),
    focus: document.activeElement,
    notice: $("#publishNotice"),
    windows: [...appWindows().slice(1), $("#pcLayer")].map((node) => {
      // The password demo builds its own example. Do not duplicate form values.
      const original = node.cloneNode(node !== studio || !passwordDemo);
      node.replaceWith(original);
      return [node, original];
    }),
    inert: [...desk.children].filter((el) => el.inert),
    explorerStyle: win.style.cssText,
    explorerClass: win.className,
    snap: win.dataset.snap,
    scroll: $(".files").scrollTop,
  };
  r = structuredClone(r);
  if (saved.notice) saved.notice.hidden = true;
  // Temporary windows use their own handlers. Keep sort, tabs, active
  // document, picker location, selections and clipboard exactly as found.
  pc = {
    ...saved.pc,
    layout: structuredClone(saved.pc.layout),
    side: structuredClone(saved.pc.side),
    closedTabs: structuredClone(saved.pc.closedTabs),
    stack: [...saved.pc.stack],
    tabs: structuredClone(saved.pc.tabs),
    word: structuredClone(saved.pc.word),
    picker: null,
    cancel: null,
    returnTo: null,
  };
  tabs = structuredClone(tabs);
  sel = [...sel];
  if (draftName) {
    r.files = r.files.filter((f) => !f.pendingName);
    sel = sel.filter((id) => file(id));
  }
  clip = structuredClone(clip);
  undo = [];
  redo = [];
  back = [];
  forward = [];
  if (pc.tabs.length) {
    renderEdge();
    if (saved.downloads) downloadPanel();
  }
  if (pc.word) {
    const office = $("#office");
    const scroll =
      saved.windows
        .find(([node]) => node.id === "office")[0]
        .querySelector(".wordWork")?.scrollTop || 0;
    office.replaceChildren();
    wordReturn();
    $(".wordWork").scrollTop = scroll;
  }
  if (saved.backstage) wordBack(saved.backstage);
  const picker = saved.picker;
  if (picker && !["mail", "insert"].includes(picker.kind)) {
    filePicker(picker.kind, picker.place);
    const assign = (sel, value, event) => {
      const node = $(sel);
      node.value = value;
      node.dispatchEvent(new Event(event));
    };
    assign("#saveType", picker.type, "change");
    assign("#pickSearch", picker.search, "input");
    if (picker.selected != null)
      $('[data-upload="' + picker.selected + '"]')?.click();
    $("#saveName").value = picker.filename;
    if ($("#afterPublish")) $("#afterPublish").checked = !!picker.auto;
  }
  return () => {
    dialog.close();
    ({ r, sel, clip, undo, redo, back, forward, query, sort, reverse, grid } =
      saved);
    dismissPC(false);
    wm.reset();
    window.removeEventListener("pagehide", clearDraft);
    saved.windows.forEach(([node, temporary]) => temporary.replaceWith(node));
    for (const el of saved.inert) el.inert = true;
    ({ pc, cursor, rangeStart, tabs, activeTab } = saved);
    win.style.cssText = saved.explorerStyle;
    win.className = saved.explorerClass;
    if (saved.snap) win.dataset.snap = saved.snap;
    else delete win.dataset.snap;
    win.hidden = saved.hidden;
    win.dataset.closed = saved.closed;
    render();
    $(".files").scrollTop = saved.scroll;
    if (saved.notice) saved.notice.hidden = false;
    if (draftName && file(sel[0])) {
      rename(!!file(sel[0]).pendingName);
      const editor = $(".files input");
      if (editor) {
        editor.value = draftName.text;
        if (draftName.invalid)
          editor.setAttribute("aria-invalid", draftName.invalid);
        editor.setSelectionRange(draftName.start, draftName.end);
      }
    } else {
      // A snapped background window can still own the DOM caret. Focusing
      // it would bring that app to the front and change the next shortcut.
      const owner = saved.focus?.closest("#win,.pcWindow");
      if (!owner || owner.id === pc.active)
        saved.focus?.focus({ preventScroll: true });
    }
  };
}
async function guide() {
  if (demo || activity?.mode === "diagnostic") return;
  closePanels();
  const step = current();
  if (!step) return;
  requestSkillHelp();
  clearCue();
  const session = { cancel: new AbortController(), paused: false };
  demo = session;
  const restoreSession = practiceCopy();
  if (step.app) workshopOpen(step, true);
  document.body.classList.add("watching");
  desk.inert = $("header").inert = dialog.inert = true;
  $("#playback").hidden = false;
  $("#demoTitle").textContent = step.title;
  $("#pauseDemo").textContent = "Pause";
  $("aside").scrollTop = 0;
  pointer.classList.remove("pressing");
  pointer.querySelector("span").textContent = "";
  pointer.hidden = false;
  pointer.style.left = desk.getBoundingClientRect().width * 0.65 + "px";
  pointer.style.top = desk.getBoundingClientRect().top + 160 + "px";
  let feedback = "Your turn! Try the same action.";
  try {
    render();
    const player = demoPlayer(session);
    await player.run(step);
    if (!step.ok()) throw Error("Demonstration missed goal: " + step.title);
    await player.show("That’s it! Now it’s your turn.", [], 1000);
  } catch (err) {
    if (!session.cancel.signal.aborted) {
      console.error(err);
      feedback = "Try this step yourself. " + step.tip;
    }
  } finally {
    closePanels();
    // Restoring focus and the caret only works after the desk is interactive.
    desk.inert = $("header").inert = dialog.inert = false;
    restoreSession();
    document.body.classList.remove("watching");
    $("#playback").hidden = pointer.hidden = true;
    demo = null;
    $("#feedback").textContent = feedback;
    coaching = step;
    point(step);
    $("#feedback").textContent = feedback.startsWith("Try this")
      ? feedback
      : "Your turn · " + nextAction(step).text;
    scheduleWordSave();
  }
}

function demoPlayer(session) {
  const signal = session.cancel.signal;
  const reduced = !motion();
  const wait = async (ms) => {
    let remaining = ms * speedFactor * (state.demoSpeed || 1);
    do {
      signal.throwIfAborted();
      const slice = Math.min(remaining, 40);
      await new Promise((resolve) => setTimeout(resolve, slice));
      if (!session.paused) remaining -= slice;
    } while (remaining > 0 || session.paused);
    signal.throwIfAborted();
  };
  function caption(text, keys = []) {
    $("#instruction").textContent = text;
    keyboardKeys.forEach((el) =>
      el.classList.toggle("lit", keys.includes(el.textContent)),
    );
    $("#keycaps").innerHTML = keys
      .map((k) => "<kbd>" + esc(k) + "</kbd>")
      .join("<b>+</b>");
  }
  async function show(text, keys = [], ms = 850) {
    caption(text, keys);
    await wait(ms);
  }
  async function aim(selector, text, keys = [], drag = false) {
    const el = $(selector);
    if (!el) throw Error("Missing control " + selector);
    caption(text, keys);
    pointer.querySelector("span").textContent = drag ? "Dragging" : "";
    el.scrollIntoView({ block: "nearest", inline: "nearest" });
    const box = el.getBoundingClientRect();
    const x = box.x + Math.min(box.width / 2, 75),
      y = box.y + box.height / 2;
    let x0 = parseFloat(pointer.style.left),
      y0 = parseFloat(pointer.style.top);
    const frames = reduced || speedFactor < 0.1 ? 1 : drag ? 38 : 23;
    for (let i = 1; i <= frames; i++) {
      const t = 0.5 - 0.5 * Math.cos((Math.PI * i) / frames);
      pointer.style.left = x0 + (x - x0) * t + "px";
      pointer.style.top = y0 + (y - y0) * t + "px";
      await wait(16);
    }
    el.classList.add("beacon");
    await wait(340);
    return el;
  }
  async function click(selector, text, action, modifier = "", label = "Click") {
    const el = await aim(
      selector,
      text,
      modifier ? [modifier, label] : [label],
    );
    pointer.querySelector("span").textContent = label;
    pointer.classList.add("pressing");
    await wait(240);
    pointer.classList.remove("pressing");
    el.classList.remove("beacon");
    action(el);
    await wait(490);
    pointer.querySelector("span").textContent = "";
  }
  async function navigate(id) {
    if (r.loc === id) return;
    const route = paths(id);
    for (const part of route.slice(route.indexOf(r.loc) + 1)) {
      if (r.loc === part) continue;
      const nested = !!file(part);
      await click(
        nested ? at(part) : side(part),
        "Open " + name(part) + ".",
        () => go(part),
        "",
        nested ? "Double-click" : "Click",
      );
    }
  }
  async function mark(ids, range = false) {
    const list = range ? [ids[0], ids.at(-1)] : ids;
    for (let i = 0; i < list.length; i++) {
      const id = list[i],
        mod = i ? (range ? "Shift" : "Ctrl") : "";
      await click(
        at(id),
        (mod ? "Hold " + mod + " and click " : "Select ") + name(id) + ".",
        () =>
          choose(id, { shiftKey: mod === "Shift", ctrlKey: mod === "Ctrl" }),
        mod,
      );
    }
  }
  async function typeText(value, search = false) {
    const field = $(search ? ".search input" : ".files input");
    await aim(search ? ".search input" : ".files input", "Type the name here.");
    field.classList.remove("beacon");
    const suffix = search ? "" : field.value.slice(field.selectionEnd);
    const text =
      "Type “" + value + "”" + (suffix ? " and keep " + suffix : "") + ".";
    for (let i = 1; i <= value.length; i++) {
      const k = value[i - 1];
      caption(
        text,
        k === " "
          ? ["Space"]
          : /[A-Z]/.test(k)
            ? ["Shift", k]
            : [k.toUpperCase()],
      );
      field.value = value.slice(0, i) + suffix;
      field.setSelectionRange(i, i);
      if (search) {
        query = field.value;
        rows();
      }
      await wait(165);
    }
    if (search) return;
    await show("Press Enter to finish.", ["Enter"]);
    field.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    await wait(450);
  }
  async function context(id, command) {
    await click(
      at(id),
      "Right-click " + name(id) + ".",
      (el) => {
        el.dispatchEvent(
          new MouseEvent("contextmenu", {
            bubbles: true,
            clientX: parseFloat(pointer.style.left),
            clientY: parseFloat(pointer.style.top),
          }),
        );
      },
      "",
      "Right-click",
    );
    await click(
      '#menu [title="' + command + '"]',
      "Choose " + command + ".",
      (el) => el.click(),
    );
    menu.hidden = true;
  }
  async function transport(ids, dest, toolbar = false) {
    const ready =
      clip && clip.cut !== toolbar && clip.ids.every((id) => ids.includes(id));
    if (!ready) {
      await navigate(parent(ids[0]));
      if (sel.length !== ids.length || ids.some((id) => !sel.includes(id)))
        await mark(ids);
      if (toolbar)
        await click(
          '.toolbar [title="Copy"]',
          "Choose Copy to keep the originals.",
          () => copy(false),
        );
      else {
        await show("Cut the selected files.", ["Ctrl", "X"], 1000);
        copy(true, true);
      }
    }
    await navigate(dest);
    if (toolbar)
      await click(
        '.toolbar [title="Paste"]',
        "Paste into " + name(dest) + ".",
        () => paste(),
      );
    else {
      await show("Paste into " + name(dest) + ".", ["Ctrl", "V"], 1000);
      paste(true);
    }
    await wait(650);
  }
  const tap = (selector, text) => click(selector, text, (el) => el.click());
  async function explorer() {
    if (win.hidden || pc.active !== "win")
      await tap(explorerTask, "Return to File Explorer.");
  }
  async function clearFilter() {
    if (query)
      await click(
        ".search input",
        "Clear the search to see all the files.",
        () => {
          query = "";
          sel = [];
          render();
        },
        "",
        "Clear",
      );
  }
  async function run(s) {
    await show("Watch first. Your own files will stay as they are.", [], 850);
    if (!$("#pcLayer").hidden)
      await click(".sysCaption .exit", "Close this dialog first.", () =>
        dismissPC(false),
      );
    if (s.beforeDemo) await s.beforeDemo({ click });
    if (s.show)
      return s.show({
        click,
        show,
        aim,
        wait,
        navigate,
        mark,
        drag: (selector, end, label) =>
          wm.demonstrateDrag(selector, end, label, { aim, wait }),
      });
    if (s.kind === "boot") {
      if (s.index === 1) await explorer();
      await click(s.focus, s.tip, toggleWin);
      return;
    }
    await explorer();
    if (
      query &&
      (s.kind !== "move" || !s.missing || s.missing().some((id) => !$(at(id))))
    )
      await clearFilter();
    if (destination(s) && clip) {
      const dest = destination(s);
      await navigate(dest);
      await tap(
        '.toolbar [title="Paste"]',
        "Your selection is on the clipboard. Paste it here.",
      );
      if (s.ok()) return;
    }
    await navigate(resolve(s.where));
    switch (s.kind) {
      case "visit":
        return;
      case "new":
        await click('[title="New"]', "Open the New menu.", newMenu);
        await click('#menu [title="Folder"]', "Choose Folder.", () =>
          createFolder(),
        );
        return typeText(s.wanted);
      case "rename":
        await context(s.id, "Rename");
        return typeText(s.wanted.split(".")[0]);
      case "search":
        await click(".search input", "Click Search Downloads.", () => {});
        await typeText(s.term || "rain", true);
        return mark([s.id ?? 6]);
      case "select":
        const plan = selectionPlan(s);
        return mark(plan.ids, plan.range);
      case "copy":
        return transport(s.missing(), resolve(s.dest), true);
      case "move": {
        if (s.method === "Recycle Bin") return context(s.ids[0], "Restore");
        const ids = s.missing(),
          dest = resolve(s.dest);
        if (dest === "bin") {
          await mark(ids);
          await show("Press Delete.", ["Delete"]);
          removeFiles();
          return;
        }
        if (s.method === "Cut and paste" || (!$(side(dest)) && !$(at(dest))))
          return transport(ids, dest);
        await mark(ids);
        pointer.classList.add("pressing");
        await aim(
          $(at(dest)) ? at(dest) : side(dest),
          "Hold the mouse button and drag to " + name(dest) + ".",
          ["Hold", "Drag"],
          true,
        );
        await show("Release over " + name(dest) + ".", ["Release"], 480);
        pointer.classList.remove("pressing");
        pointer.querySelector("span").textContent = "";
        transfer(ids, dest, true);
        return;
      }
    }
  }
  return { run, show };
}
