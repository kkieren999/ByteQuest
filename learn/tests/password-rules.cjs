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
  assert.ok(passes(student.example, i), "A demonstration must satisfy its own task");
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
]) assert.equal(passes(text), false, text);
console.log("Passphrase boundary, fictional profiles, patterns and all demonstrations passed.");
