/* Windows workspace for the excursion tasks. The clipboard, browser and notes
   belong to this attempt. No OS files, browser tabs or accounts are accessed. */
(()=>{
  const source=(list,id)=>list.find(x=>x.id===id);
  const names={files:["explorer","File Explorer"],edge:["edge","Edge"],note:["winWord","Word"]};
  const control=(id,label,glyph,extra="")=>`<button type="button" id="wd-${id}" ${extra}>${icon(glyph,16)}${label}</button>`;
  const opt=(value,label,current)=>`<option value="${esc(value)}" ${value===current?"selected":""}>${esc(label)}</option>`;
  const route=(id,tree=driveStudio.tree())=>tree.path(id).map(x=>tree.label(x)).join(" › ");
  const fmt=x=>`<b>${esc(x)}</b>`;
  function guide(r) {
    const t=r.target, file=fmt(t.fileName), current=fmt(t.tabTitle), older=fmt(t.oldTitle);
    const name=fmt(t.name),folder=fmt(route(t.folder)),subject=fmt(t.subject);
    if(r.id===22) return [
      `Plan a class note for ${fmt(t.topic)} using its PDF and updated notice. Recover the interrupted page. Compare the notices side by side and record the new start time. Include that time, the packing instruction and both source names in Word. Save ${name} in ${folder} and reopen it.`,
      `Choose the two sources in your plan. Keep both open when switching apps. Check the publication labels in Edge and use the most recent instructions.`,
      `Open the PDF in File Explorer and the updated notice in Edge. Look in Recently closed after the interruption. Use Split screen, record the revised time, then switch to Word. Include the PDF and notice titles. Save and reopen your note.`
    ];
    return ({
      2:[`Search by part of the name for ${file}. Confirm the file type and open the file.`,
        `Some filenames look alike. Use the extension after the dot to tell their formats apart.`,
        `In File Explorer, search for at least two letters in the name. Select PDF in the type filter, then open ${file}.`],
      3:[`Switch to your Word note, keeping the source open so you can return to it.`,
        `Use the taskbar at the bottom to change apps.`, `Choose Word on the taskbar or press F6 to cycle through the open apps.`],
      4:[`Your group needs the first version of the notice. Find ${older} in Edge.`,
        `Look for the correct excursion and version in the tab titles.`, `Select Edge on the taskbar. Find the tab labelled ${older} and open it.`],
      5:[`The new notice ${current} was closed by mistake. Recover it in Edge.`,
        `Edge keeps a history of closed pages.`, `Choose Recently closed in Edge. Select ${current} from the list.`],
      6:[`Compare the two ${fmt(t.topic)} notices side by side. Record the revised time.`,
        `Check which notice is newer before using its time.`, `Open ${current} in Edge. Choose Split screen and compare it with the draft. Enter the time from the update.`],
      7:[`Copy the revised time from ${current} into your Word note. Keep the note’s plain formatting.`,
        `The usual paste option may bring the original colours across.`, `In Edge, open the update and choose Copy time. Switch to Word and choose Keep text only.`],
      8:[`Save the revised note as ${name} in ${folder}. Reopen it to check the change survived.`,
        `Reopening the saved copy checks that the latest detail is in the file.`, `In Word, enter ${name}. Choose ${folder}, then select Save and Reopen.`],
      9:[`Keep ${current} handy by pinning its tab.`, `Pinning keeps a page at the start of the strip.`, `Select ${current} and choose Pin tab.`],
      10:[`Organise all open tabs into two subject groups named ${subject} and ${fmt(t.otherSubject)}.`,
        `Each page shows its subject. Tabs with the same group name belong together.`,
        `Open a tab and read its subject. Enter the subject as its group name and choose Group tab. Repeat for every tab.`],
      11:[`Recover the whole ${subject} group in Edge.`, `Look for a closed group rather than individual pages.`, `Choose Recently closed and restore the ${subject} group.`],
      12:[`Use clipboard history to recover the packing instruction from ${file} and add it to your Word note.`,
        `The most recently copied item may be unrelated. Check what you need in the PDF.`, `In Word, open Clipboard history and select the instruction that matches the PDF.`],
      13:[`Compare the notices. Give the revised notice at least 60% of the split view.`,
        `You can resize the two pages without closing either one.`, `In Edge, select ${current}. Turn on Split screen and use the size slider to give the selected page at least 60%.`],
      14:[`Return to your Word note using only the keyboard.`, `Focus the desktop, then use the keyboard to cycle through the apps.`, `Press F6 in this desktop until Word opens, or use Tab to focus Word on the taskbar and press Enter.`]
    })[r.index];
  }
  function plan(r) {
    if(r.id!==22)return "";
    return `<div class="wd-plan">
      <strong>${icon("ListChecks",17)} Plan</strong>
      <select id="wd-plan" aria-label="Deliverable">${opt("","Deliverable",r.plan)+[["note","Class note"],["email","Email"],["slides","Slides"]].map(([k,v])=>opt(k,v,r.plan)).join("")}</select>
      <select id="wd-planFile" aria-label="Source file">${opt("","Source file",r.planFile)+r.files.map(f=>opt(f.id,f.name,r.planFile)).join("")}</select>
      <select id="wd-planTab" aria-label="Source notice">${opt("","Source notice",r.planTab)+r.tabs.map(t=>opt(t.id,t.title,r.planTab)).join("")}</select>
    </div>`;
  }
  function fileList(r) {
    const text=r.query.trim().toLowerCase();
    const items=r.files.filter(f=>(!r.type||f.type===r.type)&&f.name.toLowerCase().includes(text));
    return `<div class="wd-columns"><span>Name</span><span>Type</span></div>`+
      (items.map(f=>`<button type="button" data-wd-file="${esc(f.id)}" aria-pressed="${f.id===r.file}">
        <span>${f.type==="DOCX"?img("winWord"):icon(f.type==="PDF"?"FileText":"Image",20,f.type==="PDF"?"#bc3128":"#2167b3")}${esc(f.name)}</span>
        <span>${esc(f.type)}</span></button>`).join("")||'<p class="wd-muted">No matches. Check the name or filter.</p>');
  }
  function files(r) {
    const f=source(r.files,r.file);
    return `<div class="wd-bar">${img("explorer")}<strong>File Explorer</strong><span>Downloads</span></div>
      <div class="wd-toolbar">
        <span class="wd-path">${img("down")} Downloads</span>
        <label class="wd-search">${icon("Search")}<input id="wd-query" type="search" placeholder="Search Downloads" aria-label="Search Downloads" value="${esc(r.query)}" maxlength="60" autocomplete="off"></label>
        <label>Type <select id="wd-type">${opt("","All types",r.type)+["PDF","DOCX","PNG"].map(x=>opt(x,x,r.type)).join("")}</select></label>
      </div>
      <div class="wd-browser">
        <div id="wd-list">${fileList(r)}</div>
        <section class="wd-preview" aria-label="Open document">${f?
          `<div class="wd-paper"><small>${esc(f.type)} · School file</small><h3>${esc(f.name)}</h3><p>${esc(f.text)}</p>${f.type==="PDF"?control("copy-fact","Copy fact","Copy"):""}</div>`:
          `<div class="wd-empty">${icon("FileSearch",40)}<strong>Preview</strong>Open a file to read it here.</div>`}</section>
      </div>`;
  }
  function notice(r,t) {
    if(!t)return `<div class="wd-empty">${icon("Globe",34)}Select an open tab or recover a closed page.</div>`;
    return `<article class="wd-notice">
      <div>${icon("GraduationCap",21)} ${esc(t.subject)} <span>School notices</span></div>
      <section><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p>
      ${t.id===r.target.tab?control("copy-time","Copy time","Copy"):""}</section>
    </article>`;
  }
  function edge(r,pop) {
    const open=r.tabs.filter(t=>!t.closed).sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned));
    const current=source(open,r.tab);
    const other=source(open,current?.id===r.target.earlier?r.target.tab:r.target.earlier);
    const closed=r.tabs.filter(t=>t.closed);
    const groups=[...new Set(closed.map(t=>t.group).filter(Boolean))];
    return `<div class="wd-tabs">${img("edge")}${open.map(t=>`<button type="button" data-wd-tab="${esc(t.id)}" aria-pressed="${r.tab===t.id}" title="${esc(t.title)}">
        ${t.pinned?icon("Pin",14):""}<span>${esc(t.title)}${t.group?`<small>${esc(t.group)}</small>`:""}</span></button>`).join("")}</div>
      <div class="wd-tools">
        <div class="wd-address">${icon("LockKeyhole",14)} notices.school.example</div>
        ${control("recent","Recently closed","Clock3",`aria-expanded="${pop==="recent"}"`)}
        ${control("split","Split screen","Columns2",`aria-pressed="${r.split}"`)}
        ${control("pin",current?.pinned?"Unpin tab":"Pin tab","Pin",`aria-pressed="${!!current?.pinned}"`)}
      </div>
      ${r.index===10?`<div class="wd-tools"><label>Tab group <input id="wd-group" value="${esc(current?.group||"")}" maxlength="32" placeholder="Name this group"></label>${control("assign","Group tab","FolderPlus")}</div>`:""}
      ${pop==="recent"?`<aside class="wd-popup"><strong>Recently closed</strong>
        ${groups.map(name=>`<button type="button" data-wd-restore-group="${esc(name)}">${icon("FolderOpen")}Restore ${esc(name)} group</button>`).join("")}
        ${closed.filter(t=>!t.group).map(t=>`<button type="button" data-wd-restore="${esc(t.id)}">${img("edge")}${esc(t.title)}</button>`).join("")}
        ${closed.length?"":"<span>No closed tabs</span>"}
      </aside>`:""}
      <div class="wd-pages" style="--wd-ratio:${r.split?Number(r.width):100}%">${r.split?notice(r,other):""}${notice(r,current)}</div>
      ${r.split?`<div class="wd-size"><label>Selected page <input id="wd-width" type="range" min="30" max="70" step="5" value="${Number(r.width)}"><output>${Number(r.width)}%</output></label>
        <label>Revised time <input id="wd-time" type="text" value="${esc(r.time)}" placeholder="hh:mm am" maxlength="16" autocomplete="off"></label></div>`:""}`;
  }
  function caption(r) {
    const saved=r.saved&&r.note===r.saved.note&&r.folder===r.saved.folder&&r.name===r.saved.name;
    return (r.name||"Document")+" · "+(r.reopened?"Reopened":saved?"Saved":"Draft");
  }
  function note(r,pop) {
    const tree=driveStudio.tree();
    const f=source(r.files,r.file),t=source(r.tabs,r.tab);
    const folders=tree.folders.map((terms,i)=>`<optgroup label="${esc(tree.subjects[i])}">${terms.map(n=>{
      const id="s"+i+"t"+n;
      return opt(id,tree.subjects[i]+" › "+tree.label(id),r.folder);
    }).join("")}</optgroup>`).join("");
    return `<div class="wd-bar wd-word">${img("winWord")}<strong>Word</strong>
      <span>${esc(caption(r))}</span></div>
      <div class="wd-tools">
        ${control("rich","Paste","ClipboardPaste")}${control("plain","Keep text only","Type")}
        ${control("history","Clipboard history","Clock3",`aria-expanded="${pop==="history"}"`)}
        ${r.id===22?control("cite","Cite source","Link",`aria-expanded="${pop==="cite"}"`):""}
      </div>
      ${pop==="history"?`<aside class="wd-popup"><strong>Clipboard history</strong>${r.history.map((item,i)=>`<button type="button" data-wd-item="${i}">${icon("Clipboard")} ${esc(item)}</button>`).join("")||"<span>No copied items</span>"}</aside>`:""}
      ${pop==="cite"?`<aside class="wd-popup"><strong>Insert the name of an open source</strong>${[f?.name,!t?.closed&&t?.title].map((v,i)=>v?`<button type="button" data-wd-cite="${esc(v)}">${img(i?"edge":"explorer")}${esc(v)}</button>`:"").join("")||"<span>Open a source first.</span>"}</aside>`:""}
      <div class="wd-writing"><div class="wd-sheet"><label for="wd-note">${r.styled?"Source formatting":"Normal text"}</label>
        <textarea id="wd-note" maxlength="600" spellcheck="false" class="${r.styled?"wd-styled":""}" placeholder="Write your class note here…" aria-label="Class note">${esc(r.note)}</textarea>
      </div></div>
      <div class="wd-save">
        <label>Name <input id="wd-name" value="${esc(r.name)}" placeholder="File name" autocomplete="off" maxlength="70"></label>
        <label>${img("onedrive")}<select id="wd-folder" aria-label="OneDrive folder">${opt("","Choose a folder",r.folder)+folders}</select></label>
        ${control("save","Save","Save")}${control("reopen","Reopen","FolderOpen",r.saved?"":"disabled")}
      </div>`;
  }
  function mount(host,r,ctx) {
    let pop="",status="";
    const el=id=>host.querySelector("#wd-"+id);
    const taskTip="All three apps are open. Switch on the taskbar or press F6.";
    function render(focus) {
      const interrupted=r.id===22&&r.interrupted&&!r.recovered;
      host.innerHTML=`<div class="wd-machine">
        ${plan(r)}
        <section class="wd-window">${({files,edge,note})[r.app](r,pop)}</section>
        <div class="wd-status" role="status">${interrupted?`${icon("TriangleAlert",16)} The updated tab closed unexpectedly. Recover it in Edge.`:esc(status||taskTip)}</div>
        <div class="wd-taskbar" role="group" aria-label="Open apps">
          <span aria-hidden="true">${icon("Grid2X2",22,"#136cba")}</span>
          ${Object.entries(names).map(([app,[art,label]])=>`<button type="button" data-wd-app="${app}" aria-pressed="${app===r.app}">${img(art)} ${label}</button>`).join("")}
          <span aria-hidden="true">${icon("Wifi",16)}${icon("Volume2",16)}${icon("BatteryFull",18)}</span>
        </div></div>`;
      if(focus)host.querySelector(focus)?.focus({preventScroll:true});
    }
    function act(key,value,keyboard=false,refresh=true,focus) {
      const previous=r.saved;
      const msg=WorkflowModel.act(r,key,value,keyboard);
      ctx.changed();
      if(typeof msg==="string")status=msg;
      if((key==="save"&&previous!==r.saved)||(key==="reopen"&&r.reopened))
        status=(key==="save"?"Saved in ":"Reopened from ")+route(r.saved.folder);
      if(refresh) {
        pop="";
        render(focus||(`[data-wd-app="${r.app}"]`));
      } else {
        if(key==="query"||key==="type")el("list").innerHTML=fileList(r);
        if(key==="width"){
          host.querySelector(".wd-pages").style.setProperty("--wd-ratio",Number(r.width)+"%");
          host.querySelector("output").textContent=Number(r.width)+"%";
        }
        if(["note","name","folder"].includes(key)) {
          host.querySelector(".wd-word span").textContent=caption(r);
          host.querySelector(".wd-sheet label").textContent=r.styled?"Source formatting":"Normal text";
          el("note").classList.toggle("wd-styled",r.styled);
        }
        if(!r.interrupted||r.recovered) {
          const hint=host.querySelector(".wd-status");
          if(hint.textContent!==(status||taskTip))hint.textContent=status||taskTip;
        }
      }
    }
    function switchApp(app,keyboard=false) {act("app",app,keyboard);}
    function toggle(id){
      pop=pop===id?"":id;
      render(pop?".wd-popup button":"#wd-"+id);
    }
    function click(e) {
      const b=e.target.closest("button");
      if(!b||!host.contains(b))return;
      const d=b.dataset;
      if(d.wdApp)return switchApp(d.wdApp,e.detail===0);
      if(d.wdFile)return act("file",d.wdFile,false,true,"#wd-list [aria-pressed=true]");
      if(d.wdTab)return act("tab",d.wdTab,false,true,".wd-tabs [aria-pressed=true]");
      if(d.wdRestore)return act("restore",d.wdRestore,false,true,"#wd-recent");
      if(d.wdRestoreGroup)return act("restoreGroup",d.wdRestoreGroup,false,true,"#wd-recent");
      if(d.wdItem!=null)return act("history",r.history[+d.wdItem],false,true,"#wd-note");
      if(d.wdCite) {
        const line="• "+d.wdCite;
        const lines=r.note.trimEnd().split("\n");
        if(!lines.includes(line)) {
          if(!lines.includes("Sources")) lines.push("", "Sources");
          lines.push(line);
        }
        return act("note",lines.join("\n").trim(),false,true,"#wd-note");
      }
      const id=b.id.slice(3);
      if(["history","recent","cite"].includes(id))return toggle(id);
      if(id==="split")return act("split",!r.split,false,true,"#wd-split");
      if(id==="pin")return act("pin",r.tab,false,true,"#wd-pin");
      if(id==="assign")return act("group",{id:r.tab,name:el("group").value},false,true,"#wd-group");
      if(id==="copy-time"||id==="copy-fact")return act("copy",id.slice(5),false,true,"#wd-"+id);
      if(id==="rich"||id==="plain")return act("paste",id,false,true,"#wd-note");
      if(id==="save"||id==="reopen")return act(id,null,false,true,"#wd-"+id);
    }
    function edit(e) {
      const field=e.target,key=field.id.slice(3);
      if(!field.id.startsWith("wd-")||key==="group"||(field.tagName==="SELECT")!==(e.type==="change"))return;
      act(key,key==="width"?Number(field.value):field.value,false,false);
    }
    function key(e) {
      const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
      if(k==="escape"&&pop) {e.stopPropagation();e.preventDefault();return toggle(pop);}
      if(k==="f6"){
        e.preventDefault();
        const order=Object.keys(names);
        return switchApp(order[(order.indexOf(r.app)+(e.shiftKey?2:1))%3],true);
      }
      if(e.target===el("group")&&e.key==="Enter"){e.preventDefault();return el("assign").click();}
      if(!mod)return;
      if(k==="s"&&r.app==="note"){e.preventDefault();return act("save",null,true,true,"#wd-save");}
      if(k==="v"&&e.target===el("note")&&r.clip){e.preventDefault();return act("paste",e.shiftKey?"plain":"rich",true,true,"#wd-note");}
      if(k==="f"&&r.app==="files"){e.preventDefault();return el("query").focus();}
    }
    const handlers={click,keydown:key,input:edit,change:edit};
    for(const [type,handler] of Object.entries(handlers))host.addEventListener(type,handler);
    render();
    return ()=>{for(const [type,handler] of Object.entries(handlers))host.removeEventListener(type,handler);};
  }
  window.WorkflowDesktop={mount,brief:r=>guide(r)[0],hint:r=>guide(r)[1],show:r=>guide(r)[2]};
})();
