// PowerPoint practice. Each task keeps an editable local draft. A saved chart
// is a snapshot, so changing a workbook never silently changes a conclusion.
window.pptStudio = (() => {
  const T=PptTasks, P=skillProgress, S=PptSource, A=PptArt;
  const fileName="Club pitch.pptx";
  const tabs=["File","Home","Insert","Design","Arrange","Review","Slide Show"];
  const gallery={lunch:"Lunch",sport:"Basketball",music:"Music",coding:"Coding",drama:"Drama"};
  let panel,studio,w,n,alt,ready,retry,tab,showing,slideNo,shapeNo,pair,undo,selectedSource;
  // Challenges own their files and progress. Only the editor is shared.
  let challenge=null;
  const noSource="Save a workbook with a valid chart in Excel first. Then return to this presentation.";
  const get=id=>panel.querySelector("#pq-"+id);
  const current=()=>w.deck.slides[slideNo];
  function renderSlide(slide) {
    const d=w.deck;
    return A.render(slide,challenge&&!d.brand?{...d,brand:challenge.title.toUpperCase()}:d);
  }
  const done=i=>P.done(studio,i);
  const source=()=>pair[0];
  const button=(id,text,ic)=>`<button type="button" id="pq-${id}">${ic?icon(ic,16):""}${text}</button>`;
  const command=(id,text,ic,disabled=false)=>`<button type="button" data-p="${id}" ${disabled?"disabled":""}>${ic?icon(ic,16):""}${text}</button>`;
  const select=(id,title,choices,value)=>`<select id="pq-${id}" aria-label="${esc(title)}">${choices.map(([v,t])=>
    `<option value="${esc(v)}" ${String(value)===String(v)?"selected":""}>${esc(t)}</option>`).join("")}</select>`;
  const clone=obj=>structuredClone(obj);
  const isDeck=d=>d && Array.isArray(d.slides) && d.slides.length>0 && d.slides.length<=6 &&
    d.slides.every(s=>s && Object.hasOwn(T.layoutNames,s.layout) && typeof s.title==="string" &&
      typeof s.text==="string" && Array.isArray(s.shapes) && Array.isArray(s.order));
  const savedFile=()=>!challenge && progressBook().shelf?.[12]?.find(f=>f.name===fileName && isDeck(f.deck));
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  function persist() {
    if(challenge) {
      if(!same(w.deck,challenge.draft)) {
        challenge.draft=clone(w.deck);
        challenge.onDraft(clone(w.deck));
      }
      return;
    }
    if(w?.inspect && !same(w.saved,w.deck)) studio.edit=w;
    else if(w?.inspect) delete studio.edit;
    save();
    const msg=$("#autosave");
    get("storage").textContent=msg?.dataset.state==="error"?msg.title:"";
  }
  function feedback(text,good=false) {
    const el=get("feedback");
    el.textContent=text;
    el.classList.toggle("pq-good",good);
    el.hidden=!text;
    if(text) el.scrollIntoView({block:"nearest"});
  }
  function menu() {
    get("count").textContent=studio.completed+"/9 core · "+studio.extensions.filter(Boolean).length+"/6 optional";
    get("progress").innerHTML=T.titles.map((name,i)=>`<i class="${done(i)?"done":""} ${!w.inspect && n===i?"here":""}" title="${esc(name)}"></i>`).join("");
    get("pick").innerHTML=(savedFile()?`<option value="saved" ${w.inspect?"selected":""}>My saved presentation</option>`:"")+
      [["Core skills",0,9],["Free extensions",9,15]].map(([group,a,z])=>
        `<optgroup label="${group}">${T.titles.slice(a,z).map((name,j)=>{
          const i=a+j;
          return `<option value="${i}" ${!w.inspect && n===i?"selected":""} ${i<9 && i>studio.completed?"disabled":""}>${done(i)?"✓ ":""}${j+1}. ${esc(name)}</option>`;
        }).join("")}</optgroup>`).join("");
  }
  function status(){
    const deck=w.deck;
    const stale=deck.slides.findIndex(s=>s.layout==="evidence" && s.chart && !S.same(s.chart,source()));
    const chart=(current().layout==="evidence"?current():deck.slides.find(s=>s.layout==="evidence"))?.chart;
    const old=stale!==-1;
    const message=old?"Excel changed · Refresh slide "+(stale+1):chart?
      (chart.sample?"Sample survey":"Excel chart")+" · v"+chart.version:"";
    get("stale").textContent=message;
    get("stale").classList.toggle("pq-alert",!!old);
    get("saved").textContent=same(w.saved,deck)?"Saved":"Draft";
    get("position").textContent="Slide "+(slideNo+1)+" of "+deck.slides.length;
    get("undo").disabled=!undo.length;
    const warning=challenge?"The chart on slide "+(stale+1)+" differs from your saved workbook.":
      "This chart is out of date. On slide "+(stale+1)+", choose Insert → Refresh. Then check your conclusion.";
    get("version").textContent=old?(source()?warning:noSource):"";
    get("version").hidden=!old;
  }
  function paint() {
    const d=w.deck,s=current(),list=get("slides");
    // Leave the active text input and its selection alone while typing.
    get("canvas").innerHTML=renderSlide(s);
    list.innerHTML=d.slides.map((slide,i)=>`<button type="button" data-slide="${i}" aria-label="Slide ${i+1}, ${esc(slide.title || T.layoutNames[slide.layout])}" aria-pressed="${i===slideNo}">
      <span>${i+1}</span><span class="pq-thumb" aria-hidden="true">${renderSlide(slide)}</span></button>`).join("");
    status();
  }
  function editFields() {
    const s=current();
    get("title").value=s.title;
    get("notes").value=s.notes;
    get("text").value=s.text;
    get("writing").hidden=!["title","action"].includes(s.layout);
    get("chart-data").hidden=s.layout!=="evidence";
    get("chart-data").textContent=s.chart?s.chart.labels.map((v,i)=>v+" "+s.chart.values[i]).join("   ·   "):"Choose Insert → Excel chart";
    get("text-label").textContent=s.layout==="title"?"Subtitle":"Slide text";
    get("title").placeholder="Add a slide title";
    get("text").placeholder=s.layout==="title"?"Add a subtitle":"Type one idea per line";
  }
  function ribbon(name=tab) {
    tab=name;
    const s=current(),d=w.deck, tools=get("tools");
    const selectLayout=select("layout","Layout",Object.entries(T.layoutNames),s.layout);
    const split='<i class="pq-rule"></i>';
    get("tabs").querySelectorAll("button").forEach(el=>el.setAttribute("aria-pressed",el.dataset.pTab===name));
    if(name==="Home"){
      const plan=select("audience","Audience",[["","Audience"],["school","School leaders"],["students","Students"],["parents","Families"]],d.audience)+
        select("purpose","Purpose",[["","Purpose"],["invite","Invite"],["inform","Inform"],["propose","Propose"]],d.purpose);
      tools.innerHTML=(n===0&&!w.inspect?plan+split:"")+
        command("add","New slide","Plus",d.slides.length>=6)+selectLayout+
        (n===0&&!w.inspect?"":split+command("up","Move up","ArrowUp",slideNo===0)+
        command("down","Move down","ArrowDown",slideNo===d.slides.length-1)+
        command("duplicate","Duplicate","Copy",d.slides.length>=6)+command("remove","Delete","Trash2",d.slides.length===1));
    } else if(name==="Insert") {
      const picture=command("picture","Pictures","Image",s.layout!=="action");
      const chart=command("chart","Excel chart","Table2",s.layout!=="evidence")+
        command("refresh","Refresh","RefreshCw",s.layout!=="evidence" || !s.chart);
      if(s.layout==="action" && s.image) {
        tools.innerHTML=picture+split+
          `<label>Width <input id="pq-width" type="number" min="20" max="50" value="${Number(s.image.size)}">%</label>`+
          '<label>Crop '+select("crop","Crop",[["original","Original"],["square","Square"],["wide","Wide"]],s.image.crop)+'</label>'+
          `<label class="pq-flex">Alt text <input id="pq-alt" maxlength="125" value="${esc(s.image.alt)}" placeholder="Describe the picture"></label>`;
      } else if(s.layout==="title") {
        const dest=d.slides.flatMap((v,i)=>i===slideNo?[]:[[i,"Slide "+(i+1)]]);
        tools.innerHTML='<label>Link to '+select("target","Link destination",dest,s.link?.target??dest[0]?.[0])+'</label>'+
          `<input id="pq-link" aria-label="Link label" maxlength="32" placeholder="Link label" value="${esc(s.link?.label||"")}">`+
          command("link",s.link?"Update link":"Add link","Link",!dest.length)+
          (s.link?command("unlink","Remove","X"):"");
      } else if(s.layout==="diagram") {
        const a=s.shapes, item=a[shapeNo];
        tools.innerHTML=command("shape","Shape","Plus",a.length>=3)+(item?split+
          select("object","Select a shape",a.map((_,i)=>[i,"Box "+(i+1)]),shapeNo)+
          `<label>Label <input id="pq-shape" maxlength="20" value="${esc(item.text)}" placeholder="Step name"></label>`+
          command("deleteShape","Delete","Trash2"):'<span>Add the steps from left to right.</span>');
      } else {
        tools.innerHTML=(s.layout==="evidence"?chart:picture)+split+
          (s.layout==="evidence"?'<span>Take a snapshot of your saved workbook.</span>':'<span>Add an illustration and describe it for listeners.</span>');
      }
    } else if(name==="Design") {
      tools.innerHTML='<label>Theme '+select("theme","Theme",[["ocean","Ocean"],["plum","Plum"],["mist","Mist"]],d.theme)+'</label>'+
        '<label>Body size '+select("size","Body text size",[14,20,28,32].map(x=>[x,x+" pt"]),d.size)+'</label>'+split+
        '<span>Applies to all slides</span>'+command("review","Check readability","Eye");
    } else if(name==="Arrange") {
      tools.innerHTML=command("align","Align middle","AlignCenter",s.shapes.length<2)+
        command("distribute","Distribute horizontally","Columns2",s.shapes.length<3)+split+
        '<span>Select a diagram with three shapes.</span>';
    } else if(name==="Review") {
      tools.innerHTML=command("review","Accessibility","Eye")+
        (s.layout==="action"?split+'<label>Reading order '+select("order","Reading order",s.order.map((key,i)=>[key,(i+1)+". "+key[0].toUpperCase()+key.slice(1)]),s.order[0])+'</label>'+
          command("earlier","Earlier","ArrowUp")+command("later","Later","ArrowDown")+
          `<span>${s.order.map(x=>esc(x)).join(" → ")}</span>`:"");
    } else if(name==="Slide Show") {
      tools.innerHTML=command("play","From beginning","Play")+command("from","From current slide","Monitor")+split+"<span>Arrow keys to move · Esc to end</span>";
    } else {
      tools.innerHTML=command("save","Save","Save")+command("reopen","Reopen saved copy","FolderOpen",!w.saved&&!savedFile())+split+
        "<span>Simulated files stay in this browser.</span>";
    }
  }
  function draw(){
    paint();
    editFields();
    ribbon();
    const active=get("slides").querySelector('[aria-pressed="true"]');
    if(active) active.scrollIntoView({block:"nearest",inline:"nearest"});
  }
  function go(i) {
    if(!Number.isInteger(i)||!w.deck.slides[i]) return;
    shapeNo=0;
    slideNo=i;
    w.index=i;
    feedback("");
    draw();
    persist();
  }
  function remember() {
    undo.push({deck:clone(w.deck),index:slideNo,followed:w.followed});
    if(undo.length>25) undo.shift();
  }
  function modify(fn,rebuild=true) {
    remember();
    fn();
    w.index=slideNo;
    feedback("");
    if(rebuild) draw(); else paint();
    persist();
  }
  function swap(to) {
    const slides=w.deck.slides;
    if(!slides[to]) return;
    modify(()=>{
      [slides[slideNo],slides[to]]=[slides[to],slides[slideNo]];
      for(const s of slides) if(s.link) {
        if(s.link.target===to) s.link.target=slideNo;
        else if(s.link.target===slideNo) s.link.target=to;
      }
      w.followed=false;
      slideNo=to;
    });
  }
  function editField(e) {
    if(ready || showing!==null) return;
    const field=e.target, id=field.id.slice(3), v=field.value, s=current(), d=w.deck;
    const edits={
      title:()=>s.title=v,text:()=>s.text=v,notes:()=>s.notes=v,
      alt:()=>s.image.alt=v,width:()=>s.image.size=Math.min(50,Math.max(20,Number(v))),
      shape:()=>s.shapes[shapeNo].text=v,
      layout:()=>{s.layout=v;w.followed=false;},
      purpose:()=>{d.purpose=v;s.text=T.subtitle(d.audience==="students");},
      audience:()=>{d.audience=v;s.text=T.subtitle(v==="students");},
      theme:()=>d.theme=v,size:()=>d.size=Number(v),crop:()=>s.image.crop=v
    };
    if(id==="object") { shapeNo=Number(v);ribbon();return; }
    if(Object.hasOwn(edits,id)) {
      modify(edits[id],false);
      if(id==="layout") draw();
      if(id==="purpose"||id==="audience") editFields();
    }
  }
  function hidePicker(){
    get("dialog").hidden=true;
    get("dialog").replaceChildren();
    get("app").inert=get("guide").inert=false;
    get("exit").disabled=false;
    get("tabs").querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  }
  function picker(title,body) {
    const pop=get("dialog");
    get("app").inert=get("guide").inert=true;
    get("exit").disabled=true;
    pop.hidden=false;
    pop.innerHTML=`<section><div class="pq-picker-title"><h3>${esc(title)}</h3>${command("cancel","Close","X")}</div>${body}</section>`;
    pop.querySelector("button:not([data-p=cancel])")?.focus({preventScroll:true});
  }
  function pickSource(index=-1) {
    if(!source()) return feedback(noSource);
    selectedSource=index;
    const item=pair[index];
    const choices=pair.map((f,i)=>`<button data-source="${i}" aria-pressed="${index===i}">
      <img src="assets/excel.png" alt=""><span><strong>${esc(f.name)}</strong><small>${esc(f.label)} · Version ${esc(f.version)}</small></span>
      <span>${index===i?icon("CheckCircle2",19):""}</span></button>`).join("");
    const preview=!item?"Select a workbook to review its chart data.":item.error?esc(item.error):
      `<strong>${esc(item.title)}</strong><div class="pq-data">${item.labels.map((label,i)=>
        `<div><span>${esc(label)}</span><b>${esc(item.values[i])}</b></div>`).join("")}</div>
        <small>${esc(item.type)} chart · ${esc(item.ranges.join(" and "))}</small>`;
    picker("Insert chart from Excel",`<p class="pq-path">${challenge?"Challenge files":"Documents"} &nbsp; › &nbsp; Workbook versions</p>
      <div class="pq-files">${choices}</div><div class="pq-preview" aria-live="polite">${preview}</div>
      <div class="pq-end">${command("import","Insert chart","Table2",!item||!!item.error)}</div>`);
    if(item) get("dialog").querySelector('[data-source="'+index+'"]').focus();
  }
  function runShow(i,fromStart=false) {
    const slide=w.deck.slides[i];
    if(!slide) return;
    if(fromStart) w.seen=[];
    showing=i;
    if((i===0 || w.seen.includes(i-1))&&!w.seen.includes(i)) w.seen.push(i);
    const stage=get("show");
    get("app").inert=get("guide").inert=true;
    get("exit").disabled=true;
    stage.hidden=false;
    stage.innerHTML=`<div class="pq-present">${renderSlide(slide)}</div>
      <div class="pq-show-bar">${command("previous","Back","ArrowLeft",i===0)}
      <span aria-live="polite">${i+1} / ${w.deck.slides.length}</span>
      ${command("forward","Next","ArrowRight",i===w.deck.slides.length-1)}
      ${slide.link?button("follow",esc(slide.link.label),"Link"):""}
      ${command("stop","End show","X")}</div>`;
    stage.focus({preventScroll:true});
    persist();
  }
  function stop(){
    const end=showing;
    showing=null;
    get("show").hidden=true;
    get("show").replaceChildren();
    get("app").inert=get("guide").inert=false;
    get("exit").disabled=false;
    go(end);
    get("tools").querySelector("button")?.focus({preventScroll:true});
  }
  function fileDeck(deck) {
    const chart=deck.slides[1].chart;
    const file={id:1201,name:fileName,p:"docs",lessonDoc:true,modified:Date.now(),
      deck:clone(deck),content:{title:deck.slides[0].title,finding:deck.slides[2].text,
        labels:clone(chart.labels),values:clone(chart.values),workbookVersion:chart.version}};
    const shelf=progressBook().shelf??={};
    shelf[12]=[file,...(shelf[12]||[]).filter(f=>f.name!==fileName)];
  }
  function saveDeck() {
    if(w.inspect || n===8) {
      const issue=T.validate(w.deck,source());
      if(issue) return feedback(issue);
    }
    w.saved=clone(w.deck);
    if(challenge) challenge.onSave(clone(w.saved));
    if(w.inspect) {
      fileDeck(w.saved);
      delete studio.edit;
    }
    status();
    persist();
    if(tab==="File") ribbon();
    feedback(challenge||w.inspect||n===8?"Presentation saved in the simulation.":"Draft saved for this task.",true);
  }
  function check(){
    if(w.inspect || ready) return;
    const issue=T.issue(n,alt,source(),w);
    if(issue) return feedback(issue);
    const first=!done(n);
    if(first && !alt && n<9) studio.checkpoint={next:n+1,deck:clone(w.deck)};
    retry=P.pass(studio,n);
    if(n===8 && first && !retry) {
      // The retry is a separate class survey. Save the learner's own project.
      const original=alt && studio.checkpoint?.next===9?studio.checkpoint.deck:w.saved;
      fileDeck(original);
      delete studio.checkpoint;
    }
    delete studio.drafts[n];
    delete studio.active;
    ready=true;
    menu();
    persist();
    get("app").inert=true;
    get("pick").disabled=true;
    get("help").hidden=get("check").hidden=get("advice").hidden=true;
    feedback(retry?"You’ve got it. Try a changed example without help.":
      n===8?"All nine core skills complete. Your three-slide pitch is saved.":"Well done. This skill is complete.",true);
    const next=get("next");
    next.textContent=retry?"Try on my own":n===8?"Finish PowerPoint":n===14?"Back to core":n>=9?"Next extension":"Next skill";
    next.hidden=false;
    next.focus();
  }
  function launch(i,reset=false) {
    const inspect=i==="saved";
    if(inspect && !savedFile()) return;
    if(!inspect && (!Number.isInteger(i)||i<0||i>14||i<9&&i>studio.completed)) return;
    n=inspect?8:i;
    alt=!inspect && !!studio.alternate[n];
    ready=retry=false;
    showing=null;
    tab="Home";
    shapeNo=0;
    undo=[];
    pair=S.list(alt);
    const invalid=source().error;
    // Missing/invalid surveys are clearly identified. Do not silently replace
    // a real chart in an existing presentation with fictional results.
    if(invalid && !inspect) pair=S.sample();
    const prev=studio.checkpoint;
    const prior=prev?.next===n && isDeck(prev.deck)?prev.deck:null;
    const draft=inspect?studio.edit:studio.drafts[n];
    const resume=!reset && draft?.alt===alt && isDeck(draft.deck) && Array.isArray(draft.seen);
    if(inspect) {
      const deck=savedFile().deck;
      w=resume?draft:{deck:clone(deck),saved:clone(deck),seen:[],index:0,inspect:true,alt};
    } else {
      const index=[0,0,0,2,0,2,1,2,0,1,2,2,2,2,0][n];
      w=resume?draft:{deck:T.start(n,alt,source(),prior),index,seen:[],followed:false,alt,saved:null};
      studio.drafts[n]=w;
      studio.active=n;
    }
    slideNo=Number.isInteger(w.index)&&w.deck.slides[w.index]?w.index:0;
    const task=T.task(n,alt,source());
    const stage=done(n)?"Replay":studio.retries[n]?"Independent retry":resume?"Resume":"Your turn";
    renderEditor(`
          <label for="pq-pick">PowerPoint skills</label><select id="pq-pick"></select>
          <div class="pq-meta">${inspect?"Saved presentation":(n<9?"Core "+(n+1)+" of 9":"Extension "+(n-8)+" of 6")+" · "+stage}</div>
          <h2 id="pq-heading" tabindex="-1">${inspect?"Check your evidence":T.titles[n]}</h2>
          <p>${inspect?"Compare your slides with the latest Excel results. Update the chart and your recommendation if the vote counts have changed. Then save your pitch.":esc(task.goal)}</p>
          <div id="pq-version" hidden></div>
          <div id="pq-help" ${inspect?"hidden":""}>${button("hint","Hint","Lightbulb")}${button("steps","Show me","MousePointerClick")}</div>
          <div id="pq-advice" aria-live="polite" hidden></div>
          <div id="pq-feedback" role="status" hidden></div>
          <div class="pq-actions" ${inspect?"hidden":""}>${button("check","Check my work","CheckCircle2")}<button id="pq-next" hidden></button></div>
          <small id="pq-storage" role="alert"></small>
          ${invalid?`<small class="pq-warning">${esc(invalid)} ${inspect?"Return to Excel to repair the file.":"A sample is available for practice."}</small>`:""}
          <small>${source().sample && n>=6?"Sample workbook · Fictional survey":"Practice slides · Use fictional data only."}</small>`);
  }
  function renderEditor(guide) {
    panel.innerHTML=`
      <div class="pq-top">
        <img src="assets/mascots/click.png" alt=""><strong>Byte<span>Quest</span></strong>
        <span id="pq-count">${challenge?esc(challenge.title):""}</span><div id="pq-progress" aria-hidden="true"></div>
        ${challenge?button("exit","Back to brief","ArrowLeft"):button("exit","Exit PowerPoint","X")}
      </div>
      <div class="pq-work">
        <section id="pq-guide">
          ${guide}
        </section>
        <section id="pq-app" aria-label="PowerPoint simulation">
          <div class="pq-bar">
            <img src="assets/powerpoint.png" alt=""><strong>PowerPoint</strong><span class="pq-sim">Simulation</span>
            <span class="pq-filename">${challenge?esc(challenge.filename):n>=9?"Practice.pptx":fileName}</span><span id="pq-saved"></span>
            ${button("save","Save","Save")}${button("undo","Undo","Undo2")}${challenge?"":button("reset",w.inspect?"Reload file":"Reset task","RotateCcw")}
          </div>
          <div id="pq-tabs">${tabs.map(key=>`<button data-p-tab="${key}">${key}</button>`).join("")}</div>
          <div id="pq-tools"></div>
          <div class="pq-body">
            <div id="pq-slides" role="group" aria-label="Slides"></div>
            <div class="pq-edit">
              <div class="pq-stage"><div id="pq-canvas"></div></div>
              <div class="pq-fields">
                <label>Title<input id="pq-title" maxlength="48" autocomplete="off"></label>
                <label id="pq-writing"><span id="pq-text-label">Slide text</span><textarea id="pq-text" maxlength="170" rows="2"></textarea></label>
                <div id="pq-chart-data" hidden></div>
                <label>Speaker notes<textarea id="pq-notes" rows="1" maxlength="420" placeholder="Add notes for the presenter"></textarea></label>
              </div>
            </div>
          </div>
          <div class="pq-status"><span id="pq-position"></span><span id="pq-stale"></span>${command("playNow","Present","Play")}</div>
        </section>
      </div>
      <div id="pq-dialog" role="dialog" aria-label="Insert an object" hidden></div>
      <div id="pq-show" tabindex="-1" aria-label="Slide show" hidden></div>`;
    if(!challenge) menu();
    draw();
    persist();
    get("heading").focus({preventScroll:true});
  }

  function act(id) {
    const s=current(),d=w.deck,slides=d.slides;
    switch(id){
      case "save":return saveDeck();
      case "reopen":
        if(challenge && !w.saved) return;
        if(w.inspect || !w.saved) {
          delete studio.edit;
          launch("saved",true);
        } else {
          modify(()=>{w.deck=clone(w.saved); slideNo=0;shapeNo=0;});
        }
        return;
      case "add":case "duplicate":
        if(slides.length>=6) return;
        return modify(()=>{
          for(const item of slides) if(item.link?.target>slideNo) item.link.target++;
          slides.splice(slideNo+1,0,id==="add"?T.slide("action"):clone(s));
          slideNo++;shapeNo=0;w.followed=false;
        });
      case "remove":
        if(slides.length<2) return;
        return modify(()=>{
          slides.splice(slideNo,1);
          for(const item of slides) if(item.link){
            if(item.link.target===slideNo) item.link=null;
            else if(item.link.target>slideNo) item.link.target--;
          }
          slideNo=Math.min(slideNo,slides.length-1);shapeNo=0;w.followed=false;
        });
      case "up":return swap(slideNo-1);
      case "down":return swap(slideNo+1);
      case "chart":return pickSource();
      case "import":{
        const item=pair[selectedSource];
        if(!item || item.error) return;
        hidePicker();
        return modify(()=>{s.chart=clone(item);});
      }
      case "refresh":
        if(!source()) return feedback(noSource);
        if(source().error) return feedback(source().error);
        modify(()=>{s.chart=clone(source());});
        return feedback("Chart refreshed. Check your conclusion against the current totals.",true);
      case "picture":
        return picker("Insert picture",`<div class="pq-pictures">${Object.entries(gallery).map(([key,label])=>
          `<button type="button" data-picture="${key}">${A.picture(key)}<span>${label}</span></button>`).join("")}</div>`);
      case "cancel":return hidePicker();
      case "review":{
        const problems=[];
        if(d.size<28) problems.push("Choose body text of at least 28 pt.");
        if(d.theme==="mist") problems.push("Use a stronger contrast between text and background.");
        if(slides.some(item=>!item.title.trim())) problems.push("Give each slide a title.");
        if(slides.some(item=>item.image&&!item.image.alt.trim())) problems.push("Describe each picture using alt text.");
        if(slides.some(item=>item.order[0]!=="title")) problems.push("Let the screen reader announce the title first.");
        return feedback(problems.join(" ")||"Text size, colour contrast and basic labels look good. Review the reading order.",!problems.length);
      }
      case "earlier":case "later":{
        const key=get("order").value, from=s.order.indexOf(key),to=from+(id==="earlier"?-1:1);
        if(!s.order[to]) return;
        modify(()=>{[s.order[from],s.order[to]]=[s.order[to],s.order[from]];});
        get("order").value=key;
        return;
      }
      case "align":return modify(()=>s.shapes.forEach(b=>b.y=205));
      case "distribute":return modify(()=>s.shapes.forEach((b,i)=>b.x=70+300*i));
      case "shape":
        if(s.shapes.length>=3) return;
        modify(()=>{shapeNo=s.shapes.length;s.shapes.push(T.box(shapeNo));});
        get("shape").focus();
        return;
      case "deleteShape":
        return modify(()=>{
          s.shapes.splice(shapeNo,1);
          s.shapes.forEach((item,i)=>item.x=70+300*i);
          shapeNo=0;
        });
      case "link":{
        const label=get("link").value.trim(),target=Number(get("target").value);
        if(!label || target===slideNo || !slides[target]) return feedback("Choose another slide and give the link a useful label.");
        return modify(()=>{s.link={target,label};w.followed=false;});
      }
      case "unlink":return modify(()=>{s.link=null;w.followed=false;});
      case "play":case "playNow":return runShow(0,true);
      case "from":return runShow(slideNo);
      case "previous":return runShow(showing-1);
      case "forward":return runShow(showing+1);
      case "stop":return stop();
    }
  }
  function follow(){
    const link=w.deck.slides[showing]?.link;
    if(!link || !w.deck.slides[link.target]) return;
    w.followed=showing===0;
    runShow(link.target);
  }
  function click(e) {
    if(showing!==null && e.target.closest("#pq-show .pq-present") && w.deck.slides[showing].link) {
      const rect=get("show").querySelector(".pq-present > svg").getBoundingClientRect();
      const scale=Math.min(rect.width/960,rect.height/540);
      const x=(e.clientX-rect.left-rect.width/2)/scale+480,y=(e.clientY-rect.top-rect.height/2)/scale+270;
      if(x>=50&&x<=518&&y>=443&&y<=504) return follow();
    }
    const b=e.target.closest("button");
    if(!b) return;
    const id=b.id.slice(3);
    if(id==="exit") return leave();
    if(ready) {
      if(id!=="next") return;
      if(retry) return launch(n);
      if(n===8) return leave(true);
      return launch(n===14?Math.min(studio.completed,8):n+1);
    }
    if(b.dataset.slide!=null) return go(Number(b.dataset.slide));
    if(b.dataset.pTab) return ribbon(b.dataset.pTab);
    if(b.dataset.source!=null) return pickSource(Number(b.dataset.source));
    if(b.dataset.picture) {
      hidePicker();
      modify(()=>{current().image={key:b.dataset.picture,size:30,alt:"",crop:"original"};});
      get("width").focus();
      return;
    }
    if(b.dataset.p) return act(b.dataset.p);
    if(id==="follow") return follow();
    if(id==="check") return check();
    if(id==="reset") return w.inspect?act("reopen"):launch(n,true);
    if(id==="save") return saveDeck();
    if(id==="undo" && undo.length) {
      const last=undo.pop();
      w.deck=last.deck;slideNo=w.index=last.index;shapeNo=0;w.followed=last.followed;
      feedback("");draw();persist();
    }
    if(id==="hint" || id==="steps"){
      P.help(studio,n);persist();
      const box=get("advice");
      box.textContent=T.task(n,alt,source())[id==="hint"?"hint":"steps"]+
        (done(n)?"":" Then try a fresh example independently.");
      box.hidden=false;
      box.scrollIntoView({block:"nearest"});
    }
  }
  function key(e) {
    e.stopPropagation();
    if(e.key==="Escape"){
      e.preventDefault();
      if(showing!==null) return stop();
      if(!get("dialog").hidden) return hidePicker();
      return leave();
    }
    if(ready||!get("dialog").hidden) return;
    if(showing!==null) {
      if(["ArrowRight","PageDown"," "].includes(e.key) && !(e.key===" " && e.target.closest("button"))) {
        e.preventDefault();return runShow(showing+1);
      }
      if(["ArrowLeft","PageUp"].includes(e.key)) {e.preventDefault();return runShow(showing-1);}
      return;
    }
    if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==="s"){e.preventDefault();saveDeck();}
    if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==="z" && !e.target.closest("input,textarea")){
      e.preventDefault();get("undo").click();
    }
    if(e.target.closest("[data-slide]") && ["ArrowUp","ArrowDown"].includes(e.key)){
      e.preventDefault();go(slideNo+(e.key==="ArrowDown"?1:-1));
      get("slides").querySelector('[aria-pressed="true"]').focus();
    }
  }
  function leave(finish=false) {
    const earned=!challenge && studio.completed===9&&!passedSkill(12);
    const workspace=challenge;
    persist();
    panel.close();panel.remove();panel=w=studio=pair=undo=challenge=null;
    if(workspace) return workspace.onClose();
    if(finish||earned) window.completePptCore();
    else window.exitPptStudio();
  }
  function createPanel() {
    panel=document.createElement("dialog");
    panel.id="pptStudio";panel.setAttribute("aria-labelledby","pq-heading");
    panel.addEventListener("cancel",e=>{e.preventDefault();if(showing!==null) stop();else if(!get("dialog").hidden) hidePicker();else leave();});
    panel.addEventListener("keydown",key);
    panel.addEventListener("click",click);
    panel.addEventListener("input",e=>{if(e.target.matches("input,textarea")) editField(e);});
    panel.addEventListener("change",e=>{
      const field=e.target;
      if(field===get("pick")) launch(field.value==="saved"?"saved":Number(field.value));
      else if(field.matches("select")) editField(e);
      else if(field===get("width")) field.value=current().image.size;
    });
    document.body.append(panel);
  }
  function openChallenge(ctx) {
    if(panel?.open || !isDeck(ctx.draft)) return;
    challenge={...ctx,draft:clone(ctx.draft)};
    w={deck:clone(ctx.draft),saved:isDeck(ctx.saved)?clone(ctx.saved):null,index:0,seen:[],followed:false};
    pair=clone(ctx.sources||[]);
    n=null;
    showing=null;
    ready=retry=false;
    slideNo=shapeNo=0;
    undo=[];
    tab="Home";
    createPanel();
    renderEditor(`
      <div class="pq-meta">Challenge files</div>
      <h2 id="pq-heading" tabindex="-1">Your presentation</h2>
      <div id="pq-version" hidden></div>
      <div id="pq-feedback" role="status" hidden></div>
      <div class="pq-brief">${ctx.brief}</div>
      <small>Save changes before returning to your brief.</small>`);
    panel.showModal();
    get("heading").focus({preventScroll:true});
  }
  function open(extension=null, coreIndex=null) {
    if(panel?.open || !unlocked(12)) return;
    studio=P.open(12);
    if(studio.completed===9&&!passedSkill(12)) return window.completePptCore();
    if(!studio.drafts || typeof studio.drafts!=="object") studio.drafts={};
    createPanel();
    const chosen=Number.isInteger(extension)&&extension>=0&&extension<6?9+extension:null;
    const resume=Number.isInteger(studio.active)&&studio.active>=0&&studio.active<15&&!done(studio.active)&&
      (studio.active===studio.completed || studio.active>=9);
    const core=Number.isInteger(coreIndex) && coreIndex>=0 && coreIndex<9 && coreIndex<=studio.completed;
    launch(core ? coreIndex : (chosen??(resume?studio.active:studio.completed===9?(savedFile()?"saved":0):studio.completed)));
    panel.showModal();get("heading").focus({preventScroll:true});
  }
  return {open,openChallenge,titles:T.titles.slice()};
})();
