// Run with Node alone. Keep all examples fictional, including the demo phrases.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const context = vm.createContext({ window: { addEventListener() {} } });
vm.runInContext(fs.readFileSync(path.join(__dirname, "../password.js"), "utf8"), context);
const steps = [0, 1, 2].map(i => context.passwordStep(i));
function passes(phrase, variant = 0, confirm = phrase) {
  return context.passwordChecks(phrase, confirm, steps[variant].student)
    .checks.every(([ok]) => ok);
}

for (const [i, { student, objective }] of steps.entries()) {
  assert.match(objective, /at least 15 characters/);
  assert.equal(passes(student.example, i), false, "Reusing the demo is not independent practice");
  assert.ok(context.passwordChecks(student.example,student.example,student,true)
    .checks.every(([ok])=>ok), "A demonstration must satisfy its own task");
}
const boundary = "torch lime kite";
assert.equal(boundary.length, 15);
assert.ok(passes(boundary));
assert.equal(passes(boundary.slice(1)), false);
assert.equal(passes(boundary, 0, boundary.toUpperCase()), false);
assert.ok(passes("KiTeOrchard6Tree", 1));
assert.ok(passes("moon!flute6mint", 2));
assert.equal(passes(boundary, 2), false);
assert.equal(passes("moon!flute6mint", 1), false);
assert.ok(passes("Pencil!Moon3Swan"));
assert.ok(passes("PENCIL MOON SWAN"));
assert.ok(passes("cloud kitchen gumleaf"));
for (const text of [
  "PlumPie5", "ABC123!!", "Qwerty12!", "alllower", "123456789012345",
  "mCheN47!!PeachElm", "Maya!Pie7Tundra", "TreeCHEN58Basket",
  "Plum16042013!PearFlame", "Shell Tea Root 1604", "Soda Piano Milk 2013",
  "notPASSWORD4!Tuna", "QwErTyUiOp9!OakLid", "1234567890AbPinePool",
  "torch lime kite 12345", "let me in to the yard", "tea tea TEA TEA",
  "torch lime kite torch lime kite", "Pencil!Moon3Swan1111",
  "velvet otter lantern", "VelvetOtterLantern!", "velvet otter lantern1",
  "Monday Tuesday Wednesday", "Saturday Sunday Monday", "Tuba7!ReefMango1",
]) assert.equal(passes(text), false, text);

// Exercise the lesson callbacks without reading or creating a student input.
const page = { scrollTop: 0 };
const lesson = { dataset: {}, closest() { return page; }, querySelector() { return {focus(){}}; } };
const elements = new Map();
let entered = 0;
context.$ = selector => {
  if (!elements.has(selector)) elements.set(selector, { classList: { add() {} }, scrollIntoView() {} });
  return elements.get(selector);
};
context.icon = () => "";
context.demo = false;
context.clearCue = () => {};
context.teachPassphrases(lesson, () => entered++);
function choose(id) { context.$("#pwLesson" + id).onclick(); }
assert.equal(lesson.dataset.round, 0);
choose("Names");
assert.match(context.$("#pwReason").textContent, /personal clues/);
choose("Sequence");
assert.match(context.$("#pwReason").textContent, /familiar pattern/);
assert.equal(lesson.dataset.round, 0);
choose("Distinct");
assert.equal(lesson.dataset.round, 1);
choose("Reuse");
assert.match(context.$("#pwReason").textContent, /leaks/);
choose("Suffix");
assert.match(context.$("#pwReason").textContent, /new words/);
assert.equal(lesson.dataset.round, 1);
choose("Fresh");
assert.equal(lesson.dataset.round, 2);
assert.equal(entered, 0);
choose("Continue");
assert.equal(entered, 1);
console.log("Passphrase decisions, 15-character boundary, fictional profiles, patterns and all demos passed.");
