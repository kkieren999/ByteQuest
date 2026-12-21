// All on-screen shortcuts call the same commands as the simulated apps.
// A browser may reserve a physical chord before it reaches the document.
function practiceOptions() {
  if ($("main").hidden || demo || !pc) return [];
  const tasks = [];
  const add = (action, keys, run) => tasks.push([action, keys, run]);
  const folderKeys = ["Ctrl", "Shift", "N"];
  if (!$("#pcLayer").hidden) {
    if ($("#pickNew"))
      add("New folder", folderKeys, () => $("#pickNew").click());
    return tasks;
  }
  if (pc.active === "win" || !pc.active) {
    if (lab || current()?.kind === "new")
      add("New folder", folderKeys, () => createFolder(!pc.active));
    if (pc.active && current()?.kind !== "boot") {
      add("New tab", ["Ctrl", "T"], () => switchTab(tabs.length));
      add("Search", ["Ctrl", "F"], focusSearch);
    }
  } else if (pc.active === "office" && pc.word) {
    const save = [
      "Save",
      ["Ctrl", "S"],
      () => {
        wordReturn();
        saveReport();
      },
    ];
    if (phase() === 3) add(...save);
    add("Save As", ["F12"], () => saveDialog());
    if (phase() !== 3) add(...save);
    add("Open", ["Ctrl", "O"], () => wordBack("Open"));
    add("Print", ["Ctrl", "P"], () => wordBack("Print"));
  } else if (pc.active === "browser") {
    add("Downloads", ["Ctrl", "J"], () => downloadPanel());
    add("New tab", ["Ctrl", "T"], () => edgeOpen("new", true));
  } else if (pc.active === "studio") {
    const app = current()?.app;
    const press = (selector) => () => $("#studio " + selector)?.click();
    if (app === "excel") {
      add("Save workbook", ["Ctrl", "S"], press("[data-do=save]"));
      add("AutoSum", ["Alt", "="], press("[data-do=sum]"));
    }
    if (app === "slides" && !$("#studio .presentation")) {
      add("Save presentation", ["Ctrl", "S"], press("[data-do=saveDeck]"));
      add("New slide", ["Ctrl", "M"], press("[data-do=newSlide]"));
    }
    if (app === "email") add("Save draft", ["Ctrl", "S"], press("#saveDraft"));
  } else if (pc.active === "notepad") {
    add("Save", ["Ctrl", "S"], saveText);
    if (lab) add("New tab", ["Ctrl", "T"], newNoteTab);
  }
  return wm.options(tasks);
}

function shortcutHelp(title, message) {
  if (current()) correction(title, message);
  else {
    tone(false);
    warn("Byte · " + message);
  }
}
function openKeyboardMenu(target) {
  const b = target.getBoundingClientRect();
  target.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      clientX: b.left + 20,
      clientY: b.top + 15,
    }),
  );
  if (!menu.hidden && !target.closest("input"))
    $("#menu button:enabled")?.focus();
}

