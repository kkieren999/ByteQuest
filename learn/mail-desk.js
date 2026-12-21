// Phase 2F. Reuse the practice Outlook shell. All addresses are fictional.
// The two deliveries are separate. The teacher receives a fixed attachment,
// the collaborator receives specific-people access to the original.
window.MailDesk = (() => {
  const titles=["Find the request","Choose a response","Check recipients","Write a subject",
    "Write the message","Attach the final file","Link or copy","Set permissions","Review and send",
    "Protect addresses with Bcc","File and retrieve","Flag a deadline","Forward selectively",
    "Remove access","Follow up politely"];
  const school=name=>name+"@school.example";
  const norm=value=>String(value??"").trim().toLowerCase();
  const split=value=>norm(value).split(/[\s,;]+/).filter(Boolean);
  function create(index,seed=0,prior=null) {
    const alt=!!(seed%2);
    const [topic,group,teacher,partner,due,place]=alt?
      ["Habitats","7B","Ms Tran","Mika","Friday","Lab 4"]:
      ["Reefs","7A","Mr Cole","Sam","Tuesday","Room 6"];
    const t=school(alt?"m.tran":"l.cole"), p=school(norm(partner)), team=school("class");
    const contacts=[[teacher,t],[partner,p],["Whole class",team],["Year 7 team",school("year7")],
      ["Library",school("library")],["Sports office",school("sport")]];
    const file=topic+" final.pptx", files=[topic+" draft.pptx", file, topic+" final.pdf", (alt?"Reefs":"Habitats")+" final.pptx"];
    if(alt) {files.reverse(); contacts.reverse();}
    const subject=group+" "+topic+" slides for feedback";
    const body="Hello "+teacher+",\nCould you please review our "+topic+" slides and give us feedback?\nThanks, Group "+group;
    const people=alt?[p,t]:[t,p];
    const item=(name,address,title,text,time,extra={})=>({name,address,title,text,time,folder:0,...extra});
    const messages=[
      item(alt?partner:teacher,alt?p:t,topic+" presentation",alt?
        "Please start a separate email to "+teacher+" for feedback. Attach "+file+". Share the editable original with me alone.":
        "Please reply just to me with "+file+" for feedback. Share the editable original separately with "+partner+" only.",
        "10:45 am",{cc:team,previous:"Yesterday · Please circulate an early draft to the whole class.",due}),
      item("Library",school("library"),"Reading club","Bring your book at lunch.","10:09 am"),
      item(partner,p,topic+" draft","The first draft of our presentation is ready. Wait for the final request.","8:20 am"),
      item("Sports office",school("sport"),"House sports news","Team registrations close tomorrow.","8:00 am",{other:true}),
    ];
    if(index===12) Object.assign(messages[0],{title:topic+" rehearsal",text:"Rehearsal is in "+place+" on "+due+".",private:"Private teacher note — a student needs extra learning support.",name:teacher,address:t});
    if(index===14) Object.assign(messages[0],{title:topic+" slides attached",text:"I’ve attached "+file+". Please review before "+due+".",name:partner,address:p});
    const core=index<9, composing=core&&index>=2&&index<8||index===9;
    const r={index,seed,alt,topic,group,teacher,partner,t,p,team,contacts,people,files,file,due,place,messages,
      expectedSubject:subject,expectedBody:body,expectedMode:alt?"new":"reply",
      folder:0,other:false,search:"",selected:index===0||index===10?1:0,
      mailOpen:composing,draft:composing||index===8,reopened:false,mode:"",
      to:"",cc:"",bcc:"",subject:"",body:"",attach:"",methods:{},audience:"",permission:"",
      access:[p,school("year7")],sent:false,opened:false,thread:false,flag:"",archived:false,retrieved:false};
    if(core&&index>=2) {
      const keep=prior?.index===index-1&&prior.seed===seed;
      r.mode=keep?prior.mode:r.expectedMode;
      r.to=index===2?(alt?team:t):keep?prior.to:t;
      if(index===2) r.cc=alt?t:team;
      if(index>3) r.subject=keep?prior.subject:subject;
      if(index>4) r.body=keep?prior.body:body;
      if(index>5) r.attach=keep?prior.attach:file;
      if(index>6) r.methods=keep?{...prior.methods}:{[t]:"copy",[p]:"link"};
      if(index>7) {
        r.audience=keep?prior.audience:p;
        r.permission=keep?prior.permission:"edit";
      }
    } else if(index===9) Object.assign(r,{to:people.join("; "),subject:topic+" club invitation",body:"You’re invited to our next school club meeting.",mode:"new"});
    return r;
  }

  function guide(r) {
    const {topic,group,teacher,partner,t,p,file,due,place,alt}=r;
    return [
      [`Search Outlook for the latest <b>${topic}</b> presentation request. Open it and check the earlier message in its conversation.`,
        "Search by project name. Compare the times and open the conversation.",
        `Type <b>${topic}</b> in Search. Open the 10:45 am request and select Show conversation.`],
      [`Read the latest request. Choose how to start the email for <b>${teacher}</b>. Only the teacher should receive the final copy.`,
        "Check who wrote the email and whether they asked for a separate message. Reply all also includes copied people.",
        alt?"Your partner sent this. Select <b>New mail</b> to start a separate message to the teacher.":"Your teacher sent this. Select <b>Reply</b> to respond to the sender alone."],
      [`Fix this practice draft. Address it to <b>${teacher}</b> only at ${t}. Remove any other addresses, including Cc and Bcc.`,
        "Check the actual address, even if the contact looks familiar.",
        `Clear To and Cc. Select To and choose ${teacher}. Leave Cc and Bcc empty.`],
      [`Write a subject that tells ${teacher} the class (<b>${group}</b>), project (<b>${topic}</b>) and purpose (<b>feedback</b>).`,
        "A specific subject helps the teacher find the submission later.",
        `In Add a subject, try <b>${r.expectedSubject}</b>.`],
      [`Write a greeting, politely ask for feedback on your <b>${topic}</b> slides and add a sign-off. Use fictional details.`,
        "What action do you want the teacher to take? Use please or ask a polite question.",
        `For example, <br>${r.expectedBody.replaceAll("\n","<br>")}`],
      [`Attach the final PowerPoint file <b>${file}</b> from OneDrive. Check the project, version and file type.`,
        "A PDF export and the working presentation can have similar names. Look for .pptx.",
        `Choose Attach file, then OneDrive and <b>${file}</b>. Check the attachment in the draft.`],
      [`Open <b>Share</b>. ${teacher} needs a fixed copy for marking. ${partner} needs to work on the original. Set a delivery method for each.`,
        "Changes to a shared file appear for others using the link. A separate copy stays fixed.",
        `Choose Share. Select <b>Attach a copy</b> for ${teacher} and <b>Share a link</b> for ${partner}. Choose Apply.`],
      [`In <b>Share</b>, set link access so <b>only ${partner}</b> (${p}) can keep editing. Keep the teacher’s delivery separate.`,
        "A link can be restricted to one person. Check both the audience and what they can do.",
        `Open Share. Choose ${partner} under Link access, select <b>Can edit</b> and Apply.`],
      [`Reopen the saved <b>Drafts</b> message. Check the file and both destinations. Send the teacher’s copy and the partner’s editing link separately using the practice Send button.`,
        "Check To, Cc, Bcc, the attachment and Share settings. No real mail leaves this simulation.",
        `Open Drafts and select the draft. Check ${t} and ${file}. Choose Send, review ${partner}’s separate editing link and confirm both deliveries.`],
      [`Protect the privacy of the two club guests. Move <b>${teacher}</b> and <b>${partner}</b> into Bcc so they cannot see each other’s addresses. Leave To and Cc empty.`,
        "Bcc hides recipients from one another. You can separate addresses with a semicolon.",
        `Clear To. Select Bcc and enter <b>${r.people.join("; ")}</b>. Leave this as a draft.`],
      [`Archive the <b>${topic} presentation</b> request. Find it in the Archive folder and open it again.`,
        "Archive keeps the message available while clearing your inbox.",
        `Open ${topic} presentation, choose Archive on the ribbon, open the Archive folder and select the request there.`],
      [`Flag the latest <b>${topic} presentation</b> request for a reply by <b>${due}</b>.`,
        "A flag keeps a reminder attached to the request.",
        `Open the request, choose Flag and select <b>${due}</b>.`],
      [`Forward the rehearsal update to <b>${partner}</b> (${p}) only. Keep the day and location. Remove the private note and other text before sending.`,
        "Forwarding can include details the next reader should never see. Edit the included text.",
        `Choose Forward, address it only to ${p} and keep just “${r.messages[0].text}” in the body. Send and confirm.`],
      [`The group work is over. Open <b>Manage access</b> and remove ${partner}’s access to <b>${file}</b>. Keep the Year 7 team’s existing view access.`,
        "Remove the collaborator, leaving other permissions in place.",
        `Select Manage access. Find ${p} and choose Remove. Leave the Year 7 team listed.`],
      [`${partner} forgot to attach the <b>${topic}</b> slides. Reply only to ${partner}. Politely ask for the missing attachment and send your follow-up.`,
        "A friendly greeting and a specific request help the sender fix it. Avoid reply all.",
        `Select Reply. Write “Hi ${partner}, could you please resend the missing ${topic} slides? Thanks!” Then choose Send and confirm.`],
    ][r.index];
  }
  const addressed=(r,to)=>norm(r.to)===to&&!norm(r.cc)&&!norm(r.bcc);
  const polite=s=>/^(hi|hello|dear|hey|greetings|good (morning|afternoon|evening))\b/.test(s)&&
    /\b(please|could you|can you|would you|would it be possible|may i)\b/.test(s);
  const project=(s,r)=>new RegExp("\\b"+r.topic.toLowerCase().replace(/s$/,"")+"s?\\b").test(s);
  function problem(r,review=false) {
    const {index:i,t,p,teacher,partner,selected}=r;
    const body=norm(r.body),subject=norm(r.subject);
    if(i===0) return (!r.opened||!r.thread||selected!==0)&&"Search for the presentation, open the latest request and check its conversation.";
    if(i===1) return (!r.mailOpen||r.mode!==r.expectedMode||
      !r.alt&&(!addressed(r,t)||r.replyTo!==0))&&"Check the sender of the latest request. Who should see your response?";
    if(i===9) {
      const hidden=split(r.bcc);
      return (norm(r.to)||norm(r.cc)||hidden.length!==2||!hidden.includes(t)||!hidden.includes(p))&&"Put exactly the two guests in Bcc. Clear To and Cc.";
    }
    if(i===10) return (!r.archived||!r.retrieved||r.messages[0].folder!==4)&&"Archive the presentation request, then open it from Archive.";
    if(i===11) return (r.flag!==r.due||r.flagged!==0)&&"Flag the presentation request with its correct reply deadline.";
    if(i===13) return (r.access.length!==1||r.access[0]!==school("year7"))&&"Remove the collaborator only. Keep the Year 7 team’s view access.";
    if(i>=12) {
      if(!addressed(r,p)||r.replyTo!==0||r.mode!==(i===12?"forward":"reply"))
        return "Choose the correct response to the latest message and address only "+partner+". Discard a mistaken draft to change response type.";
      if(i===12&&norm(r.body).replace(/[.!]$/,"")!==norm(r.messages[0].text).replace(/[.!]$/,""))
        return "Leave just the original rehearsal sentence with the day and place. Remove private details.";
      if(i===14&&!(polite(body)&&/\b(attach|send|share|resend|re-send|forward|include)\b/.test(body)&&
        /\b(slides?|deck|presentation|file|attachment|powerpoint|pptx)\b/.test(body)&&!/\b(do not|don['’]t|never)\b/.test(body)))
        return "Greet the sender and politely ask them to send or attach the missing file.";
      if(r.attach) return "Remove the extra attachment before sending.";
    } else {
      if(!addressed(r,t))return "Keep only "+teacher+" in To. Check the address and clear all extra recipients.";
      if(i>=3&&!(new RegExp("\\b"+norm(r.group)+"\\b").test(subject)&&project(subject,r)&&/\b(feedback|review|comments?|marking)\b/.test(subject)))
        return "Include the class, project and a request for feedback in the subject.";
      if(i>=4&&!(polite(body)&&/\b(thanks?|thank you|cheers|regards|sincerely|best wishes|yours)\b/.test(body)&&
        /\b(review|comments?|feedback|suggestions?|check|look over|mark)\b/.test(body)&&
        (project(body,r)||/\b(slides?|deck|presentation|powerpoint)\b/.test(body))&&!/\b(do not|don['’]t|never)\b/.test(body)))
        return "Include a greeting, a polite request for feedback on the slides and a sign-off.";
      if(i>=5&&r.attach!==r.file)return "Check the exact name and version of the .pptx file.";
      if(i>=6&&(r.methods[t]!=="copy"||r.methods[p]!=="link")) return "The teacher needs a fixed copy. The collaborator needs the original via a link.";
      if(i>=7&&(r.audience!==p||r.permission!=="edit"))return "Restrict editing to "+partner+" alone. Avoid a whole-school link.";
      if(i<8)return "";
      if(!r.reopened)return "Open the saved draft from Drafts before sending.";
    }
    if(!review&&!r.sent)return "Choose Send, review the delivery details and confirm.";
    return "";
  }
  function assess(r) {
    const message=problem(r);
    return [{name:titles[r.index],pass:!message,message:message||""}];
  }


  function mount(host,r,ctx) {
    const {badge,button,glyph,folders}=outlookWeb;
    const by=key=>host.querySelector("#md-"+key);
    const one=s=>host.querySelector(s);
    const all=s=>host.querySelectorAll(s);
    const custom=(id,img,label,attrs="")=>button("md-"+id,img,label,label,attrs);
    const info=text=>ctx.notify(text);
    const name=a=>r.contacts.find(c=>c[1]===a)?.[0]||a;
    let popup="",recipient="to",collapsed=false,compact=false,reverse=false,tab="",noReader=false;
    const sendable=[8,12,14].includes(r.index);
    const note="Simulated mail only. Use fictional details.";
    const item=()=>r.messages[r.selected];
    function rows() {
      const q=norm(r.search);
      const messages=r.messages.map((m,i)=>({...m,i})).filter(m=>q?
        norm([m.name,m.title,m.text,m.address].join(" ")).includes(q):
        m.folder===r.folder&&(r.folder!==0||!!m.other===r.other));
      if(!q&&(r.folder===1&&r.draft||r.folder===2&&r.sent))messages.push({
        i:-1,name:r.sent?"You":"Draft",title:r.subject||"(No subject)",text:r.body||r.to,time:"Now"});
      if(reverse)messages.reverse();
      if(!messages.some(m=>m.i===r.selected))r.selected=messages[0]?.i??-2;
      const m=messages.find(msg=>msg.i===r.selected);
      for(const b of all("[data-folder]")) {
        const f=Number(b.dataset.folder);
        b.setAttribute("aria-pressed",String(f===r.folder&&!q));
        b.lastElementChild.textContent=(f===1&&r.draft||f===2&&r.sent)?"1":"";
      }
      for(const k of ["Focused","Other"]) {
        const b=by("ow"+k);
        b.hidden=!!q||!!r.folder;
        b.setAttribute("aria-pressed",String((k==="Other")===r.other));
      }
      one(".owDay").textContent=q?"Search results":r.folder?folders[r.folder][0]:"Today";
      one(".owRows").innerHTML=messages.map(msg=>`<button type="button" class="owRow" data-md-item="${msg.i}" aria-pressed="${msg.i===r.selected}" data-unread="${!!msg.unread}">
      ${badge(msg.name,Math.max(msg.i,0))}<span><b>${esc(msg.name)}</b><span class="owRowSubject">${r.flag&&msg.i===r.flagged?glyph("Flag",13):""}${esc(msg.title)}</span><small>${esc(msg.text)}</small></span><time>${msg.time}</time></button>`).join("")||'<div class="owEmpty">No messages here</div>';
      for(const b of all("#md-owCommon button"))b.disabled=!item();
      one(".owTopic").textContent=m?.title||"No message selected";
      let letter="";
      if(m&&m.i<0) {
        letter=r.sent?`<strong>${glyph("CheckCircle2")} Sent in this simulation</strong>
          <p>To ${esc(r.to)}</p><p>${esc(r.body)}</p>
          ${r.index===8?`<p>${glyph("Paperclip")} ${esc(r.file)} · Copy</p><p>${glyph("Link")} Separate link for ${esc(r.p)} · Can edit</p>`:""}`:
          `<p>To ${esc(r.to||"…")}</p><p>${esc(r.body)}</p>${custom("resume","PenLine","Open draft")}`;
      } else if(m) {
        letter=`<div class="owFrom">${badge(m.name,m.i)}<div><b>${esc(m.name)}</b><small>${esc(m.address)}</small><small>To You${m.cc?" · Cc "+esc(m.cc):""}</small></div><time>${m.time}</time></div>
        ${r.flag&&m.i===r.flagged?`<div class="md-flag">${glyph("Flag")} Follow up · ${esc(r.flag)}</div>`:""}
        <p>${esc(m.text)}</p>${m.private?`<p>${esc(m.private)}</p>`:""}
        ${m.previous&&!m.private?`<div class="md-thread">${custom("thread","ChevronDown",r.thread?"Hide conversation":"Show conversation")}${r.thread?`<p>${esc(m.previous)}</p>`:""}</div>`:""}
        ${custom("respond","reply","Reply")}${custom("all","all","Reply all")}${custom("forward","ArrowRight","Forward")}`;
      }
      one(".owLetter").innerHTML=letter+custom("back","","Back to list");
    }
    function panel() {
      if(!popup)return;
      const select=(id,label,options,value)=>`<label class="md-setting">${esc(label)}<select id="md-${id}"><option value="">Choose…</option>${options.map(([k,name])=>`<option value="${esc(k)}" ${k===value?"selected":""}>${esc(name)}</option>`).join("")}</select></label>`;
      let title="",body="",ok="";
      if(popup==="files"){
        title="Attach file";
        body=`<div class="md-folder">${img("onedrive")} OneDrive › 2026 › Science › Term 2</div>`+
          r.files.map((f,i)=>custom("file"+i,f.endsWith("pdf")?"FileText":"Presentation",esc(f),`data-md-file="${i}"`)).join("");
      } else if(popup==="share") {
        title="Share from OneDrive";
        body=`<div class="md-folder">${img("onedrive")} ${esc(r.attach||"Select the file first")}</div>`+
          r.people.map(a=>select(a===r.t?"teacher":"partner",name(a)+" · "+a,[["copy","Attach a copy"],["link","Share a link"]],r.methods[a])).join("");
        if(r.index>=7)body+=select("audience","Link access",[[r.team,"Everyone in class"],...r.people.map(a=>[a,name(a)+" only"])],r.audience)+
          select("permission","Permission",[["view","Can view"],["edit","Can edit"]],r.permission);
        ok=custom("apply","","Apply",'class="owAction"');
      } else if(popup==="directory") {
        title="School directory";
        body=r.contacts.map(([label,a],i)=>`<button data-md-address="${esc(a)}">${badge(label,i%4)}<span>${esc(label)}<small>${esc(a)}</small></span></button>`).join("");
      } else if(popup==="access") {
        title="Manage access";
        body=`<div class="md-folder">${img("onedrive")} ${esc(r.file)}</div>`+[r.p,school("year7")].map(a=>
          `<div class="md-access"><div>${esc(name(a))} · ${a===r.p?"Can edit":"Can view"}<small>${esc(a)}</small></div>
          <button data-md-access="${esc(a)}">${r.access.includes(a)?"Remove":"Restore"}</button></div>`).join("");
      } else if(popup==="flag"){
        title="Flag for follow up";
        body=[...["Monday","Tuesday","Wednesday","Thursday","Friday"],"Clear flag"].map((d,i)=>custom("day"+i,"Flag",d,`data-md-day="${i<5?d:""}"`)).join("");
      } else if(popup==="review") {
        title="Review before sending";
        body=`<p>To <b>${esc(r.to)}</b></p><p>${esc(r.subject)}</p><p>${esc(r.body)}</p>`+
          (r.index===8?`<div class="md-folder">${glyph("Paperclip")} ${esc(r.attach)} · Copy</div>
          <p>${glyph("Link")} Separate link to <b>${esc(r.audience)}</b> · Can edit</p>`:"")+`<small>${note}</small>`;
        ok=custom("confirm","send",r.index===8?"Send both":"Send now",'class="owAction"');
      } else {
        title=popup;
        const tips={
          "School apps":"Mail, Calendar, People and OneDrive are shown in the left rail.",
          "Outlook help":"Search across mail using the top bar. Select To to open People. Drafts are saved as you type. "+note,
          Calendar:"The "+r.topic+" reply is due "+r.due+".",
          "To Do":r.flag?itemTitle(r.flagged)+" · "+r.flag:"No flagged messages.",
          "Discard draft":"Discard the current message and begin again?"
        };
        body=`<p>${esc(tips[popup]||note)}</p>`;
        if(popup==="Discard draft")ok=custom("discard","","Discard",'class="owAction"');
      }
      const mail=one(".owMail");
      for(const child of mail.children)child.inert=true;
      mail.insertAdjacentHTML("beforeend",`<div class="owScrim md-modal"><section class="owShare" role="dialog" aria-label="${esc(title)}">
      <div class="owShareTitle">${esc(title)}${custom("cancel","X","Close")}</div>
      <div class="md-content">${body}</div>${ok?`<div class="md-bottom">${custom("cancel2","","Cancel")}${ok}</div>`:""}</section></div>`);
      by("cancel").focus({preventScroll:true});
    }
    const itemTitle=i=>r.messages[i]?.title||"";
    function paint(focus="") {
      const editing=r.mailOpen;
      host.innerHTML='<div class="md-wrap">'+outlookWeb.shell({challenge:{work:r,contacts:r.contacts}})
        .replace(/\bid="([^"]+)"/g,'id="md-$1"')+"</div>";
      const panels=one(".owPanels");
      panels.classList.toggle("owWriting",editing);
      panels.classList.toggle("owReading",r.selected>=0);
      panels.classList.toggle("owCollapsed",collapsed);
      panels.classList.toggle("owCompact",compact);
      panels.classList.toggle("owNoReader",noReader);
      one(".owSearch input").value=r.search;
      one(".owCompose").hidden=!editing;
      const current=tab||(editing?"owMessage":"owHome");
      for(const key of ["owHome","owView","owMessage","insertTab"]){
        by(key).setAttribute("aria-pressed",String(current===key));
        if(key==="owMessage"||key==="insertTab")by(key).hidden=!editing;
      }
      by("owCommon").hidden=editing||current==="owView";
      by("owLayout").hidden=current!=="owView";
      by("outlookNew").hidden=editing;
      by("owWriting").hidden=!editing||current==="owView";
      by("owCommon").insertAdjacentHTML("afterbegin",custom("flag","Flag","Flag"));
      if(r.index===13)one(".owRibbon").insertAdjacentHTML("afterbegin",custom("access","Cloud","Manage access",'class="owAction"'));
      if([6,7,8].includes(r.index))by("mailAttach").insertAdjacentHTML("afterend",custom("share","Link","Share"));
      by("owSend").disabled=!sendable;
      if(!sendable)one(".owComposeNote").textContent="Draft exercise · Send unlocks for final review. "+note;
      rows();
      if(popup)panel();
      else if(focus)by(focus)?.focus({preventScroll:true});
    }
    function change(focus) {paint(focus);ctx.changed();}
    function folder(i,other=false) {
      r.folder=i;r.search="";r.other=other;r.selected=-2;r.thread=false;
      r.mailOpen=false;tab="";popup="";
      change();
    }
    function resume() {
      if(!r.draft)return;
      r.mailOpen=true;r.reopened=true;tab="";
      change("ws-to");
    }
    function write(mode) {
      if(r.sent)return info("This exercise is complete. Check your work to continue.");
      if(r.draft&&r.index===8&&!r.reopened)
        return info("A draft is waiting. Open Drafts and select the saved message first.");
      if(r.draft&&r.index!==1)return resume();
      const m=item();
      if(mode!=="new"&&!m)return;
      Object.assign(r,{mode,replyTo:r.selected,mailOpen:true,draft:true,
        subject:mode==="new"?"":(mode==="forward"?"Fw: ":"Re: ")+m.title,
        to:["reply","all"].includes(mode)?m.address:"",
        cc:mode==="all"?m.cc||r.team:"",bcc:"",
        body:mode==="forward"?[m.text,m.private].filter(Boolean).join("\n"):""});
      tab="";change("ws-to");
    }
    function send(){
      if(!sendable||!r.mailOpen)return;
      const error=problem(r,true);
      if(error)return info(error);
      popup="review";paint();
    }
    function click(e) {
      const b=e.target.closest("button");
      if(!b||!host.contains(b)||b.disabled)return;
      const d=b.dataset,k=b.id.replace(/^md-/,"");
      if(d.folder!=null)return folder(+d.folder);
      if(d.mdItem!=null) {
        if(d.mdItem==="-1"&&r.draft)return resume();
        r.selected=+d.mdItem;r.mailOpen=false;r.thread=false;tab="";
        if(item())item().unread=false;
        if(r.selected===0&&norm(r.search).length>=2)r.opened=true;
        if(r.selected===0&&r.folder===4&&!r.search&&r.archived)r.retrieved=true;
        return change();
      }
      if(d.mdAddress) {
        if(r.mailOpen) {
          const old=r[recipient].trim();
          r[recipient]=(old?old+"; ":"")+d.mdAddress;
        }
        popup="";return change("ws-"+recipient);
      }
      if(d.mdFile!=null){
        if(r.mailOpen)r.attach=r.files[+d.mdFile];
        popup="";return change("mailAttach");
      }
      if(d.mdDay!=null){
        r.flag=d.mdDay;r.flagged=r.selected;popup="";return change("flag");
      }
      if(d.mdAccess){
        r.access=r.access.includes(d.mdAccess)?r.access.filter(a=>a!==d.mdAccess):r.access.concat(d.mdAccess);
        return change();
      }
      if(d.address) {recipient=d.address;popup="directory";return paint();}
      switch(k) {
        case "cancel":case "cancel2":popup="";break;
        case "owHome":case "owMessage":case "insertTab":case "owView":tab=k;break;
        case "owDensity":compact=!compact;break;
        case "owReading":noReader=!noReader;break;
        case "owFolders":collapsed=!collapsed;break;
        case "owRead":if(item())item().unread=!item().unread;return change();
        case "owSort":reverse=!reverse;break;
        case "owTrash":case "owArchive":
          if(item()) {
            item().folder=k==="owTrash"?3:4;
            if(r.selected===0)r.archived=k==="owArchive";
          }
          return folder(0);
        case "thread":r.thread=!r.thread;return change("thread");
        case "outlookNew":return write("new");
        case "owReply":case "respond":return write("reply");
        case "owReplyAll":case "all":return write("all");
        case "owForward":case "forward":return write("forward");
        case "owOther":return folder(0,true);
        case "owFocused":case "owMailIcon":return folder(0);
        case "back":one(".owPanels").classList.remove("owReading");return;
        case "saveDraft":case "owClose":return folder(0);
        case "resume":return resume();
        case "owBcc":case "owCc":{
          const key=k.slice(2).toLowerCase();
          by("owRow-"+key).hidden=false;
          by("ws-"+key).focus();
          return;
        }
        case "owDiscard":popup="Discard draft";break;
        case "discard":
          Object.assign(r,{subject:"",to:"",cc:"",bcc:"",body:"",attach:"",draft:false,reopened:false,mode:""});
          return folder(0);
        case "removeAttach":r.attach="";return change("mailAttach");
        case "mailAttach":case "owFiles":popup=r.index===13?"access":"files";break;
        case "owHelp":case "owHelpTab":popup="Outlook help";break;
        case "owApps":popup="School apps";break;
        case "owPeople":recipient="to";popup="directory";break;
        case "owCalendar":popup="Calendar";break;
        case "owTasks":popup="To Do";break;
        case "flag":case "share":case "access":popup=k;break;
        case "apply":
          r.methods={[r.t]:by("teacher").value,[r.p]:by("partner").value};
          if(by("audience")) {
            r.audience=by("audience").value;r.permission=by("permission").value;
          }
          popup="";return change("share");
        case "owSend":return send();
        case "confirm":
          if(popup!=="review"||problem(r,true))return;
          r.sent=true;r.draft=false;
          r.saved={to:r.to,subject:r.subject,body:r.body,copy:r.attach,linkFor:r.audience,permission:r.permission};
          return folder(2);
        default:return;
      }
      paint();
    }
    function input(e) {
      const el=e.target;
      if(el.matches(".owSearch input")){
        r.mailOpen=false;tab="";r.search=el.value;r.thread=false;r.opened=false;
        if(!one(".owCompose").hidden) {
          paint();one(".owSearch input").focus();
        } else rows();
        ctx.changed();
      } else if(el.dataset.field) {
        r[el.dataset.field]=el.value;
        ctx.changed();
      }
    }
    function keys(e) {
      if(e.key==="Escape"&&popup){e.preventDefault();popup="";paint();}
      else if(e.key==="Enter"&&e.ctrlKey&&r.mailOpen&&!popup){e.preventDefault();send();}
    }
    const controller=new AbortController();
    for(const [event,handler] of [["input",input],["click",click],["keydown",keys]])
      host.addEventListener(event,handler,{signal:controller.signal});
    paint();
    return ()=>controller.abort();
  }
  return {titles,create,mount,assess,brief:r=>guide(r)[0],hint:r=>guide(r)[1],show:r=>guide(r)[2]};
})();

