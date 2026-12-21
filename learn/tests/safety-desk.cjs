// Use only visible controls. The alternate examples have different senders,
// inbox orders, topics, permissions and safety contacts.
const assert = require("node:assert/strict");
function tools(page) {
  const item = (field,value) => page.locator('#projectDesk [data-sf-'+field+'="'+value+'"]');
  const open = id => item("open",id).click();
  const cmd = key => item("action",key).click();
  const choose = (key,value) => item("field",key).selectOption(value);
  const pick = async (...ids) => {
    for(const i of ids) await item("pick",i).click();
  };
  return {open,cmd,choose,pick};
}
async function triage(page,reportEverything=false) {
  const {open,choose}=tools(page);
  for(const [id,reason] of [["keep","match"],["trap","secret"],["check","change"]]) {
    await open(id);
    await choose("act-"+id,reportEverything?"trap":id);
    await choose("why-"+id,reason);
  }
}
async function solve(page,index) {
  const {open,cmd,choose,pick}=tools(page);
  const pair=async (key,value,reason)=>{
    await choose(key,value);
    await choose("reason",reason);
  };
  switch(index) {
  case 0: await open("keep");await choose("reason","plan");break;
  case 1:
    await open("keep");await cmd("address");
    await open("trap");await cmd("address");
    await choose("reason","domain");break;
  case 2: await pick(0,2,3);break;
  case 3: await cmd("link");await cmd("file");await pair("action","avoid","different");break;
  case 4: await pair("route","known","independent");break;
  case 5: await triage(page);break;
  case 6: await pair("action","deny","private");break;
  case 7: await pick(1,3);await choose("action","declare");break;
  case 8: await choose("action","stop");await pair("route","school","risk");break;
  case 9: await cmd("link");await pair("action","avoid","different");break;
  case 10: await cmd("address");await pair("route","known","unexpected");break;
  case 11: await choose("audience","group");await pick(1,2);break;
  case 12: {
    const seed=await page.evaluate(()=>projectStudio.current().seed);
    const [needed,...other]=[["Microphone","Contacts","Location"],["Camera","Microphone","Contacts"],
      ["Location","Camera","Microphone"]][seed%3];
    await choose(needed,"using");
    for(const key of other)await choose(key,"deny");
    break;
  }
  case 13: await choose("action","report");await pair("route","school","secure");break;
  case 14: await pick(0,1,2);break;
  default: throw new Error("Unexpected inbox activity "+index);
  }
  assert.equal(await page.locator("#projectDesk a[href], #projectDesk input, #projectDesk textarea").count(),0);
}
async function wrong(page,index) {
  if(index===5)return triage(page,true);
  const {choose,pick}=tools(page);
  if(index===7) {await pick(1);await choose("action","declare");return;}
  if(index===14) {await pick(0,1,2,3);return;}
  throw new Error("Unexpected negative test "+index);
}
module.exports={solve,wrong,negatives:[5,7,14],shots:[5,7,12]};

