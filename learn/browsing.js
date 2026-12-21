// Both Edge windows use the same tab model. Each tab keeps its own history.
const web = (() => {
  const pages = {
    reef: [
      "Reef",
      "Great Barrier Reef",
      "The Great Barrier Reef is off the coast of Queensland.",
      "Tiny coral animals build the reef. Many different species live together in this habitat.",
      "#007b91",
      "Science",
    ],
    ocean: [
      "Oceans",
      "Our oceans",
      "The Pacific is the largest ocean on Earth.",
      "Warm and cold currents move water around the globe.",
      "#2563a8",
      "Science",
    ],
    space: [
      "Space",
      "Exploring space",
      "Earth takes about one year to orbit the Sun.",
      "Our planet also spins on its axis once a day.",
      "#6348a4",
      "Science",
    ],
    moon: [
      "Moon",
      "Our Moon",
      "The Moon reflects light from the Sun.",
      "The Moon travels around Earth in a little under a month.",
      "#40548c",
      "Science",
    ],
    forest: [
      "Forests",
      "Rainforests",
      "The Daintree is in northern Queensland.",
      "Rainforests have several layers of plants and trees.",
      "#197557",
      "Geography",
    ],
    river: [
      "Rivers",
      "River systems",
      "The Murray is Australia’s longest river.",
      "Rivers carry water from high ground towards lakes and oceans.",
      "#097996",
      "Geography",
    ],
    atlas: [
      "Atlas",
      "Using an atlas",
      "An atlas is a collection of maps.",
      "A scale shows how distances on a map relate to real distances.",
      "#896016",
      "Geography",
    ],
    library: [
      "Library",
      "School library",
      "A catalogue helps you find a book.",
      "Check the details on a book’s title page before citing it.",
      "#8f4657",
      "English",
    ],
    plan: [
      "Classwork",
      "Year 7 assignments",
      "Write a title and save your work.",
      "Keep the assignment instructions visible while you work in Word.",
      "#4146a0",
      "English",
    ],
  };
  const forgePage = "password-forge";
  const forgeAddress = "https://school.example/password-forge";
  const model = (id) => (id === "edgeOther" ? pc.side : pc);
  const other = (id) => (id === "edgeOther" ? "browser" : "edgeOther");
  const make = (page) => ({ history: [page], pos: 0, zoom: 100 });
  const page = (t) => t?.history[t.pos];
  const title = (k) =>
    k === forgePage
      ? "Password Forge"
      : k === "study"
      ? current()?.app === "research"
        ? "School search"
        : "School portal"
      : k === "brief"
        ? "Word assignment"
        : pages[k]?.[0] ||
          (typeof k === "number"
            ? name(k) || "PDF"
            : k === "new"
              ? "New tab"
              : "School portal");
  const address = (k) =>
    k === forgePage
      ? forgeAddress
      : typeof k === "number"
      ? pcPath(parent(k)) + "\\" + name(k)
      : k === "new"
        ? ""
        : "https://school.example/" + (k === "school" ? "year-7/science" : k);
  const currentPage = (id) => page(model(id).tabs[model(id).index]);
  const favicon = (k) =>
    icon(
      k === forgePage
        ? "KeyRound"
        : typeof k === "number"
        ? "FileText"
        : k === "library"
          ? "BookOpen"
          : "Globe",
      15,
      pages[k]?.[4] || "#2864a5",
    );
  function update(id) {
    const m = model(id);
    if (!m.tabs.length) {
      closeApp(id);
      return;
    }
    m.index = Math.max(0, Math.min(m.index, m.tabs.length - 1));
    render(id);
    wm.changed();
  }
  function open(id, key, newTab = false) {
    // The optional offline puzzle is available only in the free Practice PC.
    if (key === forgePage && !lab) return;
    const m = model(id),
      t = m.tabs[m.index];
    if (!t || newTab) {
      if (key === "new" && id === "browser") pc.layout.added = true;
      m.index = m.tabs.length;
      m.tabs.push(make(key));
      delete m.split;
    } else if (page(t) !== key) t.history.splice(++t.pos, Infinity, key);
    update(id);
    showApp(id);
    if (
      !demo &&
      !pc.layout.building &&
      current()?.multi === "new" &&
      key !== "new" &&
      key !== current().scene.c
    ) {
      multiMessage(
        "Choose " +
          current().scene.third +
          " on the new tab. Click Back to see the page choices again.",
        "#browser [title=Back]",
      );
    }
  }
  function travel(id, n) {
    const t = model(id).tabs[model(id).index];
    if (!t) return;
    if (t.history[t.pos + n] !== undefined) {
      t.pos += n;
      update(id);
    }
  }
  function remember(t, i) {
    passwordForge.forget(t);
    pc.closedTabs.unshift({ tab: t, index: i });
    pc.closedTabs.length = Math.min(12, pc.closedTabs.length);
  }
  function closeWindow(id) {
    const m = model(id);
    if (id === "browser" && m.tabs.length && current()?.multi)
      pc.layout.closedWindow = structuredClone({
        tabs: m.tabs,
        index: m.index,
      });
    m.tabs.forEach(remember);
    m.tabs = [];
    m.index = 0;
    delete m.split;
  }
  function reopen(id) {
    const entry = pc.closedTabs.shift();
    if (!entry) return warn("No closed tabs in this practice window yet.");
    const m = model(id);
    m.index = Math.min(m.tabs.length, entry.index);
    m.tabs.splice(m.index, 0, entry.tab);
    delete m.split;
    pc.layout.reopened = page(entry.tab);
    if (!demo && current()?.multi) clearMultiMessage();
    update(id);
    showApp(id);
  }
  function select(id, i, close = false) {
    const m = model(id);
    if (!m.tabs[i]) return;
    if (close) {
      remember(m.tabs.splice(i, 1)[0], i);
      if (i < m.index) m.index--;
      delete m.split;
    } else {
      if (m.index !== i) delete m.split;
      m.index = i;
      if (
        current()?.multi === "pin" &&
        page(m.tabs[i]) === current().scene.a &&
        m.tabs.some((t) => t.pin && page(t) === current().scene.other)
      )
        pc.layout.visited = true;
    }
    update(id);
    wm.changed(close ? "closed" : "selected");
  }
  function move(id, i, to, j) {
    const from = model(id),
      dest = model(to),
      t = from.tabs[i];
    if (!t) return;
    if (id !== to && from.tabs.length === 1 && !dest.tabs.length) return;
    from.tabs.splice(i, 1);
    delete from.split;
    delete dest.split;
    const pins = dest.tabs.filter((x) => x.pin).length;
    const pos = Math.min(
      dest.tabs.length,
      t.pin ? Math.min(j, pins) : Math.max(j, pins),
    );
    dest.tabs.splice(pos, 0, t);
    dest.index = pos;
    if (id !== to) {
      if (i < from.index) from.index--;
      update(id);
    }
    update(to);
    showApp(to);
    wm.changed(id === to ? "reorder" : "detach");
  }
  function detach(id, i, point) {
    const dest = other(id),
      w = $("#" + dest),
      fresh = !model(dest).tabs.length;
    move(id, i, dest, model(dest).tabs.length);
    if (fresh && model(dest).tabs.length) {
      const d = desk.getBoundingClientRect();
      const x = point ? point.clientX - d.x - 120 : d.width * 0.27,
        y = point ? point.clientY - d.y - 14 : 100;
      Object.assign(w.style, {
        left: Math.max(0, Math.min(x, d.width - w.offsetWidth)) + "px",
        top: Math.max(0, Math.min(y, d.height - 50 - w.offsetHeight)) + "px",
      });
    }
  }
  function group(id, i, label) {
    const m = model(id),
      t = m.tabs[i];
    t.folded = false;
    if (!label) delete t.colour;
    else if (m.tabs.some((x) => x.group === label)) t.colour = colour(m, label);
    t.group = label.trim().slice(0, 22);
    t.pin = false;
    const target = m.tabs.findLastIndex(
      (tab) => tab.group === t.group && tab !== t,
    );
    if (t.group && target !== -1)
      move(id, i, id, target + (i > target ? 1 : 0));
    else update(id);
    wm.changed("grouped");
  }
  const palette = [
    "#1764a9",
    "#137857",
    "#7844b5",
    "#ae3c45",
    "#945000",
    "#475569",
  ];
  const colour = (m, name) => {
    const custom = m.tabs.find((t) => t.group === name)?.colour;
    return palette.includes(custom)
      ? custom
      : palette[
          [...new Set(m.tabs.map((t) => t.group).filter(Boolean))].indexOf(
            name,
          ) % palette.length
        ];
  };
  function groupMenu(id, i) {
    const m = model(id),
      label = m.tabs[i]?.group;
    return [
      [() => groupDialog(id, i, true), "PenLine", "Rename or change colour"],
      [
        () => {
          open(id, "new", true);
          group(id, m.index, label);
        },
        "Plus",
        "New tab in group",
      ],
      [
        () => {
          for (const t of m.tabs)
            if (t.group === label) {
              t.group = "";
              t.folded = false;
              delete t.colour;
            }
          update(id);
          wm.changed("grouped");
        },
        "FolderClosed",
        "Ungroup",
      ],
      [
        () => {
          const indices = m.tabs
            .map((t, n) => (t.group === label ? n : -1))
            .filter((n) => n >= 0);
          for (const n of indices.reverse()) select(id, n, true);
        },
        "X",
        "Close group",
      ],
    ];
  }
  function groupDialog(id, i, editing = false) {
    const m = model(id),
      old = editing ? m.tabs[i].group : "";
    let chosen = editing
      ? colour(m, old)
      : palette[
          new Set(m.tabs.map((t) => t.group).filter(Boolean)).size %
            palette.length
        ];
    systemDialog(
      editing ? "Edit tab group" : "New tab group",
      `<div class="sysMessage"><label>Group name <input id="groupName" maxlength="22" autocomplete="off" placeholder="Subject" value="${esc(old)}"></label><div class="tabColours">${palette.map((color, n) => `<button data-tint="${color}" aria-label="${["Blue", "Green", "Purple", "Red", "Orange", "Grey"][n]}" style="background:${color}" aria-pressed="${chosen === color}"></button>`).join("")}</div></div><div class="sysFoot"><button class="sysPrimary" id="createGroup">${editing ? "Save" : "Create group"}</button><button onclick="dismissPC()">Cancel</button></div>`,
      { kind: "sysPrompt", art: img("edge"), focus: "#groupName" },
    );
    for (const item of document.querySelectorAll("[data-tint]"))
      item.onclick = () => {
        chosen = item.dataset.tint;
        for (const b of document.querySelectorAll("[data-tint]"))
          b.setAttribute("aria-pressed", b === item);
      };
    $("#createGroup").onclick = () => {
      const v = $("#groupName").value.trim();
      if (!v) return $("#groupName").focus();
      dismissPC();
      if (editing) {
        for (const t of m.tabs)
          if (t.group === old) {
            t.group = v;
            t.colour = chosen;
            t.folded = false;
          }
        update(id);
        wm.changed("grouped");
      } else {
        m.tabs[i].colour = chosen;
        group(id, i, v);
      }
    };
    $("#groupName").onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        $("#createGroup").click();
      }
    };
  }
  function split(id, i) {
    const m = model(id);
    if (i === undefined && m.split != null) {
      delete m.split;
      return update(id);
    }
    if (i != null && i !== m.index) {
      m.split = i;
      m.webRatio = 0.5;
      update(id);
      wm.changed("split");
      return;
    }
    if (m.tabs.length < 2) {
      open(id, "new", true);
      m.split = m.index;
      m.index = 0;
      return update(id);
    }
    anchor(
      $("#" + id + " .webSplit"),
      m.tabs.flatMap((t, n) =>
        n === m.index
          ? []
          : [[() => split(id, n), "Columns2", esc(title(page(t)))]],
      ),
    );
  }
  function tabMenu(id, i) {
    const m = model(id),
      t = m.tabs[i];
    const groups = [...new Set(m.tabs.map((x) => x.group).filter(Boolean))];
    return [
      [() => open(id, "new", true), "Plus", "New tab", "Ctrl+T"],
      [
        () => reopen(id),
        "RotateCcw",
        "Reopen closed tab",
        "Ctrl+Shift+T",
        !pc.closedTabs.length,
      ],
      [() => open(id, page(t), true), "Copy", "Duplicate tab"],
      [
        () => {
          t.pin = !t.pin;
          t.group = "";
          move(id, i, id, 0);
        },
        "Pin",
        t.pin ? "Unpin tab" : "Pin tab",
      ],
      [() => groupDialog(id, i), "FolderPlus", "Add tab to new group"],
      ...groups
        .filter((g) => g !== t.group)
        .map((g) => [
          () => group(id, i, g),
          "FolderClosed",
          "Add to " + esc(g),
        ]),
      ...(t.group ? [[() => group(id, i, ""), "X", "Remove from group"]] : []),
      [
        () => detach(id, i),
        "PanelTop",
        model(other(id)).tabs.length
          ? "Move to other window"
          : "Move to new window",
        "",
        m.tabs.length < 2 && !model(other(id)).tabs.length,
      ],
      [() => split(id, i), "Columns2", "Open in split screen"],
      [() => select(id, i, true), "X", "Close tab", "Ctrl+W"],
    ];
  }
  function menu(e) {
    const id = e.target.closest(".pcWindow").id;
    const chip = e.target.closest(".webGroup");
    if (chip) return groupMenu(id, +chip.dataset.group);
    const tab = e.target.closest(".edgeTab");
    if (tab) return tabMenu(id, +tab.dataset.tab);
    if (e.target.closest(".sysTop")) return tabMenu(id, model(id).index);
    const fact = e.target.closest(".webFact,.webArticle");
    if (fact && fact.closest(".webArticle").querySelector(".webFact")) {
      const text =
        selection() ||
        fact.closest(".webArticle").querySelector(".webFact").textContent;
      return [
        [() => copy(text), "Copy", "Copy", "Ctrl+C"],
        [() => split(id), "Columns2", "Split screen"],
      ];
    }
    if (id === "edgeOther")
      return [
        [() => open(id, "new", true), "Plus", "New tab"],
        [() => travel(id, -1), "ArrowLeft", "Back"],
        [() => travel(id, 1), "ArrowRight", "Forward"],
      ];
  }
  function copy(text) {
    pc.text = text.trim();
    pc.ribbonCopy = true;
    wm.remember(pc.text);
    pc.layout.copied = pc.text;
    pc.layout.webStyle = current()?.multi === "plain";
    if (current()?.multi && !demo) clearMultiMessage();
    if (!demo) success("Copied to the practice clipboard");
    wm.changed();
    const s = current();
    if (
      ["transfer", "workspace", "plain"].includes(s?.multi) &&
      pc.text &&
      !s.scene.fact.includes(pc.text)
    ) {
      multiMessage(
        "That came from another part of the page. Look for the key fact on " +
          s.scene.target +
          ".",
        "#browser .webQuote",
      );
    }
  }
  function selection() {
    const sel = window.getSelection();
    return sel.anchorNode?.parentElement?.closest(".webArticle")
      ? sel.toString().trim()
      : "";
  }
  function copySelection() {
    const text = selection();
    if (!text) return false;
    copy(text);
    return true;
  }
  function paste() {
    const ed = $("#observation");
    if (!ed) return;
    if (!pc.text) return warn("Copy some practice text first.");
    ed.focus();
    if (current()?.multi && pc.word?.id === 80) return insertResearch(true);
    wordCommand("paste");
    wm.changed();
  }
  function commands(id) {
    const m = model(id);
    return [
      ["New tab", ["Ctrl", "T"], () => open(id, "new", true)],
      [
        "Next tab",
        ["Ctrl", "Tab"],
        () => select(id, (m.index + 1) % m.tabs.length),
      ],
      [
        "Previous tab",
        ["Ctrl", "Shift", "Tab"],
        () => select(id, (m.index + m.tabs.length - 1) % m.tabs.length),
      ],
      ["Close tab", ["Ctrl", "W"], () => select(id, m.index, true)],
      ["Reopen closed tab", ["Ctrl", "Shift", "T"], () => reopen(id)],
      ["Split screen", ["Ctrl", "Shift", "2"], () => split(id)],
    ];
  }
  function article(key) {
    const [short, heading, fact, detail, colour, topic] = pages[key];
    return `<div class="webArticle" style="--subject:${colour}">
   <div class="webBanner">${icon("GraduationCap", 22)} <b>School library</b> <span>${topic}</span></div>
   <article><small>YEAR 7 &nbsp; / &nbsp; ${short.toUpperCase()}</small>
    <h2>${heading}</h2><p>${detail}</p>
    <div class="webQuote"><b>Key fact</b><div class="webFact ${current()?.multi === "plain" ? "richSource" : ""}">${fact}</div><button class="webCopy" title="Copy fact">${icon("Copy", 15)} Copy fact</button></div>
    </article></div>`;
  }
  function body(key, t, i, id) {
    if (key === forgePage && lab) return passwordForge.render();
    if (key === "study" && isSchoolWeb(current()))
      return `<div class="schoolWeb" data-course="${current().app}">${current().screen()}</div>`;

    if (key === "brief" && current()?.brief) {
      const { title, filename } = current().brief;
      return `<div class="webArticle" style="--subject:#335991"><div class="webBanner">${icon("BookOpen", 19)} Year 7 · Word assignment</div><article><small>CLASS INSTRUCTIONS</small><h2>Edit a document</h2>
     <p>Use the Word window beside this page.</p><ol>
     <li>Replace the existing text with <b>${esc(title)}</b>. Press Enter and add “${esc(current().brief.sentence)}”</li><li>Make only the title bold.</li><li>Save the changes to <b>${esc(filename)}</b>.</li></ol>
     </article></div>`;
    }
    if (pages[key]) return article(key);
    if (key === "new")
      return `<div class="edgeBlank"><div class="webLinks"><h2>New tab</h2>${["school", ...(lab ? [forgePage] : []), ...Object.keys(pages)].map((k) => `<button data-link="${k}">${favicon(k)}${title(k)}</button>`).join("")}</div></div>`;
    if (typeof key === "number")
      return `<div class="pdfTools"><button data-link="school">${icon("Globe")} School portal</button><span class="space"></span><button data-zoom="-10">${icon("Minus")}</button>${t.zoom}% <button data-zoom="10">${icon("Plus")}</button> &nbsp; 1 / 1 <span class="space"></span></div><div class="pdfPage"><div class="wordPaper" style="zoom:${t.zoom}%">${pdfBody(file(key))}</div></div>`;
    return schoolPage(i);
  }
  function dragTab(e, id, i, tab) {
    if (e.button !== 0 || e.target.closest(".webClose")) return;
    // A click stays a click. Start capture only after the drag threshold.
    const strip = tab.closest(".edgeStrip"),
      bounds = strip.getBoundingClientRect();
    let moving = false;
    const handle = tab.querySelector(".webSelect");
    const slide = (t) => {
      if (
        !moving &&
        Math.hypot(t.clientX - e.clientX, t.clientY - e.clientY) < 6
      )
        return;
      moving = true;
      tab.classList.add("webDragging");
      tab.style.transform = `translate(${t.clientX - e.clientX}px,0)`;
      if (Math.abs(t.clientY - e.clientY) > 35) {
        if (!$("#webGhost"))
          $("#wmLayer").insertAdjacentHTML(
            "beforeend",
            `<span id="webGhost">${favicon(page(model(id).tabs[i]))} ${esc(title(page(model(id).tabs[i])))}</span>`,
          );
        const rect = desk.getBoundingClientRect();
        Object.assign($("#webGhost").style, {
          left: t.clientX - rect.left - 48 + "px",
          top: t.clientY - rect.top - 14 + "px",
        });
      } else $("#webGhost")?.remove();
    };
    const end = (t) => {
      document.removeEventListener("pointermove", slide, true);
      document.removeEventListener("pointerup", end, true);
      document.removeEventListener("pointercancel", end, true);
      $("#webGhost")?.remove();
      tab.classList.remove("webDragging");
      tab.style.transform = "";
      if (!moving || !handle.isConnected || t.type === "pointercancel") return;
      const dest = $("#" + other(id));
      const row = dest.querySelector(".webTop")?.getBoundingClientRect();
      if (
        row &&
        !dest.hidden &&
        t.clientY >= row.top &&
        t.clientY <= row.bottom &&
        t.clientX >= row.left &&
        t.clientX <= row.right &&
        (t.clientX < bounds.left ||
          t.clientX > bounds.right ||
          Math.abs(t.clientY - e.clientY) > 30)
      )
        return move(id, i, other(id), model(other(id)).tabs.length);
      if (t.clientY < bounds.top - 28 || t.clientY > bounds.bottom + 28)
        return detach(id, i, t);
      const peers = [...strip.querySelectorAll(".edgeTab")].filter(
        (x) => x !== tab,
      );
      const j = peers.filter(
        (el) => t.clientX > el.getBoundingClientRect().x + el.offsetWidth / 2,
      ).length;
      move(id, i, id, j);
    };
    document.addEventListener("pointermove", slide, true);
    document.addEventListener("pointerup", end, true);
    document.addEventListener("pointercancel", end, true);
  }

  function render(id, i = phase()) {
    const m = model(id),
      t = m.tabs[m.index],
      w = $("#" + id);
    if (!t) return;
    const key = page(t),
      side = m.tabs[m.split];
    const pane = (tab, n) =>
      `<section class="webPane" data-pane="${n}">${body(page(tab), tab, i, id)}</section>`;
    const tabs = m.tabs
      .map((tab, n) => {
        const k = page(tab),
          g = tab.group;
        const label =
          g && m.tabs[n - 1]?.group !== g
            ? `<button class="webGroup" style="--topic:${colour(m, g)}" data-group="${n}" title="${esc(g)}">${esc(g)}</button>`
            : "";
        const active = n === m.index || n === m.split;
        return (
          label +
          `<div style="--topic:${g ? colour(m, g) : "transparent"}" class="edgeTab ${active ? "edgeSelected" : ""} ${tab.pin ? "webPinned" : ""} ${g ? "webGrouped" : ""}" data-tab="${n}" data-page="${typeof k === "number" ? "pdf" : esc(k)}" ${tab.folded && !active ? "hidden" : ""}>
     <button class="webSelect" title="${esc(title(k))}" aria-pressed="${active}">${favicon(k)}<span>${esc(title(k))}</span></button>
     ${tab.pin ? "" : `<button title="Close tab" class="webClose">${icon("X", 13)}</button>`}</div>`
        );
      })
      .join("");
    w.innerHTML = `<div class="sysTop webTop">${img("edge")}<div class="edgeStrip">${tabs}</div><button title="New Edge tab" class="webPlus">${icon("Plus")}</button><span class="space webHandle"></span>${pcControls(id)}</div>
   <div class="edgeNav"><button title="Back" ${!t.pos ? "disabled" : ""}>${icon("ArrowLeft")}</button><button title="Forward" ${t.pos === t.history.length - 1 ? "disabled" : ""}>${icon("ArrowRight")}</button><button title="Refresh">${icon("RotateCw")}</button>
   <label>${icon(typeof key === "number" ? "FileText" : key === "new" ? "Search" : "LockKeyhole", 14)}<input aria-label="Simulated address bar" value="${esc(address(key))}" placeholder="school.example"></label>
   <button class="webSplit" title="Split screen" aria-pressed="${!!side}">${icon("Columns2")}</button>
   ${id === "browser" ? `<button id="edgeDownloads" onclick="downloadPanel()" title="Downloads">${icon("Download")}</button>` : ""}
   <button title="Tab actions" class="webActions">${icon("Ellipsis")}</button></div>
   ${side ? `<div class="webPair">${pane(t, m.index)}<div class="webSeparator" tabindex="0" role="separator" aria-label="Resize split screen"></div>${pane(side, m.split)}</div>` : body(key, t, i, id)}`;
    bindWindow(w, w.firstChild);
    const one = (s) => w.querySelector(s);
    one(".webPlus").onclick = () => open(id, "new", true);
    one(".webSplit").onclick = () => split(id);
    one(".webActions").onclick = (e) =>
      anchor(e.currentTarget, tabMenu(id, m.index));
    one("[title=Back]").onclick = () => travel(id, -1);
    one("[title=Forward]").onclick = () => travel(id, 1);
    if (one(".schoolWeb")) bindWorkshop(one(".schoolWeb"), current());
    for (const root of w.querySelectorAll(".forgePage")) {
      const n = root.closest(".webPane")?.dataset.pane ?? m.index;
      passwordForge.bind(root, m.tabs[n]);
    }
    one("[title=Refresh]").onclick = () => {
      if (
        key === "study" &&
        current()?.answer === "retry" &&
        one('[data-do="retry"]')
      )
        one('[data-do="retry"]').click();
      else render(id);
    };
    for (const b of w.querySelectorAll("[data-group]"))
      b.onclick = () => {
        const g = m.tabs[+b.dataset.group].group,
          fold = !m.tabs[+b.dataset.group].folded;
        m.tabs.forEach((x) => {
          if (x.group === g) x.folded = fold;
        });
        render(id);
      };
    for (const tab of w.querySelectorAll(".edgeTab")) {
      const n = +tab.dataset.tab;
      tab.onpointerdown = (e) => dragTab(e, id, n, tab);
      tab.querySelector(".webSelect").onclick = () => select(id, n);
      tab.onauxclick = (e) => {
        if (e.button === 1) select(id, n, true);
      };
      const close = tab.querySelector(".webClose");
      if (close) close.onclick = () => select(id, n, true);
    }
    for (const b of w.querySelectorAll("[data-link]"))
      b.onclick = () => {
        const n = b.closest(".webPane")?.dataset.pane;
        if (n != null && +n !== m.index) {
          m.split = m.index;
          m.index = +n;
        }
        open(id, b.dataset.link);
      };
    for (const b of w.querySelectorAll("[data-zoom]"))
      b.onclick = () => {
        const tab = m.tabs[b.closest(".webPane")?.dataset.pane ?? m.index];
        tab.zoom = Math.min(
          200,
          Math.max(50, tab.zoom + Number(b.dataset.zoom)),
        );
        render(id);
      };
    for (const b of w.querySelectorAll(".webCopy"))
      b.onclick = () => copy(b.previousElementSibling.textContent);
    if (side) {
      const pair = one(".webPair"),
        bar = one(".webSeparator");
      const adjust = (v) => {
        m.webRatio = Math.max(0.25, Math.min(0.75, v));
        pair.style.gridTemplateColumns = `${m.webRatio}fr 7px ${1 - m.webRatio}fr`;
      };
      adjust(m.webRatio || 0.5);
      bar.onpointerdown = (e) =>
        wm.track(
          e,
          bar,
          (t) =>
            adjust(
              (t.clientX - pair.getBoundingClientRect().left) /
                pair.clientWidth,
            ),
          wm.changed,
        );
      bar.onkeydown = (e) => {
        if (e.key.startsWith("Arrow"))
          adjust(m.webRatio + (e.key === "ArrowLeft" ? -0.05 : 0.05));
      };
    }
    const input = one(".edgeNav input");
    input.onfocus = () => input.select();
    input.onkeydown = (e) => {
      if (e.key !== "Enter") return;
      const url = input.value.trim().toLowerCase();
      const k = Object.keys(pages).find(
        (k) =>
          url === k || address(k) === url || title(k).toLowerCase() === url,
      );
      if (
        isSchoolWeb(current()) &&
        current().app === "research" &&
        current().answer === "search" &&
        !url.includes(".") &&
        url
      ) {
        openSchoolTab();
        $("#ws-query").value = url;
        $("#ws-query").oninput();
        $('[data-do="search"]').click();
      } else if (
        isSchoolWeb(current()) &&
        /school\.example\/(study|search|portal)/i.test(url)
      )
        openSchoolTab();
      else if (lab && /^(https?:\/\/)?school\.example\/password-forge\/?$/i.test(url))
        open(id, forgePage);
      else if (k) open(id, k);
      else if (/^(https?:\/\/)?school\.example(\/.*)?$/i.test(url))
        open(id, "school");
      else {
        input.value = address(key);
        warn("Use school.example or open a New tab to choose a practice page.");
      }
    };
    one(".edgeSelected")?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }
  return {
    pages,
    model,
    page,
    title,
    make,
    currentPage,
    open,
    travel,
    select,
    reopen,
    closeWindow,
    render,
    menu,
    commands,
    copySelection,
    paste,
  };
})();
