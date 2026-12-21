// The stage, thumbnails and slide show use the same drawing. No external
// pictures, font downloads or shared SVG element IDs are needed.
(() => {
  const themes = {
    ocean: { ink:"#102c47", paper:"#fbfaf5", accent:"#006b66", bright:"#65e7c2", pale:"#c8ede5", gold:"#ffca50", hot:"#fa714b", mid:"#347ba7", line:"#bacfd0" },
    plum: { ink:"#37204b", paper:"#fff9f6", accent:"#693d9c", bright:"#e2bdff", pale:"#ebdffb", gold:"#ffce5d", hot:"#ff7a79", mid:"#ac4080", line:"#d3c4d9" },
    // Practice theme. Learners need to change the low-contrast colours.
    mist: { ink:"#a4b5c4", paper:"#f2f7fb", accent:"#a0b5c5", bright:"#eaf0f6", pale:"#e5eff8", gold:"#f8e7bd", hot:"#ffccc7", mid:"#aac3d7", line:"#dce4eb" },
  };
  const safe = s => String(s ?? "").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,"")
    .replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&apos;");
  const clamp = (n,lo,hi,fallback=lo) => Number.isFinite(Number(n)) ? Math.min(hi,Math.max(lo,Number(n))) : fallback;
  const repeat = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join("");
  const rect = (x,y,w,h,fill,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}"/>`;
  const circle = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const line = (d,colour,w) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const path = (d,colour) => `<path d="${d}" fill="${colour}"/>`;
  const group = (transform,content) => `<g transform="${transform}">${content}</g>`;
  const star = (x,y,r,c) => group(`translate(${x} ${y}) scale(${r/50})`,path("M0 -50 Q4 -4 50 0 Q4 4 0 50 Q-4 4 -50 0 Q-4 -4 0 -50Z",c));
  const burst = (x,y,r,c,n=12) => {
    const p = Array.from({length:n*2},(_,i) => {
      const a = Math.PI*i/n, length = r*(i%2 ? .67 : 1);
      return [x + length*Math.cos(a), y + length*Math.sin(a)].map(v=>v.toFixed(1)).join(" ");
    });
    return path("M" + p.join("L") + "Z",c);
  };
  const svg = (w,h,label,content) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${safe(label)}" font-family="Arial, Liberation Sans, sans-serif"><title>${safe(label)}</title>${content}</svg>`;
  const type = (x,y,s,size,fill,bold=false,align="start") =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${bold ? 700 : 400}" fill="${fill}" text-anchor="${align}">${safe(s)}</text>`;

  // Conservative Arial character advances keep lines inside the slide even
  // when rendering a file offline without the browser's text measurement API.
  function width(s,size,bold=false) {
    let em=0;
    for (const c of s) {
      if (" ilj.,'!I:;|".includes(c)) em+=.29;
      else if ("ft()[]-/r".includes(c)) em+=.39;
      else if ("mwMW@%&".includes(c)) em+=.94;
      else if (/[A-Z]/.test(c)) em+=.73;
      else if (/[a-z0-9]/.test(c)) em+=bold ? .61 : .56;
      else em+=1;
    }
    return em*size;
  }
  function wrap(s,w,size,bold) {
    const out=[];
    for (const raw of s.split(/\r?\n/)) {
      let part="";
      for (const word of raw.trim().split(/\s+/)) {
        if (part && width(part+" "+word,size,bold)>w) {
          out.push(part);
          part="";
        }
        if (part) part+=" ";
        for (const c of word) {
          if (part && width(part+c,size,bold)>w) {
            out.push(part); part="";
          }
          part+=c;
        }
      }
      if (part) out.push(part);
    }
    return out;
  }
  function fit(s,w,h,start,bold=false) {
    const spacing=bold ? 1.08 : 1.29;
    const content=String(s || "");
    // Keep "recommendation" intact, even beside a large square image.
    // Very long unbroken strings can still flow onto the next line.
    const widest=content.split(/\s+/).reduce((n,word)=>Math.max(n,width(word,1,bold)),1);
    let rows, size=Math.min(start,Math.max(Math.ceil(start*.64),Math.floor(w/widest)));
    do {
      rows=wrap(content,w,size,bold);
      if (size*spacing*rows.length<=h) break;
      size--;
    } while (size>4);
    // Handle excessively many manual line breaks in a pasted text block.
    if (size===4) {
      const compact=content.replace(/\s+/g," ");
      if (content!==compact) return fit(compact,w,h,start,bold);
      rows=wrap(content,w,size,bold);
    }
    const step=size*spacing;
    return { height:rows.length*step, at:(x,y,c,align)=>rows.map((row,i)=>
      type(x,y+size*.85+i*step,row,size,c,bold,align)).join("") };
  }

  // Five miniature posters, designed around the centre so the subject
  // survives a square or wide crop without stretching the illustration.
  const navy="#102746", white="#fffaf0", yellow="#ffd159", mint="#60e1bd";
  function music() {
    const note = (x,y,k) => group(`translate(${x} ${y}) scale(${k})`,
      circle(0,24,10,navy)+circle(35,14,10,navy)+
      line("M8 23V-16L43 -26V13",navy,6)+path("M8 -16L43 -26V-13L8 -3Z",navy));
    const pegs = repeat(3,i => line(`M-16 ${-42+i*12}h32`,navy,3)
      +circle(-16,-42+i*12,4,navy)+circle(16,-42+i*12,4,navy));
    return rect(0,0,480,360,"#73e3c7")+circle(232,178,145,"#1b918d")+
      circle(232,178,122,"#16567b")+circle(232,178,110,navy)+circle(232,178,98,"#16567b")+
      group("translate(308 71) rotate(38)",
        path("M-8 174 Q-51 154 -58 119 Q-91 142 -62 189 Q-102 240 -43 277 Q24 309 67 265 Q98 232 62 194 Q48 183 64 146 Q30 144 21 174Z", "#fb684e")+
        path("M-2 178 Q-32 158 -48 143 Q-50 167 -36 184 Q-24 210 -48 221 Q-73 232 -46 252 Q-20 263 22 249 Q37 238 26 213 Q14 186 50 158 Q21 166 18 178Z",white)+
        rect(-12,-6,24,196,navy,2)+rect(-14,-49,28,51,yellow,8)+pegs+
        repeat(14,i=>line(`M-11 ${i*12+6}h22`,"#55a0aa",1.3))+
        rect(-21,190,42,12,navy,3)+rect(-21,216,42,13,navy,3)+
        repeat(4,i=>line(`M${-7+i*4.7} -9V230`,white,1.25))+
        circle(42,224,6,yellow)+circle(51,237,6,yellow)+circle(39,247,6,yellow))+
      note(73,106,1.3)+note(353,245,1.02)+star(347,127,24,yellow)+
      star(127,283,27,white)+star(405,149,12,white)+star(194,66,12,white);
  }
  function sport() {
    const net=repeat(6,i=>line(`M${264+i*28} 127l${16-i*6} 83M${264+i*28} 127l${32-i*12} 83`,white,3));
    return rect(0,0,480,360,"#57d4cf")+
      path("M0 301L300 0H480V360H0Z","#178d98")+
      path("M168 360L480 48V360Z","#146582")+
      rect(240,18,192,112,navy,13)+rect(248,26,176,96,white,8)+
      rect(284,58,103,72,"#fe7947",4)+rect(291,65,89,65,white)+
      net+line("M280 210H390M269 154H398M277 184H394",white,3)+
      rect(250,119,167,14,"#e94e34",7)+
      line("M25 240L133 132M76 289L194 171M98 324L175 247",yellow,8)+
      group("translate(194 202) rotate(-29)",
        circle(0,0,109,navy)+circle(0,0,102,"#ff793c")+
        path("M-100 18 Q-24 68 22 22 Q90 -23 70 -74 A102 102 0 0 1 -100 18","#ef522b")+
        line("M-102 0H102 M0 -102V102 M-65 -81C-22 -46 -22 46 -65 81 M65 -81C22 -46 22 46 65 81",navy,6)+
        line("M-76 -43Q-71 -54 -62 -62",yellow,6))+
      star(119,64,26,white)+star(355,273,31,yellow)+star(399,239,14,white);
  }
  function coding() {
    const codeLines=[[76,46],[50,57],[96,0],[40,45],[48,22]];
    return rect(0,0,480,360,yellow)+circle(238,187,157,"#fea53e")+
      path("M0 325L480 251V360H0Z","#f68155")+
      rect(87,64,307,213,navy,15)+
      rect(99,78,283,182,"#293661",4)+rect(99,78,283,28,"#485486",4)+
      circle(113,92,5,"#ff8c75")+circle(129,92,5,yellow)+circle(145,92,5,mint)+
      rect(179,88,126,8,"#a4b0da",4)+
      repeat(codeLines.length,i=>{
        const x=120+(i===1 || i===3 ? 12 : 0), y=129+i*22;
        return rect(x,y,codeLines[i][0],9,i%2 ? yellow : mint,4)+
          (codeLines[i][1] ? rect(x+codeLines[i][0]+9,y,codeLines[i][1],9,"#fa8ba3",4) : "");
      })+
      line("M281 136L263 154L281 172 M337 136L357 154L337 172 M317 130L300 178",white,7)+
      path("M51 266H429Q429 291 402 291H78Q51 291 51 266Z",white)+rect(194,266,91,10,"#9aa8c9",4)+
      group("translate(303 194) rotate(-16)",path("M0 0V99L24 76L40 113L65 102L48 66L83 65Z",navy)+
        path("M7 14V82L26 65L44 103L56 98L38 59L65 59Z",mint))+
      star(80,78,24,white)+star(393,81,20,"#fff4d1")+star(61,175,13,navy);
  }
  function drama() {
    const curtain=path("M0 0H184Q182 106 67 175Q123 258 103 360H0Z","#e8455d")+
      path("M30 0Q65 89 44 154Q127 60 103 0 M0 225Q46 202 48 360H0Z","#ad214c")+
      line("M8 172Q44 183 75 164",yellow,14);
    const mask=(x,y,angle,happy)=>group(`translate(${x} ${y}) rotate(${angle})`,
      path("M-85 -78Q0 -57 85 -78L79 10Q73 72 0 105Q-73 72 -79 10Z",happy?white:"#eca433")+
      path("M0 -67Q51 -68 85 -78L79 10Q73 72 0 105Z",happy?"#f2dfc4":yellow)+
      path(happy?"M-62 -18Q-31 -62 -13 -14Q-29 -24 -62 -18 M13 -14Q29 -61 62 -18Q29 -24 13 -14":"M-58 -25Q-30 -20 -16 -43Q-19 6 -58 -25 M58 -25Q30 -20 16 -43Q19 6 58 -25",navy)+
      path(happy ? "M-50 14Q0 42 50 14Q0 114 -50 14" : "M-44 62Q-6 -10 44 62Q0 36 -44 62",navy)+
      (happy ? "" : path("M-50 -14Q-70 12 -50 13Q-31 12 -50 -14","#3175c2")));
    return rect(0,0,480,360,"#352553")+circle(240,182,152,"#583a80")+
      curtain+group("translate(480 0) scale(-1 1)",curtain)+
      mask(310,164,18,false)+mask(177,201,-18,true)+
      star(202,67,22,yellow)+star(367,258,23,white)+star(315,307,11,yellow);
  }
  function lunch() {
    return rect(0,0,480,360,"#ffefd6")+
      repeat(7,i=>rect(i*76,0,38,360,"#ffb496"))+
      repeat(5,i=>`<g opacity=".56">${rect(0,i*76,480,38,"#ff805c")}</g>`)+
      `<ellipse cx="232" cy="196" rx="196" ry="137" fill="#246a74"/>
       <ellipse cx="232" cy="186" rx="196" ry="137" fill="${mint}"/>
       <ellipse cx="232" cy="186" rx="169" ry="114" fill="${white}"/>`+
      path("M293 123Q221 62 211 153Q203 204 248 228Q272 243 299 229Q353 246 376 173Q396 77 313 103Z","#be3543")+
      path("M300 120Q287 80 367 66Q362 113 300 120","#197553")+
      line("M300 122Q297 94 277 76","#533d32",8)+
      path("M295 129Q352 95 366 133Q390 197 324 218Q276 224 264 168Z","#fd5640")+
      line("M337 132Q350 132 353 148","#ffb289",10)+
      group("translate(85 115) rotate(-8 115 85)",
        path("M12 88L142 28L235 136L225 165L19 143Z","#d07a2a")+
        path("M15 83L135 14L234 129L223 145L17 128Z",yellow)+
        path("M2 87Q17 69 45 89Q70 80 108 108Q122 86 162 109Q186 106 212 124Q261 154 235 132Q200 146 165 123Q150 118 120 127Q86 152 59 111Q0 128 2 87Z","#238447")+
        path("M11 63L134 22L230 122L79 117Z","#f64d42")+
        path("M25 55L112 15L221 93L134 146Z","#ffbd24")+
        path("M3 66Q2 47 16 42L130 -4Q141 -9 150 4L226 89Q239 109 215 115L16 84Q3 80 3 66Z","#d48237")+
        path("M12 54Q12 46 26 43L133 1Q143 0 150 11L220 88Q223 97 214 98L24 68Q10 66 12 54Z","#ffe0a0")+
        line("M83 43l7 2 M135 28l-5 4 M143 64l11 -2 M109 58l3 4 M181 74l5 5","#cf8c4d",4));
  }
  const pictures={music,sport,coding,drama,lunch};
  function artwork(key) {
    return Object.hasOwn(pictures,key) ? pictures[key]() :
      rect(0,0,480,360,"#e9eff0")+line("M198 151h84v59h-84z M200 203l23-25 19 15 13-9 23 20","#68858b",5)+circle(258,168,7,"#68858b");
  }
  function picture(key) {
    return svg(480,360,key,artwork(key));
  }

  function masthead(t,cover) {
    const c=cover ? t.paper : t.ink;
    const mark = group("translate(65 48)",circle(0,0,15,t.hot)+circle(14,0,15,t.gold)+
      path("M7 -13A15 15 0 0 1 7 13A15 15 0 0 1 7 -13",t.ink));
    return mark + `<g letter-spacing="2">${type(106,54,t.brand || "LUNCHTIME CLUBS",16,c,true)}</g>`;
  }

  // A modular cover illustration built from arcs, vinyl grooves and pennants.
  function coverArt(t) {
    const {ink,bright,gold,hot,paper,mid}=t;
    const flower=group("translate(300 302)",repeat(10,i=>
      `<ellipse cx="0" cy="-51" rx="23" ry="42" fill="${hot}" transform="rotate(${i*36})"/>`)+
      circle(0,0,32,ink)+circle(0,0,14,gold));
    return group("translate(556 0)",
      rect(0,0,202,202,mid)+path("M0 202A202 202 0 0 1 202 0V202Z",bright)+
      path("M65 202A137 137 0 0 1 202 65V202Z",ink)+
      path("M130 202A72 72 0 0 1 202 130V202Z",hot)+star(36,36,20,paper)+
      rect(202,0,202,202,hot)+circle(303,101,92,gold)+
      repeat(5,i=>`<circle cx="303" cy="101" r="${84-i*13}" stroke="${ink}" stroke-width="3.3" fill="none"/>`)+
      circle(303,101,28,ink)+circle(303,101,9,bright)+
      rect(0,202,202,202,gold)+burst(101,303,92,ink,15)+star(101,303,55,paper)+
      rect(202,202,202,202,paper)+flower+
      rect(0,404,202,136,hot)+repeat(4,i=>path(`M0 ${404+i*34}h202l-101 34Z`,i%2 ? paper:ink))+
      rect(202,404,202,136,mid)+
      path("M202 540Q202 405 404 405V540Z",bright)+
      path("M276 540Q276 460 404 460V540Z",ink)+circle(355,507,17,gold));
  }

  function cover(slide,t,size) {
    const limit=slide.link ? 326 : 380;
    const heading=fit(slide.title || "Add a title",476,Math.min(limit-60,229),63,true);
    const body=fit(slide.text,468,limit-heading.height-20,size);
    const y=98+(limit-heading.height-20-body.height)/2;
    return rect(0,0,960,540,t.ink)+coverArt(t)+masthead(t,true)+
      heading.at(48,y,t.paper)+body.at(50,y+heading.height+20,t.bright);
  }

  function action(slide,t,size) {
    const image=slide.image;
    // The two-slide briefs need room to explain a change numerically.
    // Allow the conclusion to fill the slide until a picture is inserted.
    if(t.brand && !image) {
      const maxH=slide.link?318:380;
      const heading=fit(slide.title || "Add a title",856,120,52,true);
      const body=fit(slide.text,824,maxH-heading.height-40,size);
      const y=100+(maxH-heading.height-40-body.height)/2;
      return rect(0,0,960,540,t.paper)+masthead(t,false)+
        repeat(3,i=>path(`M${772+i*50} 27h52l-28 42h-52z`,[t.gold,t.hot,t.accent][i]))+
        heading.at(48,y,t.ink)+rect(50,y+heading.height+14,96,7,t.hot,3)+
        body.at(50,y+heading.height+40,t.accent);
    }
    const w=image? 9.6*clamp(image.size,20,50,38) : 342;
    const h=image?.crop==="square" ? w : image?.crop==="wide" ? w*9/16 : w*.75;
    const x=917-w,y=(540-h)/2;
    const maxH=slide.link?318:380;
    const heading=fit(slide.title || "Add a title",x-87,144,52,true);
    const body=fit(slide.text,x-92,maxH-heading.height-22,size);
    const top=100+(maxH-heading.height-22-body.height)/2;
    const box=image?.crop==="square" ? "60 0 360 360" : image?.crop==="wide" ? "0 45 480 270" : "0 0 480 360";
    const frame=rect(x+10,y+11,w,h,t.pale);
    const art=image ?
      `<svg x="${x}" y="${y}" width="${w}" height="${h}" style="width:${w}px;height:${h}px;overflow:hidden" viewBox="${box}" role="img" aria-label="${safe(image.alt)}">${artwork(image.key)}</svg>` :
      rect(x,y,w,h,t.pale)+
      group(`translate(${x+w/2} ${y+h/2-20})`,line("M-37 -27H37V27H-37Z M-36 21L-18 0L0 15L12 7L33 23",t.accent,4)+circle(14,-10,6,t.accent))+
      type(x+w/2,y+h/2+50,"Insert a picture",20,t.accent,true,"middle");
    return rect(0,0,960,540,t.paper)+masthead(t,false)+
      heading.at(48,top,t.ink)+body.at(50,top+heading.height+22,t.accent)+
      (image ? frame : "") + art;
  }

  // Show the whole scale from zero and the actual count at the end of
  // every bar. The imported workbook title may differ from the slide title.
  function chartArt(chart,t,top,bottom) {
    const labels=chart?.labels, values=chart?.values;
    const h=bottom-top;
    if (!Array.isArray(labels) || !Array.isArray(values) || !values.length ||
        labels.length!==values.length || !values.every(v=>Number.isFinite(v) && v>=0)) {
      return rect(50,top,860,h,t.pale,8)+
        group(`translate(480 ${top+h/2-26})`,rect(-40,-2,20,26,t.accent,2)+
          rect(-10,-34,20,58,t.accent,2)+rect(20,-18,20,42,t.accent,2))+
        type(480,top+h/2+54,"Insert a chart from Excel",23,t.accent,true,"middle");
    }
    const peak=Math.max(...values,1);
    const factor=10**Math.floor(Math.log10(peak/4));
    const tick=Math.max(1,Math.ceil(factor * [1,2,2.5,3,4,5,10].find(v=>v*factor>=peak/4)));
    const n=Math.ceil(peak/tick), max=n*tick;
    const ink=t.ink, bars=chart.type==="bar";
    const left=bars?217:104, right=bars?850:900;
    const y0=top+28, y1=bottom-(bars?28:44);
    const x=v=>left+v/max*(right-left);
    const y=v=>y1-v/max*(y1-y0);
    const ticks=repeat(n+1,i=>{
      const v=i*tick;
      return bars ? line(`M${x(v)} ${y0}V${y1}`,t.line,1.7)+type(x(v),y1+24,v,20,ink,false,"middle") :
        line(`M${left} ${y(v)}H${right}`,t.line,1.7)+type(left-16,y(v)+7,v,20,ink,false,"end");
    });
    const marks=values.map((v,i)=>{
      const step=(bars?y1-y0:right-left)/values.length, middle=step*(i+.5);
      const colour=v===peak?t.accent:t.mid;
      if (bars) {
        const cy=y0+middle, thickness=Math.min(step*.64,40);
        const name=fit(labels[i],152,step-1,23,true);
        return name.at(left-16,cy-name.height/2,ink,"end")+
          rect(left,cy-thickness/2,x(v)-left,thickness,colour,3)+
          type(x(v)+13,cy+8,v,25,ink,true);
      }
      const cx=left+middle, thickness=Math.min(step*.57,94);
      const name=fit(labels[i],step-12,49,23,true);
      return rect(cx-thickness/2,y(v),thickness,y1-y(v),colour,3)+
        type(cx,y(v)-9,v,25,ink,true,"middle")+name.at(cx,y1+10,ink,"middle");
    }).join("");
    return ticks+marks;
  }
  function evidence(slide,t,size) {
    const title=slide.title||"Add a title";
    const heading=fit(title,856,78,43,true);
    let top=95+heading.height;
    let elements=rect(0,0,960,540,t.paper)+masthead(t,false)+heading.at(48,80,t.ink);
    const source=slide.chart?.title;
    if (source && String(source).toLowerCase()!==String(title).toLowerCase()) {
      const sub=fit(source,858,50,24,true);
      elements+=sub.at(50,top-7,t.accent);
      top+=sub.height+4;
    }
    const body=fit(slide.text,852,74,size);
    const floor=slide.link?431:500;
    return elements+chartArt(slide.chart,t,top,floor-body.height)+body.at(52,floor-body.height+9,t.ink);
  }

  function diagram(slide,t) {
    const shapes=(Array.isArray(slide.shapes)?slide.shapes:[]).map(s=>{
      const w=clamp(s?.w,70,860,220), h=clamp(s?.h,44,308,110);
      return {x:clamp(s?.x,0,960-w), y:clamp(s?.y,0,540-h), w,h,text:s?.text};
    });
    const heading=fit(slide.title||"Add a title",856,67,42,true);
    let parts=rect(0,0,960,540,t.paper)+masthead(t,false)+heading.at(48,77,t.ink);
    if (!shapes.length) return parts+rect(52,182,856,180,t.pale,8)+
      type(480,281,"Insert shapes to show the steps",24,t.accent,true,"middle");
    for (let i=1;i<shapes.length;i++) {
      const a=shapes[i-1], b=shapes[i];
      const start=a.x+a.w+8, y=a.y+a.h/2, end=b.x-10, v=b.y+b.h/2;
      const m=(start+end)/2;
      parts+=line(`M${start} ${y}C${m} ${y} ${m} ${v} ${end} ${v}`,t.accent,4)+
        line(`M${end-10} ${v-7}L${end} ${v}L${end-10} ${v+7}`,t.accent,4);
    }
    return parts+shapes.map(({x,y,w,h,text},i)=>{
      const fill=[t.ink,t.accent,t.gold][i%3], c=i%3===2?t.ink:t.paper;
      const label=fit(text||"Add text",w-20,h-16,30,true);
      return rect(x,y,w,h,fill,12)+label.at(x+w/2,y+(h-label.height)/2,c,"middle");
    }).join("");
  }
  function linkArt(link,t,cover) {
    if (!link) return "";
    const label=link.label||"Go to slide", box=fit(label,382,45,22,true);
    const w=clamp(width(label,22,true)+98,174,468);
    const fg=cover?t.ink:t.paper, bg=cover?t.bright:t.accent;
    return rect(50,443,w,61,bg,9)+box.at(69,473-box.height/2,fg)+
      line(`M${w+1} 474h24m-10 -10l10 10 -10 10`,fg,3);
  }
  function render(slide,deck={}) {
    const theme=Object.hasOwn(themes,deck.theme)?themes[deck.theme]:themes.ocean;
    const t=deck.brand?{...theme,brand:deck.brand}:theme;
    const size=clamp(deck.size,14,32,28);
    const draw=slide.layout==="evidence"?evidence:slide.layout==="action"?action:
      slide.layout==="diagram"?diagram:cover;
    const chart=slide.chart;
    const counts=Array.isArray(chart?.labels) ? chart.labels.map((name,i)=>name+" "+chart.values?.[i]).join(", ") : "";
    const description=[slide.title,slide.text,chart?.title,counts,slide.image?.alt,
      ...(Array.isArray(slide.shapes)?slide.shapes.map(s=>s?.text):[]),slide.link?.label].filter(Boolean).join(". ");
    return svg(960,540,description||"New slide",draw(slide,t,size)+linkArt(slide.link,t,draw===cover));
  }
  const api={render,picture};
  if (typeof window!=="undefined") window.PptArt=api;
  if (typeof module!=="undefined" && module.exports) module.exports=api;
})();
