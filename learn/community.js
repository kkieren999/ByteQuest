// This view has no dependency on the local player's state. Its only source is
// the fictional examples below. One profile can supply a pair for each task.
window.communityInsights = (() => {
  "use strict";
  // Fictional Years 7–10 simulator checks. Each row counts browser profiles for one task.
  // A profile may contribute to several tasks. Only matched profiles had both checks.
  // Before and after count independent passes on comparable, unfamiliar examples.
  const rollups = {
    7: [
      { name: 'Microsoft Word', topic: 'Style a heading', started: 335, matched: 285, before: 191, after: 254 },
      { name: 'Microsoft PowerPoint', topic: 'Insert a chart', started: 312, matched: 267, before: 174, after: 223 },
      { name: 'OneDrive', topic: 'File a download', started: 397, matched: 321, before: 154, after: 250 },
      { name: 'Email & sharing', topic: 'Set edit permissions', started: 309, matched: 254, before: 155, after: 187 },
      { name: 'Microsoft Excel', topic: 'Choose a chart range', started: 294, matched: 236, before: 95, after: 169 },
      { name: 'Troubleshooting', topic: 'Diagnose a file error', started: 177, matched: 142, before: 61, after: 59 }
    ],
    30: [
      { name: 'Microsoft Word', topic: 'Style a heading', started: 1459, matched: 1263, before: 821, after: 1089 },
      { name: 'Microsoft PowerPoint', topic: 'Insert a chart', started: 1307, matched: 1099, before: 661, after: 891 },
      { name: 'OneDrive', topic: 'File a download', started: 1724, matched: 1426, before: 655, after: 1064 },
      { name: 'Email & sharing', topic: 'Set edit permissions', started: 1239, matched: 1027, before: 595, after: 732 },
      { name: 'Microsoft Excel', topic: 'Choose a chart range', started: 1129, matched: 912, before: 348, after: 598 },
      { name: 'Troubleshooting', topic: 'Diagnose a file error', started: 838, matched: 671, before: 299, after: 286 }
    ],
    90: [
      { name: 'Microsoft Word', topic: 'Style a heading', started: 4090, matched: 3523, before: 2236, after: 2969 },
      { name: 'Microsoft PowerPoint', topic: 'Insert a chart', started: 3624, matched: 3072, before: 1787, after: 2440 },
      { name: 'OneDrive', topic: 'File a download', started: 4857, matched: 4017, before: 1796, after: 2889 },
      { name: 'Email & sharing', topic: 'Set edit permissions', started: 3701, matched: 3102, before: 1712, after: 2194 },
      { name: 'Microsoft Excel', topic: 'Choose a chart range', started: 3273, matched: 2510, before: 941, after: 1620 },
      { name: 'Troubleshooting', topic: 'Diagnose a file error', started: 2688, matched: 2122, before: 912, after: 895 }
    ]
  };

  // Illustrative rounded percentages [before, after], oldest to newest.
  // Each point covers 1, 3 or 9 days respectively. Use counts above for overall rates.
  const trends = {
    7: [[55, 76], [53, 73], [56, 77], [58, 78], [52, 75], [54, 74], [58, 78]],
    30: [[48, 68], [52, 72], [50, 69], [54, 74], [51, 70], [53, 74], [55, 76], [54, 73], [56, 76], [55, 76]],
    90: [[47, 66], [51, 71], [49, 67], [53, 72], [48, 69], [52, 73], [50, 70], [51, 72], [55, 74], [55, 75]]
  };

  let period = 30, sortBy = "course";
  const num = n => n.toLocaleString("en-AU");
  const rate = (n, total) => (100 * n / total).toFixed(1) + "%";
  const diff = d => (d.after > d.before ? "+" : "") +
    (100 * (d.after - d.before) / d.matched).toFixed(1);
  function summary() {
    const total = {};
    for (const key of ["started", "matched", "before", "after"])
      total[key] = rollups[period].reduce((sum, row) => sum + row[key], 0);
    return total;
  }
  function dateAt(index, start = false) {
    const span = period / trends[period].length;
    const date = new Date(Date.UTC(2026, 8, 30 - period + index * span + (start ? 1 : span)));
    return date.toLocaleDateString("en-AU", {day:"numeric", month:"short", timeZone:"UTC"}).replace("Sept", "Sep");
  }
  function pointName(i) {
    const start = dateAt(i, true), end = dateAt(i);
    if (start === end) return start;
    const [day, month] = start.split(" ");
    return (end.endsWith(month) ? day : start) + "–" + end;
  }
  const spanLabel = () => dateAt(0, true) + " – 30 Sep 2026";
  function ranked() {
    const rows = rollups[period].map((row, id) => ({...row, id}));
    if (sortBy === "after") rows.sort((a,b) => b.after/b.matched - a.after/a.matched);
    if (sortBy === "change")
      rows.sort((a,b) => (b.after-b.before)/b.matched - (a.after-a.before)/a.matched);
    return rows;
  }
  function skillRow(d) {
    const name = d.name.replace("Microsoft ", "");
    const before = rate(d.before,d.matched), after = rate(d.after,d.matched);
    return `<button data-act="skill:${d.id}" class="row"
      aria-label="${name}, ${before} before and ${after} after, change of ${diff(d)} percentage points. View counts">
      <span>${name}</span><span>${before}</span><b>${after}</b>
      <span class="delta${d.after < d.before ? " neg" : ""}">${diff(d)}<small> pp</small></span>
    </button>`;
  }
  function render({ico, scene, metric, bare, gbtn}) {
    const s = summary();
    const options = [7,30,90].map(days =>
      `<option value="${days}"${period === days ? " selected" : ""}>Last ${days} days</option>`);
    return `<section class="acFeature hero pub">
      <div class="heroCopy">
        <h1>Community insights</h1>
        <p>Sample data · Fictional results across six simulator tasks.</p>
        <div class="actions">
          <label class="period">${ico("CalendarDays")}
            <select id="period" aria-label="Reporting period">${options.join("")}</select>
            ${ico("ChevronDown")}
          </label>
          ${gbtn("How we count", "method", "Info")}
        </div>
      </div>${scene("orbit")}
    </section>
    <div class="metrics" aria-label="Sample results">
      ${metric("violet", "Matched task pairs", num(s.matched), "ListChecks", "counts")}
      ${metric("aqua", "Before practice", rate(s.before, s.matched), "Target", "counts")}
      ${metric("violet", "After practice", rate(s.after, s.matched), "CheckCheck", "counts")}
      ${metric("mint", "Observed change", diff(s) + " <small>pp</small>", "Uptrend", "counts")}
    </div>
    <div class="columns community">
      <section class="sheet chartCard">
        <div class="sectionHead"><h2>Independent success</h2>
          <button data-act="table" class="help" aria-label="View trend as a table" title="View table">${ico("Table2")}</button>
        </div>
        <p class="context">${spanLabel()} · Sample data</p>
        <div class="legend"><span>Before practice</span><span>After practice</span></div>
        <div id="chart" role="group" aria-label="Independent checks by initial assessment date"></div>
        <div class="chartRead" aria-live="polite" aria-atomic="true"></div>
      </section>
      <section class="sheet skills">
        <div class="sectionHead"><h2>Results by skill</h2>
          <label class="sort"><select aria-label="Sort results by" id="sort">
            <option value="course">Default order</option>
            <option value="after"${sortBy === "after" ? " selected" : ""}>After practice</option>
            <option value="change"${sortBy === "change" ? " selected" : ""}>Biggest change</option>
          </select>${ico("ChevronDown")}</label>
        </div>
        <div class="gridList">
          <div class="row head"><span>Task area</span><span>Before</span><span>After</span><span>Change</span></div>
          ${ranked().map(skillRow).join("")}
        </div>
        <p class="context bottom">Select a skill for counts. Changes are in percentage points (pp).</p>
      </section>
    </div>
    <section class="note">${ico("Info")}<div><strong>Who’s included?</strong>
      This example matches ${num(s.matched)} of ${num(s.started)} task starts.
      Each pair covers one task in one browser profile. A learner can contribute several pairs.
      All figures are fictional. No student data is shared with this dashboard.</div>
      ${bare("View counts", "counts")}
    </section>`;
  }

  function plot(root) {
    const chart = root.querySelector("#chart");
    const data = trends[period], n = data.length;
    const x = i => i / (n - 1) * 480 + 6, y = a => 208 - 2*a;
    const stroke = k => data.map((pair,i) => (i ? "L" : "M") + x(i) + " " + y(pair[k])).join(" ");
    const colors = ["#038579", "#6844ed"];
    let ticks = "", points = "";
    let graphic = `<defs><linearGradient id="communityShade" x2="0" y2="1">
      <stop stop-color="#7855fa" stop-opacity=".18"/>
      <stop offset="1" stop-color="#7855fa" stop-opacity=".005"/>
    </linearGradient></defs>`;
    for (const tick of [0,25,50,75,100]) {
      graphic += `<path d="M0 ${y(tick)}H492" stroke="#e0e1ee" stroke-dasharray="${tick ? '4 4' : 'none'}"/>`;
      ticks += `<span aria-hidden="true" class="tick" style="top:${y(tick)/216*100}%">${tick}%</span>`;
    }
    graphic += `<path d="${stroke(1)}L486 208H6Z" fill="url(#communityShade)"/>`;
    for (const k of [0,1]) {
      graphic += `<path d="${stroke(k)}" stroke="${colors[k]}" stroke-width="3.3" fill="none"
        stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${k ? 'none' : '7 6'}"/>`;
    }
    data.forEach((pair,i) => {
      const pos = x(i) / 492 * 100;
      if (i % ((n-1)/3) === 0)
        ticks += `<span aria-hidden="true" class="datelabel" style="left:${pos}%">${dateAt(i)}</span>`;
      points += `<button class="point" aria-label="${pointName(i)}, before ${pair[0]}%, after ${pair[1]}%"
        style="left:${pos}%;width:${95/(n-1)}%" data-point="${i}">` +
        pair.map((v,j) => `<i style="top:${y(v)/216*100}%;background:${colors[j]}"></i>`).join("") + "</button>";
    });
    chart.innerHTML = `<svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 492 216">
      ${graphic}</svg>${ticks}${points}`;
    const buttons = chart.querySelectorAll(".point");
    function highlight(i) {
      const [before, after] = data[i];
      root.querySelector(".chartRead").innerHTML = `<strong>${pointName(i)}</strong>
        <span>Before <b>${before}%</b></span><span>After <b>${after}%</b></span>`;
      buttons.forEach((pt,idx) => pt.classList.toggle("sel", idx === i));
    }
    buttons.forEach((pt,i) => { pt.onpointerenter = pt.onfocus = pt.onclick = () => highlight(i); });
    highlight(n-1);
  }

  function mount(ui) {
    const {root} = ui;
    plot(root);
    for (const id of ["period","sort"]) {
      root.querySelector("#" + id).onchange = event => {
        if (id === "period") period = Number(event.target.value);
        else sortBy = event.target.value;
        ui.refresh();
        ui.root.querySelector("#" + id)?.focus({preventScroll:true});
      };
    }
  }
  function totals({popup, bare}, id) {
    const d = id === undefined ? summary() : rollups[period][id];
    if (!d) return;
    const m = d.matched, share = n => num(n) + " / " + num(m) + " (" + rate(n,m) + ")";
    const line = (key,value) => `<div class="statline"><span>${key}</span><b>${value}</b></div>`;
    popup(d.name || "From starts to matched pairs", `
      <p>${d.topic ? "Task · " + d.topic + "." : "Across six simulator tasks."}
         Each matched pair includes an initial check and a fresh example after practice.</p>
      ${line("Task starts", num(d.started))}
      ${line("Without a matched follow-up", num(d.started - m))}
      ${line("Matched pairs", num(m))}
      <div class="samplebar" aria-hidden="true"><i style="width:${100*m/d.started}%"></i></div>
      ${line("Independent before", share(d.before))}
      ${line("Independent after", share(d.after))}
      ${line("Change", diff(d) + " percentage points")}
      <p class="aside">${d.after < d.before ?
        "There were fewer independent passes on the follow-up. Check the task wording and difficulty before drawing conclusions." :
        "These two examples show how to compare performance. A difference alone can’t establish what caused the change."}</p>
      ${bare("How we count","method")}`, spanLabel() + " · SAMPLE DATA");
  }
  function action(ui, act, arg) {
    const {popup,bare} = ui;
    switch (act) {
      case "counts": return totals(ui);
      case "skill": return totals(ui, arg);
      case "table": return popup("Independent success",
        `<p>Each row groups checks by their start date. The percentages show independent passes among matched pairs.</p>
        <table><thead><tr><th>Period</th><th>Before</th><th>After</th></tr></thead>
        <tbody>${trends[period].map(([s,t],i) =>
          `<tr><td>${pointName(i)}</td><td>${s}%</td><td>${t}%</td></tr>`).join("")}</tbody></table>`,
        "SAMPLE DATA · " + spanLabel());
      case "method": return popup("How we count", `
        <p>This example uses fictional results for Years 7–10, ending 30 September 2026. Your own progress never changes these figures.</p>
        <h3>What counts as a pair?</h3>
        <p>One browser profile tries one task, practises and attempts a different example of similar difficulty. Only profiles with both checks enter the comparison. We count one pair per profile per task.</p>
        <h3>What does independent mean here?</h3>
        <p>In this example, the learner answers correctly on the first try without a hint or demonstration during the check. We divide independent passes by matched pairs and calculate changes in percentage points from the original counts.</p>
        <h3>How should I read the trend?</h3>
        <p>Each point groups pairs by the date of the initial check. The overall figures include all matched pairs in the selected period. Tasks without a follow-up are counted separately.</p>
        <h3>What can we conclude?</h3>
        <p>Task difficulty varies and some learners may stop early. One learner can contribute several pairs. These sample results don’t count unique students, represent all schools or establish what caused any change.</p>
        ${bare("View counts", "counts")}`, "COMMUNITY INSIGHTS · SAMPLE DATA");
    }
  }
  return {render, mount, action};
})();
