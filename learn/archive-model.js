// This practice archive borrows the student's folder layout, never their files.
// Everything in an attempt can be saved and resumed as local JSON.
window.ArchiveModel = (() => {
  const variations = ["Science field report", "Another subject", "Missing folder",
    "Conflicting filenames", "Version history", "Sync conflict", "Interrupted move"];
  const criteria = ["Follow the brief", "Search the three locations", "Compare the versions",
    "Protect the draft", "Recover the report", "File in the correct term",
    "Label both copies", "Confirm sync", "Reopen and verify"];
  const find = (w,id) => w.files.find(f => f.id === id);
  const normal = value => String(value ?? "").trim().toLowerCase();
  const edits = ["report","older","decoy"];
  function create(v=0, seed=0) {
    if (!Number.isInteger(v) || !variations[v] || !Number.isSafeInteger(seed) || seed < 0)
      throw new RangeError("Invalid archive case");
    const tree = driveStudio.tree(), subjectIndex = v === 1 ? 3 : 2;
    const subject = tree.subjects[subjectIndex];
    const term = (seed + (v === 1 ? 2 : 1)) % 4 + 1;
    const target = "s" + subjectIndex + "t" + term;
    const day = 12 + seed % 6;
    const month = ["Feb","May","Aug","Nov"][term-1];
    const stamp = (d,time) => d+" "+month+" 2026, "+time;
    const date = stamp(day,["11:20 am","2:15 pm","9:45 am"][seed%3]);
    const history = v === 4, folder = v === 2;
    const clues = v === 1 ? ["14 cyclists", "23 pedestrians", "12 buses", "31 cars"] :
      ["seven tadpoles", "three dragonflies", "five reed frogs", "nine water beetles"];
    const clue = clues[seed%clues.length];
    const first = v === 1 ? "The footpath was quiet at first." : "The water was clear near the bank.";
    const heading = subject+" field report · Term "+term+"\nObservation 1. "+first;
    const olderText = heading+"\nObservation 2. Still to be recorded.";
    const latestText = heading+"\nObservation 2. We counted "+clue+".";
    const olderName = v === 3 ? "Field report Final approved.docx" : "Field report Final.docx";
    const reportName = v === 3 ? "Field report old.docx" : "Field report (1).docx";
    const files = [
      {id:"older", p:target, name:olderName, modified:stamp(day+(history?1:-1),"3:05 pm"), text:olderText},
      {id:"decoy", p:"down", name:v===3?"Field report Final 2.docx":"Field report copy.docx",
        modified:stamp(day,"3:40 pm"), text:heading+"\nObservation 2. We counted "+clues[(seed+1)%4]+" at another site."},
      {id:"report", p:history?"history":folder?"bundle":"bin", original:"down",
        name:reportName, modified:date, text:latestText},
    ];
    if (folder) files.push({id:"bundle",name:"Field reports",p:"bin",original:"down",dir:true,
      modified:stamp(day,"3:30 pm"),text:"Contains the group’s field report."});
    const task = [
      "Recover the missing field report.",
      "Recover the Humanities group’s missing field report.",
      "Recover the missing Field reports folder and file its report.",
      "Recover the field report. The filenames are misleading.",
      "A draft replaced the field report. Recover the previous version from version history.",
      "Recover the field report and resolve a sync conflict without losing either copy.",
      "Recover the field report. If the move stops, retry it and revisit both folders.",
    ][v];
    const brief = task+" Search this PC and compare copies. Find "+date+" with “"+clue+"” in observation 2. "+
      "Keep both copies in 2026 / "+subject+" / Term "+term+". Name them Field report draft and Field report latest. Sync and reopen the latest.";
    return {
      v, variation:v, seed, target, subject, term, source:folder?"bundle":"down",
      date, clue, brief, files, carry:!!tree.carry, folders:structuredClone(tree.folders),
      at:"down", sync:"local", interrupted:false, restored:false, verified:false,
      visited:{down:true}, opened:{}, checked:{}, kept:false,
    };
  }

  const bundleReady = w => w.v === 2 && find(w,"bundle")?.p === "down";
  const visible = (w,f) => f && (f.p !== "bundle" || bundleReady(w));
  function folderOK(w,id) {
    if (["year","od","down","bin"].includes(id)) return true;
    if (id === "bundle") return bundleReady(w);
    const parts = /^s(\d)(?:t([1-4]))?$/.exec(id);
    return !!parts && !!w.folders[+parts[1]] && (!parts[2] || w.folders[+parts[1]].includes(+parts[2]));
  }
  function visit(w,id) {
    if (id === "down" || id === "bundle") w.visited.down = true;
    else if (id === "bin") w.visited.bin = true;
    else if (folderOK(w,id)) w.visited.od = true;
  }
  const collision = (w,f,p,name) => w.files.some(other => other !== f && other.p === p && normal(other.name) === normal(name));
  function changed(w,f) {
    if (f.id === "decoy") return;
    if (f.id === "report") w.verified = false;
    w.sync = find(w,"report").p !== w.target ? "local" :
      w.v===5 && !w.kept ? "conflict" : "pending";
  }
  // Actions return feedback on failure. Interrupted moves leave the source
  // intact and can be resumed after closing the simulation.
  function act(w, action, id, value) {
    const f = find(w,id), report = find(w,"report"), older = find(w,"older");
    if (action === "go") {
      if (!folderOK(w,id)) return "Restore a deleted folder before opening it.";
      w.at = id;
      visit(w,id);
      if (w.v===6 && w.interrupted && report.p===w.target) w.checked[id] = true;
      return "";
    }
    if (action === "search") {
      const q = normal(id);
      if (q && w.files.some(item => visible(w,item) && item.p !== "history" && normal(item.name).includes(q)))
        w.visited = {down:true,od:true,bin:true};
      return "";
    }
    if (action === "sync") {
      if (w.sync === "conflict") return "Resolve the conflict first. Keep both versions.";
      if (report.p !== w.target || older.p !== w.target) return "File both reports in the requested term folder before syncing.";
      w.sync = "synced";
      return "";
    }
    if (action === "keep") {
      if (w.sync !== "conflict") return "There is no sync conflict to resolve.";
      w.kept = true;
      w.sync = "pending";
      return "";
    }
    if (!visible(w,f)) return "Choose an available file or folder.";
    if (action === "open") {
      if (f.dir) return act(w,"go",f.id);
      w.opened[f.id] = true;
      if (f.id === "report" && w.restored && f.p === w.target) w.verified = true;
      return "";
    }
    if (action === "restore") {
      if (!["bin","history"].includes(f.p)) return "Choose an item in the Recycle Bin or version history.";
      if (collision(w,f,f.original,f.name)) return "A copy with that name exists. Rename the other copy before restoring.";
      f.p = f.original;
      w.restored = true;
      return "";
    }
    if (!edits.includes(f.id) || ["bin","history"].includes(f.p))
      return "Restore the item first, then work with the report inside it.";
    if (action === "rename") {
      const base = String(value ?? "").trim().replace(/\.docx$/i,"").trim();
      if (!base || base.length>64 || /[<>:"/\\|?*\x00-\x1f]|\.$|\.[a-z0-9]{1,5}$/i.test(base))
        return "Choose a short file name. Keep the .docx file type.";
      const name = base+".docx";
      if (collision(w,f,f.p,name)) return "That name is in use here. Give each copy a different name.";
      if (f.name !== name) { f.name=name; changed(w,f); }
      return "";
    }
    if (action === "move") {
      if (!folderOK(w,value) || value === "bin") return "Move to a folder in Downloads or OneDrive.";
      if (value === f.p) return "That file is already in this folder.";
      if (collision(w,f,value,f.name)) return "A file with that name exists. Rename one copy so both are kept.";
      if (w.v === 6 && f.id === "report" && value === w.target) {
        if (!w.interrupted) {
          w.interrupted = true;
          return "Move interrupted. The original is safe. Retry the move and check both folders.";
        }
        w.checked = {};
      }
      f.p = value;
      changed(w,f);
      return "";
    }
    return "Choose a file action.";
  }

  function assess(w) {
    const report = find(w,"report"), older = find(w,"older");
    const original = create(w.v,w.seed);
    const intact = f => f && f.text === find(original,f.id).text;
    const roles = (file,latest) => {
      const words = normal(file.name).split(/[^a-z]+/);
      const draft = words.some(s=>["draft","earlier","older","previous"].includes(s));
      const current = words.some(s=>["latest","current"].includes(s));
      return words.includes("report") && (latest ? current && !draft : draft && !current);
    };
    const filed = report?.p === original.target;
    const kept = older?.p === original.target && intact(older);
    const tidy = !w.files.some(f => f.id==="decoy" && f.p===original.target);
    const checked = w.v!==6 || (w.interrupted && w.checked[w.source] && w.checked[original.target]);
    const where = original.subject+" / Term "+original.term;
    const results = [
      [w.opened.report && report?.modified===original.date && intact(report), "Find and read the revision dated "+original.date+"."],
      [w.visited.down && w.visited.od && w.visited.bin, "Look in Downloads, OneDrive and the Recycle Bin, or search this PC for report."],
      [w.opened.older && w.opened.report, "Open both versions. Compare dates and the second observation."],
      [kept, "Keep the earlier draft intact in "+where+"."],
      [w.restored && (w.v!==2 || bundleReady(w)), w.v===4?"Recover the previous version from version history.":
        w.v===2?"Restore the missing folder from the Recycle Bin.":"Restore the missing report from the Recycle Bin."],
      [filed && checked, filed?"After the move, revisit Downloads and the destination folder.":"Move the recovered file to "+where+"."],
      [tidy && report && older && roles(report,true) && roles(older,false), tidy?
        "Use Field report draft for the earlier copy and Field report latest for the recovered one.":
        "Move the report about the other site back to Downloads."],
      [w.sync==="synced" && (w.v!==5 || w.kept), w.sync==="conflict"?"Keep both copies to resolve the conflict.":"Confirm OneDrive is up to date after your last change."],
      [filed && w.verified && intact(report), "Reopen the recovered file in its term folder and read observation 2."],
    ];
    return results.map(([pass,message],i)=>({name:criteria[i], pass:!!pass, message}));
  }
  return { create, act, assess, criteria, variations };
})();
