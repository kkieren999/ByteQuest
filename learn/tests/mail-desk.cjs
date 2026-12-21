// Interact through the Outlook controls. No test writes progress or calls an action directly.
const assert=require("node:assert/strict");
async function perform(page,i,wrong) {
  const r=await page.evaluate(()=>projectStudio.current());
  assert.equal(r.index,i);
  const app=page.locator("#projectDesk .md-wrap");
  const pick=s=>app.locator(s);
  const click=id=>pick("#md-"+id).click();
  const fill=(id,value)=>pick("#md-ws-"+id).fill(value);
  const choose=(id,value)=>pick("#md-"+id).selectOption(value);
  const row=i=>pick('[data-md-item="'+i+'"]').click();
  const folder=i=>pick('[data-folder="'+i+'"]').click();
  const send=async()=>{await click("owSend");if(!wrong)await click("confirm");};
  switch(i) {
    case 0:
      await click("owOther");
      assert.match(await pick(".owRows").innerText(),/House sports/);
      await click("owFocused");
      await pick(".owSearch input").fill(r.topic);
      await row(0);
      await click("thread");
      break;
    case 1:
      await click(wrong?"owReplyAll":r.alt?"outlookNew":"owReply");
      break;
    case 2:
      await fill("to","");
      await fill("cc","");
      await click("owPick-to");
      await pick('[data-md-address="'+r.t+'"]').click();
      break;
    case 3:
      await fill("subject",r.group+" "+r.topic+" project for feedback");
      break;
    case 4:
      await fill("body","Dear "+r.teacher+",\nPlease give us feedback on the "+r.topic+" slides.\nRegards, Blue team");
      break;
    case 5:
      await click("insertTab");
      await click("mailAttach");
      await pick('[data-md-file="'+(wrong?r.files.findIndex(f=>f.endsWith("pdf")):r.files.indexOf(r.file))+'"]').click();
      break;
    case 6:
      await click("share");
      await choose("teacher","copy");
      await choose("partner","link");
      await click("apply");
      break;
    case 7:
      await click("share");
      await choose("audience",wrong?r.team:r.p);
      await choose("permission","edit");
      await click("apply");
      break;
    case 8:
      await folder(1);
      await row(-1);
      assert.equal(await pick("#md-ws-to").inputValue(),r.t);
      assert.ok((await pick("#md-removeAttach").innerText()).includes(r.file));
      if(wrong) {
        await click("owBcc");
        await fill("bcc",r.team);
      }
      await send();
      assert.equal(await page.evaluate(()=>projectStudio.current().sent),!wrong);
      break;
    case 9:
      await fill("to","");
      await click(wrong?"owCc":"owBcc");
      await fill(wrong?"cc":"bcc",r.people.join("; "));
      break;
    case 10:
      await row(0);
      await click("owArchive");
      await folder(4);
      await row(0);
      break;
    case 11:
      await click("flag");
      await pick('[data-md-day="'+r.due+'"]').click();
      break;
    case 12:
      await click("owForward");
      await fill("to",r.p);
      if(!wrong)await fill("body",r.messages[0].text);
      await send();
      break;
    case 13:
      await click("access");
      await pick('[data-md-access="'+r.p+'"]').click();
      break;
    case 14:
      await click("owReply");
      await fill("body","Hello "+r.partner+", could you please resend the missing attachment? Thanks.");
      await send();
      break;
  }
}
module.exports={solve:(p,i)=>perform(p,i,false),wrong:(p,i)=>perform(p,i,true),negatives:[1,5,7,8,9,12],shots:[0,5,8,13]};
