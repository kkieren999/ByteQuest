// One summary per local profile. Read the same evidence as the student report.
// Do not infer first attempts, time spent, or results from old mission credit.
window.learningInsights = (() => {
  const colours = {4:"blue", 5:"blue", 10:"blue", 11:"green", 12:"peach", 13:"violet",
    14:"blue", 15:"mint", 16:"gold", 17:"violet", 18:"peach", 19:"green"};
  function review() {
    const book = progressBook();
    let checks = 0, afterPractice = 0;
    const offers = [];
    const add = (rank, key, title, why, icon, colour, action, open) =>
      offers.push({rank, key, view:{title, why, icon, colour, action}, open});
    const count = row => {
      if (row?.passed && !row.earlier) {
        checks++;
        if (row.helped || row.retries) afterPractice++;
      }
    };
    // Focus and readability already appear in the efficient workflows rows.
    for (const task of window.bridgeTasks || []) {
      if (task.i !== 9) count(book.bridge?.[task.id]);
    }
    const bridge = window.nextBridgeTask?.();
    if (bridge) {
      const record = book.bridge?.[bridge.id];
      add(0, bridge.i, bridge.title, catalogue[bridge.i][0]+" · "+
        (record?.variant ? "Try a fresh example." : "Practise before your mission."),
        "BookOpen", "mint", record ? "Resume" : "Practise", () => academy.choose(bridge.i));
    }

    // More recent missions break ties. Prefer unfinished checks, then a
    // skill with recorded support, then new extensions from completed missions.
    for (const id of [...skillOrder].reverse()) {
      const rows = skillProgress.rows(book, id);
      rows.forEach(count);
      if (!unlocked(id) || bridge?.i === id) continue;
      const [name, symbol] = catalogue[id];
      const icon = id === 11 ? "Grid2X2" : symbol;
      const colour = colours[id] || "violet";
      const passed = passedSkill(id);
      const studio = skillProgress.studios[id];
      const project = projectStudio.handles(id);
      const sequence = project && projectStudio.sequence(id);
      const ready = id !== 9 || (book.bridge?.focus?.passed && book.bridge?.access?.passed);
      const openMission = () => academy.choose(id);
      const revisit = rows.some(row => row.helped || row.retries);
      if (studio || (project && ready)) {
        rows.forEach((row, index) => {
          if (row.earlier || (id === 9 && index < 2)) return;
          // Single-brief projects assess nine criteria together on case 0.
          if (project && !sequence && index > 0 && index < 9) return;
          const n = project && !sequence && index >= 9 ? index-8 : index;
          const open = studio ? () => window[studio].open(index >= 9 ? index-9 : null, index)
                              : () => projectStudio.open(id, n);
          const title = project && !sequence && index === 0 ? name : row.name;
          const prefix = title === name ? "" : name+" · ";
          const offer = (rank, why, action) => add(rank, id, title, prefix+why, icon, colour, action, open);
          if (row.helped || row.retries) {
            if (!row.passed) offer(1, row.helped ? "Finish your guided practice." : "Try the new example on your own.", "Resume");
            else offer(3 - Math.min(row.retries, 10)/20, "Revisit a skill you practised with help.", "Practise");
          } else if (passed && row.optional && !row.passed) {
            offer(4, "Try a free extension.", "Explore");
          }
        });
      } else if (revisit) {
        // Keep the existing desktop checkpoint, Drive review queue or linked
        // workbook intact. These missions resume as a whole.
        const pending = rows.some(row => !row.passed && (row.helped || row.retries));
        if (pending || passed) add(pending ? 1 : 3, id, name, pending ?
          "Continue your mission and finish the check." : "Revisit a mission you practised with help.",
          icon, colour, pending ? "Resume" : "Practise", openMission);
      }
      if (passed) add(6, id, name, "Revisit this mission at your own pace.", icon, colour, "Replay", openMission);
    }
    if (unlocked(13) && !book.bridge?.["source-check"]?.passed) {
      add(5, "sources", "Check an AI draft", "Choose this optional task in Skill practice.",
        "FileSearch", "mint", "Explore", () => openBridgeLibrary());
    }
    if (!state.basicsComplete && !book.passed[0]) {
      add(5, "basics", "Clicks, files and windows", "Try a short guided warm-up.", "MousePointerClick", "mint",
        "Practise", () => academy.basics());
    }
    if (!book.passed[0] && unlocked(0)) {
      const resume = book.runs?.["0test"] || book.runs?.["0learn"];
      add(6, 0, "Laptop basics", "Connect to the school Wi-Fi and adjust the sound.",
        "Laptop", "violet", resume ? "Resume" : "Start", () => academy.choose(0));
    }
    add(7, "pc", "Explore the practice PC", "Try tools and shortcuts at your own pace.",
      "Monitor", "blue", "Explore", () => academy.home("pc"));

    const picks = [];
    for (const offer of offers.sort((a,b) => a.rank - b.rank)) {
      if (!picks.some(item => item.key === offer.key)) picks.push(offer);
      if (picks.length === 3) break;
    }
    return {checks, afterPractice, picks};
  }
  function summary() {
    const {checks, afterPractice, picks} = review();
    return {checks, afterPractice, recommendations:picks.map(item => item.view)};
  }
  function practise(index) {
    if (Number.isInteger(index) && index >= 0) review().picks[index]?.open();
  }
  return {summary, practise};
})();
