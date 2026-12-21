// Exercise the short written responses against the same cases as the game.
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const ctx = vm.createContext({ structuredClone, ExcelEngine: require("../excel-engine.js") });
ctx.window = ctx;
for (const filename of ["ppt-tasks.js", "challenge-data.js", "challenge-writing.js"]) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", filename), "utf8"), ctx, { filename });
}
const { ChallengeData: D, ChallengeWriting: W } = ctx;
for (let seed = 0; seed < 6; seed++) for (let variation = 0; variation <= 6; variation++) {
  const c = D.create(17, variation, seed);
  const [name, other] = c.winners;
  const rival = c.rows.find(([n]) => !c.winners.includes(n))[0];
  const yes = text => assert.ok(W.statement(c, text), text);
  const no = text => assert.ok(!W.statement(c, text), text);
  if (other) {
    yes(name + " and " + other + " tied on " + c.total + " votes. Let's hold a run-off.");
    yes("Offer both " + name + " and " + other + " as they are equal on " + c.total + " votes.");
    no(name + " and " + other + " tied on " + c.total + " votes.");
    no(name + " and " + rival + " tied on " + c.total + " votes. Vote again.");
    no(name + " and " + other + " tied on " + (c.total - 1) + " votes. Vote again.");
  } else {
    yes("I recommend " + name + " because it led with " + c.total + " votes.");
    yes("My choice is " + name + ". It got " + c.total + " votes.");
    yes("With " + c.total + " votes, " + name + " is our top choice.");
    yes("I think we should choose " + name + " as it got the most votes (" + c.total + ").");
    no("I recommend " + rival + " even though " + name + " got " + c.total + " votes.");
    no("I recommend " + name + " because " + rival + " got " + c.total + " votes.");
    no("I recommend " + name + " with " + c.total + " votes, but I recommend " + rival + ".");
    no("I don't recommend " + name + ". It got " + c.total + " votes.");
    no("I recommend " + name + " with " + c.total + " votes. Avoid " + name + ".");
    for (const number of [c.total - 1, -c.total, c.total + ".5", "1." + c.total, 10 * c.total])
      no("I suggest " + name + " with " + number + " votes.");
    assert.ok(W.description(c, name + " had the most votes with " + c.total + " votes."));
    assert.ok(!W.description(c, rival + " led with " + c.total + " votes."));
    assert.ok(!W.description(c, name + " led with " + (c.total - 1) + " votes."));
    assert.ok(!W.description(c, name + " " + c.total + " votes."));
  }
  const s = D.create(19, variation, seed);
  const old = s.oldWinner, current = s.winners[0], same = old === current;
  const line = "Originally " + old + " led with " + s.oldTotal + " points. Now " + current + " wins with " + s.total + " points. ";
  const verdict = same ? "The winner stayed the same." : "The winner changed.";
  assert.ok(W.statement(s, line + verdict), line + verdict);
  assert.ok(!W.statement(s, line + (same ? "The winner changed." : "The winner did not change.")));
  assert.ok(!W.statement(s, line.replace(s.oldTotal, s.oldTotal + 1) + verdict));
  assert.ok(!W.statement(s, line.replace(s.total, "-" + s.total) + verdict));
  assert.ok(!W.statement(s, line.replace(current, s.rows.find(([n]) => n !== current && n !== old)[0]) + verdict));
  assert.ok(!W.statement(s, current + " won with " + s.total + " points. " + verdict));
  if (same) {
    const brief = old + " had " + s.oldTotal + " points and still won with " + s.total + " points.";
    assert.ok(W.statement(s, brief), brief);
    assert.ok(W.statement(s, line + "The winner didn't change."));
  } else {
    assert.ok(!W.statement(s, line.replace("wins", "didn't win") + verdict));
    assert.ok(!W.statement(s, line.replace("Originally", "Now").replace("Now " + current, "Originally " + current) + verdict));
  }
}
const mail = (body, subject = "Wellbeing Day proposal") => W.mail(D.create(17), { subject, body });
const message = "Hello, please see my attached slides for Wellbeing Day. Thank you.";
assert.ok(mail(message));
assert.ok(mail("Dear Student Council, could you please review my presentation?", "Well-being Day"));
assert.ok(mail("Good morning, here are the slides with our survey results."));
assert.ok(!mail(message, "Hi"));
assert.ok(!mail("Please see my Wellbeing Day slides."));
assert.ok(!mail("Hello, please review my Wellbeing Day spreadsheet."));
assert.ok(!mail("Hi, don't open my slides for Wellbeing Day."));
assert.ok(!mail("Hi slides"));
console.log("Passed challenge writing checks for recommendations, ties, chart descriptions, changed and unchanged results and email.");
