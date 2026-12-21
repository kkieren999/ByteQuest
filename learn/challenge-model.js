// Each challenge owns its draft files. One accepted save replaces the current
// file and retains at most one earlier chart for comparison in PowerPoint.
window.ChallengeModel = (() => {
  const data = ChallengeData, writing = ChallengeWriting;
  const clone = v => structuredClone(v);
  const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
  const folder = "Health and PE / Term 3";
  const variations = {
    17: ["Wellbeing Day", "Pitch to students", "Share a view-only link", "Settle a tie", "Include late votes", "Describe the chart", "Give a one-minute pitch"],
    19: ["House sports", "Missing event", "Double counting", "Genuine outlier", "Old chart", "Share of all points", "Same winner"],
  };
  const criteria = {
    17: ["Interpret the brief", "Use the latest counts", "Calculate with formulas", "Chart the votes",
      "File the workbook", "Use the current chart", "Recommend with evidence", "Prepare the email", "Deliver safely"],
    19: ["Choose the official scores", "Record the announcement", "Compare event scores", "Check formula ranges",
      "Identify the cause", "Save a valid repair", "Reconcile the points", "Update the chart", "Explain the impact"],
  };
  const destination = c => c.variation === 1 ? ["Student council","council@school.example"] :
    ["Year coordinator","coordinator@school.example"];
  const access = c => c.variation === 2 ? "view" : "attachment";

  function start(c, retries=0) {
    const sports = c.id === 19;
    const chart = PptTasks.slide("evidence", sports ? "House scores" : "Wellbeing Day votes");
    const message = PptTasks.slide("action", sports ? "Results update" : "Our recommendation");
    if (sports) {
      chart.chart = clone(c.stale);
      message.text = c.oldWinner+" won with "+c.oldTotal+" points.";
    }
    return {
      seed:c.seed, retries, started:false, helped:false, source:"", old:"", score:"", cause:"", subtotal:"",
      folder:"", book:clone(c.book), saved:null, version:0, earlier:sports?clone(c.stale):null,
      deck:{brand:sports?"HOUSE SPORTS":"WELLBEING DAY",theme:sports?"ocean":"plum",size:28,slides:[chart,message]},
      savedDeck:null,deckVersion:0,draft:null,sent:null,spoke:false,
    };
  }
  function sources(c,w) {
    const current=data.snapshot(c,w.saved,w.version);
    return current ? [current,...(w.earlier?[{...clone(w.earlier),label:"Earlier"}]:[])] : [];
  }
  function saveBook(c,w,book) {
    if (!same(w.saved,book) || (c.id===17 && w.savedFolder!==w.folder)) {
      w.earlier = data.snapshot(c,w.saved,w.version) || w.earlier;
      w.version++;
    }
    w.saved = clone(book);
    w.book = clone(book);
    w.savedFolder = w.folder;
  }
  function saveSlides(w,deck) {
    if (!same(w.savedDeck,deck)) {
      w.deckVersion++;
      w.spoke=false;
    }
    w.savedDeck=clone(deck);
    w.deck=clone(deck);
  }
  function initial(c,w) {
    if (w.source !== "latest") return "Check the dates and use the latest signed record.";
    if (c.id===17) return w.folder ? "" : "Choose where the workbook will be filed in OneDrive.";
    if (w.old!==c.oldWinner || Number(w.score)!==c.oldTotal)
      return "Record the house and points from the original announcement before investigating.";
    return "";
  }

  // Validation looks only at the current set of saved artefacts, never clicks
  // or results carried over from a different attempt.
  function assess(c,w) {
    const sports=c.id===19, v=c.variation;
    const checked=data.check(c,w.saved);
    const {inputs,formulas,chart,extra}=checked;
    const bookReady=!!w.saved && same(w.book,w.saved);
    const slides=w.savedDeck?.slides || [];
    const [evidence,action]=slides;
    const layout=slides.length===2 && evidence.layout==="evidence" && action.layout==="action" &&
      slides.every(s=>s.title.trim()) && w.savedDeck.theme!=="mist" && w.savedDeck.size>=28;
    const deckReady=!!w.savedDeck && same(w.deck,w.savedDeck);
    const current=PptSource.same(evidence?.chart, sources(c,w)[0]);
    const chartIssue=!deckReady ? "Save the latest presentation in PowerPoint." :
      !layout ? "Keep two titled, readable slides. Use Chart first, then Text and picture. Choose Ocean or Plum and at least 28 pt." :
      !current ? "The chart on slide 1 is missing or out of date. Use the latest saved Excel chart and save the slides again." : "";
    const claim=writing.statement(c,action?.text || "");
    const formulaIssue="Use a formula in each row of column D that counts both inputs exactly once.";
    const chartAdvice="Use a named column or bar chart of all five "+(sports?"house points.":"vote totals.")+" Leave out summary rows.";
    const savedIssue="Save your latest workbook in Excel.";
    const resolved=w.started && !initial(c,w);
    const checks=sports ? [
      [w.started && w.source==="latest","Use the signed score sheet."],
      [resolved,"Record the original house and points."],
      [inputs,"Match both event scores to the official sheet for each house. Keep genuine high scores."],
      [formulas,formulaIssue],
      [w.cause===c.cause,"Check whether the first mismatch is in a score, a formula or the slide chart."],
      [bookReady && inputs && formulas && extra,!bookReady?savedIssue:!extra?
        "Calculate every house’s share in column E with a fixed reference to D7 and percentage formatting.":
        "Repair the cause in Excel without changing valid scores."],
      [Number(w.subtotal)===c.subtotal,"Cross-check the grand total by adding both events for all five houses."],
      [chart && !chartIssue,!chart?chartAdvice:chartIssue],
      [claim,"On slide 2, give the announced house and points, then the verified house and points. State whether the winner changed."],
    ] : [
      [resolved,"Check the selected record and the brief."],
      [inputs,"Check each class count against the final record. Keep each vote with its activity."],
      [formulas,formulaIssue],
      [chart,chartAdvice],
      [bookReady && w.folder===folder && w.savedFolder===folder,!bookReady?savedIssue:"Save the workbook in OneDrive → 2026 → Health and PE → Term 3."],
      [!chartIssue,chartIssue],
      [claim && (v!==5 || writing.description(c,evidence?.notes)) && (v!==6 || w.spoke),
        !claim ? (v===3?"Name both tied activities, their votes and a fair next step, such as a run-off.":
        "On slide 2, recommend the leading activity and give its exact number of votes.") :
        v===5?"Describe the leading result and vote count in the first slide’s speaker notes.":"Give your one-minute pitch and confirm you have presented it."],
      [recipient(c,w.sent) && writing.mail(c,w.sent||{}),
        "Send a message to the "+destination(c)[0].toLowerCase()+" only. Put Wellbeing Day in the subject, greet the reader and explain why you sent the slides."],
      [delivered(c,w), "Send the current saved presentation only, using "+(v===2?"a recipients-only viewing link.":"an attached copy.")+" Reattach and resend after any change."],
    ];
    return checks.map(([pass,message],i)=>({name:criteria[c.id][i],pass:!!pass,message}));
  }
  function recipient(c,email) {
    return email?.to?.trim().toLowerCase()===destination(c)[1] && !email.cc?.trim() && !email.bcc?.trim();
  }
  function delivered(c,w) {
    const f=w.sent?.attachment;
    return !!w.savedDeck && recipient(c,w.sent) && f?.name===c.deckName &&
      f.version===w.deckVersion && f.access===access(c);
  }
  function evidence(ledger,id) {
    if (!ledger) return [];
    return [...criteria[id],...variations[id].slice(1)].map((name,i)=>{
      const n=i<9?0:i-8;
      const result=ledger.credit?.[n], run=ledger.runs?.[n];
      return {name,optional:n>0,passed:!!result,helped:!!(!result && run?.helped),
        retries:result?.retries ?? run?.retries ?? 0};
    });
  }
  return {start, initial, assess, sources, saveBook, saveSlides, same, destination, access,
    folder, variations, criteria, delivered, evidence};
})();
