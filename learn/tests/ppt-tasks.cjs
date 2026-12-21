// Run from learn with node tests/ppt-tasks.cjs. Use the actual Excel workbook,
// chart snapshots and PowerPoint marking code, without a DOM or seeded points.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ctx = vm.createContext({
  state: {}, structuredClone, ExcelEngine: require("../excel-engine.js"),
});
ctx.window = ctx;
for (const filename of ["excel-tasks.js", "ppt-source.js", "ppt-tasks.js"]) {
  const code = fs.readFileSync(path.join(__dirname, "..", filename), "utf8");
  vm.runInContext(code, ctx, { filename });
}
const { ExcelTasks, PptSource: S, PptTasks: T } = ctx;
assert.equal(T.titles.length, 15);
const copy = value => JSON.parse(JSON.stringify(value));
const claim = (leader, count) => `We recommend ${leader} because it received ${count} votes.`;

function solve(n, alt, pair, prior = null) {
  const [source, earlier] = pair;
  const label = [alt ? "Retry" : "Main", n+1, T.titles[n]].join(" · ");
  const before = JSON.stringify({ pair, prior });
  const { goal, hint, steps } = T.task(n, alt, source);
  for (const line of [goal, hint, steps]) {
    assert.match(line, /\S/, label + " missing instruction");
    assert.doesNotMatch(line, /undefined|\[object Object\]/, label + " incomplete instruction");
  }
  const deck = T.start(n, alt, source, prior);
  const work = { deck, seen: [], saved: null, followed: false };
  const slides = deck.slides;
  const reset = copy(deck);
  if (prior) assert.equal(slides[0].notes, "A student note", label + " lost the previous slide");
  function check(attempt, violation) {
    const snapshot = JSON.stringify(attempt);
    const problem = T.issue(n, alt, source, attempt);
    if (violation) assert.match(problem || "", /\S/, label + " accepted " + violation);
    else assert.ok(!problem, label + " failed. " + problem);
    assert.equal(JSON.stringify(attempt), snapshot, label + " marking changed the deck");
  }
  function reject(violation, edit) {
    const trial = copy(work);
    edit(trial.deck.slides, trial.deck, trial);
    check(trial, violation);
  }
  check(work, "the original unedited task");

  switch (n) {
    case 0:
      deck.audience = alt ? "students" : "school";
      deck.purpose = alt ? "invite" : "propose";
      slides[0].title = alt ? "Which club would you join at lunch?" : "Which lunchtime club should we run?";
      reject("an audience mismatch", (_, d) => d.audience = alt ? "school" : "students");
      reject("a missing purpose", (_, d) => d.purpose = "");
      reject("an unchanged title", s => s[0].title = "Lunchtime clubs");
      break;
    case 1:
      for (const [layout, title] of [
        ["evidence", alt ? "Student choice" : "Club votes"],
        ["action", alt ? "Join a club" : "Our recommendation"],
      ]) slides.push({ layout, title, text: "", notes: "", order: ["title", "text", "picture"],
        shapes: [], image: null, chart: null, link: null });
      reject("a duplicate title layout", s => s[2].layout = "title");
      reject("a blank chart heading", s => s[1].title = "   ");
      break;
    case 2: {
      const i = alt ? 0 : 1;
      [slides[i], slides[i+1]] = [slides[i+1], slides[i]];
      reject("a fourth slide", s => s.push(copy(s[2])));
      reject("the wrong order", s => s.reverse());
      break;
    }
    case 3:
      slides[2].text = alt ? "Try a club at lunch\nBring a friend" : "Meet at lunch\nInvite Year 7 students";
      reject("a single point", s => s[2].text = "Meet at lunch");
      reject("missing the second idea", s => s[2].text = "Meet at lunch\nBring a sandwich");
      reject("a wall of text", s => s[2].text += " for a wonderful exciting club open to everyone every day");
      break;
    case 4:
      deck.theme = alt ? "plum" : "ocean";
      deck.size = alt ? 32 : 28;
      reject("small text", (_, d) => d.size = 14);
      reject("low contrast", (_, d) => d.theme = "mist");
      break;
    case 5:
      slides[2].image = alt
        ? { key: "sport", alt: "A basketball above a hoop.", size: 40, crop: "original" }
        : { key: "lunch", alt: "An apple and sandwich on a picnic blanket.", size: 36, crop: "original" };
      reject("no alt text", s => s[2].image.alt = "");
      reject("unrelated alt text", s => s[2].image.alt = "The colour of the sky today.");
      reject("oversized picture", s => s[2].image.size = 65);
      break;
    case 6:
      slides[1].chart = copy(source);
      reject("an earlier chart", s => s[1].chart = copy(earlier));
      reject("the wrong version", s => s[1].chart.version--);
      reject("swapped labels", s => s[1].chart.labels.reverse());
      reject("a changed count", s => s[1].chart.values[4]++);
      reject("a chart on the wrong slide", s => [s[1], s[2]] = [s[2], s[1]]);
      break;
    case 7:
      slides[2].text = claim(source.winner, source.votes);
      reject("the old leader with the same vote count", s => s[2].text = claim(earlier.winner, source.votes));
      reject("a wrong vote count", s => s[2].text = claim(source.winner, source.votes + 1));
      reject("the right digits inside a larger number", s => s[2].text = claim(source.winner, 10 * source.votes));
      reject("a missing chart", s => s[1].chart = null);
      break;
    case 8:
      work.seen = [0, 1, 2];
      slides[1].title = alt ? "Student choice" : "Club votes";
      work.saved = copy(deck);
      reject("skipping the chart slide", (_, d, w) => w.seen = [0, 2]);
      reject("no save", (_, d, w) => w.saved = null);
      reject("a save made before fixing the title", (_, d, w) => w.saved.slides[1].title = reset.slides[1].title);
      reject("the typo in a saved copy", (s, d, w) => {
        s[1].title = reset.slides[1].title;
        w.saved = copy(d);
      });
      break;
    case 9:
      slides[1].notes = `Explain how ${source.winner} received ${source.votes} votes across both classes.`;
      reject("notes without the count", s => s[1].notes = source.winner + " was the most popular choice by far.");
      break;
    case 10:
      slides[2].order = alt ? ["title", "picture", "text"] : ["title", "text", "picture"];
      reject("a missing object", s => s[2].order.pop());
      break;
    case 11:
      slides[2].shapes.forEach((shape, i) => Object.assign(shape, { x: 70 + 300*i, y: 205 }));
      reject("uneven gaps", s => s[2].shapes[1].x += 40);
      reject("an off-centre box", s => s[2].shapes[1].y += 40);
      break;
    case 12:
      slides[2].image.crop = alt ? "wide" : "square";
      reject("the wrong crop", s => s[2].image.crop = alt ? "square" : "wide");
      reject("a changed image width", s => s[2].image.size = 54);
      break;
    case 13:
      slides[2].shapes = (alt ? ["Ask", "Vote", "Launch"] : ["Survey", "Compare", "Decide"])
        .map((text, i) => ({ text, x: 70 + 300*i, y: 205, w: 220, h: 110 }));
      reject("an unlabelled shape", s => s[2].shapes[1].text = "");
      reject("the process backwards", s => s[2].shapes.forEach(shape => shape.x = 740 - shape.x));
      break;
    case 14:
      slides[0].link = { target: alt ? 2 : 1, label: alt ? "Read the recommendation" : "See the votes" };
      work.followed = true;
      reject("no link test", (_, d, w) => w.followed = false);
      reject("a wrong destination", s => s[0].link.target = 0);
      reject("an unlabelled link", s => s[0].link.label = "");
      break;
  }

  check(work);
  check(copy(work)); // The same attempt must still pass after a JSON round trip.
  assert.deepEqual(copy(T.start(n, alt, source, prior)), reset, label + " reset kept edits");
  assert.equal(JSON.stringify({ pair, prior }), before, label + " changed its source or checkpoint");
  return deck;
}