// Only handle commands for the front window. Text fields retain their native
// selection, clipboard, cursor and undo behaviour.
function routeShortcut(e) {
  const k = e.key.toLowerCase(),
    ctrl = e.ctrlKey || e.metaKey;
  const handle = (run) => {
    e.preventDefault();
    if (!e.repeat) run();
    queueMicrotask(refreshCoach);
    return true;
  };
  const help = (message) => handle(() => shortcutHelp("Shortcut tip", message));
  const inDialog = !$("#pcLayer").hidden;
  if (
    !inDialog &&
    pc.active === "studio" &&
    current()?.app === "excel" &&
    e.altKey &&
    k === "="
  )
    return handle(() => $("#studio [data-do=sum]")?.click());
  if (!inDialog && pc.active === "studio" && ctrl && k === "s")
    return handle(() => $("#studio [data-do=save]")?.click());
  if (k === "contextmenu" || (e.shiftKey && k === "f10")) {
    const target = e.target.closest(
      "#tasks button,#icons button,#tray,input,textarea,[contenteditable],.sysPicker",
    );
    if (target && desk.contains(e.target))
      return handle(() => openKeyboardMenu(e.target));
    if (!inDialog && pc.active === "win") return handle(contextKey);
    return handle(() =>
      openKeyboardMenu(
        inDialog ? $(".sysDlg") : pc.active ? $("#" + pc.active) : desk,
      ),
    );
  }
  if (
    !inDialog &&
    k === "escape" &&
    !$("#cue").hidden &&
    !e.target.closest("input")
  ) {
    return handle(clearCue);
  }
  if (ctrl && !e.altKey && k === "n" && e.shiftKey) {
    if (inDialog) {
      if ($("#pickNew")) return handle(() => $("#pickNew").click());
      return help(
        "Choose an existing folder here. To create a folder, return to File Explorer.",
      );
    }
    if (pc.active === "win") return handle(createFolder);
    if (!pc.active) return handle(() => createFolder(true));
    return help(
      "Click the yellow File Explorer icon, then choose New → Folder in the right location.",
    );
  }
  if (ctrl && !e.altKey && k === "t" && !e.shiftKey) {
    const tab = practiceOptions().find(([name]) => name === "New tab");
    if (tab) return handle(tab[2]);
    return help(
      "Use the + button at the top of File Explorer or Edge to open a practice tab.",
    );
  }
  if (inDialog) {
    if (pc.picker && $(".sysPicker")) {
      if (e.altKey && ["arrowleft", "arrowright", "arrowup"].includes(k))
        return handle(() =>
          $(
            {
              arrowleft: "#pickBack",
              arrowright: "#pickForward",
              arrowup: "#pickUp",
            }[k],
          ).click(),
        );
      if (k === "f3" || (ctrl && ["f", "e"].includes(k)))
        return handle(() => $("#pickSearch").select());
      if (k === "f5") return handle(() => pc.picker.refresh());
    }
    if (k === "f12" || (ctrl && ["l", "j", "n", "f"].includes(k)))
      return help(
        "Finish or cancel the open dialog before using that shortcut.",
      );
    return false;
  }
  if (ctrl && k === "n" && !e.altKey) {
    if (pc.active === "office" && lab) return handle(() => openWord(null));
    if (pc.active === "notepad" && lab) return handle(newNoteTab);
    return help(
      "That shortcut opens a window. For a folder, choose New → Folder or use Shortcuts for on-screen keys.",
    );
  }
  const typing =
    e.target.matches("input,textarea,select") || e.target.isContentEditable;
  if (
    !typing &&
    pc.active === "office" &&
    pc.word &&
    !$(".backstage") &&
    ctrl &&
    !e.altKey
  ) {
    const edit = {
      a: "selectAll",
      b: "bold",
      i: "italic",
      u: "underline",
      z: e.shiftKey ? "redo" : "undo",
      y: "redo",
    };
    if (Object.hasOwn(edit, k)) return handle(() => wordCommand(edit[k]));
  }
  if (
    !typing &&
    current() &&
    pc.active !== "win" &&
    pc.active !== "office" &&
    pc.active !== "notepad" &&
    (k === "f2" || k === "delete" || (ctrl && ["c", "x", "v", "a"].includes(k)))
  ) {
    return help(
      "Click File Explorer on the taskbar, then select the file you want to work with.",
    );
  }
  if (pc.active === "browser") {
    if (k === "f5" || (ctrl && k === "r")) return handle(() => renderEdge());
    if ((ctrl && k === "l") || (e.altKey && k === "d"))
      return handle(() => $(".edgeNav input").select());
  }
  if (((ctrl && k === "r") || k === "f5") && pc.active !== "win")
    return help("To refresh a folder, first click inside File Explorer.");
  if (k === "f12" && !(pc.active === "office" && pc.word))
    return help(
      "Open your document in Word and use File → Save As. F12 can open browser tools.",
    );
  if (
    ctrl &&
    ["s", "o", "p"].includes(k) &&
    !(pc.active === "office" && pc.word) &&
    !(pc.active === "notepad" && k === "s")
  ) {
    if (k === "o" && pc.active === "office")
      return handle(() => wordBack("Open"));
    return help(
      "Click your document in Word first. Use its File menu to open, save or print.",
    );
  }
  if (ctrl && k === "j" && pc.active !== "browser")
    return help(
      "Open Microsoft Edge on the practice taskbar. Click its Downloads arrow.",
    );
  if (pc.active === "win") {
    if (ctrl && k === "r") return handle(render);
    if (
      e.target.closest(".search, .crumb") &&
      (["f3", "f4", "f5"].includes(k) ||
        (ctrl && ["f", "l", "e"].includes(k)) ||
        (e.altKey && ["arrowleft", "arrowright", "arrowup", "d"].includes(k)))
    ) {
      const fn = keyboardAction(e);
      if (typeof fn === "function") return handle(fn);
    }
    if (e.target.closest(".search") && k === "f2")
      return help(
        "You’re in Search. Press ↓ to select a result, then press F2 to rename it.",
      );
    if (
      k === "enter" &&
      cursor == null &&
      !sel.length &&
      !e.target.closest("input,button")
    )
      return help(
        "Click a file or folder once to select it, then press Enter to open it.",
      );
  }
  if (!pc.active && !typing) {
    const id = pc.desktopId;
    if (ctrl && k === "v")
      return handle(() =>
        clip ? pasteInto("desktop") : warn("Copy or cut a file first."),
      );
    if (ctrl && ["z", "y"].includes(k))
      return handle(() =>
        k === "y" || e.shiftKey
          ? historyChange(redo, undo)
          : historyChange(undo, redo),
      );
    if (file(id)?.p === "desktop") {
      if (k === "f2") return handle(() => editDesktopName(id));
      if (e.altKey && k === "enter") return handle(() => properties(id));
      if (k === "delete")
        return handle(() =>
          e.shiftKey ? permanentDelete([id]) : transfer([id], "bin", true),
        );
      if (ctrl && ["c", "x"].includes(k))
        return handle(() => copyDesktop(id, k === "x"));
    }
  }
  return false;
}

