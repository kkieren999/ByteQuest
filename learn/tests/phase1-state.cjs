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
// Every shortcut must have a fresh, unsolved and serialisable task, a useful
// briefing and a changed example. This runs without a DOM or a network.
function projectCases() {
  storage.clear();
  const {run}=boot();
  for (const [id,name] of [[13,"ResearchDesk"],[14,"MailDesk"],[15,"SafetyDesk"],[16,"FixDesk"]]) {
    const desk=run(name);
    assert.equal(new Set(desk.titles).size,15);
    assert.equal(run("projectStudio.cases("+id+").length"),15);
    for (let index=0;index<15;index++) for (const seed of [0,1,2]) {
      const initial=desk.create(index,seed);
      const task=JSON.parse(JSON.stringify(initial));
      assert.equal(task.index,index);
      assert.equal(task.seed,seed);
      const [result]=desk.assess(task);
      assert.equal(result.name,desk.titles[index]);
      assert.equal(result.pass,false,"Already complete "+name+"."+index+" seed "+seed);
      assert.ok(result.message.length);
      for(const kind of ["brief","hint","show"]) {
        const text=desk[kind](task);
        assert.ok(typeof text==="string" && text.trim().length>8 && !text.includes("undefined"),name+" "+kind+" "+index);
      }
      assert.equal(JSON.stringify(task),JSON.stringify(initial));
    }
  }
  const judge=run("ResearchDesk");
  for(const [seed,sentence,expected] of [
    [0,"The garden did not double. There were six more beds in June.",true],
    [0,"There was a 50 per cent increase in garden beds.",true],
    [0,"The number of beds rose from 12 to 18.",true],
    [0,"The beds doubled from 12 to 18.",false],
    [0,"The garden grew by 6 per cent.",false],
    [0,"There were 6 fewer beds.",false],
    [0,"Our school garden had 12 beds in March and 18 beds in June.",false],
    [1,"The school had five more garden beds, not double.",true],
    [1,"The garden had a twenty-five percent increase in beds.",true],
    [1,"The garden grew by 50%.",false]
  ]) {
    const task=judge.create(6,seed);
    task.entries.sentence=sentence;
    assert.equal(judge.assess(task)[0].pass,expected,sentence);
  }
  console.log("All 60 proficiency tasks start unsolved and can be restored across three seeds. Garden corrections and misleading claims checked.");
}
projectCases();
storage.clear();

