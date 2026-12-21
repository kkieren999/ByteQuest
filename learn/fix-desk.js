// One safe change at a time. The device, requests and practice files are local
// to this lesson. No actions are sent to Windows, OneDrive or a real person.
window.FixDesk=(()=>{
  const titles=["Describe the problem","Protect work","Read the evidence","Isolate the cause",
    "Choose a safe fix","Test one change","Verify the result","Recognise limits","Request support",
    "Choose audio output","Resume sync","Recover a tab","Open with the right app",
    "Check storage","Crop a screenshot"];
  const cases=[
    {topic:"Reef",file:"Reef survey.xlsx",draft:"Reef notes",subject:"Science",count:36,unit:"fish",
      error:"You’re offline",detail:"This page needs an internet connection.",
      owner:"Ms West",companion:"Reef reflection.docx",check:"Network",clue:"Wi-Fi is on. This laptop is disconnected from SchoolNet.",
      remedy:"Reconnect to SchoolNet",result:"SchoolNet connected",test:"Internet available",link:"SchoolNet",icon:"WifiOff"},
    {topic:"Creek",file:"Creek birds.xlsx",draft:"Creek notes",subject:"Science",count:17,unit:"birds",
      error:"You need permission",detail:"Your school account can’t view this workbook.",
      owner:"Mr Liu",companion:"Creek journal.docx",check:"Access",clue:"Sharing is restricted. Your account is missing from the list.",
      remedy:"Request view access",result:"Request sent to owner",test:"View access granted",link:"File owner",icon:"Lock"},
    {topic:"Garden",file:"Garden tally.xlsx",draft:"Garden notes",subject:"Maths",count:23,unit:"seedlings",
      error:"File not found",detail:"This link no longer points to a file.",
      owner:"Ms Cole",companion:"Garden findings.docx",check:"Location",clue:"An older bookmark points to Term 1. The teacher moved this file to Term 2.",
      remedy:"Use the Term 2 link",result:"Updated link selected",test:"File located in Term 2",link:"Class files",icon:"FileSearch"},
  ];
  const scenario=r=>cases[r.seed%cases.length];
  const second=r=>r.seed%2===1;
  const method=r=>r.seed%cases.length;
  const output=r=>second(r)?"Classroom display":"USB headphones";
  const restoreTab=r=>second(r)?"Excursion map":"School timetable";
  const fileType=r=>second(r)?["Plot.png","Photos"]:["Results.csv","Excel"];
  const errorRegion=r=>second(r)?[3,5]:[2,4];
  const revision=r=>second(r)?"1:25 pm":"11:05 am";
  const folder=r=>"This PC › Documents › "+scenario(r).subject;
  function create(index,seed,prior=null) {
    const same=prior && prior.index===index-1 && prior.seed===seed && index<=8;
    const t=scenario({seed});
    return {id:16,index,seed,
      // A shortcut or fresh attempt has a self-contained, staged starting point.
      backup:same?prior.backup:index>1&&index<9?folder({seed}):"",
      fix:same?prior.fix:index>4&&index<9?t.remedy:"",
      tested:same?prior.tested:index>5&&index<9,
      answer:"",expected:"",observed:"",step:"",status:"",inspect:"",local:false,calendar:false,
      opened:false,changes:0,selected:"",volume:false,played:false,choice:"",verified:false,
      synced:false,history:false,staff:"",problem:"",tried:"",result:"",need:"",
      top:1,bottom:6,cropped:false,preview:false,feedback:""};
  }
  function guide(r) {
    const t=scenario(r),online=method(r)!==0,owner=t.owner;
    return [
      [`Your class needs the total from <b>${t.file}</b>. Record what you expected and what happened instead.`,
       "Describe what you can see before guessing the cause.",
       `Select “Read the class tally” and the message “${t.error}”.`],
      [`Your draft has unsaved observations. Save a local copy of <b>${t.draft}</b> in your ${t.subject} folder before making changes.`,
       "A local copy on this device stays available even if the network drops out.",
       `Choose Save a copy, select ${folder(r)} and save.`],
      [`Inspect the error on <b>${t.file}</b>. Open the check most likely to explain it.`,
       "An offline message, a missing file and a sharing restriction need different checks.",
       `Open ${t.check} and read the status in the panel.`],
      ["Test your saved draft and a different online resource. Decide how far the problem reaches.",
       "Compare what works on this laptop with what works online.",
       `Open Local draft and School calendar. Select “${online?"Only this class link fails":"Online resources fail"}”.`],
      [`Make one safe change for <b>${t.file}</b>. Keep your work safe. Only ask for the access needed to read it.`,
       "Match your action to the error and your comparison. Changing Wi-Fi won’t grant access to a file.",
       `Open ${t.check}, then choose ${t.remedy}.`],
      [`Your last action was “${t.remedy}”. Test its effect now without changing anything else. Record the result.`,
       "Check the status of the part you changed. The original page might still show the old message.",
       `Open ${t.check}, choose Check status and record “${t.test}”.`],
      [`Retry the original workbook. Read the <b>Wednesday</b> total and enter how many ${t.unit} the class counted.`,
       "A status indicator only confirms one part of a solution. Refresh the page and read the requested row.",
       `Choose Refresh beside the address. Enter ${t.count} for the Wednesday total.`],
      [`The tally now opens. You need to write your group’s summary in <b>${t.companion}</b>. Check who controls access and choose when to stop.`,
       "A view-only document needs its owner to change your role.",
       `Choose Manage access and ask ${owner} for permission to edit this document.`],
      [`Prepare a specific request to edit <b>${t.companion}</b>. Use the activity record to describe the problem, check, result and help needed. Preview the request.`,
       "Tell the owner what you actually tried. Ask for the smallest change that will let you finish.",
       `Choose ${owner}, the read-only summary, the access check, the view-only result and edit access for just this file. Preview the request.`],
      [`The video is playing silently. Use <b>${output(r)}</b> for ${second(r)?"the whole class":"private listening"}. Set up the sound and test playback.`,
       "Check both the output device and the mute control. The meter shows simulated sound.",
       `Choose ${output(r)}, select Unmute and press Play test. Check the meter.`],
      [`Sync stopped on <b>${t.draft}.docx</b>. Resume it, check the status and record when the latest edit reached OneDrive.`,
       "Check status after resuming. A queued file has not finished syncing.",
       "Choose Resume syncing, then Check status. Record the time beside the green tick, "+revision(r)+"."],
      [`Recover <b>${restoreTab(r)}</b> in Edge. Protect the unsaved notes in your current tab first.`,
       "Save before opening another page. Recently closed can recover a tab.",
       `Choose Save notes, then Recently closed and select ${restoreTab(r)}.`],
      [`<b>${fileType(r)[0]}</b> opened in the wrong app. Reopen it once in an app that can display ${second(r)?"the image":"rows and columns"}. Check the preview.`,
       "Use Open with. Changing a filename does not convert its format.",
       `Choose Open with, select ${fileType(r)[1]} and choose Just once.`],
      [`Check the low-storage warning on your laptop. Find the largest <b>verified duplicate</b> and ask school IT to review it. Keep every file.`,
       "Check the file size and whether a safe second copy exists.",
       `Open Storage, inspect ${t.topic} video copy.mp4 and choose Ask IT to review.`],
      ["Prepare an image for school IT. Keep the whole error, including the file and error number. Crop out the private details above and below it.",
       "Move the top and bottom edges. Only the highlighted rows should appear in the final image.",
       `Set the top edge to row ${errorRegion(r)[0]} and the bottom to row ${errorRegion(r)[1]}. Choose Apply crop.`]
    ][r.index];
  }

  const expected=r=>method(r)===0?"Online resources fail":"Only this class link fails";
  const ticket=r=>{
    const t=scenario(r);
    return [
      ["staff","To",[t.owner,"All students","Sports club"]],
      ["problem","Problem",[`${t.companion} opens read-only.`,"Nothing works.","The entire network is down."]],
      ["tried","Check",["I checked Manage access.","I changed the battery.","I reinstalled Word."]],
      ["result","Result",["I can only view this file.","The file is missing.","I can already edit."]],
      ["need","Request",["Could I have edit access to this file for our summary?","Please share the folder with everyone.","Can you fix everything?"]]
    ];
  };
  function assess(r) {
    const t=scenario(r), goodTicket=ticket(r).every(([key,,values])=>r[key]===values[0]);
    const [a,b]=errorRegion(r);
    const [pass,message]=[
      [r.expected==="Read the class tally"&&r.observed===t.error,"Match your goal to the workbook and your observation to the exact error."],
      [r.backup===folder(r),"Save a copy in the correct subject under This PC so it’s available offline."],
      [r.inspect===t.check,"Read the error. Choose the check that explains this particular message."],
      [r.local&&r.calendar&&r.answer===expected(r),"Test both resources and compare their results with the workbook."],
      [r.fix===t.remedy&&r.changes===1,"Choose an action that addresses this error. If you already made another change, undo it first."],
      [r.tested&&r.inspect===t.check&&r.answer===t.test,"Check the status of the part you changed and record the outcome."],
      [r.opened&&String(r.answer).trim()===String(t.count),"Refresh the original workbook, then use the Wednesday row."],
      [r.inspect==="access"&&r.answer==="Ask "+t.owner+" to grant edit access","Check who owns the file and ask that person to update your access."],
      [goodTicket&&r.preview,"Use the activity record. Tell the owner the problem, check and result, then request edit access just for this file. Preview the request."],
      [r.choice===output(r)&&r.volume&&r.played,"Check the intended output, unmute and test again."],
      [r.synced&&r.verified&&r.answer===revision(r),"Resume syncing, check the status and record the time of the latest upload."],
      [r.backup==="notes"&&r.choice===restoreTab(r)&&r.verified,"Save your notes first. Then use Recently closed to restore the requested tab."],
      [r.choice===fileType(r)[1]&&r.opened,"Use Open with to select an app that supports the file type, then choose Just once."],
      [r.step==="storage"&&r.choice==="copy"&&r.verified,"Find the largest file with a verified second copy, then ask IT to review it."],
      [r.top===a&&r.bottom===b&&r.cropped,"Keep the file name, error and code. Remove the private rows and apply the crop."]
    ][r.index];
    return [{pass:!!pass,name:titles[r.index],message}];
  }

  const button=(action,label,glyph="",primary=false,disabled=false)=>`<button type="button" data-fx="${esc(action)}" ${disabled?"disabled":""} class="${primary?"fx-primary":""}">${glyph?icon(glyph,16):""}${esc(label)}</button>`;
  const field=(r,key,label,values)=>{
    const n=(r.index+r.seed+key.charCodeAt(0)+key.length)%values.length;
    const options=[...values.slice(n),...values.slice(0,n)].map(v=>`<option ${r[key]===v?"selected":""}>${esc(v)}</option>`).join("");
    return `<label class="fx-field">${esc(label)}<select id="fx-${key}" data-fx-input="${key}"><option value="">Choose…</option>${options}</select></label>`;
  };
  const bar=(...items)=>`<div class="fx-row">${items.join("")}</div>`;
  const notice=(msg,ok=false)=>`<div class="fx-notice ${ok?"fx-ok":""}">${icon(ok?"CheckCircle2":"Info",17)}<span>${esc(msg)}</span></div>`;
  const draft=r=>`<div class="fx-doc"><b>${scenario(r).draft}</b><p>We compared the number of ${scenario(r).unit} counted on three different days. Wednesday’s tally was…</p></div>`;
  const grid=r=>`<div class="fx-table"><b>Day</b><b>${scenario(r).unit}</b>${["Tuesday","Wednesday","Thursday"].map((d,i)=>`<span>${d}</span><span>${scenario(r).count+[4,0,-3][i]}</span>`).join("")}</div>`;
  function workbook(r){
    const t=scenario(r),n=r.index;
    const card=`<div class="fx-error">${icon(t.icon,32)}<div><strong>${t.error}</strong><p>${t.detail}</p></div></div>`;
    const checks=bar(...cases.map(c=>button("check-"+c.check,c.check,c.icon,r.inspect===c.check)));
    const selected=cases.find(c=>c.check===r.inspect);
    const detail=!selected?"":selected===t?t.clue:selected===cases[0]?"Connected to SchoolNet.":!method(r)?"Unavailable while offline.":selected===cases[1]?"Your account can view the correct file.":"The class link is current.";
    if(n===0)return card+field(r,"expected","What should happen?",["Send the file","Read the class tally","Edit the sharing list"])+field(r,"observed","What appeared instead?",cases.map(c=>c.error));
    if(n===1)return bar(img("winWord"),"<b>"+t.draft+".docx</b>",button("copy","Save a copy","Save",true))+draft(r)+
      (r.step==="copy"?field(r,"choice","Save a copy in",[folder(r),"OneDrive › Class", "This PC › Downloads"])+button("save","Save","Save",true,!r.choice):"")+
      notice(r.backup?"Copy saved in "+r.backup:"Unsaved changes",!!r.backup);
    if(n===2)return card+checks+(selected?notice(detail):"");
    if(n===3)return card+bar(button("local","Local draft","FileText"),button("calendar","School calendar","CalendarDays"))+
      (r.local?notice(t.draft+" opened from This PC.",true):"")+
      (r.calendar?notice(method(r)?"School calendar loaded online.":"School calendar failed to load. No internet.",!!method(r)):"")+
      field(r,"answer","What does your test show?",["Only this class link fails","Online resources fail","All local files are damaged"]);
    if(n===4)return card+checks+(r.fix?
      notice(r.fix===t.remedy?t.result:"That change didn’t address the error. Undo it before trying another.",r.fix===t.remedy)+button("undo","Undo change","Undo2"):
      selected?notice(detail)+bar(button("apply",selected.remedy,selected.icon,true)):"");
    if(n===5)return notice(t.result)+checks+(selected?bar(button("test","Check status","RefreshCw",true)):"")+
      (r.status?notice(r.status,r.tested):"")+field(r,"answer","What changed?",cases.map(c=>c.test));
    if(n===6)return (r.opened?grid(r):notice(t.test+". The page has not been refreshed."))+
      `<label class="fx-field">Wednesday total<input data-fx-input="answer" id="fx-answer" inputmode="numeric" maxlength="4" value="${esc(r.answer)}"></label>`;
    if(n===7)return bar(img("winWord"),"<strong>"+t.companion+"</strong>",button("manage","Manage access","Users"))+
      notice("Viewing only. You can read this document.")+
      (r.inspect==="access"?`<div class="fx-doc"><b>People with access</b><p>${t.owner} · Owner</p><p>You · Can view</p></div>`:"")+
      field(r,"answer","How will you get permission to edit?",["Ask "+t.owner+" to grant edit access","Ask the whole class","Try changing my own role"]);
    return `<div class="fx-request"><div>${ticket(r).map(args=>field(r,...args)).join("")}${button("preview","Preview request","Mail",true)}</div>
      <div><h4>${r.preview?"Request preview":"Activity record"}</h4>${r.preview?
      `<p>To ${esc(r.staff)}</p><p>${[r.problem,r.tried,r.result,r.need].map(esc).join(" ")}</p><p>Practice only · Nothing sent</p>`:
      `<p>${t.companion}</p><p>Opened in viewing mode.</p><p>Checked Manage access.</p><p>Your role · Can view<br>Owner · ${t.owner}</p><p>Task · Edit the summary.</p>`}</div></div>`;
  }
  const storage=r=>[
    ["only",scenario(r).topic+" footage.mp4","1.8 GB","Only copy · Unfinished project"],
    ["copy",scenario(r).topic+" video copy.mp4",second(r)?"740 MB":"860 MB","Duplicate · Original verified in OneDrive"],
    ["small","Map copy.png","3 MB","Duplicate · Original verified in OneDrive"]
  ];
  function optional(r){
    const t=scenario(r);
    if(r.index===9)return `<div class="fx-video">${icon("Film",30)}${t.topic} fieldwork
      <div class="fx-meter ${r.played&&r.volume?"fx-on":""}" aria-hidden="true">${"<i></i>".repeat(11)}</div></div>`+
      field(r,"choice","Sound output",["USB headphones","Classroom display","Laptop speakers"])+
      bar(button("mute",r.volume?"Mute":"Unmute",r.volume?"Volume2":"VolumeX"),button("play","Play test","Play",true,!r.choice))+
      notice(r.played?(r.volume?"Audio playing through "+r.choice:"Video playing · Sound muted"):"Sound check · "+(r.volume?"Volume 35%":"Muted"),r.played&&r.volume);
    if(r.index===10)return `<div class="fx-feature">${img("onedrive")}<strong>OneDrive · School</strong></div>`+
      notice(r.verified?"Up to date":r.synced?"Syncing changes…":"Sync paused · SchoolNet connected",r.verified)+
      bar(img("winWord"),`<b>${t.draft}.docx</b> ${r.verified?"Synced at "+revision(r):"Pending upload"}`)+
      bar(button("sync","Resume syncing","Play",true,r.synced),button("verify","Check status","RefreshCw"))+
      (r.verified?field(r,"answer","Latest upload",["11:05 am","1:25 pm","8:45 am"]):"");
    if(r.index===11)return bar(button("saveNotes","Save notes","Save"),button("history","Recently closed","Clock"))+
      (r.history?bar(...(second(r)?["Excursion map","Library","School timetable"]:["Library","School timetable","Excursion map"]).map(title=>button("tab-"+title,title))):"")+
      (r.choice?notice(r.choice+" reopened.",true):"")+draft(r)+notice(r.backup?"Notes saved locally":"Unsaved notes",!!r.backup);
    if(r.index===12){
      const valid=r.choice===fileType(r)[1];
      const preview=second(r)?`<div class="fx-picture">${icon("Image",40)} ${t.topic} · Plot 7</div>`:grid(r);
      return bar(img("explorer"),`<b>${fileType(r)[0]}</b>`,button("apps","Open with","FolderOpen"))+
        (r.step==="apps"?field(r,"choice","Choose an app",["Photos","Excel","Media Player"])+button("once","Just once","Check",true,!r.choice):"")+
        (r.opened?valid?preview:notice("This app can’t display that format."):`<div class="fx-doc">Notepad<p>${second(r)?"Unrecognised file format":"Day,"+t.unit+"<br>Tuesday,"+(t.count+4)+"<br>Wednesday,"+t.count}</p></div>`);
    }
    if(r.index===13){
      const files=storage(r),item=files.find(([id])=>id===r.choice);
      if(second(r)) files.push(files.shift());
      return notice("Low disk space · 120 MB free on this PC")+bar(button("storage","Storage","Settings"))+
        (r.step==="storage"?files.map(([id,name,size])=>button("file-"+id,name+" · "+size,"FileText",r.choice===id)).join(""):"")+
        (item?notice(item[3])+bar(button("review","Ask IT to review","MessageSquare",true)):"")+
        (r.verified?notice("Review request prepared. All files kept.",true):"");
    }
    const rows=["Student · Example Learner","Inbox · Private reminders",t.file,t.error,"Error "+(401+r.seed%100),"Student ID · XX01"];
    if(!second(r)){rows.splice(1,1);rows.push("Private · Calendar");}
    return `<div class="fx-shot">${rows.map((s,i)=>{
      const keep=i+1>=r.top&&i+1<=r.bottom;
      return !keep&&r.cropped?"":`<div class="${keep?"fx-keep":""}">${i+1} &nbsp; ${s}</div>`;
    }).join("")}</div>`+bar(...["top","bottom"].map(key=>`<label>${key==="top"?"Top":"Bottom"} row · ${r[key]}
      <input data-fx-input="${key}" id="fx-${key}" type="range" min="1" max="6" value="${r[key]}"></label>`),button("crop","Apply crop","Scissors",true))+
      (r.cropped?notice("Preview only · Nothing sent"):"");
  }

  function perform(r,key) {
    const t=scenario(r),selected=cases.find(c=>c.check===r.inspect);
    r.feedback="";
    if(key.startsWith("check-")){
      r.inspect=key.slice(6);
      r.status="";
      r.tested=false;
    } else if(key.startsWith("tab-")){
      r.choice=key.slice(4);
      r.verified=r.backup==="notes";
      r.history=false;
      if(!r.verified)r.feedback="Your notes were still unsaved. Save them and restore the tab again.";
    } else if(key.startsWith("file-")){
      r.choice=key.slice(5);
      r.verified=false;
    } else switch(key){
      case "save": r.backup=r.choice; r.step=""; break;
      case "local": case "calendar": r[key]=true; break;
      case "apply": if(selected){r.fix=selected.remedy;r.changes++;} break;
      case "undo": r.fix="";r.changes=0;break;
      case "test": r.tested=selected===t;
        r.status=r.tested?t.test:"This check does not measure the change you made.";break;
      case "refresh": r.opened=r.tested&&r.fix===t.remedy;break;
      case "manage":r.inspect="access"; break;
      case "preview": r.preview=true; break;
      case "mute": r.volume=!r.volume; r.played=false;break;
      case "play": r.played=true; break;
      case "sync":r.synced=true;break;
      case "verify":r.verified=r.synced;
        if(!r.synced)r.feedback="OneDrive is still paused.";break;
      case "saveNotes":r.backup="notes";break;
      case "history":r.history=!r.history;break;
      case "once":r.opened=true;r.step="";break;
      case "review":r.verified=true; break;
      case "crop": r.cropped=r.top<=r.bottom;if(!r.cropped)r.feedback="The top edge must be above the bottom.";break;
      default:r.step=key;
    }
  }
  function mount(host,r,ctx) {
    const t=scenario(r),n=r.index;
    const app=n===1?"winWord":n===9?"vid":n===10?"onedrive":n===12?"explorer":n===13?"thispc":n===14?"pics":"edge";
    const label=n===1?t.draft+".docx":n<7?t.file:[t.companion,"Request support","Media Player","Sync activity","Study notes","File Explorer","System settings","Snipping Tool"][n-7];
    const connection=method(r)!==0||n>=6;
    function paint(focus){
      host.innerHTML=`<div class="fx-machine"><div class="fx-window">
        <div class="fx-head">${img(app)}<strong>${label}</strong><span>Practice PC</span>${icon("Minus",14)}${icon("Square",12)}${icon("X",14)}</div>
        ${app==="edge"?`<div class="fx-address">${n===6?button("refresh","Refresh","RotateCw"):icon("Globe")}<span>${icon("Lock",14)} school.example / ${t.subject} / ${label}</span></div>`:""}
        <div class="fx-area"><div class="fx-content">
        ${n<9?workbook(r):optional(r)}
        </div></div>
        <div class="fx-status" role="status">${icon("Info",15)}${esc(r.feedback||(r.backup&&n<7?"Local draft saved in "+r.backup:"Simulation · Only practice files are affected."))}</div></div>
        <div class="fx-tray">${icon("Grid2X2",21,"#0b74c8")}${["explorer","edge","winWord","onedrive"].map(img).join("")}
        <span>${icon(connection||r.fix===t.remedy?"Wifi":"WifiOff",16)}${icon(n===9&&!r.volume?"VolumeX":"Volume2",16)}${icon("BatteryFull",16)}</span></div></div>`;
      if(focus)host.querySelector(focus)?.focus({preventScroll:true});
    }
    const click=e=>{
      const el=e.target.closest("[data-fx]");
      if(!el||el.disabled)return;
      perform(r,el.dataset.fx);ctx.changed();
      paint(`[data-fx="${el.dataset.fx}"]`);
    };
    const input=e=>{
      const field=e.target.dataset.fxInput;
      if(!field)return;
      const range=e.target.type==="range";
      r[field]=range?Number(e.target.value):e.target.value;
      r.feedback="";r.preview=false;r.cropped=false;
      if(field==="choice"){r.opened=false;r.played=false;}
      ctx.changed();
      if(range){
        const patch=document.createElement("div");
        patch.innerHTML=optional(r);
        host.querySelector(".fx-shot").replaceWith(patch.querySelector(".fx-shot"));
        e.target.parentElement.firstChild.textContent=(field==="top"?"Top":"Bottom")+" row · "+r[field];
        host.querySelector(".fx-notice")?.remove();
      }else if(field!=="answer"||n!==6)paint("#"+e.target.id);
    };
    host.addEventListener("click",click);host.addEventListener("input",input);
    paint();
    return ()=>{host.removeEventListener("click",click);host.removeEventListener("input",input);};
  }
  return {titles,create,assess,mount,brief:r=>guide(r)[0],hint:r=>guide(r)[1],show:r=>guide(r)[2]};
})();
