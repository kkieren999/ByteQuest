// Geometry is relative to the practice desktop, with space reserved for its taskbar.
const wm = (() => {
  const layer = $("#wmLayer");
  const fresh = () => ({
    ratio: 0.5,
    desk: 0,
    desks: [{}],
    clips: [],
    viaKeys: [],
  });
  const layouts = [
    ["left", "right"],
    ["wide", "narrow"],
    ["left", "tr", "br"],
    ["tl", "tr", "bl", "br"],
  ];
  const names = {
    left: "Left half",
    right: "Right half",
    wide: "Left two thirds",
    narrow: "Right third",
    tl: "Top left",
    tr: "Top right",
    bl: "Bottom left",
    br: "Bottom right",
  };
  const size = () => ({ x: desk.clientWidth, y: desk.clientHeight - 50 });
  const shown = () => appWindows().filter((el) => !el.hidden);
  const open = () =>
    appWindows().filter((el) =>
      el === win ? win.dataset.closed !== "yes" : !!el.firstChild,
    );
  const appTitle = (id) =>
    ({
      win: "File Explorer",
      browser: "Microsoft Edge",
      edgeOther: "Edge · Window 2",
      office: "Word",
      notepad: "Notepad",
      studio: "School apps",
      viewer: "Preview",
    })[id];
  const art = (id) =>
    ({
      win: img("explorer"),
      browser: img("edge"),
      edgeOther: img("edge"),
      office: img("winWord"),
    })[id] || icon(id === "notepad" ? "NotebookPen" : "PanelTop", 24);
  let hover, leave;
  function dismiss() {
    clearTimeout(hover);
    clearTimeout(leave);
    $("#wmPopup")?.remove();
    $("#wmPreview")?.remove();
  }
  function reset() {
    dismiss();
    layer.replaceChildren();
    delete desk.dataset.dual;
    delete desk.dataset.workspace;
  }
  function changed(action) {
    if (!current()?.multi || pc.layout.building || demo) return;
    const step = current();
    if (typeof action === "string") clearMultiMessage();
    updateMission(step);
    save();
    if (step.ok()) report();
    else if (typeof action === "string") multiFeedback(step, action);
    refreshCoach();
  }
  function coords(slot, ratio = pc.layout.ratio) {
    const [x, y, width, height] = {
      left: [0, 0, ratio, 1],
      right: [ratio, 0, 1 - ratio, 1],
      wide: [0, 0, 2 / 3, 1],
      narrow: [2 / 3, 0, 1 / 3, 1],
      tl: [0, 0, 0.5, 0.5],
      tr: [0.5, 0, 0.5, 0.5],
      bl: [0, 0.5, 0.5, 0.5],
      br: [0.5, 0.5, 0.5, 0.5],
      max: [0, 0, 1, 1],
    }[slot];
    return {
      left: x * 100 + "%",
      width: width * 100 + "%",
      top: `calc(${y * 100}% - ${y * 50}px)`,
      height: `calc(${height * 100}% - ${height * 50}px)`,
    };
  }
  function setControl(el) {
    const control = el.querySelector(
      ".control[title='Restore down'],.control[title='Maximise']",
    );
    if (!control) return;
    const max = el.classList.contains("max");
    control.title = max ? "Restore down" : "Maximise";
    control.innerHTML = icon(max ? "Copy" : "Square", 14);
  }
  function unplace(el) {
    for (const prop of ["left", "top", "width", "height"])
      el.style.removeProperty(prop);
    delete el.dataset.snap;
    el.classList.remove("max");
    setControl(el);
  }
  function place(id, slot) {
    const el = $("#" + id);
    unplace(el);
    if (slot === "max") el.classList.add("max");
    else {
      el.dataset.snap = slot;
      Object.assign(el.style, coords(slot));
    }
    setControl(el);
    el.hidden = false;
    raiseApp(id);
  }
  function preview(slot) {
    $("#wmPreview")?.remove();
    if (!slot) return;
    const pane = document.createElement("div");
    pane.id = "wmPreview";
    Object.assign(pane.style, coords(slot));
    layer.prepend(pane);
  }
  function panel(type, body) {
    dismiss();
    const node = document.createElement("div");
    node.id = "wmPopup";
    node.className = "wmBox " + type;
    node.innerHTML = body;
    layer.append(node);
    if (node.querySelector(".miniWindow"))
      queueMicrotask(() => thumbnails(node));
    animateIn(node, "fade");
    return node;
  }
  function layoutsFor(id) {
    if (!id || $("#" + id).hidden) return;
    const p = panel(
      "wmLayouts",
      layouts
        .map(
          (slots, i) =>
            `<div>${slots
              .map(
                (s) =>
                  `<button title="${names[s]}" data-slot="${s}" data-layout="${i}" style="${Object.entries(
                    coords(s, 0.5),
                  )
                    .map(([k, v]) => k + ":" + v.replace(/ - [\d.]+px/, ""))
                    .join(";")}"></button>`,
              )
              .join("")}</div>`,
        )
        .join(""),
    );
    const m =
      $("#" + id + " .control[title='Maximise']") ||
      $("#" + id + " .control[title='Restore down']");
    const rect = (m || $("#" + id)).getBoundingClientRect(),
      d = desk.getBoundingClientRect();
    p.style.right =
      Math.max(
        6,
        Math.min(d.right - rect.right - 48, d.width - p.offsetWidth - 5),
      ) + "px";
    p.style.top =
      Math.min(d.height - p.offsetHeight - 55, rect.bottom - d.top + 2) + "px";
    p.onpointerenter = () => clearTimeout(leave);
    p.onpointerleave = () => (leave = setTimeout(dismiss, 470));
    for (const btn of p.querySelectorAll("button")) {
      btn.onpointerenter = () => preview(btn.dataset.slot);
      btn.onclick = () => snap(id, btn.dataset.slot, +btn.dataset.layout);
    }
  }

  // A scaled, inert copy keeps the same contents as the running app. The
  // shadow root isolates duplicate IDs and prevents focus or menu handlers.
  let previewCSS;
  function thumbnails(p) {
    if (
      !p.isConnected ||
      !window.CSSStyleSheet ||
      !CSSStyleSheet.prototype.replaceSync ||
      !("adoptedStyleSheets" in ShadowRoot.prototype)
    )
      return;
    if (!previewCSS) {
      previewCSS = new CSSStyleSheet();
      for (const sheet of document.styleSheets) {
        try {
          for (const rule of sheet.cssRules) {
            if (
              rule.type === CSSRule.STYLE_RULE ||
              rule.type === CSSRule.MEDIA_RULE ||
              rule.constructor.name === "CSSContainerRule"
            )
              previewCSS.insertRule(rule.cssText, previewCSS.cssRules.length);
          }
        } catch {} // Fall back to the labelled tile for inaccessible styles.
      }
    }
    for (const host of p.querySelectorAll(".miniWindow")) {
      const id = host.closest("[data-window]").dataset.window;
      if (!["win", "browser", "edgeOther", "office", "notepad"].includes(id))
        continue;
      const el = $("#" + id);
      if (!el?.firstChild || !host.clientWidth || !host.clientHeight) continue;
      const copy = el.cloneNode(true);
      copy.hidden = false;
      copy.classList.remove("max", "glow");
      for (const node of copy.querySelectorAll(".wmGrip,.webDragging,.glow"))
        node.classList.remove("glow", "webDragging");
      for (const n of [copy, ...copy.querySelectorAll("*")]) {
        for (const attr of n.getAttributeNames())
          if (attr.startsWith("on") || attr === "autofocus")
            n.removeAttribute(attr);
      }
      const w = el.clientWidth || 680,
        h = el.clientHeight || 445;
      const scale = Math.min(host.clientWidth / w, host.clientHeight / h);
      const frame = document.createElement("div");
      frame.id = "desktop";
      frame.inert = true;
      Object.assign(frame.style, {
        width: w + "px",
        height: h + "px",
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: `translate(-50%,-50%) scale(${scale})`,
      });
      Object.assign(copy.style, {
        left: "0px",
        top: "0px",
        width: "100%",
        height: "100%",
        maxHeight: "100%",
        minHeight: "0",
        minWidth: "0",
        pointerEvents: "none",
      });
      frame.append(copy);
      const shadow = host.attachShadow({ mode: "closed" });
      shadow.adoptedStyleSheets = [previewCSS];
      shadow.append(frame);
    }
  }

  function cards(list) {
    return list
      .map((el) => {
        const id = el.id,
          edge = id === "browser" || id === "edgeOther";
        const title = edge
          ? web.title(web.currentPage(id))
          : id === "office"
            ? file(pc.word?.id)?.name
            : id === "notepad"
              ? file(pc.note?.id)?.name
              : name(r.loc);
        const sample = edge
          ? el.querySelector("article h2")?.textContent
          : id === "office"
            ? pc.word?.text
            : id === "notepad"
              ? el.querySelector("textarea")?.value
              : el.querySelector(".files")?.innerText;
        return `<button data-window="${id}" title="${esc(appTitle(id))}"><span class="miniHeading">${art(id)}<span>${esc(title || appTitle(id))}</span></span><span aria-hidden="true" class="miniWindow mini-${id}"><span>${esc((sample || "").slice(0, 45))}</span></span><small>${appTitle(id)}</small></button>`;
      })
      .join("");
  }
  function snap(id, slot, index, used = []) {
    dismiss();
    if (!id) return;
    if (pc.layout.dual)
      return snapInsideDisplay(
        id,
        ["right", "tr", "br", "narrow"].includes(slot) ? "right" : "left",
      );
    if (!used.length) pc.layout.ratio = 0.5;
    place(id, slot);
    chime("tap");
    animateIn($("#" + id), "fade");
    const order = layouts[index] || layouts.find((set) => set.includes(slot));
    const occupied = shown().filter((el) => order?.includes(el.dataset.snap));
    const free = order?.find(
      (s) => !occupied.some((el) => el.dataset.snap === s),
    );
    const rest = open().filter(
      (el) =>
        owner(el.id) === pc.layout.desk &&
        !occupied.includes(el) &&
        !used.includes(el.id),
    );
    if (free && rest.length && !pc.layout.dual) {
      const p = panel(
        "wmAssist",
        `<b>Snap Assist</b><span>Choose a window</span>${cards(rest)}`,
      );
      Object.assign(p.style, coords(free));
      for (const b of p.querySelectorAll("button"))
        b.onclick = () => snap(b.dataset.window, free, index, [...used, id]);
    }
    // The asymmetric Windows preset is still a resizable pair.
    if (!free && order?.includes("wide")) {
      pc.layout.ratio = 2 / 3;
      for (const el of occupied)
        el.dataset.snap = el.dataset.snap === "wide" ? "left" : "right";
      $("#wmDivider")?.remove();
      sync();
    }
    changed("snap");
  }
  function sync() {
    if (!pc?.layout) return;
    const visible = shown();
    const a = visible.find((el) => el.dataset.snap === "left"),
      b = visible.find((el) => el.dataset.snap === "right");
    const bar = $("#wmDivider");
    if (!a || !b || pc.layout.dual || ![a, b].includes($("#" + pc.active))) {
      bar?.remove();
    } else if (!bar || bar.dataset.pair !== a.id + b.id) {
      bar?.remove();
      const split = document.createElement("div");
      split.id = "wmDivider";
      split.dataset.pair = a.id + b.id;
      split.role = "separator";
      split.tabIndex = 0;
      split.title = "Resize both windows";
      split.setAttribute("aria-orientation", "vertical");
      const adjust = (v) => {
        pc.layout.ratio = Math.min(0.69, Math.max(0.31, v));
        for (const el of [a, b])
          Object.assign(el.style, coords(el.dataset.snap));
        split.style.left = 100 * pc.layout.ratio + "%";
        split.setAttribute("aria-valuenow", Math.round(100 * pc.layout.ratio));
      };
      adjust(pc.layout.ratio);
      split.onpointerdown = (e) =>
        track(
          e,
          split,
          (t) =>
            adjust((t.clientX - desk.getBoundingClientRect().left) / size().x),
          () => changed("divider"),
        );
      split.onkeydown = (e) => {
        if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
        e.preventDefault();
        adjust(pc.layout.ratio + (e.key === "ArrowLeft" ? -0.05 : 0.05));
        changed("divider");
      };
      layer.append(split);
    }
    if (pc.layout.dual) {
      desk.dataset.dual = "yes";
      if (!$("#wmScreens"))
        layer.insertAdjacentHTML(
          "afterbegin",
          '<div id="wmScreens"><b>1</b><b>2</b></div>',
        );
    }
    if (current()?.multi) desk.dataset.workspace = "yes";
  }
  // One drag path for real pointers and Show Me's synthetic practice pointer.
  function track(e, handle, move, finish) {
    e.preventDefault();
    if (e.isTrusted) handle.setPointerCapture(e.pointerId);
    function end(event) {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", end);
      handle.removeEventListener("pointercancel", end);
      finish(event);
    }
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  }
  function bind(el, handle) {
    handle.ondblclick = (e) => {
      if (!e.target.closest("button,input,.edgeTab,.tabs")) resizeWindow(el);
    };
    handle.onpointerdown = (e) => {
      if (
        e.button !== 0 ||
        e.target.closest("button,input,select,.edgeTab,.tabs")
      )
        return;
      const d = desk.getBoundingClientRect(),
        area = size();
      let dx = e.clientX - d.left - el.offsetLeft,
        dy = e.clientY - d.top - el.offsetTop;
      let dragged = false,
        slot;
      track(
        e,
        handle,
        (t) => {
          if (
            !dragged &&
            Math.hypot(t.clientX - e.clientX, t.clientY - e.clientY) < 4
          )
            return;
          if (!dragged && (el.dataset.snap || el.classList.contains("max"))) {
            const fraction = dx / el.offsetWidth;
            unplace(el);
            dx = el.offsetWidth * fraction;
            dy = 16;
          }
          dragged = true;
          const x = t.clientX - d.left,
            y = t.clientY - d.top;
          el.style.left =
            Math.max(0, Math.min(area.x - el.offsetWidth, x - dx)) + "px";
          el.style.top =
            Math.max(0, Math.min(area.y - el.offsetHeight, y - dy)) + "px";
          const side = x < 19 ? "left" : x > area.x - 19 ? "right" : null;
          slot = pc.layout.dual
            ? x < area.x / 2
              ? "left"
              : "right"
            : side && (y < 32 || y > area.y - 32)
              ? (y < 32 ? "t" : "b") + side[0]
              : side || (y < 12 ? "max" : null);
          preview(slot);
        },
        () => {
          if (!dragged) return;
          dismiss();
          if (slot && pc.layout.dual)
            moveDisplay(el.id, slot === "left" ? 1 : 2);
          else if (slot) snap(el.id, slot, slot.length === 2 ? 3 : undefined);
          else {
            sync();
            changed();
          }
        },
      );
    };
    for (const edge of ["n", "e", "s", "w", "se", "sw", "nw", "ne"]) {
      const grip = document.createElement("span");
      grip.className = "wmGrip";
      grip.dataset.edge = edge;
      grip.onpointerdown = (e) => {
        if (e.button !== 0) return;
        const x = el.offsetLeft,
          y = el.offsetTop,
          w = el.offsetWidth,
          h = el.offsetHeight,
          a = size();
        const minW = Math.min(304, a.x),
          minH = Math.min(206, a.y);
        track(
          e,
          grip,
          (t) => {
            const dx = t.clientX - e.clientX,
              dy = t.clientY - e.clientY;
            let l = x,
              top = y,
              right = x + w,
              bottom = y + h;
            if (edge.includes("w"))
              l = Math.max(0, Math.min(x + w - minW, x + dx));
            if (edge.includes("e"))
              right = Math.min(a.x, Math.max(x + minW, x + w + dx));
            if (edge.includes("n"))
              top = Math.max(0, Math.min(y + h - minH, y + dy));
            if (edge.includes("s"))
              bottom = Math.min(a.y, Math.max(y + minH, y + h + dy));
            Object.assign(el.style, {
              left: l + "px",
              top: top + "px",
              width: right - l + "px",
              height: bottom - top + "px",
            });
          },
          () => {
            if (
              Math.abs(el.offsetWidth - w) + Math.abs(el.offsetHeight - h) >
              0
            )
              pc.layout.resized = el.id;
            changed("resize");
          },
        );
      };
      el.append(grip);
    }
  }
  async function demonstrateDrag(selector, end, label, { aim, wait }) {
    const target = await aim(selector, label, ["Drag"], true);
    const b = target.getBoundingClientRect(),
      d = desk.getBoundingClientRect();
    const x = b.left + b.width / 2,
      y = b.top + b.height / 2,
      [tx, ty] = end(target, d);
    const send = (type, x, y) =>
      target.dispatchEvent(
        new PointerEvent(type, {
          clientX: x,
          clientY: y,
          bubbles: true,
          button: 0,
          cancelable: true,
          pointerId: 98,
        }),
      );
    pointer.classList.add("pressing");
    try {
      send("pointerdown", x, y);
      const count = motion() ? 24 : 2;
      for (let i = 1; i <= count; i++) {
        const px = x + ((tx - x) * i) / count,
          py = y + ((ty - y) * i) / count;
        pointer.style.left = px + "px";
        pointer.style.top = py + "px";
        send("pointermove", px, py);
        await wait(24);
      }
    } finally {
      send("pointerup", tx, ty);
      target.classList.remove("beacon");
      pointer.classList.remove("pressing");
    }
    await wait(480);
  }

  function owner(id) {
    const l = pc.layout;
    const i = l.desks.findIndex((d) => Object.hasOwn(d, id));
    return i < 0 ? l.desk : i;
  }
  function follow(id) {
    const l = pc?.layout;
    if (!l || l.building || l.desks.length < 2 || owner(id) === l.desk)
      return false;
    switchDesk(owner(id));
    showApp(id);
    return true;
  }
  function captureDesk() {
    const l = pc.layout;
    for (const el of open())
      if (owner(el.id) === l.desk) l.desks[l.desk][el.id] = !el.hidden;
  }
  function displayDesk(n) {
    const l = pc.layout;
    l.desk = n;
    dismiss();
    for (const el of open()) el.hidden = !l.desks[n][el.id];
    raiseApp(shown().at(-1)?.id || null);
    if (l.desks.length > 1) {
      $("#deskName")?.remove();
      const label = document.createElement("span");
      label.id = "deskName";
      label.textContent = deskName(n);
      layer.append(label);
      setTimeout(() => label.remove(), 1800);
    }
    changed("desktop");
  }
  function switchDesk(n) {
    const l = pc.layout;
    if (n < 0 || n > 5 || n > l.desks.length) return;
    captureDesk();
    if (n === l.desks.length) {
      l.desks.push({});
      l.created = true;
    }
    displayDesk(n);
  }
  function deskName(n) {
    return pc.layout.desks[n].name || "Desktop " + (n + 1);
  }
  function changeDesk(n, op) {
    const l = pc.layout;
    if (op === "rename") {
      const btn = $(`.wmDesks [data-desktop="${n}"]`);
      const input = document.createElement("input");
      input.value = deskName(n);
      input.maxLength = 24;
      input.setAttribute("aria-label", "Desktop name");
      btn.replaceWith(input);
      input.focus();
      input.select();
      input.onkeydown = (e) => {
        e.stopPropagation();
        if (e.key === "Escape") {
          e.preventDefault();
          taskView();
        }
        if (e.key === "Enter") {
          e.preventDefault();
          input.blur();
        }
      };
      input.onblur = () => {
        if (!input.isConnected) return;
        l.desks[n].name = input.value.trim().slice(0, 24);
        changed();
        taskView();
      };
      return;
    }
    if (l.desks.length <= 1) return;
    captureDesk();
    const gone = l.desks.splice(n, 1)[0];
    delete gone.name;
    Object.assign(l.desks[Math.max(0, n - 1)], gone);
    displayDesk(Math.max(0, l.desk - (l.desk >= n ? 1 : 0)));
    taskView();
  }
  function taskView() {
    const l = pc.layout;
    captureDesk();
    const available = open().filter((el) => owner(el.id) === l.desk);
    const p = panel(
      "wmOverview",
      `<h3>Task view · ${esc(deskName(l.desk))}</h3>
    <div class="taskThumbs">${cards(available) || "No open windows on this desktop."}</div>
    <div class="wmDesks">${l.desks
      .map(
        (_, i) => `<div class="deskItem">
      <button data-desktop="${i}" aria-pressed="${i === l.desk}"><span class="miniDesk">${open()
        .filter((el) => owner(el.id) === i)
        .map((el) => art(el.id))
        .join("")}</span>${esc(deskName(i))}</button>
      <div><button data-rename="${i}" title="Rename desktop">${icon("PenLine", 14)}</button>${l.desks.length > 1 ? `<button data-remove="${i}" title="Close desktop">${icon("X", 14)}</button>` : ""}</div></div>`,
      )
      .join("")}
     ${l.desks.length < 6 ? `<button id="wmNewDesk">${icon("Plus", 25)} New desktop</button>` : ""}</div>
     <small>Drag a window onto another desktop to move it.</small>`,
    );
    for (const b of p.querySelectorAll("[data-desktop]")) {
      const n = +b.dataset.desktop;
      b.onclick = () => switchDesk(n);
      b.ondragover = (e) => {
        e.preventDefault();
        b.classList.add("dropHere");
      };
      b.ondragleave = () => b.classList.remove("dropHere");
      b.ondrop = (e) => {
        e.preventDefault();
        const id = e.dataTransfer.getData("application/x-ctrl-window");
        if (n === l.desk || !available.some((el) => el.id === id)) return;
        delete l.desks[l.desk][id];
        l.desks[n][id] = true;
        displayDesk(l.desk);
        taskView();
      };
    }
    for (const b of p.querySelectorAll("[data-rename]"))
      b.onclick = () => changeDesk(+b.dataset.rename, "rename");
    for (const b of p.querySelectorAll("[data-remove]"))
      b.onclick = () => changeDesk(+b.dataset.remove, "close");
    for (const b of p.querySelectorAll("[data-window]")) {
      b.draggable = true;
      b.ondragstart = (e) =>
        e.dataTransfer.setData("application/x-ctrl-window", b.dataset.window);
      b.onclick = () => {
        dismiss();
        showApp(b.dataset.window);
      };
    }
    if ($("#wmNewDesk"))
      $("#wmNewDesk").onclick = () => switchDesk(l.desks.length);
    refreshCoach();
  }
  function otherApp() {
    const list = pc.stack
      .slice()
      .reverse()
      .filter(
        (id) => open().includes($("#" + id)) && owner(id) === pc.layout.desk,
      );
    const id = list.find((id) => id !== pc.active);
    if (!id) return;
    const activate = (k) => {
      if (
        current()?.multi === "keyboard" &&
        k === "browser" &&
        !pc.layout.viaKeys.includes("Switch app")
      )
        pc.layout.viaKeys.push("Switch app");
      showApp(k);
    };
    if (demo) {
      activate(id);
      return;
    }
    const p = panel("wmSwitcher", cards(list.map((k) => $("#" + k))));
    const choose = (k) => {
      if (!p.isConnected) return;
      dismiss();
      activate(k);
    };
    for (const button of p.querySelectorAll("[data-window]")) {
      button.setAttribute("aria-pressed", button.dataset.window === id);
      button.onclick = () => choose(button.dataset.window);
    }
    setTimeout(() => choose(id), motion() ? 900 : 500);
  }
  function moveDisplay(id, n) {
    const l = pc.layout;
    if (!l.dual) return;
    l.monitors[id] = n;
    place(id, n === 1 ? "left" : "right");
    changed("moved");
  }
  function snapInsideDisplay(id, slot) {
    const l = pc.layout,
      n = l.monitors[id] || 1;
    place(id, slot);
    const el = $("#" + id);
    el.style.width = "25%";
    el.style.left = (n - 1) * 50 + (slot === "left" ? 0 : 25) + "%";
    changed("snap");
  }

  function remember(text) {
    if (!text || !pc?.layout || current()?.app === "password") return;
    pc.layout.clips = [
      text,
      ...pc.layout.clips.filter((s) => s !== text),
    ].slice(0, 8);
  }
  function clipboard() {
    if (current()?.multi && pc.active === "office") keepResearchRange();
    const p = panel(
      "wmClipboard",
      `<b>Clipboard history</b>${pc.layout.clips.map((text, i) => `<button data-clip="${i}">${esc(text.slice(0, 160))}</button>`).join("") || "<p>Copy some practice text first.</p>"}`,
    );
    p.querySelectorAll("button").forEach(
      (b) =>
        (b.onclick = () => {
          pc.text = pc.layout.clips[+b.dataset.clip];
          pc.ribbonCopy = true;
          dismiss();
          if (pc.active === "office" && $("#observation")) {
            if (current()?.multi && pc.word?.id === 80)
              insertResearch(true, true);
            else web.paste();
          } else if (pc.active === "notepad") {
            const area = $("#notepad textarea");
            area?.focus();
            document.execCommand("insertText", false, pc.text);
          } else if (current()?.multi)
            multiMessage(
              "Open Word, click on the page and try Clipboard history again.",
            );
        }),
    );
  }
  function commands() {
    const id = pc.active,
      l = pc.layout;
    const list = [
      ["Switch app", ["Alt", "Tab"], otherApp],
      ["Task view", ["Win", "Tab"], taskView],
      ["New desktop", ["Win", "Ctrl", "D"], () => switchDesk(l.desks.length)],
      ["Previous desktop", ["Win", "Ctrl", "←"], () => switchDesk(l.desk - 1)],
      ["Next desktop", ["Win", "Ctrl", "→"], () => switchDesk(l.desk + 1)],
      ["Clipboard history", ["Win", "V"], clipboard],
    ];
    if (id)
      list.push(
        ["Snap left", ["Win", "←"], () => snap(id, "left")],
        ["Snap right", ["Win", "→"], () => snap(id, "right")],
        ["Snap layouts", ["Win", "Z"], () => layoutsFor(id)],
        [
          "Maximise",
          ["Win", "↑"],
          () => {
            if (!$("#" + id).classList.contains("max"))
              resizeWindow($("#" + id));
          },
        ],
        [
          "Restore or minimise",
          ["Win", "↓"],
          () => {
            const el = $("#" + id);
            if (el.classList.contains("max")) resizeWindow(el);
            else if (el.dataset.snap) {
              unplace(el);
              sync();
              changed();
            } else minimiseApp(id);
          },
        ],
      );
    if (l.dual && id)
      for (const [dir, k] of [
        ["right", "→"],
        ["left", "←"],
      ])
        list.push([
          "Move to " + dir + " display",
          ["Win", "Shift", k],
          () => moveDisplay(id, dir === "left" ? 1 : 2),
        ]);
    if (["browser", "edgeOther"].includes(id)) list.push(...web.commands(id));
    if (id === "office" && pc.word)
      list.push(["Paste as plain text", ["Ctrl", "Shift", "V"], web.paste]);
    return list;
  }
  function invoke(cmd) {
    const [name, keys, run] = cmd;
    if (current()?.multi === "keyboard" && name !== current().keyGoal) {
      multiMessage(
        "For this round, find the shortcut for " +
          current().keyGoal.toLowerCase() +
          ".",
      );
      return;
    }
    if (current()?.multi === "keyboard") {
      if (name === "Switch app" && pc.active !== "office") {
        multiMessage(
          "Click Word on the taskbar first, then use On-screen keys to switch to Edge.",
        );
        return;
      }
      if (name !== "Switch app" && pc.active !== "browser")
        return multiMessage("Bring Edge forward before switching tabs.");
      if (name === "Switch app") return run();
    }
    run();
    if (
      current()?.multi === "keyboard" &&
      web.currentPage("browser") === current().scene.a &&
      !pc.layout.viaKeys.includes(name)
    )
      pc.layout.viaKeys.push(name);
    changed();
  }
  function options(tasks) {
    const extra = commands()
      .filter(([name]) => !tasks.some((t) => t[0] === name))
      .map((c) => [c[0], c[1], () => invoke(c)]);
    if (current()?.multi) return [...extra, ...tasks];
    return [...tasks, ...extra];
  }
  function shortcut(e) {
    if (
      !usingSimulator() ||
      !$("#pcLayer").hidden ||
      e.target.closest(".pwField")
    )
      return false;
    if (e.key === "Escape" && $("#wmPopup")) {
      dismiss();
      e.preventDefault();
      return true;
    }
    const k = e.key.toLowerCase();
    if (pc.active === "browser" || pc.active === "edgeOther") {
      if ((e.ctrlKey || e.metaKey) && k === "c" && web.copySelection()) {
        e.preventDefault();
        return true;
      }
      if (e.ctrlKey && /^[1-9]$/.test(k)) {
        e.preventDefault();
        web.select(
          pc.active,
          k === "9" ? web.model(pc.active).tabs.length - 1 : +k - 1,
        );
        return true;
      }
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey) return false;
    const key =
      { arrowleft: "←", arrowright: "→", arrowup: "↑", arrowdown: "↓" }[k] || k;
    const cmd = commands().find(
      ([, keys]) =>
        keys.at(-1).toLowerCase() === key &&
        keys.includes("Win") === e.metaKey &&
        keys.includes("Shift") === e.shiftKey &&
        keys.includes("Ctrl") === e.ctrlKey &&
        keys.includes("Alt") === e.altKey,
    );
    if (!cmd) return false;
    e.preventDefault();
    if (!e.repeat) invoke(cmd);
    return true;
  }
  const maxButton = ".control[title='Maximise'],.control[title='Restore down']";
  desk.addEventListener("pointerover", (e) => {
    const b = e.target.closest(maxButton);
    if (!b || demo || !pc || e.pointerType === "touch") return;
    clearTimeout(hover);
    clearTimeout(leave);
    hover = setTimeout(() => {
      if (b.isConnected && b.matches(":hover") && !demo)
        layoutsFor(b.closest(".pcWindow,#win").id);
    }, 440);
  });
  desk.addEventListener("pointerout", (e) => {
    if (!e.target.closest(maxButton)) return;
    clearTimeout(hover);
    if ($(".wmLayouts")) leave = setTimeout(dismiss, 490);
  });
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.target.closest("#wmPopup")) dismiss();
    },
    true,
  );
  return {
    fresh,
    reset,
    dismiss,
    changed,
    sync,
    bind,
    unplace,
    place,
    snap,
    layoutsFor,
    track,
    demonstrateDrag,
    taskView,
    follow,
    owner,
    remember,
    clipboard,
    options,
    shortcut,
    commands,
    invoke,
    appTitle,
  };
})();
