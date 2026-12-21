// Run with Node alone. Use the real scripts, sequence, saves, and menu rendering.
// DOM stubs check state transitions and generated copy, never pixels or browser events.
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const learn = path.join(__dirname, "..");
const storage = new Map();
let appended;
class Element {
  constructor(tag) {
    this.tag = tag;
    this.innerHTML = "";
    this.items = {};
    this.hidden = true;
    this.style = { setProperty() {}, removeProperty() {} };
    this.dataset = {};
    this.children = [];
    this.classList = { add() {}, remove() {}, toggle() {}, contains() { return false; } };
  }
  querySelector(k) { return this.items[k] ??= new Element(k); }
  querySelectorAll() { return []; }
  append(...c) { this.children.push(...c); }
  replaceChildren(...c) { this.children = c; }
  insertAdjacentHTML(_, html) { this.innerHTML += html; }
  setAttribute(k,v) { this[k] = v; }
  removeAttribute(k) { delete this[k]; }
  addEventListener(k,fn) { this["on" + k] = fn; }
  removeEventListener() {}
  close() { this.open = false; }
  showModal() { this.open = true; }
  scrollIntoView() {}
  focus() {}
  animate() { return {}; }
  remove() {}
  contains() { return false; }
}
function boot(standalone) {
  const document = new Element("document");
  document.body = new Element("body");
  document.body.append = el => { appended = el; };
  document.documentElement = new Element("html");
  document.createElement = tag => new Element(tag);
  const query = document.querySelector.bind(document);
  document.getElementById = id => document.items["#" + id] || null;
  document.querySelector = s => s === ".bqBridge[open]" ? (appended?.open ? appended : null) :
    ["#pwNew", "#restoreTabs", ".acComplete"].includes(s) ? null : query(s);
  const ctx = vm.createContext({
    ResizeObserver: class {observe() {}}, console, document, structuredClone, setTimeout(){}, clearTimeout(){}, setInterval(){},
    clearInterval(){}, requestAnimationFrame(){}, cancelAnimationFrame(){}, scrollTo(){},
    addEventListener(){}, removeEventListener(){}, matchMedia(){ return {matches:false,addEventListener(){}}; },
    Option: class { constructor(text,value) { Object.assign(this,{text,value}); } },
    localStorage: { getItem: k => storage.get(k) ?? null, setItem: (k,v) => storage.set(k,v) },
  });
  ctx.window = ctx;
  const run = (src, filename) => vm.runInContext(src, ctx, {filename});
  const html = fs.readFileSync(standalone || path.join(learn,"index.html"),"utf8");
  const scripts = [...html.matchAll(/<script(?: src="([^"?]+)(?:\?[^"]*)?")?>([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length > 25);
  for (const [,file,source] of scripts)
    run(file ? fs.readFileSync(path.join(learn,file),"utf8") : source, file || "embedded");
  return {ctx, run, query};
}
function journey(standalone) {
  let {ctx, run, query} = boot(standalone);
  assert.match(query("#hub").innerHTML, /Start learning/);
  assert.doesNotMatch(query("#hub").innerHTML, /Skill Scan/);
  assert.equal(run("canLaunch(0,'diagnostic')"), false);
  assert.equal(run("canLaunch(1,'test')"), false);
  assert.equal(run("skillOrder.length"), 23);
  assert.equal(run("bridgeTasks.length"), 10);
  run('academy.begin()');
  assert.match(query("#hub").innerHTML, /Progress report/);
  assert.equal(run('nextBridgeTask()'),null);
  run('Object.assign(progressBook().passed,{0:true,1:true}); save()');
  assert.equal(run('nextBridgeTask().id'), 'edit-shortcuts');
  run('academy.choose(5)');
  assert.equal(run('!!activity'),false);
  // Substitute the answer callback only. lab-scenarios.cjs checks real controls.
  const capture = () => run('for(const t of bridgeTasks) t.render = (h,v,cb)=>{ window.answer=cb; window.example=v; }');
  const click = name => appended.querySelector(name).onclick();
  capture();
  run('academy.choose(2)');
  assert.equal(appended.dataset.task, "edit-shortcuts");
  for (let n=0;n<4;n++) ctx.answer(false,"Try again.");
  assert.match(appended.querySelector(".bridgeFeedback").textContent,/teacher/);
  click(".bridgeHint");
  appended.close();
  ({ctx,run,query} = boot(standalone));
  assert.equal(run("progressBook().bridge['edit-shortcuts'].needsCheck"),true);
  capture();
  run('academy.choose(2)');
  ctx.answer(true,"OK");
  assert.equal(run("!!progressBook().bridge['edit-shortcuts'].passed"),false);
  click(".bridgeNext");
  assert.equal(ctx.example,1);
  click(".bridgeSteps");
  ctx.answer(true,"OK");
  click(".bridgeNext");
  assert.equal(ctx.example,2);
  ctx.answer(true,"OK");
  click(".bridgeNext");
  assert.equal(appended.dataset.task, "snip");
  ctx.answer(true,"OK");
  assert.equal(run('nextBridgeTask()'),null);
  assert.equal(run('canLaunch(3,"test")'),false);
  appended.close();
  run('openProgressReport()');
  assert.match(appended.innerHTML, /Independent after practice/);
  assert.match(appended.innerHTML, /2 of 10 complete/);
  const snapshot = run("JSON.stringify(state)");
  appended.querySelector("#prText").oninput({target:{value:"Reflection <b>example</b>"}});
  assert.equal(appended.querySelector("#prPrinted").textContent,"Reflection <b>example</b>");
  assert.equal(run("JSON.stringify(state)"),snapshot);
  click("#prDone");
  run('openBridgeLibrary()');
  assert.deepEqual(appended.children.slice(1).map(el=>el.disabled),[false,false,...Array(8).fill(true)]);
  appended.children[1].onclick();
  click(".bridgeSteps");
  ctx.answer(true,"OK");
  assert.equal(run("JSON.stringify(state)"),snapshot);
  appended.close();
  run("progressBook().bridge=Object.fromEntries(bridgeTasks.map(t => [t.id,{passed:true}]))");
  assert.equal(run("practiceBadges().length"),3);
  run("academy.home('awards')");
  assert.match(query("#hub").innerHTML, /Portal navigator/);
  run("state.pathways = undefined");
  // Exercise the real lesson constructors and gates right up to desktop rendering.
  run("startPC = session => { window.entered = session; }");
  for (const i of run("skillOrder")) {
    assert.equal(run("nextSkill()"),i);
    assert.equal(run("skillOrder.filter(i => !passedSkill(i) && unlocked(i)).join()"),String(i));
    run("window.entered=null;academy.choose(" + i + ")");
    if (run("bridgeTasks.some(t=>t.i===" + i + ")")) {
      assert.equal(ctx.entered,null);
      while (appended?.open) {
        ctx.answer(true,"OK");
        click(".bridgeNext");
      }
    }
    assert.equal(ctx.entered.i,i);
    assert.ok(ctx.entered.steps.length > 0);
    run("progressBook().runs = {}");
    run("progressBook().passed[" + i + "] = true; if(courseIds(trackOf(" + i + ")).every(passedSkill))progressBook().awards[trackOf(" + i + ")]=Date.now()");
  }
  assert.equal(run("nextSkill()"),-1);
  run("delete progressBook().passed[2]; delete progressBook().passed[18]");
  assert.equal(run("unlocked(18)"),false);
  assert.equal(run("unlocked(22)"),true);
  assert.equal(run("certified(2)"),true);
  console.log("Passed startup, sequential locks, two retries, reload, report, replay and earlier credit",standalone || "linked scripts");
}
function optionalWindows() {
  let {run} = boot();
  const extras = ["resize", "moveTab", "detach", "research", "divider"];
  assert.equal(run('courseSteps(1,"test").length'), 13);
  assert.equal(run('courseSteps(1,"test").slice(4).map(t=>t.multi).join()'),
    "tab,maximise,restore,new,closeTab,notes,pair,transfer,saveNotes");
  run("startPC = session => { activity = session; r = session.run; }; openBridgeLibrary()");
  assert.doesNotMatch(appended.innerHTML, /windowPractice/);
  run("startWindowPractice('resize')");
  assert.equal(run("!!activity"), false);
  run("state.muted = true; progressBook().passed[0] = true; openBridgeLibrary()");
  const base = JSON.parse(run("JSON.stringify(state)"));
  for (const id of extras) {
    assert.ok(appended.innerHTML.includes('data-window-practice="' + id + '"'));
    run("startWindowPractice('" + id + "')");
    assert.equal(run("current().multi"), id);
    assert.equal(run("activity.mode"), "practice");
    run("requestSkillHelp(); current().ok = () => true; advancePathway()");
    assert.equal(run("!!activity"), false);
    assert.deepEqual(JSON.parse(run("JSON.stringify(state)")), base);
  }
  appended.close();
  // Recreate an old desktop, including its unassisted recheck queue.
  delete base.windowTasks;
  const cp = step => ({ ...JSON.parse(run("JSON.stringify(freshPC(1))")), step, i: 1, mode: "test" });
  function migrate(step, pending = [], checking = false) {
    const review = { pending: pending.map(cp), ...(checking ? { total: pending.length } : { start: cp(step) }) };
    const book = base.pathways;
    book.last = "1test";
    book.runs["1test"] = { ...cp(step), review, helpStep: step };
    storage.set("ctrlAcademyWeek", JSON.stringify(base));
    const first = boot().run("JSON.stringify(state)");
    const after = boot().run("JSON.stringify(state)");
    assert.equal(first, after, "a second reload must keep the same checkpoint");
    const saved = JSON.parse(after);
    assert.equal(saved.windowTasks, 2);
    assert.equal(saved.pathways.passed[0], true);
    return saved.pathways;
  }
  for (const [step, next] of [[7,7], [8,7], [9,8], [11,9], [12,9], [15,11], [16,11], [17,12]]) {
    const migrated = migrate(step).runs["1test"];
    assert.equal(migrated.step, next);
    assert.equal(migrated.review.start.step, next);
    assert.equal(migrated.helpStep, [7,9,11,12,15].includes(step) ? undefined : next);
  }
  const active = migrate(17, [4,7,11,15,16]).runs["1test"];
  assert.deepEqual(active.review.pending.map(p => p.step), [4,11]);
  const queued = migrate(11, [11,16], true).runs["1test"];
  assert.equal(queued.step, 11);
  assert.equal(queued.review.total, 1);
  assert.equal(queued.variant, 1);
  const done = migrate(15, [15], true);
  assert.equal(done.runs["1test"], undefined);
  assert.equal(done.passed[1], true);
  assert.equal(done.workspacePassed[1], true);
  console.log("Optional windows, 13 core tasks, XP isolation and old mission 2 saves passed");
}
// Carry the chosen assignment into the real download handler and resume it
// after a reload. Only the window painting and sound are stubbed out.
function schoolwork(standalone) {
  for (const [variant, filename] of ["River report.docx", "Town hall.png", "Vote counts.xlsx"].entries()) {
    storage.clear();
    const { run } = boot(standalone);
    run(`Object.assign(progressBook().passed, {0:true,1:true,2:true,3:true,4:true});
      progressBook().bridge={"portal-brief":{passed:true,variant:${variant}},
        "portal-file":{passed:true,variant:${variant}}};
      r = progressBook().runs["5test"] = {...coursePC(5), i:5, mode:"test"};
      activity={i:5,mode:"test",steps:courseSteps(5,"test",r)};
      lab=false;
      render = renderEdge = downloadPanel = chime = record = () => {};
    `);
    assert.equal(run("resourceName(9)"), filename);
    assert.ok(run("schoolPage(-1)").includes(filename));
    assert.ok(run("schoolPage(-1)").includes(run("current().resource.assignment")));
    assert.ok(run("current().objective").includes(filename));
    assert.equal(run("current().ok()"), false);
    run('downloadFile(9); pc={active:"win"}; win.hidden=false; sel=[9]');
    assert.equal(run("name(9)"),filename);
    assert.equal(run("current().ok()"),true);
    run("r.step=1; save()");
    const reload = boot(standalone).run;
    reload('r=progressBook().runs["5test"]; activity={i:5,steps:courseSteps(5,"test",r)}');
    assert.equal(reload('current().worksheet'),filename);
    assert.ok(reload('current().body').includes(filename));
    assert.equal(reload('current().ok()'),false);
    assert.equal(reload('file(9).p="docs"; current().ok()'),true);
    assert.equal(reload('file(9).name="Cells.pdf"; courseSteps(5,"test",r)[1].worksheet'),"Cells.pdf");
    const purpose = ["Can view", "Can edit", "Send a copy"][variant];
    run(`const shareCheck=workshopSteps("share",true,false,${variant})[0]`);
    assert.equal(run("shareCheck.permission"),purpose);
    assert.ok(run("shareCheck.screen()").includes("Send a copy"));
    assert.equal(run('shareCheck.valid({recipient:"Anyone with the link",permission:shareCheck.permission})'),false);
    for (const permission of ["Can view","Can edit","Send a copy"])
      assert.equal(run(`shareCheck.valid({recipient:shareCheck.school,permission:"${permission}"})`),permission === purpose);
    // A submitted older PDF and an unsubmitted correct copy are both wrong.
    run(`r = {...coursePC(6), i:6, mode:"test", step:6, phase:6, attachment:92};
      r.files.push({id:92, p:"cloud", name:"Reef Report.pdf"});
      activity={i:6,steps:courseSteps(6,"test",r)};`);
    const draft = run('schoolPage(6)');
    assert.match(draft,/Draft · Not submitted/);
    assert.match(draft,/Submit Reef Report draft.pdf" onclick="correction/);
    assert.match(draft,/id="handIn" aria-label="Submit Reef Report.pdf"/);
    const receipt = run('r.step=7; r.phase=7; schoolPage(7)');
    assert.match(receipt,/Reef Report draft.pdf · Submitted/);
    assert.match(receipt,/Reef Report.pdf · Draft/);
    assert.match(receipt,/id="confirmReceipt"[^>]*>Reef Report.pdf · Submitted/);
    assert.equal((receipt.match(/id="confirmReceipt"/g)||[]).length,1);
  }
  storage.clear();
  console.log("Portal files, reload, legacy download, draft checks, receipts and three sharing decisions passed");
}
schoolwork();
schoolwork(path.join(learn,"Ctrl-Academy.html"));

optionalWindows();
storage.clear();
journey();
storage.clear();
journey(path.join(learn,"Ctrl-Academy.html"));
if (process.argv[2]) {
  const prior = JSON.stringify([...storage]);
  let session = boot(process.argv[2]);
  appended.querySelector("#previewSample").onclick();
  assert.equal(appended.dataset.task,"portal-brief");
  assert.equal(JSON.stringify([...storage]),prior);
  assert.equal(session.run("nextSkill()"),5);
  appended.close();
  session = boot(process.argv[2]);
  appended.querySelector("#previewFull").onclick();
  assert.equal(session.run("nextSkill()"),0);
  assert.ok(storage.has("byteQuestPhase1Preview"));
  assert.equal(storage.get("ctrlAcademyWeek"),JSON.parse(prior)[0][1]);
  console.log("Passed separate teacher preview and disposable sample startup");
}