// Render only shortcut keys inside the practice desktop. Never echo typed
// filenames, document text, or certificate names.
const keyDisplay = $("#keyDisplay");
let showKeys = true,
  fadeKeys,
  lastModifier = "",
  interrupted;
function toggleKeyDisplay(enabled) {
  state.showKeys = showKeys = enabled;
  save();
  if (!enabled) keyDisplay.hidden = true;
}
function usingSimulator() {
  return !!pc && !$("main").hidden && !demo && !dialog.open;
}
function flashKeys(e, key) {
  if (!showKeys) return;
  const labels = [
    e.ctrlKey && "Ctrl",
    e.metaKey && "Win",
    e.altKey && "Alt",
    e.shiftKey && "Shift",
    key,
  ].filter(Boolean);
  if (!labels.length) return;
  keyDisplay.innerHTML = labels
    .map((label) => "<kbd>" + esc(label) + "</kbd>")
    .join("<span>+</span>");
  keyDisplay.hidden = false;
  keyDisplay.classList.add("pressed");
  clearTimeout(fadeKeys);
  fadeKeys = setTimeout(() => (keyDisplay.hidden = true), 1450);
}
document.addEventListener(
  "keydown",
  (e) => {
    // Never run a real shortcut as a side effect of practising on-screen.
    if (
      dialog.open &&
      dialog.querySelector(".keyNotice") &&
      (e.key === "F12" ||
        ((e.ctrlKey || e.metaKey) &&
          ["n", "t", "j", "s", "p", "o", "f"].includes(e.key.toLowerCase())))
    ) {
      e.preventDefault();
      const status = $("#practiceStatus");
      if (status)
        status.textContent =
          "Click the highlighted key on screen to keep this in practice.";
      return;
    }
    if (!usingSimulator() || e.isComposing) return;
    if (e.target.closest(".pwField")) {
      keyDisplay.hidden = true;
      return;
    }
    if (menuKeys(e)) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (e.repeat) return;
    const mod = ["Control", "Shift", "Meta", "Alt"].includes(e.key);
    lastModifier =
      mod && (e.ctrlKey || e.metaKey) ? (e.shiftKey ? "folder" : "ctrl") : "";
    const label = {
      ArrowUp: "↑",
      ArrowDown: "↓",
      ArrowLeft: "←",
      ArrowRight: "→",
      Escape: "Esc",
      ContextMenu: "Menu",
      " ": "Space",
    }[e.key];
    if (mod) flashKeys(e);
    else if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
      keyDisplay.hidden = true;
    } else
      flashKeys(e, label || (e.key.length === 1 ? e.key.toUpperCase() : e.key));
  },
  true,
);
document.addEventListener(
  "keyup",
  () => {
    lastModifier = "";
    keyDisplay.classList.remove("pressed");
  },
  true,
);
desk.addEventListener(
  "pointerdown",
  (e) => {
    lastModifier = "";
    if (
      usingSimulator() &&
      !e.target.closest("#menu,#cue") &&
      [0, 2].includes(e.button)
    )
      flashKeys(e, e.button === 2 ? "Right-click" : "Click");
  },
  true,
);
desk.addEventListener(
  "dblclick",
  (e) => {
    if (!usingSimulator()) return;
    flashKeys(e, "Double-click");
    keyDisplay.classList.remove("pressed");
  },
  true,
);
desk.addEventListener(
  "pointerup",
  () => keyDisplay.classList.remove("pressed"),
  true,
);
window.addEventListener("blur", () => {
  keyDisplay.hidden = true;
  if (usingSimulator() && lastModifier)
    interrupted = { step: current(), pc, modifier: lastModifier };
  lastModifier = "";
});
window.addEventListener("focus", () => {
  const pending = interrupted;
  interrupted = null;
  if (
    !pending ||
    !usingSimulator() ||
    pending.pc !== pc ||
    pending.step !== current()
  )
    return;
  const tip =
    pending.modifier === "folder" || current()?.kind === "new"
      ? "For a new folder, use New → Folder. You can practise the keys safely in Shortcuts."
      : "Use the + button for a practice tab. Shortcuts has on-screen keys for this window.";
  if (current())
    correction(
      "Back in practice",
      "If your browser took the shortcut, your work is safe. " + tip,
      false,
    );
  else warn("Byte · " + tip);
});

