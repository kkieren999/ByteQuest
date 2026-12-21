// Included by build.py --preview only. Samples use volatile data and can
// never replace ordinary student work, even if both use the same origin.
const previewStorage = {
  sample: false, data: new Map(),
  getItem(key) { return this.sample ? this.data.get(key) ?? null : window.localStorage.getItem(key); },
  setItem(key, value) {
    if (this.sample) this.data.set(key, value);
    else window.localStorage.setItem(key, value);
  },
};
(() => {
  const pane = document.createElement("dialog");
  pane.className = "bqBridge";
  pane.setAttribute("aria-labelledby", "previewTitle");
  const style = "width:100%;padding:10px 12px;margin:5px 0 12px;border:1px solid var(--border);border-radius:10px;background:var(--white);color:var(--ink);font:400 16px var(--body)";
  pane.innerHTML = `<div class="bridgeHead">
    <img src="assets/mascots/click.png" alt="">
    <div><div class="bridgeOverline">ByteQuest · Teacher preview</div>
    <h2 id="previewTitle" style="font:var(--section);margin:0">Try a classroom mission</h2></div></div>
    <p>Choose a starting point. Refresh to return here and discard the sample results. Use fictional details throughout.</p>
    <label for="previewPick">Mission</label>
    <select id="previewPick" style="${style}" autofocus></select>
    <div id="previewCases"><label for="previewCase">Case</label>
    <select id="previewCase" style="${style}"></select></div>
    <div id="previewWord"><label for="previewPart">Word task</label>
    <select id="previewPart" style="${style}"></select></div>
    <div id="previewExcel"><label for="previewSheet">Excel task</label>
    <select id="previewSheet" style="${style}"></select></div>
    <div id="previewSlides"><label for="previewSlide">PowerPoint task</label>
    <select id="previewSlide" style="${style}"></select></div>
    <div id="previewOutlook" hidden><label for="previewMail">Outlook starting point</label>
    <select id="previewMail" style="${style}">
      <option value="share">Choose sharing permissions first</option>
      <option value="inbox">Jump to the inbox and write an email</option>
    </select></div>
    <button class="primary" id="previewSample">Open sample mission →</button>
    <hr style="border:0;border-top:1px solid var(--border);margin:20px 0">
    <strong>Follow the student journey</strong>
    <p style="margin:6px 0 12px">Play in order with a separate progress record on this device. The live game is unchanged.</p>
    <button class="choice" id="previewFull">Start or resume student journey</button>`;
  document.body.append(pane);
  const picker = pane.querySelector("#previewPick");
  const choices = {
    10: pane.querySelector("#previewPart"),
    11: pane.querySelector("#previewSheet"),
    12: pane.querySelector("#previewSlide"),
  };
  const add = (parent, title, list, label) => {
    const group = document.createElement("optgroup");
    group.label = title;
    for (const id of list) group.append(new Option(label(id), String(id)));
    parent.append(group);
  };
  for (const [t,name] of tracks.entries()) {
    add(picker, name, courseIds(t), id =>
      (skillOrder.indexOf(id)+1) + ". " + catalogue[id][0] + (id===14 ? " · Outlook" : ""));
  }
  for (const [id, menu] of Object.entries(choices)) {
    const tasks = window[skillProgress.studios[id]].titles;
    add(menu,"Core tasks", [0,1,2,3,4,5,6,7,8], i => (i+1) + ". " + tasks[i]);
    add(menu,"Optional extensions", [9,10,11,12,13,14], i => (i-8) + ". " + tasks[i]);
    menu.value = "0";
  }
  picker.value = "18";
  const cases=pane.querySelector("#previewCase");
  picker.onchange = () => {
    const selected=Number(picker.value);
    const names=[9,18,22].includes(selected) ? projectStudio.cases(selected) : ChallengeModel.variations[selected];
    pane.querySelector("#previewCases").hidden=!names;
    if (names) {
      cases.replaceChildren(...names.map((name,i)=>new Option(
        (selected===9 ? (i<9 ? "Skill "+(i+1) : "Extra "+(i-8)) : i ? "Extra " + i : "Main case") + " · " + name,String(i))));
      cases.value="0";
    }
    pane.querySelector("#previewSlides").hidden = picker.value !== "12";
    pane.querySelector("#previewExcel").hidden = picker.value !== "11";
    pane.querySelector("#previewWord").hidden = picker.value !== "10";
    pane.querySelector("#previewOutlook").hidden = picker.value !== "14";
  };
  picker.onchange();
  function enter(sample) {
    pane.close();
    pane.remove();
    previewStorage.sample = sample;
    practice.start();
    if (!sample) return;
    const id = Number(picker.value);
    const b = progressBook();
    if ([9,18,22].includes(id)) {
      const choice=Number(cases.value||0);
      const item=(b.projects??={})[id]={active:choice,credit:{}};
      if (id===9) {
        const prefix=choice>=9 ? 2 : choice;
        for (let t=0;t<Math.min(2,prefix);t++) (b.bridge??={})[["focus","access"][t]]={passed:true};
        for (let t=2;t<prefix;t++) item.credit[t]={retries:0};
      }
    }
    if ([17,19].includes(id)) (b.challenges??={})[id]={active:Number(cases.value)};
    for (const prev of skillOrder.slice(0, skillOrder.indexOf(id))) {
      b.passed[prev] = true;
      if ([1, 9].includes(prev)) (b.workspacePassed ??= {})[prev] = true;
    }
    for (const task of window.bridgeTasks)
      if (b.passed[task.i]) (b.bridge ??= {})[task.id] = { passed: true };
    for (let t = 0; t < trackOf(id); t++) b.awards[t] = Date.now();
    const n = Number(choices[id]?.value || 0);
    for (const [mission, key] of Object.entries(skillProgress.studios)) {
      if (Number(mission) === id || b.passed[mission]) {
        const completed = b.passed[mission] ? 9 : n < 9 ? n : 0;
        b[key] = { completed, extensions: Array(6).fill(false) };
      }
    }
    if (id === 14 && pane.querySelector("#previewMail").value === "inbox") {
      const step = courseSteps(id,"test").findIndex(s => s.app === "email");
      b.runs["14test"] = { ...coursePC(id), i:id, mode:"test", step };
    }
    b.started = true;
    save();
    academy.home("skills", trackOf(id));
    if (choices[id] && n >= 9) window[skillProgress.studios[id]].open(n - 9);
    else academy.choose(id);
  }
  pane.addEventListener("cancel", event => { event.preventDefault(); enter(false); });
  pane.querySelector("#previewFull").onclick = () => enter(false);
  pane.querySelector("#previewSample").onclick = () => enter(true);
  pane.showModal();
})();
