// Fictional, self-contained search collection. Every address is a label.
window.ResearchDesk=(()=>{
  const titles=["Ask a question","Search terms","Select a source","Credibility","Cross-check",
    "Numerical evidence","Paraphrase","Acknowledge sources","Responsible reuse",
    "Search a quoted phrase","Trace a claim","Check for sponsorship","Quote or paraphrase",
    "Caption and credit","Build a reference list"];
  const normal=x=>String(x??"").trim().toLowerCase().replace(/\s+/g," ");
  const words=x=>normal(x).replace(/[^a-z0-9]+/g," ").trim();
  const same=(a,b)=>words(a)===words(b);
  const ordered=(arr,t)=>t.seed%2 ? [...arr].reverse() : arr;
  function facts(t) {
    const alt=t.seed%2;
    const [place,from,to,gain,pct,year,artist,plant,sponsor]=alt ?
      ["Wattle",20,25,5,25,2026,"Max Dale","carrots","PlotPro"]:
      ["Banksia",12,18,6,50,2025,"Ivy Reed","lettuces","BedBox"];
    const club=place+" Eco Club", council=place+" Council";
    const phrase=alt?"garden beds":"school garden";
    const quote=`Our school garden had ${from} beds in March and ${to} beds in June.`;
    const claim=`The ${place} school garden doubled its number of beds from March to June ${year}.`;
    const pages={
      sponsor:{by:sponsor,title:"Double your school garden!",url:"shop.example/planters",type:"Advertisement",
        intro:`We supplied ${place} with planters. Buy our kits to double your garden too!`,
        body:`${sponsor} earns money from every sale. Our figures are forecasts based on potential orders.`},
      club:{by:club,title:"School garden report",url:place.toLowerCase()+".example/garden",type:"Field report",
        intro:quote, body:`We counted the garden beds in use on 12 March and 12 June. At the second count we also planted ${to*2} seedlings. We record the totals each term for the school community.`},
      opinion:{by:"The Student Voice",title:"My ideal garden",url:"voice.example/letters",type:"Opinion",
        intro:`In my view, ${place} needs twice as many garden beds. I want more space for ${plant}.`,
        body:"A letter to the editor from a keen gardener.",year:year-1},
      repost:{by:"Valley Bulletin",title:"Room to grow",url:"news.example/local",type:"News digest",
        intro:`The ${place} school garden now has ${to} beds, according to ${club}.`,
        body:"We summarised the club’s report. Read the original for the full figures."},
      council:{by:council,title:"June site audit",url:"audit.example/"+place.toLowerCase(),type:"Site audit",
        intro:`At the ${place} school, our inspectors counted ${to} garden beds on 12 June.`,
        body:`Our own March visit recorded ${from} planted beds on this site. Council staff counted on both visits for our grants program.`}
    };
    for(const p of Object.values(pages)) p.year??=year;
    return {place,from,to,gain,pct,year,artist,plant,sponsor,club,council,quote,phrase,claim,pages,alt};
  }
  function create(index,seed,prior=null) {
    const f=facts({seed});
    const start=["draft","results","results","club","results","club","club","club","media",
      "results","repost","sponsor","club","media","club"][index];
    const prev=prior?.index===index-1 && prior.seed===seed && index<9 ? prior : null;
    const query=index===9?f.phrase:index===1?"garden":index===4?f.place+" beds":prev?.query||f.place+" garden";
    const saved={...(prev?.saved||{}),...(prev?.entries||{})};
    return {index,seed,query,typed:query,page:start,viewed:{[start]:true},entries:{},saved};
  }
  function copy(t) {
    const f=facts(t),p=f.pages.club;
    return [
      ["Choose a question to test the draft’s claim and the evidence you need.",
        "Check exactly what doubled. What would you count and when?",
        `Choose the bed count question and compare March and June ${f.year} bed counts.`],
      [`The first search is too broad. Refine it using ${f.place} and the topic. Run the new search.`,
        "Use the school name and what the club counts. Avoid assuming the answer.",
        `Search for <b>${f.place} garden beds</b>.`],
      ["Open the school group’s first-hand report and save it as your main source.",
        "Check who measured the beds themselves.",
        `Open School garden report by ${f.club}. Choose Use this page.`],
      ["Identify the author, publication year and purpose of the club report.",
        "Check the byline, date and why the group took measurements.",
        `Select ${f.club}, ${f.year} and the purpose about recording changes.`],
      ["Confirm the June total with a second independent count. Save the source and explain your choice.",
        "A story repeating the club’s count gives you only one observation.",
        "Open June site audit. Choose Use this page and the option about inspectors doing their own count."],
      ["Check the draft against both counts. Record the period, units, quantities and your verdict.",
        "Use the item in the claim. Doubling means twice the starting count.",
        `Choose March to June ${f.year} and garden beds. Enter ${f.from} then ${f.to}. Choose increased by less than double.`],
      ["Correct the draft in your own words. Give the extra beds, percentage increase or both original counts.",
        "Subtract March from June. For percentage growth, divide the increase by the starting count and multiply by 100.",
        `Try “By June, the garden had ${f.gain} more beds.” Another way is to describe the ${f.pct}% increase in beds.`],
      ["Record the original club report’s organisation, year, title and web address.",
        "Use the exact title and byline.",
        `Enter ${p.by}, ${p.year} and ${p.title}. On that page choose Insert address.`],
      ["Choose an image you can publish, credit it and disclose the AI help under your class rule.",
        "Check the licence, creator and exact AI help used.",
        `Choose ${f.artist}’s image, credit the creator and CC BY 4.0. Disclose the ${f.alt?"spelling":"keyword"} help and your own checking.`],
      [`Search again with <b>${f.phrase}</b> in double quotation marks. Compare the results.`,
        "Quotation marks keep words together in that order.",
        `Search for <b>&quot;${f.phrase}&quot;</b>. Choose the explanation about word order.`],
      ["Follow the bulletin’s source link and identify the original publisher.",
        "Look for a byline different from the digest’s.",
        `Choose Read original report in Room to grow. Select ${f.club}.`],
      ["Explain how sponsorship could affect this claim and choose a check.",
        "What does the advertiser gain?",
        `Choose the option about selling more kits for ${f.sponsor}. Check the independent audit.`],
      ["Label both examples as a direct quote or a paraphrase.",
        "Quoting repeats the exact words. Paraphrasing changes the wording and credits the source.",
        `“Our school garden” begins the quote. The line about ${f.gain} additional beds is a paraphrase.`],
      ["Describe the licensed image in a caption. Add the artist, licence and source address.",
        "Mention the crop and where it grows.",
        `Try “Raised beds with ${f.plant}”. Credit ${f.artist} under CC BY 4.0 and enter art.example/${f.plant}.`],
      ["List the club report and audit in alphabetical order by author. Use author, year in brackets, title and link.",
        "Visit each page to add it. Compare letters after the school name.",
        `Add School garden report and June site audit. Select Author (year) for each. Swap order to put ${f.council} first.`]
    ][t.index];
  }

  const quoteQuery=q=>normal(q).replace(/[“”]/g,'"');
  function results(t,query) {
    const pages=facts(t).pages,q=quoteQuery(query);
    const terms=/^"[^"]+"$/.test(q)?[words(q)]:words(q).split(" ").filter(Boolean);
    return ordered(Object.keys(pages),t).map(key=>{
      const p=pages[key],hay=" "+words([p.by,p.title,p.intro,p.body,p.year].join(" "))+" ";
      return {key,score:terms.filter(term=>hay.includes(" "+term+" ")).length};
    }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).map(r=>r.key);
  }
  function paraphrase(text,f) {
    const numbers={five:5,six:6,twelve:12,eighteen:18,twenty:20,"twenty five":25,"twenty-five":25,fifty:50};
    const s=normal(text).replace(/\b(twenty[- ]five|five|six|twelve|eighteen|twenty|fifty)\b/g,x=>numbers[x])
      .replace(/\s*(?:per cent|percent)\b/g,"%").replace(/\s+%/g,"%");
    // A correction often starts by disputing the draft. Permit that clause,
    // while still requiring an accurate, independently worded quantity.
    const claim=s.replace(/\b(?:did not|didn['’]?t|has not|hasn['’]?t|was not|wasn['’]?t|is not|isn['’]?t|not|less than|rather than|instead of|without|never)\s+(?:a\s+)?(?:doubl(?:ed?|ing)|twice)\b/g," ");
    if(words(s).includes(words(f.quote))||
      /\b(doubl(?:ed?|ing)|twice|fewer|fell|decreas\w*|lost|less|never|no|not|didn['’]?t|down|seedlings?|plants?)\b/.test(claim))return false;
    const valid=[f.gain,f.from,f.to,f.year];
    if([...s.matchAll(/\b\d+%?/g)].some(([n])=>n.endsWith("%")?n!==f.pct+"%":!valid.includes(+n)))return false;
    const rise="(?:grew|growth|increase[d]?|rose|up|added|gain(?:ed)?|extra|additional|more|expanded)";
    const hasAmount=n=>new RegExp(`(?:\\b${n}(?=\\s|[.,!]|$).{0,32}\\b${rise}\\b|\\b${rise}\\b.{0,32}\\b${n}(?=\\s|[.,!]|$))`).test(s);
    return hasAmount(f.pct+"%")||(/\bbeds?\b/.test(s)&&(hasAmount(f.gain)||
      new RegExp(`\\b${f.from}\\b[^%]*\\b${f.to}\\b(?!%)`).test(s)));
  }
  function assess(t) {
    const f=facts(t), a=t.entries, p=f.pages.club;
    const qs=words(t.query).split(" ");
    const correctQuery=qs.includes(normal(f.place)) && qs.some(x=>["garden","beds"].includes(x)) &&
      !qs.some(x=>["double","doubled"].includes(x)) && results(t,t.query).includes("club");
    const err=[
      a.question==="count"&&a.evidence==="counts" ? "" : "Use measurements taken before and after to test the claim about beds.",
      correctQuery ? "" : "Run a search using the school name and a topic word. Avoid assuming the result.",
      a.primary==="club" ? "" : "Choose the school group’s report of its own measurements.",
      a.publisher==="club"&&a.year===String(f.year)&&a.purpose==="record" ? "" : "Check byline, date and reason for writing.",
      a.other==="council"&&a.reason==="own" ? "" : "Find evidence collected separately from the club and explain who gathered it.",
      a.unit==="beds"&&a.period==="term"&&a.before===String(f.from)&&a.after===String(f.to)&&a.verdict==="less" ? "" :
        "Compare the same units and dates. Check whether June is twice March.",
      paraphrase(a.sentence,f) ? "" : "Write your own sentence about beds. Include the increase or the two counts in date order. Ask your teacher to review other wording.",
      same(a.author,p.by)&&a.date===String(p.year)&&same(a.title,p.title)&&
        normal(a.link).replace(/^https?:\/\//,"").replace(/\/$/,"")===p.url ? "" : "Check each field against the club’s report, including its address.",
      a.photo==="art"&&a.credit==="by"&&a.ai==="actual" ? "" : "Check reuse rights, the creator’s credit and the exact AI help.",
      quoteQuery(t.query)==='"'+f.phrase+'"'&&a.effect==="order" ? "" : "Enclose the phrase in double quotes, search and explain the difference.",
      a.trace && a.origin==="club" ? "" : "Follow the bulletin’s source link to check the original publisher.",
      a.bias==="sales"&&a.test==="audit" ? "" : "Consider how sales help the sponsor. Find independent evidence.",
      a.line0===(f.alt?"own":"quote")&&a.line1===(f.alt?"quote":"own") ? "" : "Look for the passage repeating the exact words.",
      new RegExp(`\\b${f.plant.slice(0,-1)}s?\\b`).test(words(a.caption)) &&
        /\b(garden|beds?|grow\w*|sprout\w*|raised|planted|plants?)\b/.test(words(a.caption))&&same(a.artist,f.artist)&&
        normal(a.licence).replace(/[^a-z0-9]/g,"")==="ccby40"&&normal(a.address).replace(/^https?:\/\//,"").replace(/\/$/,"")==="art.example/"+f.plant ?
        "" : "Describe the crop and its garden setting. Check the artist, licence and image address.",
      a.ref0==="council"&&a.ref1==="club"&&a.format0==="author"&&a.format1==="author" ? "" :
        "Use both original sources, arranged by organisation. Start each with author and year."
    ][t.index];
    return [{name:titles[t.index],pass:!err,message:err||""}];
  }

  // Small, original garden illustration shared by the draft and licensed media.
  function garden(f) {
    return `<svg class="rd-land" role="img" aria-label="${f.plant} growing in raised garden beds" viewBox="0 0 330 99" preserveAspectRatio="xMidYMid slice">
    <rect width="330" height="99" fill="#ceedee"/><circle cx="264" cy="30" r="18" fill="#ffe495"/>
    <path d="M0 55Q60 10 170 46T330 34V99H0Z" fill="#93c59b"/><path d="M0 54Q120 70 330 46V99H0Z" fill="#b9d390"/>
    ${[20,182].map(x=>`<g transform="translate(${x} 0)"><path d="M0 67h128v22H0Z" fill="#a8633a"/><path d="M0 67l13-15h128l-13 15Z" fill="#724530" stroke="#d79465" stroke-width="5"/>
      ${[24,55,86,117].map(y=>`<g transform="translate(${y} 60)"><path d="M0 0Q-18-1-15-18Q-3-17 0-5Q8-24 16-19Q14-1 0 0" fill="#247f57"/><path d="M0 0Q-9-23 0-31Q11-20 0 0" fill="#50a446"/>${f.alt?'<path d="M-5-2H5L0 7Z" fill="#fd983a"/>':""}</g>`).join("")}</g>`).join("")}</svg>`;
  }
  const btn=(k,label,extra="")=>`<button type="button" data-rd="${k}" ${extra}>${label}</button>`;
  function browser(t,f) {
    const p=f.pages[t.page];
    if(p)return `<div class="rd-article"><small>${p.type}</small><h3>${p.title}</h3>
      <div class="rd-by">${p.by} · 15 June ${p.year}</div>
      ${["club","sponsor"].includes(t.page)?garden(f):""}
      <p>${p.intro}</p><p>${p.body}</p>
      ${t.page==="repost"?btn("trace",icon("Link",16)+" Read original report"):""}</div>`;
    if(t.page==="draft")return `<div class="rd-article"><small>Student newsletter · Draft</small>
      <h3>Our garden doubles!</h3>${garden(f)}
      <p>${f.claim}</p><div class="rd-by">Editor’s note</div>
      <p>Before we publish, please check this sentence against two independent sources. Send me a correction if needed.</p></div>`;
    if(t.page==="media")return `<div class="rd-article"><small>Illustration library</small><h3>In the garden</h3>
      ${garden(f)}<p><b>Raised beds with ${f.plant}</b><br>${f.artist} · CC BY 4.0<br>art.example/${f.plant}</p>
      <div class="rd-by">You may publish with credit and a link.</div>
      ${t.index===8?`<p><b>Garden at sunset</b><br>${f.place} Arts · All rights reserved</p>
      <div class="rd-by">No republication without written permission.</div>`:""}</div>`;
    const hits=results(t,t.query);
    return `<div class="rd-results">
      <div class="rd-by">${hits.length} results for “${esc(t.query)}”</div>
      ${hits.map(k=>{
        const s=f.pages[k];
        return `<div class="rd-hit"><div>${s.by} · ${s.year}</div>${btn("open-"+k,s.title)}<div>${s.intro}</div></div>`;
      }).join("")||"<p>Try fewer words or remove the quotation marks.</p>"}</div>`;
  }
  function notes(t,f) {
    const a=t.entries,p=f.pages[t.page],s=t.saved;
    const select=(key,label,options)=>`<label>${label}<select id="rd-${key}" data-rd-field="${key}">
      <option value="">Choose…</option>${ordered(options,t).map(([val,text])=>
        `<option value="${val}" ${a[key]===String(val)?"selected":""}>${text}</option>`).join("")}</select></label>`;
    const input=(key,label,max=70)=>`<label>${label}<input id="rd-${key}" data-rd-field="${key}" maxlength="${max}" value="${esc(a[key]||"")}" autocomplete="off"></label>`;
    const area=(key,label)=>`<label>${label}<textarea rows="4" id="rd-${key}" data-rd-field="${key}" maxlength="230">${esc(a[key]||"")}</textarea></label>`;
    const authors=[["council",f.council],["club",f.club],["repost","Valley Bulletin"]];
    const pin=key=>`<div class="rd-picked" role="status">${f.pages[a[key]]?.title||"No page selected"}</div>
      ${btn("use","Use this page",p?"":"disabled")}`;
    const entries=["club","council"].map(k=>btn("open-"+k,f.pages[k].title)).join("");
    const totals=`<p class="rd-note">March · ${f.from} beds<br>June · ${f.to} beds<br>${entries}</p>`;
    switch(t.index) {
      case 0:return select("question","What should I investigate?",[
        ["area","How large is the garden?"],["count","Did the bed count double?"],["crop","Which crop grows fastest?"]])+
        select("evidence","What evidence do I need?",[
          ["counts",`March and June bed counts, ${f.year}`],["today","A picture taken today"],["votes","Votes for favourite vegetables"]]);
      case 1:return `<p>Find the ${f.place} garden report.</p><p class="rd-note">First search · garden<br>${results(t,"garden").length} results</p>
        <p>Last search · <b>${esc(t.query)}</b></p><p>Read the results. Which ones are about your school?</p>`;
      case 2:return `<p>Main source</p>${pin("primary")}<p>Look for a page by the people who counted the garden beds at ${f.place}.</p>`;
      case 3:return select("publisher","Who wrote the report?",authors)+
        select("year","When was it published?",[f.year-1,f.year+1,f.year].map(y=>[y,y]))+
        select("purpose","Why did they write it?",[["sell","Sell garden kits"],["record","Record changes for the school"],["opinion","Express a personal view"]]);
      case 4:return `<p class="rd-note">First source · ${f.club}<br>${btn("open-club",f.pages.club.title)}</p>
        <p>Second source</p>${pin("other")}${select("reason","How does it confirm the count?",[
          ["repeat","It repeats the club’s number"],["own","Inspectors did their own count"],["photo","It has a convincing picture"]])}`;
      case 5:return entries+select("period","Comparison period",[[ "prior",`March to June ${f.year-1}`],["term",`March to June ${f.year}`],["year",`January to June ${f.year}`]])+
        select("unit","What did both groups count?",[["beds","Garden beds"],["seeds","Seedlings"],["kits","Planter kits"]])+
        `<div class="rd-pair">${input("before","March",4)}${input("after","June",4)}</div>`+
        select("verdict","The number of beds…",[["same","Stayed the same"],["double","Doubled"],["less","Increased by less than double"]]);
      case 6:return totals+area("sentence","My corrected sentence");
      case 7:return input("author","Organisation")+input("date","Year",4)+input("title","Page title")+input("link","Source address")+btn("link",icon("Link",15)+" Insert address",p?"":"disabled");
      case 8:return `<p class="rd-note">Class rule · AI can suggest keywords or check spelling. Say what you used and check the facts yourself.</p>
        <p>You used AI for ${f.alt?"spelling":"keywords"} and checked both reports.</p>`+
        select("photo","Image to publish",[["private","Garden at sunset"],["art","Raised beds with "+f.plant]])+
        select("credit","Credit beside the image",[["by",f.artist+" · CC BY 4.0 + link"],["web","Found online"],["own","My own artwork"]])+
        select("ai","My AI disclosure",[["none","I used no AI"],["other",f.alt?"AI chose keywords. I checked.":"AI checked spelling. I checked."],["actual",f.alt?"AI helped spelling. I verified facts.":"AI gave keywords. I verified facts."]])+
        (s.sentence?`<p>My correction</p><p class="rd-note">${esc(s.sentence)}</p>`:"");
      case 9:return `<p class="rd-note">Before · ${f.phrase}<br>${results(t,f.phrase).length} results</p>
        <p>Now · ${esc(t.query)}<br>${results(t,t.query).length} results</p>`+
        select("effect","What changed?",[["all","Only official sites appear"],["date","Results are newer"],["order","Words must occur together in order"]]);
      case 10:return `<p>Trace the figure of ${f.to} beds.</p>${a.trace?'<p class="rd-note">Followed the original report link</p>':btn("open-repost","Back to bulletin")}`+select("origin","Original publisher",authors);
      case 11:return select("bias","What could influence this claim?",[["date","A June date guarantees accuracy"],["sales",f.sponsor+" wants to sell more kits"],["buy","Buyers always double their beds"]])+
        select("test","How could you test it?",[["audit","Check an independent count"],["shop","Read the same advert again"],["like","Count positive reactions"]]);
      case 12:return ordered([`“${f.quote}” (${f.club}, ${f.year})`,`By June, there were ${f.gain} additional beds (${f.club}, ${f.year}).`],t)
        .map((text,i)=>`<p class="rd-note">${text}</p>`+select("line"+i,`Example ${i+1}`,[["quote","Direct quote"],["own","Paraphrase"]])).join("");
      case 13:return input("caption","Caption",125)+input("artist","Artist")+input("licence","Licence")+input("address","Image address");
      case 14:return btn("add",icon("CirclePlus",16)+" Add current page",p?"":"disabled")+
        [0,1].map(i=>{
          const r=f.pages[a["ref"+i]];
          if(!r)return `<p class="rd-note">Reference ${i+1} · Empty</p>`;
          return select("format"+i,`Reference ${i+1}`,[["title","Title first"],["author","Author (year)"]])+
            `<p class="rd-note">${a["format"+i]==="author"?`${r.by} (${r.year}). ${r.title}.`:`${r.title}. ${r.by}, ${r.year}.`} ${r.url}</p>`;
        }).join("")+btn("swap","Swap order",a.ref1?"":"disabled")+btn("clear","Clear list");
    }
  }
  function mount(host,t,ctx) {
    const f=facts(t),events=new AbortController(),opts={signal:events.signal};
    function render(focus) {
      const p=f.pages[t.page];
      const tab=(k,label)=>btn("open-"+k,label,`aria-pressed="${t.page===k}"`);
      host.innerHTML=`<div class="rd-work">
        <div class="rd-tabs">${img("edge")}${tab("results","Search")}${tab("draft","Draft")}
          ${tab("club","Club report")}${tab("council","Audit")}${tab("media","Images")}<span>Edge · Practice</span></div>
        <form class="rd-search">${icon("Search",18)}<input id="rd-query" aria-label="Search practice pages" maxlength="80" value="${esc(t.typed)}" autocomplete="off"><button type="submit">Search</button></form>
        <div class="rd-columns">
          <div class="rd-reader"><div class="rd-url">${icon("Globe",15)} ${p?.url||"research.example/"+t.page}</div>
            <div class="rd-page" tabindex="0" aria-label="Practice page">${browser(t,f)}</div></div>
          <div class="rd-pad"><div class="rd-heading">${icon("BookOpen",17)} Research notes</div><div class="rd-body">${notes(t,f)}</div></div>
        </div></div>`;
      if(focus)host.querySelector(focus)?.focus({preventScroll:true});
    }
    function open(k) {
      t.page=k;t.viewed[k]=true;
      ctx.changed();render(".rd-page");
    }
    host.addEventListener("submit",e=>{
      e.preventDefault();
      t.query=t.typed.trim();
      open("results");
    },opts);
    host.addEventListener("input",e=>{
      const el=e.target;
      if(el.id==="rd-query")t.typed=el.value;
      else if(el.dataset.rdField)t.entries[el.dataset.rdField]=el.value;
      else return;
      ctx.changed();
    },opts);
    host.addEventListener("change",e=>{
      const k=e.target.dataset.rdField;
      if(!k)return;
      t.entries[k]=e.target.value;
      ctx.changed();
      if(k.startsWith("format"))render("#rd-"+k);
    },opts);
    host.addEventListener("click",e=>{
      const k=e.target.closest("[data-rd]")?.dataset.rd;
      if(!k)return;
      if(k.startsWith("open-"))return open(k.slice(5));
      const a=t.entries;
      if(k==="trace"){a.trace=true;return open("club");}
      if(k==="use")a[t.index===2?"primary":"other"]=t.page;
      if(k==="link")a.link=f.pages[t.page].url;
      if(k==="add"){
        if([a.ref0,a.ref1].includes(t.page))return ctx.notify("You already added this page.");
        if(a.ref1)return ctx.notify("Your list has two entries. Clear it to start again.");
        a[a.ref0?"ref1":"ref0"]=t.page;
      }
      if(k==="clear")t.entries={};
      if(k==="swap")for(const prefix of ["ref","format"])
        [a[prefix+"0"],a[prefix+"1"]]=[a[prefix+"1"],a[prefix+"0"]];
      ctx.changed();render(k==="link"?"#rd-link":"[data-rd='"+k+"']");
    },opts);
    render();
    return ()=>events.abort();
  }
  return {titles,create,mount,assess,brief:t=>copy(t)[0],hint:t=>copy(t)[1],show:t=>copy(t)[2]};
})();