// The same text clipboard is available to Word, Notepad and name fields.
for (const type of ["copy", "cut"]) {
  desk.addEventListener(type, (e) => {
    const el = e.target;
    if (!el.matches("input,textarea") || el.selectionStart === el.selectionEnd)
      return;
    pc.text = el.value.slice(el.selectionStart, el.selectionEnd);
    pc.ribbonCopy = false;
  });
}
desk.addEventListener("paste", (e) => {
  if (
    pc.ribbonCopy &&
    e.target.matches("input,textarea") &&
    e.target.selectionStart !== null
  ) {
    e.preventDefault();
    document.execCommand("insertText", false, pc.text);
  }
});
function editDesktopName(id, fresh = false) {
  const icon = $('#icons [data-virtual="' + id + '"]');
  if (!icon) return;
  if (current())
    return shortcutHelp(
      "Find the file in Explorer",
      nextAction(current()).text,
    );
  pc.desktopId = id;
  icon.draggable = false;
  editFileName(file(id), icon.querySelector("span"), fresh);
}
function copyDesktop(id, cut) {
  sel = [id];
  copy(cut);
  sel = [];
  render();
}

function explorerTabMenu(e, tab) {
  const i = [...tab.parentNode.children].indexOf(tab);
  popup(e.clientX, e.clientY, [
    [() => switchTab(tabs.length), "Plus", "New tab"],
    [
      () => switchTab(tabs.length, i === activeTab ? r.loc : tabs[i].loc),
      "Copy",
      "Duplicate tab",
    ],
    [() => closeTab(i), "X", "Close tab"],
  ]);
}
function taskMenu(e) {
  const title = e.target.closest("button")?.title;
  const id = Object.keys(pcApps).find((key) => pcApps[key] === title);
  const items = [];
  if (id) {
    const w = $("#" + id),
      running = id === "win" ? w.dataset.closed !== "yes" : !!w.firstChild;
    const open = () => {
      if (id === "win") {
        if (win.hidden || pc.active !== id) toggleWin();
      } else if (w.hidden || pc.active !== id) taskApp(id);
    };
    items.push([open, "PanelTop", w.hidden && running ? "Restore" : "Open"]);
    if (id === "win") {
      for (const loc of ["down", "docs", "desktop", "cloud"])
        items.push([() => go(loc), places[loc][1], name(loc)]);
    }
    if (id === "browser")
      items.push([() => portal(), "Globe", "School portal"]);
    if (id === "office" && lab)
      items.push([() => openWord(null), "FilePlus2", "Blank document"]);
    if (running) {
      if (!w.hidden)
        items.push([
          () => {
            if (id === "win") {
              raiseApp(id);
              toggleWin();
            } else minimiseApp(id);
          },
          "Minus",
          "Minimise",
        ]);
      items.push([
        () => {
          if (id === "win") closeExplorer();
          else {
            showApp(id);
            closeApp(id);
          }
        },
        "X",
        "Close window",
      ]);
    }
  } else {
    items.push(
      [startMenu, "Search", "Start"],
      [() => go("home"), "FolderOpen", "File Explorer"],
      [() => quickSettings(), "Settings", "Quick settings"],
    );
    items.push([
      () => {
        for (const w of appWindows()) {
          if (w.hidden) continue;
          if (w === win) {
            raiseApp("win");
            toggleWin();
          } else minimiseApp(w.id);
        }
      },
      "Monitor",
      "Show desktop",
    ]);
  }
  popup(e.clientX, e.clientY, items);
}

function edgeMenu(e) {
  const tab = pc.tabs[pc.index];
  const items = [];
  const link = e.target.closest(".edgeResource, [data-show], #attach");
  if (link)
    items.push([
      () => link.click(),
      link.id === "attach" ? "Paperclip" : "Download",
      link.textContent.includes("Show in folder")
        ? "Show in folder"
        : link.id === "attach"
          ? "Attach file"
          : "Download",
    ]);
  items.push(
    [() => edgeTravel(-1), "ArrowLeft", "Back", "Alt+←", tab.pos === 0],
    [
      () => edgeTravel(1),
      "ArrowRight",
      "Forward",
      "Alt+→",
      tab.pos === tab.history.length - 1,
    ],
    [() => renderEdge(), "RotateCw", "Refresh", "F5"],
    [() => downloadPanel(), "Download", "Downloads"],
    [() => portal(), "Globe", "School portal"],
  );
  return items;
}