for (const alt of [false, true]) {
  const pair = S.list(alt);
  assert.notEqual(pair[0].winner, pair[1].winner);
  for (let n = 0; n < 15; n++) solve(n, alt, pair);
}

// The normal route must stay solvable when students carry the same deck
// through each checkpoint instead of using the teacher preview jumps.
function core(pair) {
  let deck = null;
  for (let n = 0; n < 9; n++) {
    deck = solve(n, false, pair, deck);
    if (!n) deck.slides[0].notes = "A student note";
  }
  return copy(deck);
}

// Change a real workbook twice. Both versions have the same name. The older
// one has the same leader as the sample. The new leader is in the last row.
const workbook = ExcelTasks.start(8, false);
workbook.cells.B2 = "6";
workbook.cells.B3 = "6";
workbook.chart.type = "bar";
const initial = S.versioned({ name:"Club votes.xlsx", workbook, modified:1000 });
ctx.state.pathways = { shelf: { 11: [initial] } };
const pair = S.list();
assert.equal(pair[0].sample, false);
assert.equal(pair[0].winner, "Music");
const deck = core(pair);
const corrected = copy(workbook);
corrected.cells.C6 = "17";
const saved = S.versioned({ name:initial.name, workbook:corrected, modified:2000 }, initial);
ctx.state.pathways.shelf[11] = [saved];
const [source, previous] = S.list();
assert.equal(source.winner, "Chess");
assert.equal(source.votes, 21);
assert.ok(S.same(pair[0], previous));
assert.ok(T.validate(deck, source), "A deck linked to the old workbook must be out of date.");
const refreshed = copy(deck);
refreshed.slides[1].chart = copy(source);
assert.ok(T.validate(refreshed, source), "Updating the chart alone cannot make the old claim true.");
refreshed.slides[2].text = claim(source.winner, source.votes);
assert.ok(!T.validate(refreshed, source), "The corrected chart and recommendation should agree.");
for (const [reason, change] of [
  ["a stale version", s => s[1].chart.version--],
  ["a different winner", s => s[2].text = claim(previous.winner, source.votes)],
  ["a wrong number", s => s[2].text = claim(source.winner, source.votes - 1)],
  ["a different chart range", s => s[1].chart.ranges[1] = "D2:D7"],
  ["a missing slide", s => s.pop()],
]) {
  const broken = copy(refreshed);
  change(broken.slides);
  assert.ok(T.validate(broken, source), "The final check accepted " + reason);
}
assert.deepEqual(copy(core(S.list())), refreshed);

