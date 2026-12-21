// Check outcomes on fresh tasks and consecutive tasks. No browser, timers,
// production storage, clipboard or network access are needed.
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const { WorkflowModel: W } = vm.runInNewContext(
  fs.readFileSync(path.join(__dirname,"../workflow-model.js"),"utf8")+";window", { window:{} });
const copy = obj => JSON.parse(JSON.stringify(obj));
assert.equal(W.titles.length, 15);
assert.equal(W.criteria.length, 9);
assert.throws(() => W.create(9,15,0));
assert.throws(() => W.create(22,1,0));
assert.throws(() => W.create(9,3,-1));

function passed(r, valid, reason, at) {
  const before = JSON.stringify(r);
  const checks = W.assess(r);
  assert.equal(JSON.stringify(r),before,"assessment mutated the note");
  assert.equal(checks.length,r.id === 22 ? 9 : 1);
  for (const check of checks) {
    assert.equal(typeof check.pass,"boolean");
    assert.ok(check.name && (check.pass || check.message));
  }
  const result = at == null ? checks.every(c => c.pass) : checks[at].pass;
  assert.equal(result,valid,reason+" — "+checks.filter(c => !c.pass).map(c => c.message).join(" "));
}

function solve(r) {
  const a = (...args) => W.act(r,...args), t=r.target;
  const reject = label => passed(r,false,label);
  reject("Opening a new exercise never grants credit");
  switch (r.index) {
    case 2:
      a("file",t.file); a("type","PDF"); reject("No search");
      a("query",".pdf"); reject("Extension only");
      a("query",t.topic.slice(0,3)); a("type",""); reject("Unconfirmed file type");
      a("type","PDF"); break;
    case 3:
      a("app","edge"); reject("Wrong application");
      a("app","note"); break;
    case 4:
      a("tab","tour"); reject("Wrong draft");
      a("tab",t.earlier); break;
    case 5:
      a("tab",t.tab); reject("The update was closed");
      a("restore",t.tab); break;
    case 6:
      a("time",t.time); reject("No comparison");
      a("split",true); a("time",t.oldTime); reject("Copied the draft");
      a("time",t.time.replace("am","pm")); reject("Wrong half of day");
      a("time",t.time.replace(":",".")); break;
    case 7:
      a("note",t.time); reject("Plain paste not attempted");
      a("note",""); a("copy","time"); a("app","note"); a("paste","rich"); reject("Imported styles");
      a("note",""); a("paste","plain"); break;
    case 8:
      a("name",t.name); a("folder","s2t3"); a("save"); a("reopen"); reject("Wrong destination");
      a("folder",t.folder); a("save"); reject("Never reopened");
      a("reopen"); a("note",t.oldTime); reject("Unsaved change");
      a("reopen"); break;
    case 9:
      a("pin",t.earlier); reject("Pinned an old notice");
      a("pin",t.tab); break;
    case 10:
      for (const tab of r.tabs) a("group",{id:tab.id,name:t.subject});
      reject("Only one group");
      for (const tab of r.tabs) a("group",{id:tab.id,name:tab.subject.toLowerCase()});
      break;
    case 11:
      a("restoreGroup",t.otherSubject); reject("Wrong group");
      a("restoreGroup",t.subject); break;
    case 12:
      a("history",r.history.find(entry => entry !== t.fact)); reject("Unrelated fact");
      a("note",""); a("history",t.fact); break;
    case 13:
      a("width",55); reject("Not enough room");
      a("width",t.width); break;
    case 14:
      a("app","note",false); reject("Pointer-only switch in the keyboard elective");
      a("app","edge"); a("app","note",true); break;
  }
  passed(copy(r),true,"Teaching task "+r.index+" on dataset "+r.seed);
}

for (let seed=0;seed<3;seed++) {
  let prior;
  for (let i=2;i<=14;i++) {
    const fresh = W.create(9,i,seed);
    assert.notEqual(fresh.target.tab,W.create(9,i,seed+1,fresh).target.tab);
    const before = JSON.stringify(prior);
    const next = W.create(9,i,seed,prior);
    solve(fresh);
    solve(next);
    assert.equal(JSON.stringify(prior),before,"Didn't retain previous checkpoint");
    prior = next;
  }
  for (const fileFirst of [true,false]) {
    const r = W.create(22,0,seed), t = r.target;
    const a = (...args) => W.act(r,...args);
    passed(r,false,"Mastery on opening");
    a("plan","note"); a("planTab",t.tab); a("planFile",t.file);
    const steps = [["file",t.file],["tab",t.tab]];
    if (!fileFirst) steps.reverse();
    a(...steps[0]); assert.equal(r.interrupted,false);
    a(...steps[1]); assert.ok(r.interrupted);
    passed(r,false,"Closed tab left closed",5);
    a("restore",t.tab); a("split",true); a("time",t.time);
    a("app","note",fileFirst);
    const note = t.fileName+" — "+t.fact+"\n"+t.tabTitle+" — Meet at "+t.time+".";
    for (const bad of [
      note.replace(t.time,t.oldTime),note+" Draft "+t.oldTime,
      note.replace(t.fact,"Pack a camera."),note.replace(t.tabTitle,t.oldTitle),
      note.replace(t.fileName,""),note.replace(t.time,t.time.replace("am","pm")),
    ]) {
      a("note",bad);
      passed(r,false,"Faulty note "+bad,6);
    }
    a("note",note); a("folder",t.folder); a("name","Document1.docx");
    a("save"); a("reopen"); passed(r,false,"Meaningless filename",7);
    a("name",t.name); a("save"); passed(r,false,"Fresh save must be reopened",8);
    a("reopen"); passed(copy(r),true,"Recovered and cited both sources");
    a("planTab",t.earlier); passed(r,false,"Wrong source planned",0);
  }
}
console.log("Workflow checks passed across three datasets, both source orders, all teaching tasks, six extensions and nine Mastery outcomes.");
