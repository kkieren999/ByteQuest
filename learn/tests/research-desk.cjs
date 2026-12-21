// Drive only the controls offered to the student.
const assert=require("node:assert/strict");
async function exercise(page,i,wrong) {
  const t=await page.evaluate(()=>projectStudio.current());
  assert.equal(t.index,i);
  const alt=!!(t.seed%2);
  const [school,year,before,after,crop,artist]=alt?
    ["Wattle","2026","20","25","carrots","Max Dale"]:["Banksia","2025","12","18","lettuces","Ivy Reed"];
  const field=k=>page.locator("#rd-"+k);
  const choose=(k,v)=>field(k).selectOption(v);
  const fill=(k,v)=>field(k).fill(v);
  const click=(k,parent="")=>page.locator(parent+' [data-rd="'+k+'"]').first().click();
  const search=async q=>{
    await fill("query",q);
    await page.locator(".rd-search button").click();
  };
  switch(i) {
    case 0:await choose("question","count");await choose("evidence","counts");break;
    case 1:await search(school+" garden beds");break;
    case 2:await click("open-club",".rd-results");await click("use");break;
    case 3:await choose("publisher","club");await choose("year",year);await choose("purpose","record");break;
    case 4:await click(wrong?"open-repost":"open-council",".rd-results");await click("use");await choose("reason","own");break;
    case 5:await choose("period","term");await choose("unit","beds");await fill("before",before);
      await fill("after",after);await choose("verdict","less");break;
    case 6:await fill("sentence",wrong?`Our school garden had ${before} beds in March and ${after} beds in June.`:
      alt?"By June, the school had five more beds.":"The garden gained six more beds.");break;
    case 7:await fill("author",school+" Eco Club");await fill("date",year);await fill("title","School garden report");await click("link");break;
    case 8:await choose("photo",wrong?"private":"art");await choose("credit","by");await choose("ai","actual");break;
    case 9:await search(alt?'"garden beds"':'"school garden"');await choose("effect","order");break;
    case 10:await click("trace");await choose("origin","club");break;
    case 11:await choose("bias","sales");await choose("test","audit");break;
    case 12:await choose("line0",alt?"own":"quote");await choose("line1",alt?"quote":"own");break;
    case 13:await fill("caption",crop+" in raised beds");await fill("artist",artist);
      await fill("licence","CC BY 4.0");await fill("address","art.example/"+crop);break;
    case 14:await click("add");await click("open-council",".rd-tabs");await click("add");
      await choose("format0","author");await choose("format1","author");await click("swap");break;
  }
}
module.exports={solve:(p,i)=>exercise(p,i,false),wrong:(p,i)=>exercise(p,i,true),negatives:[4,6,8],shots:[0,4,6,8]};
