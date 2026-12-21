// No browser or dependencies. Exercise the real progression and reporting code.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const context = vm.createContext({
  state: {}, structuredClone,
  pptStudio: { titles: Array.from({ length: 15 }, (_, i) => "PowerPoint task " + (i + 1)) },
  wordStudio: { titles: Array.from({ length: 15 }, (_, i) => "Word task " + (i + 1)) },
  excelStudio: { titles: Array.from({ length: 15 }, (_, i) => "Excel task " + (i + 1)) },
});
context.window = context;
const run = source => vm.runInContext(source, context);
for (const file of ["pathways.js", "skill-progress.js", "report.js"])
  run(fs.readFileSync(path.join(__dirname, "..", file), "utf8"));

const skills = context.skillProgress;
const reload = () => {
  context.state = JSON.parse(JSON.stringify(context.state));
  skills.migrate(context.state.pathways);
};
const book = () => context.progressBook();
const xp = () => run("pathwayXP(state)");
const unlocked = id => run("unlocked(" + id + ")");

for (const id of [10, 11, 12]) {
  context.state = {};
  const ledger = book();
  for (const key of run("skillOrder")) {
    if (key === id) break;
    ledger.passed[key] = true;
  }
  ledger.awards[0] = 123;
  assert.ok(unlocked(id));
  const initial = xp();
  let studio = skills.open(id);
  skills.pass(studio, 4);
  assert.equal(studio.completed, 0, "a locked task cannot skip earlier tasks");

  skills.help(studio, 12);
  assert.equal(skills.pass(studio, 12), true);
  assert.equal(skills.pass(studio, 12), false);
  assert.equal(studio.usedCoreHelp, false);
  assert.equal(studio.extensions.filter(Boolean).length, 1);
  assert.equal(studio.completed, 0);
  assert.equal(unlocked(id + 1), false);
  assert.equal(xp(), initial);

  // A repeated hint on a new example requires one more changed example,
  // even if the learner exits between help, validation and their next try.
  for (let n = 1; n <= 2; n++) {
    skills.help(studio, 0);
    reload();
    studio = skills.open(id);
    assert.equal(skills.pass(studio, 0), true);
    reload();
    studio = skills.open(id);
    assert.equal(studio.alternate[0], n % 2 === 1);
    assert.equal(studio.completed, 0);
    assert.equal(studio.retries[0], n);
    assert.equal(studio.assisted[0], false);
  }
  for (let i = 0; i < 9; i++) {
    assert.equal(skills.pass(studio, i), false);
    assert.equal(studio.completed, i + 1);
  }
  assert.equal(studio.usedCoreHelp, true);
  assert.equal(xp(), initial, "only the mission awards XP");
  book().passed[id] = true;
  const before = JSON.stringify(book());
  for (const i of [0, 3, 8, 12]) {
    skills.help(studio, i);
    skills.pass(studio, i);
  }
  assert.equal(JSON.stringify(book()), before);
  assert.ok(unlocked(id + 1));
  assert.equal(xp(), initial + 100);
  assert.equal(skills.rows(book(), id).filter(r => r.passed).length, 10);
  assert.equal(skills.rows(book(), id)[0].retries, 2);
}

// A legacy course-level pass never fabricates nine Excel results, nor
// does a legacy Word completion invent unrecorded help history.
context.state = {};
Object.assign(book(), {
  passed: { 3: true, 10: true, 11: true, 12: true }, awards: { 0: 435, 1: 1200, 2: 5678 },
  wordStudio: { completed: 3, extensions: [true, false, false, false, false, false],
    alternate: [false, false, false, true], usedCoreHelp: true },
});
reload();
assert.equal(skills.rows(book(), 11).length, 0);
assert.equal(skills.rows(book(), 12).length, 0);
assert.equal(skills.rows(book(), 10).filter(t => t.earlier).length, 4);
assert.equal(skills.open(10).retries[3], 1);
assert.equal(xp(), 400);
assert.deepEqual(book().awards, { 0: 435, 1: 1200, 2: 5678 });

// Play a one-step desktop lesson using the actual help, check and reward paths.
context.state = {};
Object.assign(context, {
  demo: false, selectTask: () => ({}), sample: [], at: () => {}, save() {}, success() {}, $: () => ({}),
  current: () => context.activity.steps[0],
  academy: {
    launch() { context.r = book().runs["0test"]; },
    finish() { book().passed[0] = true; delete book().runs["0test"]; },
  },
});
function desktop() {
  context.activity = { i: 0, k: "0test", mode: "test", steps: [{ ok: () => true }] };
  context.r = { files: [], step: 0, review: { pending: [], start: { step: 0 } } };
  context.requestSkillHelp();
  context.advancePathway();
  context.advancePathway();
}
desktop();
assert.equal(xp(), 125);
const firstPass = JSON.stringify(book().skillChecks);
assert.ok(skills.rows(book(), 0)[0].passed);
assert.equal(skills.rows(book(), 0)[0].retries, 1);
desktop();
assert.equal(firstPass, JSON.stringify(book().skillChecks));
assert.equal(xp(), 125);
context.state = {};
book().passed[0] = true;
desktop();
assert.equal(xp(), 100, "a first hint on a replay must not award practice XP");

// Rendering is read-only. Display order follows the pathway, not storage keys.
let view;
Object.assign(context, {
  document: {
    getElementById: id => id === "hub" ? { hidden: false } : null,
    createElement: () => ({
      setAttribute() {}, addEventListener() {}, querySelectorAll: () => [],
      querySelector: () => ({ focus() {} }),
    }),
    body: { append(el) { view = el; } },
  },
  dialog: {}, bridgeTasks: [], scrollTo() {}, practiceBadges: () => [],
  multiCourse: () => [{ title: "Arrange windows" }],
  esc: s => s, experience: xp, icon: () => "",
});
skills.record(5, 0, "pass");
skills.record(22, 0, "pass");
for (const id of run("skillOrder.slice(0, 10)")) book().passed[id] = true;
const excel = skills.open(11);
skills.pass(excel, 0);
skills.help(excel, 1);
skills.pass(excel, 1);
skills.pass(excel, 9);
const beforeReport = JSON.stringify(book());
context.openProgressReport();
assert.match(view.innerHTML, /05 · Downloads/);
assert.match(view.innerHTML, /11 · Microsoft Excel/);
assert.match(view.innerHTML, /21 · Productivity power user/);
assert.match(view.innerHTML, /1 of 9 core tasks · 1 of 6 optional extensions/);
assert.match(view.innerHTML, /Try “Excel task 2” in Microsoft Excel/);
assert.match(view.innerHTML, /Independent check due/);
assert.equal(JSON.stringify(book()), beforeReport);
for (let i = 1; i < 9; i++) skills.pass(excel, i);
book().passed[11] = true;
const slides = skills.open(12);
skills.pass(slides, 0);
skills.help(slides, 1);
skills.pass(slides, 1);
skills.pass(slides, 10);
reload();
context.openProgressReport();
assert.match(view.innerHTML, /12 · Microsoft PowerPoint/);
assert.match(view.innerHTML, /Try “PowerPoint task 2” in Microsoft PowerPoint/);
assert.match(view.innerHTML, /Microsoft PowerPoint<\/b> · 1 of 9 core tasks · 1 of 6 optional extensions/);
assert.match(view.innerHTML, /Microsoft Excel<\/b> · 9 of 9 core tasks/);
console.log("Shared task records, repeated help, optional work, retries, earlier credit, replay XP and reporting passed.");
