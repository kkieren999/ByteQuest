// A laptop task has one serialisable state, independent of the preview and UI.
// Keep clipboard entries and documents entirely inside the simulated workspace.
window.WorkflowModel = (() => {
  const titles = [
    "Focus for study", "Improve readability", "Find a file", "Switch apps",
    "Navigate tabs", "Recover a tab", "Compare sources", "Paste cleanly",
    "Save and reopen", "Pin a tab", "Group by subject", "Recover a group",
    "Use clipboard history", "Resize split view", "Switch by keyboard",
  ];
  const criteria = [
    "Choose the note and sources", "Prepare the workspace", "Locate the evidence",
    "Switch to the note", "Resolve the changed time", "Handle an interruption",
    "Reference both facts", "Save in OneDrive", "Confirm the saved note",
  ];
  const examples = [
    ["Reef visit", "9:00 am", "9:30 am", "Bring a hat."],
    ["Forest walk", "10:30 am", "10:15 am", "Wear boots."],
    ["Creek study", "8:45 am", "9:15 am", "Bring gloves."],
    ["Rock pool trip", "9:45 am", "10:00 am", "Pack a towel."],
    ["Garden tour", "8:30 am", "8:50 am", "Bring a pencil."],
    ["Dune study", "10:15 am", "10:40 am", "Bring water."],
  ];
  const normal = v => String(v ?? "").trim().toLowerCase().replace(/\s+/g," ");
  const words = v => normal(v).replace(/[^a-z0-9]+/g," ").trim();
  const has = (text, part) => (" "+words(text)+" ").includes(" "+words(part)+" ");
  const active = r => r.tabs.find(t => t.id === r.tab && !t.closed);
  const byId = (list, id) => list.find(item => item.id === id);
  const rotate = (list, offset) => list.slice(offset).concat(list.slice(0, offset));
  function create(id, index, seed = 0, prior = null) {
    if (!Number.isSafeInteger(seed) || seed < 0 || !Number.isInteger(index) ||
        !(id === 9 && index >= 2 && index <= 14 || id === 22 && index === 0))
      throw new RangeError("Unknown workflow");
    const mastery = id === 22;
    const variant = (seed % 3) + (mastery ? 3 : 0);
    const [topic, oldTime, time, fact] = examples[variant];
    const target = {
      topic, oldTime, time, fact, file:"pdf"+variant, tab:"update"+variant, earlier:"draft"+variant,
      tabTitle:topic+" · Update", oldTitle:topic+" · Draft", fileName:topic+".pdf",
      subject:"Science", otherSubject:"History", name:topic+" notes.docx", folder:"s2t2", width:65,
    };
    const files = [
      { id:"draft", name:topic+" draft.docx", type:"DOCX", text:"Draft only. Wait for the final notice." },
      { id:target.file, name:target.fileName, type:"PDF", text:"Excursion list · "+fact+" Original start time was "+oldTime+"." },
      { id:"map", name:topic+" map.png", type:"PNG", text:"Map of the meeting point." },
      { id:"guide", name:"Museum visit.pdf", type:"PDF", text:"History excursion. Bring a notebook." },
    ];
    const source = (id, title, subject, text) => ({
      id, title, subject, text, closed:false, pinned:false, group:"",
    });
    const tabs = [
      source("museum", "Museum visit · Update", target.otherSubject, "Meet in the hall at 11:20 am."),
      source(target.earlier, target.oldTitle, target.subject, "Monday · Provisional start time "+oldTime+"."),
      source("tour", "Museum visit · Draft", target.otherSubject, "Meet in the hall at 10:50 am."),
      source(target.tab, target.tabTitle, target.subject, "Tuesday · Revised start time "+time+". This replaces Monday’s notice."),
    ];
    const run = {
      id, index, seed, target, files:rotate(files, seed % 4), tabs:rotate(tabs, seed % 4),
      times:rotate([time, oldTime, "11:20 am"], (seed+1) % 3),
      app:mastery || index <= 3 ? "files" : [8,12].includes(index) ? "note" : "edge",
      query:"", file:"", type:"", tab:"museum", split:index === 13, width:50,
      plan:"", planFile:"", planTab:"", time:"", note:"", name:"", folder:"",
      saved:null, reopened:false, styled:false, pasted:false, clip:"", history:[],
      sawFile:false, sawTab:false, interrupted:false, recovered:false, switched:false,
      keyboard:false, historyUsed:false,
    };
    if (mastery) return run;
    // Each teaching task can start independently, including on a changed retry.
    const carry = prior?.id === id && prior.seed === seed && prior.index === index-1;
    if (index >= 3) {
      run.file = target.file;
      run.query = carry && prior.query || topic.split(" ")[0];
      run.type = "PDF";
      run.sawFile = true;
    }
    if (index >= 3 && index <= 5) byId(tabs, target.tab).closed = true;
    if (index === 5) run.tab = target.earlier;
    if ([6,7,9,13,14].includes(index)) run.tab = target.tab;
    if (index >= 7) run.time = carry && prior.time || time;
    if (index === 8) run.note = carry && prior.note || "Start time: "+time;
    if (index === 11) for (const tab of tabs) {
      tab.group = tab.subject;
      tab.closed = tab.subject === target.subject;
    }
    if (index === 12) {
      run.history = rotate(["Bring a notebook.", fact, "Meet at the office."], seed % 3);
      run.clip = "Meet at the office.";
    }
    return run;
  }

  function interrupt(r) {
    if (r.id !== 22 || !r.sawFile || !r.sawTab || r.interrupted) return "";
    r.interrupted = true;
    byId(r.tabs, r.target.tab).closed = true;
    r.tab = r.target.earlier;
    return "An interruption closed the updated notice. The draft is still open. Recover the update to continue.";
  }
  function edit(r, value) {
    r.note = value;
    r.reopened = false;
    if (!value.trim()) r.styled = r.pasted = r.historyUsed = false;
  }
  function append(r, value) {
    edit(r, r.note + (r.note && !/\s$/.test(r.note) ? " " : "") + value);
  }
  function act(r, action, value, keyboard = false) {
    const t = r.target;
    const text = String(value ?? "");
    switch (action) {
      case "app":
        if (!["files","edge","note"].includes(value)) break;
        if (value === "note" && r.app !== "note") {
          r.switched = r.sawFile && (r.id === 9 || r.sawTab);
          r.keyboard = !!keyboard;
        }
        r.app = value;
        break;
      case "query": case "type": case "time": case "plan": case "planFile": case "planTab":
        r[action] = text;
        break;
      case "file":
        if (!byId(r.files, value)) break;
        r.file = value;
        r.app = "files";
        if (value === t.file) r.sawFile = true;
        return interrupt(r);
      case "tab": case "restore": {
        const tab = byId(r.tabs, value);
        if (!tab || (action === "tab" && tab.closed)) return "Choose an open tab or restore a closed one.";
        if (action === "restore" && tab.closed && value === t.tab) r.recovered = true;
        tab.closed = false;
        r.tab = value;
        r.app = "edge";
        if (value === t.tab) r.sawTab = true;
        return interrupt(r);
      }
      case "pin": {
        const tab = byId(r.tabs, value);
        if (tab && !tab.closed) tab.pinned = !tab.pinned;
        break;
      }
      case "group": {
        const tab = byId(r.tabs, value?.id);
        if (tab && !tab.closed) tab.group = String(value.name ?? "");
        break;
      }
      case "restoreGroup": {
        const tabs = r.tabs.filter(tab => tab.closed && tab.group === value);
        if (!tabs.length) return "Choose the closed group.";
        tabs.forEach(tab => { tab.closed = false; });
        r.tab = tabs[0].id;
        r.app = "edge";
        break;
      }
      case "split": r.split = !!value; break;
      case "width":
        if (Number.isFinite(+value)) r.width = Math.max(25, Math.min(75, +value));
        break;
      case "copy":
        if (value === "time" && ((active(r)?.id === t.tab) || (r.split && r.tab === t.earlier && !byId(r.tabs,t.tab).closed))) r.clip = t.time;
        else if (value === "fact" && r.file === t.file) r.clip = t.fact;
        else return "Open the current source first.";
        r.history = [r.clip, ...r.history.filter(item => item !== r.clip)].slice(0, 6);
        return "Copied to the practice clipboard.";
      case "paste":
        if (!r.clip) return "Copy a detail from a source first.";
        if (!["plain","rich"].includes(value)) break;
        append(r, r.clip);
        if (value === "rich") r.styled = true;
        if (value === "plain" && r.clip === t.time) r.pasted = true;
        break;
      case "history":
        if (!r.history.includes(value)) break;
        append(r, value);
        r.historyUsed = value === t.fact;
        break;
      case "note": edit(r, text); break;
      case "name": case "folder":
        r[action] = text;
        r.reopened = false;
        break;
      case "save":
        if (!r.name.trim() || !r.folder || !r.note.trim()) return "Write the note, name it and choose a folder first.";
        r.saved = { name:r.name, folder:r.folder, note:r.note, styled:r.styled };
        r.reopened = false;
        return "Saved a copy in this practice workspace.";
      case "reopen":
        if (!r.saved) return "Save a copy before reopening it.";
        Object.assign(r, r.saved);
        r.app = "note";
        r.reopened = true;
        return "Reopened the saved note. Check the final details.";
    }
    return "";
  }

  // These fictional excursions all start in the morning. Accept local clock
  // punctuation, leading zeros and 24-hour notation, but never an old time
  // alongside the revised one or a conflicting afternoon time.
  function timeMatches(text, target, field = false) {
    const clock = /\b(\d{1,2})\s*[:.]\s*(\d{2})\s*(?:([ap])\.?\s*m\.?)?(?![a-z0-9])/gi;
    const expected = target.split(" ")[0];
    const matches = [...String(text).matchAll(clock)];
    return matches.length > 0 && (!field || matches.length === 1 && normal(matches[0][0]) === normal(text)) &&
      matches.every(([,h,m,period]) => Number(h)+":"+m === expected && normal(period) !== "p");
  }
  function cited(note, t) {
    // The PDF asks for one item. Accept a paraphrase such as “take your towel”
    // as well as the copied phrase. Reject a different item or negated advice.
    const item = words(t.fact).split(" ").at(-1);
    const text = normal(note).replace(/\b(?:do not|don['’]?t) forget\b/g, "remember");
    return has(text,t.fileName) && has(text,t.tabTitle) && has(text,item) && timeMatches(text,t.time) &&
      !/\b(never|not|no|don['’]?t|avoid|cancelled)\b/i.test(text);
  }
  function named(name, t, mastery) {
    const base = normal(name).replace(/\.docx$/, "");
    return mastery ? has(base, t.topic) && !/[\\/:*?"<>|.]/.test(base)
      : base === normal(t.name).replace(/\.docx$/, "");
  }
  function assess(r) {
    const t = r.target;
    const restored = !byId(r.tabs,t.tab).closed && r.recovered;
    const compared = r.split && [t.tab,t.earlier].includes(r.tab) &&
      !byId(r.tabs,t.tab).closed && !byId(r.tabs,t.earlier).closed;
    const revised = timeMatches(r.time,t.time,true);
    const saved = r.saved && named(r.saved.name,t,r.id === 22) && r.saved.folder === t.folder;
    const verified = saved && r.reopened && r.saved.note === r.note && r.saved.name === r.name &&
      r.saved.folder === r.folder && timeMatches(r.saved.note,t.time);
    const check = (name, pass, message) => ({name, pass:!!pass, message:pass ? "" : message});
    if (r.id === 22) {
      const tests = [
        [r.plan === "note" && r.planFile === t.file && r.planTab === t.tab,
          "Choose a class note, the excursion PDF and its updated notice in your plan."],
        [compared, "Keep the draft and update together in Edge using Split screen."],
        [r.sawFile && r.sawTab, "Open the excursion PDF and the updated notice to read both sources."],
        [r.switched && r.file === t.file, "Leave the excursion PDF open, then switch to Word after viewing both sources."],
        [revised, "In the split view, enter the revised start time from the updated notice."],
        [r.interrupted && restored, "Recover the interrupted update from Recently closed in Edge."],
        [cited(r.note, t), "Include the revised time, the packing instruction from the PDF and the names of both sources. Use Cite source in Word."],
        [saved, "Name the note for the excursion and save it in OneDrive → 2026 → Science → Term 2."],
        [verified && cited(r.saved.note,t), "Save and reopen the completed note in Word. Check both facts and their sources."],
      ];
      return tests.map(([pass, message], i) => check(criteria[i], pass, message));
    }

    const q = normal(r.query).replace(/\.pdf$/, "");
    const targetTab = byId(r.tabs,t.tab);
    const task = {
      2: [q.length >= 2 && normal(t.topic).includes(q) && r.file === t.file && r.type === "PDF",
        "Search with at least two letters from the filename, choose the PDF type and open the matching document."],
      3: [r.app === "note" && r.switched && r.file === t.file, "Keep the excursion PDF open and switch to your Word note."],
      4: [r.app === "edge" && active(r)?.id === t.earlier, "Look for the excursion title and the word Draft."],
      5: [restored, "Restore the updated notice in Edge. The draft is an earlier version."],
      6: [compared && revised, "View the draft and update side by side and enter the revised time, including the minutes."],
      7: [r.pasted && !r.styled && timeMatches(r.note,t.time),
        "Clear any styled text, copy the revised time from Edge and paste it into Word with Keep text only."],
      8: [verified && !r.saved.styled, saved ? "Reopen the saved note and confirm the revised time is there."
        : "Save "+t.name+" in OneDrive → 2026 → Science → Term 2."],
      9: [targetTab.pinned && !targetTab.closed, "Pin the latest excursion notice in Edge."],
      10: [r.tabs.every(tab => !tab.closed && normal(tab.group) === normal(tab.subject)),
        "Give every tab the group name shown by its subject."],
      11: [r.tabs.filter(tab => tab.subject === t.subject).every(tab => !tab.closed && tab.group === t.subject),
        "Restore the whole Science group using Recently closed."],
      12: [r.historyUsed && has(r.note,t.fact), "Pick the packing instruction from clipboard history and keep it in your note."],
      13: [compared && (r.tab === t.tab ? r.width : 100-r.width) >= 60,
        "Give the updated notice at least 60% of the split view."],
      14: [r.app === "note" && r.keyboard && r.switched, "Switch away from Word, then return with F6 or the keyboard."],
    }[r.index];
    return [check(titles[r.index], ...task)];
  }
  return { titles, criteria, create, act, assess };
})();
