// Exercise Archive rescue against both the practice tree and an existing
// student's OneDrive. No simulated operation should change the original tree.
const assert = require("node:assert/strict");
global.window = global;
const profile = {};
global.progressBook = () => profile;
require("../drive-studio.js");
require("../archive-model.js");
const M = ArchiveModel;
const file = (w,id) => w.files.find(f=>f.id===id);
const copy = w => JSON.parse(JSON.stringify(w));
const ok = (w,...args) => assert.equal(M.act(w,...args),"",args.join(" "));
const blocked = (w,...args) => assert.ok(M.act(w,...args),args.join(" "));
const failed = (w,i) => assert.equal(M.assess(w)[i].pass,false,M.criteria[i]);
const passed = w => assert.deepEqual(M.assess(w).filter(row=>!row.pass),[]);
assert.equal(M.variations.length,7);
assert.equal(M.criteria.length,9);
assert.equal(M.create().target,"s2t2");
assert.equal(M.create().carry,false);
assert.equal(M.create(1).target,"s3t3");
assert.throws(()=>M.create(7));
assert.throws(()=>M.create(0,-1));

function run(v,seed) {
  let w = M.create(v,seed);
  const next = M.create(v,seed+1);
  assert.notEqual(w.target,next.target);
  assert.notEqual(w.clue,next.clue);
  assert.notEqual(w.date,next.date);
  assert.equal(file(w,"older").name.includes("Final"),true);
  assert.equal(file(w,"report").text.includes(w.clue),true);
  assert.equal(file(w,"decoy").text.includes(w.clue),false);
  assert(w.brief.includes(w.clue) && w.brief.includes(w.date));
  assert(w.folders[+w.target[1]].includes(w.term));
  failed(w,4);
  blocked(w,"move","report",w.target);
  blocked(w,"rename","report","Current report");
  blocked(w,"sync");
  if (seed%2) {
    ok(w,"search","No matching names");
    failed(w,1);
    ok(w,"search","REPORT");
  } else {
    ok(w,"go","bin");
    ok(w,"go","od");
    ok(w,"go","year");
    ok(w,"go",w.target.slice(0,2));
    ok(w,"go",w.target);
  }
  ok(w,"open","older");
  ok(w,"rename","older",seed%2?"Draft report":"Field report draft.docx");
  if (v===2) {
    blocked(w,"open","report");
    blocked(w,"go","bundle");
    ok(w,"restore","bundle");
  } else {
    if (v===4) assert.equal(file(w,"report").p,"history");
    ok(w,"restore","report");
  }
  w = copy(w);
  assert.equal(file(w,"report").p,w.source);
  ok(w,"go",w.source);
  ok(w,"open","report");
  failed(w,5);
  failed(w,8);
  if (seed%2) ok(w,"rename","report","Current report");
  ok(w,"go",w.target);
  if (v===6) {
    blocked(w,"move","report",w.target);
    assert(w.interrupted);
    assert.equal(file(w,"report").p,w.source);
    w = copy(w);
  }
  ok(w,"move","report",w.target);
  if (v===6) {
    failed(w,5);
    ok(w,"go",w.source);
    failed(w,5);
    ok(w,"go",w.target);
  }
  if (v===5) {
    assert.equal(w.sync,"conflict");
    blocked(w,"sync");
    ok(w,"keep");
  }
  if (!(seed%2)) ok(w,"rename","report","Field report latest.docx");
  failed(w,7);
  ok(w,"sync");
  failed(w,8);
  ok(w,"open","report");
  assert.equal(w.verified,true);
  passed(copy(w));
  return w;
}

for (let v=0;v<=6;v++) run(v,0);
const folders = driveStudio.tree().subjects.map(()=>[2,4,1,3]);
profile.driveStudio = {4:{done:true,folders}};
const saved = copy(profile);
for (let v=0;v<=6;v++) for (let seed=0;seed<4;seed++) {
  const w = run(v,seed);
  assert(w.carry);
  assert.deepEqual(w.folders,folders);
  assert.notEqual(w.folders[2],folders[2]);
  assert.deepEqual(profile,saved);
}
const w = run(0,0);
blocked(w,"rename","report","FIELD REPORT DRAFT");
blocked(w,"rename","report","report.pdf");
blocked(w,"rename","report","report/latest.docx");
blocked(w,"move","report","bin");
blocked(w,"move","report","s2t5");
blocked(w,"restore","report");
passed(w);
ok(w,"rename","report","Draft report");
failed(w,6);
failed(w,7);
failed(w,8);
ok(w,"rename","report","Latest report");
ok(w,"open","report");
ok(w,"sync");
passed(w);
ok(w,"move","report","s0t3");
failed(w,5);
failed(w,7);
failed(w,8);
ok(w,"move","report",w.target);
ok(w,"sync");
failed(w,8);
ok(w,"open","report");
passed(w);
ok(w,"move","decoy",w.target);
failed(w,6);
ok(w,"move","decoy","down");
ok(w,"move","older","down");
failed(w,3);
blocked(w,"sync");
ok(w,"move","older",w.target);
ok(w,"sync");
passed(w);
file(w,"older").text = "Edited";
failed(w,3);
file(w,"report").text = file(w,"decoy").text;
failed(w,8);
console.log("Archive rescue passed 35 cases, tree isolation, history, retry, sync and path checks.");