// Distinguish the club being recommended from a rival mentioned in a comparison.
// The displayed number needs to belong to the leader, even with the same filename.
for (const text of [
  "We should run Music. It got 12 votes.",
  "Music received 12 votes so we should choose it.",
  "With 12 votes, Music is the club I recommend.",
  "Sport received 11 votes. Music received 12 votes. We should run it.",
  "I suggest Music over Sport because it got 12 votes.",
  "Choose Music with 12 votes, ahead of Sport with 11 votes.",
  "We recommend Music with 12 votes compared with 11 votes for Sport.",
]) assert.equal(T.claim(text, pair[0]), true, text);
for (const text of [
  "I recommend Sport even though Music got 12 votes.",
  "I recommend Music because Sport received 12 votes.",
  "We should run Music because 12 votes went to Sport.",
  "Music received 12 votes, so we should choose Sport.",
  "I do not recommend Music. It got 12 votes.",
  "I recommend Music. It received votes.",
  "The winner was Music with 12 votes.",
  ...["-12", "−12", "1.12", "120", "112", "12.5"].map(value => claim("Music", value)),
]) assert.equal(T.claim(text, pair[0]), false, text);
const custom = { ...pair[0], labels: ["Art", "Art Café (R+B)", "Sport", "Music", "Chess"], winner: "Art Café (R+B)" };
assert.equal(T.claim("I propose Art Café (R+B) with 12 votes.".normalize("NFD"), custom), true);
assert.equal(T.claim("Choose Art because Art Café (R+B) got 12 votes.", custom), false);
console.log("Passed PowerPoint marking for all 15 skills, both datasets, saved decks and a changed Excel winner.");
