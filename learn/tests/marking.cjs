// Run with node tests/marking.cjs. Use the real workshop steps for each poll
// and mail task so retry variants have to use their own data and attachment.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const r = {};
const ctx = vm.createContext({
  window: { addEventListener() {} },
  r,
  correction: (title, message, wrong = true) => ({ title, message, wrong }),
  file: (id) => r.files.find((f) => f.id === id),
  name: (folder) => folder,
});
for (const script of ["workshops.js", "office-lab.js"])
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", script), "utf8"), ctx);

for (const variant of [0, 1, 2]) {
  for (const [test, integrated] of [[true, false], [true, true], [false, true]]) {
    const [, slide, save] = ctx.workshopSteps("slides", test, integrated, variant);
    const { values, labels, previous } = slide;
    const total = values.reduce((a, b) => a + b);
    const votes = Math.max(...values);
    const winner = labels[values.indexOf(votes)];
    const before = previous ? previous + " led before. " : "";
    const check = (expected, finding) => {
      r.work = {
        title: slide.slideTitle, insertedChart: true, finding,
        reviewedTitle: true, reviewedResults: true, editing: true,
      };
      assert.equal(slide.valid(r.work), expected, finding);
      assert.equal(save.valid(r.work), expected, finding);
    };
    check(true, before + winner + " won with " + votes + " votes.");
    check(true, before + winner + " led with " + votes + " of the " + total + " votes.");
    check(false, before + winner + " won with " + votes + " of " + (total + 1) + " votes.");
    assert.match(ctx.workshopProblem(slide), /total votes/);
    assert.ok(ctx.workshopCorrection(slide).wrong);
    check(false, before + winner + " won with " + (votes + 1) + " votes.");
    assert.ok(ctx.workshopCorrection(slide).wrong);
    check(false, before + winner + " lost with " + votes + " votes.");
    check(false, before + winner + " won with " + votes + " votes. Another club won.");
    if (previous) check(false, winner + " won with " + votes + " votes.");
    if (!integrated && !variant) {
      check(true, "Music received twelve out of twenty-four votes.");
      check(true, "With 12 votes out of 24, Music won.");
      check(true, "Music got 12 votes, the most of any club.");
      check(false, "Music received twelve out of twenty-five votes.");
      check(false, "Music led with 12 of the 24 votes. Sport won.");
      check(false, "Sport won with 12/24 votes.");
      check(false, "Music won with -12 votes.");
      check(false, "Music topped the chart with twelve.");
      assert.match(ctx.workshopCorrection(slide).message, /sentence builder/);
      assert.equal(ctx.workshopCorrection(slide).wrong, false);
    }
  }
  for (const integrated of [false, true]) {
    const [mail] = ctx.workshopSteps("email", true, integrated, variant);
    const item = integrated ? "presentation" : "report";
    const attach = mail.filename;
    const body = "Good morning, attached is my " + item + " for feedback.";
    r.files = [{ id: 1, name: attach, p: mail.place, lessonDoc: true }];
    r.work = { to: mail.address, subject: mail.subject, body, attach, attachId: 1 };
    assert.ok(mail.valid(r.work), body);
    for (const message of [
      "Hello team, I have attached my " + item + " for feedback.",
      "Hello team, I’ve attached my " + item + ". Please review it before our next lesson.",
      "Hi team, could you tell me what you think of our " + item + "?",
    ]) assert.ok(mail.valid({ ...r.work, body: message }), message);
    for (const invalid of [
      { body: "Hi team, I have attached my " + item + "." },
      { body: "Good morning, attached is my " + item + "." },
      { body: "Hello team, please review the attached photo." },
      { body: "Attached is my " + item + " for feedback." },
      { to: "another@school.example" }, { subject: "Other subject" },
      { attach: "Other.docx" }, { attachId: 2 },
    ]) assert.ok(!mail.valid({ ...r.work, ...invalid }), JSON.stringify(invalid));
    r.work.body = "Hi team, I have attached my " + item + ".";
    assert.ok(ctx.workshopCorrection(mail).wrong);
    r.work.body = "Hi team, any thoughts on this " + item + "?";
    assert.ok(!mail.valid(r.work));
    assert.match(ctx.workshopCorrection(mail).message, /Build message/);
    assert.equal(ctx.workshopCorrection(mail).wrong, false);
  }
}
console.log("Passed finding, total, earlier leader and mail checks across all 3 variants.");
