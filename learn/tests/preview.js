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
  pane.innerHTML = `<div class="bridgeHead">
    <img src="assets/mascots/click.png" alt="">
    <div><div class="bridgeOverline">ByteQuest · Teacher preview</div>
    <h2 id="previewTitle">Test Phase 1</h2></div></div>
    <p>Try the student journey in order. Progress stays separate from the live game. Refresh to return to this screen.</p>
    <button class="primary" id="previewFull" autofocus>Start or resume student journey</button>
    <hr style="border:0;border-top:1px solid var(--border);margin:22px 0">
    <label for="previewPick" style="font:var(--card-title);text-transform:none;color:var(--ink)">Test a specific mission</label>
    <p>Try Downloads for the school portal. Earlier missions use sample results in this mode. Refresh to discard the sample.</p>
    <select id="previewPick" style="width:100%;padding:12px;border:1px solid var(--border);border-radius:10px;font-family:var(--body);font-size:16px"></select>
    <button class="choice" id="previewSample">Open sample mission →</button>`;
  document.body.append(pane);
  const picker = pane.querySelector("#previewPick");
  for (const [t, name] of tracks.entries()) {
    const group = document.createElement("optgroup");
    group.label = name;
    for (const id of courseIds(t)) {
      const extra = window.bridgeTasks.some(task => task.i === id) ? " · New practice" : "";
      group.append(new Option((skillOrder.indexOf(id) + 1) + ". " + catalogue[id][0] + extra, String(id)));
    }
    picker.append(group);
  }
  picker.value = "5";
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
    b.started = true;
    save();
    academy.home("skills", trackOf(id));
    academy.choose(id);
  }
  pane.addEventListener("cancel", event => { event.preventDefault(); enter(false); });
  pane.querySelector("#previewFull").onclick = () => enter(false);
  pane.querySelector("#previewSample").onclick = () => enter(true);
  pane.showModal();
})();
