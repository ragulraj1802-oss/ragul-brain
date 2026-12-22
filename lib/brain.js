// New Brain v1 — own small brain. No external AI, no API key.
// Intent matching + learned Q&A similarity + memory. Learns from Ragul.
const STOP = new Set(['da','di','enna','en','un','nee','naan','a','the','is','to','ku','la','um','aa','ya','oru','idhu','adhu','epdi','eppadi','sollu','pannu']);
function norm(s){return String(s||'').toLowerCase().replace(/[?!.,;:'"()]/g,' ').replace(/\s+/g,' ').trim();}
function tokens(s){return norm(s).split(' ').filter(w=>w && !STOP.has(w));}
function similarity(a,b){
  const A=new Set(tokens(a)), B=new Set(tokens(b));
  if(!A.size||!B.size) return 0;
  let hit=0; for(const w of A) if(B.has(w)) hit++;
  return hit/Math.max(A.size,B.size);
}
function nowStr(){
  return new Date().toLocaleString('en-GB',{timeZone:'Asia/Dubai',weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true});
}
const HELP = [
  'Enakku ipdi solli kodu da:',
  '• teach: kelvi => badhil  (naan kathukkuven)',
  '• correct: kelvi => sariyaana badhil',
  '• remember: vishayam   • memories',
  '• task: velai naalaikku  • tasks  • done 1',
  '• good / bad  (en last reply-ku feedback)',
  '• learned  (enna kathukitten nu kaatuven)',
  '• upgrade  (en self-upgrade proposals kaatuven)',
].join('\n');

function retrain(data){
  // Rebuild brain index from learning data; version grows with learning.
  data.brain = data.brain || {};
  data.brain.retrains = (data.brain.retrains||0)+1;
  data.brain.lastRetrain = new Date().toISOString();
  data.brain.learnedCount = data.learned.length;
  data.brain.version = '1.' + Math.floor(data.learned.length/5) + '.' + (data.learned.length%5);
  data.brain.indexWords = [...new Set(data.learned.flatMap(l=>tokens(l.q)))].length;
  logLearn(data,'retrain','Brain retrain aachu. Version '+data.brain.version+', learned '+data.learned.length);
  generateProposals(data);
  return data.brain;
}
function logLearn(data,type,text){
  data.learningLog = data.learningLog||[];
  data.learningLog.push({at:new Date().toISOString(),type,text});
  if(data.learningLog.length>300) data.learningLog=data.learningLog.slice(-300);
}
function generateProposals(data){
  data.proposals = data.proposals||[];
  const has = t => data.proposals.some(p=>p.title===t);
  const unknown = (data.unknown||[]).length;
  const add=(title,desc,setting,value)=>{
    if(!has(title)) data.proposals.push({id:Date.now()+Math.random().toString(36).slice(2,6),title,desc,setting,value,status:'pending',at:new Date().toISOString()});
  };
  if(data.learned.length>=3) add('Auto-learn mode','Nee teach pandra ellaathayum naane brain-la save panni retrain pannikuren.','autoLearn',true);
  if(unknown>=2) add('Unknown kelvi collect panna','Theriyaadha kelvigala collect panni, nee teach panna easy-aa kaatren.','collectUnknown',true);
  if(data.memories.length>=2) add('Memory recall strong panna','Chat-la un memories-a nyabagam vechu reply-la use pannuven.','memoryRecall',true);
  if(data.tasks.length>=1) add('Task reminder style','Pending tasks-a chat start-la nyabaga paduthuven.','taskReminders',true);
  add('Tanglish style strong panna','Innum natural Tanglish-la, short-aa pesuven.','tanglishStyle',true);
}
function teach(data,q,a,source){
  q=String(q).trim(); a=String(a).trim();
  if(!q||!a) return null;
  const ex=data.learned.find(l=>norm(l.q)===norm(q));
  if(ex){ ex.a=a; ex.updated=new Date().toISOString(); ex.source=source||'teach'; }
  else data.learned.push({q,a,source:source||'teach',at:new Date().toISOString(),uses:0,score:0});
  data.unknown=(data.unknown||[]).filter(u=>norm(u)!==norm(q));
  logLearn(data,'teach','Kathukitten: "'+q+'" => "'+a+'"');
  retrain(data);
  return ex?'update':'new';
}
function answer(data,message){
  const msg=String(message||'').trim();
  const low=norm(msg);
  data.settings=data.settings||{};

  let m;
  if(m=msg.match(/^(teach|correct|solli kodu)\s*:\s*(.+?)\s*=>\s*(.+)$/i)){
    const kind=teach(data,m[2],m[3],m[1].toLowerCase());
    return {reply:(kind==='update'?'Sari panniten da, update aachu.':'Kathukitten da!')+' Ippo en brain version '+data.brain.version+'. Adhe kelvi marubadiyum kelu, badhil solven.'};
  }
  if(m=msg.match(/^remember\s*:\s*(.+)$/i)){
    data.memories.push({text:m[1].trim(),at:new Date().toISOString()});
    logLearn(data,'memory','Memory save: '+m[1].trim()); generateProposals(data);
    return {reply:'Nyabagam vechitten da: '+m[1].trim()};
  }
  if(/^(memories|memory|nyabagam)$/.test(low)){
    return {reply:data.memories.length?('Un memories:\n'+data.memories.map((x,i)=>(i+1)+'. '+x.text).join('\n')):'Innum memory illa da. remember: nu solli kodu.'};
  }
  if(m=msg.match(/^task\s*:\s*(.+)$/i)){
    let text=m[1].trim(), due=null;
    if(/naalaikku|tomorrow/i.test(text)){const d=new Date(Date.now()+864e5);due=d.toISOString().slice(0,10);text=text.replace(/naalaikku|tomorrow/i,'').trim();}
    else if(/innikku|today/i.test(text)){due=new Date().toISOString().slice(0,10);text=text.replace(/innikku|today/i,'').trim();}
    data.tasks.push({text,due,done:false,at:new Date().toISOString()});
    generateProposals(data);
    return {reply:'Task add panniten da: '+text+(due?' ('+due+')':'')};
  }
  if(/^(tasks|velai|pending)$/.test(low)){
    const p=data.tasks.filter(t=>!t.done);
    return {reply:p.length?('Pending tasks:\n'+p.map((t,i)=>(i+1)+'. '+t.text+(t.due?' — '+t.due:'')).join('\n')):'Pending task illa da.'};
  }
  if(m=low.match(/^done\s+(\d+)$/)){
    const p=data.tasks.filter(t=>!t.done); const t=p[Number(m[1])-1];
    if(t){t.done=true;return{reply:'Mudinjudhu da: '+t.text};}
    return {reply:'Andha task number illa da.'};
  }
  if(/^(good|super|correct|semma|nalla irukku)$/.test(low)){
    const last=[...data.learned].sort((a,b)=>(b.lastUsed||'').localeCompare(a.lastUsed||''))[0];
    if(last){last.score=(last.score||0)+1;logLearn(data,'feedback','Good feedback: '+last.q);}
    return {reply:'Thanks da! Innum nalla kathukkuven.'};
  }
  if(/^(bad|wrong|thappu|seri illa)$/.test(low)){
    const last=[...data.learned].sort((a,b)=>(b.lastUsed||'').localeCompare(a.lastUsed||''))[0];
    if(last){last.score=(last.score||0)-1;logLearn(data,'feedback','Bad feedback: '+last.q);}
    return {reply:'Sorry da. correct: kelvi => sariyaana badhil nu solli kodu, fix pannikuren.'};
  }
  if(/^(help|enna panna mudiyum|commands)$/.test(low)) return {reply:HELP};
  if(/^(learned|enna kathukitta|kathukittadhu)$/.test(low)){
    return {reply:'Brain version '+((data.brain||{}).version||'1.0.0')+'\nKathukittadhu '+data.learned.length+' kelvi-badhil:\n'+(data.learned.slice(-10).map((l,i)=>(i+1)+'. '+l.q+' => '+l.a).join('\n')||'innum illa')};
  }
  if(/^(upgrade|upgrades|self upgrade|proposals)$/.test(low)){
    generateProposals(data);
    const p=data.proposals.filter(x=>x.status==='pending');
    return {reply:p.length?('En self-upgrade proposals (side panel-la Approve pannu):\n'+p.map((x,i)=>(i+1)+'. '+x.title+' — '+x.desc).join('\n')):'Pending upgrade proposal illa da. Innum teach pannu, pudhu proposal create pannuven.'};
  }
  if(/^(retrain|upgrade pannu|kathukko)$/.test(low)){
    retrain(data);
    return {reply:'Retrain panniten da. Brain version '+data.brain.version+', learned '+data.learned.length+', words '+data.brain.indexWords+'.'};
  }
  // Learned Q&A similarity — the own brain core
  let best=null,bestScore=0;
  for(const l of data.learned){
    const s=similarity(msg,l.q);
    if(s>bestScore){bestScore=s;best=l;}
  }
  if(best && bestScore>=0.45){
    best.uses=(best.uses||0)+1; best.lastUsed=new Date().toISOString();
    return {reply:best.a};
  }
  if(/^(hi|hello|oi|vanakkam|hey|da|dei)$/.test(low)){
    let extra='';
    if(data.settings.taskReminders){const p=data.tasks.filter(t=>!t.done);if(p.length)extra=' Pending task '+p.length+' irukku da.';}
    return {reply:'Vanakkam Ragul! Naan un pudhu brain, version '+((data.brain||{}).version||'1.0.0')+'. Enna solli kudukka pora?'+extra};
  }
  if(/(time|mani|neram)/.test(low)) return {reply:'Ippo '+nowStr()+' da.'};
  if(/(date|thedhi|innaikku enna)/.test(low)) return {reply:'Innaikku '+nowStr()+' da.'};
  if(/(epdi iruka|eppadi iruka|how are you|saaptacha)/.test(low)) return {reply:'Nalla irukken da, nee solli kudukka kudukka valarndhutu irukken. Nee epdi iruka?'};
  if(/(un peru|your name|nee yaaru|who are you)/.test(low)) return {reply:'Naan un sondha brain da. Enakku API key-um illa, veliya yaarum control panna mudiyaadhu. Peru nee dhaan vechukanum.'};
  if(/(bye|poitu varen|good night)/.test(low)) return {reply:'Seri da, poitu vaa. Naan kathukittadhellam nyabagam vechuppen.'};
  if(/(thanks|nandri)/.test(low)) return {reply:'Welcome da!'};

  // Memory recall
  if(data.settings.memoryRecall){
    const mem=data.memories.find(x=>similarity(msg,x.text)>=0.4);
    if(mem) return {reply:'Nee munnadi sonnadhu nyabagam irukku da: '+mem.text};
  }
  // Unknown: collect + ask to teach (self-upgrade loop)
  data.unknown=data.unknown||[];
  if(!data.unknown.some(u=>norm(u)===low)) data.unknown.push(msg);
  logLearn(data,'unknown','Theriyaadha kelvi: '+msg);
  generateProposals(data);
  return {reply:'Adhu innum enakku theriyaadhu da. Ipdi solli kodu:\nteach: '+msg+' => un badhil\nAppo naane kathukittu upgrade aagiduven.'};
}
module.exports={answer,retrain,teach,generateProposals,HELP,norm};
