// Check recommendations against real progress records without a browser.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const names = value => Array.from({length:15}, (_,i) => value+" "+(i+1));
let opened;
const context = vm.createContext({
  state: {}, 
  academy: {choose:id=>opened=id, basics:()=>opened="basics"},
  bridgeTasks: [{id:"focus",i:9}, {id:"access",i:9}, {id:"snip",i:2}],
  wordStudio: {titles:names("Word")},
  excelStudio: {titles:names("Excel"), open:(extension,core)=>opened={extension,core}},
  pptStudio: {titles:names("Slides")},
  ResearchDesk: {titles:names("Research")}, MailDesk:{}, SafetyDesk:{}, FixDesk:{},
  WorkflowModel: {titles:names("Workflow")},
  ArchiveModel: {criteria:names("Criterion").slice(0,9), variations:names("Task").slice(0,7)},
});
context.window=context;
const run = code => vm.runInContext(code, context);
for(const file of ["icons","pathways","skill-progress","project-studio","learning-insights"])
  run(fs.readFileSync(path.join(__dirname,"..",file+".js"),"utf8"));
const {practise,summary}=context.learningInsights;
const book=context.progressBook();
const snapshot=()=>{
  const before=JSON.stringify(book);
  const data=summary();
  assert.equal(JSON.stringify(book),before);
  const items=data.recommendations;
  assert.ok(items.length>0 && items.length<=3);
  assert.equal(new Set(items.map(r=>r.title)).size,items.length);
  assert.ok(items.every(item=>run("Object.hasOwn(icons,"+JSON.stringify(item.icon)+")")));
  return data;
};
assert.equal(snapshot().checks,0);
assert.equal(snapshot().recommendations[1].title,"Laptop basics");
practise(1);
assert.equal(opened,0);
practise(0);
assert.equal(opened,"basics");
practise(-1);
practise(99);
assert.equal(opened,"basics");

// Legacy credit never invents help history or independent checks.
for(const id of run("skillOrder.slice(0,10)"))book.passed[id]=true;
book.awards[0]=1;
book.wordStudio={completed:9};
context.skillProgress.migrate(book);
assert.equal(snapshot().checks,0);
book.bridge={focus:{passed:true,variant:1},access:{passed:true},snip:{passed:true}};
assert.equal(snapshot().checks,3,"count shared setup tasks only once");
assert.equal(snapshot().afterPractice,1);
const excel=context.skillProgress.open(11);
context.skillProgress.pass(excel,0);
context.skillProgress.help(excel,1);
assert.equal(snapshot().checks,4);
assert.equal(snapshot().recommendations[0].title,"Excel 2");
context.skillProgress.pass(excel,1);
assert.match(snapshot().recommendations[0].why,/on your own/);
practise(0);
assert.deepEqual(opened,{extension:null,core:1});
context.skillProgress.pass(excel,1);
assert.equal(snapshot().checks,5);
assert.equal(snapshot().afterPractice,2);
assert.equal(snapshot().recommendations[0].action,"Practise");

// Unfinished work in a locked mission cannot be launched. A pending
// independent check takes priority as soon as the real mission unlocks.
book.projects={13:{runs:{0:{retries:1}},credit:{},seeds:{}}};
assert.doesNotMatch(JSON.stringify(snapshot()),/Research/);
book.passed[11]=book.passed[12]=true;
context.projectStudio.open=(id,n)=>opened={id,n};
assert.equal(snapshot().recommendations[0].title,"Research 1");
practise(0);
assert.deepEqual(opened,{id:13,n:0});
book.projects[13].credit[0]={retries:1};
assert.equal(snapshot().checks,6);
assert.equal(snapshot().afterPractice,3);
assert.equal(snapshot().recommendations[0].title,"Research 1");
book.projects[18]={runs:{},credit:{0:{retries:1}},seeds:{}};
assert.equal(snapshot().checks,15,"one result per passed criterion");
assert.equal(snapshot().afterPractice,12);
console.log("Local checks, recommendations, earlier credit, guided retries and locks passed.");
