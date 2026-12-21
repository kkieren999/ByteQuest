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
