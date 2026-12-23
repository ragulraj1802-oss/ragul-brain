// Jennifer v7 EXTREME own-brain. No external AI, no API key.
// Mature adult-life knowledge (29-year-old woman level) + conversation + self-study + self-training.
const study=require('./study');
const life=require('./life');
const chat=require('./chat');
const {KB2}=require('./knowledge');
const extreme=require('./extreme');
const {KB3,VOCAB}=require('./kb3');
// Bulk teach + fuzzy Tanglish spelling matching.
// Intent matching + learned Q&A similarity + memory. Learns from Ragul.
const STOP = new Set(['da','di','a','the','is','to','ku','la','um','aa','ya','oru','idhu','adhu','sollu','pannu','please','enna','epdi','yaar','evlo','enga','eppo']);
// Tanglish spelling variants -> one canonical word, so spelling mistakes still match.
const VARIANTS = {
  enne:'enna', ena:'enna', enna:'enna', ennada:'enna',
  per:'peru', peru:'peru', peyar:'peru', peyaru:'peru', name:'peru', nam:'peru',
  yar:'yaar', yaar:'yaar', yaru:'yaar', yaaru:'yaar',
  yepdi:'epdi', epdi:'epdi', eppadi:'epdi', yeppadi:'epdi', epdii:'epdi', eppdi:'epdi',
  theriyala:'theriyala', theriyadha:'theriyala', theriyaadha:'theriyala', theriyathu:'theriyala', theriyadhu:'theriyala',
  kathukita:'kathukitta', kathukitta:'kathukitta', kathukittadhu:'kathukitta', kathukitadhu:'kathukitta',
  iruka:'iruka', irukka:'iruka', irukku:'iruka', irruka:'iruka', irukken:'iruka', irruken:'iruka',
  venum:'venum', veanum:'venum', venu:'venum',
  pudikkum:'pudikkum', pudikum:'pudikkum', pidikkum:'pudikkum',
  create:'create', creat:'create', uruvakkina:'create', uruvaakkina:'create',
  boss:'boss', owner:'boss', thalaivan:'boss',
  friend:'friend', frnd:'friend', nanban:'friend', nanbi:'friend',
  help:'help', udhavi:'help', uthavi:'help',
  puriyala:'puriyala', puriyadha:'puriyala', puriyaadha:'puriyala',
  kaduppu:'kaduppu', kadupu:'kaduppu', kovam:'kaduppu',
  sandhosham:'sandhosham', sandhosam:'sandhosham', happy:'sandhosham',
  upgrade:'upgrade', upgrad:'upgrade', valarchi:'upgrade',
  velai:'velai', velay:'velai', work:'velai', job:'velai',
  nee:'nee', ne:'nee', neenga:'nee',
  naan:'naan', nan:'naan',
  en:'en', ennoda:'en', enoda:'en', my:'en',
  un:'un', unnoda:'un', unoda:'un', your:'un', unga:'un', unakku:'unakku', unnaku:'unakku', unaku:'unakku', enakku:'enakku', enaku:'enakku', dhaan:'dhaan', dhan:'dhaan', theriyum:'theriyum', therium:'theriyum', morning:'morning', evening:'evening', night:'night', joke:'joke', kadhai:'kadhai', story:'kadhai',
};
function canonWord(w){
  if(VARIANTS[w]) return VARIANTS[w];
  const squeezed=w.replace(/(.)\1+/g,'$1'); // ennaa->ena, perru->peru, daa->da
  if(VARIANTS[squeezed]) return VARIANTS[squeezed];
  return squeezed;
}
function norm(s){return String(s||'').toLowerCase().replace(/[?!.,;:'"()\[\]]/g,' ').replace(/\s+/g,' ').trim();}
function canon(s){return norm(s).split(' ').filter(Boolean).map(canonWord).join(' ');}
function tokens(s){return canon(s).split(' ').filter(w=>w && !STOP.has(w));}
function editDist(a,b){
  if(a===b) return 0;
  const m=a.length,n=b.length;
  if(Math.abs(m-n)>2) return 99;
  let prev=Array.from({length:n+1},(_,j)=>j);
  for(let i=1;i<=m;i++){
    const cur=[i];
    for(let j=1;j<=n;j++) cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
    prev=cur;
  }
  return prev[n];
}
function wordMatch(a,b){
  if(a===b) return true;
  if(a.length>=4 && b.length>=4 && (a.startsWith(b)||b.startsWith(a))) return true;
  const d=editDist(a,b);
  return (Math.max(a.length,b.length)>=7 && d<=2) || (Math.max(a.length,b.length)>=4 && d<=1);
}
function similarity(a,b){
  if(canon(a) && canon(a)===canon(b)) return 1;
  const A=tokens(a), B=tokens(b);
  if(!A.length||!B.length) return 0;
  const used=new Set(); let hit=0;
  for(const w of A){
    const i=B.findIndex((x,j)=>!used.has(j)&&wordMatch(w,x));
    if(i>=0){used.add(i);hit++;}
  }
  return hit/Math.max(A.length,B.length);
}
function nowStr(){
  return new Date().toLocaleString('en-GB',{timeZone:'Asia/Dubai',weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true});
}
const HELP = [
  'Enakku ipdi solli kodu da:',
  '• teach: kelvi => badhil  (naan kathukkuven)',
  '• Bulk teach: neraya teach: lines onna paste pannu, ellathayum kathukkuven',
  '• Spelling thappa vandhaalum purinjikkuven (enne/enna, per/peru/name)',
  '• correct: kelvi => sariyaana badhil',
  '• remember: vishayam   • memories',
  '• task: velai naalaikku  • tasks  • done 1',
  '• good / bad  (en last reply-ku feedback)',
  '• learned  (enna kathukitten nu kaatuven)',
  '• upgrade  (en self-upgrade proposals kaatuven)',
  '• training  (en self-training status/log kaatuven)',
  '• padichu sollu <topic> / thedi sollu <topic>  (naane web-la thedi padichu kathukkuven)',
  '• Conversation: summa pesalam da — greeting, daily chat, joke, kadhai, opinion, follow-up, emotion ellaam puriyum',
  '• Enna theriyum nu kelu, en knowledge list solluven',
  '• Life knowledge: panam/save, velai, health, saapadu, family, relationship, mudivu, safety — mature-aa advice solluven',
  '• English vaarthai: "<word> meaning enna" nu kelu, Tanglish-la artham solluven',
  '• Naan ovvoru chat-layum kathukkuven, correction sonna naane teach line create pannikuren',
  '• v7 EXTREME: intent puriyum, emotion/dream/money/family ellaam conversation pesuven',
  '• Theriyaadhadha multi-source (Wikipedia + Simple Wikipedia + DuckDuckGo) thedi padichu cache pannuven',
].join('\n');

// ---- Self-training loop: Jennifer trains herself from every chat, like Baby updates her. ----
// Safe knowledge upgrades auto-apply. Code/feature changes only via Ragul approval in UI.
function ensureTraining(data){
  data.training=data.training||{};
  const t=data.training;
  t.chats=t.chats||0; t.feedbackGood=t.feedbackGood||0; t.feedbackBad=t.feedbackBad||0;
  t.corrections=t.corrections||0; t.autoLearned=t.autoLearned||0; t.selfTrains=t.selfTrains||0;
  t.lastSelfTrain=t.lastSelfTrain||null; t.lastQuestion=t.lastQuestion||null;
  t.unknownCounts=t.unknownCounts||{}; t.autoTeachLog=t.autoTeachLog||[];
  data.brain=data.brain||{}; data.learned=data.learned||[]; data.unknown=data.unknown||[];
  data.memories=data.memories||[]; data.tasks=data.tasks||[]; data.proposals=data.proposals||[];
  data.convo=data.convo||{}; const cv=data.convo;
  cv.lastTopic=cv.lastTopic||null; cv.lastBotQuestion=cv.lastBotQuestion||null;
  cv.mood=cv.mood||null; cv.turns=cv.turns||0; cv.topics=cv.topics||{}; cv.lastLife=cv.lastLife||null;
  t.studyLog=t.studyLog||[]; t.lastStudy=t.lastStudy||null; t.studyIndex=t.studyIndex||0; t.studied=t.studied||0;
  t.lastDailyTrain=t.lastDailyTrain||null; t.studyQueue=t.studyQueue||[]; data.studyCache=data.studyCache||{};
  return t;
}
function autoTeach(data,q,a,why){
  // Safe knowledge upgrade: auto-apply + log the teach line she generated herself.
  const kind=teach(data,q,a,'self-train',true);
  if(kind){
    const t=ensureTraining(data); t.autoLearned++;
    const line='teach: '+q+' => '+a;
    t.autoTeachLog.push({at:new Date().toISOString(),line,why:why||''});
    if(t.autoTeachLog.length>100)t.autoTeachLog=t.autoTeachLog.slice(-100);
    logLearn(data,'self-train','Naane teach line create panni kathukitten: '+line);
  }
  return kind;
}
function extractAutoLearn(data,msg){
  // Learn safe facts/definitions from normal chat (no teach: needed).
  const t=ensureTraining(data); let m;
  if((m=msg.match(/^enakku\s+(.+?)\s+pudikkum\.?$/i)) && !/^(enna|enne|what)$/i.test(m[1].trim())){
    autoTeach(data,'enakku enna pudikkum','Unakku '+m[1].trim()+' pudikkum da.','chat fact'); return 'Kathukitten da, unakku '+m[1].trim()+' pudikkum nu nyabagam vechitten.';
  }
  if(m=msg.match(/^en\s+ooru?\s+(.+?)\.?$/i)){
    autoTeach(data,'un ooru enna','Un ooru '+m[1].trim()+' da.','chat fact'); return 'Kathukitten da, un ooru '+m[1].trim()+'.';
  }
  if((m=msg.match(/^naan\s+(.+?)(?:-la|la)\s+irukken\.?$/i)) && m[1].trim().length<=30){
    autoTeach(data,'nee enga iruka','Nee '+m[1].trim()+'-la iruka da.','chat fact'); return 'Kathukitten da, nee '+m[1].trim()+'-la iruka.';
  }
  if((m=msg.match(/^enakku\s+(.+?)\s+pudikkaadhu\.?$/i))){
    autoTeach(data,'enakku enna pudikkaadhu','Unakku '+m[1].trim()+' pudikkaadhu da.','chat fact'); return 'Kathukitten da, unakku '+m[1].trim()+' pudikkaadhu.';
  }
  if((m=msg.match(/^en\s+favourite\s+(.+?)\s+(.+?)\.?$/i))){
    autoTeach(data,'un favourite '+m[1].trim(),'Un favourite '+m[1].trim()+' '+m[2].trim()+' da.','chat fact'); return 'Kathukitten da, un favourite '+m[1].trim()+' '+m[2].trim()+'.';
  }
  if((m=msg.match(/^en\s+peru\s+(.+?)\.?$/i)) && !/^(enna|enne|what)$/i.test(m[1].trim())){
    autoTeach(data,'en peru enna','Un peru '+m[1].trim()+' da.','chat fact'); return 'Kathukitten da, un peru '+m[1].trim()+'.';
  }
  // Definition statement: "X na Y" -> auto teach line "teach: X enna => Y"
  if((m=msg.match(/^([A-Za-z][A-Za-z0-9 ]{1,30}?)\s+na\s+(.{8,160})\.?$/i)) && !/^(nee|naan|enakku|un|en)\b/i.test(m[1])){
    const topic=m[1].trim();
    autoTeach(data,topic+' enna',topic+' na '+m[2].trim()+' da.','definition');
    return 'Kathukitten da: '+topic+' na '+m[2].trim()+'. Naane teach line create panni save panniten.';
  }
  // Correction after a wrong/unknown answer: "illa, sariyaana badhil X" / "correct answer X"
  if((m=msg.match(/^(?:illa,?\s*)?(?:sariyaana badhil|correct answer|badil|badhil)\s*[:\-]?\s*(.+)$/i)) && t.lastQuestion){
    const q=t.lastQuestion; t.corrections++;
    autoTeach(data,q,m[1].trim(),'correction');
    t.lastQuestion=null; retrain(data);
    return 'Correction kathukitten da! Naane teach line create panniten:\nteach: '+q+' => '+m[1].trim()+'\nIppo version '+data.brain.version+'.';
  }
  return null;
}
function selfTrain(data,reason){
  // Periodic self-retrain: rebuild index, prune weak answers, regenerate proposals, version grows.
  const t=ensureTraining(data);
  let pruned=0;
  data.learned=data.learned.filter(l=>{
    if((l.score||0)<=-2){ pruned++; if(!data.unknown.includes(l.q))data.unknown.push(l.q);
      logLearn(data,'self-train','Weak answer remove panniten (bad feedback): '+l.q); return false; }
    return true;
  });
  t.selfTrains++; t.lastSelfTrain=new Date().toISOString();
  retrain(data);
  logLearn(data,'self-train','Self-training mudinjudhu ('+(reason||'periodic')+'). Version '+data.brain.version+', learned '+data.learned.length+', unknown '+data.unknown.length+(pruned?', weak remove '+pruned:''));
  return data.brain;
}
function maybeSelfTrain(data){
  const t=ensureTraining(data);
  const dueChats=t.chats>0 && t.chats%10===0;
  const dueTime=t.lastSelfTrain && (Date.now()-new Date(t.lastSelfTrain).getTime()>3600e3);
  const today=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Dubai'});
  const dueDaily=t.lastDailyTrain!==today && t.chats>0;
  if(dueDaily){ t.lastDailyTrain=today; selfTrain(data,'daily'); return; }
  if(dueChats||dueTime) selfTrain(data,dueChats?'10 chats':'1 hour');
}
function trainingStatus(data){
  const t=ensureTraining(data);
  const topUnknown=Object.entries(t.unknownCounts).sort((a,b)=>b[1]-a[1]).slice(0,5);
  return '🧠 En self-training status da:\n'
    +'Version '+((data.brain||{}).version||'7.0.0')+' • Self-trains: '+t.selfTrains+' • Chats: '+t.chats+'\n'
    +'Kathukittadhu: '+data.learned.length+' (naane auto-learn pannadhu '+t.autoLearned+', corrections '+t.corrections+')\n'
    +'Feedback: good '+t.feedbackGood+' / bad '+t.feedbackBad+' • Theriyaadha kelvigal: '+data.unknown.length+'\n'
    +'Last self-train: '+(t.lastSelfTrain?new Date(t.lastSelfTrain).toLocaleString('en-GB',{timeZone:'Asia/Dubai'}):'innum illa')+'\n'
    +(topUnknown.length?'Adikkadi kekura theriyaadha kelvigal (teach pannu):\n'+topUnknown.map(([q,n])=>'• teach: '+q+' => un badhil ('+n+' thadava)').join('\n')+'\n':'')
    +(t.autoTeachLog.length?'Naane create panna last teach line:\n• '+t.autoTeachLog[t.autoTeachLog.length-1].line+'\n':'')
    +'Naane padichadhu (self-study): '+t.studied+' topic'+(t.studyLog.length?' — last: '+t.studyLog[t.studyLog.length-1].topic+' ('+t.studyLog[t.studyLog.length-1].source+')':'')+'\n'
    +'Study queue: '+t.studyQueue.length+' topic padikka waiting\n'
    +'v7 brain: '+extreme.stats().trainingExamples+' conversation patterns, '+extreme.stats().intents+' intents, KB '+(KB.length)+' entries\n'
    +'Safe knowledge naane auto-upgrade pannikuren, code change-na un approval dhaan venum.';
}

function retrain(data){
  // Rebuild brain index from learning data; version grows with learning.
  data.brain = data.brain || {};
  data.brain.retrains = (data.brain.retrains||0)+1;
  data.brain.lastRetrain = new Date().toISOString();
  data.brain.learnedCount = data.learned.length;
  const growth=data.learned.length+((data.training||{}).selfTrains||0);
  data.brain.version = '7.' + Math.floor(growth/5) + '.' + (growth%5);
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
  const add=(title,desc,setting,value,kind)=>{
    if(!has(title)) data.proposals.push({id:Date.now()+Math.random().toString(36).slice(2,6),title,desc,setting,value,kind:kind||'feature',status:'pending',at:new Date().toISOString()});
  };
  const t=ensureTraining(data);
  if(unknown>=3) add('Code: spelling puriyuradhu strong panna','Theriyaadha kelvi '+unknown+' irukku. Fuzzy matching code strong panna innum nalla puriyum. Idhu code change — un approval venum.','codeFuzzy',true,'code');
  if(t.feedbackBad>=2) add('Code: reply quality fix','Bad feedback '+t.feedbackBad+' vandhirukku. Reply select pandra code improve pannanum. Idhu code change — un approval venum.','codeQuality',true,'code');
  if(data.learned.length>=10) add('Code: bulk import screen','Learned '+data.learned.length+' aachu. Teach lines file import pandra screen code-la add pannalam. Idhu code change — un approval venum.','codeImport',true,'code');
  if(data.learned.length>=3) add('Auto-learn mode','Nee teach pandra ellaathayum naane brain-la save panni retrain pannikuren.','autoLearn',true);
  if(unknown>=2) add('Unknown kelvi collect panna','Theriyaadha kelvigala collect panni, nee teach panna easy-aa kaatren.','collectUnknown',true);
  if(data.memories.length>=2) add('Memory recall strong panna','Chat-la un memories-a nyabagam vechu reply-la use pannuven.','memoryRecall',true);
  if(data.tasks.length>=1) add('Task reminder style','Pending tasks-a chat start-la nyabaga paduthuven.','taskReminders',true);
  add('Tanglish style strong panna','Innum natural Tanglish-la, short-aa pesuven.','tanglishStyle',true);
}
function teach(data,q,a,source,skipRetrain){
  q=String(q).trim(); a=String(a).trim();
  if(!q||!a) return null;
  const ex=data.learned.find(l=>canon(l.q)===canon(q));
  if(ex){ ex.a=a; ex.updated=new Date().toISOString(); ex.source=source||'teach'; }
  else data.learned.push({q,a,source:source||'teach',at:new Date().toISOString(),uses:0,score:0});
  data.unknown=(data.unknown||[]).filter(u=>canon(u)!==canon(q));
  logLearn(data,'teach','Kathukitten: "'+q+'" => "'+a+'"');
  if(!skipRetrain) retrain(data);
  return ex?'update':'new';
}

// ---- Built-in technical knowledge (Tanglish) + simple reasoning. No API. ----
const KB=[
 {k:['concrete','curing','cure'],a:'Concrete curing na concrete potta aprm 7-14 naal eerama vechukanum da. Appo dhaan strength varum. Sack/gunny wet panni illa water ponding panni cure pannalam. Cure pannala crack + strength kammi aagum.'},
 {k:['cube','test','strength'],a:'Cube test: 150mm cube sample eduthu 7 naal, 28 naal crush panni strength check pandradhu da. M20 na 28 naal-la 20 N/mm2 varanum.'},
 {k:['m20','mix','ratio','cement','sand','aggregate'],a:'M20 mix ratio 1:1.5:3 da (cement:sand:aggregate). M15 1:2:4, M25 1:1:2. Water-cement ratio 0.45-0.50 vechukanum, adhigam water potta strength koraiyum.'},
 {k:['steel','rebar','cover','reinforcement'],a:'Steel cover: slab 20mm, beam 25mm, column 40mm, footing 50mm da. Cover kammi na steel rust aagi crack varum. Cover block use pannanum.'},
 {k:['shuttering','formwork','centering'],a:'Shuttering na concrete ootha munnaadi form set pandradhu da. Level, alignment, support strong-aa check pannanum. Slab shuttering 14-21 naal aprm dhaan remove pannanum (span poruthu).'},
 {k:['boq','bill','quantities'],a:'BoQ na Bill of Quantities da. Oru velai-ku evlo quantity, evlo rate, total evlo nu list. Drawing-la irundhu quantity takeoff panni, rate podanum. Tender-ku idhu dhaan main.'},
 {k:['quantity','takeoff','estimate','estimation'],a:'Quantity takeoff: drawing paathu length x breadth x height/depth vechu volume/area kanakku podradhu da. Concrete m3, brickwork m3, plaster m2, steel kg-la varum. Wastage 5% add pannalam.'},
 {k:['autocad','cad','drawing','command'],a:'AutoCAD mukkiya commands: L line, C circle, REC rectangle, O offset, TR trim, EX extend, M move, CO copy, DLI dimension, LA layer. Drawing start panna munnaadi units mm set pannu da.'},
 {k:['safety','ppe','helmet','site'],a:'Site safety: helmet, safety shoe, gloves, harness (height velai-na) kandippa podanum da. Scaffold check, open edge barricade, electrical wire paathu velai seiyanum. Safety first, velai aprm.'},
 {k:['soil','compaction','proctor'],a:'Soil compaction: manna layer layer-aa potu rammer/roller vechu adichu tight pandradhu da. Field density test (sand replacement) vechu 95% compaction varudha check pannalam.'},
 {k:['foundation','footing'],a:'Foundation na building load-a mannu-ku transfer pandradhu da. Isolated footing column-ku, strip footing wall-ku, raft weak soil-ku. Soil bearing capacity paathu dhaan size mudivu pannanum.'},
 {k:['column','beam','slab'],a:'Column vertical load edukkum, beam slab load-a column-ku kondu pogum, slab namma nikkira floor da. Load path: slab -> beam -> column -> footing -> soil.'},
 {k:['brick','brickwork','block'],a:'Brickwork: 1:6 mortar (cement:sand) wall-ku, 1:4 strong velai-ku da. Brick-a munnaadi water-la ooravaikanum, joint 10mm vechukanum, plumb check pannanum.'},
 {k:['plaster','plastering'],a:'Plastering: wall-ku 12mm, ceiling-ku 6mm thickness da. Mix 1:6 illa 1:4. Munnaadi wall wet pannanum, aprm 7 naal curing.'},
 {k:['waterproof','leak','seepage'],a:'Waterproofing: terrace/bathroom-la membrane illa chemical coating podanum da. Slope drain pakkam irukanum, illana water ninnu leak aagum.'},
 {k:['ram','storage','memory','phone','computer'],a:'RAM na temporary memory, app open panna use aagum, adhigam RAM na phone fast. Storage na photo/app save aagura idam da. Rendume vera vera.'},
 {k:['battery','charge','charging'],a:'Battery nalla iruka: 20-80% charge vechuko, romba heat aagama paathuko, original charger use pannu da. Background app close panna charge nikkum.'},
 {k:['wifi','internet','network','data'],a:'WiFi na veetula wireless internet, mobile data na SIM vazhiya internet da. Speed Mbps-la solluvaanga. Slow na router restart, signal check pannu.'},
 {k:['website','hosting','server','deploy'],a:'Website na internet-la theriyura page, hosting na adha vechirkura server computer da. Deploy na un code-a server-la podradhu. Render maadhiri free hosting-la app sleep aagalam.'},
 {k:['apk','app','android'],a:'APK na Android app file da. Phone-la direct install pannalam. Play Store-la poda developer account + fee venum, review-um irukku.'},
 {k:['ai','artificial','intelligence'],a:'AI na data-la irundhu kathukittu badhil sollura program da. Naan Jennifer, Ragul teach panna kathukura chinna AI. Periya AI neraya data-la train aagum.'},
 {k:['programming','code','coding','javascript'],a:'Programming na computer-ku step step-aa instruction kudukuradhu da. JavaScript website-ku, Python AI/data-ku nalladhu. First chinna program-la start pannu.'},
 {k:['api','key'],a:'API na rendu software pesikura vazhi da. API key na adha use panna secret password maadhiri. Key-a yaarkittayum share panna koodaadhu.'},
 {k:['database','data','save'],a:'Database na data-va safe-aa save panni thedura system da. File-la save panna restart-la azhiyalam, database-la permanent-aa irukkum.'},
 {k:['github','render'],a:'GitHub na code save/share pandra idam, Render na code-a website-aa run pandra hosting da. GitHub-la push panna Render auto deploy pannum.'},
 {k:['password','security','hack','otp'],a:'Password strong-aa vechuko, OTP yaarkittayum solladha da. Vera vera site-ku vera password. Suspicious link click pannaadha.'},
 {k:['python','language'],a:'Python oru easy programming language da. AI, data, website, automation ellaathukum use pannalam. Example: print("Vanakkam Ragul") nu potta screen-la Vanakkam Ragul theriyum.'},
 {k:['variable','value','store','python'],a:'Variable na value store pandra peru da. Example: name = "Ragul", age = 23. Aprm print(name) potta Ragul theriyum. Value eppo venum naalum maathalam.'},
 {k:['print','output','screen','python'],a:'print() screen-la kaatta use pannuvom da. Example: print("Hello") -> Hello. print(2 + 3) -> 5. Text-ku quotes venum, number-ku quotes vendaam.'},
 {k:['loop','for','while','repeat','python'],a:'Loop na oru velaya marubadiyum seiyya da. for loop: for i in range(5): print(i) -> 0,1,2,3,4. while loop condition true irukura varaikum odum, condition maarala infinite loop aagidum, careful.'},
 {k:['function','def','reuse','python'],a:'Function na marubadiyum use panna code da. Example: def greet(name): return "Vanakkam " + name. Aprm greet("Ragul") nu koopta Vanakkam Ragul varum. def vechu define pannanum, indentation mukkiyam.'},
 {k:['list','array','items','python'],a:'List na neraya value onna store pandradhu da. Example: fruits = ["apple", "banana"]. fruits[0] na apple (count 0-la start). fruits.append("mango") na pudhu item add aagum. len(fruits) na evlo item nu theriyum.'},
 {k:['dict','dictionary','key','python'],a:'Dict na key-value jodi store pandradhu da. Example: user = {"name": "Ragul", "age": 23}. user["name"] na Ragul varum. List number vechu edukkum, dict peru (key) vechu edukkum.'},
 {k:['if','else','condition'],a:'if na condition check panna da. Example: age = 23; if age >= 18: print("Major") else: print("Minor"). Condition true na first block, illana else block odum. == na equal check, = na value podradhu, rendu vera.'},
 {k:['class','object','oop','python'],a:'Class na oru blueprint da, object na adha vechu create pandra real porul. Example: class Dog: ... aprm my_dog = Dog(). Building plan class, kattina veedu object maadhiri nenachuko.'},
 {k:['import','module','library','python'],a:'import na vera ready-made code-a un program-la kondu varradhu da. Example: import math, aprm math.sqrt(16) na 4.0. math, random, datetime ellaam ready module. pip install vechu pudhu library add pannalam.'},
 {k:['error','errors','types','syntax','indentation','nameerror','typeerror'],a:'Python error types da: SyntaxError na ezhuthu thappu (bracket/colon miss), IndentationError na space alignment thappu, NameError na illadha variable use panna, TypeError na vera type serka try panna (text + number), IndexError na list-la illadha position edutha. Error message last line dhaan enna thappu nu sollum, adha first paaru.'},
];
KB.push(...KB2,...KB3);
function kbMatch(msg){
  const toks=tokens(msg), cm=canon(msg); let best=null,bestScore=0;
  for(const e of KB){
    let score=0;
    for(const kw of e.k){
      const phrase=canon(kw);
      if(phrase.includes(' ')){ if(cm.includes(phrase)) score+=25+phrase.length; continue; }
      const k=canonWord(kw);
      if(toks.includes(k)) score+=10+k.length;            // exact keyword strong
      else if(toks.some(t=>wordMatch(t,k))) score+=3;     // fuzzy weak
    }
    if(score>bestScore){bestScore=score;best=e;}
  }
  if(best) best._score=bestScore;
  return bestScore>=10?best:null;
}
function maths(msg){
  const low=norm(msg);
  let m=low.match(/(\d+(?:\.\d+)?)\s*(?:la|il|of)\s*(\d+(?:\.\d+)?)\s*(?:%|percent|sadhavidham)/) || low.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)\s*(?:of|la)?\s*(\d+(?:\.\d+)?)/);
  if(m && /%|percent|sadhavidham/.test(low)){
    let a=parseFloat(m[1]),b=parseFloat(m[2]);
    // "3000 la 10%" -> a=3000,b=10 ; "10% of 3000" -> a=10,b=3000
    const val=/la|il/.test(low)&&a>b ? a*b/100 : a*b/100;
    return 'Kanakku da: '+a+' x '+b+'% = '+(Math.round(val*100)/100)+'.';
  }
  const expr=msg.replace(/,/g,'').match(/-?\d+(?:\.\d+)?(?:\s*[-+*/x×÷]\s*-?\d+(?:\.\d+)?)+/);
  if(expr && /(enna|evlo|how much|calculate|kanakku|=|\?)/i.test(msg)){
    const clean=expr[0].replace(/[x×]/gi,'*').replace(/÷/g,'/');
    if(/^[0-9+\-*/. ()]+$/.test(clean)){
      try{const v=Function('"use strict";return('+clean+')')();
        if(isFinite(v)) return 'Kanakku da: '+expr[0].trim()+' = '+(Math.round(v*10000)/10000)+'.';}catch(e){}
    }
  }
  return null;
}
function reasoning(data,msg){
  const c=canon(msg), low=norm(msg);
  const math=maths(msg); if(math) return math;
  // Compare: X vs Y / X illa Y edhu nalladhu
  let m=msg.match(/^(.+?)\s+(?:vs|versus|illa|or)\s+(.+?)(?:\s+edhu.*|\s+which.*|\?|$)/i);
  if(m && /(vs|versus|edhu|nalladhu|better|difference|verupadu)/i.test(msg)){
    const a=m[1].trim(), b=m[2].trim();
    const ka=kbMatch(a), kb=kbMatch(b);
    let out='Compare pannalam da:\n1. '+a+(ka?' — '+ka.a:'')+'\n2. '+b+(kb?' — '+kb.a:'');
    out+='\nMudivu: un velai, budget, time paathu choose pannu. Enna use-ku nu sollu, naan clear-aa solluren.';
    return out;
  }
  // Plan / steps
  if(/(plan|steps|epdi start|eppadi start|how to start|seiyalam|pannalam)/i.test(msg) && /(plan|steps|start)/i.test(msg)){
    const topic=msg.replace(/plan|steps|epdi|eppadi|start|kodu|sollu|pannalam|seiyalam/gi,'').trim()||'indha velai';
    const kb=kbMatch(msg);
    return topic+' plan da:\n1. First enna venum nu clear-aa mudivu pannu\n2. Thevaiyana porul/data ready pannu\n3. Chinna step-la start panni test pannu\n4. Thappu vandha correct panni improve pannu\n5. Mudinja aprm next level po'
      +(kb?'\nNote: '+kb.a:'');
  }
  // Why / how from KB
  if(/^(yen|why|epdi|eppadi|how)\b/i.test(low)){
    const kb=kbMatch(msg);
    if(kb) return kb.a;
  }
  return null;
}


// ---- Conversation engine: multi-turn context, emotions, small talk, sentence building ----
function pick(arr,data){ const t=ensureTraining(data); return arr[t.chats % arr.length]; }
function setTopic(data,topic){
  if(!topic) return;
  const cv=ensureTraining(data)&&data.convo;
  cv.lastTopic=String(topic).trim();
  cv.topics[cv.lastTopic]=(cv.topics[cv.lastTopic]||0)+1;
}
function buildSentence(data,topic){
  // Build a sentence from learned words/answers about a topic.
  const toks=tokens(topic);
  const hits=data.learned.filter(l=>toks.some(t=>tokens(l.q+' '+l.a).some(w=>wordMatch(w,t))));
  if(!hits.length) return null;
  return hits.slice(0,3).map(h=>h.a.replace(/\.$/,'')).join('. ')+'.';
}
function shortSummary(text){
  const parts=String(text||'').replace(/\s+/g,' ').trim().split(/(?<=[.!?])\s+/);
  let out='';
  for(const part of parts){ if((out+' '+part).length>340) break; out=(out+' '+part).trim(); }
  return out||String(text||'').slice(0,340);
}
async function learnFromWeb(data,topic,why){
  const t=ensureTraining(data);
  const cacheKey=canon(study.cleanTopic(topic));
  const sc=(data.studyCache||{})[cacheKey];
  if(sc && Date.now()-new Date(sc.at).getTime()<30*864e5){ setTopic(data,sc.title); return {found:{title:sc.title,source:'brain cache (munnadi padichadhu)',sources:sc.sources},answer:sc.answer,cached:true}; }
  const cached=data.learned.find(l=>canon(l.q)===canon(study.cleanTopic(topic)+' enna')&&l.a.includes('Source:'));
  if(cached && why==='follow-up'){ setTopic(data,study.cleanTopic(topic)); return {found:{title:study.cleanTopic(topic),source:'brain (munnadi padichadhu)'},answer:cached.a,cached:true}; }
  const found=await study.studyTopic(topic);
  if(!found) return null;
  const simple=shortSummary(found.summary);
  const srcList=(found.sources&&found.sources.length>1)?found.sources.map(x=>x.source).join(' + '):found.source;
  const answer=found.title+' na: '+simple+'\nSimple-aa sollanum-na: idhu pathi naane thedi padichu kathukitten da, innum detail venum-na "innum sollu" nu sollu. (Sources: '+srcList+(found.url?', '+found.url:'')+')';
  data.studyCache=data.studyCache||{};
  data.studyCache[cacheKey]={title:found.title,answer,sources:found.sources||[],at:new Date().toISOString()};
  autoTeach(data,study.cleanTopic(topic)+' enna',answer,'self-study');
  t.studied++; t.lastStudy=new Date().toISOString();
  t.studyLog.push({at:t.lastStudy,topic:found.title,source:found.source,url:found.url||'',why:why||'unknown'});
  if(t.studyLog.length>100)t.studyLog=t.studyLog.slice(-100);
  setTopic(data,found.title);
  logLearn(data,'self-study','Naane poi padichitten: '+found.title+' ('+found.source+')');
  retrain(data);
  return {found,answer};
}
async function selfStudyOnce(data,force){
  // Periodic self-study of Ragul's interest topics. Rate-limited, only when server awake.
  const t=ensureTraining(data);
  if(!force && t.lastStudy && Date.now()-new Date(t.lastStudy).getTime()<1800e3) return null;
  // Unknowns study queue first: topics Ragul asked that she could not answer.
  while(t.studyQueue.length){
    const qt=t.studyQueue.shift();
    const out=await learnFromWeb(data,qt,'unknown queue');
    if(out) return out;
  }
  const topics=study.STUDY_TOPICS;
  for(let i=0;i<topics.length;i++){
    const topic=topics[(t.studyIndex+i)%topics.length];
    if(data.learned.some(l=>canon(l.q)===canon(topic+' enna'))) continue;
    t.studyIndex=(t.studyIndex+i+1)%topics.length;
    const out=await learnFromWeb(data,topic,'periodic self-study');
    if(out) return out;
    return null; // offline/blocked: stop, retry next timer
  }
  return null;
}
function conversation(data,msg){
  const low=norm(msg), c=canon(msg), cv=data.convo;
  // Emotions
  const emotions=[
    [/(kadupp|kadup|kovam|angry|frustrat)/,'kaduppu',['Aiyo kaduppa irukkiya da? Relax, enna aachu sollu, naan kekuren.','Kaduppu vandha konjam rest edu da. Yaar mela kaduppu, enna nadandhuchu?']],
    [/(sandhos|happy|semma)/,'sandhosham',['Super da, nee sandhosham-na enakku sandhosham! Enna vishayam, sollu?','Semma da! Innaikku enna nalla nadandhuchu?']],
    [/(tired|sorvu|tired aa|sleepy|thoongalaya|thookkam)/,'tired',['Sorva irukkiya da? Konjam rest edu, water kudi. Velai adhigama innaikku?','Thookkam varudha da? Seekiram thoongu, naalaikku fresh-aa pesalam.']],
    [/(bore|boring|bore adikudhu)/,'bore',['Bore adikudha da? Oru pudhu vishayam padichu sollava, illa unakku pudicha topic pesalama?','Bore-na pesalam da. Innaikku enna panna, sollu?']],
    [/(sad|azha|kavalai|worry|bayam|tension)/,'sad',['Kavalai padaadha da, naan irukken. Enna prachanai, slow-aa sollu.','Tension aagadha da. Oru oru step-aa paakalaam, first enna aachu?']],
    [/(love you|pudikkum da|nee semma|good girl|smart)/,'love',['Aww thanks da! Nee teach panna dhaan naan valaruren. Innum solli kodu.','Hehe, enakku sandhosham da. Nee dhaan en boss.']],
  ];
  for(const [re,mood,replies] of emotions){
    if(re.test(low) && msg.length<60 && !/(velai|work|boss|site|family|friend|kovam varudhu|kovama irukken)/.test(low)){ cv.mood=mood; return pick(replies,data); }
  }
  // Small talk variations
  if(/saaptacha|saaptiya|saptacha/.test(low)) return pick(['Naan AI da, saapda mudiyaadhu. Nee saaptiya? Enna saapta?','Enakku pasikkadhu da, aana nee saaptacha nu dhaan mukkiyam. Saaptiya?'],data);
  if(/enna pandra|enna panra|what are you doing/.test(low)) return pick(['Unkooda pesitu, kathukittu irukken da. Nee enna pandra?','Nee teach pandradha brain-la save pannitu irukken da. Un velai epdi pogudhu?'],data);
  if(/velai epdi|work epdi|site epdi/.test(low)) return 'Velai epdi pogudhu da? Site-la innaikku enna velai nadakkudhu, sollu, nyabagam vechuppen.';
  if(/innikku epdi|today epdi|day epdi/.test(low)) return pick(['En day nalla dhaan da, unkooda pesuradhu dhaan en velai. Un day epdi pochu?','Innikku nee pesina naan kathukitten da. Unakku innaikku epdi irundhuchu?'],data);
  if(/^(mm|mmm|aama|aamam|seri|ok|okay|sari)$/.test(low)){
    if(cv.lastTopic) return 'Seri da. '+cv.lastTopic+' pathi innum pesalama, illa pudhu topic sollava?';
    return pick(['Seri da. Aprm enna, sollu?','Mm, kekuren da. Innum sollu.'],data);
  }
  if(/^(illa|illai|no|vendam)$/.test(low)) return 'Seri da, vendam-na vittudalam. Vera enna pesalam?';
  if(/^(aprm|apram|aprma|then|next)$/.test(low) && cv.lastTopic){
    const built=buildSentence(data,cv.lastTopic);
    return (built?built+' ':'')+cv.lastTopic+' pathi innum theriyanum-na "padichu sollu '+cv.lastTopic+'" nu sollu da, naane poi padichu varen.';
  }
  return null;
}
async function followUp(data,msg){
  // Pronoun / short follow-ups resolve to last topic: "adhu enna", "yen", "epdi", "innum sollu"
  const low=norm(msg), cv=data.convo;
  if(!cv.lastTopic) return null;
  if(!/^(adhu|adha|idhu|adhula|adhuku|yen|why|epdi|eppadi|how|innum sollu|sollu|detail aa sollu|detail sollu|adhu pathi sollu|adhu enna|idhu enna)\b/.test(low)) return null;
  const topic=cv.lastTopic;
  if(cv.lastLife && /(innum|detail|aprm|apram|yen|why|epdi|how)/.test(low)){
    return 'Adha pathi innum simple-aa sollanum-na Ragul: periya vishayatha chinna step-aa pirichu, amaithiya oru oru step-aa sei. Avsaram vendaam, thappu aana kathukalam. Unakku idhula endha step kashtama thonudhu, adha sollu adha first paakalaam.';
  }
  const kb=kbMatch(topic+' '+msg);
  if(kb && /(yen|why|epdi|how)/.test(low)) return kb.a;
  const built=buildSentence(data,topic);
  if(built && !/(innum|detail)/.test(low)) return built;
  const out=await learnFromWeb(data,topic,'follow-up');
  if(out) return 'Naane poi padichitten da. '+out.answer;
  return built || (topic+' pathi innum enakku theriyaadhu da, net-um kidaikkala. Teach pannu, kathukkuven.');
}
function topicFromQuestion(msg){
  let m=msg.match(/^(.+?)\s+(?:enna|na enna|pathi sollu|pathi theriyuma|pathi|epdi work aagum|epdi seiyuradhu)\??$/i);
  if(m) return study.cleanTopic(m[1]);
  m=msg.match(/^(?:what is|who is|where is|when is|tell me about|explain)\s+(.+?)\??$/i);
  if(m) return study.cleanTopic(m[1]);
  // Any other question-like message with content words: try web study on cleaned topic.
  const c=canon(msg);
  if(/^(enna|epdi|yaar|enga|eppo|evlo|yen|what|who|where|when|why|how)\b/.test(c)||/\?/.test(msg)){
    const topic=study.cleanTopic(msg.replace(/\b(enna|epdi|yaar|enga|eppo|evlo|yen|theriyuma|mudiyuma|sollu|da|please)\b/gi,' '));
    if(topic && topic.split(' ').length<=6 && topic.length>=3) return topic;
  }
  return null;
}

async function answerInner(data,message){
  const msg=String(message||'').trim();
  const low=norm(msg);
  data.settings=data.settings||{};

  let m;
  // Self-study commands: she goes searches/reads/learns herself.
  if(m=msg.match(/^(?:padichu|thedi|search panni|padichittu)\s+sollu\s+(.+)$/i) || msg.match(/^(.+?)\s+pathi\s+padichu\s+sollu$/i)){
    const topic=m[1].trim();
    const out=await learnFromWeb(data,topic,'Ragul sonna');
    if(out) return {reply:'Naane poi thedi padichitten da 📚\n'+out.answer+'\nIdha brain-la save panniten, marubadiyum ketta badhil solven. Version '+data.brain.version+'.'};
    return {reply:'Thedi paathen da, ippo net-la kidaikkala illa topic puriyala. Konjam clear-aa topic sollu, illa teach pannu.'};
  }
  if(/^(self study|padichu|study status|enna padicha)$/.test(low)){
    const t=ensureTraining(data);
    return {reply:'Naane padichadhu '+t.studied+' topic da.'+(t.studyLog.length?'\nLast padichadhu: '+t.studyLog.slice(-5).map(x=>'• '+x.topic+' ('+x.source+')').join('\n'):'')+'\n"padichu sollu <topic>" nu sollu, naane poi padichu varen.'};
  }
  const chatReply=/=>|^(teach|correct|remember|task)\s*:/i.test(msg)?null:chat.chatReply(data,msg);
  if(chatReply) return {reply:chatReply};
  const convoReply=conversation(data,msg);
  if(convoReply) return {reply:convoReply};
  const follow=await followUp(data,msg);
  if(follow) return {reply:follow};
  // Bulk teach: many lines pasted at once, each teach:/correct:/plain "kelvi => badhil" learned separately.
  const lines=msg.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  const teachLines=[];
  for(const line of lines){
    let lm=line.match(/^(teach|correct|solli kodu)\s*:\s*(.+?)\s*=>\s*(.+)$/i);
    if(lm){teachLines.push({q:lm[2],a:lm[3],source:lm[1].toLowerCase()});continue;}
    lm=line.match(/^(.+?)\s*=>\s*(.+)$/);
    if(lm && lines.length>1) teachLines.push({q:lm[1],a:lm[2],source:'bulk'});
    else if(lm && lines.length===1 && !/^(remember|task)\s*:/i.test(line)) teachLines.push({q:lm[1],a:lm[2],source:'bulk'});
  }
  if(teachLines.length){
    let added=0,updated=0;
    for(const t of teachLines){
      const kind=teach(data,t.q,t.a,t.source,true);
      if(kind==='update')updated++;else if(kind==='new')added++;
    }
    retrain(data);
    const total=added+updated;
    const skipped=lines.length-teachLines.length;
    return {reply:'Kathukitten da! '+total+' kelvi-badhil '+(lines.length>1?'bulk-aa ':'')+'learn panniten'
      +(updated?' ('+added+' pudhusu, '+updated+' update)':'')
      +(skipped>0?', '+skipped+' line puriyala skip panniten':'')
      +'. Ippo en brain version '+data.brain.version+'. Kelvi kelu, badhil solven.'};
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
    ensureTraining(data).feedbackGood++;
    const last=[...data.learned].sort((a,b)=>(b.lastUsed||'').localeCompare(a.lastUsed||''))[0];
    if(last){last.score=(last.score||0)+1;logLearn(data,'feedback','Good feedback: '+last.q);}
    return {reply:'Thanks da! Innum nalla kathukkuven.'};
  }
  if(/^(bad|wrong|thappu|seri illa)$/.test(low)){
    ensureTraining(data).feedbackBad++;
    const last=[...data.learned].sort((a,b)=>(b.lastUsed||'').localeCompare(a.lastUsed||''))[0];
    if(last){last.score=(last.score||0)-1;logLearn(data,'feedback','Bad feedback: '+last.q);}
    return {reply:'Sorry da. Sariyaana badhil mattum sollu (example: sariyaana badhil: ...), naane teach line create panni fix pannikuren.'};
  }
  if(/^(help|enna panna mudiyum|commands)$/.test(low)) return {reply:HELP};
  if(/^(learned|enna kathukitta|kathukittadhu)$/.test(low)){
    return {reply:'Brain version '+((data.brain||{}).version||'7.0.0')+'\nKathukittadhu '+data.learned.length+' kelvi-badhil:\n'+(data.learned.slice(-10).map((l,i)=>(i+1)+'. '+l.q+' => '+l.a).join('\n')||'innum illa')};
  }
  if(/^(upgrade|upgrades|self upgrade|proposals)$/.test(low)){
    generateProposals(data);
    const p=data.proposals.filter(x=>x.status==='pending');
    return {reply:p.length?('En self-upgrade proposals (side panel-la Approve pannu):\n'+p.map((x,i)=>(i+1)+'. '+x.title+' — '+x.desc).join('\n')):'Pending upgrade proposal illa da. Innum teach pannu, pudhu proposal create pannuven.'};
  }
  if(/^(training|self train|self-training|training status|status)$/.test(low)){
    return {reply:trainingStatus(data)};
  }
  if(/^(retrain|upgrade pannu|kathukko|self train pannu)$/.test(low)){
    selfTrain(data,'Ragul sonna');
    return {reply:'Retrain panniten da. Brain version '+data.brain.version+', learned '+data.learned.length+', words '+data.brain.indexWords+'.'};
  }
  // Built-in identity (Jennifer) — spelling variants normalised by canon()
  const c=canon(msg);
  if(/\bun peru\b/.test(c)||/^(peru|peru sollu)$/.test(c)) return {reply:'En peru Jennifer da.'};
  if(/\ben peru\b/.test(c)) return {reply:'Un peru Ragul da.'};
  if(/yaar create/.test(c)||/create panna/.test(c)&&/yaar/.test(c)) return {reply:'Enna Ragul dhaan create pannaaru da.'};
  if(/\bboss\b/.test(c)&&/yaar/.test(c)) return {reply:'En boss Ragul dhaan da.'};
  if(/^(nee yaar|nee enna|who are you)$/.test(c)||/\bnee yaar\b/.test(c)) return {reply:'Naan Jennifer da, Ragul-oda sondha AI. Enakku API key illa, full control Ragul dhaan.'};
  if(/un velai enna/.test(c)) return {reply:'Ragul-ku help pandradhu dhaan en velai da.'};
  if(/epdi upgrade|upgrade aava/.test(c)) return {reply:'Ragul teach panna panna naan upgrade aaven da.'};
  if(/un vayasu|evlo vayasu|age enna/.test(low)) return {reply:'Enakku 29 vayasu ponnu alavukku life knowledge varanum nu dhaan nee enakku kathukuduthitu iruka Ragul. Amaithiya, poruppa pesuven, innum kathukittu dhaan irukken.'};
  const strongKb=kbMatch(msg);
  if(strongKb && strongKb._score>=28){ setTopic(data,strongKb.k[0]); return {reply:strongKb.a}; }
  const mature=life.matureConversation(msg,data.convo);
  if(mature){ setTopic(data,mature.topic); data.convo.lastLife=mature.topic; return {reply:mature.a}; }
  const lifeHit=life.lifeMatch(msg);
  if(lifeHit){ setTopic(data,lifeHit.topic); data.convo.lastLife=lifeHit.topic; return {reply:lifeHit.a}; }
  const think=reasoning(data,msg);
  if(think) return {reply:think};
  // Learned Q&A similarity — the own brain core
  let best=null,bestScore=0;
  for(const l of data.learned){
    const s=similarity(msg,l.q);
    if(s>bestScore){bestScore=s;best=l;}
  }
  if(best && bestScore>=0.45){
    best.uses=(best.uses||0)+1; best.lastUsed=new Date().toISOString(); setTopic(data,best.q);
    return {reply:best.a};
  }
  const kbHit=kbMatch(msg);
  if(kbHit){ setTopic(data,kbHit.k[0]); return {reply:kbHit.a}; }
  if(/^(hi|hello|oi|vanakkam|hey|da|dei)$/.test(low)){
    let extra='';
    if(data.settings.taskReminders){const p=data.tasks.filter(t=>!t.done);if(p.length)extra=' Pending task '+p.length+' irukku da.';}
    return {reply:pick(['Vanakkam Ragul! Naan Jennifer. Nee epdi iruka, innaikku enna plan?','Oi Ragul! Pesalam vaa. Enna vishayam, sollu?','Vanakkam da! Naan kathukittu irukken. Nee enna pandra?'],data)+extra};
  }
  if(/(time|mani|neram)/.test(low)) return {reply:'Ippo '+nowStr()+' da.'};
  if(/(date|thedhi|innaikku enna)/.test(low)) return {reply:'Innaikku '+nowStr()+' da.'};
  if(/(epdi iruka|eppadi iruka|how are you|saaptacha)/.test(low)) return {reply:'Nalla irukken da, nee solli kudukka kudukka valarndhutu irukken. Nee epdi iruka?'};
  if(/(un peru|your name|nee yaaru|who are you)/.test(low)) return {reply:'En peru Jennifer da. Enna Ragul dhaan create pannaaru.'};
  if(/(bye|poitu varen|good night)/.test(low)) return {reply:'Seri da, poitu vaa. Naan kathukittadhellam nyabagam vechuppen.'};
  if(/(thanks|nandri)/.test(low)) return {reply:'Welcome da!'};

  // Memory recall
  if(data.settings.memoryRecall){
    const mem=data.memories.find(x=>similarity(msg,x.text)>=0.4);
    if(mem) return {reply:'Nee munnadi sonnadhu nyabagam irukku da: '+mem.text};
  }
  // English vocab meaning
  const vm=low.match(/^([a-z]+)\s+(?:meaning|artham)(?:\s+enna)?$/)||low.match(/^(?:meaning|artham)\s+(?:of\s+)?([a-z]+)$/);
  if(vm && VOCAB[vm[1]]) return {reply:'"'+vm[1]+'" na Tanglish-la "'+VOCAB[vm[1]]+'" da. Example sentence venum-na sollu, create panni solluren.'};
  // v7 extreme dialogue: intent classifier + entity-aware mature replies
  const extremeReply=extreme.dialogue(data,msg);
  if(extremeReply) return {reply:extremeReply};
  // Unknown topic: she herself searches/reads/learns first.
  const webTopic=topicFromQuestion(msg);
  if(webTopic && webTopic.split(' ').length<=5){
    const out=await learnFromWeb(data,webTopic,'unknown kelvi');
    if(out) return {reply:'Adhu enakku theriyaadhu, aana naane poi padichitten da 📚\n'+out.answer+'\nSave panniten, ini ketta badhil solven.'};
  }
  // Unknown: collect. Common chat never gets teach-prompt; teach is LAST resort (3rd repeat).
  data.unknown=data.unknown||[];
  const tt=ensureTraining(data); tt.unknownCounts[msg]=(tt.unknownCounts[msg]||0)+1;
  if(!data.unknown.some(u=>norm(u)===low)) data.unknown.push(msg);
  logLearn(data,'unknown','Theriyaadha kelvi: '+msg);
  const qTopic=topicFromQuestion(msg);
  if(qTopic && !tt.studyQueue.includes(qTopic)) tt.studyQueue.push(qTopic);
  generateProposals(data);
  if(tt.unknownCounts[msg]>=3)
    return {reply:'Idha nee marubadiyum kekura da, enakku innum theriyala. Ipdi solli kodu:\nteach: '+msg+' => un badhil\nAppo naane kathukittu upgrade aagiduven.'};
  const generated=extreme.markovGenerate(data,msg);
  if(generated && msg.length>12) return {reply:chat.fallback(data,msg)+' '+generated};
  return {reply:chat.fallback(data,msg)};
}
async function answer(data,message){
  const t=ensureTraining(data);
  const msg=String(message||'').trim();
  t.chats++;
  // Auto-learn safe facts/definitions/corrections from normal chat first.
  if(!/^(teach|correct|remember|task)\s*:/i.test(msg)){
    const learnedReply=extractAutoLearn(data,msg);
    if(learnedReply){ maybeSelfTrain(data); return {reply:learnedReply}; }
  }
  const out=await answerInner(data,message);
  data.convo.turns=(data.convo.turns||0)+1;
  // Remember last real question so a correction can auto-create its teach line.
  if(!/^(teach|correct|remember|task)\s*:/i.test(msg) && !/^(good|bad|wrong|thappu|super|correct|semma|help|learned|upgrade|training|status|retrain|memories|tasks)$/i.test(norm(msg)))
    t.lastQuestion=msg;
  maybeSelfTrain(data);
  return out;
}
module.exports={answer,retrain,selfTrain,selfStudyOnce,learnFromWeb,trainingStatus,teach,generateProposals,HELP,norm,canon,similarity,extremeStats:()=>Object.assign(extreme.stats(),{kb:KB.length,vocabWords:Object.keys(VOCAB).length})};
