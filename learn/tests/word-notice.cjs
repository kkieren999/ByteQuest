// Text, recheck and saved-state rules only. Browser suites exercise real formatting.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const sim = vm.createContext({ sample: ["Sample.docx"], esc: String, pc: {} });
for (const name of ["pathways.js", "checks.js"])
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", name), "utf8"), sim);

const documents = new Set();
for (const variant of [0, 1, 2]) {
  for (const step of [0, 1, 2]) {
    const run = { ...sim.freshPC(10), i: 10, step };
    const steps = sim.wordTasks(true);
    if (variant) {
      run.review = { pending: [{ alternate: variant === 2 }], total: 1 };
      sim.installCheck(run, steps, true);
    }
    const doc = run.files[0];
    const { title, sentence, filename } = steps[step].brief;
    documents.add(doc.content);
    assert.equal(doc.name, filename);
    assert.equal(doc.content, "Class notice\n" + sentence);
    assert.equal(doc.rich, "Class notice<div>" + sentence + "</div>");
    if (step === 0) {
      assert.equal(run.wordDraft, undefined);
      sim.pc.word = { id: 0, text: title };
      assert.equal(steps[0].ok(), false);
      assert.match(sim.reportAdvice(steps[0]), /original second line/);
      sim.pc.word.text += "\n" + sentence.toLowerCase();
      assert.equal(steps[0].ok(), false);
      sim.pc.word.text = title + "\n" + sentence;
      assert.equal(steps[0].ok(), true);
    } else if (variant) {
      assert.equal(run.wordDraft.text, title + "\n" + sentence);
      assert.equal(run.wordDraft.rich.includes("<b>"), step === 2);
      const resumed = sim.wordTasks(true);
      sim.installCheck(run, resumed, false);
      assert.deepEqual(resumed[step].brief, steps[step].brief);
    }
  }
}
assert.equal(documents.size, 3);
const legacy = { step: 2, files: [{ id: 0, name: "Fieldwork.docx" }] };
assert.equal(sim.wordTasks(true, 0, legacy)[2].brief.sentence, "We spotted a turtle.");
console.log("Word notice text, two independent examples and legacy report resume passed.");
