// One continuing survey, with separate practice copies for replays, retries and extensions.
window.ExcelTasks = (() => {
  const X = ExcelEngine;
  const titles = [
    "Find your way around", "Enter and correct data", "Format the survey",
    "Calculate with cells", "Use AutoFill", "Find the total and mean",
    "Sort and filter", "Chart the votes", "Verify and save",
    "Investigate the spread", "Calculate percentages", "Highlight a target",
    "Make a decision with IF", "Create a dropdown", "Choose the right chart",
  ];
  const survey = [
    [["Art",3,5],["Music",5,6],["Science",4,4],["Sport",7,5],["Chess",4,2]],
    [["Cooking",6,3],["Coding",8,5],["Robotics",3,6],["Drama",8,6],["Debate",2,5]],
  ];
  const rows = [2,3,4,5,6];
  const headers = alt => alt ? ["7C","7D"] : ["7A","7B"];
  const tabName = alt => alt ? "Activities" : "Clubs";
  const table = (alt, sorted) => {
    const a = survey[+alt].map(r => [...r]);
    if (sorted) a.sort((a,b) => b[1]+b[2]-a[1]-a[2]);
    return a;
  };
  const blank = name => ({sheetName:name, cells:{}, formats:{}, widths:{}, chart:null,
    conditional:null, validation:null, filter:null});
  function notes(alt) {
    const b = blank("Survey notes");
    const [first,second] = headers(alt);
    Object.assign(b.cells, {A1:"Club",B1:first,C1:second,A8:"Price per ticket",B8:alt?"4":"3"});
    b.formats.B8 = {format:"currency"};
    b.widths.A = 145;
    survey[+alt].forEach(([name,a,c],i) => {
      b.cells["A"+(i+2)] = name;
      b.cells["B"+(i+2)] = String(a);
      b.cells["C"+(i+2)] = String(c);
    });
    for (const ref of X.refs("A1:C1")) b.formats[ref] = {bold:true};
    return b;
  }
  // Preview jumps and fresh retries get a usable checkpoint, never a prior answer.
  function start(n, alt, prior) {
    const b = blank(n ? tabName(alt) : "Sheet1"), c = b.cells;
    const [first,second] = headers(alt);
    Object.assign(c,{A1:"Club",B1:first,C1:second,D1:"Total votes"});
    table(alt,n>=7).forEach(([name,x,y],i)=>{
      const r=i+2;
      Object.assign(c,{["A"+r]:name,["B"+r]:String(x),["C"+r]:String(y)});
      if (n>=5 || (n===4 && !i)) c["D"+r]="=B"+r+"+C"+r;
    });
    if (n===1) {
      delete c.B1; delete c.C1; delete c.B2; delete c.C2;
      c.C5=alt?"66":"55";
    }
    if (n===2 || n===3) Object.assign(c,{G1:"Ticket",G2:alt?"4":"3"});
    if (n===3) Object.assign(c,{E1:"Difference",F1:"Revenue",H1:"Per vote"});
    if (n===4) Object.assign(c,{F1:"Order",F2:alt?"2":"1",F3:alt?"4":"2"});
    if (n>=3) {
      for (const key of X.refs("A1:D1")) b.formats[key]={bold:true};
      for (const key of X.refs("B2:C6")) b.formats[key]={format:"number"};
      if (n===3) b.formats.G2={format:"currency"};
      b.widths.A=110; b.widths.D=115;
    }
    if (n>=5) Object.assign(c,{A7:"Total",A8:"Mean"});
    if (n>=6) Object.assign(c,{D7:"=SUM(D2:D6)",D8:"=AVERAGE(D2:D6)"});
    if (n===8) b.chart={labels:"A2:A6",values:"D2:D6",title:"Club votes",type:"column"};
    if (n===9) Object.assign(c,{A9:"Lowest",A10:"Highest",A11:"Median",A12:"Mode",A13:"Range"});
    if (n===10) c[alt?"F1":"E1"]="Share";
    if (n===12) c.E1="Met target?";
    if (n===13) c.E1="Confirmed";
    if (n===14 && alt) {
      // Scatter plots compare two numeric observations. Remove vote summaries
      // so hours and points cannot be mistaken for quantities to be added.
      Object.assign(c,{B1:"Practice (h)",C1:"Points"});
      for (const k of ["D1",...X.refs("D2:D8"),"A7","A8"]) delete c[k];
    }
    if (prior && !alt && n>1 && n<=8) {
      // Keep the learner's actual data, formulas, formats and chart across skills.
      // Exercise-only columns E:H change as each short practice activity begins.
      for (const key of X.refs("A1:D"+(n>5?8:6))) {
        if (prior.cells[key]!=null && (n>3 || key[0]!=="D" || key==="D1"))
          c[key]=prior.cells[key];
        if (prior.formats[key]) b.formats[key]=prior.formats[key];
      }
      b.widths={...b.widths,...prior.widths};
      if (n===8) b.chart=structuredClone(prior.chart);
    }
    return b;
  }
  function task(n,alt) {
    const [a,b]=headers(alt), club=survey[+alt][0], target=alt?12:10;
    const name=tabName(alt), first=alt?"C3":"B4", range=alt?"A1:D5":"A2:C6";
    const stat=alt?"B":"D", col=alt?"C":"D", r=alt?3:2, t=table(alt,true);
    const label=alt?"Places":"Club votes";
    const make=(goal,hint,steps,options)=>({goal,hint,steps,options});
    switch (n) {
      case 0: return make(
        "Compare club votes from two classes. Select "+first+", then the range "+range+". Open Survey notes. Return to Sheet1 and rename it "+name+".",
        "Letters are columns. Numbers are rows. A colon joins the corners of a range.",
        "In the name box left of fx, type "+first+" and press Enter. Repeat with "+range+". Use the tabs below the grid, then Rename. Type "+name+" and press Enter.");
      case 1: return make(
        "Try a temporary edit and undo it. Add "+a+" and "+b+" to B1 and C1. Enter "+club[1]+" and "+club[2]+" in B2 and C2. Fix the extra digit in C5 using Survey notes.",
        "A slip in one entry changes every result that uses it. Check each class separately.",
        "Type a word in A10, press Enter, then Undo. Set B1 to "+a+", C1 to "+b+", B2 to "+club[1]+", C2 to "+club[2]+" and C5 to "+survey[+alt][3][2]+".");
      case 2: return make(
        "Bold the headers A1:D1 and AutoFit all four columns. Format B2:C6 as Number. Show the ticket price in G2 as Currency.",
        "Formatting changes how the value looks. Keep the dollar sign out of the raw number.",
        "On Home, select A1:D1. Choose Bold, then AutoFit. Select B2:C6 and choose Number. Select G2 and choose Currency.");
      case 3: return make(
        "In row "+r+", calculate total votes in D, "+a+" minus "+b+" in E, revenue in F (total × G2), then revenue per vote in H. Use cell references.",
        "Start formulas with =. Use + and − for counts, * for multiplication and / for division.",
        "Enter D"+r+" =B"+r+"+C"+r+", E"+r+" =B"+r+"-C"+r+", F"+r+" =D"+r+"*G2 and H"+r+" =F"+r+"/D"+r+". Press Enter after each.");
      case 4: return make(
        "Use AutoFill to extend the formula in D2 down to D6. Continue the number pattern in F2:F3 down to F6.",
        "Include the starting cells in each selection. Relative references change as a formula moves.",
        "Select D2:D6 and choose Home → AutoFill. Select F2:F6 and AutoFill again. The last number should be "+(alt?10:5)+".");
      case 5: return make(
        "Use SUM in "+col+"7 and AVERAGE in "+col+"8 for "+(alt?b:"all votes")+" in rows 2 to 6. Explain the difference below.",
        "SUM combines the five counts. AVERAGE finds an equal share per club.",
        "Select "+col+"7 and use Formulas → AutoSum, or type =SUM("+col+"2:"+col+"6). In "+col+"8 type =AVERAGE("+col+"2:"+col+"6). Choose the description that matches.",
        [["largest","Mean = highest count"],["meaning","All votes vs votes per club"],["groups","Total = number of clubs"]]);
      case 6: return make(
        "Rank the clubs by total votes, highest first. Keep the rows together. Filter for at least "+target+" votes, then clear the filter.",
        "Select the table with its headings. Leave out the summary rows so they stay at the bottom.",
        "Select A1:D6. On Data, choose column D and Largest first. Choose Sort. Set the minimum to "+target+", choose Filter, then Clear.");
      case 7: return make(
        "Compare "+(alt?a+" votes":"total votes")+" for all five clubs in a bar or column chart. Use the title “"+label+"”. Leave the summary rows out.",
        "Use club names for labels and one numeric column for values. A chart should make the largest club easy to spot.",
        "Choose Insert → Chart. Pick Column or Bar. Set labels to A2:A6 and values to "+(alt?"B":"D")+"2:"+(alt?"B":"D")+"6. Title it "+label+" and insert.");
      case 8: return make(
        "One "+a+" vote belongs to "+t[1][0]+" instead of "+t[0][0]+". Move that vote in column B. Check the chart. Who leads, and how did the total change? Save your workbook.",
        "A reassigned vote decreases one count and increases another. Use the source cells so Excel recalculates.",
        "Set B2 to "+(t[0][1]-1)+" and B3 to "+(t[1][1]+1)+". Compare D2 and D3 with the chart and D7 with the original total. Select your conclusion and choose Save.",
        [[t[0][0],t[0][0]+" · same total"],["more",t[1][0]+" · total up by 1"],[t[1][0],t[1][0]+" · same total"]]);
      case 9: return make(
        "Explore "+(alt?a:"total")+" votes in "+stat+"2:"+stat+"6. Find the minimum, maximum, median, mode and range in D9 to D13.",
        "Median is the middle value when sorted. Mode is the most frequent. Range is the gap between highest and lowest.",
        "Use =MIN(D2:D6), =MAX(D2:D6), =MEDIAN(D2:D6) and =MODE.SNGL(D2:D6) in D9:D12. In D13 subtract =D10-D9.".replaceAll("D2:D6",alt?"B2:B6":"D2:D6"));
      case 10: return make(
        "Show each club’s share of all votes as a percentage in "+(alt?"F":"E")+"2:"+(alt?"F":"E")+"6. Lock the total at $D$7 before filling.",
        "The numerator changes for every club. A dollar sign fixes a column or row when you copy a formula.",
        "Enter =D2/$D$7 in "+(alt?"F":"E")+"2. Select "+(alt?"F2:F6":"E2:E6")+", choose AutoFill, then Percentage.");
      case 11: return make(
        "Use conditional formatting to highlight total votes of "+target+" or more. Leave summary cells unchanged.",
        "A rule updates when the value changes. A manually applied colour would stay fixed.",
        "Select D2:D6. Set the number beside Highlight ≥ to "+target+" on Home, then choose Highlight ≥.");
      case 12: return make(
        "Use IF in E2:E6 to show Yes when a club reaches "+target+" votes and No otherwise.",
        "An IF formula has a condition, a result when true and a result when false. Use quotation marks around words.",
        'Enter =IF(D2>='+target+',"Yes","No") in E2. Select E2:E6 and choose AutoFill.');
      case 13: {
        const list=alt?"Ready,Wait":"Yes,No", choice=alt?"Wait":"Yes";
        return make("Restrict E2:E6 to "+list.replace(","," or ")+" using a dropdown. Select "+choice+" in E2.",
          "Data validation keeps answers consistent. A dropdown prevents spelling variations.",
          "Select E2:E6. On Data, type "+list+" in List, choose Dropdown and use the arrow in E2 to choose "+choice+".");
      }
      case 14: return make(
        alt?"Show the relationship between practice hours (B) and points (C). Title the chart “Practice and points”.":"Show each club’s share of all votes in one whole. Title the chart “Vote share”.",
        "Pie shows parts of a whole. Scatter compares pairs of numeric observations.",
        alt?"Choose Insert → Chart → Scatter. Use B2:B6 and C2:C6. Set the title to Practice and points.":"Choose Insert → Chart → Pie. Use A2:A6 and D2:D6. Set the title to Vote share.");
    }
  }

  const normal = s => String(s ?? "").trim().toLowerCase();
  const equal = (a,b) => typeof b==="number" ? typeof a==="number" && Math.abs(a-b)<1e-8 : normal(a)===normal(b);
  // Recalculate on a copy as well. A typed result or a formula that only
  // happens to match today's data should not earn independent credit.
  function live(book, ref, expected, operation, inputs) {
    if (!X.isFormula(book,ref) || !String(book.cells[ref]).toUpperCase().includes(operation)) return false;
    const matches = b => equal(X.value(b,ref),expected(b));
    if (!matches(book)) return false;
    return inputs.every((key,i) => matches({...book,cells:{...book.cells,[key]:String(17+i*2)}}));
  }
  function issue(n, alt, work) {
    const {book:b,events:e,answer}=work;
    const get=k=>X.value(b,k), has=(k,v)=>equal(get(k),v);
    const is=(range, check)=>X.refs(range).every(check);
    const col=alt?"C":"D", target=alt?12:10, first=alt?"C3":"B4", range=alt?"A1:D5":"A2:C6";
    const roster=table(alt,n>=7);
    if(n===8) { roster[0][1]--; roster[1][1]++; }
    const rawOK=() => rows.every((row,j) => {
      const item = roster.find(([name])=>has("A"+row,name));
      const tied = n>=7 && item && item[1]+item[2]===roster[j][1]+roster[j][2];
      return item && (n===6 || item===roster[j] || tied) && has("B"+row,item[1]) && has("C"+row,item[2]);
    }) && new Set(rows.map(r=>normal(get("A"+r)))).size===5;
    const totalOK=(r) => live(b,"D"+r, t=>X.value(t,"B"+r)+X.value(t,"C"+r), "", ["B"+r,"C"+r]);
    const summaryOK=(c) => {
      const values = t => rows.map(r=>X.value(t,c+r)).reduce((a,v)=>a+v,0);
      const keys=rows.map(r=>c+r);
      return live(b,c+"7",values,"SUM",keys) && live(b,c+"8",t=>values(t)/5,"AVERAGE",keys);
    };
    const chartOK=(type,labels,values,title) => type.includes(b.chart?.type) &&
      b.chart.labels===labels && b.chart.values===values && equal(b.chart.title,title) &&
      X.chartData(b).values.length===5;
    if(n===0) {
      if(!e.single) return "Find "+first+" on the main sheet.";
      if(!e.block) return "Select "+range+" as one block.";
      if(!e.visited || !e.returned) return "Open Survey notes and come back to the first sheet.";
      if(!equal(b.sheetName,tabName(alt))) return "Check the worksheet tab name.";
      return;
    }
    const [headerB,headerC]=n===14 && alt?["Practice (h)","Points"]:headers(alt);
    if(!rawOK() || !has("B1",headerB) || !has("C1",headerC) || !has("A1","Club") || (!(n===14 && alt) && !has("D1","Total votes")))
      return n===8?"Check both original counts in column B. Transfer one vote between the top two clubs.":
        "Check your club names, headings and counts against Survey notes. Keep each row together.";
    if(n===1 && !e.undo) return "Practise Undo. Make a temporary edit in a blank cell, then undo it.";
    if(n===2) {
      if(!is("A1:D1",k=>b.formats[k]?.bold)) return "Make every heading in A1:D1 bold.";
      if(![..."ABCD"].every(k=>e.fit?.includes(k))) return "AutoFit columns A to D.";
      if(!is("B2:C6",k=>b.formats[k]?.format==="number")) return "Check the number format of all ten class counts.";
      if(b.formats.G2?.format!=="currency" || !has("G2",alt?4:3)) return "Apply Currency to the ticket price in G2.";
    }
    if(n===3) {
      if(!has("G2",alt?4:3)) return "Check the original ticket price in Survey notes.";
      const r=alt?3:2;
      for(const [dest,x,op,y,fn] of [
        ["D","B"+r,"+","C"+r,(a,b)=>a+b], ["E","B"+r,"-","C"+r,(a,b)=>a-b],
        ["F","D"+r,"*","G2",(a,b)=>a*b], ["H","F"+r,"/","D"+r,(a,b)=>a/b],
      ]) if(!live(b,dest+r,t=>fn(X.value(t,x),X.value(t,y)),op,[x,y]))
        return "Check "+dest+r+". Use the "+op+" operator and references to "+x+" and "+y+".";
    }
    if(n>=4 && !(n===14 && alt) && !rows.every(totalOK)) return "Check D2:D6. Each row should calculate its own two class counts.";
    if(n===4 && (!e.formulaFill || !e.seriesFill || !rows.every(r=>has("F"+r,(r-1)*(alt?2:1)))))
      return "Use AutoFill for both the row totals and the pattern in column F.";
    if(n===5) {
      if(!summaryOK(col)) return "Use live SUM and AVERAGE formulas covering "+col+"2:"+col+"6. Keep both summary cells outside the range.";
      if(answer!=="meaning") return "What does each result measure? Choose the best explanation.";
    }
    if(n>=6 && !(n===14 && alt) && !summaryOK("D")) return "Check the total and mean formulas in D7 and D8.";
    if(n===6) {
      if(!e.sorted || rows.some(r=>r>2 && get("D"+r)>get("D"+(r-1))))
        return "Sort A1:D6 by column D from largest to smallest. Include the header row.";
      if(!e.filtered) return "Use the filter on column D to show counts of at least "+target+".";
      if(b.filter || !e.cleared) return "Clear the filter so all five clubs are visible again.";
    } else if (b.filter) return "Clear the filter to show every club.";
    if(n===7 && !chartOK(["bar","column"],"A2:A6",alt?"B2:B6":"D2:D6",alt?"Places":"Club votes"))
      return "Check the chart type, title and ranges. Include just the five clubs and their requested counts.";
    if(n===8) {
      if(!chartOK(["bar","column"],"A2:A6","D2:D6","Club votes"))
        return "Check your comparison chart against the five club totals.";
      if(answer!==roster[1][0]) return "Compare the first two bars. What happened to the total when a vote moved?";
      if(!work.saved || JSON.stringify(work.saved)!==JSON.stringify(b)) return "Save this version after correcting the counts.";
    }
    if(n===9) {
      const c=alt?"B":"D", keys=rows.map(r=>c+r);
      const stats=t=>{
        const a=keys.map(k=>X.value(t,k)).sort((a,b)=>a-b);
        return [a[0],a[4],a[2],a.find((v,i)=>v===a[i+1])];
      };
      for(const [i,fn] of ["MIN","MAX","MEDIAN","MODE.SNGL"].entries())
        if(!live(b,"D"+(i+9),t=>stats(t)[i],fn,i===3?[]:keys))
          return "Use "+fn+" on the five "+c+" counts in D"+(i+9)+".";
      // Rotate the minimum, median, maximum and duplicate across every row.
      // This catches shortened ranges that happen to give today's answer.
      const sample={...b,cells:{...b.cells}}, values=[7,18,9,18,2];
      for(const offset of rows){
        for(const [j,k] of keys.entries()) sample.cells[k]=String(values[(offset+j)%5]);
        if(!stats(sample).every((expected,i)=>X.value(sample,"D"+(i+9))===expected))
          return "Reference all five vote counts in each statistics formula.";
      }
      if(!live(b,"D13",t=>X.value(t,"D10")-X.value(t,"D9"),"-",["D9","D10"]))
        return "Range is the highest value minus the lowest. Reference D10 and D9.";
    }
    if(n===10) {
      const dest=alt?"F":"E";
      if(!rows.every(r=>b.formats[dest+r]?.format==="percent" &&
          live(b,dest+r,t=>X.value(t,"D"+r)/X.value(t,"D7"),"$D$7",["D"+r,"D7"])))
        return "Divide each row by the fixed total $D$7 and choose Percentage for all five results.";
    }
    if(n===11 && (b.conditional?.range!=="D2:D6" || b.conditional.threshold!==target))
      return "Set a rule for values of "+target+" or more, covering only D2:D6.";
    if(n===12 && !rows.every(r=>[get("D"+r),target-1,target,target+1].every(x=>{
      const t={...b,cells:{...b.cells,["D"+r]:String(x)}};
      return X.isFormula(b,"E"+r) && /IF\s*\(/i.test(b.cells["E"+r]) &&
        equal(X.value(t,"E"+r),x>=target?"Yes":"No");
    }))) return "Check the IF test in each row. A club exactly on target qualifies.";
    if(n===13) {
      const list=alt?["Ready","Wait"]:["Yes","No"];
      if(b.validation?.range!=="E2:E6" || b.validation.options.length!==2 ||
        !list.every(v=>X.accepts(b,"E3",v)) || !has("E2",alt?"Wait":"Yes") ||
        !is("E2:E6",k=>X.accepts(b,k,b.cells[k])))
        return "Limit E2:E6 to both allowed choices and check E2.";
    }
    if(n===14 && !(alt?chartOK(["scatter"],"B2:B6","C2:C6","Practice and points"):
        chartOK(["pie"],"A2:A6","D2:D6","Vote share")))
      return "Match the chart type to the question. Check both ranges and the title.";
  }
  return {titles,start,notes,task,issue};
})();