function journey(standalone) {
  let {ctx, run, query} = boot(standalone);
  assert.match(query("#hub").innerHTML, /Start learning/);
  assert.doesNotMatch(query("#hub").innerHTML, /Skill Scan/);
  assert.equal(run("canLaunch(0,'diagnostic')"), false);
  assert.equal(run("canLaunch(1,'test')"), false);
  assert.equal(run("skillOrder.length"), 21);
  assert.equal(run("bridgeTasks.length"), 6);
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
  assert.match(appended.innerHTML, /2 of 6 complete/);
  const snapshot = run("JSON.stringify(state)");
  appended.querySelector("#prText").oninput({target:{value:"Reflection <b>example</b>"}});
  assert.equal(appended.querySelector("#prPrinted").textContent,"Reflection <b>example</b>");
  assert.equal(run("JSON.stringify(state)"),snapshot);
  click("#prDone");
  run('openBridgeLibrary()');
  assert.deepEqual(appended.children.slice(1).map(el=>el.disabled),[false,false,...Array(4).fill(true)]);
  appended.children[1].onclick();
  click(".bridgeSteps");
  ctx.answer(true,"OK");
  assert.equal(run("JSON.stringify(state)"),snapshot);
  appended.close();
  run("progressBook().bridge=Object.fromEntries(bridgeTasks.map(t => [t.id,{passed:true}]))");
  assert.equal(run("practiceBadges().length"),2);
  run("academy.home('awards')");
  assert.match(query("#hub").innerHTML, /Digital citizen/);
  run("state.pathways = undefined");
  // Exercise the real lesson constructors and gates right up to desktop rendering.
  run("startPC = session => { window.entered = session; }");
  run("driveStudio.open = i => window.entered = {i, steps:[1]}");
  run("projectStudio.open = i => window.entered = {i,steps:projectStudio.cases(i)}");
  run("dataChallenge.open = i => window.entered = {i, steps:ChallengeModel.criteria[i]}");
  for (const id of [10,11,12])
    run("window[skillProgress.studios["+id+"]].open = () => window.entered = {i:" + id + ", steps:[1]}");
  for (const i of run("skillOrder")) {
    assert.equal(run("nextSkill()"),i);
    assert.equal(run("skillOrder.filter(i => !passedSkill(i) && unlocked(i)).join()"),String(i));
    run("window.entered=null;academy.choose(" + i + ")");
    if (i!==13 && run("bridgeTasks.some(t=>t.i===" + i + ")")) {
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
// Older clients had two retired lessons and several simulated PCs which
// can no longer be resumed. Preserve their completed work and XP.
function schoolwork(standalone) {
  storage.clear();
  let session = boot(standalone);
  session.run(`const oldBook=progressBook();
    for (const i of [3,4,5,6,9,10,11,12,13,14,15,16,17,18,19,22]) {
      oldBook.passed[i] = true;
      oldBook.runs[i+'test'] = {...freshPC(i),i,mode:'test',step:2};
    }
    oldBook.last='19test';
    oldBook.shelf = {11:[{name:"Clubs.xlsx"}], 12:[{name:"Clubs.pptx"}]};
    oldBook.bridge={'portal-safety':{passed:true},'portal-file':{passed:true}};
    oldBook.awards[0]=100;
    save();`);
  const reload = boot(standalone).run;
  assert.equal(reload("courseCount()"),14);
  assert.equal(reload("pathwayXP(state)"),1600);
  assert.equal(reload("progressBook().shelf[11][0].name"),"Clubs.xlsx");
  assert.equal(reload("progressBook().shelf[12][0].name"),"Clubs.pptx");
  assert.equal(reload("progressBook().pptStudio"),undefined);
  assert.equal(reload("certified(0)"),true);
  assert.equal(reload("progressBook().bridge['account-safety'].passed"),true);
  assert.equal(reload("Object.keys(progressBook().runs).length"),0);
  assert.equal(reload("progressBook().last"),undefined);
  assert.equal(reload("unlocked(3) || unlocked(6)"),false);
  reload("openProgressReport()");
  assert.match(appended.innerHTML,/Earlier credit/);
  assert.match(appended.innerHTML,/11 of 17 core skills complete/);
  for (let variant=0;variant<3;variant++) {
    storage.clear();
    const {run} = boot(standalone);
    const purpose = ["Can view", "Can edit", "Send a copy"][variant];
    run(`r=coursePC(14); const shareCheck=workshopSteps("share",true,false,${variant})[0]`);
    assert.equal(run("shareCheck.permission"),purpose);
    assert.ok(run("shareCheck.screen()").includes("Send a copy"));
    assert.equal(run('shareCheck.valid({recipient:"Anyone with the link",permission:shareCheck.permission})'),false);
    for (const permission of ["Can view","Can edit","Send a copy"])
      assert.equal(run(`shareCheck.valid({recipient:shareCheck.school,permission:"${permission}"})`),permission === purpose);
  }
  storage.clear();
  console.log("Migration and three sharing decisions passed");
}
function presentationProgress(standalone) {
  storage.clear();
  const {run} = boot(standalone);
  run(`const b=progressBook();
    for (const id of skillOrder.slice(0,skillOrder.indexOf(12))) b.passed[id]=true;
    b.awards[0]=100;
    state.muted=true;
    const deck=skillProgress.open(12);
    for (let i=0;i<8;i++) skillProgress.pass(deck,i);
    skillProgress.help(deck,8);
    skillProgress.pass(deck,8);
    completePptCore();
    save();`);
  assert.equal(run("passedSkill(12) || unlocked(13)"),false);
  assert.equal(run("pathwayXP(state)"),1100);
  const resume = boot(standalone).run;
  assert.equal(resume("progressBook().pptStudio.alternate[8]"),true);
  // No celebration canvas in this DOM stub. Exercise the real completion path.
  resume('playEffect=()=>{}; skillProgress.pass(skillProgress.open(12),8); completePptCore()');
  assert.equal(resume("passedSkill(12) && unlocked(13)"),true);
  assert.equal(resume("pathwayXP(state)"),1200);
  resume("completePptCore()");
  assert.equal(resume("pathwayXP(state)"),1200);
  storage.clear();
  console.log("PowerPoint lock, fresh check, reload and single award passed");
}
schoolwork();
schoolwork(path.join(learn,"Ctrl-Academy.html"));
presentationProgress();
presentationProgress(path.join(learn,"Ctrl-Academy.html"));

optionalWindows();
storage.clear();
journey();
storage.clear();
journey(path.join(learn,"Ctrl-Academy.html"));
if (process.argv[2]) {
  const prior = JSON.stringify([...storage]);
  let session = boot(process.argv[2]);
  assert.equal(appended.querySelector("#previewPick").value, "13");
  appended.querySelector("#previewPick").value="12";
  assert.equal(appended.querySelector("#previewSlide").value, "0");
  assert.equal(session.run("pptStudio.titles.length"),15);
  session.run("pptStudio.open = (i) => {window.previewPptTest = i;}");
  appended.querySelector("#previewSlide").value="14";
  appended.querySelector("#previewSample").onclick();
  assert.equal(session.ctx.previewPptTest, 5);
  assert.equal(session.run("nextSkill()"),12);
  assert.equal(session.run("progressBook().excelStudio.completed"),9);
  assert.equal(JSON.stringify([...storage]),prior);
  session = boot(process.argv[2]);
  assert.equal(session.run("excelStudio.titles.length"),15);
  appended.querySelector("#previewPick").value = "10";
  assert.equal(session.run("wordStudio.titles.length"),15);
  session.run("wordStudio.open = (i) => {window.previewPartTest = i;}");
  appended.querySelector("#previewPart").value="14";
  appended.querySelector("#previewSample").onclick();
  assert.equal(session.ctx.previewPartTest, 5);
  assert.equal(JSON.stringify([...storage]),prior);
  assert.equal(session.run("nextSkill()"),10);
  session = boot(process.argv[2]);
  appended.querySelector("#previewFull").onclick();
  assert.equal(session.run("nextSkill()"),0);
  assert.ok(storage.has("byteQuestClassroomPreview"));
  assert.equal(storage.get("ctrlAcademyWeek"),JSON.parse(prior)[0][1]);
  console.log("Passed separate teacher preview and disposable sample startup");
}
