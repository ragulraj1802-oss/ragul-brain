// Jennifer v7 EXTREME — zero-dependency Node. npm start. No API key.
const http=require('http'),crypto=require('crypto');
const store=require('./lib/store'),brain=require('./lib/brain'),{page}=require('./lib/page');
let data=store.load();
const sessions=new Set();
function hash(pw,salt){return crypto.scryptSync(pw,salt,32).toString('hex');}
// Permanent owner password: OWNER_PASSWORD_HASH env = "salt:hash" (hex). When set it is FINAL:
// no create-password screen, login checks env only, data.json reset can never change it.
const ENV_HASH=(process.env.OWNER_PASSWORD_HASH||'').trim();
const envParts=ENV_HASH.match(/^([a-f0-9]{32,}):([a-f0-9]{64})$/i);
const PERMANENT=!!ENV_HASH;
if(PERMANENT&&!envParts)console.log('WARNING: OWNER_PASSWORD_HASH format thappu (salt:hash venum) — login block aagum, setup-um varadhu.');
function verifyEnv(pw){
  if(!envParts)return false;
  const got=Buffer.from(hash(pw,envParts[1]),'hex'), want=Buffer.from(envParts[2],'hex');
  return got.length===want.length&&crypto.timingSafeEqual(got,want);
}
function verifyData(pw){
  if(!data.passwordHash||!data.salt)return false;
  const got=Buffer.from(hash(pw,data.salt),'hex'), want=Buffer.from(data.passwordHash,'hex');
  return got.length===want.length&&crypto.timingSafeEqual(got,want);
}
function authed(req){const c=req.headers.cookie||'';const m=c.match(/nb=([a-f0-9]+)/);return m&&sessions.has(m[1]);}
function body(req){return new Promise(r=>{let b='';req.on('data',c=>b+=c);req.on('end',()=>r(b));});}
function send(res,code,type,text,headers){res.writeHead(code,Object.assign({'Content-Type':type},headers||{}));res.end(text);}
function json(res,obj){send(res,200,'application/json',JSON.stringify(obj));}
function login(res){const t=crypto.randomBytes(24).toString('hex');sessions.add(t);send(res,302,'text/html','',{Location:'/','Set-Cookie':'nb='+t+'; HttpOnly; Path=/; Max-Age=2592000'});}
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://x');
  try{
    if(url.pathname==='/healthz')return json(res,{ok:true,name:'Jennifer',brain:data.brain,learned:data.learned.length,apiKey:false,permanentPassword:PERMANENT});
    if(url.pathname==='/'&&req.method==='GET')return send(res,200,'text/html',page({passwordHash:PERMANENT?'env':data.passwordHash,permanent:PERMANENT,authed:authed(req),brain:data.brain}));
    if(url.pathname==='/setup'&&req.method==='POST'){
      if(PERMANENT)return send(res,403,'text/plain','permanent password already set');
      if(data.passwordHash)return send(res,400,'text/plain','already setup');
      const pw=new URLSearchParams(await body(req)).get('password')||'';
      if(pw.length<4)return send(res,400,'text/plain','password too short');
      data.salt=crypto.randomBytes(16).toString('hex');data.passwordHash=hash(pw,data.salt);
      brain.retrain(data);store.save(data);
      const t=crypto.randomBytes(24).toString('hex');sessions.add(t);
      // Show the hash ONCE so Ragul can paste it in Render Environment as OWNER_PASSWORD_HASH.
      // After that env value is set + redeploy, this password is final forever. Never send it in chat.
      const envValue=data.salt+':'+data.passwordHash;
      return send(res,200,'text/html','<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        +'<body style="font-family:system-ui;background:#0b1220;color:#e8eef7;padding:20px;max-width:640px;margin:auto">'
        +'<h1>🧠 Jennifer</h1><p>Password create aachu Ragul. Idhu dhaan final password aaganum na, keela irukura value-a <b>oru thadava mattum</b> kaaturen — copy panni Render &gt; Environment-la <b>OWNER_PASSWORD_HASH</b> nu paste panni save pannu, aprm redeploy aagum. Adhuku aprm indha password mattum dhaan eppodhum open pannum, data reset aanalum maaradhu.</p>'
        +'<p style="color:#fbbf24">Indha value-a chat-la yaarkittayum anuppadha.</p>'
        +'<textarea readonly rows="3" style="width:100%;padding:12px;border-radius:10px" onclick="this.select()">'+envValue+'</textarea>'
        +'<p><a href="/" style="color:#7ee2a0;font-weight:700">Jennifer open pannu →</a></p></body>',
        {'Set-Cookie':'nb='+t+'; HttpOnly; Path=/; Max-Age=2592000','Cache-Control':'no-store'});
    }
    if(url.pathname==='/login'&&req.method==='POST'){
      const pw=new URLSearchParams(await body(req)).get('password')||'';
      if(PERMANENT?verifyEnv(pw):verifyData(pw))return login(res);
      return send(res,401,'text/html','<p>Password thappu da. <a href="/">Marubadiyum try pannu</a></p>');
    }
    if(url.pathname==='/logout'){return send(res,302,'text/html','',{Location:'/','Set-Cookie':'nb=; Path=/; Max-Age=0'});}
    if(!authed(req))return send(res,401,'application/json','{"error":"login"}');
    if(url.pathname==='/api/state')return json(res,{brain:data.brain,learned:data.learned,unknown:data.unknown,proposals:data.proposals,learningLog:data.learningLog,memories:data.memories,tasks:data.tasks,settings:data.settings,chat:data.chat,training:data.training||{}});
    if(url.pathname==='/api/chat'&&req.method==='POST'){
      const {message}=JSON.parse(await body(req)||'{}');
      const out=await brain.answer(data,String(message||''));
      data.chat.push({role:'user',text:String(message||''),at:new Date().toISOString()});
      data.chat.push({role:'bot',text:out.reply,at:new Date().toISOString()});
      if(data.chat.length>200)data.chat=data.chat.slice(-200);
      store.save(data);return json(res,{reply:out.reply,brain:data.brain});
    }
    if(url.pathname==='/api/retrain'&&req.method==='POST'){brain.selfTrain(data,'UI button');store.save(data);return json(res,{ok:true,name:'Jennifer',brain:data.brain});}
    if(url.pathname==='/api/proposal'&&req.method==='POST'){
      const {id,approve}=JSON.parse(await body(req)||'{}');
      const p=data.proposals.find(x=>x.id===id);
      if(!p)return send(res,404,'application/json','{"error":"not found"}');
      p.status=approve?'approved':'rejected';
      if(approve){data.settings[p.setting]=p.value;brain.retrain(data);}
      store.save(data);return json(res,{ok:true,proposal:p,settings:data.settings});
    }
    return send(res,404,'text/plain','not found');
  }catch(e){return send(res,500,'application/json',JSON.stringify({error:String(e.message||e)}));}
});
// Periodic self-training + self-study: retrains hourly and studies one interest topic
// (civil/python/AI, rate-limited inside brain, only while server is awake).
setInterval(async()=>{try{brain.selfTrain(data,'1 hour timer');await brain.selfStudyOnce(data);store.save(data);}catch(e){}},3600e3).unref();
const PORT=process.env.PORT||3000;
server.listen(PORT,()=>console.log('Jennifer running on port '+PORT+' — version '+data.brain.version+', learned '+data.learned.length+', no API key'));
