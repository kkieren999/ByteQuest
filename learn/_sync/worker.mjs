// The classroom site never receives a GitHub credential. The single encrypted
// integration credential is separate from the student files in GitHub.
const origin = "https://kkieren999.github.io";
const owner = "kkieren999", repo = owner + "/Ctrl-Academy-Progress";
const base = "https://api.github.com/repos/" + repo;
const encoder = new TextEncoder();
const toHex = a => [...new Uint8Array(a)].map(n=>n.toString(16).padStart(2,"0")).join("");
const digest = async s=>toHex(await crypto.subtle.digest("SHA-256",encoder.encode(s)));
const random = ()=>toHex(crypto.getRandomValues(new Uint8Array(32)));
const uuid = v=>typeof v==="string" && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(v);
const hex = v=>typeof v==="string" && /^[a-f0-9]{64}$/.test(v);
const cipher = (v,max)=>typeof v==="string"&&v.length>=40&&v.length<=max&&/^[a-zA-Z0-9+/]+={0,2}$/.test(v);
function check(ok,status=400){if(!ok)throw new Error(String(status))}
async function keyed(env,role,room){
 const k=await crypto.subtle.importKey("raw",encoder.encode(env.SYNC_KEY),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 return toHex(await crypto.subtle.sign("HMAC",k,encoder.encode(role+":"+room)))
}
async function vault(env,value,encrypt){
 const key=await crypto.subtle.importKey("raw",await crypto.subtle.digest("SHA-256",encoder.encode("connection:"+env.SYNC_KEY)), "AES-GCM",false,["encrypt","decrypt"]);
 if(encrypt){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const data=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,encoder.encode(value));
  return btoa(String.fromCharCode(...iv,...new Uint8Array(data)));
 }
 const blob=Uint8Array.from(atob(value),c=>c.charCodeAt(0));
 return new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:blob.slice(0,12)},key,blob.slice(12)))
}
// Only return fixed, safe setup messages. Never log the credential, GitHub
// response body or exception details, including if a proxy returns HTML.
const setupHelp = {
  FORMAT: "Paste the whole fine-grained token beginning with github_pat_. The teacher pairing key is used later in the dashboard.",
  SIGN_IN: "GitHub rejected this token. Check that the complete token was copied and that it has not expired or been revoked.",
  OWNER: "This token belongs to a different GitHub account. Sign in as kkieren999 and use a token from that account.",
  REPO_ACCESS: "GitHub can’t find kkieren999/Ctrl-Academy-Progress with this token. Open the repository link in step 1. If you see a 404, check the name and account or create the private repository. If it opens, edit the token’s Repository access and select Ctrl-Academy-Progress.",
  PRIVATE: "The repository is visible to other people. Make Ctrl-Academy-Progress private before connecting. No progress was written.",
  ARCHIVED: "Ctrl-Academy-Progress is archived. Unarchive the private progress repository before connecting.",
  READ: "GitHub refused to read the progress folder. Edit the fine-grained token, select only Ctrl-Academy-Progress and give Contents read and write access.",
  WRITE: "GitHub can see the repository but refused a write. Set Contents to Read and write for Ctrl-Academy-Progress. If it already has that permission, check the default branch rules.",
  BRANCH: "GitHub couldn’t create the progress file. If the repository is empty, add a README on GitHub to initialise the main branch. Otherwise check branch rules and try again.",
  BUSY: "GitHub asked the service to slow down. Wait a few minutes before trying again with the same token.",
  UPSTREAM: "The setup service could not reach GitHub. Try again later with the same token.",
  STORAGE: "The setup service could not save the connection. Keep your existing token and report the error code.",
  SERVICE: "The setup service is unavailable. Keep your existing token and report the error code.",
};
function problem(code,status=502){
  const error=new Error(String(status));
  error.setupCode=code;
  throw error;
}
async function github(token,url,body){
 const stage=body?"WRITE":url===base?"REPO_ACCESS":url.endsWith("/user")?"SIGN_IN":"READ";
 let res;
 try {
   res=await fetch(url,{method:body?"PUT":"GET",redirect:"error",headers:{
     "Accept":"application/vnd.github+json","Authorization":"Bearer "+token,"User-Agent":"Ctrl-Academy-Progress",
     "Content-Type":"application/json","X-GitHub-Api-Version":"2022-11-28","Cache-Control":"no-cache"
   },body:body?JSON.stringify(body):undefined});
 }catch{problem("UPSTREAM")}
 if(res.status===404&&stage==="READ")return null;
 if(res.status===401)problem("SIGN_IN");
 if(res.status===409||res.status===422)problem("BRANCH",409);
 if(res.status===429||res.status===403&&(res.headers.get("x-ratelimit-remaining")==="0"||res.headers.has("retry-after")))problem("BUSY",429);
 if(res.status>=500)problem("UPSTREAM");
 if(!res.ok)problem(stage);
 try{return await res.json()}catch{problem("UPSTREAM")}
}
async function privateRepo(token){
 const info=await github(token,base);
 if(info?.full_name?.toLowerCase()!==repo.toLowerCase())problem("REPO_ACCESS");
 if(info.private!==true)problem("PRIVATE");
 if(info.archived)problem("ARCHIVED");
 return info;
}
const path=name=>base+"/contents/progress/"+name;
async function get(token,name){
 const file=await github(token,path(name));if(!file)return null;
 check(file.encoding==="base64",502);
 return {sha:file.sha,data:JSON.parse(atob(file.content))}
}
async function put(token,name,data,sha){
 const result=await github(token,path(name),{message:"Update encrypted classroom progress",content:btoa(JSON.stringify(data)),...(sha?{sha}:{})});
 check(result?.content?.sha,502);return {sha:result.content.sha}
}
async function connect(env,token){
 if(typeof token!=="string"||!/^github_pat_[a-zA-Z0-9_]{35,255}$/.test(token))problem("FORMAT",400);
 const user=await github(token,"https://api.github.com/user");
 if(user?.login?.toLowerCase()!==owner)problem("OWNER",403);
 const info=await privateRepo(token);
 let file;
 try{file=await github(token,path("README.md"))}
 catch(e){
   // An empty repository can report a conflict until its first commit.
   // The create request does not include a SHA and cannot overwrite a file.
   if(info.size!==0||e.setupCode!=="BRANCH")throw e;
 }
 const note=btoa("# Ctrl Academy progress\n\nPrivate classroom storage. Leave this repository private. Class and agent identifiers are random. Entries contain encrypted login tickets, practice saves and teacher reports. Deleting a file does not remove Git history.\n");
 if(!file)check((await github(token,path("README.md"),{message:"Set up the private progress folder",content:note}))?.content?.sha,502);
 else {
  // Check write access on rotation without replacing a teacher's README.
  await put(token,"connection.json",{verified:new Date().toISOString()},(await get(token,"connection.json"))?.sha);
 }
 const pairing=random();
 try{await env.DB.prepare("INSERT INTO connection(id,sealed,pairing_hash) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET sealed=excluded.sealed,pairing_hash=excluded.pairing_hash").bind(await vault(env,token,true),await digest(pairing)).run()}catch{problem("STORAGE")}
 return {pairing}
}
async function run(action,data,env){
 check(env.SYNC_KEY?.length>=48&&env.DB,503);
 if(action==="connect")return connect(env,data.token);
 const {room,key}=data;
 check(uuid(room)&&hex(key),403);
 const cfg=await env.DB.prepare("SELECT sealed,pairing_hash FROM connection WHERE id=1").first();
 check(cfg,503);
 const admin=await keyed(env,"teacher",room),invite=await keyed(env,"class",room);
 if(action==="pair"){
  check(await digest(key)===cfg.pairing_hash,403);
  return {admin,invite}
 }
 const learner=action==="open"||action==="write";
 check(learner?key===invite:key===admin,403);
 const token=await vault(env,cfg.sealed,false);
 // A repo made public or transferred by mistake must never get new uploads.
 await privateRepo(token);
 const file=room+"/class.json";
 const manifest=await get(token,file);
 if(action==="publish"){
  const {revision,agents}=data;
  check(Array.isArray(agents)&&agents.length<=100&&Number.isSafeInteger(revision)&&revision>=1);
  const clean=agents.map(({id,hash,ticket})=>{
    check(uuid(id)&&hex(hash)&&cipher(ticket,4096));
    return {id,hash,ticket}
  });
  check(new Set(clean.map(a=>a.hash)).size===clean.length && new Set(clean.map(a=>a.id)).size===clean.length);
  if(manifest&&manifest.data.version===data.version)return {sha:manifest.sha};
  check(hex(data.version));
  check((manifest?.sha||null)===data.sha&&(!manifest||manifest.data.revision<=revision),409);
  return put(token,file,{revision,agents:clean,version:data.version},manifest?.sha)
 }
 check(manifest,404);
 const members=manifest.data.agents;
 const entry=id=>room+"/"+id+".json";
 if(action==="reports"){
  check(Array.isArray(data.ids)&&data.ids.length<=20&&data.ids.every(id=>members.some(a=>a.id===id)));
  const reports={};
  for(let i=0;i<data.ids.length;i+=4)await Promise.all(data.ids.slice(i,i+4).map(async id=>{
    const save=await get(token,entry(id));
    if(save)reports[id]=save.data.report;
  }));
  return {reports,sha:manifest.sha}
 }
 check(learner&&hex(data.proof),403);
 const hash=await digest(data.proof);
 const agent=members.find(a=>a.hash===hash);
 check(agent,403);
 const name=entry(agent.id);
 if(action==="open"){
   const current=await get(token,name);
   return {ticket:agent.ticket,sha:current?.sha||null,encrypted:current?.data.encrypted||null}
 }
 check(data.id===agent.id,403);
 const {sha,encrypted,report}=data;
 check(sha===null||typeof sha==="string"&&/^[0-9a-f]{40}$/.test(sha));
 check(cipher(encrypted,360000)&&cipher(report,2048));
 return put(token,name,{encrypted,report},sha)
}
const actions=["connect","pair","publish","reports","open","write"];
export default {
 async fetch(req,env){
 const url=new URL(req.url),site=url.origin, action=url.pathname.slice(1);
 const headers={"Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Vary":"Origin"};
 if(req.method==="GET"&&!action){
  headers["Content-Type"]="text/html; charset=utf-8";
  headers["Content-Security-Policy"]="default-src 'none'; connect-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
  return new Response(setup,{headers})
 }
 const respond=(json,status=200)=>Response.json(json,{status,headers});
 if(!actions.includes(action))return respond({},404);
 const allowed=action==="connect"?site:origin;
 if(req.headers.get("origin")!==allowed)return respond({},403);
 headers["Access-Control-Allow-Origin"]=allowed;
 headers["Access-Control-Allow-Methods"]="POST, OPTIONS";
 headers["Access-Control-Allow-Headers"]="Content-Type";
 headers["Access-Control-Max-Age"]="600";
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 try{
  check(req.method==="POST"&&req.headers.get("content-type")==="application/json",405);
  check(Number(req.headers.get("content-length")||0)<=460000,413);
  const raw=await req.text();check(raw.length<=460000,413);
  const data=JSON.parse(raw);check(data&&typeof data==="object");
  return respond(await run(action,data,env));
 }catch(e){
   const status=Number(e.message);
   const json={ok:false};
   if(action==="connect"){
     json.code=Object.hasOwn(setupHelp,e.setupCode)?e.setupCode:"SERVICE";
     json.message=setupHelp[json.code];
     console.warn("Class connection check failed",json.code);
   }
   return respond(json,[400,403,404,405,409,413,429,502,503].includes(status)?status:502)
 }
 }
};

