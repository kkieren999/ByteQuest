// Excel simulation. The working draft, the last manually saved copy and the
// completed survey are distinct so retries and optional work cannot erase it.
window.excelStudio = (() => {
  const X=ExcelEngine, T=ExcelTasks, P=skillProgress;
  const filename="Club votes.xlsx";
  const by=id=>panel.querySelector("#xq-"+id);
  const btn=(id,text,ic)=>`<button id="xq-${id}" type="button">${ic?icon(ic,16):""}${text}</button>`;
  const cmd=(id,text,ic)=>`<button data-x="${id}" type="button">${ic?icon(ic,16):""}${text}</button>`;
  const sel=(id,label,values)=>`<select id="xq-${id}" aria-label="${label}">${values.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join("")}</select>`;
  const clone=object=>structuredClone(object);
  const done=i=>P.done(studio,i);
  let panel,studio,w,n,alt,grid,tab,selection,history,notes,ready,retry,challenge;
  const tabs=["File","Home","Insert","Formulas","Data"];
  const validBook=b=>!!b && typeof b.cells==="object" && !!b.cells && !!b.formats && !!b.widths &&
    typeof b.sheetName==="string" && (!b.validation || Array.isArray(b.validation.options)) &&
    (!b.chart || typeof b.chart.title==="string") && JSON.stringify(b).length<140000;
  const completedFile=()=>challenge ? null : progressBook().shelf?.[11]?.find(f=>f.name===filename && validBook(f.workbook));
  function persist(saved=false) {
    if(challenge) {
      // Drafts stay resumable but only an explicit save changes the workbook
      // available to PowerPoint. Never borrow from the teaching survey.
      if(saved) challenge.onSave(clone(w.saved));
      else challenge.onDraft(clone(w.book));
    } else save();
    const message=$("#autosave");
    by("storage").textContent=message?.dataset.state==="error"?message.title:"";
  }
  function feedback(text,ok=false) {
    const box=by("feedback");
    box.textContent=text;
    box.classList.toggle("xq-good",ok);
    box.hidden=!text;
    if(text) box.scrollIntoView({block:"nearest"});
  }
  function status(text) { by("notice").textContent=text; }
  function summary() {
    const passed=studio.extensions.filter(Boolean).length;
    by("count").textContent=studio.completed+"/9 core · "+passed+"/6 optional";
    by("progress").innerHTML=T.titles.map((title,i)=>`<i title="${esc(title)}" class="${done(i)?"passed":""} ${i===n?"current":""}"></i>`).join("");
    by("pick").innerHTML=[["Core skills",0,9],["Free extensions",9,15]].map(([label,a,z])=>
      `<optgroup label="${label}">${T.titles.slice(a,z).map((name,j)=>{
        const i=a+j;
        return `<option value="${i}" ${i===n?"selected":""} ${i<9&&i>studio.completed?"disabled":""}>${done(i)?"✓ ":""}${j+1}. ${esc(name)}</option>`;
      }).join("")}</optgroup>`).join("");
  }
  function ribbon(name) {
    tab=name;
    by("tabs").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.xTab===name));
    const tools=by("tools");
    if(name==="Home") {
      tools.innerHTML=cmd("bold","Bold","Bold")+cmd("autofit","AutoFit","Columns2")+
        sel("format","Number format",[["general","General"],["number","Number"],["currency","Currency"],["percent","Percentage"]])+
        cmd("fill","AutoFill","ArrowDown")+'<span class="xq-divider"></span>'+
        cmd("highlight","Highlight ≥","Highlighter")+'<input id="xq-threshold" aria-label="Highlight threshold" type="number" value="10">';
    } else if(name==="Data") {
      tools.innerHTML=sel("column","Sort and filter column",[..."DABCEFGH"].map(k=>[k,"Col "+k]))+
        sel("order","Sort order",[["desc","Largest first"],["asc","Smallest first"]])+cmd("sort","Sort","ArrowUpDown")+
        '<span class="xq-divider"></span><label>≥ <input id="xq-min" type="number" value="10" aria-label="Minimum count"></label>'+
        cmd("filter","Filter")+cmd("clear","Clear")+'<span class="xq-divider"></span>'+
        '<label>List <input id="xq-options" placeholder="Item,Item" maxlength="80" autocomplete="off"></label>'+cmd("validate","Dropdown","ChevronDown");
    } else if(name==="Insert") {
      tools.innerHTML=cmd("chart",w.book.chart?"Edit chart":"Chart","Table2")+
        '<span>Column, bar, pie or scatter · Select the data or enter two ranges.</span>';
    } else if(name==="Formulas") {
      tools.innerHTML=cmd("sum","AutoSum","Sigma")+cmd("mean","Average")+
        '<span class="xq-divider"></span><span>Also available &nbsp; MIN · MAX · MEDIAN · MODE.SNGL · IF</span>';
    } else {
      tools.innerHTML=cmd("save","Save","Save")+cmd("reopen","Reopen saved copy","FolderOpen")+
        '<span>Simulated files stay in this browser. Use fictional details only.</span>';
      tools.querySelector("[data-x=reopen]").disabled=!(w.saved || completedFile());
      if(completedFile() && w.saved && !w.inspecting) {
        tools.querySelector("span").remove();
        tools.insertAdjacentHTML("beforeend",cmd("survey","Open completed survey","Table2"));
      }
    }
    syncTools();
  }
  function syncTools() {
    const b=w.book;
    if(by("format")) {
      by("format").value=b.formats[selection.split(":")[0]]?.format||"general";
      by("tools").querySelector("[data-x=bold]").setAttribute("aria-pressed",
        X.refs(selection).every(k=>b.formats[k]?.bold));
    }
    if(n===0) {
      const steps=[w.events.single,w.events.block,w.events.visited&&w.events.returned,
        b.sheetName.toLowerCase()===(alt?"activities":"clubs")];
      by("milestones").textContent=steps.filter(Boolean).length+" of 4 actions complete";
    }
    by("main").textContent=b.sheetName;
    by("main").setAttribute("aria-pressed",!notes);
    by("notes").setAttribute("aria-pressed",notes);
    by("rename").disabled=notes;
    by("undo").disabled=notes || !history.length;
    by("tools").inert=notes;
    by("show").hidden=notes || !b.chart;
    by("save").disabled=notes;
    by("saved").textContent=w.saved && JSON.stringify(w.saved)===JSON.stringify(b)?"Saved":"Draft";
    by("markers").textContent=b.filter?"Filter on · "+b.filter.column+" ≥ "+b.filter.min:"";
  }
  function chart(editing=false, visible=true) {
    const host=by("chart");
    host.replaceChildren();
    host.hidden=notes || !visible || (!editing && !w.book.chart);
    if(host.hidden) return;
    host.scrollTop=0;
    ExcelCharts.render(host,w.book,{
      editing,selection,
      onApply(data) {
        change(()=>{w.book.chart=data;},"Chart inserted. Edit a count to see the chart update.");
        chart();
        ribbon(tab);
      },
      onCancel:()=>chart(),onEdit:()=>chart(true),onClose:()=>chart(false,false)
    });
  }
  function mount() {
    grid?.destroy();
    grid=ExcelGrid.mount(by("grid"),{
      book:notes?T.notes(alt):w.book,selection,readOnly:notes,
      onSelect(range){
        selection=range;
        if(!notes){
          if(n===0) {
            const hit=range===(alt?"C3":"B4")?"single":range===(alt?"A1:D5":"A2:C6")?"block":null;
            if(hit && !w.events[hit]) {w.events[hit]=true;persist();}
          }
          ExcelCharts.select(range);
        }
        syncTools();
      },
      onEdit(updates){
        for(const [key,value] of Object.entries(updates)){
          if(value.length>512) { feedback("Use at most 512 characters per cell."); return false; }
          if(!X.accepts(w.book,key,value)) {
            feedback("Use a dropdown choice in "+key+"."); return false;
          }
        }
        change(()=>Object.assign(w.book.cells,updates),"Ready",false);
        for(const key of Object.keys(updates)) {
          const warning=X.explain(X.value(w.book,key));
          if(warning) { feedback(key+" · "+warning); break; }
        }
        return true;
      },
      onCommand:command,
    });
    chart();
    syncTools();
  }
  function change(apply,message,refresh=true) {
    const before=clone({book:w.book,events:w.events});
    if(apply()===false) return false;
    history.push(before);
    if(history.length>30) history.shift();
    feedback("");
    status(message);
    if(refresh) grid.refresh();
    ExcelCharts.refresh();
    syncTools();
    persist();
    return true;
  }
  function command(id,detail) {
    if(ready) return;
    if(id==="error") return feedback(detail);
    if(notes || !grid.commit()) return;
    const b=w.book, e=w.events, range=selection, refs=X.refs(range);
    const style=data=>refs.forEach(key=>{b.formats[key]={...b.formats[key],...data};});
    const reject=msg=>{feedback(msg);return false;};
    if(id==="undo") {
      if(!history.length) return;
      Object.assign(w,history.pop());
      w.events.undo=true;
      mount(); persist(); feedback(""); status("Last action undone.");
    } else if(id==="save") {
      w.saved=clone(b);
      if(w.inspecting) storeSurvey();
      syncTools(); persist(true); feedback("");
      status(challenge?"Saved "+challenge.filename:"Saved a copy in this simulation.");
      if(tab==="File") ribbon(tab);
    } else if(id==="survey" && completedFile()) {
      launch(8,false,completedFile().workbook);
    } else if(id==="reopen") {
      const source=w.saved || completedFile()?.workbook;
      if(!source) return;
      if(!w.saved) {
        // Inspect the finished workbook without affecting any draft or task credit.
        launch(8,false,source);
      } else {
        history.push(clone({book:b,events:e}));
        w.book=clone(source);
        mount(); persist();
      }
      status("Reopened saved copy.");
    } else if(id==="bold") {
      const bold=!refs.every(k=>b.formats[k]?.bold);
      change(()=>style({bold}),bold?"Bold applied.":"Bold removed.");
    } else if(id==="format") {
      change(()=>style({format:by("format").value}),"Number format applied.");
    } else if(id==="autofit") {
      const columns=detail?[detail]:[...new Set(refs.map(k=>k[0]))];
      change(()=>{
        for(const c of columns) {
          const size=Math.max(...X.refs(c+"1:"+c+"24").map(k=>String(X.value(b,k)).length));
          b.widths[c]=Math.min(320,Math.max(70,25+size*8));
        }
        e.fit=[...new Set([...(e.fit||[]),...columns])];
      },"Column width fitted.");
    } else if(id==="fill") {
      const area=detail||range;
      change(()=>{
        if(!X.fill(b,area)) return reject("Select one column or row including a starting formula or two numbers.");
        if(area==="D2:D6") e.formulaFill=true;
        if(area==="F2:F6") e.seriesFill=true;
      },"AutoFill applied. Check the references.");
    } else if(id==="highlight") {
      const value=by("threshold").value;
      if(!value) return reject("Enter the minimum number to highlight.");
      change(()=>{b.conditional={range,threshold:Number(value)};},"Highlight rule applied.");
    } else if(id==="validate") {
      const options=[...new Set(by("options").value.split(",").map(x=>x.trim()).filter(Boolean))];
      if(options.length<2) return reject("Separate at least two choices with a comma.");
      change(()=>{b.validation={range,options};},"Dropdown applied.");
    } else if(id==="sort" || id==="filter") {
      const column=by("column").value, desc=by("order").value==="desc";
      const last=challenge && b.cells.E1?"E":"D", area="A1:"+last+"6";
      if(range!==area) return reject("Select "+area+", including the headings. Keep the names, counts and totals together.");
      if(challenge && column>last) return reject("Choose a column inside the selected table.");
      if(id==="sort"){
        change(()=>{
          X.sort(b,range,column,desc);
          e.sorted=column==="D" && desc; e.filtered=e.cleared=false;
        },"Sorted the table. Names moved with counts.");
      } else {
        if(!by("min").value) return reject("Enter a minimum value for the filter.");
        const min=Number(by("min").value);
        change(()=>{
          b.filter={range,column,min};
          e.filtered=e.sorted && column==="D" && min===(alt?12:10);
          e.cleared=false;
        },"Filter applied. Choose Clear to restore the rows.");
      }
    } else if(id==="clear") {
      if(b.filter) change(()=>{b.filter=null;e.cleared=true;},"All rows visible.");
    } else if(id==="sum" || id==="mean") {
      const key=refs[0], column=key[0];
      const row=Number(key.slice(1)), across=challenge && column==="D" && row>=2 && row<=6;
      if(refs.length>1 || (!across && ![7,8].includes(row)))
        return reject(challenge?"Select a single result cell in D2:D6, or a summary cell in row 7 or 8.":"Select a result cell in row 7 or 8 first.");
      const source=across?"B"+row+":C"+row:column+"2:"+column+"6";
      const raw="="+(id==="sum"?"SUM":"AVERAGE")+"("+source+")";
      change(()=>{b.cells[key]=raw;},raw);
    } else if(id==="chart") chart(true);
  }

  function storeSurvey() {
    const workbook=clone(w.saved);
    const content={...X.chartData(workbook),chart:!!workbook.chart,type:workbook.chart?.type,
      ranges:[workbook.chart?.labels,workbook.chart?.values],formula:workbook.cells.D7};
    const file={id:1101,alternate:alt,p:"docs",name:filename,lessonDoc:true,modified:Date.now(),content,workbook};
    // Keep one comparison version inside this file and leave legacy Clubs.xlsx intact.
    const shelf=progressBook().shelf??={};
    const files=Array.isArray(shelf[11])?shelf[11]:[];
    const prior=studio.checkpoint?.next===8 && validBook(studio.checkpoint.book)?studio.checkpoint.book:null;
    const current=PptSource.versioned(file,files.find(old=>old?.name===filename),prior);
    shelf[11]=[current,...files.filter(old=>old?.name!==filename)];
  }
  function check(){
    if(w.inspecting) return;
    if(ready || !grid.commit()) return;
    if(notes) return feedback("Return to your working sheet first.");
    const issue=T.issue(n,alt,w);
    if(issue) return feedback(issue);
    const firstPass=!done(n);
    if(firstPass && !alt && n<8) studio.checkpoint={next:n+1,book:clone(w.book)};
    retry=P.pass(studio,n);
    if(firstPass && !retry && n===8) {
      storeSurvey();
      delete studio.checkpoint;
    }
    delete studio.drafts[n];
    delete studio.active;
    ready=true;
    persist(); summary();
    by("app").inert=true;
    by("pick").disabled=true;
    by("answer")?.setAttribute("disabled","");
    by("help").hidden=by("advice").hidden=by("check").hidden=true;
    feedback(retry?"That works. Try a different example independently.":n===8?
      "Nine core skills complete. Your chart, formulas and results are saved.":"Correct. You’ve completed this skill.",true);
    const next=by("next");
    next.textContent=retry?"Try on my own":n===8?"Finish Excel":n===14?"Back to core":n>=9?"Next extension":"Next skill";
    next.hidden=false;
    next.focus();
  }
  function renderWorkbook(guide) {
    panel.innerHTML=`
      <div class="xq-top">
        <img src="assets/mascots/click.png" alt=""><strong>Byte<span>Quest</span></strong>
        <span id="xq-count">${challenge?"Challenge workbook":""}</span><div id="xq-progress" aria-hidden="true"></div>
        ${challenge?btn("exit","Back to brief","ArrowLeft"):btn("exit","Exit Excel","X")}
      </div>
      <div class="xq-work">
        <section class="xq-guide">
          ${guide}
          <small id="xq-storage" role="alert"></small>
          <small>Practice workbook · Use fictional data only.</small>
        </section>
        <section id="xq-app" aria-label="Excel simulation">
          <div class="xq-bar">
            <img src="assets/excel.png" alt=""><strong>Excel</strong><span class="xq-sim">Simulation</span>
            <span class="xq-file">${esc(challenge?challenge.filename:n>=9?"Practice.xlsx":filename)}</span><span id="xq-saved"></span>
            ${btn("save","Save","Save")}${btn("undo","Undo","Undo2")}${challenge?"":btn("reset","Reset task","RotateCcw")}
          </div>
          <div id="xq-tabs">${tabs.map(t=>`<button data-x-tab="${t}">${t}</button>`).join("")}</div>
          <div id="xq-tools"></div>
          <div class="xq-body"><div id="xq-grid"></div><div id="xq-chart" hidden></div></div>
          <div class="xq-sheets">
            ${btn("main","")}<input id="xq-sheetname" aria-label="Worksheet name" maxlength="31" hidden>
            ${btn("notes","Survey notes")}${btn("rename","Rename","PenLine")}${btn("show","View chart","Table2")}
          </div>
          <div class="xq-status"><span id="xq-notice" role="status">Ready</span><b id="xq-markers"></b><span>English (Australia)</span></div>
        </section>
      </div>`;
  }
  function launch(i,reset=false,inspect=null) {
    if(!Number.isInteger(i) || i<0 || i>14 || i<9 && i>studio.completed) return;
    n=i;
    alt=!!studio.alternate[n];
    const prior=studio.checkpoint?.next===n && validBook(studio.checkpoint.book)?studio.checkpoint.book:null;
    const draft=studio.drafts[n];
    const resume=!reset && !inspect && draft?.alt===alt && validBook(draft.book) &&
      draft.events && typeof draft.events==="object" && (!draft.saved || validBook(draft.saved));
    w=resume?draft:{book:inspect?clone(inspect):T.start(n,alt,prior),events:{},alt,answer:""};
    if(inspect) {
      alt=completedFile()?.alternate===true;
      w.saved=clone(inspect);
      w.inspecting=true;
    }
    else {
      studio.drafts[n]=w;
      studio.active=n;
    }
    selection="A1"; notes=false; ready=false; retry=false; history=[];
    const task=inspect?{
      goal:"Change a class count and compare the total, mean and chart. Choose Save to update your survey or Reload file to undo unsaved changes. Your completed skills stay recorded."
    }:T.task(n,alt);
    const stage=done(n)?"Replay":studio.retries[n]?"Independent retry":resume?"Resume":"Your turn";
    renderWorkbook(`
          <label for="xq-pick">Excel skills</label><select id="xq-pick"></select>
          <div class="xq-meta">${n<9?"Core "+(n+1)+" of 9":"Extension "+(n-8)+" of 6"} · ${stage}</div>
          <h2 id="xq-heading" tabindex="-1">${T.titles[n]}</h2>
          <p>${esc(task.goal)}</p>
          ${n===0?'<b id="xq-milestones" role="status"></b>':""}
          ${task.options?`<label for="xq-answer">Your conclusion</label>${sel("answer","Your conclusion",[["","Choose an explanation…"],...task.options])}`:""}
          <div id="xq-help">${btn("hint","Hint","Lightbulb")}${btn("steps","Show me","MousePointerClick")}</div>
          <div id="xq-advice" aria-live="polite" hidden></div>
          <div id="xq-feedback" role="status" hidden></div>
          <div class="xq-actions">${btn("check","Check my work","CheckCircle2")}<button id="xq-next" hidden></button></div>`);
    if(by("answer")) by("answer").value=w.answer;
    if(n===14 && alt) by("notes").hidden=true;
    summary();
    ribbon("Home");
    mount();
    persist();
    if(inspect) {
      by("heading").textContent="Your saved survey";
      by("help").hidden=by("check").hidden=true;
      by("reset").textContent="Reload file";
      panel.querySelector(".xq-meta").textContent="Workbook · Explore";
      by("pick").add(new Option("Saved club survey","saved",true,true));
      status("Reopened saved copy.");
    }
    by("heading").focus({preventScroll:true});
  }
  function rename(commit) {
    const field=by("sheetname");
    if(field.hidden) return;
    const name=field.value.trim();
    if(commit && name!==w.book.sheetName) {
      if(!name || /[\\/?*\[\]:]/.test(name) || name.toLowerCase()==="survey notes")
        feedback("Choose a valid, unique sheet name.");
      else change(()=>{w.book.sheetName=name;},"Sheet renamed.");
    }
    field.hidden=true;
    by("main").hidden=false;
  }
  function leave(finish=false) {
    if(!ready) grid.commit();
    const ctx=challenge;
    const earned=!ctx && studio.completed===9 && !passedSkill(11);
    if(!ctx) persist();
    grid.destroy();
    panel.close();
    panel.remove();
    panel=grid=w=history=studio=challenge=null;
    if(ctx) return ctx.onClose();
    if(finish || earned) window.completeExcelCore();
    else window.exitExcelStudio();
  }
  function click(event) {
    const button=event.target.closest("button");
    if(!button) return;
    const id=button.id.slice(3);
    if(id==="exit") return leave();
    if(ready) {
      if(id!=="next") return;
      if(retry) return launch(n);
      if(n===8) return leave(true);
      return launch(n===14?Math.min(studio.completed,8):n+1);
    }
    if(button.dataset.xTab) return ribbon(button.dataset.xTab);
    if(button.dataset.x) return command(button.dataset.x);
    if(id==="check") return check();
    if(id==="undo" || id==="save") return command(id);
    if(id==="reset") return w.inspecting?command("reopen"):launch(n,true);
    if(id==="hint" || id==="steps"){
      P.help(studio,n);
      persist();
      const box=by("advice");
      box.hidden=false;
      box.textContent=T.task(n,alt)[id==="hint"?"hint":"steps"]+
        (done(n)?"":" Then try a new example on your own.");
      box.scrollIntoView({block:"nearest"});
    }
    if(id==="show") chart();
    if(id==="notes" || id==="main"){
      grid.commit();
      notes=id==="notes";
      if(notes) w.events.visited=true;
      else if(w.events.visited) w.events.returned=true;
      selection="A1";
      mount(); persist();
      status(notes?"Survey notes · Read only":"Ready");
    }
    if(id==="rename"){
      by("main").hidden=true;
      const field=by("sheetname");
      field.hidden=false;field.value=w.book.sheetName;field.focus();field.select();
    }
  }
  function createPanel() {
    panel=document.createElement("dialog");
    panel.id="excelStudio";
    panel.setAttribute("aria-labelledby","xq-heading");
    panel.addEventListener("cancel",e=>{e.preventDefault();leave();});
    panel.addEventListener("click",click);
    panel.addEventListener("dblclick",e=>{if(e.target===by("main") && !notes) by("rename").click();});
    panel.addEventListener("change",e=>{
      if(e.target===by("pick")) launch(Number(e.target.value));
      else if(e.target===by("answer")) {w.answer=e.target.value;persist();}
      else if(e.target===by("format")) command("format");
    });
    panel.addEventListener("focusout",e=>{if(e.target.id==="xq-sheetname") rename(true);});
    panel.addEventListener("keydown",e=>{
      e.stopPropagation();
      if(e.target.id==="xq-sheetname" && ["Enter","Escape"].includes(e.key)){
        e.preventDefault(); rename(e.key==="Enter"); by("main").focus();
      } else if(!e.defaultPrevented && (e.ctrlKey||e.metaKey) && e.key.toLowerCase()==="s"){
        e.preventDefault(); command("save");
      }
    });
    document.body.append(panel);
  }
  function openChallenge(ctx) {
    if(panel?.open) return;
    challenge=ctx;
    w={book:clone(ctx.draft),saved:ctx.saved?clone(ctx.saved):null,events:{}};
    n=null; alt=false; selection="A1"; notes=ready=retry=false; history=[];
    createPanel();
    renderWorkbook(`
          <div class="xq-meta">Source record</div>
          <h2 id="xq-heading" tabindex="-1">${esc(ctx.title)}</h2>
          <div class="xq-source">${ctx.brief}</div>
          <div id="xq-feedback" role="status" hidden></div>`);
    by("notes").hidden=true;
    ribbon("Home");
    mount();
    panel.showModal();
    by("heading").focus({preventScroll:true});
  }
  function open(extension=null, coreIndex=null) {
    if(panel?.open || !unlocked(11)) return;
    studio=P.open(11);
    if(studio.completed===9 && !passedSkill(11)) return window.completeExcelCore();
    if(!studio.drafts || typeof studio.drafts!=="object" || Array.isArray(studio.drafts)) studio.drafts={};
    createPanel();
    const choice=Number.isInteger(extension)&&extension>=0&&extension<6?extension+9:null;
    const resume=Number.isInteger(studio.active) && studio.active>=0 && studio.active<15 &&
      (studio.active>=9 || studio.active<=studio.completed) && !done(studio.active);
    const core=Number.isInteger(coreIndex) && coreIndex>=0 && coreIndex<9 && coreIndex<=studio.completed;
    launch(core ? coreIndex : (choice??(resume?studio.active:studio.completed===9?0:studio.completed)));
    panel.showModal();
    by("heading").focus({preventScroll:true});
  }
  return {open,openChallenge,titles:T.titles.slice()};
})();
