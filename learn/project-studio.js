// The nine-step lessons and single-brief challenges share a local progress record.
// A versioned run is independent of every other case, including on replay.
window.projectStudio = (() => {
  const lessons = {13:ResearchDesk, 14:MailDesk, 15:SafetyDesk, 16:FixDesk};
  const ids=[9,...Object.keys(lessons).map(Number),18,22], setup=["focus","access"];
  const handles = id => ids.includes(id);
  const sequence = id => id===9 || Object.hasOwn(lessons,id);
  const specialistTasks=[[],["desktop","return"],["display"],["three"],["four"],["groups"],["history","keyboard"]];
  const cases = id => lessons[id] ? lessons[id].titles : id===9 ? WorkflowModel.titles : id===18 ? ArchiveModel.variations : [
    "One laptop, two sources", "Virtual desktops", "Move between displays",
    "Snap three windows", "Four windows and a checklist", "Separate research topics", "Clipboard and keyboard",
  ];
  const optional = (id,n) => n >= (sequence(id)?9:1);
  const count = n => Number.isSafeInteger(n) && n>=0 && n<1e6 ? n : 0;
  const record = obj => obj && typeof obj==="object" && !Array.isArray(obj);
  const main = (id,ledger) => {
    if (!sequence(id)) return 0;
    const first=id===9 ? 2 : 0;
    for (let i=first; i<9; i++) if (!ledger.credit[i]) return i;
    return first;
  };
  const available = (id,ledger,n) => Number.isInteger(n) && n>=0 && n<cases(id).length &&
    (!sequence(id) || (id===9 && n<2) || optional(id,n) || !!ledger.credit[n] || n===main(id,ledger));

  function evidence(book,id) {
    const item=book.projects?.[id];
    if (!item && !(id===9 && setup.some(key=>book.bridge?.[key]))) return [];
    const titles=sequence(id) ? cases(id) : [...(id===18?ArchiveModel:WorkflowModel).criteria,...cases(id).slice(1)];
    return titles.map((name,i)=>{
      if (id===9 && i<2) {
        const result=book.bridge?.[setup[i]];
        return {name,passed:!!result?.passed,helped:!!result?.needsCheck,retries:count(result?.retries) || Number(!!result?.variant)};
      }
      const n=sequence(id) ? i : Math.max(0,i-8);
      const earned=item?.credit?.[n], run=item?.runs?.[n];
      return {name,optional:i>=9,passed:!!earned,helped:!earned&&!!run?.helped,retries:count((earned||run)?.retries)};
    });
  }
  function status(book,id) {
    const core=evidence(book,id).slice(0,9);
    const n=core.filter(row=>row.passed).length;
    if (book.passed[id]) return n<9 ? "Earlier credit" :
      core.some(row=>row.retries) ? "Independent after practice" : "Independent";
    if (core.some(row=>row.helped)) return "Practising with help";
    if (core.some(row=>row.retries&&!row.passed)) return "Independent check due";
    if (sequence(id) && n) return n+" of 9 core skills";
    return book.projects?.[id] ? "In progress" : "Not yet completed";
  }
  function migrate(book) {
    if (!record(book.projects)) { delete book.projects; return; }
    for (const id of ids) {
      const item=book.projects[id];
      if (!record(item)) { delete book.projects[id]; continue; }
      for (const key of ["runs","credit","seeds"]) if (!record(item[key])) item[key]={};
      for (const [index,row] of Object.entries(item.credit)) {
        const i=Number(index);
        if (!record(row) || !Number.isInteger(i) || i<0 || i>=cases(id).length)
          delete item.credit[index];
      }
      for (const [index,row] of Object.entries(item.runs)) {
        const n=Number(index), task=row?.task;
        if (!record(row) || !available(id,item,n) || !record(task) || row.seed!==count(row.seed) ||
          (lessons[id] ? task.index!==n || task.seed!==row.seed :
           id===18 ? task.v!==n || !Array.isArray(task.files) :
           id===22 && n>0 ? !Number.isInteger(task.step) || !specialistTasks[n]?.[task.step] :
           task.id!==id || task.index!==n || !task.target || !Array.isArray(task.tabs) || !Array.isArray(task.files)))
          delete item.runs[index];
      }
    }
  }

  let panel, id, n, ledger, run, desk, dispose;
  const get = key => panel.querySelector("#project-"+key);
  const current = () => run?.task;
  const title = () => cases(id)[n];
  const later = () => optional(id,n);
  function persist() {
    save();
    if (!panel || !get("storage")) return;
    const bar=$("#autosave");
    get("storage").textContent=bar?.dataset.state==="error"?bar.title:"";
  }
  function markHelp() {
    run.helped=true;
    persist();
  }
  function teardown() {
    if (typeof dispose==="function") dispose();
    dispose=null;
  }
  function close() {
    teardown();
    if (panel) { panel.close(); panel.remove(); panel=null; }
    window.speechSynthesis?.cancel();
  }
  function exit() {
    persist();
    close();
    academy.home("skills",trackOf(id));
  }
  function choose(index) {
    if (!available(id,ledger,index)) return;
    if (id===9 && index<2) {
      // The two setup exercises keep their shared practice badges.
      get("case").value=String(n);
      return revisitSetup(index,()=>get("case")?.focus());
    }
    teardown();
    n=index;
    ledger.active=n;
    const seed=count(ledger.seeds[n]);
    if (!ledger.runs[n]) {
      const prior=sequence(id) && n>0 && n<9 && ledger.carry?.index===n-1 &&
        ledger.carry.seed===seed ? ledger.carry : null;
      const task=lessons[id] ? lessons[id].create(n,seed,prior && structuredClone(prior)) :
        id===18 ? ArchiveModel.create(n,seed) : id===22 && n ? {step:0} :
        WorkflowModel.create(id,n,seed,prior);
      ledger.runs[n]={task,seed,helped:false,retries:0};
    }
    run=ledger.runs[n];
    if (id===22 && n) return openSpecialist();
    render();
  }
  function replaceRun() {
    const retries=count(run.retries)+Number(run.helped);
    ledger.seeds[n]=run.seed+1;
    delete ledger.runs[n];
    choose(n);
    run.retries=retries;
    if (panel) message();
    persist();
  }
  function accept() {
    ledger.credit[n]??={retries:count(run.retries)};
    ledger.seeds[n]=run.seed+1;
    delete ledger.runs[n];
  }
  function complete() {
    if (run.helped) return replaceRun();
    accept();
    if (later()) {
      const text="Completed · "+title();
      choose(main(id,ledger));
      notify(text,true);
    } else if (sequence(id) && n<8) {
      // Continue the same scenario after an independent retry. A paused
      // task already has its own example and must keep the student's edits.
      ledger.carry=run.task;
      if (!ledger.runs[n+1]) ledger.seeds[n+1]=run.seed;
      choose(n+1);
    } else {
      // Keep the finished work in its own shelf. Earlier practice files,
      // completed OneDrive structures and earned awards are left untouched.
      if (id===18) {
        ledger.result={folder:run.task.target,files:run.task.files.filter(f=>f.p===run.task.target),
          sync:run.task.sync};
      } else if (!lessons[id]) ledger.result=run.task.saved;
      // Only retain evidence after these lessons, never a completed message
      // or a report the student typed in a practice field.
      delete ledger.carry;
      delete ledger.active;
      close();
      academy.finish(id);
    }
  }

  // The six specialist exercises run in the original Windows simulator.
  // Keep checkpoint numbers separately from the required one-screen project.
  function openSpecialist() {
    close();
    const steps=specialistTasks[n].map(key=>multiStep(key,run.seed%3));
    const session={...freshPC(22),step:run.task.step,i:22,mode:"practice"};
    // Exiting an extension always leaves a direct route to the main case.
    ledger.active=0;
    save();
    startPC({i:22,mode:"practice",specialist:n,steps,run:session});
  }
  function endSpecialist(done) {
    if (!activity?.specialist || activity.finished) return;
    if (done && r.step+1<activity.steps.length) {
      run.task.step=++r.step;
      delete r.helpStep;
      pathwayLesson(); renderPC(); success("Correct!");
      return;
    }
    activity.finished=true;
    const name=title();
    if (done && !run.helped) accept();
    const retry=done && run.helped;
    academy.home("skills",2);
    if (retry) return replaceRun();
    open(22);
    if (done) notify("Completed · "+name,true);
    else notify("Optional practice paused. Choose it again to return to this task.");
  }
  const specialistNote=()=>run.helped?"Try a new example independently after this round.":"Optional practice. Help adds a fresh example.";
  // Capture the global desktop renderer separately from this panel's renderer.
  function renderPC(){ window.render(); }

  function message() {
    const note=get("note");
    note.textContent=run.helped?"Practice round · A new example follows.":run.retries?
      "Independent retry · New example":later()?"Optional practice · No XP":"Using help adds a fresh example.";
  }
  function notify(text,ok=false) {
    const el=get("feedback");
    el.textContent=text||"";
    el.className=ok?"prj-good":"";
    el.hidden=!text;
    if (text) el.scrollIntoView({block:"nearest"});
  }
  function brief() {
    const html=desk.brief(run.task);
    if (get("brief").innerHTML!==html) get("brief").innerHTML=html;
  }
  function show(walkthrough) {
    markHelp(); message();
    const el=get("advice");
    el.innerHTML=`<button type="button" aria-label="Hide help">${icon("X",16)}</button>
      <strong>${walkthrough?"How to do it":"Hint"}</strong>${walkthrough?desk.show(run.task):desk.hint(run.task)}`;
    el.hidden=false;
    el.querySelector("button").onclick=()=>{el.hidden=true;get(walkthrough?"show":"hint").focus();};
    el.focus();el.scrollIntoView({block:"nearest"});
  }
  function reset() {
    const el=get("advice");
    el.innerHTML=`<b>Restart this ${sequence(id)?"skill":"case"}?</b><p>You’ll get a fresh example. Your other work is safe.</p>
      <button id="project-keep">Keep working</button><button id="project-confirm">Restart</button>`;
    el.hidden=false;
    get("keep").onclick=()=>{el.hidden=true;get("reset").focus();};
    get("confirm").onclick=replaceRun;
    get("keep").focus();
  }
  function check() {
    const rows=(lessons[id] || (id===18?ArchiveModel:WorkflowModel)).assess(run.task);
    if (!rows?.length) return notify("Please restart this skill to try a new example.");
    const issues=rows.filter(row=>!row.pass);
    if (issues.length) {
      run.attempts=count(run.attempts)+1;
      const details=[...new Set(issues.map(r=>r.message))];
      const label=rows.length===1?"":(rows.length-issues.length)+" of 9 checks passed. ";
      notify(label+details.slice(0,2).join(" ")+(run.attempts>=4?" Ask your teacher if you need a hand.":""));
      persist();
      return;
    }
    get("case").disabled=true;
    get("reset").hidden=true;
    const goal=run.helped?"Try independently":later()?"Back to mission":sequence(id)&&n<8?"Next skill":"Finish mission";
    const description=run.helped?"Now try a changed example independently.":
      id===18?"You recovered the right version, protected the earlier draft and checked the synced copy.":
      id===22?"You recovered the source and verified both facts in your saved note.":title()+" complete.";
    panel.querySelector("#projectDesk").inert=true;
    get("guide").innerHTML=`<div class="prj-results">
        ${icon("CheckCircle2",34)}<h2>${rows.length===9?"9 of 9 checks passed":"Well done!"}</h2>
        <p>${esc(description)}</p>${rows.length===9?`<ul>${rows.map(r=>`<li>${icon("CheckCircle2",15)} ${esc(r.name)}</li>`).join("")}</ul>`:""}
        </div><div class="prj-buttons"><button class="prj-primary" id="project-next">${goal} ${icon("ArrowRight")}</button></div>`;
    get("next").onclick=complete;
    get("next").focus({preventScroll:true});
  }
  function render() {
    desk=lessons[id] || (id===18?ArchiveRescue:WorkflowDesktop);
    const rows=evidence(progressBook(),id);
    const total=rows.filter(row=>row.passed && row.optional).length;
    const core=rows.filter(row=>row.passed && !row.optional).length;
    const label=later()?"Extra "+(sequence(id)?n-8:n)+" of 6":sequence(id)?"Skill "+(n+1)+" of 9":"Main case";
    const options=cases(id).map((t,i)=>{
      const passed=rows[sequence(id)?i:i?8+i:0]?.passed;
      const prefix=optional(id,i)?"Extra "+(sequence(id)?i-8:i):sequence(id)?String(i+1):"Main";
      return `<option value="${i}" ${i===n?"selected":""} ${available(id,ledger,i)?"":"disabled"}>${passed?"✓ ":""}${prefix} · ${esc(t)}</option>`;
    });
    panel.innerHTML=`<div class="prj-top">
      <strong><img src="assets/mascots/click.png" alt="">Byte<span>Quest</span></strong>
      <b>${catalogue[id][0]}</b><span>${core}/9 ${sequence(id)?"skills":"checks"} · ${total}/6 extras</span>
      <select aria-label="${sequence(id)?"Skill":"Case"}" id="project-case">${options.join("")}</select>
      <button id="project-exit">${icon("X",16)} Exit mission</button></div>
      <div class="prj-work"><section id="project-guide">
        <div class="prj-scroll"><div class="prj-overline">${label}</div>
          <h2 tabindex="-1" id="project-heading">${esc(title())}</h2>
          <div id="project-brief"></div><div role="status" id="project-feedback" hidden></div>
          <div id="project-advice" tabindex="-1" hidden></div>
          <div id="project-note"></div><div role="status" id="project-storage"></div>
        </div>
        <div class="prj-buttons">
          <button id="project-hint">${icon("Lightbulb",16)} Hint</button>
          <button id="project-show">${icon("BookOpen",16)} Show me</button>
          <button class="prj-primary" id="project-check">${icon("CheckCircle2",17)} Check my work</button>
          <button id="project-reset">${icon("RotateCcw",15)} Restart ${sequence(id)?"skill":"case"}</button>
        </div></section>
        <div id="projectDesk"></div></div>`;
    get("case").onchange=e=>choose(Number(e.target.value));
    get("exit").onclick=exit;
    get("check").onclick=check;
    get("hint").onclick=()=>show(false);
    get("show").onclick=()=>show(true);
    get("reset").onclick=reset;
    brief();message();
    persist();
    const entry=run;
    dispose=desk.mount(panel.querySelector("#projectDesk"),run.task,{
      changed() {
        if (!panel || run!==entry || !get("brief")) return;
        get("feedback").hidden=true;
        brief();persist();
      },
      notify(text){if(panel && run===entry && get("feedback")) notify(text);}
    });
    const first=id===9 && n===14 ? panel.querySelector("[data-wd-app='edge']") : null;
    (first || get("heading")).focus({preventScroll:true});
    practice.speak({title:title(),body:get("brief").innerHTML});
  }
  function open(mission, requested=null) {
    if (!handles(mission) || !unlocked(mission) || panel?.open) return;
    id=mission;
    const book=progressBook();
    // Vary the initial fault across the class. Retain the choice on this
    // device, and honour the teacher preview's selected scenario.
    ledger=(book.projects??={})[id]??={seeds:id===16 ? {0:Math.floor(Math.random()*2)} : {}};
    for (const field of ["credit","runs","seeds"]) ledger[field]??={};
    panel=document.createElement("dialog");
    panel.id="projectStudio";
    panel.setAttribute("aria-label",catalogue[id][0]);
    panel.oncancel=e=>{e.preventDefault();exit();};
    panel.addEventListener("keydown",e=>e.stopPropagation());
    document.body.append(panel);
    const active=available(id,ledger,requested) && (id!==9 || requested>=2) ? requested : ledger.active;
    const index=available(id,ledger,active) && (id!==9 || active>=2) ? active : main(id,ledger);
    if (id===22 && index>0) return choose(index);
    // Mount in a visible canvas for layout and scroll measurements.
    panel.showModal();
    choose(index);
  }
  return {open, handles, sequence, current, status, evidence, cases, migrate, markHelp, specialistNote, endSpecialist};
})();