function wordMenu() {
  if (!pc.word || $(".backstage"))
    return [
      [() => wordBack("Home"), "House", "Home"],
      [() => wordBack("Open"), "FolderOpen", "Open"],
      ...(pc.word ? [[wordReturn, "ArrowLeft", "Return to document"]] : []),
    ];
  const ed = $("#observation"),
    selection = window.getSelection();
  const range =
    ed.contains(selection.anchorNode) && ed.contains(selection.focusNode)
      ? selection.getRangeAt(0).cloneRange()
      : null;
  const selected = range && !range.collapsed;
  const edit = (cmd) => () => {
    ed.focus();
    if (range && ed.contains(range.startContainer)) {
      selection.removeAllRanges();
      selection.addRange(range);
    }
    wordCommand(cmd);
  };
  const items = [];
  if (ed.isContentEditable) {
    items.push(
      [edit("cut"), "Scissors", "Cut", "Ctrl+X", !selected],
      [edit("copy"), "Copy", "Copy", "Ctrl+C", !selected],
      [edit("paste"), "ClipboardPaste", "Paste", "Ctrl+V", !pc.text],
      [
        edit("plainPaste"),
        "Clipboard",
        "Paste as plain text",
        "Ctrl+Shift+V",
        !pc.text,
      ],
      [edit("selectAll"), "List", "Select all", "Ctrl+A"],
      [edit("bold"), "Bold", "Bold", "Ctrl+B"],
      [edit("italic"), "Italic", "Italic", "Ctrl+I"],
      [edit("underline"), "Underline", "Underline", "Ctrl+U"],
      [edit("undo"), "Undo2", "Undo", "Ctrl+Z"],
      [() => saveReport(), "Save", "Save", "Ctrl+S"],
    );
  }
  items.push(
    [() => saveDialog(), "SaveAll", "Save As"],
    [wordSearch, "Search", "Find", "Ctrl+F"],
  );
  return items;
}

// Use the simulated clipboard for context-menu edits. Physical paste keeps
// working normally, including when students type in Search and Save As.
function textMenu(input) {
  const a = input.selectionStart,
    b = input.selectionEnd;
  const act = (cmd) => () => {
    input.focus();
    input.setSelectionRange(a, b);
    if (cmd === "selectAll") return input.select();
    if (cmd === "cut" || cmd === "copy") {
      pc.text = input.value.slice(a, b);
      pc.ribbonCopy = true;
      if (cmd === "copy") return;
      return document.execCommand("delete");
    }
    if (cmd === "paste")
      return document.execCommand("insertText", false, pc.text);
    document.execCommand(cmd);
  };
  return [
    [act("undo"), "Undo2", "Undo", "Ctrl+Z"],
    [act("cut"), "Scissors", "Cut", "Ctrl+X", a === b],
    [act("copy"), "Copy", "Copy", "Ctrl+C", a === b],
    [act("paste"), "ClipboardPaste", "Paste", "Ctrl+V", !pc.text],
    [act("selectAll"), "List", "Select all", "Ctrl+A"],
  ];
}
menu.addEventListener("mousedown", (e) => e.preventDefault());
menu.addEventListener("contextmenu", (e) => e.preventDefault());
desk.addEventListener("contextmenu", (e) => {
  if (e.defaultPrevented) return;
  e.preventDefault();
  const field = e.target.closest("input,textarea");
  if (field && field.selectionStart !== null)
    return popup(e.clientX, e.clientY, textMenu(field));
  if (e.target.closest("#taskbar")) return taskMenu(e);
  if (e.target.closest("#pcLayer")) {
    if ($(".sysPicker")) return;
    return popup(e.clientX, e.clientY, [[() => pc.cancel(), "X", "Close"]]);
  }
  let items;
  if (e.target.closest("#browser,#edgeOther"))
    items = web.menu(e) || edgeMenu(e);
  if (e.target.closest("#office")) items = wordMenu();
  if (e.target.closest("#notepad"))
    items = [
      [saveText, "Save", "Save", "Ctrl+S"],
      [() => closeApp("notepad"), "X", "Close window"],
    ];
  if (e.target.closest("#viewer"))
    items = [[() => closeApp("viewer"), "X", "Close window"]];
  if (items) popup(e.clientX, e.clientY, items);
});
