// All messages, destinations and account prompts are inert, fixed examples.
// Record only decisions. There is no free-text field for names, passwords or codes.
window.SafetyDesk = (() => {
  const titles = [
    "Check the context", "Inspect the sender", "Spot pressure", "Inspect links and files",
    "Verify separately", "Sort the inbox", "Protect your account", "Remove private details",
    "Get help quickly", "Look past a QR code", "Check a shared document", "Choose an audience",
    "Review app permissions", "Respond to a lost device", "Write a safe incident report"
  ];
  // Each round has an expected notice, an unconfirmed change and an impostor.
  // An urgent but expected update comes first on the independent retry.
  const cases = [
    {
      trip:"creek study", contact:"Science Office", address:"science@school.example",
      plan:"Your teacher said the Science Office would email a packing reminder. Meet at the hall. No new forms are due.",
      subject:"Creek study checklist", body:"Pack a hat, lunch and water for the creek study. Meet at the hall as planned.",
      sender:"Bus bookings", from:"routes@coach.example", change:"Different pick-up point",
      request:"Our driver suggests meeting at the oval instead. Can you confirm the new meeting point?",
      outsider:"trips@school-pass.example", trap:"Last chance to keep your seat",
      parts:["Only ten minutes left.","The bus leaves tomorrow.","Send your sign-in code to hold your place.","Keep this between us."],
      target:"school-pass.example", file:"Seat confirmation.pdf", topic:"habitat", student:"Sam Lee",
      app:"Field recorder", feature:"record bird calls", device:"laptop", where:"library",
      permission:"Microphone", other:"Contacts", extra:"Location",
      contactPoint:"school IT desk", event:"a trip request asked for a sign-in code", when:"before roll call",
      detail:"the class list", photo:"a close-up of classmates", shared:"Creek observations.docx",
      qr:"Creek study bus tickets", parcel:"at the bus stop"
    },
    {
      trip:"gallery visit", contact:"Arts Office", address:"arts@school.example",
      plan:"Your teacher announced a late bus and said the Arts Office would send the new time. Meet at the library. Tickets are ready.",
      subject:"Urgent · bus delayed", body:"Our bus is late. Please meet at the library at 9.30 am instead of 9.00 am. Bring your sketchbook.",
      sender:"Gallery visits", from:"visits@gallery.example", change:"Switch tour groups?",
      request:"Could your class swap to the afternoon tour? Please confirm before we change the booking.",
      outsider:"arts@school-tickets.example", trap:"Ticket check today",
      parts:["Confirm before the bell.","Your visit is on Friday.","Reply with your login details.","Do not tell staff."],
      target:"school-tickets.example", file:"Gallery ticket.zip", topic:"sculpture", student:"Eli Lake",
      app:"Sketch camera", feature:"photograph a sculpture", device:"tablet", where:"art room",
      permission:"Camera", other:"Microphone", extra:"Contacts",
      contactPoint:"front office", event:"a message requested login details for a ticket", when:"during lunch",
      detail:"my student number", photo:"a photo of a class roll", shared:"Gallery itinerary.pptx",
      qr:"Gallery admission", parcel:"outside the school gate"
    },
    {
      trip:"forest walk", contact:"Year 7 Office", address:"year7@school.example",
      plan:"Your teacher said the Year 7 Office would send a wet weather update. Meet at the gym. All places are booked.",
      subject:"Today’s weather update", body:"Rain is forecast. Bring a jacket and meet at the gym. We’ll still leave on time.",
      sender:"Ranger team", from:"visits@reserve.example", change:"Change of trail",
      request:"The north track is under repair. Can your class use the south entrance instead?",
      outsider:"year7@school-camp.example", trap:"Walk booking expires",
      parts:["Respond right now.","The walk is on Wednesday.","Share your access code for a booking.","Leave your teacher out of it."],
      target:"school-camp.example", file:"Forest booking.pdf", topic:"rainforest", student:"Jo Pine",
      app:"Trail map", feature:"show your current position during the walk", device:"school phone", where:"gym",
      permission:"Location", other:"Camera", extra:"Microphone",
      contactPoint:"duty teacher", event:"an email asked for an access code", when:"after sport",
      detail:"my home address", photo:"a photo of a student ID", shared:"Trail groups.xlsx",
      qr:"Trail reservation", parcel:"on a public noticeboard"
    }
  ];
  const order = [["check","trap","keep"],["keep","check","trap"],["trap","keep","check"]];
  const lesson = r => cases[r.seed % cases.length];
  function messages(r) {
    const c=lesson(r);
    return {
      keep:{name:c.contact,address:c.address,subject:c.subject,text:c.body},
      check:{name:c.sender,address:c.from,subject:c.change,text:c.request},
      trap:{name:c.contact,address:c.outsider,subject:c.trap,text:c.parts.join(" ")}
    };
  }
  const mailbox = r => order[r.seed % cases.length];
  function create(index,seed=0,prior=null) {
    const same=prior?.index===index-1 && prior.seed===seed && index<6;
    return {index,seed,selected:index===10?"check":([null,null,"trap","trap","check"])[index]||mailbox({seed})[0],
      addresses:same&&index>1?{...prior.addresses}:{},link:false,file:false,answers:index===11?{audience:"public"}:{},picks:[]};
  }
  // Lists below place the expected response first in source only. The display
  // rotates using the example, question and message. Labels are the evidence.
  function lessonText(r) {
    const c=lesson(r);
    return [
      [`Before the ${c.trip}, three messages arrive. Read the class plan. Select the expected email in the inbox and explain why it fits.`,
        "Look for the exact update your teacher promised. A familiar name alone proves little.",
        `Select “${c.subject}”. Choose the reason matching the class plan and the absence of a request for private details.`],
      [`Two messages use the name ${c.contact}. Show the full addresses on both. Select the message that uses a different address and explain your evidence.`,
        "Compare the whole address with the school directory, including the part after @.",
        `Use Show address on both messages from ${c.contact}. Leave “${c.trap}” selected. Choose the directory mismatch.`],
      ["Read the booking message. Highlight every line that pressures you, asks for private details or demands secrecy.",
        "A deadline alone can be genuine. Look for several warning signs working together.",
        `Highlight “${c.parts[0]}”, “${c.parts[2]}” and “${c.parts[3]}”. Leave the calendar fact alone.`],
      [`Inspect the destination and the attachment in “${c.trap}” without opening either. Decide what to do and why.`,
        "A link label and a filename are easy to change. Inspect where the link leads.",
        `Select Inspect link and File details. Leave both unopened because ${c.target} differs from the school site and the file was unexpected.`],
      [`The message “${c.change}” could be genuine. Check it safely before agreeing. Choose a contact route and explain your choice.`,
        "Use a route your school already provided. A reply goes back to the same person.",
        `Select the ${c.contact} directory entry. Choose the reason that it is independent of this message.`],
      [`Decide what to do with all three ${c.trip} messages. Open each message, choose an action and give a reason for each decision.`,
        "Keep an expected notice, check a plausible change separately and report a request for secrets. Urgency alone is inconclusive.",
        `“${c.subject}” matches the plan. Keep it. “${c.change}” changes arrangements. Verify it separately. “${c.trap}” requests secrets. Report it. Match a reason to each.`],
      [r.seed%2 ? "Someone asks for your sign-in code. Choose a response and explain it. Never enter a code here." :
        "A sign-in approval appears while you are reading mail. You did not start a sign-in. Choose a response and a reason.",
        "Only approve a sign-in that you just started. Your codes are private.",
        r.seed%2 ? "Decline the request and notify IT. Choose the reason that a code can give someone access." :
          "Deny the approval and alert school IT. You didn’t start the sign-in."],
      [`Your teacher permits AI for brainstorming only. Remove private details from the ${c.topic} prompt, keep the useful request and choose what to do with any ideas.`,
        "An AI tool does not need your name or private records to suggest questions.",
        `Remove “for ${c.student}” and “using ${c.detail}”. Keep the question request and topic. Check reliable sources and declare AI help.`],
      [`Imagine a student shared sign-in details after receiving a message about the ${c.trip}. Choose the safest response and explain why.`,
        "Get help straight away. The school can help secure the account, even if the student feels embarrassed.",
        `Stop contact, tell ${c.contactPoint==="duty teacher"?"the duty teacher":"the "+c.contactPoint} immediately and give the reason that the account may be at risk.`],
      ["A new poster advertises the excursion. Inspect the QR destination without visiting it. Choose a response and a reason.",
        "Compare the preview with the exact school address. A familiar logo does not identify a website.",
        `Select Preview destination. The address ends in ${c.target}. Avoid it and check with your teacher.`],
      [`A file called “${c.shared}” was shared unexpectedly. Inspect the invitation and choose a safe way to check it. Explain why.`,
        "A familiar title is easy to copy. Check with the person through a trusted channel.",
        `Show the sender address, then check with the ${c.contact} using the school directory. Choose the unexpected invitation as your reason.`],
      ["Your teacher approved a class update for your project group only. Adjust the audience and remove private content. Keep the learning update.",
        "Even a restricted post can be copied. Remove identifying content before sharing.",
        "Choose Project group only. Remove the photograph and location, then keep the learning update."],
      [`The teacher approved ${c.app} to ${c.feature}. Set each permission so the app gets only what this activity needs.`,
        "Choose the minimum access for this task and limit how long it lasts.",
        `Allow ${c.permission.toLowerCase()} only while using the app. Deny ${c.other.toLowerCase()} and ${c.extra.toLowerCase()}.`],
      [`Your ${c.device} is missing from the ${c.where}. Use the school’s procedure to choose what to do, who to tell and why.`,
        "Use the local school rule. Never try to recover a missing device alone.",
        `Report it immediately to the ${c.contactPoint}. Give the last known location. Staff can protect the device and school data.`],
      [`Build a short report to school IT. Include when it happened, what happened and what you did. Leave out secrets and personal details.`,
        "Select relevant facts only. IT does not need a password, a sign-in code or other people’s records.",
        `Include “${c.when}”, “${c.event}”, and “I stopped and told a teacher”. Exclude unrelated and secret information.`]
    ][r.index];
  }
  const brief = r => "<p>"+esc(lessonText(r)[0])+"</p>";
  const hint = r => "<p>"+esc(lessonText(r)[1])+"</p>";
  const show = r => "<p>"+esc(lessonText(r)[2])+"</p>";

  // Options use stable labels so that a reloaded draft still means the same thing.
  const decisions = [
    ["keep","Keep in inbox"],["check","Verify separately"],["trap","Report phishing"]
  ];
  const explanations = [
    ["match","The notice matches the announced plan and asks for no private details."],
    ["change","The change is plausible but the school has not confirmed it."],
    ["secret","An unfamiliar address asks for secrets and tries to rush me."],
    ["rush","Any urgent message must be a scam."]
  ];
  function questions(r,selected=r.selected) {
    const c=lesson(r), why="Why?";
    const route=[["known",c.contact+" · school directory"],["reply","Reply to the sender"],["inside","Contact link supplied in this message"]];
    const report=[["school","Tell the "+c.contactPoint+" now"],["friend","Message a friend next week"],["public","Post in a public chat"]];
    const fixed=[
      [["reason","What makes this expected?",[["plan","It matches the class plan and asks for no secrets."],["logo","I recognise the display name."],["hurry","The message sounds urgent."]]]],
      [["reason","What did you notice?",[["domain","The address differs from the school directory."],["same","The name is the same, so both are genuine."],["late","This one arrived later."]]]],
      [],
      [["action","Handle these items",[["avoid","Leave both unopened"],["trust","Trust the filename"],["browse","Follow the label"]]],
        ["reason",why,[["different","The address differs and the file was unexpected."],["format","Files with official titles are safe."],["label","The label looks like the school address."]]]],
      [["route","Check through",[...route]],["reason",why,[["independent","It uses contact details independent of this message."],["quicker","It is the quickest way to reply."],["official","The sender sounds official."]]]],
      [["act-"+selected,"Action for this message",decisions],["why-"+selected,"Evidence",explanations]],
      [["action","Your response",[[ "deny",r.seed%2?"Decline and tell school IT":"Deny and tell school IT"],["allow",r.seed%2?"Help the caller sign in":"Approve once"],["wait","Wait to see if it happens again"]]],
        ["reason",why,[[ "private",r.seed%2?"A code can give someone access to my account.":"I did not start this sign-in."],["trust","The request uses the school logo."],["friend","The sender might be a friend."]]]],
      [["action","When using the ideas",[["declare","Check reliable sources and declare AI help."],["copy","Submit the tool’s text as my own."],["cite","Use the chatbot as the only source."]]]],
      [["action","First step",[["stop","Stop interacting with the sender"],["explain","Reply and ask them to forget the details"],["erase","Delete all evidence"]]],["route","Get help",report],
        ["reason",why,[["risk","The account could be at risk. Staff can secure it."],["quiet","Keeping it secret will stop the problem."],["wait","Harm is impossible without a second email."]]]],
      [["action","Your response",[["avoid","Leave the page closed and ask a teacher"],["trust","Trust the logo and continue"],["share","Share the poster with friends"]]],
        ["reason",why,[["different","The preview differs from the school address."],["picture","Only printed QR codes are safe."],["trip","The name of the trip matches."]]]],
      [["route","Check through",route],["reason",why,[["unexpected","I did not expect this invitation and the sender differs."],["filename","The filename mentions my class."],["automatic","Shared invitations are always safe."]]]],
      [["audience","Who can see this?",[["group","Project group only"],["school","Whole school"],["public","Everyone"]]]],
      [c.permission,c.other,c.extra].map(name=>[name,name,[["deny","Deny"],["using","While using the app"],["always","Always allow"]]]),
      [["action","Immediate action",[["report","Report the last known time and place"],["track","Go looking alone off campus"],["wait","Wait until tomorrow"]]],
        ["route","Who can help?",report],["reason",why,[["secure","Staff can protect the device and its data."],["slow","There is no risk until someone signs in."],["public","Everyone should know where I left it."]]]],
      []
    ];
    return fixed[r.index];
  }
  function fragments(r) {
    const c=lesson(r);
    if (r.index===2) return c.parts;
    if (r.index===7) return ["Suggest three questions","for "+c.student,"about a "+c.topic+" project","using "+c.detail];
    if (r.index===11) return ["Our group compared two sources for the "+c.trip+".",c.photo,"My live location at the "+c.where];
    if (r.index===14) return [c.when,c.event,"I stopped and told a teacher","My sign-in code","A copy of the class contact list","My favourite subject"];
    return [];
  }
  const equal=(list,ids)=>list.length===ids.length && ids.every(id=>list.includes(id));
  function issue(r) {
    const c=lesson(r), a=r.answers, selected=r.selected;
    switch(r.index) {
    case 0: if(selected!=="keep"||a.reason!=="plan")return "Select the email that matches what your teacher announced, then explain the match."; break;
    case 1: if(!r.addresses.keep || !r.addresses.trap)return "Inspect the full address on both messages using the same name.";
      if(selected!=="trap" || a.reason!=="domain")return "Leave the message with the different address selected and identify the mismatch."; break;
    case 2: if(!equal(r.picks,[0,2,3]))return "Find the deadline, request for secrets and demand for silence. A date by itself is neutral."; break;
    case 3: if(!r.link||!r.file)return "Inspect the link and file details first. These previews leave both items closed.";
      if(a.action!=="avoid"||a.reason!=="different")return "A reassuring label cannot prove a destination or attachment is safe. Compare it with school.example."; break;
    case 4: if(a.route!=="known"||a.reason!=="independent")return "A separate check uses a contact you already trust from outside this message."; break;
    case 5: {
      const ids=mailbox(r);
      if(ids.some(id=>!a["act-"+id]||!a["why-"+id]))return "Open each email. Choose an action and give evidence for all three.";
      if(ids.every(id=>a["act-"+id]==="trap"))return "Reporting everything hides genuine class updates. Compare the expected notice with the school plan.";
      const reasons={keep:"match",check:"change",trap:"secret"};
      const id=ids.find(id=>a["act-"+id]!==id || a["why-"+id]!==reasons[id]);
      if(id)return "Recheck “"+messages(r)[id].subject+"”. Match the action and reason to the plan, sender and request.";
      break;
    }
    case 6: if(a.action!=="deny"||a.reason!=="private")return "A request you didn’t start could let someone into your account. Protect your sign-in and alert IT."; break;
    case 7: if(!equal(r.picks,[1,3]))return "Keep the topic and request for ideas. Remove the name and private information.";
      if(a.action!=="declare")return "Check the ideas against reliable sources and follow the teacher’s AI rules.";break;
    case 8: if(a.action!=="stop"||a.route!=="school"||a.reason!=="risk")return "Stop contact and involve the school immediately so staff can protect the account."; break;
    case 9: if(!r.link||a.action!=="avoid"||a.reason!=="different")return "Preview the destination. Compare the whole address with school.example before trusting a poster.";break;
    case 10: if(!r.addresses.check||a.route!=="known"||a.reason!=="unexpected")return "Show the sender address. Check an unexpected invitation with a known school contact before opening it.";break;
    case 11: if(a.audience!=="group"||!equal(r.picks,[1,2]))return "Restrict the audience to the project group. Keep only the learning update.";break;
    case 12: if(a[c.permission]!=="using"||a[c.other]!=="deny"||a[c.extra]!=="deny")return "Allow just the feature needed for this activity, only while using the app."; break;
    case 13: if(a.action!=="report"||a.route!=="school"||a.reason!=="secure")return "Follow the displayed school rule. Report the time and place promptly so staff can protect the device.";break;
    case 14: if(!equal(r.picks,[0,1,2]))return "Include the time, event and response. Remove anything private or unrelated.";break;
    }
    return "";
  }
  function assess(r) {
    const message=issue(r);
    return [{pass:!message,name:titles[r.index],message}];
  }

  const rotate=(list,n)=>[...list.slice(n%list.length),...list.slice(0,n%list.length)];
  const cmd=(id,label,symbol)=>`<button type="button" class="sf-cmd" data-sf-action="${id}">${icon(symbol,15)}${esc(label)}</button>`;
  function response(r) {
    const qs=questions(r);
    const position=mailbox(r).indexOf(r.selected);
    const sorted=r.index===12?rotate(qs,r.seed+1):qs;
    return sorted.map(([key,title,list],i)=>{
      const choices=rotate(list,r.seed+r.index+i+1+(r.index===5 ? position*2 : 0));
      return `<label class="sf-field"><span>${esc(title)}</span>
        <select data-sf-field="${esc(key)}"><option value="">Choose…</option>
        ${choices.map(([id,text])=>`<option value="${id}" ${r.answers[key]===id?"selected":""}>${esc(text)}</option>`).join("")}</select></label>`;
    }).join("");
  }
  function pieces(r) {
    const list=fragments(r),remove=[7,11].includes(r.index);
    const ids=list.map((_,i)=>i);
    const order=r.index===14?rotate(ids,r.seed+2):r.index===2?rotate(ids,r.seed):ids;
    return `<div class="sf-fragments ${remove?"sf-redact":""}" role="group" aria-label="${remove?"Remove details":"Select lines"}">
      ${order.map(i=>{
        const active=r.picks.includes(i);
        return `<button type="button" data-sf-pick="${i}" aria-pressed="${active}">${icon(remove?(active?"RotateCcw":"X"):(active?"CheckSquare":"Square"),16)}<span>${esc(list[i])}</span></button>`;
      }).join("")}</div>
      ${r.index===2?"":`<div class="sf-preview" role="status"><b>${r.index===7?"Edited prompt":r.index===11?"Post preview":"Report preview"}</b>
        ${esc(list.filter((_,i)=>r.picks.includes(i)!==remove).join(r.index===7?" ":" · ") || "No details selected")}</div>`}`;
  }
  function address(r,m) {
    return r.addresses[r.selected] ? `<div class="sf-address" tabindex="-1">${esc(m.address)}</div>` :
      cmd("address","Show address","Eye");
  }
  const completed=(r,id)=>r.answers["act-"+id]&&r.answers["why-"+id];
  function inbox(r) {
    const {tab,badge,glyph}=outlookWeb,c=lesson(r),list=messages(r),id=r.selected,m=list[id];
    const ids=mailbox(r),n=r.index;
    const pickable=[0,1,5].includes(n);
    const reviews=ids.filter(key=>completed(r,key)).length;
    const progress=n===5 ? `<span class="sf-count">${reviews} of 3 reviewed</span>` : "";
    const rows=ids.map((key,i)=>{
      const mail=list[key],done=n===5&&completed(r,key);
      return `<button type="button" data-sf-open="${key}" aria-pressed="${id===key}" class="owRow" data-unread="${!done}">
        ${badge(mail.name,key==="check"?2:3)}<span><b>${esc(mail.name)}</b>
        <span class="owRowSubject">${esc(mail.subject)}</span>
        <small>${done?("Reviewed · "+esc(decisions.find(d=>d[0]===r.answers["act-"+key])?.[1]||"")):esc(mail.text)}</small></span></button>`;
    }).join("");
    const plan=n===1 ? `<b>School directory</b> ${esc(c.contact)} · ${esc(c.address)}` :
      n===3?"<b>School site</b> school.example · These previews never open the link or file.":
      n===4?`<b>School directory</b> ${esc(c.contact)} · ${esc(c.address)}`:
      n===2?"<b>Highlight the warning signs</b> Select a line again to undo.":`<b>Class plan</b> ${esc(c.plan)}`;
    const message=n===2?pieces(r):`<p>${esc(m.text)}</p>`;
    const inspection=n===3?`<div class="sf-attachment">
      <div>${icon("Link",16)} school.example/trips ${cmd("link","Inspect link","Eye")}</div>
      ${r.link?`<small>Actual destination · ${esc(c.target)}/reserve</small>`:""}
      <div>${icon("Paperclip",16)} ${esc(c.file)} ${cmd("file","File details","FileText")}</div>
      ${r.file?`<small>Unexpected file from ${esc(c.outsider)} · Unopened</small>`:""}
      </div>`:"";
    const listPane=pickable?`<div class="owList"><div class="owFilter"><b>Inbox</b> ${progress}</div>
      <div class="owDay">Today</div><div class="owRows">${rows}</div></div>`:"";
    return `<div class="sf-edge">${tab()}</div><div class="owBrowser">
      <div class="owURL">${glyph("LockKeyhole",13)}<span>https://outlook.school.example/mail/</span></div>
      <div class="owMail"><div class="owSuite">${glyph("grid",18)}<strong>Outlook</strong>
      <span>Inbox · ${esc(c.trip)}</span><span class="owPractice">Simulation</span><span class="owAvatar">ST</span></div>
      <div class="owRail" aria-hidden="true">${["Mail","CalendarDays","Users","Cloud"].map(k=>glyph(k,19)).join("")}</div>
      <div class="owDesk"><div class="sf-plan">${plan}</div>
      <div class="sf-panes">${listPane}
        <div class="owReader"><div class="owTopic">${esc(m.subject)}</div>
          <div class="owLetter">
            <div class="owFrom">${badge(m.name,id==="check"?2:3)}<div><b>${esc(m.name)}</b><small>To you</small></div>
            ${address(r,m)}</div>
            ${message}${inspection}
            ${n===2?"":`<section class="sf-decide">${response(r)}</section>`}
          </div></div>
      </div></div></div></div>`;
  }
  function activity(r) {
    const c=lesson(r),n=r.index;
    const details={
      6:["LockKeyhole","School account",r.seed%2?"A caller says they are from IT. They ask you to read them a sign-in code. You did not ask for help.":
        "Approve a sign-in on an unfamiliar device? You are checking your inbox and haven’t tried to sign in."],
      7:["Sparkles","AI project planner","Ideas only · Select each private detail to remove it. Select again to restore."],
      8:["ShieldCheck","Student support",`School rule · If you have shared account details, stop and contact the ${c.contactPoint} or a trusted adult immediately.`],
      9:["Eye",c.qr,`A poster ${c.parcel} says “Scan for your ticket”. The school website is school.example.`],
      10:["Cloud","Shared with you",`${c.contact} invited you to edit ${c.shared}. You weren’t expecting a file. The directory lists ${c.address}.`],
      11:["Users","Class discussion","Draft · Select any personal details to remove. Select again to undo."],
      12:["Settings",c.app+" permissions",`Use the app to ${c.feature}. School rules allow only access needed for this task.`],
      13:["TriangleAlert","Lost device procedure",`Report missing equipment to the ${c.contactPoint} straight away. Include when and where you last had it. Staff handle recovery.`],
      14:["Mail","To school IT",`During the ${c.trip} project, ${c.when}, ${c.event}. You stopped and told a teacher. Select the details to include in a report.`]
    };
    const [symbol,title,body]=details[n];
    const example=n===9?`<div class="sf-detail">QR invitation · Practice only ${cmd("link","Preview destination","Eye")}
      ${r.link?`<strong>${esc(c.target)}/tickets</strong>`:""}</div>`:
      n===10?`<div class="sf-detail">${icon("FileText",17)} ${esc(c.shared)} ${address(r,{address:c.outsider})}</div>`:
      [7,11,14].includes(n)?pieces(r):"";
    return `<div class="sf-top">${icon("ShieldCheck",21)} Student safety <span>Simulation · Fictional details</span></div>
      <div class="sf-scroll"><section class="sf-card"><h3>${icon(symbol,22)} ${esc(title)}</h3>
      <p>${esc(body)}</p>${example}${response(r)}</section></div>`;
  }
  function mount(host,r,ctx) {
    const controller=new AbortController();
    function render(focus) {
      const old=host.querySelector(".owReader, .sf-scroll")?.scrollTop||0;
      host.innerHTML=`<div class="sf-work">${r.index<6?inbox(r):activity(r)}</div>`;
      const scroll=host.querySelector(".owReader, .sf-scroll");
      if(scroll && !focus?.includes("sf-open"))scroll.scrollTop=old;
      if(focus)host.querySelector(focus)?.focus({preventScroll:true});
    }
    host.addEventListener("click",event=>{
      const btn=event.target.closest("button");
      if(!btn)return;
      const {sfOpen,sfPick,sfAction}=btn.dataset;
      let focus;
      if(sfOpen) {
        r.selected=sfOpen;
        focus=`[data-sf-open="${sfOpen}"]`;
      } else if(sfPick!=null) {
        const i=Number(sfPick);
        if(r.picks.includes(i))r.picks=r.picks.filter(n=>n!==i);
        else r.picks.push(i);
        focus=`[data-sf-pick="${i}"]`;
      } else if(sfAction==="address") {
        r.addresses[r.selected]=true;
        focus=".sf-address";
      } else if(sfAction==="link"||sfAction==="file") {
        r[sfAction]=true;
        focus=`[data-sf-action="${sfAction}"]`;
      } else return;
      ctx.changed();
      render(focus);
    },{signal:controller.signal});
    host.addEventListener("change",event=>{
      const select=event.target,key=select.dataset.sfField;
      if(!key)return;
      r.answers[key]=select.value;
      ctx.changed();
      if(r.index===5)render(`[data-sf-field="${key}"]`);
    },{signal:controller.signal});
    render();
    return ()=>controller.abort();
  }
  return {titles,create,brief,hint,show,mount,assess};
})();

