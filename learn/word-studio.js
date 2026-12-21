(() => {
  // Only completions and new-example flags are saved. Document text stays here.
  let dialog, book, index, alt, m, tab, panel, ready, retry, history;
  const get = id => dialog.querySelector("#wq-" + id);
  const lines = ["title", "date", "deadline", "section", "items", "plan"];
  const labels = ["Title", "Date", "Deadline", "Subheading", "Equipment", "Itinerary"];
  const palette = { Black: "#172033", Blue: "#194b94", Green: "#0d655a", Red: "#b32733" };
  const names = [
    "Edit the notice", "Font, size and colour", "Emphasise key details",
    "Align text", "Use heading styles", "Format two lists",
    "Insert and resize a picture", "Check spelling and grammar", "Save and export",
    "Adjust paragraph spacing", "Build a table", "Header, footer and numbering",
    "Margins and page breaks", "Automatic contents", "Comments and Track Changes",
  ];
  const tabs = ["File","Home","Insert","Layout","References","Review"];
  const examples = [
    {
      title: "Coastal excursion", date: "Thursday 14 May", deadline: "Return slips by Tuesday.",
      section: "What to bring", font: "Georgia", size: "20", colour: "Blue", day: "Friday",
      items: ["Sun hat", "Water bottle", "Sunscreen"], plan: ["Meet at school", "Survey rock pools", "Return to school"],
      pic: "coast", width: 8, word: "permission", typo: "permision", verb: "are", wrongVerb: "is",
      line: "1.5", after: "8", rows: "3", cols: "2", item: "Bus", price: "12", year: "Year 7", margins: "Narrow",
    },
    {
      title: "Forest excursion", date: "Monday 8 June", deadline: "Return slips by Wednesday.",
      section: "Equipment list", font: "Arial", size: "18", colour: "Green", day: "Monday",
      items: ["Raincoat", "Hiking shoes", "Lunch"], plan: ["Meet at the hall", "Visit the forest", "Record bird calls"],
      pic: "forest", width: 6, word: "equipment", typo: "equipmant", verb: "is", wrongVerb: "are",
      line: "2", after: "12", rows: "4", cols: "2", item: "Train", price: "15", year: "Year 8", margins: "Wide",
    },
  ];
  const ex = () => examples[Number(alt)];
  const align = () => alt ? "right" : "centre";
  const newDeadline = () => "Return slips by " + ex().day + ".";
  function task() {
    const d = ex();
    return [
      [`Replace “Class notice” with “${d.title}”. Keep every other line unchanged.`,
       "Select only the first line of the notice.",
       `Click Class notice. Press Home, then Shift + End. Type ${d.title} exactly.`],
      [`Format the title in ${d.font}, ${d.size} pt and ${d.colour.toLowerCase()}.`,
       "Click any line to select it for formatting.",
       `Click ${d.title}. On Home, choose ${d.font}, ${d.size} and ${d.colour}.`],
      ["Make the title bold, the date italic and the return deadline underlined. Use just one effect per line.",
       "B, I and U toggle formatting on the selected line.",
       "Click the title and choose Bold. Click the date and choose Italic. Click the deadline and choose Underline."],
      [`${alt ? "Right-align" : "Centre"} the title. Leave the rest left-aligned.`,
       "Alignment positions text between the margins.",
       `Click the title. On Home choose ${alt ? "Align right" : "Centre"}.`],
      [`Apply Heading 1 to “${d.title}” and Heading 2 to “${d.section}”.`,
       "Heading styles give your document structure.",
       "Click the title and choose Heading 1 from Styles. Click the equipment heading and choose Heading 2."],
      [`Use ${alt ? "numbers" : "bullets"} for the equipment and ${alt ? "bullets" : "numbers"} for the itinerary.`,
       "Each block of three lines acts as one selection.",
       `Click the equipment items. Choose ${alt ? "Numbering" : "Bullets"} on Home. Click the itinerary and choose ${alt ? "Bullets" : "Numbering"}.`],
      [`Insert the ${d.pic} picture. Resize it to ${d.width} cm wide, keeping its proportions.`,
       "Changing the width also adjusts the height.",
       `Choose Insert, then Pictures. Select the ${d.pic} picture and change Width to ${d.width}.`],
      ["Use Editor to fix one spelling error and one grammar error in the note.",
       "Use “are” for several forms and “is” for a single kit.",
       `Open Review, then Editor. Choose ${d.word} and ${d.verb}. Choose Apply fixes.`],
      [`Save the document in OneDrive as “${d.title}.docx”. Export a matching PDF for families.`,
       "A Word file stays editable. A PDF keeps the layout.",
       `Choose File. Enter ${d.title} and choose Save As. Then choose Export PDF. Both copies stay in the simulation.`],
      [`Set the deadline paragraph to ${d.line} line spacing with ${d.after} pt of space after it.`,
       "Space after separates this paragraph from the next.",
       `Click the deadline. On Layout, set Line spacing to ${d.line} and After to ${d.after}.`],
      [`Insert a cost table with ${d.cols} columns and ${d.rows} rows including headings. In the first empty row enter ${d.item} and ${d.price} dollars as a number.`,
       "Columns run down. Rows run across.",
       `Choose Insert, Table, ${d.rows} rows and ${d.cols} columns. Choose Create. Enter ${d.item} then ${d.price} in row two.`],
      [`Add “${d.year}” in the header, “${d.title}” in the footer and automatic page numbers.`,
       "Headers and footers repeat on each page.",
       `On Insert, type ${d.year} under Header and ${d.title} under Footer. Choose Page number.`],
      [`Use ${d.margins.toLowerCase()} margins. Start “${d.section}” on page 2 with a page break.`,
       "A page break moves the selected paragraph and everything after it.",
       `On Layout choose ${d.margins} for Margins. Click ${d.section}, then Page break.`],
      ["Insert an automatic table of contents listing both headings with correct page numbers.",
       "Word uses heading styles to create the contents.",
       "Choose References and then Automatic table of contents. Check the two headings appear with pages 1 and 2."],
      [`Track a change to the deadline. Replace it with “${newDeadline()}” and post a question about the deadline.`,
       "Switch on tracking before editing. Tell the author what to check.",
       `On Review, turn on Track Changes. Replace the deadline with ${newDeadline()} Type “Can we confirm the date?” in Comment, then choose Post.`],
    ][index];
  }
  function setup() {
    const d = ex();
    const fmt = Object.fromEntries(lines.map(k => [k, {
      font: "Arial", size: "12", colour: "Black", style: "Normal", align: "left",
      line: "1", after: "0", list: "", bold: false, italic: false, underline: false,
    }]));
    if (index === 1 && alt) fmt.title.font = "Verdana";
    if (index > 1) Object.assign(fmt.title, {font: d.font, size: d.size, colour: d.colour});
    if (index > 2) fmt.title.bold = fmt.date.italic = fmt.deadline.underline = true;
    if (index > 3) fmt.title.align = align();
    if (index > 4) {
      fmt.title.style = "Heading 1";
      fmt.section.style = "Heading 2";
    }
    if (index > 5) {
      fmt.items.list = alt ? "numbers" : "bullets";
      fmt.plan.list = alt ? "bullets" : "numbers";
    }
    return {
      title: index ? d.title : "Class notice", date: d.date, deadline: d.deadline, section: d.section,
      fmt, selected: "title", picture: index > 6 && index < 9 ? d.pic : "", width: index === 6 ? 10 : d.width,
      correction: index === 7 ? [d.typo, d.wrongVerb] : [d.word, d.verb],
      spelling: "", grammar: "", name: "Notice", saved: "", exported: "", header: "", footer: "",
      numbered: false, margins: "Normal", breakAt: index === 13 ? "section" : "",
      toc: false, rows: "2", cols: "2", table: null, tracking: false, change: "", comment: "", posted: "",
    };
  }

  function problem() {
    const d = ex(), f = m.fmt, t = f.title;
    if (m.title !== d.title) return `Check the title. It should say “${d.title}”.`;
    if (m.section !== d.section || m.date !== d.date || (index !== 14 && m.deadline !== d.deadline))
      return "Keep the rest of the notice unchanged. Undo the extra edits or reset this task.";
    switch (index) {
      case 0: return "";
      case 1:
        return t.font !== d.font ? "Check the font on the title." : t.size !== d.size ?
          "Check the point size on the title." : t.colour !== d.colour ? "Check the title colour." : "";
      case 2:
        for (const key of ["title","date","deadline"]) {
          const effect = {title:"bold",date:"italic",deadline:"underline"}[key];
          if (!f[key][effect] || ["bold","italic","underline"].some(k => k !== effect && f[key][k]))
            return `Check the ${key}. Use only the ${effect} effect on that line.`;
        }
        return "";
      case 3: return t.align !== align() || lines.slice(1).some(k => f[k].align !== "left")
        ? "Check the title alignment and leave every other line aligned left." : "";
      case 4: return t.style !== "Heading 1" || f.section.style !== "Heading 2" ||
        lines.some(k => k !== "title" && k !== "section" && f[k].style !== "Normal")
        ? "Use the two different heading styles on just the title and subheading." : "";
      case 5: return f.items.list !== (alt ? "numbers" : "bullets") ? "Check the format of the equipment list." :
        f.plan.list !== (alt ? "bullets" : "numbers") ? "Check the format of the itinerary." : "";
      case 6: return m.picture !== d.pic ? "Match the picture to the excursion." :
        m.width !== d.width ? `Check the picture width. The target is ${d.width} cm.` : "";
      case 7: return m.correction[0] !== d.word ? "Check the spelling in the note, then apply your changes." :
        m.correction[1] !== d.verb ? "Check the verb against the subject, then apply your changes." : "";
      case 8:
        return m.saved !== d.title ? "Check your filename and save a Word copy first." :
          m.exported !== d.title ? "Export a PDF after saving your Word copy." : "";
      case 9: return f.deadline.line !== d.line || f.deadline.after !== d.after ?
        "Check both spacing settings with the deadline selected." : "";
      case 10: return m.table?.length !== +d.rows || m.table[0].length !== +d.cols ?
        "Check the table size. Count the heading row too." :
        m.table[1][0].trim() !== d.item || Number(m.table[1][1]) !== +d.price ?
          "Check the first row under the headings. Enter the transport and cost in separate cells." : "";
      case 11: return m.header.trim() !== d.year || m.footer.trim() !== d.title ?
        "Check the header and footer against the brief." : m.numbered ? "" : "Add an automatic page number.";
      case 12: return m.margins !== d.margins ? "Check the margin preset." :
        m.breakAt !== "section" ? "Start page 2 at the equipment heading. Click a misplaced break again to clear it." : "";
      case 13: return m.toc && m.breakAt === "section" && contents().length === 2 &&
        contents()[0][0] === d.title && contents()[1][0] === d.section ? "" :
        "Use automatic contents with the original two heading styles and page break.";
      case 14:
        if (!m.change || m.change !== d.deadline || m.deadline !== newDeadline())
          return m.change ? "Check the new deadline against the exact wording." :
            "Turn on Track Changes before replacing the original deadline. Reset this task to try again.";
        return /(?:date|day|return|slip|when|time|deadline|due|extension|before|after|week)/i.test(m.posted) && /\?$/.test(m.posted) &&
          m.posted.split(/\s+/).length >= 3 ? "" : "Post a short question about the deadline. Include a question mark.";
    }
  }
  function art(type) {
    return `<svg viewBox="0 0 240 90" aria-hidden="true"><rect width="240" height="90" fill="#a2ddf9"/>
      <circle cx="174" cy="26" r="17" fill="#fff1a4"/>
      ${type === "coast" ?
        `<path fill="#b7bf86" d="M0 29 Q43 9 83 43 L121 59H0Z"/><path fill="#1c94b0" d="M0 50H240V90H0Z"/>
         <path fill="#f8d89d" d="M0 55 Q27 52 65 68T240 84V90H0Z"/><path fill="white" d="M138 25V49H118Z M140 35V49H154Z M116 51H156L147 57H125Z"/>
         <path d="M82 57h22m76 16h24m-132-9h47m83-6h25" stroke="#c2efff" stroke-width="2"/>` :
        `<path fill="#457a83" d="M0 54L70 10L100 44L131 26L240 67V90H0Z"/><path fill="#77aa58" d="M0 56Q140 72 240 47V90H0Z"/>
          ${[20,53,120,150,212].map((x,i)=>`<path fill="${i%2?"#104e48":"#1f6860"}" d="M${x} ${12+i*3}l-20 51h40Z"/>`).join("")}
          <path d="M90 59Q130 68 83 90H45Q115 68 90 59" fill="#f2d298"/>`}</svg>`;
  }
  function contents() {
    return lines.filter(k => m.fmt[k].style !== "Normal").map(k => [
      m[k] || labels[lines.indexOf(k)],
      m.breakAt && lines.indexOf(k) >= lines.indexOf(m.breakAt) ? 2 : 1,
    ]);
  }
  const pressed = on => on ? ' aria-pressed="true"' : ' aria-pressed="false"';
  const btn = (id,label,ico="",on=null) =>
    `<button type="button" id="wq-${id}" title="${label}" aria-label="${label}"${on === null ? "" : pressed(on)}>
       ${ico ? icon(ico,16) : ""}${ico && ["bold","italic","underline","left","centre","right","bullets","numbers","undo"].includes(id) ? "" : label}</button>`;
  function select(id,label,items,val) {
    return `<label>${label}<select id="wq-${id}">${items.map(item =>
      `<option value="${item}" ${item === val ? "selected":""}>${item || "Choose…"}</option>`).join("")}</select></label>`;
  }
  const field = (key,label,n=42) =>
    `<label>${label}<input id="wq-${key}" value="${esc(m[key])}" maxlength="${n}" autocomplete="off"></label>`;
  function tools() {
    const f = m.fmt[m.selected], d = ex();
    switch(tab) {
      case "Home": return [
        select("font","Font",["Arial","Georgia","Verdana","Times New Roman"],f.font),
        select("size","Size",["10","11","12","14","16","18","20","24","28"],f.size),
        select("colour","Colour",Object.keys(palette),f.colour),
        `<div>${btn("bold","Bold","Bold",f.bold)}${btn("italic","Italic","Italic",f.italic)}${btn("underline","Underline","Underline",f.underline)}</div>`,
        `<div>${btn("left","Align left","AlignLeft",f.align==="left")}${btn("centre","Centre","AlignCenter",f.align==="centre")}${btn("right","Align right","AlignRight",f.align==="right")}</div>`,
        `<div>${btn("bullets","Bullets","List",f.list==="bullets")}${btn("numbers","Numbering","ListOrdered",f.list==="numbers")}</div>`,
        select("style","Styles",["Normal","Heading 1","Heading 2"],f.style),
      ].join("");
      case "File": return `${icon("Cloud",22)} OneDrive ${field("name","File name")} .docx
        ${btn("save","Save As","Save")} ${btn("export","Export PDF","FileOutput")}
        ${m.exported ? btn("pdf-preview","Preview PDF","Eye") : ""}
        <span id="wq-files" role="status">${m.saved ? `✓ ${esc(m.saved)}.docx` : "Unsaved changes"}${m.exported ? ` · ✓ ${esc(m.exported)}.pdf` : ""}</span>`;
      case "Insert":
        if (panel==="table") return `${select("rows","Rows",["2","3","4","5"],m.rows)}
          ${select("cols","Columns",["2","3","4"],m.cols)}
          ${btn("create-table","Create","Table2")}${btn("back","Back","ArrowLeft")}`;
        if (panel==="pictures") return `${["coast","forest"].map(pic =>
          `<button id="wq-${pic}"${pressed(pic===m.picture)}>${art(pic)} ${pic==="coast"?"Coast":"Forest"}</button>`).join("")}
          ${widthTool()}${btn("back","Back","ArrowLeft")}`;
        return `${btn("pictures","Pictures","Image")}${widthTool()}${btn("table","Table","Table2")}
          ${field("header","Header")}${field("footer","Footer")}${btn("page-number","Page number","FileText",m.numbered)}`;
      case "Layout": return `${select("line","Line spacing",["1","1.15","1.5","2"],f.line)}
        ${select("after","After (pt)",["0","4","6","8","12","18"],f.after)}
        ${select("margins","Margins",["Normal","Narrow","Wide"],m.margins)}
        ${btn("break","Page break","Files",m.breakAt===m.selected)}`;
      case "References": return `${btn("toc","Automatic table of contents","BookMarked")}
        ${m.toc ? btn("remove-toc","Remove contents") : "Built from heading styles and page numbers"}`;
      case "Review":
        if (panel==="editor") return `${select("spelling","Spelling",["",d.typo,d.word,d.word+"s"],m.spelling)}
          ${select("grammar","Verb",["","are","is","am"],m.grammar)}${btn("apply","Apply fixes","Check")}
          ${btn("back","Back","ArrowLeft")}`;
        return `${btn("editor","Editor","SpellCheck")}${btn("track","Track Changes","FilePenLine",m.tracking)}
          ${field("comment","Comment",140)} ${btn("post","Post","MessageSquare")}`;
    }
  }
  const widthTool = () => m.picture
    ? `<label>Width (cm)<input type="number" min="3" max="14" step="1" id="wq-width" value="${m.width}"></label>` : "";
  function ribbon() {
    get("tools").innerHTML = tools();
    get("tabs").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed",b.dataset.tab===tab));
    get("selection").textContent = labels[lines.indexOf(m.selected)]+" selected";
  }
  function lineHTML(key) {
    const f = m.fmt[key], group = key === "items" || key === "plan";
    const css = `font-family:${f.font},sans-serif;font-size:${f.style==="Heading 2"?16:f.style==="Heading 1"?20:f.size}pt;
      color:${f.style==="Normal" ? palette[f.colour] : "#18487e"};font-weight:${f.bold||f.style!=="Normal"?700:400};
      text-decoration:${f.underline?"underline":"none"};font-style:${f.italic?"italic":"normal"};
      text-align:${f.align==="centre"?"center":f.align};line-height:${Number(f.line)*1.3};margin-bottom:${f.after}pt`;
    const attrs = `id="wq-${key}" aria-label="${labels[lines.indexOf(key)]}" data-line="${key}" style="${css}" class="${m.selected===key?"wq-active":""}"`;
    if (group) return `<button ${attrs}>${ex()[key].map((str,i)=>`<span>${f.list==="numbers"?i+1+". ":f.list?"• ":""}${str}</span>`).join("")}</button>`;
    return `<input ${attrs} maxlength="65" autocomplete="off" value="${esc(m[key])}">`;
  }
  function paper() {
    const d = ex();
    const note = `<p class="wq-note">The <span>${esc(m.correction[0])}</span> ${alt?"kit":"forms"} <span>${esc(m.correction[1])}</span> ready.</p>`;
    const toc = m.toc ? `<div class="wq-toc"><b>Contents</b>${contents().map(([label,page]) =>
      `<div><span>${esc(label)}</span><i></i>${page}</div>`).join("")}</div>` : "";
    const pic = m.picture ? `<figure style="width:${Math.max(3,Math.min(m.width,14)) * 7}%">${art(m.picture)}<figcaption>${m.picture==="coast"?"Coast":"Forest"} · ${m.width} cm</figcaption></figure>` : "";
    const table = m.table ? `<table aria-label="Excursion costs">${m.table.map((row,i)=>`<tr>${row.map((value,j) =>
      i===0 ? `<th>${["Transport","Cost ($)","Notes","Class"][j]}</th>` :
        `<td><input id="wq-r${i}c${j+1}" aria-label="Row ${i+1}, column ${j+1}" data-cell="${i},${j}" maxlength="20" value="${esc(value)}"></td>`).join("")}</tr>`).join("")}</table>` : "";
    const chunks = [[],[]];
    let pg = 0;
    for (const key of lines) {
      if (m.breakAt === key) pg=1;
      chunks[pg].push(
        (key==="plan" ? "<strong>Itinerary</strong>" : "") +
        lineHTML(key) +
        (key==="deadline" ? `<div id="wq-change"></div><div id="wq-posted"></div>${note}${pic}${table}` : "")
      );
    }
    get("pages").innerHTML = chunks.map((parts,i) => i && !m.breakAt ? "" :
      `<div class="wq-page ${m.margins}"><div class="wq-head">${esc(m.header)}</div>
       ${i?"":toc}${parts.join("")}
       <div class="wq-foot"><span>${esc(m.footer)}</span>${m.numbered ? "Page "+(i+1) : ""}</div></div>`).join("");
    get("pages").querySelectorAll(".wq-note span").forEach((word,i) =>
      word.classList.toggle("wq-proof",word.textContent !== (i ? d.verb : d.word)));
    markup();
  }
  function markup() {
    get("change").innerHTML = m.change ? `<del>${esc(m.change)}</del> <ins>${esc(m.deadline)}</ins>` : "";
    get("posted").textContent = m.posted ? "Your comment · "+m.posted : "";
  }

  // The classroom PDF is read-only, like a print preview. Editing the source
  // invalidates both copies until the learner saves and exports again.
  function previewPDF() {
    const view=document.createElement("dialog");
    view.id="wq-preview";
    view.setAttribute("aria-label","PDF preview");
    view.innerHTML = `<div class="wq-bar">${icon("FileText",18)} <b>${esc(m.exported)}.pdf</b>
      <span>Read-only</span>${btn("close-preview","Close","X")}</div>`;
    const copy=get("pages").cloneNode(true);
    copy.className="wq-print";
    copy.removeAttribute("id");
    for (const el of copy.querySelectorAll("[id]")) el.removeAttribute("id");
    for (const el of copy.querySelectorAll(".wq-active")) el.classList.remove("wq-active");
    copy.inert=true;
    view.append(copy);
    view.querySelector("button").onclick=()=>view.close();
    view.addEventListener("click",e=>e.stopPropagation());
    view.addEventListener("close",()=>view.remove(),{once:true});
    view.addEventListener("keydown",e=>e.stopPropagation());
    dialog.append(view);
    view.showModal();
  }
  function paintDocument() {
    const old = get("pages").scrollTop;
    ribbon();
    paper();
    get("pages").scrollTop = old;
    get("filename").textContent = (m.saved||"Notice")+".docx";
  }
  function remember() {
    if (history.length === 30) history.shift();
    history.push(structuredClone(m));
  }
  function say(message, ok=false) {
    get("feedback").textContent = message;
    get("feedback").classList.toggle("wq-ok", ok);
    get("feedback").scrollIntoView({ block:"nearest" });
  }
  function change(id) {
    const f = m.fmt[m.selected];
    remember();
    say("");
    if (["left","centre","right"].includes(id)) f.align = id;
    if (["bold","italic","underline"].includes(id)) f[id] = !f[id];
    if (id==="bullets" || id==="numbers") {
      if (!["items","plan"].includes(m.selected)) {
        history.pop();
        return say("Select the equipment or itinerary block to apply list formatting.");
      }
      f.list = f.list===id ? "" : id;
    }
    if (id==="page-number") m.numbered = !m.numbered;
    if (id==="coast" || id==="forest") m.picture = id;
    if (id==="create-table") {
      m.table = Array.from({length:+m.rows},()=>Array(+m.cols).fill(""));
      panel="";
    }
    if (id==="apply") {
      if (!m.grammar || !m.spelling) {
        history.pop();
        return say("Select both suggestions, then choose Apply fixes.");
      }
      m.correction = [m.spelling,m.grammar];
      panel="";
    }
    if (id==="track") m.tracking = !m.tracking;
    if (id==="post") {
      if (!m.comment.trim()) {
        history.pop();
        return say("Write a short question before posting.");
      }
      m.posted=m.comment.trim();
      m.comment="";
    }
    if (id==="break") m.breakAt = m.breakAt === m.selected ? "" : m.selected;
    if (id==="toc" || id==="remove-toc") m.toc = id==="toc";
    if (id==="save" || id==="export") {
      const filename = m.name.trim().replace(/\.docx$/i,"");
      if (!filename || /[<>:"/\\|?*]/.test(filename)) {
        history.pop();
        return say("Use a valid document name in the File tab.");
      }
      if (id==="save") {
        m.saved=filename;
        m.exported="";
        say("Word copy saved in your practice OneDrive.", true);
      } else if (m.saved===filename) {
        m.exported=filename;
        say("PDF exported. Both copies are listed in the File tab.", true);
      } else {
        history.pop();
        return say("Use Save As to keep an editable Word copy with this filename first.");
      }
    } else {
      m.saved=m.exported="";
    }
    paintDocument();
    const target = {
      "create-table":"table", coast:"figure", forest:"figure", break:".wq-page:nth-child(2)",
      toc:".wq-toc", "page-number":".wq-foot", post:"#wq-posted", apply:".wq-note",
    }[id];
    if (target) get("pages").querySelector(target)?.scrollIntoView({block:"nearest"});
  }
  function focusLine(element) {
    const key=element.dataset.line;
    if (!key || key===m.selected) return;
    get(m.selected).classList.remove("wq-active");
    m.selected=key;
    element.classList.add("wq-active");
    ribbon();
  }
  function edit(e) {
    const el=e.target, id=el.id.slice(3);
    if (el.tagName==="SELECT" || ready) return;
    remember();
    if (id==="width") {
      m.width = Number(el.value);
      paper();
    } else if (el.dataset.cell) {
      const [i,j]=el.dataset.cell.split(",");
      m.table[i][j]=el.value;
    } else if (id==="name" || id==="comment") {
      m[id]=el.value;
      return;
    } else if (id==="header" || id==="footer") {
      m[id]=el.value;
      paper();
      get("pages").querySelector(id==="header"?".wq-head":".wq-foot").scrollIntoView({block:"nearest"});
    } else if (el.dataset.line) {
      if (id==="deadline") {
        if (m.tracking) m.change ||= m.deadline;
        else m.change="";
      }
      m[id]=el.value;
      markup();
    }
    m.saved=m.exported="";
    get("filename").textContent = "Notice.docx";
    if (get("files")) get("files").textContent="Unsaved changes";
    get("pdf-preview")?.remove();
  }
  function changeOption(e) {
    const el=e.target, id=el.id.slice(3);
    if (el.tagName!=="SELECT") return;
    if (id==="pick") return launch(Number(el.value));
    if (ready) return;
    remember();
    if (["spelling","grammar","rows","cols"].includes(id)) m[id]=el.value;
    else {
      if (id==="margins") m.margins=el.value;
      else m.fmt[m.selected][id]=el.value;
      m.saved=m.exported="";
      get("filename").textContent = "Notice.docx";
      const old = get("pages").scrollTop;
      paper();
      get("pages").scrollTop=old;
    }
  }
  function done(i) {
    return i<9 ? book.completed>i : book.extensions[i-9];
  }
  function picker() {
    get("pick").innerHTML = [["Core",0,9],["Optional",9,15]].map(([label,start,end]) =>
      `<optgroup label="${label}">${names.slice(start,end).map((title,n) => {
        const i=n+start;
        return `<option value="${i}" ${i===index?"selected":""} ${i<9 && i>book.completed?"disabled":""}>${done(i)?"✓ ":""}${i+1}. ${title}</option>`;
      }).join("")}</optgroup>`).join("");
    get("count").textContent = book.completed+"/9 core · "+book.extensions.filter(Boolean).length+"/6 optional";
    get("progress").innerHTML = names.map((title,i) => `<i title="${esc(title)}" class="${done(i)?"passed":""} ${i===index?"current":""}"></i>`).join("");
  }
  function help(which) {
    if (ready) return;
    if (!done(index)) {
      book.assisted[index]=true;
      if (index < 9) book.usedCoreHelp=true;
      save();
    }
    get("advice").textContent = task()[which];
    get("advice").scrollIntoView({block:"nearest"});
  }
  function check() {
    if (ready) return;
    const issue=problem();
    if (issue) return say(issue);
    ready=true;
    retry=!done(index) && !!book.assisted[index];
    book.assisted[index]=false;
    book.alternate[index]=retry && !alt;
    if (!retry) {
      if (index<9) book.completed=Math.max(book.completed,index+1);
      else book.extensions[index-9]=true;
    }
    save();
    picker();
    get("app").inert=true;
    get("pick").disabled=true;
    get("tools-row").hidden=true;
    get("advice").textContent="";
    get("check").hidden=true;
    say(retry ? "That works. Now try a different example without help." :
        index===8 ? "All nine core skills complete. Your Word mission is ready to finish." :
          "Well done! You completed this task.",true);
    const next = get("next");
    next.hidden=false;
    next.textContent = retry ? "Try on my own" : index===8 ? "Finish Word" :
      index===14 ? "Back to core" : index>=9 ? "Next optional task" : "Next skill";
    next.focus();
  }
  function click(e) {
    const button=e.target.closest("button");
    if (!button) return;
    if (button.dataset.line) return focusLine(button);
    const id=button.id.slice(3);
    if (id==="exit") return leave();
    if (id==="next" && ready) {
      if (retry) return launch(index);
      if (index===8) return leave(true);
      return launch(index===14 ? Math.min(book.completed,8) : index+1);
    }
    if (ready) return;
    if (id==="hint" || id==="steps") return help(id==="hint"?1:2);
    if (id==="check") return check();
    if (id==="reset") return launch(index);
    if (id==="pdf-preview") return previewPDF();
    if (button.dataset.tab || ["back","editor","table","pictures"].includes(id)) {
      tab=button.dataset.tab || tab;
      panel=button.dataset.tab || id==="back" ? "" : id;
      ribbon();
      if (panel) get("tools").querySelector("button,select,input")?.focus();
      return;
    }
    if (id==="undo") {
      if (!history.length) return say("There is no edit to undo yet.");
      m=history.pop();
      paintDocument();
      say("Last change undone.");
      return;
    }
    change(id);
  }
  function shortcut(e) {
    e.stopPropagation();
    if (ready || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
    const id=({b:"bold",i:"italic",u:"underline",s:"save",z:"undo"})[e.key.toLowerCase()];
    if (!id) return;
    e.preventDefault();
    if (id==="undo") get("undo").click();
    else {
      if (id==="save") {tab="File";panel="";}
      change(id);
    }
  }
  function launch(i) {
    if (!Number.isInteger(i) || i < 0 || i>14 || (i<9 && i>book.completed)) return;
    index=i;
    alt=!!book.alternate[i];
    tab="Home"; panel="";
    ready=retry=false; history=[];
    m=setup();
    dialog.innerHTML=`
    <div class="wq-top">
      <img src="assets/mascots/click.png" alt=""><strong>ByteQuest</strong><span id="wq-count"></span>
      <div id="wq-progress" aria-hidden="true"></div>${btn("exit","Exit Word","X")}
    </div>
    <div class="wq-work">
      <div class="wq-guide">
        <label for="wq-pick">Word skills</label><select id="wq-pick" aria-label="Word skills"></select>
        <div class="wq-label">${index<9?"CORE "+(i+1)+" OF 9":"OPTIONAL "+(i-8)+" OF 6"} · ${done(i)?"REPLAY":alt?"NEW EXAMPLE":"YOUR TURN"}</div>
        <h2 id="wq-heading" tabindex="-1">${names[i]}</h2>
        <p>${esc(task()[0])}</p>
        <div class="wq-support" id="wq-tools-row">
          ${btn("hint","Hint","Lightbulb")}${btn("steps","Show steps","BookOpen")}
          <small>${done(i)?"Your previous result is safe.":"Use help any time, then try a fresh example on your own."}</small>
        </div>
        <div id="wq-advice" role="status">${book.assisted[i] ? "You used help on this exercise. Finish it to try a new example." : ""}</div>
        <div id="wq-feedback" role="status"></div>
        <button id="wq-check">Check my work ${icon("Check",18)}</button>
        <button id="wq-next" hidden></button>
        <small class="wq-copy">Each task opens a practice copy. Progress saves automatically. Edits stay in this task.</small>
      </div>
      <div id="wq-app">
        <div class="wq-bar"><img src="assets/winWord.png" alt=""> Word <span>Simulation</span>
          <b id="wq-filename">Notice.docx</b>${btn("undo","Undo","Undo2")}${btn("reset","Reset task","RotateCcw")}</div>
        <div id="wq-tabs">${tabs.map(t=>`<button data-tab="${t}">${t}</button>`).join("")}</div>
        <div id="wq-tools"></div>
        <div id="wq-pages"></div>
        <div class="wq-status"><span id="wq-selection"></span><span>Click a line to format it</span><span>English (Australia)</span></div>
      </div>
    </div>`;
    picker();
    paintDocument();
    get("heading").focus({preventScroll:true});
  }
  function leave(finish=false) {
    const earned = book.completed===9 && !passedSkill(10);
    dialog.close();
    dialog.remove();
    dialog=m=book=history=null;
    if (finish || earned) window.completeWordCore();
    else window.exitWordStudio();
  }
  function open(extensionIndex=null) {
    if (dialog?.open || !unlocked(10)) return;
    const b=progressBook();
    if (b.wordStudio?.completed===9 && !passedSkill(10)) {
      window.completeWordCore();
      return;
    }
    book=b.wordStudio ??= {};
    if (!Number.isInteger(book.completed) || book.completed<0 || book.completed>9)
      book.completed=0;
    for (const key of ["extensions","alternate","assisted"])
      book[key]=Array.from({length:key==="extensions"?6:15},(_,i)=>book[key]?.[i]===true);
    dialog=document.createElement("dialog");
    dialog.id="wordStudio";
    dialog.setAttribute("aria-labelledby","wq-heading");
    dialog.addEventListener("cancel",e=>{e.preventDefault();leave();});
    dialog.addEventListener("keydown",shortcut);
    dialog.addEventListener("click",click);
    dialog.addEventListener("input",edit);
    dialog.addEventListener("change",changeOption);
    dialog.addEventListener("focusin",e=>focusLine(e.target));
    document.body.append(dialog);
    const extension = Number.isInteger(extensionIndex) && extensionIndex>=0 && extensionIndex<6;
    launch(extension ? 9+extensionIndex : book.completed===9 ? 0 : book.completed);
    dialog.showModal();
    get("heading").focus({preventScroll:true});
  }
  window.wordStudio = { open, titles: [...names] };
})();
