// A pitch grows across the nine core skills. A retry uses another class's
// workbook. The teacher preview can start at any checkpoint without a save.
window.PptTasks = (() => {
  const titles=[
    "Plan the pitch","Choose slide layouts","Put the story in order",
    "Write concise points","Design for readability","Add an accessible image",
    "Bring in the Excel chart","Explain the result","Present and save",
    "Write speaker notes","Check reading order","Align and distribute",
    "Crop a picture","Build a diagram","Link and test slides"
  ];
  const layoutNames={title:"Title",evidence:"Chart",action:"Text and picture",diagram:"Diagram"};
  const patterns={
    lunch:/sandwich|apple|picnic|lunchbox/i, sport:/basketball|hoop|court/i,
    music:/guitar|musical notes/i, coding:/laptop|computer|code|programming/i, drama:/masks?|curtains?|theatre/i
  };
  const words=text=>String(text||"").trim().split(/\s+/).filter(Boolean);
  const norm=text=>String(text||"").trim().toLowerCase().replace(/\s+/g," ");
  const match=(a,b)=>norm(a)===norm(b);
  function slide(layout,title="",text=""){
    return {layout,title,text,notes:"",order:["title","text","picture"],image:null,chart:null,shapes:[],link:null};
  }
  function box(index,text="",uneven=false) {
    return {text,x:uneven?[60,306,660][index]:70+300*index,
      y:uneven?[155,287,185][index]:205,w:220,h:110};
  }
  const picture=alt=>alt?
    {key:"sport",alt:"A basketball moving towards a hoop.",crop:"original",size:40}:
    {key:"lunch",alt:"Sandwich and apple on a picnic blanket.",crop:"original",size:36};
  const question=alt=>alt?"Which club would you join at lunch?":"Which lunchtime club should we run?";
  const subtitle=alt=>alt?"An invitation to Year 7 students":"A Year 7 proposal for school leaders";
  const finding=s=>"I recommend "+s.winner+" because it led with "+s.votes+" votes.";
  const labels=alt=>alt?["Ask","Vote","Launch"]:["Survey","Compare","Decide"];
  const short=alt=>"• "+(alt?"Try a club at lunch\n• Bring a friend":"Meet at lunch\n• Invite Year 7 students");
  const issueTitle=alt=>alt?"Student choice":"Club votes";
  const typo=alt=>alt?"Student choiec":"Club votse";
  function start(n,alt,source,prior=null) {
    const q=slide("title",question(alt),subtitle(alt));
    const evidence=slide("evidence",issueTitle(alt));
    const action=slide("action",alt?"Join a club":"Our recommendation",short(alt));
    const deck={audience:alt?"students":"school", purpose:alt?"invite":"propose",
      theme:"ocean",size:28,slides:[q,evidence,action]};
    if(n>=6) action.image=picture(alt);
    if(n>=7) evidence.chart=structuredClone(source);
    if(n>=8) action.text=finding(source);
    // Only carry the main example forward. Independent checks and extensions
    // never overwrite the student's working deck.
    const d=prior && !alt && n>0 && n<9 ? structuredClone(prior):deck;
    const slides=d.slides;
    switch(n) {
      case 0:
        d.audience=d.purpose="";
        d.slides=[slide("title","Lunchtime clubs","A proposal from Year 7")];
        break;
      case 1: d.slides=slides.slice(0,1);break;
      case 2:
        d.slides=(alt?["evidence","title","action"]:["title","action","evidence"])
          .map(layout=>slides.find(s=>s.layout===layout));
        break;
      case 3:
        slides[2].text=alt?"We would really like students to try a new club at lunchtime and if they are a little unsure they could always bring a friend along with them.":
          "We are suggesting that we should meet at lunchtime during the school week and that we extend an invitation to students who are currently in Year 7.";
        break;
      case 4:d.theme="mist";d.size=14;break;
      case 5:slides[2].image=null;break;
      case 6:slides[1].chart=null;break;
      case 7:break;
      case 8:slides[1].title=typo(alt);break;
      case 10:action.order=alt?["picture","text","title"]:["text","picture","title"];break;
      case 11:case 13:
        slides[2]=slide("diagram",alt?"Start a club":"From votes to a decision");
        if(n===11) slides[2].shapes=labels(alt).map((t,i)=>box(i,t,true));
        break;
      case 12:action.image.crop="original";break;
    }
    return d;
  }
  function task(n,alt,s) {
    const make=(goal,hint,steps)=>({goal,hint,steps});
    const theme=alt?"Plum":"Ocean", size=alt?32:28, pic=picture(alt);
    switch(n) {
      case 0:return make(
        (alt?"Invite Year 7 students to join a lunchtime club.":"Propose a lunchtime club to school leaders.")+" Choose the audience and purpose. Turn the title into a question.",
        "Who will listen? What do you want them to do? Ask a question about the club.",
        "On Home choose "+(alt?"Students and Invite":"School leaders and Propose")+". In Title, type “"+question(alt)+"”");
      case 1:return make(
        "Add two slides. Give the survey results a Chart layout and the "+(alt?"invitation":"recommendation")+" a Text and picture layout. Give each a clear title.",
        "Each layout reserves space for a different kind of evidence.",
        "On Home choose New slide, Chart and the title “"+issueTitle(alt)+"”. Add another slide, choose Text and picture and title it “"+(alt?"Join a club":"Our recommendation")+"”.");
      case 2:return make(
        "A teammate moved a slide. Reorder the three slides so the question comes first, the evidence next and the "+(alt?"invitation":"recommendation")+" last.",
        "Select a thumbnail and use the move arrows. Remove any unwanted duplicates.",
        "Select slide "+(alt?"2, the question":"3, the chart")+". Choose Move up once.");
      case 3:return make(
        "On slide 3, turn the paragraph into two short points. Keep the time and "+(alt?"the suggestion about a friend.":"the audience.")+" Use one line for each idea.",
        "Use key words and leave the full explanation for the speaker. Aim for eight words or fewer per line.",
        "In Slide text, replace the paragraph with “"+(alt?"Try a club at lunch":"Meet at lunch")+"”. Press Enter, then type “"+(alt?"Bring a friend":"Invite Year 7 students")+"”.");
      case 4:return make(
        "A theme change made the slides hard to read. Apply "+theme+" to the whole deck and set the body text to "+size+" pt.",
        "Check how dark the words are against the background and how they look from the back of the room.",
        "On Design choose "+theme+" and "+size+" pt. These settings apply to all slides.");
      case 5:return make(
        "On slide 3, insert the "+(alt?"basketball":"lunch")+" illustration. Resize it to "+pic.size+"% of the slide width. Add alt text describing what you see.",
        "Alt text should tell a listener what matters in the picture. Keep the picture in proportion.",
        "Choose Insert → Pictures, then "+(alt?"Basketball":"Lunch")+". Set Width to "+pic.size+". For Alt text try “"+pic.alt+"”");
      case 6:return make(
        "Insert the current Excel chart on slide 2. Compare the workbook versions and check all five club names and counts against the chart.",
        "An older copy can show a different winner. Look for the current version and check the data preview.",
        "On slide 2 choose Insert → Excel chart. Select the current workbook, compare the five counts, then choose Insert chart. If a chart is out of date, use Refresh.");
      case 7:return make(
        "Read slide 2. On slide 3 recommend the leading club. Support your choice with the number of votes it received.",
        "Check the tallest or longest bar and use its label and count in the same sentence. If Excel changed, refresh the chart.",
        "On slide 3, write a sentence in Slide text. For this workbook try “"+finding(s)+"”");
      case 8:return make(
        "Play from the beginning and review all three slides. End the show, correct the spelling in the chart slide title to “"+issueTitle(alt)+"”, then save.",
        "Use the arrow keys to present and Escape to return. Check the chart and the final recommendation still agree.",
        "Choose Slide Show → From beginning. Advance twice and press Escape. Select slide 2 and set Title to “"+issueTitle(alt)+"”. Choose Save, then check your work.");
      case 9:return make(
        "Add speaker notes to slide 2. In your own words, explain the leading club’s result and vote count to "+(alt?"students.":"school leaders."),
        "Notes support the presenter. Include something useful to say aloud about the data.",
        "Under slide 2 type in Speaker notes. Try “Explain how "+s.winner+" received "+s.votes+" votes in our two classes.”");
      case 10:return make(
        "On slide 3 use Review to set a screen reader’s order to Title, "+(alt?"Picture, Text.":"Text, Picture."),
        "Reading order is independent of where an object sits on screen.",
        "Choose Review. Select Title and move it earlier until it is first. Arrange the other items in the requested order.");
      case 11:return make(
        "On slide 3 align the three steps through their middles and distribute them evenly across the slide.",
        "Alignment matches their vertical centres. Distribution makes the gaps equal.",
        "Select slide 3. On Arrange choose Align middle, then Distribute horizontally.");
      case 12:return make(
        "On slide 3 crop the image to a "+(alt?"wide frame.":"square.")+" Keep its width and proportions.",
        "Cropping trims edges. Stretching changes the shape of the subject.",
        "Select slide 3, open Insert and choose "+(alt?"Wide":"Square")+" under Crop. Leave Width unchanged.");
      case 13:return make(
        "On slide 3 build a diagram with three labelled shapes in order. Use "+labels(alt).join(", ")+".",
        "Each box represents one step. Arrows should lead the reader from left to right.",
        "Choose Insert → Shape. Type "+labels(alt)[0]+". Add two more shapes, labelling them "+labels(alt).slice(1).join(" and ")+".");
      case 14:return make(
        "On slide 1 add a labelled link to slide "+(alt?3:2)+". Run the show and follow the link to check its destination.",
        "A useful label describes what the audience will see. Test the link in presentation mode.",
        "On slide 1 choose Insert. Set Link to slide "+(alt?3:2)+", label it “"+(alt?"Read the recommendation":"See the votes")+"” and choose Add link. Play from the beginning, follow the link and end the show.");
    }
  }

  function plan(d,alt) {
    if(d.audience!==(alt?"students":"school") || d.purpose!==(alt?"invite":"propose"))
      return "Check who will hear your pitch and what you want them to do.";
    const first=d.slides.find(s=>s.layout==="title");
    if(!first || !/\?$/.test(first.title.trim()) || !/club|lunch|activit/i.test(first.title) || words(first.title).length<3)
      return "Give your title slide a question about lunchtime clubs. End it with a question mark.";
  }
  function layouts(d,ordered=true) {
    const types=["title","evidence","action"], slides=d.slides;
    if(slides.length!==3 || !types.every(l=>slides.some(s=>s.layout===l)))
      return "Use exactly three slides. Include Title, Chart and Text and picture layouts.";
    if(ordered && !slides.every((s,i)=>s.layout===types[i]))
      return "Arrange the question first, the chart second and your proposal last.";
    const chart=slides.find(s=>s.layout==="evidence"), action=slides.find(s=>s.layout==="action");
    if(!/votes?|poll|survey|result|evidence|choi|club|prefer|data|popular/i.test(chart.title))
      return "Write a heading that explains the survey results on the chart slide.";
    if(!/recommend|propos|club|choi|next|join|plan|suggest|decis|invitat|sign up|try|should|pick/i.test(action.title)
      || match(chart.title,action.title)) return "Give the final slide its own title about your recommendation or invitation.";
  }
  function imageOK(img) {
    return !!img && Object.hasOwn(patterns,img.key) && img.size>=20 && img.size<=50 &&
      words(img.alt).length>=3 && patterns[img.key].test(img.alt);
  }
  function claim(text,s) {
    // Link the proposed club and the vote count separately. Finding the
    // winner anywhere in a sentence also matched "Choose Sport because
    // Music got 12 votes". The teacher still judges the argument itself.
    const clean=v=>norm(v).normalize("NFC");
    const winner=clean(s.winner);
    if(!winner || !s.labels?.length) return false;
    const labels=s.labels.map(clean).filter(Boolean).sort((a,b)=>b.length-a.length);
    const escaped=labels.map(l=>l.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
    const club=new RegExp("(?<![\\p{L}\\p{N}])(?:"+escaped.join("|")+")(?![\\p{L}\\p{N}])","gu");
    const recommend=/\b(recommend|suggest|propose|choose|pick|start|launch|offer|support|back|join|run|open|should|try|vote for|go with)\b/i;
    const negative=/\b(not|never|avoid|against|don.t|wouldn.t|shouldn.t|reject)\b/i;
    const count=/(?<![\p{L}\p{N}.,/+\-−])(\d+)\s+(?:student )?votes?\b/gu;
    let proposed=false, supported=false, previous="";
    // Keep decimal points inside numbers so a fraction cannot pass as votes.
    for(const part of clean(text).split(/[!?]|\.(?!\d)|(?<!\d)\./)) {
      const line=part.trim();
      if(!line || negative.test(line)) continue;
      const names=[...line.matchAll(club)];
      const before=pos=>names.filter(m=>m.index<pos).at(-1);
      const after=pos=>names.find(m=>m.index>pos);
      const verb=line.match(recommend);
      let choice="";
      if(verb) {
        const next=after(verb.index);
        const gap=line.slice(verb.index+verb[0].length,next?.index);
        const directlyNamed=next && !/\b(because|although|despite|instead of|over|ahead of|rather than)\b/.test(gap);
        choice=directlyNamed ? next[0] : before(verb.index)?.[0];
        if(!choice && /\b(it|this|the club)\b/.test(line)) choice=previous;
        if(choice && choice!==winner) return false;
        if(choice===winner) proposed=true;
      }
      for(const number of line.matchAll(count)) {
        // "Music got 12 votes", "With 12 votes, Music ..." or a second
        // sentence beginning "It got 12 votes" all identify the same club.
        const subject=before(number.index), next=after(number.index);
        const suffix=line.slice(number.index+number[0].length,next?.index).trim();
        let owner=subject?.[0] || next?.[0];
        if(next && /^(for|went to|go to|to)$/.test(suffix)) owner=next[0];
        else if(!subject && /^(it|this|the club|with)\b/.test(line) && previous) owner=previous;
        else if(choice && subject && /\b(over|ahead of|instead of|rather than)\s+$/.test(line.slice(0,subject.index))
          && /\bit\b/.test(line.slice(subject.index,number.index))) owner=choice;
        if(owner===winner) {
          if(Number(number[1])!==s.votes) return false;
          supported=true;
        }
      }
      previous=choice || names.at(-1)?.[0] || "";
    }
    return proposed && supported;
  }
  function verify(d,s,needClaim=true) {
    if(s.error) return s.error;
    const chart=d.slides[1]?.chart;
    if(!chart) return "Select the chart slide and insert a chart from the Excel workbook.";
    if(!PptSource.same(chart,s)) return "The chart is out of date. Insert the current workbook or use Refresh on slide 2.";
    if(needClaim && !claim(d.slides[2].text,s))
      return "Check your recommendation. Name the leading club and include its exact count followed by “votes”.";
  }
  function validate(d,s) {
    const alt=d.audience==="students";
    const structure=plan(d,alt) || layouts(d);
    if(structure) return structure;
    if(!["ocean","plum"].includes(d.theme) || d.size<28) return "Choose a readable theme and text of at least 28 pt.";
    if(!imageOK(d.slides[2].image)) return "Check the image and add useful alt text describing the subject.";
    if(d.slides[1].title===typo(alt)) return "Check the spelling of the chart slide title.";
    return verify(d,s);
  }
  function issue(n,alt,s,w) {
    const d=w.deck, a=d.slides[2], evidence=d.slides[1], first=d.slides[0];
    if(n<9){
      const structure=plan(d,alt) || (n>0 && layouts(d,n>=2));
      if(structure) return structure;
      if(n===0 && d.slides.length!==1) return "Keep just one opening slide for now. You’ll add the rest next.";
    }
    switch(n) {
      case 3: {
        const points=a.text.split(/\n/).map(x=>x.replace(/^[•*–-]\s*/,"").trim()).filter(Boolean);
        if(points.length!==2 || !points.every(p=>words(p).length>=2 && words(p).length<=8) ||
          !/lunch/i.test(a.text) || !(alt?/friend|mate/i:/year\s*(7|seven)|yr\s*7/i).test(a.text))
          return "Use two lines of two to eight words each. Mention lunch and "+(alt?"a friend.":"Year 7.");
        break;
      }
      case 4:
        if(d.size!==(alt?32:28) || d.theme!==(alt?"plum":"ocean")) return "Check the theme and text size in Design.";
        break;
      case 5:
        if(a.image?.key!==picture(alt).key || a.image.size!==picture(alt).size)
          return "Check your picture choice and the width on slide 3.";
        if(!imageOK(a.image)) return "Use at least three words. Describe the subject, such as "+(alt?"the basketball and hoop.":"the sandwich and apple.");
        break;
      case 6:case 7:return verify(d,s,n===7);
      case 8: {
        if(![0,1,2].every(i=>w.seen.includes(i))) return "Start the show from the beginning and visit all three slides.";
        if(!match(evidence.title,issueTitle(alt))) return "Check the spelling in the chart title. Use “"+issueTitle(alt)+"”.";
        const problem=validate(d,s);
        if(problem) return problem;
        if(!w.saved || JSON.stringify(w.saved)!==JSON.stringify(d)) return "Save your corrected presentation before finishing.";
        break;
      }
      case 9:
        if(!evidence || evidence.layout!=="evidence" || words(evidence.notes).length<7 ||
            !norm(evidence.notes).includes(norm(s.winner)) || !words(evidence.notes.replace(/[,.;:!?]/g," ")).includes(String(s.votes)))
          return "Write at least seven words in the notes below slide 2. Mention the leading club and its vote count.";
        break;
      case 10:
        if(!a || a.order.join()!==(alt?"title,picture,text":"title,text,picture")) return "Use Review on slide 3. Move each element into the requested order.";
        break;
      case 11: {
        const boxes=a?.shapes;
        if(!boxes || boxes.length!==3 || boxes.some((b,i)=>b.y!==boxes[0].y || b.text!==labels(alt)[i] ||
          i>0 && b.x<boxes[i-1].x+boxes[i-1].w)
          || boxes[1].x-boxes[0].x!==boxes[2].x-boxes[1].x)
          return "Keep all three steps, align their centres and make the gaps equal.";
        break;
      }
      case 12:
        if(!a?.image || a.image.key!==picture(alt).key || a.image.crop!==(alt?"wide":"square") || a.image.size!==picture(alt).size)
          return "Crop the original picture to the requested frame without changing its width.";
        break;
      case 13:
        if(a?.layout!=="diagram" || a.shapes.length!==3 || !a.shapes.every((b,i)=>match(b.text,labels(alt)[i]) &&
           (i===0 || b.x>=a.shapes[i-1].x+a.shapes[i-1].w)))
          return "Place three shapes on the diagram and label each step in order.";
        break;
      case 14:
        if(first?.link?.target!==(alt?2:1) || !(alt?/recommend|join|choice|plan|conclusion|proposal/i:/chart|vot|results?|survey|data|evidence/i).test(first.link?.label))
          return "On the first slide add a link to the correct slide and label what people will see.";
        if(!w.followed) return "Present from slide 1 and use your link to visit its destination.";
        break;
    }
  }
  return {titles,layoutNames,slide,box,subtitle,start,task,issue,validate,verify,claim};
})();