const setup=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Connect class sync · Ctrl Academy</title>
<style>
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at top right,#dceaff,transparent 58%),#f3f3fc;font:16px/1.54 system-ui,sans-serif;color:#222044;min-height:100vh;padding:clamp(16px,6vw,72px) 16px}
main{margin:auto;max-width:720px;border:1px solid #dedff1;box-shadow:0 15px 60px #34276513;border-radius:26px;background:white;overflow:hidden}
header{padding:30px clamp(20px,5vw,44px);background:radial-gradient(circle at right center,#8558ff,transparent 60%),#3920ac;color:white}
header div{font-weight:850;display:flex;align-items:center;gap:10px}header span{display:grid;place-items:center;background:#ffffff24;color:#acffdf;width:36px;height:36px;border-radius:10px;font-size:24px}
h1{font-size:clamp(28px,5vw,38px);letter-spacing:-1.3px;line-height:1.15;margin:20px 0 8px}p{margin:8px 0 16px}
header p{margin:0;color:#e9e7ff}
section{padding:26px clamp(18px,5vw,44px) 34px}
a{color:#5231c5;font-weight:700}strong{overflow-wrap:anywhere}ol{padding:0;list-style:none;counter-reset:steps;margin:0}li{padding:0 0 20px 42px;position:relative}li:before{counter-increment:steps;content:counter(steps);position:absolute;top:0;left:0;background:#ede8ff;color:#5033bc;font-weight:800;border-radius:50%;width:30px;height:30px;display:grid;place-items:center}
input,button{font:inherit;border-radius:12px;width:100%;padding:13px;margin:6px 0 12px}input{border:2px solid #d9daed}button{cursor:pointer;color:white;border:0;box-shadow:0 4px #402097;background:#653ee2;font-weight:750}button:disabled{opacity:.6}small{display:block;font-size:14px;color:#605d79}#msg{color:#a12245;font-weight:650}h2{margin-top:0}#key{background:#f4f3ff}
</style></head>
<body><main><header><div><span>↵</span> Ctrl Academy</div><h1>Connect class autosave</h1><p>Teacher setup for the owner of kkieren999/Ctrl-Academy-Progress</p></header>
<section id="instructions"><ol>
<li>Confirm <a href="https://github.com/kkieren999/Ctrl-Academy-Progress" target="_blank" rel="noreferrer">Ctrl-Academy-Progress</a> opens and has the <strong>Private</strong> badge. If the link gives a 404, sign in as kkieren999 and <a href="https://github.com/new?name=Ctrl-Academy-Progress&amp;visibility=private" target="_blank" rel="noreferrer">create the repository</a>. Select <strong>Private</strong> and turn on <strong>Add README</strong>.</li>
<li><a href="https://github.com/settings/personal-access-tokens" target="_blank" rel="noreferrer">Edit your existing token</a> or <a href="https://github.com/settings/personal-access-tokens/new?name=Ctrl+Academy+class+sync&amp;expires_in=90&amp;contents=write" target="_blank" rel="noreferrer">create a fine-grained token</a>. Choose <strong>Only select repositories</strong> and select <strong>Ctrl-Academy-Progress</strong> only. Set <strong>Contents</strong> to <strong>Read and write</strong>. Leave the required Metadata permission at read-only. Generate the token.</li>
<li>Paste the token below. This service checks ownership and privacy, tests writing to the progress folder and encrypts the connection credential. Keep it out of chat, classroom files and GitHub Pages.</li>
</ol>
<form><label for="token"><b>Fine-grained GitHub token</b></label><input id="token" required type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…"><button id="start">Connect private repository</button></form><p id="msg" role="alert"></p>
<small>Use this page again when the token expires. Reconnecting replaces the pairing key for new classes. Existing class links keep working.</small></section>
<section id="done" hidden><h2>Private folder connected</h2><p>Keep this pairing key private. Copy it now, then open <a href="https://kkieren999.github.io/Ctrl-Academy/" target="_blank" rel="noreferrer">Ctrl Academy</a>. In the teacher dashboard, select a class and choose <strong>Connect autosave</strong>. Enter this key and share the resulting class link with students.</p>
<label for="key"><b>Teacher pairing key</b></label><input id="key" type="password" readonly autocomplete="off"><button id="copy">Copy pairing key</button><button id="reveal">Show pairing key</button><small>The key is shown once. It can connect more classes. Never share it with students.</small></section>
</main><script>
const by=id=>document.getElementById(id);
document.querySelector("form").onsubmit=async e=>{
 e.preventDefault();by("start").disabled=true;by("msg").textContent="Checking private repository…";
 try{
  const body=JSON.stringify({token:by("token").value.trim()});by("token").value="";
  const r=await fetch("/connect",{method:"POST",headers:{"Content-Type":"application/json"},body,credentials:"omit",redirect:"error"});
  const result=await r.json();
  if(!r.ok){
   by("msg").textContent=result.code&&result.message?result.message+" ("+result.code+")":"Setup request blocked. Open this page in a new tab and try again. (REQUEST)";
   return;
  }
  const {pairing}=result;if(!pairing)throw new Error();
  by("key").value=pairing;by("instructions").hidden=true;by("done").hidden=false;
 }catch{by("msg").textContent="Your browser couldn’t reach the connection service. Open the setup link directly and check your network. (NETWORK)"}
 finally{by("start").disabled=false}
};
by("copy").onclick=async()=>{try{await navigator.clipboard.writeText(by("key").value);by("copy").textContent="Copied"}catch{by("key").type="text";by("key").select()}};
by("reveal").onclick=()=>{const key=by("key");key.type=key.type==="password"?"text":"password";by("reveal").textContent=key.type==="text"?"Hide pairing key":"Show pairing key"};
window.addEventListener("pagehide",()=>{by("key").value="";by("token").value=""});
</script></body></html>`;
