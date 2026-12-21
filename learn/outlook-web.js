// Local school mailbox for the sharing and email workshops. Messages, people,
// folders and attachments belong to this simulated PC. No account or network.
const outlookWeb = (() => {
  const people = [
    ["Year 7 team", "year7@school.example"],
    ["Science teacher", "science@school.example"],
    ["Maths group", "maths@school.example"],
    ["Drama teacher", "drama@school.example"],
    ["Library", "library@school.example"],
  ];
  const folders = [
    ["Inbox", "Mail"], ["Drafts", "PenLine"], ["Sent Items", "send"],
    ["Deleted Items", "Trash2"], ["Archive", "FolderClosed"], ["Junk Email", "ShieldCheck"],
  ];
  const glyph = (key, size = 16) => {
    const shapes = {
      send: '<path d="m3 3 18 9-18 9 3-9-3-9Zm3 9h14"/>',
      reply: '<path d="m9 5-6 6 6 6m-6-6h11q7 0 7 8"/>',
      all: '<path d="m7 6-5 5 5 5m6-10-5 5 5 5m-5-5h7q7 0 7 8"/>',
      menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
      grid: [4,12,20].map(y => [4,12,20].map(x => `<circle cx="${x}" cy="${y}" r="1" fill="currentColor"/>`).join("")).join(""),
    };
    return shapes[key]
      ? `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6">${shapes[key]}</svg>`
      : icon(key, size);
  };
  const button = (id, image, label, title = label, attrs = "") =>
    `<button type="button" id="${id}" title="${title}" aria-label="${title}" ${attrs}>${image ? glyph(image) : ""}${label ? `<span>${label}</span>` : ""}</button>`;
  const badge = (sender, i) => `<span class="owFace owFace${i}">${esc(sender.split(" ").slice(0, 2).map(v => v[0]).join(""))}</span>`;
  const tab = () => `<span class="owEdgeTab">${glyph("Mail")} Mail · Outlook</span>`;
  function compose(w) {
    const lines = ["to", "cc", "bcc"].map((key, i) => {
      const label = ["To", "Cc", "Bcc"][i];
      return `<div class="owLine" id="owRow-${key}" ${i && !w[key] ? "hidden" : ""}>
        ${button("owPick-"+key, "", label, "Select "+label+" recipients", 'data-address="'+key+'"')}
        ${wsField(key, label, "", 'maxlength="64" spellcheck="false"')}
        ${i ? "" : button("owCc", "", "Cc", "Show Cc") + button("owBcc", "", "Bcc", "Show Bcc")}
      </div>`;
    }).join("");
    return `<div class="owCompose" hidden>
      <div class="owSendBar">
        ${button("owSend", "send", "Send", "Send", 'class="owAction" data-do="send"')}
        <span>From &nbsp; student@school.example</span>
        ${button("owClose", "X", "", "Close and keep draft")}
      </div>
      ${lines}
      ${wsField("subject", "Subject", "", 'maxlength="60" placeholder="Add a subject"')}
      ${w.attach ? `<button id="removeAttach" title="Remove attachment" aria-label="Remove attachment ${esc(w.attach)}">${glyph("Paperclip")} ${esc(w.attach)} ${glyph("X",14)}</button>` : ""}
      <textarea id="ws-body" data-field="body" aria-label="Message" autocapitalize="sentences" maxlength="460" placeholder="Type your message here">${esc(w.body || "")}</textarea>
      <div class="owComposeNote">Practice only · Use made-up details · Ctrl + Enter to send</div>
      <div class="owMenu owContacts" role="group" aria-label="School directory" hidden>
        <strong>Suggested contacts</strong>
        ${people.map(([name, address], i) => `<button data-contact="${address}">${badge(name, i)}<span>${name}<small>${address}</small></span></button>`).join("")}
      </div>
      <div class="owMenu owDelete" hidden role="group" aria-label="Discard draft">
        <strong>Discard this draft?</strong>
        <p>This will clear the text and attachment.</p>
        ${button("owConfirm", "", "Discard", "Discard this draft", 'class="owAction"')}
        ${button("owCancel", "", "Cancel")}
      </div>
    </div>`;
  }
  function shell(step, share = "") {
    const reading = `<div class="owReader"><div class="owTopic"></div><div class="owLetter"></div></div>`;
    return `<div class="owBrowser">
      <div class="owURL">${glyph("ArrowLeft",14)} ${glyph("ArrowRight",14)} ${glyph("RefreshCw",14)}
        <span>${glyph("LockKeyhole",13)} https://outlook.school.example/mail/</span>${glyph("Ellipsis",17)}
      </div>
      <div class="owMail" ${share ? "inert" : ""}>
        <div class="owSuite">
          ${button("owApps","grid","","School apps")}
          <strong>Outlook</strong>
          <div class="owSearch">${glyph("Search")}<input type="search" aria-label="Search mail" placeholder="Search" autocomplete="off"></div>
          <span class="owPractice">Simulation</span>
          ${button("owHelp","CircleHelp","","Outlook help")}
          <span class="owAvatar" title="Student · practice account">ST</span>
        </div>
        <div class="owRail">
          ${button("owMailIcon","Mail","","Mail")}
          ${button("owCalendar","CalendarDays","","Calendar")}
          ${button("owPeople","Users","","People")}
          ${button("owTasks","Check","","To Do")}
          ${button("owFiles","Cloud","","OneDrive")}
        </div>
        <div class="owDesk">
          <div class="owTabs">
            ${button("owFolders","menu","","Show or hide folders")}
            ${button("owHome","","Home")}
            ${button("owView","","View")}
            ${button("owMessage","","Message")}
            ${button("insertTab","","Insert","Insert",'data-tab="Insert"')}
            ${button("owHelpTab","","Help")}
          </div>
          <div class="owRibbon">
            ${button("outlookNew","Mail","New mail","New mail",'class="owAction"')}
            <div id="owCommon">
              ${button("owTrash","Trash2","Delete")}
              ${button("owArchive","FolderClosed","Archive")}
              <i></i>
              ${button("owReply","reply","Reply")}
              ${button("owReplyAll","all","Reply all")}
              ${button("owForward","ArrowRight","Forward")}
              <i></i>
              ${button("owRead","Mail","Read / Unread")}
            </div>
            <div id="owLayout" hidden>
              ${button("owDensity","Rows3","Compact messages","Compact messages",'aria-pressed="false"')}
              ${button("owReading","PanelRight","Reading pane","Reading pane",'aria-pressed="true"')}
            </div>
            ${share ? "" : `<div id="owWriting" hidden>
              ${button("mailAttach","Paperclip","Attach file")}
              ${button("mailBuild","PenLine","Build message")}
              ${button("saveDraft","Save","Save draft")}
              ${button("owDiscard","Trash2","Discard")}
            </div>`}
          </div>
          <div class="owPanels">
            <div class="owFolders">
              <strong>${glyph("ChevronDown",14)} Favourites</strong>
              ${folders.map(([name,symbol],i) => `${i === 3 ? '<strong>'+glyph("ChevronDown",14)+' Folders</strong>' : ''}<button data-folder="${i}">${glyph(symbol)}${name}<span></span></button>`).join("")}
            </div>
            <div class="owList">
              <div class="owFilter">${button("owFocused","","Focused")}${button("owOther","","Other")}${button("owSort","ArrowUpDown","","Reverse date order")}</div>
              <div class="owDay">Today</div>
              <div class="owRows"></div>
            </div>
            ${reading}
            ${share ? "" : compose(r.work)}
          </div>
        </div>
        <div class="owMenu owInfo" hidden>
          ${button("owInfoClose","X","","Close panel")}
          <strong></strong><div></div>
        </div>
      </div>
      ${share ? `<div class="owScrim"><div class="owShare" role="group" aria-label="Share from OneDrive">
        <div class="owShareTitle">${img("onedrive")} OneDrive</div>${share}
      </div></div>` : ""}
    </div>`;
  }

  function bind(box, step) {
    const root = box.querySelector(".owBrowser"), w = r.work;
    const one = selector => root.querySelector(selector);
    const many = selector => root.querySelectorAll(selector);
    const on = (id, fn) => { one("#" + id).onclick = fn; };
    const splitter = one(".owPanels");
    const search = one(".owSearch input");
    const who = step.school;
    const sample = [
      [who, step.integrated ? "Send your presentation" : "Share your work",
        `Please send ${step.filename} to our school team. Check the audience before you share your work.`, "9:42 am"],
      ["School library", "Book club at lunch", "Bring your favourite book to the library after period 3.", "9:01 am"],
      ["Year 7 science", "Field notes", "Remember to bring a pencil and a hat to our next field trip.", "8:46 am"],
      ["Sports office", "House sports news", "Team registrations are open for next week’s athletics carnival.", "8:15 am"],
    ].map(([name, subject, body, time], i) => ({name, subject, body, time, i, unread:i===1||i===2, folder:0, other:i===3}));
    const draft = () => !!(w.to || w.cc || w.bcc || w.subject || w.body || w.attach);
    let folder = 0, other = false, reverse = false, selected = sample[0];
    const composing = () => !!one(".owCompose") && !one(".owCompose").hidden;
    function display() {
      const q = search.value.trim().toLowerCase();
      const rows = sample.filter(m => q
        ? [m.name,m.subject,m.body].join(" ").toLowerCase().includes(q)
        : m.folder === folder && (folder !== 0 || m.other === other));
      if (folder === 1 && !q && draft()) rows.push({
        i:-1, name:"Draft", subject:w.subject || "(No subject)",
        body:w.body || w.to || "Continue writing", time:"", draft:true,
      });
      if (reverse) rows.reverse();
      if (!rows.includes(selected)) selected = rows[0];
      for (const b of many("[data-folder]")) {
        const f = Number(b.dataset.folder);
        b.setAttribute("aria-pressed", String(f===folder && !q));
        b.lastElementChild.textContent = (f===1 ? Number(draft()) : sample.filter(m => m.folder===f && m.unread).length) || "";
      }
      for (const k of ["Focused","Other"]) {
        const el = one("#ow"+k);
        el.hidden = !!q || folder !== 0;
        el.setAttribute("aria-pressed", String((k==="Other")===other));
      }
      one(".owDay").textContent = q ? "Search results" : folder ? folders[folder][0] : "Today";
      one(".owRows").innerHTML = rows.map(m => `<button class="owRow" data-item="${m.i}" aria-pressed="${m === selected}" data-unread="${!!m.unread}">
        ${badge(m.name,m.i)}<span><b>${esc(m.name)}</b><span class="owRowSubject">${esc(m.subject)}</span><small>${esc(m.body)}</small></span><time>${m.time}</time>
      </button>`).join("") || '<div class="owEmpty">No messages here</div>';
      for (const b of many("[data-item]")) b.onclick = () => {
        if (b.dataset.item === "-1") return write();
        selected = sample[Number(b.dataset.item)];
        selected.unread = false;
        splitter.classList.add("owReading");
        display();
        one(`[data-item="${selected.i}"]`).focus({preventScroll:true});
      };
      const m = selected;
      one(".owTopic").textContent = m?.subject || "No message selected";
      one(".owLetter").innerHTML = m ? `
        <div class="owFrom">${badge(m.name,m.i)}<div><b>${esc(m.name)}</b><small>To: ${m.draft ? esc(w.to || "…") : "You"}</small></div><time>${m.time}</time></div>
        <p>${m.draft ? "" : "Hi there,"}</p><p>${esc(m.body)}</p><p>${m.draft ? "" : esc(m.name)}</p>
        ${m.draft ? button("owResume","PenLine","Continue writing") : button("owRespond","reply","Reply")+button("owRespondAll","all","Reply all")}
        ${button("owBack","","Back to list")}` : "";
      if (m?.draft) on("owResume", () => write());
      else if (m && step.app === "email") {
        on("owRespond", () => reply(false));
        on("owRespondAll", () => reply(true));
      }
      for (const b of many("#owCommon button")) b.disabled = !m || !!m.draft;
    }
    function tab(name) {
      const editing = name === "Message" || name === "Insert";
      for (const id of ["Home","View","Message","Insert"]) {
        const el = one(id==="Insert" ? "#insertTab" : "#ow"+id);
        el.hidden = (id==="Message" || id==="Insert") !== composing();
        el.setAttribute("aria-pressed", String(id===name));
      }
      one("#owCommon").hidden = name !== "Home";
      one("#owLayout").hidden = name !== "View";
      one("#outlookNew").hidden = composing();
      if (one("#owWriting")) {
        one("#owWriting").hidden = !editing;
        one("#saveDraft").hidden = one("#owDiscard").hidden = name === "Insert";
      }
    }
    display();
    tab("Home");
    if (step.app === "share") return;
    const composer = one(".owCompose");
    const directory = one(".owContacts");
    const discard = one(".owDelete");
    const body = one("#ws-body");
    function setField(k,v) {
      const el = one("#ws-"+k);
      el.value = v;
      el.dispatchEvent(new Event("input", {bubbles:true}));
    }
    function write(focus = true) {
      directory.hidden = discard.hidden = true;
      composer.hidden = false;
      splitter.classList.add("owWriting");
      one(".owInfo").hidden = true;
      w.mailOpen = true;
      tab("Message");
      if (focus) one("#ws-to").focus();
      clearCue();
      save();
    }
    function reply(all, forward=false) {
      if (draft()) return write();
      if (!forward) {
        const recipient = selected.i === 0 ? step.address : ["","library","science","sport"][selected.i] + "@school.example";
        setField("to", recipient);
        if (all) {
          one("#owRow-cc").hidden = false;
          setField("cc", "class@school.example");
        }
      }
      setField("subject", (forward ? "Fw: " : "Re: ") + selected.subject);
      write();
      (forward ? one("#ws-to") : body).focus();
    }
    function openFolder(id, mode=false) {
      if (id === 1 && draft()) return write();
      folder = id;
      other = mode;
      search.value = "";
      w.mailOpen = false;
      composer.hidden = directory.hidden = discard.hidden = true;
      splitter.classList.remove("owWriting","owReading");
      tab("Home");
      display();
      clearCue();
      save();
    }
    for (const b of many("[data-folder]")) b.onclick = () => openFolder(Number(b.dataset.folder));
    on("owMailIcon", () => openFolder(0));
    on("owFocused", () => openFolder(0));
    on("owOther", () => openFolder(0,true));
    on("owSort", () => { reverse = !reverse; display(); });
    on("owRead", () => { selected.unread = !selected.unread; display(); });
    on("owTrash", () => { selected.folder = 3; display(); });
    on("owArchive", () => { selected.folder = 4; display(); });
    on("owReply", () => reply(false));
    on("owReplyAll", () => reply(true));
    on("owForward", () => reply(false,true));
    one(".owLetter").addEventListener("click", e => {
      if (e.target.closest("#owBack")) splitter.classList.remove("owReading");
    });
    search.oninput = () => {
      if (composing()) {
        const term = search.value;
        openFolder(0);
        search.value = term;
      }
      splitter.classList.remove("owReading");
      display();
    };
    on("owFolders", () => splitter.classList.toggle("owCollapsed"));
    on("owHome", () => tab("Home"));
    on("owView", () => tab("View"));
    on("owDensity", e => e.currentTarget.setAttribute("aria-pressed",String(splitter.classList.toggle("owCompact"))));
    on("owReading", e => e.currentTarget.setAttribute("aria-pressed",String(!splitter.classList.toggle("owNoReader"))));
    on("owMessage", () => tab("Message"));
    on("insertTab", () => tab("Insert"));
    on("outlookNew", () => write());
    on("owClose", () => { openFolder(0); one("#outlookNew").focus(); });
    on("saveDraft", () => { save(); success("Draft saved on your practice PC"); });
    on("owDiscard", () => {
      directory.hidden = true;
      discard.hidden = false;
      one("#owCancel").focus();
    });
    on("owCancel", () => { discard.hidden = true; body.focus(); });
    on("owConfirm", () => {
      for (const k of ["to","cc","bcc","subject","body"]) setField(k,"");
      delete w.attach;
      delete w.attachId;
      one("#removeAttach")?.remove();
      openFolder(0);
    });
    const directoryFor = (key, filter="") => {
      directory.dataset.fieldTarget = key;
      let count = 0;
      for (const b of many("[data-contact]")) {
        b.hidden = !b.textContent.toLowerCase().includes(filter.toLowerCase());
        if (!b.hidden) count++;
      }
      directory.hidden = !count;
    };
    for (const b of many("[data-address]")) {
      const k = b.dataset.address;
      on(b.id, () => {
        directoryFor(k);
        one("[data-contact]").focus();
      });
      const field = one("#ws-"+k);
      field.addEventListener("input", () => {
        const v = field.value.trim();
        if (document.activeElement === field && v && !v.includes("@") && !demo)
          directoryFor(k, v);
        else directory.hidden = true;
      });
      field.addEventListener("keydown", e => {
        if (e.key === "ArrowDown" && !directory.hidden) {
          e.preventDefault();
          one("[data-contact]:not([hidden])").focus();
        }
      });
    }
    for (const b of many("[data-contact]")) b.onclick = () => {
      setField(directory.dataset.fieldTarget,b.dataset.contact);
      directory.hidden = true;
      one("#ws-subject").focus();
    };
    for (const label of ["Cc","Bcc"]) on("ow"+label, () => {
      one("#owRow-"+label.toLowerCase()).hidden = false;
      one("#ws-"+label.toLowerCase()).focus();
    });
    composer.addEventListener("focusin", e => {
      if (!e.target.closest(".owLine,.owContacts")) directory.hidden = true;
    });
    const info = one(".owInfo");
    const panels = {
      owHelp: ["Outlook help", "Choose New mail. Use To to find a school contact. Open Insert and Attach file to browse the simulated PC. Send only to the requested recipient."],
      owApps: ["School apps", "Outlook · Mail, Calendar, People, To Do and OneDrive. Only simulated school data appears here."],
      owCalendar: ["Calendar · Today", "9 am   Year 7 assembly\n11 am   Science\n1 pm   Lunch"],
      owPeople: ["People", people.map(([name,email])=>name+" · "+email).join("\n")],
      owTasks: ["To Do", "Check your recipients, subject, purpose and attachment before you send."],
      owFiles: ["OneDrive", r.files.filter(f => f.p === "cloud" && !f.dir).map(f => f.name).join("\n") || "No files in this folder."],
    };
    for (const [id,[title,text]] of Object.entries(panels)) on(id, () => {
      one(".owInfo strong").textContent = title;
      one(".owInfo div").textContent = text;
      info.hidden = false;
      one("#owInfoClose").focus();
    });
    on("owHelpTab", () => one("#owHelp").click());
    on("owInfoClose", () => { info.hidden = true; });
    root.addEventListener("keydown", e => {
      if (e.key !== "Escape") return;
      if ([directory,discard,info].every(el => el.hidden)) return;
      e.preventDefault();
      e.stopPropagation();
      directory.hidden = discard.hidden = info.hidden = true;
    });
    body.addEventListener("input", () => one("#owClose").title = draft() ? "Save and close" : "Close");
    if (w.mailOpen || (w.mailOpen == null && draft())) write(false);
  }
  return { shell, tab, bind };
})();
