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
    <div id="previewWord"><label for="previewPart">Word task</label>
    <select id="previewPart" style="${style}"></select></div>
    <button class="primary" id="previewSample">Open sample mission →</button>
    <hr style="border:0;border-top:1px solid var(--border);margin:20px 0">
    <strong>Follow the student journey</strong>
    <p style="margin:6px 0 12px">Play in order with a separate progress record on this device. The live game is unchanged.</p>
    <button class="choice" id="previewFull">Start or resume student journey</button>`;
  document.body.append(pane);
  const picker = pane.querySelector("#previewPick");
  const part = pane.querySelector("#previewPart");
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
  const tasks = window.wordStudio.titles;
  add(part,"Core tasks", [0,1,2,3,4,5,6,7,8], i => (i+1) + ". " + tasks[i]);
  add(part,"Optional extensions", [9,10,11,12,13,14], i => (i-8) + ". " + tasks[i]);
  picker.value = "10";
  part.value = "0";
  picker.onchange = () => { pane.querySelector("#previewWord").hidden = picker.value !== "10"; };
  function enter(sample) {
    pane.close();
    pane.remove();
    previewStorage.sample = sample;
    practice.start();
    if (!sample) return;
    const id = Number(picker.value);
    const b = progressBook();
    for (const prev of skillOrder.slice(0, skillOrder.indexOf(id))) {
      b.passed[prev] = true;
      if ([1, 9].includes(prev)) (b.workspacePassed ??= {})[prev] = true;
    }
    for (const task of window.bridgeTasks)
      if (b.passed[task.i]) (b.bridge ??= {})[task.id] = { passed: true };
    for (let t = 0; t < trackOf(id); t++) b.awards[t] = Date.now();
    const n = Number(part.value);
    if (id === 10)
      b.wordStudio = { completed: n < 9 ? n : 0, extensions: Array(6).fill(false) };
    b.started = true;
    save();
    academy.home("skills", trackOf(id));
    if (id === 10 && n >= 9) window.wordStudio.open(n - 9);
    else academy.choose(id);
  }
  pane.addEventListener("cancel", event => { event.preventDefault(); enter(false); });
  pane.querySelector("#previewFull").onclick = () => enter(false);
  pane.querySelector("#previewSample").onclick = () => enter(true);
  pane.showModal();
})();
