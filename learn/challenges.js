// A single brief stays open behind the actual Office editors. A student can
// work in any order. The nine checks run together against the saved files.
window.dataChallenge = (() => {
  const M=ChallengeModel, D=ChallengeData;
  let panel, ledger, c, w, id, v, sports;
  const get = name => panel.querySelector("#dc-"+name);
  const title = () => sports?"House sports":"Wellbeing Day";
  const oral = () => !sports && v===6;
  const late = () => !sports && v===4;
  const sourceRows = () => w.source==="earlier" || (late() && !w.saved) ? c.earlier : c.rows;
  const address = () => M.destination(c)[1];
  const method = () => M.access(c)==="view"?"a view-only link for this recipient":"an attached copy";
  const folders = ["English / Term 3","Health and PE / Term 2",M.folder,"Maths / Term 3"].map(x=>[x,x]);
  const logged = key => ledger.credit[key] ? "✓ " : "";
  function persist() {
    save();
    const note=get("storage"), bar=$("#autosave");
    if (note) note.textContent=bar?.dataset.state==="error"?bar.title:"";
  }
  function select(name,label,items,value,placeholder="Choose…") {
    return `<label>${label}<select id="dc-${name}">
      ${placeholder?`<option value="">${placeholder}</option>`:""}
      ${items.map(([k,t])=>`<option value="${esc(k)}" ${String(k)===String(value)?"selected":""}>${esc(t)}</option>`).join("")}</select></label>`;
  }
  const number = (name,label,value) => `<label>${label}<input type="number" min="0" max="999" step="1" id="dc-${name}" value="${esc(value)}" placeholder="0"></label>`;
  const announcement = () => `<strong>${c.oldWinner}</strong> won with <strong>${c.oldTotal} points</strong>.`;
  function recordName() {
    if (sports) return "Signed scores · 21 Aug 2026";
    if (late()) return w.saved?"Late update · 12.30 pm":"Signed count · 11.30 am";
    return "Signed tally · 21 Aug 2026";
  }
  function table(caption) {
    return `<table>${caption?`<caption>${esc(caption)}</caption>`:""}<thead><tr>${c.headers.slice(0,3).map(x=>`<th scope="col">${esc(x)}</th>`).join("")}</tr></thead>
      <tbody>${sourceRows().map(([name,a,b])=>`<tr><th scope="row">${esc(name)}</th><td>${w.source?a:"–"}</td><td>${w.source?b:"–"}</td></tr>`).join("")}</tbody></table>`;
  }
  function excelBrief() {
    if (sports) return "Check the two event scores and each house total. Each event counts once. Preserve correct scores and formulas. Save the verified workbook."+
      (v===5?" Calculate each house’s share in E2:E6 as a percentage. Keep the reference to the grand total in D7 fixed.":"");
    return "Match both classes to the record. Use formulas for the five totals and a column or bar chart titled with the word “votes”. Save the workbook."+
      (late()&&!w.saved?" Watch for a late update after you save.":"");
  }
  function pptBrief() {
    if (sports) return "Slide 1 needs the verified Excel chart. On slide 2, give the original house and points first, then the correct house and points. Say if the winner changed or stayed the same.";
    const main = v===3 ? "Name the tied leaders, give their votes and suggest a fair way to decide." :
      "Recommend an activity and include its exact number of votes.";
    return "Use the saved Excel chart on slide 1. On slide 2, "+main[0].toLowerCase()+main.slice(1)+
      (v===5?" In slide 1’s speaker notes, describe the leader and vote count in plain language.":"")+
      (oral()?" Give a one-minute pitch to a partner or your teacher.":"");
  }
  function mailBrief() {
    return `<p>Send <b>${esc(c.deckName)}</b> only to the ${M.destination(c)[0].toLowerCase()} as ${method()}.</p>
      <p><b>${address()}</b></p><p>Mention Wellbeing Day in the subject. In six or more words, greet the reader and explain what you want the reader to do with the slides.</p>`;
  }
  function introduction() {
    if (sports) return "The sports organiser thinks the wrong house won. Check the official scores against the workbook and the announcement, then publish a correction in two slides.";
    return "Which activity should Year 7 choose? Use the latest class votes to make a two-slide case. Send it to the "+M.destination(c)[0].toLowerCase()+" as "+method()+".";
  }
  function source() {
    const dates=[["earlier",late()?"Draft count · 9.00 am":"Draft · 20 Aug 2026"],["latest",recordName()]];
    return `<section class="dc-record">
      <h3>${icon("FileSearch",20)} ${sports?"Score sheet":"Class votes"}</h3>
      ${w.started?`<div class="dc-origin">${icon("CheckCircle2",16)} ${recordName()}</div>`:
        select("source","Source record",c.seed%2?dates.reverse():dates,w.source,"Select a dated record")}
      ${table("")}
      <div class="dc-footnote">${sports?"Original announcement<br>"+announcement():
        late() && w.saved?"Two late votes arrived. Update the files before sending.":"OneDrive → 2026 → Health and PE → Term 3"}</div>
    </section>`;
  }
  function plan() {
    return `<section class="dc-plan"><h3>${sports?"Before you investigate":"Your assignment"}</h3>
      ${sports?`<p>Find the signed score sheet. Record what the school announced before making any changes.</p>
       <div class="dc-fields">${select("old","Announced winner",c.rows.map(([n])=>[n,n]),w.old)}
       ${number("score","Announced points",w.score)}</div>
       <p>Check each score and formula against the original. The mistake might be in the slides alone.</p>`:
       `<p>Find the final tally. Save your calculation and labelled chart in the Health and PE folder for Term 3. Use the results to support your recommendation.</p>
        ${select("folder","Workbook location · OneDrive / 2026",folders,w.folder)}
        <p class="dc-to">${icon("Mail",18)} ${address()} · ${M.access(c)==="view"?"View only":"Attachment"}</p>`}
      <button class="dc-action" id="dc-start">Open workspace ${icon("ArrowRight")}</button></section>`;
  }
  function file(name,logo,app,label,state,warn=false) {
    return `<button class="dc-file" id="dc-${name}"><span class="dc-icon">${logo}</span>
      <span><b>${app}</b><small>${esc(label)}</small></span>
      <span class="dc-state ${warn?"dc-alert":""}">${esc(state)}</span>${icon("ChevronRight",17)}</button>`;
  }
  function workspace() {
    const dirty=w.saved&&(!M.same(w.book,w.saved)||(!sports&&w.folder!==w.savedFolder)), changed=w.savedDeck&&!M.same(w.deck,w.savedDeck);
    const chart=w.deck.slides.find(s=>s.layout==="evidence")?.chart;
    const outdated=chart && !PptSource.same(chart,M.sources(c,w)[0]);
    const email=w.sent?.attachment;
    const oldMail=email && email.name===c.deckName && email.version!==w.deckVersion;
    return `<section class="dc-plan"><h3>Your workspace</h3>
      <div class="dc-apps">
      ${file("excel",img("excel"),"Excel",c.bookName,dirty?"Unsaved edits":w.saved?"Saved · v"+w.version:"Open workbook",dirty)}
      ${file("ppt",img("powerpoint"),"PowerPoint",c.deckName,changed?"Unsaved edits":outdated?"Check chart":w.savedDeck?"Saved · v"+w.deckVersion:"Open slides",changed||outdated)}
      ${sports?"":file("mail",icon("Mail",26,"#0a68ba"),"Outlook",address(),oldMail?"Check version":w.draft?"Draft":w.sent?"Sent":"Write email",oldMail)}
      </div>
      ${sports?`<div class="dc-fields">${select("cause","Cause of the error",[["entry","Copied score"],["formula","Total formula"],["chart","Old slide chart"]],w.cause)}
        ${number("subtotal","Points across all houses",w.subtotal)}</div>`:
        `<div class="dc-location">${select("folder","Save workbook to",folders,w.folder)}</div>`}
      ${oral()?`<label class="dc-spoke"><input id="dc-spoke" type="checkbox" ${w.spoke?"checked":""} ${w.savedDeck?"":"disabled"}> I gave my one-minute pitch in person.</label>`:""}
      <button class="dc-action" id="dc-check">${icon("CheckCircle2")} Check my work</button></section>`;
  }
  function showHelp(demo) {
    w.helped=true;
    get("errors").hidden=true;
    if (!v) panel.querySelector(".dc-banner .dc-overline").textContent=catalogue[id][0]+" · Practice round";
    const tip = sports ? "Compare the score sheet with columns B and C, then inspect the formula behind each total in D. If the workbook is correct, check when the slide was updated." :
      "Compare the two class columns with the signed tally. Each total needs both class counts. Does your chart show all five activities and their totals?";
    const example=sports?
      "Suppose Red was announced with 24 points. If Blue has 12 + 14, its total should be 26. Replace a formula that omits an event with =SUM(B2:C2) for row 2. Check all five totals separately, then save. Examples of conclusions are “Red led with 24. Now Blue wins with 26. The winner changed.” and “Blue had 24. Now Blue has 26. The winner stayed the same.”":
      "For row 2, =B2+C2 adds both classes. AutoFill D2:D6. In Insert → Chart, compare A2:A6 with D2:D6. Name the chart and save. A sample conclusion is “I recommend Chess because it led with 15 votes.” Use the figures from your own chart.";
    get("advice").innerHTML=`<button id="dc-hide" aria-label="Hide help">${icon("X")}</button>
      <b>${demo?"Worked example":"Hint"} · Practice round</b><p>${demo?example:tip}</p>
      ${demo?`<p>On the first slide, choose Insert → Excel chart or Refresh. Write the conclusion on slide 2 and save. ${sports?"":"In Outlook choose New mail, add the recipient, write your message and attach the presentation. Match the sharing rule."}</p>`:""}
      <small>Complete this example, then try a different one independently.</small>`;
    get("advice").hidden=false;
    get("hide").onclick=()=>{ get("advice").hidden=true; get(demo?"show":"hint").focus(); };
    get("advice").focus();
    persist();
  }
  function feedback(messages) {
    const box=get("errors");
    box.hidden=false;
    box.innerHTML=`<b>${messages.length===1?"One thing to revisit":"Check these parts of your work"}</b>
      <ul>${[...new Set(messages)].map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`;
    box.focus();box.scrollIntoView({block:"nearest"});
  }
  function draw(focus="heading") {
    const options=M.variations[id].map((t,i)=>[i,logged(i)+(i?"Extra "+i+" · ":"Main case · ")+t]);
    panel.innerHTML=`<div class="dc-bar">
      <strong><img src="assets/mascots/click.png" alt="">Byte<span>Quest</span></strong>
      <div class="dc-case">${select("variation","Case",options,v,"")}</div>
      <button id="dc-exit">${icon("X",16)} Exit challenge</button></div>
      <div class="dc-scroll"><div class="dc-wrap">
        <div class="dc-banner">
          <div class="dc-overline">${catalogue[id][0]} · ${v?"Optional practice":w.helped?"Practice round":w.retries?"Independent retry":"Mission "+id}</div>
          <h2 id="dc-heading" tabindex="-1">${sports?"Did the right house win?":"Plan Wellbeing Day"}</h2>
          <p>${introduction()}</p>
          <img src="${sports?"assets/mascots/orbit.png":"assets/mascots/zap.png"}" alt="">
        </div>
        <div id="dc-errors" role="alert" tabindex="-1" hidden></div>
        <div id="dc-advice" tabindex="-1" hidden></div>
        <div class="dc-main">${source()}${w.started?workspace():plan()}</div>
        <div id="dc-storage" role="status"></div>
      </div></div>
      <div class="dc-actions"><button id="dc-hint">${icon("Lightbulb",17)} Hint</button><button id="dc-show">${icon("Play",17)} Show me</button>
        <small>${v?"Optional · No XP":w.retries?"Try this case independently.":"Using help adds a new independent case."}</small>
        <button id="dc-restart">${icon("RotateCcw",16)} Restart case</button></div>`;
    get("variation").onchange=e=>loadCase(Number(e.target.value));
    get("exit").onclick=exit;
    get("hint").onclick=()=>showHelp(false);
    get("show").onclick=()=>showHelp(true);
    get("restart").onclick=confirmRestart;
    for (const key of ["source","folder","score","old","cause","subtotal","spoke"]) {
      const field=get(key);
      if (!field) continue;
      field.oninput=()=>{
        w[key]=key==="spoke"?field.checked:field.value;
        get("errors").hidden=true;
        if (key==="source") panel.querySelector(".dc-record table").outerHTML=table("");
        if (key==="folder" && w.started && w.saved) {
          const dirty=w.folder!==w.savedFolder || !M.same(w.book,w.saved);
          const badge=get("excel").querySelector(".dc-state");
          badge.textContent=dirty?"Unsaved edits":"Saved · v"+w.version;
          badge.classList.toggle("dc-alert",dirty);
        }
        persist();
      };
    }
    if (w.started) {
      get("excel").onclick=excel;
      get("ppt").onclick=slides;
      if (!sports) get("mail").onclick=mail;
      get("check").onclick=check;
    } else {
      get("start").onclick=()=>{
        const issue=M.initial(c,w);
        if (issue) return feedback([issue]);
        w.started=true;
        draw("excel");
      };
    }
    get(focus)?.focus({preventScroll:true});
    persist();
  }

  function studio(onClose) {
    return {title:title(),onClose:()=>draw(onClose)};
  }
  function excel() {
    const before=w.version;
    excelStudio.openChallenge({
      ...studio("excel"),filename:c.bookName,draft:w.book,saved:w.saved,
      brief:table(recordName())+`<p>${excelBrief()}</p>`+
        (sports?"":`<p>OneDrive → 2026 → ${esc(w.folder)}</p>`),
      onDraft:book=>{w.book=book;persist();},
      onSave:book=>{M.saveBook(c,w,book);persist();},
      onClose:()=>{
        draw("excel");
        if (late()&&!before&&w.saved) feedback(["Two votes arrived after your first save. Compare the updated tally with Excel before sending."]);
      },
    });
  }
  function slides() {
    const sources=M.sources(c,w);
    pptStudio.openChallenge({
      ...studio("ppt"),filename:c.deckName,draft:w.deck,saved:w.savedDeck,sources,
      brief:`<p>${pptBrief()}</p>${sports?"<p>Originally announced<br>"+announcement()+"</p>":""}
        <p>${sources.length?"Workbook · "+esc(c.bookName)+" · v"+w.version:"Save a labelled Excel chart of the five totals before importing."}</p>`,
      onDraft:deck=>{w.deck=deck;persist();},
      onSave:deck=>{M.saveSlides(w,deck);persist();},
    });
  }
  function mail() {
    const files=[];
    if (w.saved) files.push({name:c.bookName,version:w.version});
    if (w.savedDeck) files.push({name:c.deckName,version:w.deckVersion});
    challengeMail.open({
      ...studio("mail"),brief:mailBrief(),files,draft:w.draft,sent:w.sent,
      onDraft:email=>{w.draft=email;persist();},
      onSend:email=>{w.sent=email;w.draft=null;persist();},
    });
  }
  function confirmRestart() {
    const box=get("errors");
    box.hidden=false;
    box.innerHTML=`<b>Restart this case?</b><p>This replaces its drafts with a new example. Your completed work and other cases are safe.</p>
      <button id="dc-cancel">Keep working</button><button id="dc-confirm">Start new example</button>`;
    get("cancel").onclick=()=>draw();
    get("confirm").onclick=()=>resetCase(w.retries+Number(w.helped));
    get("cancel").focus();
  }
  function check() {
    const result=M.assess(c,w);
    const issues=result.filter(row=>!row.pass);
    if (issues.length) {
      w.attempts=(w.attempts||0)+1;
      persist();
      const notes=issues.map(row=>row.message);
      if (!w.saved) {
        notes.splice(0,notes.length,"First, save your work in Excel. You can check the chart, slides and other evidence together when ready.");
      }
      if (w.attempts>=3) notes.push("If you are stuck, ask your teacher to look at the brief with you.");
      return feedback(notes);
    }
    // Leave the saved state untouched until the learner confirms. Closing
    // here simply resumes the same files, including any need to retry.
    const retry=w.helped;
    const response=retry?"Your files agree. Show that you can do this with a different set of figures, without using help.":
      sports?"You checked the original announcement, reconciled the scores and explained the result.":
      "Your totals, chart, recommendation and sent presentation agree.";
    panel.querySelector(".dc-wrap").innerHTML=`<div class="dc-complete">
      <div class="dc-overline">${catalogue[id][0]} · 9 of 9 checks</div>
      <h2>${retry?"Ready for a fresh case":v?"Extra case complete":"Evidence verified"}</h2><p>${response}</p>
      <ul>${result.map(r=>`<li>${icon("CheckCircle2",17)} ${r.name}</li>`).join("")}</ul>
      <button id="dc-next" class="dc-action">${retry?"Try independently":v?"Return to main case":"Finish challenge"} ${icon("ArrowRight")}</button>
      </div>`;
    panel.querySelector(".dc-actions").hidden=true;
    get("variation").disabled=true;
    get("next").onclick=()=>{
      if (retry) return resetCase(w.retries+1);
      // Replaying a case never overwrites its first independent result.
      ledger.credit[v] ??= {retries:w.retries};
      ledger.seeds[v]=w.seed+1;
      delete ledger.runs[v];
      ledger.active=0;
      if (v) return loadCase(0);
      keepResult();
      const finished=id;
      close();
      academy.finish(finished);
    };
    get("next").focus();
  }
  function keepResult() {
    const b=progressBook(), shelf=b.shelf??={};
    const saved=(name,version,data,n)=>({id:id*100+n,name,version,p:"docs",lessonDoc:true,modified:Date.now(),...data});
    const files=[
      saved(c.bookName,w.version,{workbook:w.saved,p:"cloud",folder:"OneDrive / 2026 / "+(sports?M.folder:w.savedFolder)},1),
      saved(c.deckName,w.deckVersion,{deck:w.savedDeck},2),
    ];
    // The challenge uses its own virtual folder. Do not copy other missions’
    // files or the contents of an email into the report.
    const existing=(shelf[id]||[]).filter(f=>!files.some(file=>file.name===f.name));
    shelf[id]=[...structuredClone(files),...existing];
  }
  function close() {
    panel.close();panel.remove();
    panel=ledger=w=c=null;
  }
  function exit() {
    persist();
    close();
    academy.home("skills",trackOf(id));
  }
  function resetCase(retries) {
    ledger.seeds[v]=w.seed+1;
    delete ledger.runs[v];
    loadCase(v,retries);
  }
  function loadCase(index,retries=0) {
    if (!Number.isInteger(index) || index<0 || index>6) return;
    v=index;
    ledger.active=v;
    const seed=ledger.seeds[v];
    c=D.create(id,v,Number.isSafeInteger(seed)&&seed>=0&&seed<1e7?seed:0);
    const prior=ledger.runs[v];
    if (!prior || prior.seed!==c.seed || !prior.book?.cells || !Array.isArray(prior.deck?.slides)) {
      ledger.runs[v]=M.start(c,retries);
    }
    w=ledger.runs[v];
    draw();
  }
  function open(mission) {
    if (panel?.open || ![17,19].includes(mission) || !unlocked(mission)) return;
    id=mission;
    sports=id===19;
    const all=progressBook().challenges??={};
    ledger=all[id]??={};
    for (const field of ["runs","credit","seeds"]) ledger[field]??={};
    panel=document.createElement("dialog");
    panel.id="dataChallenge";
    panel.className=sports?"dc-sport":"dc-day";
    panel.setAttribute("aria-label",catalogue[id][0]);
    document.body.append(panel);
    panel.oncancel=e=>{e.preventDefault();exit();};
    panel.addEventListener("keydown",e=>e.stopPropagation());
    loadCase([0,1,2,3,4,5,6].includes(ledger.active)?ledger.active:0);
    panel.showModal();
    get("heading").focus({preventScroll:true});
  }
  return {open,current:()=>c,attempt:()=>w};
})();
