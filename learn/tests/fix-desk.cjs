// End-to-end actions against the visible Windows practice controls.
const assert=require("node:assert/strict");
async function attempt(page,index,wrong=false){
  const task=await page.evaluate(()=>projectStudio.current());
  assert.equal(task.index,index);
  const v=task.seed%3, odd=!!(task.seed%2);
  const pick=(key,label)=>page.locator("#fx-"+key).selectOption({label});
  const click=id=>page.locator('[data-fx="'+id+'"]').click();
  const checks=["Network","Access","Location"];
  const owner=["Ms West","Mr Liu","Ms Cole"][v];
  switch(index){
    case 0:
      await pick("expected","Read the class tally");
      await pick("observed",["You’re offline","You need permission","File not found"][v]);
      break;
    case 1:
      await click("copy");
      await pick("choice",wrong?"OneDrive › Class":"This PC › Documents › "+(v===2?"Maths":"Science"));
      await click("save");
      break;
    case 2:await click("check-"+checks[v]); break;
    case 3:
      await click("local"); await click("calendar");
      await pick("answer",v?"Only this class link fails":"Online resources fail");
      break;
    case 4:
      await click("check-"+checks[wrong?(v?0:1):v]);
      await click("apply");
      break;
    case 5:
      await click("check-"+checks[v]);
      await click("test");
      await pick("answer",["Internet available","View access granted","File located in Term 2"][v]);
      break;
    case 6:
      await click("refresh");
      await page.locator("#fx-answer").fill(String([36,17,23][v]));
      break;
    case 7:await click("manage");await pick("answer","Ask "+owner+" to grant edit access");break;
    case 8:
      await pick("staff",owner);
      await pick("problem",["Reef reflection","Creek journal","Garden findings"][v]+".docx opens read-only.");
      await pick("tried","I checked Manage access.");
      await pick("result","I can only view this file.");
      await pick("need",wrong?"Please share the folder with everyone.":"Could I have edit access to this file for our summary?");
      await click("preview");break;
    case 9:await pick("choice",odd?"Classroom display":"USB headphones");await click("mute");await click("play");break;
    case 10:await click("sync");await click("verify");await pick("answer",odd?"1:25 pm":"11:05 am");break;
    case 11:await click("saveNotes");await click("history");await click("tab-"+(odd?"Excursion map":"School timetable"));break;
    case 12:await click("apps");await pick("choice",odd?"Photos":"Excel");await click("once");break;
    case 13:await click("storage");await click("file-copy");await click("review");break;
    case 14:
      if(!wrong) {
        for(const [id,moves] of [["top",odd?2:1],["bottom",odd?1:2]]){
          const slider=page.locator("#fx-"+id);
          await slider.press(id==="top"?"Home":"End");
          for(let i=0;i<moves;i++)await slider.press(id==="top"?"ArrowRight":"ArrowLeft");
        }
      }
      await click("crop");break;
    default:throw Error("Unexpected Troubleshooting task");
  }
}
module.exports={solve:(page,index)=>attempt(page,index),wrong:(page,index)=>attempt(page,index,true),negatives:[1,4,8,14],shots:[4,6,8,14]};
