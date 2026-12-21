// Original local classroom puzzle. Passwords exist only in the current simulated tab.
const passwordForge = (() => {
  const TOTAL = 30, atlas = "assets/password-challenge-atlas.jpg";
  const stages = ["Getting started", "Brain power", "Things get weird", "Chaos mode"];
  const stageOf = n => n <= 5 ? 0 : n <= 12 ? 1 : n <= 20 ? 2 : 3;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rand = (a,b) => a + Math.floor(Math.random() * (b-a+1));
  const incl = (s,w) => s.toLowerCase().includes(w.toLowerCase());
  const any = (s,words) => words.some(w => incl(s,w));
  const foods = ["sandwich","pizza","pasta","salad","sushi","noodles","wrap","burger","rice","chicken","chips","apple","banana","orange","pear","taco","burrito","bread","toast","soup","egg","cheese","yoghurt","yogurt","fruit","carrot","crackers","pie","sausage","fish","falafel","dumpling","meat","steak","avocado","mango","potato","tomato","cucumber","muffin","cake","biscuit","curry","ramen","onigiri","bagel","hummus","beans","lentils","tofu","quesadilla","pancake","waffle","popcorn","corn","ham","tuna","hotdog","hot dog","nachos"];
  const syllables = ["banana","computer","elephant","hamburger","bicycle","beautiful","adventure","holiday","galaxy","potato","tomato","cucumber","butterfly","dinosaur","animal","wonderful","fantastic","volcano","kangaroo","octopus","energy","yesterday","tomorrow","remember","umbrella","pineapple","strawberry","kangaroo","celery","broccoli","hospital","exercise","unicorn","together","another","imagine","important","September","December","October","Australia","tornado","gorilla"];
  const palindromes = ["level","radar","civic","kayak","madam","racecar","refer","rotor","stats","noon","deed","peep","wow","mom","mum","dad","pop","eye","tenet","solos","reviver","redder","repaper","minim"];
  const supplies = ["water","bottle","rope","knife","tent","torch","flashlight","matches","lighter","compass","map","radio","food","blanket","sunscreen","hat","first aid","firstaid","fishing","net","book","phone","solar","shelter","bag","tool","mirror","soap","clothes","shoes","boots","tarp","axe","saw","whistle","flint","bucket","shovel","pan","pot","medicine","snorkel","raft","boat","paddle","coconut","seed","canteen","filter","lantern","sleeping bag","backpack","multitool"];
  const vowelless = ["rhythm","rhythms","myth","myths","crypt","crypts","gym","gyms","hymn","hymns","lynx","glyph","glyphs","nymph","nymphs","sky","skys","dry","shy","fly","fry","cry","why","try","sly","spry","wry","sync","sylph","tryst","cyst","pygmy"];
  const riddles = [["🦁 👑","lion king"],["🧊 🍦","ice cream"],["🌙 🚶","moonwalk"],["🌧️ 🎀","rainbow"],["⭐ 🐟","starfish"],["🔥 🐶","hot dog"]];
  const funny = [["Why did the computer visit the doctor? It had a _____.","virus"],["The maths book was sad because it had too many _____.","problems"],["A sleeping dinosaur is called a dino-_____.","snore"],["What do you call cheese that isn't yours? _____ cheese.","nacho"]];
  const robots = [["TAC","A pet that says meow","cat"],["GOD","A pet that barks","dog"],["PAM","It helps you find your way","map"],["NEP","You write with it","pen"],["NUS","It lights up the day","sun"]];
  const logic = [["I have four legs, but I cannot walk. You can eat dinner at me.","table"],["What has hands and a face, but no arms or legs?","clock"],["Two fathers and two sons share three apples. Each gets one. How many people are there?","3"],["What gets wetter the more it dries?","towel"]];
  const flags = ["France","Japan","Germany","Italy","Ukraine"];
  const emojiKey = {S:"⭐",T:"🌴",A:"🍎",R:"🌈",W:"🌊",V:"🎻",E:"🐘",M:"🍄",I:"🍦",N:"🌙"};
  const escape = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const button = (action,label,extra="") => '<button type="button" class="forgeAction '+extra+'" data-action="'+action+'">'+label+'</button>';
  let sessions = new WeakMap();
  const liveStates = new Set();
  function fresh() {
    const a=rand(3,12), b=rand(3,9), multiply=Math.random()<.4;
    const country=pick(flags), robot=pick(robots), blocks=Array.from({length:5},()=>rand(1,4));
    return {value:"",started:false,unlocked:1,selected:1,hint:false,reviewed:new Set(),done:false,painted:new Set(),aliens:false,corrupt:false,
      maths:{question:a+(multiply?" × ":" + ")+b,answer:String(multiply?a*b:a+b)}, backward:pick(["rocket","puzzle","school","dragon","secret","ocean"]),
      riddle:pick(riddles), funny:pick(funny), blocks, country, emojiWord:pick(["STAR","WAVE","MINT"]), hero:"", heroDraft:"",
      rpsWon:false,rpsMessage:"", robot, logic:pick(logic), catchCode:"zoom"+rand(100,999), caught:false,
      sound:pick(["doorbell","siren","whistle"]), soundPlayed:false, soundMessage:"", vault:"", finalCode:"finish"+rand(100,999), deadline:0, expired:false, verified:false};
  }
  function session(tab) {
    if(!sessions.has(tab)){const s=fresh();sessions.set(tab,s);liveStates.add(s);}
    return sessions.get(tab);
  }
  const caps = s => [...s.value].map((c,i)=>/[A-Z]/.test(c)?i:-1).filter(i=>i>=0);
  const vaultCode = s => "vault"+s.maths.answer+s.country[0].toLowerCase()+s.robot[2][0];
  function setValue(s,value) {
    const before=[...s.value], after=[...value];let start=0,end=0;
    while(start<before.length&&start<after.length&&before[start]===after[start])start++;
    while(end<before.length-start&&end<after.length-start&&before[before.length-1-end]===after[after.length-1-end])end++;
    s.painted=new Set([...s.painted].flatMap(i=>i<start?[i]:i>=before.length-end?[i+after.length-before.length]:[]));
    s.value=value;
  }
  function rules(s) {
    const r=(name,detail,test,hint,extra="")=>({name,detail,test,hint,extra});
    const yes=w=>incl(s.value,w);
    const flag='<div class="forgeFlag flag-'+s.country.toLowerCase()+'" role="img" aria-label="Mystery country flag"><span></span></div>';
    const blocks='<div class="forgeBlocks" aria-label="Count every block in these five stacks">'+s.blocks.map(n=>'<div class="forgeStack">'+Array.from({length:n},()=>'<span></span>').join("")+'</div>').join("")+'</div>';
    const photo=(kind,label)=>'<div class="forgePhoto '+kind+'" role="img" aria-label="'+label+'" style="background-image:url(\''+atlas+'\')"></div>';
    return [
      r("Make a password","Create a password with at least 6 characters.",[...s.value].length>=6,"Start with any invented text. Do not use a real password."),
      r("Capital letter","Include at least one capital letter.",/[A-Z]/.test(s.value),"Try adding an uppercase letter such as A."),
      r("Odd number","Include an odd number.",/[13579]/.test(s.value),"The digits 1, 3, 5, 7 and 9 are odd."),
      r("Punctuation","Include a punctuation symbol.",/[^\w\s\p{L}\p{N}\p{Emoji_Presentation}]/u.test(s.value)||/[_!?.,:;'"()\-]/.test(s.value),"Try !, ?, . or #."),
      r("Lunch time","Include the name of a food you would eat at lunch.",any(s.value,foods),"Try sandwich, sushi, pizza or another common lunch food."),
      r("Quick maths","Solve the maths question and include the answer.",yes(s.maths.answer),"Calculate the result and add its digits.",'<div class="forgePuzzle forgeMath">'+s.maths.question+' = ?</div>'),
      r("Backwards message","Decode the backwards word and include it in your password.",yes(s.backward),"Read the letters from right to left.",'<div class="forgePuzzle forgeCode">'+[...s.backward].reverse().join("")+'</div>'),
      r("Solar system","Include the name of a planet.",any(s.value,["mercury","venus","earth","mars","jupiter","saturn","uranus","neptune"]),"Earth, Mars and Neptune are examples."),
      r("Mystery animal","Identify the animal in this close-up and include its name.",yes("zebra"),"Look at the pattern in its fur.",photo("animal","Close-up of an animal's striped fur and eye")),
      r("Emoji riddle","Decode the emoji riddle and include the answer (spaces optional).",s.value.toLowerCase().replace(/\s/g,"").includes(s.riddle[1].replace(/ /g,"")),"Think of the word or phrase the pictures describe.",'<div class="forgePuzzle forgeEmoji">'+s.riddle[0]+'</div>'),
      r("Palindrome","Include a word that reads the same forwards and backwards.",any(s.value,palindromes),"Try radar, kayak or level."),
      r("Funny sentence","Guess the missing word and include it.",yes(s.funny[1]),"Read the joke out loud and think of a word that fits.",'<div class="forgePuzzle">'+escape(s.funny[0])+'</div>'),
      r("Alien invasion","Your password has been invaded! Remove every 👽 symbol.",s.aliens&&!s.value.includes("👽"),"Find each alien in your password and delete only the aliens.",'<div class="forgePuzzle forgeEmoji">👽 &nbsp; 👽 &nbsp; 👽</div>'),
      r("Superhero identity","Invent a fictional superhero name, register it, then include it in your password.",!!s.hero&&yes(s.hero),"Choose any made-up superhero name with 2–30 characters.",'<div class="forgeHero"><label for="forgeHeroName">Your superhero name</label><div><input id="forgeHeroName" data-hero maxlength="30" autocomplete="off" placeholder="e.g. Captain Comet" value="'+escape(s.heroDraft)+'">'+button("hero","Register")+'</div>'+(s.hero?'<p>Registered: <strong>'+escape(s.hero)+'</strong></p>':"")+'</div>'),
      r("Three syllables","Include a word with exactly three syllables.",any(s.value,syllables),"Try clapping out the syllables in banana, computer or dinosaur."),
      r("Block builder","Count every cube in these original block stacks and include the total.",yes(String(s.blocks.reduce((a,b)=>a+b,0))),"Count each stack from bottom to top, then add the stacks.",blocks),
      r("Flag finder","Identify the country from its flag and include its name.",yes(s.country),"Think about the colours and their arrangement.",flag),
      r("Emoji alphabet","Use the emoji alphabet to decode the message and include the word.",yes(s.emojiWord),"Match each picture to the letter beside it.",'<div class="forgePuzzle forgeEmoji">'+[...s.emojiWord].map(c=>emojiKey[c]).join(" ")+'</div><div class="forgeAlphabet">'+Object.entries(emojiKey).map(([k,v])=>'<span>'+v+' = '+k+'</span>').join("")+'</div>'),
      r("Desert island","Include something you would bring to a deserted island.",any(s.value,supplies),"Think about something useful for survival: water, rope, tent, or torch."),
      r("Rock · paper · scissors","Beat the computer, then add the winning code to your password.",s.rpsWon&&yes("rpswin"),"Rock beats scissors; scissors beats paper; paper beats rock. Keep trying!",'<div class="forgeChoices">'+button("rps-rock","✊ Rock")+button("rps-paper","✋ Paper")+button("rps-scissors","✌️ Scissors")+'</div><p class="forgeMiniStatus">'+escape(s.rpsWon?"You won! Add rpswin.":s.rpsMessage||"Choose your move.")+'</p>'),
      r("Robot scramble","Unscramble the three letters and include the word.",yes(s.robot[2]),"Clue: "+s.robot[1]+".",'<div class="forgePuzzle forgeCode">'+s.robot[0]+'</div><p class="forgeMiniStatus">'+s.robot[1]+'</p>'),
      r("Classroom detective","Find the small yellow toy hidden in the classroom. Click the toy, or use the object choices, then include its name.",s.found===true&&yes("duck"),"Look on the shelves near the books.",'<div class="forgeScene">'+photo("classroom","Classroom with desks, bookshelves, bags and several objects")+'<button class="forgeHotspot" data-action="found" aria-label="Inspect yellow toy on the shelf" title="Inspect object"></button></div><div class="forgeChoices">'+button("object-book","Book")+button("object-duck","Rubber duck")+button("object-pencil","Pencil")+'</div><p class="forgeMiniStatus">'+escape(s.found?"Found it! Include duck.":s.objectMessage||"Find the toy in the picture.")+'</p>'),
      r("Blue capitals","Make every capital letter blue in the colour preview below the password.",caps(s).length>0&&caps(s).every(i=>s.painted.has(i)),"Click individual capital letters or use Paint capitals blue. New capital letters must also be painted.",button("paint","Paint capitals blue")),
      r("Logic lab","Solve the short logic puzzle and include the answer.",yes(s.logic[1]),"Think about the wording rather than overcomplicating it.",'<div class="forgePuzzle">'+escape(s.logic[0])+'</div>'),
      r("Catch the emoji","Catch the moving emoji to reveal your secret code, then include it.",s.caught&&yes(s.catchCode),"Click the moving star; you can also Tab to it and press Enter.",s.caught?'<div class="forgePuzzle forgeCode">'+s.catchCode+'</div>':'<div class="forgeCatch"><button type="button" data-action="catch" aria-label="Catch the moving star">🌟</button></div>'),
      r("No vowels","Include a word containing no A, E, I, O or U.",any(s.value,vowelless),"Y is allowed in this puzzle. Try rhythm, myth or gym."),
      r("Mystery sound","Play the sound, identify it, and include its name.",s.soundSolved===true&&yes(s.sound),"Listen for a chime, a rising and falling warning, or a high whistle.",'<div class="forgeChoices">'+button("sound","▶ Play mystery sound")+button("sound-clue","Visual sound clue")+'</div><div class="forgeChoices">'+["doorbell","siren","whistle"].map(w=>button("guess-"+w,w)).join("")+'</div><p class="forgeMiniStatus">'+escape(s.soundSolved?"Sound identified! Include "+s.sound+".":s.soundMessage||"Three possible sounds.")+'</p>'),
      r("Unlock the vault","Build a code using your answers from three previous levels, then include it.",yes(vaultCode(s)),"Use vault + the maths answer + the first letter of the flag country + the first letter of the robot word, all together.",'<div class="forgeVault">vault<span>Maths · L6</span><span>Flag initial · L17</span><span>Robot initial · L21</span></div>'),
      r("Corrupted password","A damaged section appeared in your password. Replace the entire ⟦ERR⟧ marker with restored.",s.corrupt&&!s.value.includes("⟦ERR⟧")&&yes("restored"),"Delete the whole damaged marker and type restored in its place.",'<div class="forgePuzzle forgeCorruption">⟦ERR⟧ &nbsp; → &nbsp; restored</div>'),
      r("Final security system","Start the 60-second challenge, include the final code and verify all thirty rules before time runs out.",s.verified,"Keep earlier rules satisfied. You may retry the timer without starting over.",'<div class="forgeFinal"><strong data-forge-timer>'+ (s.verified?"Verified":s.expired?"Time expired":s.deadline?"Time remaining":"60 seconds")+'</strong>'+(s.deadline&&!s.expired&&!s.verified?'<div class="forgePuzzle forgeCode">'+s.finalCode+'</div>'+button("verify","Verify password") : !s.verified?button("start",s.expired?"Try again":"Start 60-second challenge"):"")+'<p class="forgeMiniStatus">'+escape(s.finalMessage||"")+'</p></div>')
    ];
  }
  function advance(s) {
    let all=rules(s);
    while(s.unlocked<TOTAL&&all.slice(0,s.unlocked).every(r=>r.test)){
      s.unlocked++; s.selected=s.unlocked;s.hint=false;
      if(s.unlocked===13&&!s.aliens){s.aliens=true;setValue(s,s.value+"👽👽👽");}
      if(s.unlocked===29&&!s.corrupt){s.corrupt=true;setValue(s,s.value+"⟦ERR⟧");}
      all=rules(s);
    }
    s.done=s.unlocked===TOTAL&&all.every(r=>r.test);
    return all;
  }
  function verifyFinal(s, now=Date.now()) {
    if(!s.deadline||s.expired||now>=s.deadline){s.finalMessage="Time expired. Try again.";return false;}
    if(!incl(s.value,s.finalCode)){s.finalMessage="Include the displayed final code.";return false;}
    if(!rules(s).slice(0,29).every(r=>r.test)){s.finalMessage="Repair the earlier broken rules first.";return false;}
    s.verified=true;s.finalMessage="";return true;
  }
  function render(){
    return '<div class="forgePage"><div class="forgeTop"><div class="forgeBrand"><span class="forgeLogo">Ctrl</span><span>Password Forge</span></div><button type="button" class="forgeReset" data-forge-reset hidden>'+icon("RotateCcw",15)+' Restart</button></div><div class="forgeShell"><div class="forgeIntro"><div class="forgeTitleIcon">'+icon("LockKeyhole",22)+'</div><h1>The Ultimate Year 7<br class="forgeTitleBreak">Password Challenge</h1></div><section class="forgeEditor"><label class="forgeLabel" for="forgeMainPassword">Create an invented password</label><div class="forgeField"><textarea id="forgeMainPassword" class="forgeInput" rows="1" maxlength="600" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-describedby="forgePrivacy"></textarea><span class="forgeCount" data-forge-length aria-label="Character count" hidden></span></div><div class="forgeInputMeta" data-forge-meta hidden><span data-forge-level></span><span data-forge-stage></span><span data-forge-total role="status"></span><button type="button" class="forgeRepairJump" data-action="repair" data-forge-repair hidden>Fix earlier rules</button></div></section><div class="forgePaint" data-forge-paint hidden><div><strong>Capital colour preview</strong>'+button("paint","Paint capitals blue")+'</div><div data-forge-colors class="forgeColorText"></div></div><div class="forgeWarning" data-forge-warning role="alert" hidden></div><div class="forgeWin" data-forge-win hidden>'+icon("Trophy",28)+'<div><h2>Challenge complete!</h2><p>All thirty rules satisfied. You defeated the security system!</p></div></div><section class="forgeRules" data-forge-rules aria-label="Unlocked rules" hidden></section><p id="forgePrivacy" class="forgePrivacy">Practice only. Never enter a real password.</p></div></div>';
  }
  function playSound(type){
    const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return false;
    try {
      const ctx=new Audio(), t=ctx.currentTime;
      ctx.resume().catch(()=>{});
      const tone=(freq,end,offset,duration,type="sine")=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t+offset);o.frequency.linearRampToValueAtTime(end,t+offset+duration);g.gain.setValueAtTime(0,t+offset);g.gain.linearRampToValueAtTime(.14,t+offset+.03);g.gain.exponentialRampToValueAtTime(.001,t+offset+duration);o.connect(g);g.connect(ctx.destination);o.start(t+offset);o.stop(t+offset+duration+.01);};
      if(type==="doorbell"){tone(660,660,0,.45);tone(440,440,.48,.65);}
      else if(type==="siren"){tone(400,950,0,.65,"triangle");tone(950,400,.66,.65,"triangle");tone(400,950,1.32,.65,"triangle");}
      else{tone(1500,1850,0,.7);tone(1850,1500,.85,.65);}
      setTimeout(()=>ctx.close().catch(()=>{}),2400);return true;
    }catch{return false;}
  }
  function bind(root,tab){
    let s=session(tab), interval=null;const get=k=>root.querySelector("[data-forge-"+k+"]"), input=root.querySelector(".forgeInput"), editor=root.querySelector(".forgeEditor");
    const cards=new Map();
    let warningSignature=null, colourSignature=null;
    function focusRule(n){
      const card=cards.get(n)?.element;
      if(card){card.scrollIntoView({block:"nearest",behavior:"smooth"});card.focus({preventScroll:true});}
    }
    function sizeInput(){
      const limit=Math.max(66,Math.min(182,Math.floor((root.clientHeight||650)*.30)));
      root.style.setProperty("--forge-input-limit",limit+"px");
      input.style.height="auto";
      input.style.height=Math.max(66,Math.min(limit,input.scrollHeight+2))+"px";
    }
    let rootSize="";
    function syncEditor(){
      const size=root.clientWidth+":"+root.clientHeight;
      if(size!==rootSize){rootSize=size;sizeInput();}
      root.style.setProperty("--forge-editor-height",editor.offsetHeight+"px");
    }
    const resizeObserver=typeof ResizeObserver==="function"?new ResizeObserver(syncEditor):null;
    resizeObserver?.observe(root);resizeObserver?.observe(editor);
    function update(fromInput=false){
      const all=advance(s), reached=all.slice(0,s.unlocked),passed=reached.filter(r=>r.test).length;
      const broken=reached.map((r,i)=>!r.test&&i+1<s.unlocked?i+1:0).filter(Boolean);
      if(s.value.length||s.unlocked>1)s.started=true;
      if(input.value!==s.value)input.value=s.value;
      input.readOnly=s.done;
      if(fromInput&&document.activeElement===input)sizeInput();
      const stage=stageOf(s.unlocked);
      get("stage").textContent=stages[stage];
      get("level").textContent=s.done?"All levels complete":"Level "+s.unlocked+" of "+TOTAL;
      get("length").textContent=[...s.value].length;
      get("length").title=[...s.value].length+" characters";
      get("length").hidden=!s.started;
      get("total").textContent=passed+" passed";
      get("meta").hidden=!s.started;
      get("repair").hidden=!broken.length;
      get("repair").textContent="Fix "+broken.length+" earlier "+(broken.length===1?"rule":"rules");
      get("reset").hidden=!s.started;
      get("paint").hidden=s.unlocked<23;
      if(s.unlocked>=23){
        const cs=s.value+"|"+[...s.painted].join(",");
        if(colourSignature!==cs){
          colourSignature=cs;
          get("colors").innerHTML=[...s.value].map((c,i)=>/[A-Z]/.test(c)?'<button type="button" data-action="color-'+i+'" class="'+(s.painted.has(i)?"blue":"unpainted")+'" aria-label="'+(s.painted.has(i)?"Blue ":"Paint ")+escape(c)+'">'+escape(c)+'</button>':'<span>'+escape(c)+'</span>').join("");
        }
      }
      const ws=broken.join(",");
      if(warningSignature!==ws){warningSignature=ws;get("warning").innerHTML=broken.length?'<strong>'+icon("TriangleAlert",17)+' Earlier '+(broken.length===1?"rule":"rules")+' broken</strong><p>Fix '+broken.map(n=>"level "+n).join(", ")+' before continuing.</p>':"";}
      get("warning").hidden=!broken.length||!s.started;
      get("win").hidden=!s.done;
      const stack=get("rules");
      stack.hidden=!s.started;
      if(s.started){
        // Failed cards always come first, with earlier broken rules ahead of the newest.
        // Completed cards follow in reverse order. Keep the nodes rather than rebuilding the editor.
        const indexed=reached.map((r,i)=>({r,n:i+1}));
        const order=[...indexed.filter(({r})=>!r.test),...indexed.filter(({r})=>r.test).reverse()];
        for(let i=0;i<order.length;i++){
          const {r,n}=order[i],review=s.reviewed.has(n);
          let item=cards.get(n);
          if(!item){const element=document.createElement("article");element.tabIndex=-1;element.dataset.condition=n;item={element,signature:""};cards.set(n,item);}
          const el=item.element,active=!r.test&&i===0;
          el.className="forgeRule "+(r.test?"met":"pending")+(active?" forgeActive":"");
          el.dataset.met=String(r.test);
          const sig=[r.test,review,n<s.unlocked,r.extra,r.hint].join("|");
          if(item.signature!==sig){
            item.signature=sig;
            const wasFocused=el.contains(document.activeElement),focusAction=wasFocused?document.activeElement.dataset.action:null;
            const controlLabel=r.test?(review?"Hide details":"Review"):(review?"Hide clue":"Clue");
            const clue='<span class="forgeHintText">'+escape(r.hint)+'</span>';
            el.innerHTML='<div class="forgeRuleHead"><span class="forgeRuleIcon">'+icon(r.test?"CheckCircle2":"TriangleAlert",18)+'</span><strong>Level '+n+'</strong><span class="forgeRuleName">'+escape(r.name)+'</span><span class="forgeRuleState">'+(r.test?"Passed":n<s.unlocked?"Fix rule":"To do")+'</span></div><p class="forgeInstruction">'+escape(r.detail)+'</p>'+((!r.test||review)&&r.extra?'<div class="forgeRulePuzzle">'+r.extra+'</div>':"")+'<div class="forgeRuleActions">'+button("hint-"+n,controlLabel,"secondary")+'</div>'+(review?'<div class="forgeHint">'+clue+'</div>':"");
            if(focusAction){const next=[...el.querySelectorAll("[data-action]")].find(b=>b.dataset.action===focusAction);next?.focus({preventScroll:true});}
          }
          if(stack.children[i]!==el)stack.insertBefore(el,stack.children[i]||null);
        }
      }
      timerTick();
    }
    function timerTick(){
      if(s.deadline&&!s.verified&&!s.expired&&Date.now()>=s.deadline){s.expired=true;s.finalMessage="Time ran out. Retry when ready.";update();return;}
      const timer=get("timer");if(timer&&s.deadline&&!s.expired&&!s.verified){const secs=Math.max(0,Math.ceil((s.deadline-Date.now())/1000));timer.textContent=Math.floor(secs/60)+":"+String(secs%60).padStart(2,"0")+" remaining";}
    }
    function reset(){if(s.value&&!window.confirm("Restart this challenge and clear your invented password?"))return;liveStates.delete(s);s.value="";s=fresh();sessions.set(tab,s);liveStates.add(s);input.value="";cards.clear();get("rules").replaceChildren();warningSignature=colourSignature=null;update();sizeInput();input.focus();root.scrollTop=0;}
    input.value=s.value;sizeInput();
    input.oninput=()=>{setValue(s,input.value);update(true);};
    input.onkeydown=e=>{e.stopPropagation();if(e.key==="Enter"&&!e.isComposing)e.preventDefault();};
    for(const event of ["copy","cut","paste","contextmenu","dragstart","drop"]) input.addEventListener(event,e=>{e.preventDefault();e.stopPropagation();});
    root.addEventListener("input",e=>{if(e.target.matches("[data-hero]"))s.heroDraft=e.target.value;});
    root.addEventListener("keydown",e=>{if(e.target.matches("input,textarea,button"))e.stopPropagation();});
    get("reset").onclick=reset;
    root.addEventListener("click",e=>{
      const target=e.target.closest("[data-action]");if(!target||!root.contains(target))return;e.stopPropagation();
      const act=target.dataset.action;
      if(act==="repair"){const first=rules(s).slice(0,s.unlocked-1).findIndex(r=>!r.test);if(first>=0)focusRule(first+1);return;}
      if(act.startsWith("rule-")){focusRule(+act.slice(5));return;}
      if(act.startsWith("hint-")){const n=+act.slice(5);if(s.reviewed.has(n))s.reviewed.delete(n);else if(n>=1&&n<=s.unlocked)s.reviewed.add(n);update();return;}
      if(s.done)return;
      if(act==="hero"&&s.unlocked>=14){const name=s.heroDraft.trim();if(name.length>=2&&name.length<=30)s.hero=name;else {const field=root.querySelector("[data-hero]");field?.setCustomValidity("Enter a fictional name of at least two characters.");field?.reportValidity();setTimeout(()=>field?.setCustomValidity(""),1000);return;}}
      if(act.startsWith("rps-")&&s.unlocked>=20&&!s.rpsWon){const move=act.slice(4),opp=pick(["rock","paper","scissors"]);s.rpsWon=({rock:"scissors",paper:"rock",scissors:"paper"})[move]===opp;s.rpsMessage="Computer chose "+opp+". "+(opp===move?"Draw!":s.rpsWon?"You won!":"Try again!");}
      if(s.unlocked>=22&&(act==="found"||act.startsWith("object-"))){if(act==="found"||act==="object-duck")s.found=true;else s.objectMessage="Not quite. Look for the little yellow toy.";}
      if(s.unlocked>=23&&act==="paint")s.painted=new Set(caps(s));
      if(s.unlocked>=23&&act.startsWith("color-")){const i=+act.slice(6);if(caps(s).includes(i)){if(s.painted.has(i))s.painted.delete(i);else s.painted.add(i);}}
      if(act==="catch"&&s.unlocked>=25)s.caught=true;
      if(s.unlocked>=27&&act==="sound"){s.soundPlayed=playSound(s.sound);s.soundMessage=s.soundPlayed?"Listen, then pick the matching sound.":"Audio is unavailable. Use the visual clue.";}
      if(s.unlocked>=27&&act==="sound-clue"){s.soundPlayed=true;s.soundMessage=({doorbell:"Two distinct notes, high then low.",siren:"A warning tone repeatedly rises and falls.",whistle:"A high, airy rising note, followed by a falling note."})[s.sound];}
      if(s.unlocked>=27&&act.startsWith("guess-")){if(!s.soundPlayed)s.soundMessage="Play the sound or view the visual clue first.";else if(act.slice(6)===s.sound)s.soundSolved=true;else s.soundMessage="Not quite — listen again.";}
      if(s.unlocked===30&&act==="start"){s.deadline=Date.now()+60000;s.expired=false;s.finalMessage="";s.finalCode="finish"+rand(100,999);}
      if(s.unlocked===30&&act==="verify")verifyFinal(s);
      update();
    });
    interval=setInterval(()=>{if(!root.isConnected||!liveStates.has(s)){clearInterval(interval);resizeObserver?.disconnect();return;}timerTick();},250);
    update();
  }
  function forget(tab){const s=sessions.get(tab);if(s){s.value="";s.hero=s.heroDraft="";s.painted.clear();liveStates.delete(s);}sessions.delete(tab);}
  function clear(){for(const s of liveStates){s.value="";s.hero=s.heroDraft="";s.painted.clear();}liveStates.clear();sessions=new WeakMap();for(const input of document.querySelectorAll(".forgeInput"))input.value="";}
  window.addEventListener("pagehide",clear);
  window.addEventListener("pageshow",e=>{if(e.persisted&&lab&&pc)for(const id of ["browser","edgeOther"])if(web.model(id).tabs.length)web.render(id);});
  return {render,bind,forget,clear};
})();
