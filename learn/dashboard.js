// Quest Hub. Only the personal view reads saved learning evidence.
const dashboard = (() => {
  const extras = {};
  const svg=(body,v='0 0 24 24',cls='icon')=>'<svg class="'+cls+'" aria-hidden="true" viewBox="'+v+'">'+body+'</svg>';
  const ico=(key)=>svg(icons[key] || extras[key]);
  const num=n=>n.toLocaleString('en-AU');
  const art={
  flag:'<path d="M14 8 8 40" stroke="#5231ae" stroke-width="4.3" stroke-linecap="round"/><path d="M16 8Q21 5 29 10T44 11L39 29Q33 32 25 27T12 25Z" fill="#6640eb"/><path d="M16 8Q21 5 29 10T44 11L38 21 27 19Q19 14 14 18" fill="#9677ff"/><path d="m15 9 2 1-4 15-2 1Z" fill="#baa6ff"/><circle cx="14" cy="7" r="3.5" fill="#ffbf47"/>',
  target:'<circle cx="22" cy="26" r="19" fill="#009e9d"/><circle cx="21" cy="24" r="19" fill="#2ed2bb"/><circle cx="21" cy="24" r="13.5" fill="white"/><circle cx="21" cy="24" r="9" fill="#09baa7"/><circle cx="21" cy="24" r="4" fill="white"/><path d="m21 24 15-15" stroke="#225875" stroke-width="3.4" stroke-linecap="round"/><path d="m30.2 14.5.8-7 7-6 .2 6 7 1L37 16Z" fill="#365a88"/>',
  bolt:'<path d="M25 3 5 28l4 4h9l-3 10 4 4 24-29-3-3H29Z" fill="#e7890b"/><path d="M25 2Q28 0 28 4L25 16l13-1q4 0 1 4L17 43q-3 1-2-3l4-12H7q-4 0-1-4Z" fill="#ffbf28"/><path d="m25 2 2 1-14 19-8 4ZM24 16l15-1-12 4Z" fill="#ffe487"/>',
  medal:'<path d="m10 25 4-6 11 9-9 19-4-7-9 1Zm27-1-4-5-10 9 9 19 4-7 9 1Z" fill="#ee5188"/><circle cx="24" cy="19" r="18" fill="#e27c15"/><circle cx="24" cy="18" r="17" fill="#ffce48"/><circle cx="24" cy="18" r="13.4" fill="#ffae1b"/><path d="m24 7 3.4 7 8 1-6 5.4 1.6 7.4-7-3.8-7 3.8 1.6-7.4-6-5.4 8-1Z" fill="#fff4b1"/>',
  spark:'<path d="M20 3Q24-2 27 5l5 9 12 2q5 1 2 6l-9 8 2 12q0 5-5 3l-10-6-11 6q-6 2-5-4l2-11-9-9q-3-4 2-5l12-2Z" fill="#e2870e"/><path d="M20 3Q24-2 27 5l5 9 12 2q5 1 2 4l-10 8 3 12q0 4-4 2l-11-6-12 6q-4 2-3-3l2-11-10-9q-2-2 2-3l12-2Z" fill="#ffcc36"/><path d="m24 5-7 12L5 18l16 2Z" fill="#fff4a7"/>',
  gem:'<path fill="#13bdaf" d="M3 14 12 4h25l9 11-21 29Z"/><path d="m3 14 9-10 7 12L25 44Z" fill="#72ffe6"/><path d="M12 4h25l-7 12H18Z" fill="#bbfff1"/><path d="M25 44 18 16h12Z" fill="#2ae2cb"/><path d="M30 16 37 4l9 11Z" fill="#50f4ea"/><path d="M18 16 25 5l5 11Z" fill="white"/>'
  };
  const tile=(name)=>svg(art[name],"0 0 48 48","illus");
  const sparkle='<path fill="currentColor" d="M12 0Q13 11 23 12 13 13 12 24 11 13 1 12 11 11 12 0Z"/>';
  function scene(friend){
    return '<div class="scene" aria-hidden="true">'+
      '<div class="aura"></div><div class="launch"></div><div class="orbit"></div>'+
      '<div class="companion">'+(friend==="orbit"?mascot("orbit"):rewardArt.buddy("click"))+'</div>'+
      '<span class="star">'+tile('spark')+'</span><span class="gem">'+tile('gem')+'</span>'+
      [1,2,3,4,5,6].map(n=>'<i class="glint s'+n+'">'+svg(sparkle,'0 0 24 24','shine')+'</i>').join('')+'</div>'
  }
  extras.Layers='<path d="m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5"/>';
  extras.Uptrend='<path d="m2 17 7-7 4 4 9-10M15 4h7v7"/>';
  const bare=(text,act)=>'<button class="link" data-act="'+act+'">'+text+'</button>';
  const gbtn=(text,act,icon)=>'<button class="ghost" data-act="'+act+'">'+ico(icon)+text+'</button>';
  function metric(col,name,val,pic,act,desc=''){
    return '<button data-act="'+act+'" class="metric '+col+'"><span class="stamp">'+(art[pic]?tile(pic):ico(pic))+'</span><span class="stat"><span>'+name+'</span><strong>'+val+'</strong>'+(desc?'<small>'+desc+'</small>':'')+'</span></button>';
  }
  const grouped=(n,units)=>num(n)+' <small>/ '+units+'</small>';
  const badge=(col,key)=>'<span class="badge '+col+'">'+ico(key)+'</span>';
  const ui = {
    ico, scene, metric, bare, gbtn, popup,
    get root(){ return $("#hub .bqDash"); },
    refresh(){
      ui.root.innerHTML = communityInsights.render(ui);
      communityInsights.mount(ui);
    },
  };
  function syncAddress(page) {
    const hash = window.location?.hash;
    if (!window.history || (hash !== "#community" && page !== "community")) return;
    const desired = page === "community" ? "#community" : "";
    if (hash !== desired) {
      try { history.replaceState(history.state,"",location.pathname + location.search + desired); }
      catch { /* Local copies can run without permission to rewrite their URL. */ }
    }
  }
  function nav(publicView) {
    const tab=(key,name,pic,active=false)=>`<button data-act="${key}" ${active?'aria-current="page"':""}>${ico(pic)}<span>${name}</span></button>`;
    return `<div class="dashTop"><div class="dashWrap">
      <button class="acLogo bqBrand" aria-label="ByteQuest home" data-act="studentHome">
        ${mascot("click","bqMascot")}<span class="bqWord">Byte<span>Quest</span></span>
      </button>
      <div class="acNav" role="navigation" aria-label="ByteQuest navigation">
        ${tab("student","My progress","LayoutGrid",!publicView)}
        ${tab("community","Community insights","Globe",publicView)}
        ${tab("missions","Missions","BookOpen")}${tab("pc","Sandbox","Monitor")}
      </div>
      ${publicView ? `<button class="sampleInfo" data-act="method">Sample data ${ico("Info")}</button>` :
      `<div class="dashTools"><button class="dashCoins" data-act="shop" title="ByteShop" aria-label="ByteShop">
        ${coin} <span data-coin-count>${coins()}</span></button>
        <button class="dashAvatar" data-act="profile" aria-label="Nickname and avatar" title="Nickname and avatar">${avatar(state.avatar)}</button>
        <button class="acMenu" aria-label="ByteQuest menu" aria-haspopup="dialog" onclick="academy.menu()">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button></div>`}
    </div></div>`;
  }
  function hero(title, subtitle, label, action, id) {
    const line = id == null ? "" : `<div class="missionName">${ico("Flag")}Mission ${skillOrder.indexOf(id)+1}<h2>${esc(catalogue[id][0])}</h2></div>`;
    return `<section class="acFeature hero student"><div class="heroCopy">
      <h1>${title}</h1>${line}${subtitle?`<p>${subtitle}</p>`:""}
      <div class="actions"><button data-act="${action}" class="primary acPrimary">
        ${ico(action==="awards"?"Medal":"Play")}${label}</button>${gbtn("All missions","missions","LayoutGrid")}</div>
      </div>${scene("click")}</section>`;
  }
  function pathItem(name,t) {
    const ids=courseIds(t), n=ids.filter(passedSkill).length, total=ids.length;
    const col=["mint","violet","gold"][t], pic=["Laptop","Layers","Trophy"][t];
    return `<button class="pathItem ${col}" data-act="path:${t}">
      ${badge(col,pic)}<span class="progressRow"><span class="pathLabel"><strong>${name}</strong>
      <span class="fraction">${n===total?ico("CheckCircle2"):""}${n} / ${total}</span></span>
      <span class="track"><i style="width:${100*n/total}%"></i></span></span></button>`;
  }
  function student(feature) {
    const {checks,recommendations}=learningInsights.summary();
    const recs=recommendations.map(({title, why, icon, colour, action},j)=>
      `<button class="rec" data-act="practice:${j}">${badge(colour,icon)}
        <span><strong>${esc(title)}</strong><small>${esc(why)}</small></span>
        <span class="smallBtn">${esc(action)}</span></button>`).join("");
    return feature+`<div class="metrics" aria-label="My progress">
      ${metric("violet","Missions complete",grouped(courseCount(),skillOrder.length),"flag","missions")}
      ${metric("mint","Independent checks",num(checks),"target","checks")}
      ${metric("gold","XP earned",num(experience(state)),"bolt","awards")}
      ${metric("pink","Certificates",grouped(tracks.filter((_,i)=>certified(i)).length,tracks.length),"medal","awards")}
    </div>
    <div class="columns"><section class="sheet">
      <div class="sectionHead"><h2>My learning path</h2>${bare("View report","report")}</div>
      <div class="pathList">${tracks.map(pathItem).join("")}</div></section>
      <section class="sheet"><div class="sectionHead"><h2>Recommended practice</h2>
      <button class="help" data-act="why" aria-label="Why these recommendations?">${ico("CircleHelp")}</button></div>
      <div class="recList">${recs}</div></section></div>
      <div id="savingFor"></div>
      <div class="dashFoot">${ico("Monitor")}<span id="saveNote" role="status">${practice.statusText()}</span>${bare("How it works","help")}</div>`;
  }
  function show(isPublic,feature) {
    const hub=$("#hub");
    hub.innerHTML = nav(isPublic)+`<div class="dashWrap acBody bqDash${isPublic?' isPublic':''}">${isPublic?communityInsights.render(ui):student(feature)}
      <div class="siteInfo" role="navigation" aria-label="ByteQuest information">
        <a href="https://kkieren999.github.io/ByteQuest/privacy/" target="_blank" rel="noopener noreferrer">Privacy &amp; safety</a>
        <a href="https://kkieren999.github.io/ByteQuest/terms/" target="_blank" rel="noopener noreferrer">Terms of use</a>
        <a href="https://kkieren999.github.io/ByteQuest/accessibility/" target="_blank" rel="noopener noreferrer">Accessibility &amp; help</a>
      </div></div>`;
    if(isPublic)communityInsights.mount(ui);
  }
  function popup(title,html,over) {
    let d=$("dialog.bqDashDialog");
    if(!d){
      d=document.createElement("dialog");
      d.className="bqDashDialog";
      d.setAttribute("aria-labelledby","dashTitle");
      d.onclose=()=>d.remove();
      d.addEventListener("click",e=>e.target===d?d.close():dispatch(e));
      document.body.append(d);
    }
    d.innerHTML=`<div class="modal"><button data-act="close" aria-label="Close" class="dismiss">${ico("X")}</button>
      <div class="over">${over}</div><h2 id="dashTitle">${title}</h2>${html}</div>`;
    if(!d.open)d.showModal();
    d.querySelector(".dismiss").focus({preventScroll:true});
  }
  function dispatch(e) {
    const control=e.target.closest("[data-act]");
    if(!control || !control.closest(".bqDash,.dashTop,.bqDashDialog"))return;
    const [act,arg]=control.dataset.act.split(":");
    const close=()=>$("dialog.bqDashDialog")?.close();
    switch(act) {
      case "studentHome": return academy.home();
      case "student":case "community":
        academy.home(act==="student"?"home":"community");
        $('.dashTop [aria-current]')?.focus({preventScroll:true});return;
      case "begin":return academy.begin();
      case "mission":return academy.choose(+arg);
      case "missions":return academy.home("skills");
      case "pc":return academy.home("pc");
      case "path":return academy.home("skills", +arg);
      case "practice":return learningInsights.practise(+arg);
      case "report":close();return openProgressReport();
      case "awards":return academy.home("awards");
      case "help":return academy.help();
      case "shop":return shop();
      case "profile":return locker();
      case "close":return close();
      case "checks":{
        const {checks,afterPractice}=learningInsights.summary();
        return popup("Independent checks",`<p>You’ve passed <b>${checks}</b> checks on your own, including <b>${afterPractice}</b> after practice with help.</p>
        <p>Using a hint is fine. When you complete the new example on your own, it counts here. Checks can include optional tasks and more than one attempt.</p>
        <p>Earlier mission credit without a record of individual checks stays in your mission total.</p>
        ${bare("Open progress report","report")}`,"MY PROGRESS");
      }
      case "why":return popup("Why these suggestions?",
        "<p>Finish a check after using help, revisit a tricky skill or try an unlocked extension. When you’re starting out, try the warm-up or explore the practice PC.</p><p>Suggestions use the progress saved in this browser profile. On a shared computer, make sure you’re using your own profile.</p>","MY PROGRESS");
      default:return communityInsights.action(ui,act,arg);
    }
  }
  $("#hub").addEventListener("click",dispatch);
  return {show,hero,syncAddress};
})();
