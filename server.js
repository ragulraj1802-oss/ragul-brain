// Jennifer v2 — zero-dependency Node. npm start. No API key.
const http=require('http'),crypto=require('crypto');
const store=require('./lib/store'),brain=require('./lib/brain'),{page}=require('./lib/page');
let data=store.load();
const sessions=new Set();
function hash(pw,salt){return crypto.scryptSync(pw,salt,32).toString('hex');}
function authed(req){const c=req.headers.cookie||'';const m=c.match(/nb=([a-f0-9]+)/);return m&&sessions.has(m[1]);}
function body(req){return new Promise(r=>{let b='';req.on('data',c=>b+=c);req.on('end',()=>r(b));});}
function send(res,code,type,text,headers){res.writeHead(code,Object.assign({'Content-Type':type},headers||{}));res.end(text);}
function json(res,obj){send(res,200,'application/json',JSON.stringify(obj));}
function login(res){const t=crypto.randomBytes(24).toString('hex');sessions.add(t);send(res,302,'text/html','',{Location:'/','Set-Cookie':'nb='+t+'; HttpOnly; Path=/; Max-Age=2592000'});}
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://x');
  try{
    if(url.pathname==='/healthz')return json(res,{ok:true,name:'Jennifer',brain:data.brain,learned:data.learned.length,apiKey:false});
    if(url.pathname==='/'&&req.method==='GET')return send(res,200,'text/html',page({passwordHash:data.passwordHash,authed:authed(req),brain:data.brain}));
    if(url.pathname==='/setup'&&req.method==='POST'){
      if(data.passwordHash)return send(res,400,'text/plain','already setup');
      const pw=new URLSearchParams(await body(req)).get('password')||'';
      if(pw.length<4)return send(res,400,'text/plain','password too short');
      data.salt=crypto.randomBytes(16).toString('hex');data.passwordHash=hash(pw,data.salt);
      brain.retrain(data);store.save(data);return login(res);
    }
    if(url.pathname==='/login'&&req.method==='POST'){
      const pw=new URLSearchParams(await body(req)).get('password')||'';
      if(data.passwordHash&&hash(pw,data.salt)===data.passwordHash)return login(res);
      return send(res,401,'text/html','<p>Password thappu da. <a href="/">Marubadiyum try pannu</a></p>');
    }
    if(url.pathname==='/logout'){return send(res,302,'text/html','',{Location:'/','Set-Cookie':'nb=; Path=/; Max-Age=0'});}
    if(!authed(req))return send(res,401,'application/json','{"error":"login"}');
    if(url.pathname==='/api/state')return json(res,{brain:data.brain,learned:data.learned,unknown:data.unknown,proposals:data.proposals,learningLog:data.learningLog,memories:data.memories,tasks:data.tasks,settings:data.settings,chat:data.chat});
    if(url.pathname==='/api/chat'&&req.method==='POST'){
      const {message}=JSON.parse(await body(req)||'{}');
      const out=brain.answer(data,String(message||''));
      data.chat.push({role:'user',text:String(message||''),at:new Date().toISOString()});
      data.chat.push({role:'bot',text:out.reply,at:new Date().toISOString()});
      if(data.chat.length>200)data.chat=data.chat.slice(-200);
      store.save(data);return json(res,{reply:out.reply,brain:data.brain});
    }
    if(url.pathname==='/api/retrain'&&req.method==='POST'){brain.retrain(data);store.save(data);return json(res,{ok:true,name:'Jennifer',brain:data.brain});}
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
const PORT=process.env.PORT||3000;
server.listen(PORT,()=>console.log('Jennifer running on port '+PORT+' — version '+data.brain.version+', learned '+data.learned.length+', no API key'));
