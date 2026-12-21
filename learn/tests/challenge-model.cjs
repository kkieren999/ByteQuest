// Run the two challenges without any DOM or mocked validators. Verify that
// a single attempt must reconcile the actual saved files and sent item.
const assert = require("node:assert/strict");
global.window = global;
for (const file of ["excel-engine", "ppt-source", "ppt-tasks", "challenge-data",
  "challenge-writing", "challenge-model"]) require("../" + file + ".js");
const M = ChallengeModel, create = ChallengeData.create;
const copy = value => JSON.parse(JSON.stringify(value));

function complete(c) {
  const w = M.start(c), sport = c.id === 19, v = c.variation;
  assert(M.initial(c,w));
  assert.deepEqual(M.sources(c,w), []);
  assert(M.assess(c,w).every(row => !row.pass));
  w.source = "latest";
  if (sport) {
    w.old = c.oldWinner;
    w.score = String(c.oldTotal);
    w.cause = c.cause;
    w.subtotal = String(c.rows.reduce((sum, [,a,b]) => sum+a+b, 0));
  } else w.folder = "Health and PE / Term 3";
  assert.equal(M.initial(c,w),"");
  w.started = true;

  const b = w.book;
  for (const [i, [,a,n]] of c.rows.entries()) {
    const r = i+2;
    b.cells["B"+r] = String(a);
    b.cells["C"+r] = String(n);
    if (ExcelEngine.value(b,"D"+r) !== a+n) b.cells["D"+r] = "=B"+r+"+C"+r;
    if (sport && v === 5) {
      b.cells["E"+r] = "=D"+r+"/$D$7";
      b.formats["E"+r] = { format: "percent" };
    }
  }
  if (!sport) b.chart = { type:"column", title:"Wellbeing Day votes", labels:"A2:A6", values:"D2:D6" };
  M.saveBook(c,w,b);
  assert.notEqual(b.cells,w.saved.cells);
  assert.notEqual(w.saved.cells,w.book.cells);
  M.saveBook(c,w,copy(w.book));
  assert.equal(w.version,1);
  const chart = M.sources(c,w)[0];
  assert.equal(chart.votes,c.total);
  assert.equal(chart.total,c.subtotal);
  w.deck.slides[0].chart = chart;
  const name = c.winners[0];
  if (sport) {
    const result = c.oldWinner === name ? "stayed the same" : "changed";
    w.deck.slides[1].text = c.oldWinner+" led with "+c.oldTotal+" points. Now "+name+
      " wins with "+c.total+" points. The winner "+result+".";
  } else {
    w.deck.slides[1].text = v === 3 ? c.winners.join(" and ")+" tied on "+c.total+" votes. Hold a run-off." :
      "I recommend "+name+" because it led with "+c.total+" votes.";
    if (v === 5) w.deck.slides[0].notes = name+" received the most votes with "+c.total+" votes.";
  }
  M.saveSlides(w,w.deck);
  assert.notEqual(w.deck.slides[0].chart.values,w.savedDeck.slides[0].chart.values);
  if (!sport && v === 6) w.spoke = true;
  M.saveSlides(w,copy(w.deck));
  assert.equal(w.deckVersion,1);
  if (!sport) w.sent = {
    to:v === 1 ? "council@school.example" : "coordinator@school.example",
    subject:"Wellbeing Day proposal", body:"Hello, please review these slides for Wellbeing Day.",
    attachment:{name:c.deckName, version:w.deckVersion, access:v === 2 ? "view" : "attachment"},
  };
  return w;
}

function pass(c,w) {
  const report = M.assess(c,w);
  assert.equal(report.length,9);
  assert.deepEqual(report.filter(row => !row.pass), [], [c.id,c.variation,c.seed].join("/"));
}
for (const id of [17,19]) for (let v=0; v<=6; v++) for (let seed=0; seed<6; seed++) {
  const c = create(id,v,seed), w = complete(c);
  pass(c,copy(w));
  assert.deepEqual(w,copy(w));
}

