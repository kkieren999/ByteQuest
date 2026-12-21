// Window previews and guided setup share a separate simulated desktop. Settings
// can never move lesson files, grade the active step or change the host OS.
function pcSample(gear, item) {
  const explorer = item && (item.slot === "Accent" || item.slot === "Theme");
  return `<div class="psDesk" tabindex="0" aria-label="Simulated Windows desktop">
 <div class="psIcons">${img("bin")}Recycle Bin${img("edge")}Microsoft Edge</div>
 ${explorer ? `<div class="rpExplorer"><div>${img("explorer")}File Explorer</div><div>${icon("House")}Home</div><div>${icon("Download")}Downloads</div><div>${icon("FileText")}Documents</div></div>` : ""}
 <div class="psTask"><span class="psStart"></span>${img("explorer")}${img("edge")}${img("winWord")}<span class="psTray">${icon("Wifi", 15)} ${icon("Volume2", 15)} ${icon("BatteryFull", 16)} 10:30 am</span></div></div>`;
}
function windowsSetup(root, target, done, leave) {
  const { get, items, owns } = rewardBook;
  const routes = {
    Wallpaper: ["Personalisation", "Background"],
    Theme: ["Personalisation", "Colours"],
    Accent: ["Personalisation", "Colours"],
    Cursor: ["Accessibility", "Mouse pointer and touch"],
  };
  const start = target ? "Desktop" : "Personalisation";
  const trail = routes[target?.slot] || [];
  let location = start,
    menuAt = null,
    choice = null,
    options = false;
  const button = (go, label, ic = "", cls = "") =>
    `<button type="button" data-go="${go}" class="${cls}">${ic ? icon(ic, 19) : ""}${label}</button>`;
  root.innerHTML = '<div class="psShell"></div>';
  const shell = root.firstElementChild;
  function direction() {
    if (!target)
      return "Choose a desktop setting. You can use your own rewards or restore the Windows defaults.";
    if (choice)
      return "Check the preview, then select Apply to save the change.";
    if (menuAt) return "Choose Personalise in the shortcut menu.";
    if (location === "Desktop")
      return "Right-click an empty area of the desktop. You can also use Shift + F10 or the menu button.";
    if (location !== trail[0] && location !== trail[1])
      return "Choose " + trail[0] + " on the left.";
    if (location === trail[0]) return "Open " + trail[1] + ".";
    const hint = {
      Cursor: "Select Custom under Mouse pointer style",
      Wallpaper: "Choose a picture under Recent images",
      Accent: "Open Accent colour",
      Theme: "Open Choose your mode",
    };
    return options || target.slot === "Wallpaper"
      ? "Select " + (target.slot === "Theme" ? "Dark" : target.name) + "."
      : hint[target.slot] +
          ", then choose " +
          (target.slot === "Theme" ? "Dark" : target.name) +
          ".";
  }
  function visit(page) {
    location = page;
    menuAt = null;
    choice = null;
    options = false;
    draw();
  }
  function wrong(text) {
    const live = shell.querySelector(".psMessage");
    live.textContent = text + " " + direction();
    live.classList.add("psWarn");
    chime("wrong");
    animateIn(live, "shake");
  }
  function desktopMenu(x, y) {
    const desk = shell.querySelector(".psDesk");
    const box = desk.getBoundingClientRect();
    menuAt = {
      x: Math.max(5, Math.min(x ?? box.width * 0.4, box.width - 258)),
      y: Math.max(4, Math.min(y ?? box.height * 0.25, box.height - 227)),
    };
    draw();
  }
  function popup() {
    return `<div class="psContext" style="left:${menuAt.x}px;top:${menuAt.y}px">${button("View", "View", "LayoutGrid")}${button("Sort", "Sort by", "List")}${button("Refresh", "Refresh", "RefreshCw")}<hr>${button("Display", "Display settings", "Monitor")}${button("Personalisation", "Personalise", "Paintbrush")}</div>`;
  }
  function preview(gear) {
    return `<div class="psMonitor"><div class="psPreview">${location === "Background" ? "" : location === "Mouse pointer and touch" ? `<span style="color:${rewardBook.get(gear.Cursor)?.colour || "white"}">${icon("MousePointer2", 39)}</span>` : `<span class="psMini">${icon("FolderOpen", 24)} Documents</span>`}</div></div>`;
  }
  function choices(slot) {
    const def = {
      slot,
      id: "default",
      name: {
        Wallpaper: "Windows 11",
        Cursor: "White",
        Accent: "Windows blue",
        Theme: "Light",
      }[slot],
      colour: slot === "Cursor" ? "#ffffff" : "#0078d4",
    };
    const available = items.filter((x) => x.slot === slot && owns(x));
    return `<div class="psChoices">${[def, ...available]
      .map((item) => {
        const { id, colour, name } = item;
        const swatch =
          slot === "Wallpaper"
            ? `<span class="rpWall" data-wall="${id}"></span>`
            : slot === "Theme"
              ? icon(id === "night" ? "Monitor" : "Laptop", 18)
              : `<span class="psChip" style="background:${colour}"></span>`;
        return button(
          "choose:" + slot + ":" + id,
          swatch + (id === "night" ? "Dark" : name),
          "",
          choice?.id === id ? "psPicked" : "",
        );
      })
      .join("")}</div>`;
  }
  function settings() {
    const pages = {
      Personalisation: [
        ["Background", "Image", "Picture, solid colour, slideshow"],
        [
          "Colours",
          "Palette",
          "Accent colour, transparency effects, colour mode",
        ],
      ],
      Accessibility: [
        [
          "Mouse pointer and touch",
          "MousePointer2",
          "Colour, size and touch indicator",
        ],
      ],
    };
    const group =
      location === "Mouse pointer and touch"
        ? "Accessibility"
        : pages[location]
          ? location
          : "Personalisation";
    const gear = {
      ...state.gear,
      ...(choice ? { [choice.slot]: choice.id } : {}),
    };
    const section = (slot, title, ic, description) =>
      `<div class="psSetting">${button("expand:" + slot, `<span>${title}<small>${description}</small></span>${icon(options === slot ? "ChevronUp" : "ChevronDown")}`, ic)}${options === slot ? choices(slot) : ""}</div>`;
    const content = pages[location]
      ? pages[location]
          .map(
            ([name, ic, desc]) =>
              `<div class="psSetting">${button(name, `<span>${name}<small>${desc}</small></span>${icon("ChevronRight")}`, ic)}</div>`,
          )
          .join("")
      : location === "Background"
        ? `<div class="psSetting psPictures"><div>${icon("Image")} Personalise your background <b>Picture</b></div><strong>Recent images</strong>${choices("Wallpaper")}</div>`
        : location === "Colours"
          ? section("Theme", "Choose your mode", "Monitor", "Light or dark") +
            section("Accent", "Accent colour", "Palette", "Manual")
          : section(
              "Cursor",
              "Custom",
              "MousePointer2",
              "Mouse pointer style · choose a colour",
            );
    return `<div class="psWindow">
 <div class="psBar">${button("prev", icon("ArrowLeft", 16) + '<span class="psAlt">Back</span>', "", "psBack")} Settings ${button("Desktop", icon("X", 16) + '<span class="psAlt">Close Settings</span>', "", "psX")}</div>
 <div class="psColumns"><div class="psSide"><div>${avatar(state.avatar)} Student</div>
 ${button("Personalisation", "Personalisation", "Paintbrush", group === "Personalisation" ? "psSelected" : "")}
 ${button("Accessibility", "Accessibility", "UserRound", group === "Accessibility" ? "psSelected" : "")}</div>
 <div class="psPanel"><h2>${location === group ? group : button(group, group) + icon("ChevronRight", 18) + location}</h2>
 ${preview(gear)}${content}
 <div class="psCommit">${button("cancel", "Cancel")}${button("apply", "Apply", "", "psSave")}</div></div></div>
 </div>`;
  }
  function draw() {
    shell.innerHTML = `<div class="psCoach">
 ${rewardArt.buddy()}<div><b>${target ? "Set up " + target.name : "Personalise your PC"}</b>
 <div role="status" class="psMessage">${direction()}</div></div>
 ${location === "Desktop" ? button("menu", "Desktop menu", "Ellipsis") : ""}${button("leave", target ? "Back to shop" : "Exit", "ArrowLeft")}</div>
 ${pcSample(state.gear)}`;
    const desktop = shell.querySelector(".psDesk");
    desktop.insertAdjacentHTML(
      "beforeend",
      location !== "Desktop" ? settings() : menuAt ? popup() : "",
    );
    rewardArt.stylePC(desktop);
    const thumbnail = shell.querySelector(".psPreview");
    if (thumbnail)
      rewardArt.stylePC(
        thumbnail,
        choice ? { ...state.gear, [choice.slot]: choice.id } : state.gear,
      );
    const focus =
      shell.querySelector(".psPicked,.psContext button") ||
      shell.querySelector(".psChoices button") ||
      shell.querySelector(".psPanel .psSetting button") ||
      desktop;
    focus.focus({ preventScroll: true });
    if (focus !== desktop) focus.scrollIntoView({ block: "nearest" });
  }
  function escape() {
    if (menuAt) {
      visit("Desktop");
      return true;
    }
    if (location !== start) {
      visit(
        location === "Background" || location === "Colours"
          ? "Personalisation"
          : location === "Mouse pointer and touch"
            ? "Accessibility"
            : start,
      );
      return true;
    }
    return false;
  }
  shell.oncontextmenu = (e) => {
    e.preventDefault();
    if (location !== "Desktop") return;
    const rect = shell.querySelector(".psDesk").getBoundingClientRect();
    if (e.target.closest(".psTask,.psIcons,.psCoach"))
      return wrong("Try an empty part of the desktop.");
    desktopMenu(e.clientX - rect.left, e.clientY - rect.top);
  };
  shell.onkeydown = (e) => {
    if (
      location === "Desktop" &&
      (e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey))
    ) {
      e.preventDefault();
      desktopMenu();
    }
    if (menuAt && ["ArrowDown", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      const links = [...shell.querySelectorAll(".psContext button")];
      links[
        (links.indexOf(document.activeElement) +
          (e.key === "ArrowDown" ? 1 : -1) +
          links.length) %
          links.length
      ].focus();
    }
  };
  shell.onclick = (e) => {
    const act = e.target.closest("[data-go]")?.dataset.go;
    if (!act) {
      if (menuAt) return visit("Desktop");
      if (location === "Desktop") wrong("That was a left click.");
      return;
    }
    const [a, slot, id] = act.split(":");
    if (a === "leave") return leave();
    if (a === "menu") return desktopMenu();
    if (a === "prev" || a === "cancel") {
      if (!escape()) leave();
      return;
    }
    if (a === "Desktop" || a === "Refresh") return visit("Desktop");
    if (menuAt && a !== "Personalisation")
      return wrong("That option won’t change your rewards.");
    if (a === "expand") {
      if (target && slot !== target.slot)
        return wrong("Try the other setting.");
      options = options === slot ? false : slot;
      choice = null;
      return draw();
    }
    if (a === "choose") {
      if (target && id !== target.id) return wrong("That’s a different item.");
      choice = id === "default" ? { id, slot } : get(id);
      return draw();
    }
    if (a === "apply") {
      if (!choice) return wrong("Choose an item first.");
      if (choice.id === "default") {
        if (state.gear) delete state.gear[choice.slot];
        return done(null, 0);
      }
      if (!owns(choice) || (target && choice !== target)) return;
      done(choice, rewardBook.apply(choice, true));
      return;
    }
    if (target && a !== "Personalisation" && !trail.includes(a))
      return wrong("That setting controls something else.");
    visit(a);
  };
  draw();
  return { escape };
}
