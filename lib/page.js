function page(state){
  const setup=!state.passwordHash;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Jennifer — Ragul-oda Sondha AI</title><style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;background:#0b1220;color:#e8eef7}
header{display:flex;align-items:center;gap:10px;padding:12px 16px;background:#111c30;position:sticky;top:0;z-index:2}
header h1{font-size:20px;margin:0}.sub{font-size:12px;color:#9fb3c8}.badge{background:#17351f;color:#7ee2a0;border-radius:999px;padding:4px 10px;font-size:12px}
button{background:#2563eb;color:#fff;border:0;border-radius:10px;padding:10px 16px;font-weight:700;cursor:pointer}
button.ghost{background:#1e2c44}button.small{padding:6px 10px;font-size:13px}
#wrap{display:flex;max-width:1100px;margin:0 auto}main{flex:1;padding:16px;min-width:0}
aside{width:320px;padding:16px;border-left:1px solid #22314d;display:none}aside.open{display:block}
@media(min-width:850px){aside{display:block}}
.msg{max-width:82%;padding:11px 14px;border-radius:16px;margin:8px 0;white-space:pre-wrap;line-height:1.45}
.me{background:#2563eb;margin-left:auto}.bot{background:#1a2942}
#bar{display:flex;gap:8px;padding:12px 16px;position:sticky;bottom:0;background:#0b1220}
#inp{flex:1;padding:13px;border-radius:12px;border:1px solid #2b3d5c;background:#111c30;color:#fff;font-size:16px;font-family:inherit;resize:none;max-height:140px}
.card{background:#111c30;border:1px solid #22314d;border-radius:14px;padding:14px;margin:0 0 14px}
.card h3{margin:0 0 8px;font-size:15px}.small{font-size:13px;color:#b8c7da;line-height:1.5}
input.pw{width:100%;padding:13px;border-radius:12px;border:1px solid #2b3d5c;background:#0b1220;color:#fff;margin:8px 0 14px;font-size:16px}
.center{max-width:420px;margin:12vh auto;padding:20px}
</style></head><body>
${setup?`<div class="center"><div class="card"><h1>🧠 Jennifer</h1><p class="small">Naan Jennifer, Ragul-oda sondha AI. API key illa, ellame un control. First un password create pannu. Adhu dhaan final password — create panna aprm varra value-a Render Environment-la OWNER_PASSWORD_HASH nu paste panna, eppodhum adhe password dhaan open pannum.</p>
<form method="POST" action="/setup"><input class="pw" type="password" name="password" required minlength="4" placeholder="Password create pannu"><button style="width:100%">Start pannu</button></form></div></div>`:
state.authed?`
<header><div style="font-size:30px">🧠</div><div style="flex:1"><h1>Jennifer</h1><div class="sub">Un sondha AI • API key illa • un control • v7 EXTREME own-brain • conversation + self-study</div></div>
<span class="badge" id="ver">Jennifer v${state.brain.version}</span>
<button class="ghost small" onclick="document.querySelector('aside').classList.toggle('open')">☰</button>
<form method="POST" action="/logout"><button class="ghost small">Logout</button></form></header>
<div id="wrap"><main><div id="chat"></div></main>
<aside>
<div class="card"><h3>🧠 Brain status</h3><div class="small" id="status"></div>
<button class="small" style="margin-top:10px" onclick="act('/api/retrain')">Retrain pannu</button></div>
<div class="card"><h3>🎓 Self-training</h3><div class="small" id="training"></div></div>
<div class="card"><h3>⬆️ Self-upgrade proposals</h3><div class="small">Naan create panna proposals. Nee Approve panna dhaan apply aagum.</div><div id="props"></div></div>
<div class="card"><h3>📚 Kathukittadhu</h3><div class="small" id="learned"></div></div>
<div class="card"><h3>❓ Theriyaadha kelvigal</h3><div class="small" id="unknown"></div></div>
<div class="card"><h3>📝 Learning log</h3><div class="small" id="log"></div></div>
</aside></div>
<div id="bar"><textarea id="inp" rows="2" placeholder="Pesu da... illa padichu sollu concrete nu sollu, naane padichu varen" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();send();}"></textarea><button onclick="send()">Send</button></div>
<script>
const chat=document.getElementById('chat');
function add(t,me){const d=document.createElement('div');d.className='msg '+(me?'me':'bot');d.textContent=t;chat.appendChild(d);window.scrollTo(0,document.body.scrollHeight);return d;}
async function refresh(){
 const s=await (await fetch('/api/state')).json();
 document.getElementById('ver').textContent='Jennifer v'+s.brain.version;
 document.getElementById('status').innerHTML='Version '+s.brain.version+'<br>Learned: '+s.learned.length+' kelvi-badhil<br>Words: '+(s.brain.indexWords||0)+'<br>Retrains: '+(s.brain.retrains||0)+'<br>Memories: '+s.memories.length+' • Tasks: '+s.tasks.filter(t=>!t.done).length+' pending';
 const tr=s.training||{};
 document.getElementById('training').innerHTML='Chats: '+(tr.chats||0)+' • Self-trains: '+(tr.selfTrains||0)+'<br>Auto-learned: '+(tr.autoLearned||0)+' • Corrections: '+(tr.corrections||0)+'<br>Feedback good/bad: '+(tr.feedbackGood||0)+'/'+(tr.feedbackBad||0)+'<br>Last self-train: '+(tr.lastSelfTrain?new Date(tr.lastSelfTrain).toLocaleString():'innum illa')+'<br>Naane padichadhu: '+(tr.studied||0)+' topic'+((tr.studyLog&&tr.studyLog.length)?' — last: '+esc(tr.studyLog[tr.studyLog.length-1].topic):'')+'<br>Safe knowledge naane auto-upgrade pannikuren, code-na un approval dhaan.';
 document.getElementById('learned').innerHTML=s.learned.slice(-8).map(l=>'• '+esc(l.q)+' => '+esc(l.a)).join('<br>')||'Innum illa. teach: kelvi => badhil';
 document.getElementById('unknown').innerHTML=s.unknown.slice(-8).map(u=>'• '+esc(u)).join('<br>')||'Illa';
 document.getElementById('log').innerHTML=s.learningLog.slice(-8).reverse().map(l=>'• '+esc(l.text)).join('<br>')||'Illa';
 document.getElementById('props').innerHTML=s.proposals.filter(p=>p.status==='pending').map(p=>
  '<div style="margin-top:10px"><b>'+esc(p.title)+'</b> <span class="small">['+esc(p.kind||'feature')+' — approval venum]</span><div class="small">'+esc(p.desc)+'</div>'+
  '<button class="small" onclick="prop(\\''+p.id+'\\',true)">Approve</button> <button class="small ghost" onclick="prop(\\''+p.id+'\\',false)">Reject</button></div>').join('')||'<div class="small" style="margin-top:8px">Pending proposal illa.</div>';
 return s;
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
async function prop(id,ok){await fetch('/api/proposal',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,approve:ok})});refresh();}
async function act(u){await fetch(u,{method:'POST'});refresh();}
async function send(){
 const inp=document.getElementById('inp');const t=inp.value.trim();if(!t)return;inp.value='';add(t,true);
 const wait=add('...',false);
 const r=await (await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:t})})).json();
 wait.textContent=r.reply;refresh();
}
(async()=>{const s=await refresh();
 if(!s.chat.length)add('Vanakkam Ragul! Naan Jennifer, un sondha AI. Enakku API key illa, ellame un control. Nee solli kudukka kudukka naane kathukittu upgrade aaguven. "help" nu sollu.',false);
 else s.chat.slice(-30).forEach(c=>add(c.text,c.role==='user'));
})();
</script>`:
`<div class="center"><div class="card"><h1>🧠 Jennifer</h1><p class="small">Password podu da.</p>
<form method="POST" action="/login"><input class="pw" type="password" name="password" required placeholder="Password"><button style="width:100%">Login</button></form></div></div>`}
</body></html>`;
}
module.exports={page};
