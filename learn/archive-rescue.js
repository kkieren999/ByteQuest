// A practice copy of the student's school tree. Every file operation goes
// through the case model. Selection, navigation history and clipboard are local.
window.ArchiveRescue = (() => {
  function brief(r) {
    const text=esc(r.brief).replace(esc(r.date),"<strong>"+esc(r.date)+"</strong>")
      .replace(esc(r.clue),"<strong>"+esc(r.clue)+"</strong>")
      .replace(" Keep both copies","</p><p>Keep both copies");
    return "<p>"+text+"</p>";
  }
  function hint(r) {
    const tip = [
      "Search for a shared part of the name. Check the date and observations inside each copy.",
      "Use the subject and term in this new brief. The subject shortcuts open your school folders.",
      "A deleted folder can take all its files with it. Recover the folder before looking inside.",
      "A word like Final in a filename is only a label. Look inside the documents.",
      "An older save can contain more observations than the file you see today. Look for version history.",
      "A conflict means two copies disagree. Protect both before checking sync.",
      "An interrupted move can leave the report at its source. Check both folders before and after retrying."
    ];
    return '<p>'+tip[r.v]+'</p>';
  }
  function show(r) {
    const recover = r.v===4 ? "Select the OneDrive draft. Open History and restore the previous version as a separate file."
      : r.v===2 ? "Restore the missing folder from the Recycle Bin. Open it in Downloads."
      : "Open the Recycle Bin. Compare the reports and restore the one with the new observation.";
    return '<p>Search for <b>report</b>. Open the draft in OneDrive and rename it <b>Field report draft</b>.</p>'+
      '<p>'+recover+' Open the recovered report, rename it <b>Field report latest</b> and cut it.</p>'+
      '<p>Open '+esc(r.subject)+' › Term '+esc(String(r.term))+' and paste.'+
      (r.v===6?' Retry the interrupted move, then check Downloads and the term folder again.':'')+
      (r.v===5?' Keep both versions when OneDrive reports a conflict.':'')+
      ' Wait for sync and reopen the current report to check its contents.</p>';
  }
  function mount(host,r,ctx) {
    const M=ArchiveModel, tree=driveStudio.tree(), stack=[];
    const file=id=>r.files.find(f=>f.id===id);
    const label=id=>id==="bin"?"Recycle Bin":file(id)?.name || tree.label(id);
    const path=id=>id==="bundle"?["down","bundle"]:tree.path(id);
    const parent=id=>id==="bundle"?"down":tree.up(id);
    const locate=id=>path(id).map(label).join(" › ");
    const picture=id=>img(({down:"down",od:"onedrive",bin:"bin"})[id]||
      (file(id)&&!file(id).dir?"winWord":"folder"));
    const $=s=>host.querySelector(s);
    const cmd=(id,title,symbol,help=title)=>`<button type="button" data-ar="${id}" title="${esc(help)}" aria-label="${esc(title)}">${symbol?icon(symbol,17):""}<span>${esc(title)}</span></button>`;
    const action=(type,id,value)=>{
      const issue=M.act(r,type,id,value);
      ctx.changed();
      return issue;
    };
    let selected=null,cut=null,query="",dialog="",rows=[];
    function say(text,problem=false) {
      const box=$(".ar-message");
      box.textContent=text;
      box.classList.toggle("ar-error",problem);
    }
    function items(){
      if(query) return r.files.filter(f=>f.p!=="history" &&
        !(f.p==="bundle" && file("bundle")?.p==="bin") &&
        f.name.toLowerCase().includes(query.toLowerCase())).map(f=>f.id);
      const folders=r.at==="od"?["year"]:r.at==="year"?tree.subjects.map((_,i)=>"s"+i):
        /^s\d$/.test(r.at)?tree.folders[+r.at[1]].map(n=>r.at+"t"+n).sort():[];
      return folders.concat(r.files.filter(f=>f.p===r.at).map(f=>f.id));
    }
    function location(id) {
      return `<button type="button" data-ar-go="${id}" ${!query && id===r.at?'aria-current="location"':""}>${picture(id)}${esc(label(id))}</button>`;
    }
    function status(f) {
      if(f?.p==="bin") return icon("Trash2",15)+"Deleted";
      if(f ? path(f.p)[0]!=="od" : path(r.at)[0]!=="od") return icon("Monitor",15)+"Local";
      if(f?.id==="report" && r.sync==="conflict") return icon("TriangleAlert",15,"#aa4904")+"Conflict";
      if(f?.id==="report" && r.sync==="pending") return icon("RefreshCw",15,"#116abd")+"Syncing";
      if(f?.id==="report" && r.sync==="local") return icon("Clock",15)+"Waiting";
      return icon("CheckCircle2",15,"#027646")+"Synced";
    }
    function row(id) {
      const f=file(id), place=f?.p==="bin"&&f.original?label(f.original):null;
      const sub=query?locate(f.p):place?"From "+place:"";
      return `<button type="button" class="ar-row" data-ar-id="${id}" aria-pressed="false" title="${esc(label(id)+(sub?" · "+sub:""))}">
        <span>${picture(id)}<span>${esc(label(id))}${sub?`<small>${esc(sub)}</small>`:""}</span></span>
        <span>${esc(f?.modified||"")}</span><span>${status(f)}</span></button>`;
    }
    function select(id,focus=false) {
      selected=id;
      const f=file(id), bin=f?.p==="bin", editable=f&&!bin&&!f.dir;
      const enabled={back:stack.length,up:query||parent(r.at),open:id&&!((f?.dir)&&bin),
        cut:editable,paste:cut&&!query&&r.at!=="bin",rename:editable,restore:bin,
        history:f?.id==="older" && r.v===4 && file("report").p==="history"};
      for(const [name,ok] of Object.entries(enabled)) {
        const control=$('[data-ar="'+name+'"]');
        if(control) control.disabled=!ok;
      }
      for(const el of host.querySelectorAll("[data-ar-id]")){
        const active=el.dataset.arId===id;
        el.setAttribute("aria-pressed",active);
        el.classList.toggle("ar-cut",el.dataset.arId===cut);
        if(active&&focus) el.focus();
      }
      $(".ar-count").textContent=rows.length+" item"+(rows.length===1?"":"s")+(id?" · 1 selected":"");
    }
    function render(message="",problem=false,focus=false) {
      rows=items();
      dialog="";
      const conflict=r.sync==="conflict", pending=r.sync==="pending";
      const title=query?"Search results":label(r.at);
      const crumbs=path(r.at).map(id=>`<button type="button" data-ar-crumb="${id}">${esc(label(id))}</button>`).join(icon("ChevronRight",13));
      host.innerHTML=`<section class="ar-window" aria-label="File Explorer">
        <div class="ar-tab"><b>${query?icon("Search",16):picture(r.at)}${esc(title)}</b><span>File Explorer · Simulation</span></div>
        <div class="ar-nav">${cmd("back","Back","ArrowLeft","Back (Alt + Left)")}${cmd("up","Up","ArrowUp","Up (Alt + Up)")}
          <div class="ar-path">${img("explorer")}${query?"Search results in this PC":crumbs}</div>
          <form class="ar-search">${icon("Search",16)}<input type="search" id="ar-search" aria-label="Search all folders" placeholder="Search this PC" maxlength="64" autocomplete="off" value="${esc(query)}"></form>
        </div>
        <div class="ar-tools">
          ${cmd("open","Open","FolderOpen","Open (Enter)")}${cmd("cut","Cut","Scissors","Cut (Ctrl + X)")}
          ${cmd("paste","Paste","ClipboardPaste","Paste (Ctrl + V)")}${cmd("rename","Rename","TextCursorInput","Rename (F2)")}
          ${cmd("restore","Restore","RotateCcw","Restore from the Recycle Bin")}
          ${r.v===4?cmd("history","History","Clock3","Version history"):""}
          ${query?cmd("clear","Clear","X"):""}
        </div>
        <div class="ar-files">
          <nav aria-label="Folders">${location("down")}${location("bin")}<hr>${location("od")}${location("year")}
            ${tree.subjects.map((_,i)=>location("s"+i)).join("")}</nav>
          <div class="ar-list" tabindex="-1">
            <div class="ar-columns"><span>Name</span><span>Date modified</span><span>Status</span></div>
            ${rows.map(row).join("")||'<p class="ar-empty">'+(query?"No matching files. Try a shorter name.":"This folder is empty.")+"</p>"}
          </div>
        </div>
        <div class="ar-sync ${conflict?"ar-conflict":""}">${img("onedrive")}<div><strong>OneDrive · School</strong>
          <span>${conflict?"Sync conflict. Two versions need attention.":pending?"Sync in progress":r.sync==="synced"?"Up to date":"Ready"}</span></div>
          ${conflict?cmd("keep","Keep both","Files"):pending?cmd("sync","Wait for sync","RefreshCw"):icon("CheckCircle2",17,"#167459")}</div>
        <div class="ar-foot"><span class="ar-count"></span><span class="ar-message" role="status"></span></div>
      </section>`;
      select(rows.includes(selected)?selected:null,focus);
      if(focus&&!selected) $(".ar-list").focus();
      say(message||(cut?"Cut · "+label(cut):"Double-click an item or select it and choose Open."),problem);
    }
    function go(at,id=null,message="",remember=true) {
      const last={at:r.at,query};
      const issue=action("go",at);
      if(issue) return say(issue,true);
      if(remember&&(last.at!==at||query)) stack.push(last);
      query=""; selected=id;
      render(message,false,true);
    }
    function back() {
      const prev=stack.pop();
      if(!prev) return;
      go(prev.at,null,"",false);
      if(prev.query) search(prev.query,false);
    }
    function search(value,remember=true) {
      const term=value.trim();
      if(!term) return go(r.at);
      const issue=action("search",term);
      if(issue) return say(issue,true);
      if(remember) stack.push({at:r.at,query});
      query=term; selected=null;
      render("Results from Downloads, OneDrive and the Recycle Bin.",false,true);
    }
    function overlay(type,f) {
      dialog=type;
      const name=esc(f.name);
      let content;
      if(type==="rename") {
        content=`<h3>Rename file</h3><form class="ar-edit"><label for="ar-name">File name</label>
          <input id="ar-name" autocomplete="off" spellcheck="false" maxlength="64" value="${name}">
          <small>Keep the Word document extension (.docx).</small>
          <p role="alert" class="ar-error"></p><div><button type="submit">Rename</button>${cmd("close","Cancel")}</div></form>`;
      } else if(type==="history") {
        const previous=file("report");
        content=`<h3>Version history</h3><b>${name}</b><p>Current file · ${esc(f.modified)}</p>
          <div class="ar-paper"><b>Previous version · ${esc(previous.modified)}</b><p>${esc(previous.text)}</p></div>
          <p>Restore a separate copy to Downloads. The current file will stay in place.</p>
          <div class="ar-options">${cmd("restore","Restore a copy","RotateCcw")}${cmd("close","Close")}</div>`;
      } else {
        content=`<h3>${picture(f.id)}${name}</h3><p>${esc(locate(f.p))}</p>
          <div class="ar-paper"><b>${esc(f.text.split("\n")[0])}</b>
          <small>Modified ${esc(f.modified)}</small><p>${esc(f.text.split("\n").slice(1).join("\n"))}</p></div>
          <div class="ar-options">${cmd("close","Close preview")}</div>`;
      }
      $(".ar-window").inert=true;
      host.insertAdjacentHTML("beforeend",`<div class="ar-shade"><section class="ar-card" role="dialog" aria-label="${esc(type)}">${content}</section></div>`);
      if(type==="rename"){
        const input=$("#ar-name");
        input.focus();
        input.setSelectionRange(0,f.name.replace(/\.docx$/i,"").length);
      } else $('.ar-card [data-ar="close"]').focus();
    }
    function close(){
      dialog="";
      $(".ar-shade")?.remove();
      $(".ar-window").inert=false;
      select(selected,true);
    }
    function open(id) {
      if(!id) return;
      select(id);
      const f=file(id);
      if(!f||f.dir) return f?.p==="bin"?say("Restore this folder before opening it.",true):go(id);
      const issue=action("open",id);
      if(issue) return say(issue,true);
      overlay("preview",f);
    }
    function execute(key) {
      if(key==="close") return close();
      if(key==="restore") {
        const id=dialog==="history"?"report":selected;
        const issue=action("restore",id);
        if(dialog) close();
        return issue?say(issue,true):go(file(id).p,id,"Restored to "+locate(file(id).p)+".");
      }
      if(dialog) return;
      const f=file(selected);
      switch(key) {
        case "open":return open(selected);
        case "back":return back();
        case "up":return go(query?r.at:parent(r.at));
        case "clear":return go(r.at);
        case "rename":case "history":return overlay(key,f);
        case "cut":cut=selected;select(selected,true);return say("Cut · "+f.name+". Open a destination folder and paste.");
        case "paste":{
          const issue=action("move",cut,r.at);
          if(issue) return render(issue,true,true);
          selected=cut;cut=null;
          return render("Moved to "+locate(r.at)+".",false,true);
        }
        case "sync":case "keep":{
          const issue=action(key);
          return render(issue||(key==="keep"?"Both copies protected.":"OneDrive is up to date."),!!issue,true);
        }
      }
    }
    const lifetime=new AbortController();
    const listen=(type,fn)=>host.addEventListener(type,fn,{signal:lifetime.signal});
    listen("click",e=>{
      const b=e.target.closest("button");
      if(!b || b.disabled) return;
      const {ar,arId,arGo,arCrumb}=b.dataset;
      if(ar) execute(ar);
      else if(arId) select(arId);
      else if(arGo||arCrumb) go(arGo||arCrumb);
    });
    listen("dblclick",e=>{
      const row=e.target.closest("[data-ar-id]");
      if(row) open(row.dataset.arId);
    });
    listen("submit",e=>{
      e.preventDefault();
      if(e.target.classList.contains("ar-search")) return search($("#ar-search").value);
      if(dialog!=="rename") return;
      const issue=action("rename",selected,$("#ar-name").value);
      if(issue) { $(".ar-edit .ar-error").textContent=issue;$("#ar-name").focus();return; }
      render("Renamed "+label(selected)+".",false,true);
    });
    listen("input",e=>{if(e.target.id==="ar-search"&&!e.target.value&&query) {go(r.at);$("#ar-search").focus();}});
    listen("keydown",e=>{
      const consume=()=>{e.preventDefault();e.stopPropagation();};
      if(dialog) {
        if(e.key==="Escape") {consume();close();}
        return;
      }
      if(e.target.tagName==="INPUT") return;
      const key=e.key.toLowerCase(), id=e.target.closest("[data-ar-id]")?.dataset.arId;
      if(id&&key==="enter"){consume();return open(id);}
      if(id&&(key==="arrowdown"||key==="arrowup")&&!e.altKey) {
        consume();
        const next=rows[rows.indexOf(id)+(key==="arrowdown"?1:-1)];
        if(next) select(next,true);
        return;
      }
      const k=(e.ctrlKey||e.metaKey)?{x:"cut",v:"paste",f:"find"}[key]:
        e.altKey?{arrowup:"up",arrowleft:"back"}[key]:key==="f2"?"rename":null;
      if(!k) return;
      consume();
      if(k==="find") return $("#ar-search").select();
      const btn=$('[data-ar="'+k+'"]');
      if(btn&&!btn.disabled) execute(k);
    });
    render();
    return ()=>lifetime.abort();
  }
  return {mount,brief,hint,show};
})();