function reject(c,index,change) {
  const w = complete(c);
  change(w);
  const result = M.assess(c,w)[index];
  assert.equal(result.pass,false,"Should fail "+result.name);
  assert(result.message);
}
const pitch = create(17), sport = create(19);
for (const c of [pitch,sport]) {
  const chart = c.id === 17 ? 5 : 7;
  reject(c,0,w => { w.source = "earlier"; });
  reject(c,c.id === 17 ? 4 : 5,w => { w.book.cells.B2 = "0"; });
  reject(c,chart,w => { w.deck.slides[0].title = "Unsaved"; });
  reject(c,chart,w => {
    w.deck.slides[0].chart.values[0]++;
    M.saveSlides(w,w.deck);
  });
  reject(c,chart,w => {
    const other = create(c.id,0,1);
    w.deck.slides[0].chart = M.sources(other,complete(other))[0];
    M.saveSlides(w,w.deck);
  });
  reject(c,chart,w => { w.deck.theme = "mist"; M.saveSlides(w,w.deck); });
  reject(c,chart,w => { w.deck.slides.reverse(); M.saveSlides(w,w.deck); });
  // The values can stay the same after an edit. The version must still match.
  const w = complete(c);
  w.book.chart.type = "bar";
  M.saveBook(c,w,w.book);
  const [current,prior] = M.sources(c,w);
  assert.equal(current.version,2);
  assert.equal(prior.version,1);
  assert.equal(M.assess(c,w)[chart].pass,false);
  w.deck.slides[0].chart = current;
  M.saveSlides(w,w.deck);
  if (c === pitch) {
    assert.equal(M.assess(c,w)[8].pass,false);
    w.sent.attachment.version = w.deckVersion;
  }
  pass(c,w);
  prior.values[0]++;
  assert.notEqual(w.earlier.values[0],prior.values[0]);
}

reject(pitch,4,w => { w.folder = "Health and PE / Term 2"; });
reject(pitch,4,w => { w.savedFolder = "Maths / Term 3"; });
reject(pitch,7,w => { w.sent.subject = "Hello"; });
for (const key of ["to","cc","bcc"]) reject(pitch,8,w => { w.sent[key] = "council@school.example"; });
reject(pitch,8,w => { w.sent.attachment.name = pitch.bookName; });
reject(pitch,8,w => { w.sent.attachment = null; });
reject(pitch,8,w => { w.draft = w.sent; w.sent = null; });
for (const access of ["view","edit","public"]) reject(pitch,8,w => { w.sent.attachment.access = access; });
for (const access of ["attachment","edit","public"]) reject(create(17,2),8,w => { w.sent.attachment.access = access; });
reject(create(17,1),7,w => { w.sent.to = "coordinator@school.example"; });
reject(create(17,3),6,w => { w.deck.slides[1].text = "They tied. Vote again."; M.saveSlides(w,w.deck); });
const late = create(17,4);
reject(late,1,w => {
  late.earlier.forEach(([,a,b],i) => Object.assign(w.book.cells,{["B"+(i+2)]:String(a),["C"+(i+2)]:String(b)}));
  M.saveBook(late,w,w.book);
});
reject(create(17,5),6,w => { w.deck.slides[0].notes = ""; M.saveSlides(w,w.deck); });
reject(create(17,6),6,w => { w.deck.slides[1].title = "Revised pitch"; M.saveSlides(w,w.deck); });

reject(sport,1,w => { w.old = sport.winners[0]; });
reject(sport,1,w => { w.score = "0"; });
reject(sport,2,w => { M.saveBook(sport,w,sport.book); });
reject(sport,3,w => { w.book.cells.D2 = String(sport.total); M.saveBook(sport,w,w.book); });
reject(sport,4,w => { w.cause = "chart"; });
reject(sport,6,w => { w.subtotal = String(sport.subtotal-5); });
reject(sport,7,w => { w.deck.slides[0].chart = sport.stale; M.saveSlides(w,w.deck); });
reject(sport,8,w => { w.deck.slides[1].text = sport.oldWinner+" won with "+sport.oldTotal+" points."; M.saveSlides(w,w.deck); });
const pct = create(19,5);
reject(pct,5,w => { w.book.cells.E2 = "=D2/D7"; M.saveBook(pct,w,w.book); });
const records = M.evidence({credit:{0:{retries:1},2:{retries:0}},runs:{1:{helped:true}}},17);
assert.equal(records.length,15);
assert(records.slice(0,9).every(r => r.passed && !r.optional && r.retries===1));
assert(records[9].helped && !records[9].passed && records[10].passed);
assert(records.slice(9).every(r => r.optional));
console.log("Connected checks passed across 84 cases, including unsaved work, stale files, wrong recipients and optional requirements.");
