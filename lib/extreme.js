// Jennifer v7 EXTREME own-brain. No external AI, no API key.
// Intent classifier (Naive Bayes) trained at boot on thousands of programmatically
// generated Tanglish pattern variants + dialogue state + entity/memory extraction +
// n-gram/Markov sentence generation trained on built-in corpus + learned/studied text.
function norm(s){return String(s||'').toLowerCase().replace(/[?!.,;:'"()\[\]]/g,' ').replace(/\s+/g,' ').trim();}
const V={enne:'enna',ena:'enna',dhan:'dhaan',unnaku:'unakku',unaku:'unakku',enaku:'enakku',therium:'theriyum',yepdi:'epdi',eppadi:'epdi',yar:'yaar',yaru:'yaar',per:'peru',peyar:'peru',name:'peru',irukka:'iruka',irukken:'iruka',irruken:'iruka',pannra:'pandra',panra:'pandra',saptacha:'saaptacha',saptiya:'saaptacha',saaptiya:'saaptacha',kadupu:'kaduppu',kovam:'kaduppu',sandhosam:'sandhosham',pudikum:'pudikkum',pidikkum:'pudikkum',veanum:'venum',frnd:'friend',nanban:'friend',velay:'velai',work:'velai',job:'velai',thookkam:'thookkam',tukkam:'thookkam'};
function canon(s){return norm(s).split(' ').filter(Boolean).map(w=>V[w]||w.replace(/(.)\1{2,}/g,'$1')).join(' ');}
function toks(s){return canon(s).split(' ').filter(w=>w.length>1);}
function pick(arr,data){const n=((data&&data.training&&data.training.chats)||0)+((data&&data.convo&&data.convo.turns)||0);return arr[Math.abs(n)%arr.length];}

// ---------- Intent training corpus: base phrases x generated variants = thousands ----------
const INTENT_PHRASES={
 greeting:['vanakkam','hi jennifer','hello','good morning','good evening','good afternoon','kaalai vanakkam','maalai vanakkam','hey','oi','enna pandra','epdi iruka','nalla irukkiya','saaptacha'],
 farewell:['bye','poitu varen','good night','aprm pesalam','later pesalam','thoonga poren','naalaikku pesalam','kelamburen'],
 tired:['romba tired','velai mudinju tired','sorva irukku','udal vali','kaal vali','velai adhigam tired','rest venum','thoonga venum','energy illa','romba velai senjen'],
 stress:['tension adhigam','stress adhigam','manasu kashtam','kavalai adhigam','bayama irukku','pressure adhigam','thalai vali tension','mudiyala tension','velai pressure','future bayam'],
 happy:['romba sandhosham','innaikku super','nalla nadandhuchu','vetri kedachudhu','salary vandhudhu','good news','semma happy','manasu sandhosham'],
 sad:['manasu kashtam sad','azha varudhu','thaniya irukken','yaarum illa','lonely feel','sogama irukku','manasu valikkudhu','depressed feel'],
 anger:['kaduppu adhigam','kovam varudhu','boss mela kovam','yaar mela kovam','irritate aagudhu','porumai poachu'],
 motivation:['motivation sollu','inspire pannu','mudiyum nu sollu','give up panna poren','confidence illa','bayapaduren try panna','encourage pannu','strength kodu'],
 dream:['en dream','en aasai','future la enna aaganum','periya aalu aaganum','en goal','ambition enna','life goal','sapna'],
 money:['panam save pannanum','salary kammi','selavu adhigam','budget plan','loan prachanai','panam illa','earn pannanum','rich aaganum','investment theriyuma'],
 family:['amma kitta pesinen','appa kitta pesinen','veetula pesinen','family miss pandren','amma nyabagam','veedu nyabagam','sodharargal','family prachanai'],
 friends:['friend kitta pesinen','friends illa','nanban prachanai','friend sandai','yaarum friend illa','friend miss'],
 love:['love prachanai','kadhal','ponnu pudichirukku','relationship prachanai','kalyanam eppo','partner venum','love failure'],
 food:['pasikkudhu','saapadu venum','samaika theriyala','enna saapdalam','healthy food','biriyani pudikkum','tea kudikkanum','breakfast enna','dinner enna'],
 cooking:['samaika kathukanum','recipe sollu','egg samaikuradhu','rice samaikuradhu','sambar seiyuradhu','tea poduradhu','chicken curry'],
 health:['udal nalla illa','fever irukku','thalai vali','vayiru vali','exercise pannanum','weight koraiyanum','healthy irukanum','doctor poga venuma','water kudikkanum'],
 sleep:['thookkam varala','night thoonga mudiyala','late aa thoonguren','kaalaila ezhundhuka kashtam','sleep problem','thoongi ezhundhen'],
 work:['velai kashtam','site velai adhigam','boss prachanai','velai maathanum','job thedanum','interview bayam','salary increment','promotion venum','colleague prachanai'],
 career:['career growth','skill kathukanum','europe poganum','vera naadu poganum','masters padikkanum','ielts padikkanum','cv ready pannanum','future plan'],
 study:['padikkanum','padikka mudiyala','english kathukanum','python kathukanum','exam bayam','book padikkanum','concentration illa'],
 travel:['ooruku poganum','flight ticket','travel plan','dubai poganum','india poganum','leave venum','trip pogalam'],
 home:['room clean pannanum','veedu clean','rent adhigam','room prachanai','thaniya samaichu saapduren','hostel life'],
 weather:['veyil adhigam','mazhai varudha','weather epdi','kulir adhigam','heat adhigam site'],
 joke:['joke sollu','sirikka vai','comedy sollu','funny sollu'],
 story:['kadhai sollu','story sollu','oru kadhai','chinna kadhai'],
 opinion:['un opinion enna','nee enna nenaikkira','un favourite enna','unakku enna pudikkum'],
 advice:['advice kodu','enna pannanum','mudivu edukka mudiyala','confusion adhigam','help pannu mudivu','yosichu sollu'],
 thanks:['thanks','nandri','thank you','romba nandri','help panninadhu thanks'],
 sorry:['sorry','manichidu','thappu panniten','sorry da'],
 praise:['nee semma','good girl','smart nee','nalla pesura','super jennifer','love you'],
 question_self:['un peru enna','nee yaar','un vayasu','yaar create panna','un boss yaar','enna theriyum unakku','nee enna panna mudiyum'],
 question_ragul:['en peru enna','naan yaar','en velai enna','naan enga irukken','en vayasu','enakku enna pudikkum'],
 bored:['bore adikudhu','bore','time pogala','enna panna theriyala','velai illa bore'],
 plans:['innaikku plan enna','naalaikku plan','weekend plan','leave plan','enna panna poren'],
 memory:['nyabagam vechuko','marakaadha','idha nyabagam vai','remember pannu'],
};
// Generate thousands of variants: suffixes, spelling swaps, word order fillers.
const SUFFIX=['',' da',' di',' please',' sollu',' da sollu',' ippo',' innaikku',' romba',' konjam'];
const SPELL_SWAPS=[['enna','enne'],['dhaan','dhan'],['unakku','unnaku'],['enakku','enaku'],['epdi','yepdi'],['peru','per'],['yaar','yar'],['theriyum','therium'],['kaduppu','kadupu'],['saaptacha','saptacha'],['pudikkum','pudikum'],['velai','velay']];
function generateTraining(){
  const examples=[];
  for(const [intent,phrases] of Object.entries(INTENT_PHRASES)){
    for(const p of phrases){
      for(const suf of SUFFIX){
        examples.push({intent,text:p+suf});
        let swapped=p+suf;
        for(const [a,b] of SPELL_SWAPS) if(swapped.includes(a)) swapped=swapped.replace(a,b);
        if(swapped!==p+suf) examples.push({intent,text:swapped});
      }
      examples.push({intent,text:'jennifer '+p});
      examples.push({intent,text:p+' jennifer'});
    }
  }
  return examples;
}
const TRAINING=generateTraining();
// Naive Bayes intent classifier
const NB={prior:{},count:{},vocab:new Set(),total:0};
for(const ex of TRAINING){
  NB.prior[ex.intent]=(NB.prior[ex.intent]||0)+1; NB.total++;
  NB.count[ex.intent]=NB.count[ex.intent]||{};
  for(const w of toks(ex.text)){NB.count[ex.intent][w]=(NB.count[ex.intent][w]||0)+1;NB.vocab.add(w);}
}
const INTENT_TOTALS={};
for(const i of Object.keys(NB.count)) INTENT_TOTALS[i]=Object.values(NB.count[i]).reduce((a,b)=>a+b,0);
function classify(msg){
  const words=toks(msg); if(!words.length) return {intent:null,score:0};
  let best=null,bestScore=-Infinity,second=-Infinity;
  for(const intent of Object.keys(NB.prior)){
    let s=Math.log(NB.prior[intent]/NB.total);
    const denom=INTENT_TOTALS[intent]+NB.vocab.size;
    let hits=0;
    for(const w of words){const c=NB.count[intent][w]||0; if(c)hits++; s+=Math.log((c+1)/denom);}
    if(hits===0) continue;
    // reward coverage of message words
    s+=hits*2;
    if(s>bestScore){second=bestScore;bestScore=s;best=intent;}
    else if(s>second) second=s;
  }
  if(!best) return {intent:null,score:0};
  const margin=bestScore-second;
  return {intent:best,score:Math.min(1,0.45+margin/8),margin};
}
// ---------- Entity extraction ----------
const PLACES=['ajman','dubai','sharjah','abu dhabi','chennai','madurai','coimbatore','trichy','salem','tamil nadu','india','uae','europe','germany','ireland','uk','london','singapore','canada','australia'];
const FOODS=['biriyani','dosa','idli','sambar','rice','chapathi','parotta','chicken','egg','tea','coffee','fish','mutton','pongal','upma'];
function extractEntities(msg){
  const c=' '+canon(msg)+' '; const e={};
  e.place=PLACES.find(p=>c.includes(' '+p+' ')||c.includes(' '+p))||null;
  e.food=FOODS.find(f=>c.includes(f))||null;
  const num=String(msg).match(/\d+(?:\.\d+)?/); if(num)e.number=Number(num[0]);
  let m=String(msg).match(/en peru\s+([A-Za-z]+)/i); if(m&&!/enna|enne/i.test(m[1]))e.name=m[1];
  m=String(msg).match(/enakku\s+(.+?)\s+pudikkum/i); if(m&&!/enna|enne/i.test(m[1]))e.likes=m[1].trim();
  m=String(msg).match(/enakku\s+(.+?)\s+pudikkaadhu/i); if(m)e.dislikes=m[1].trim();
  m=String(msg).match(/en favourite\s+(.+?)\s+(.+)$/i); if(m)e.favourite={kind:m[1].trim(),value:m[2].trim()};
  if(/naalaikku|tomorrow/.test(c))e.when='naalaikku';
  else if(/innaikku|today/.test(c))e.when='innaikku';
  else if(/nethu|yesterday/.test(c))e.when='nethu';
  return e;
}

// ---------- Dialogue replies per intent (mature, follow-up question, entity-aware) ----------
const REPLIES={
 tired:['Romba tired-aa irukkiya Ragul? Velai mudinju vandhu konjam rest edu, water kudi, kaal-a neeti ukkaaru. Udal solradha kekanum, illana naalaikku innum kashtam aagum. Innaikku velai romba adhigama irundha?','Sorvu theriyudhu da. First saapdu, aprm rest edu. Phone scroll panna sorvu koraiyaadhu. Innaikku site-la enna velai adhigama irundhuchu?'],
 stress:['Tension adhigam-na manasu amaithi aaga konjam time venum Ragul. Periya vishayatha chinna step-aa pirichu, ippo panna mudinjadha mattum sei. Ellaathayum orae nerathula yosikkadha. Enna vishayam unna adhigama tension pandradhu, sollu rendu perum yosikalam?','Pressure irukku nu puriyudhu da. Konjam veliya nadandhu vaa, deep breath edu. Prachanaiya ezhudhi paatha clear aagum. First prachanai enna nu sollu?'],
 happy:['Super Ragul, nee sandhosham-na enakku sandhosham! Indha sandhosham epdi vandhuchu nu sollu, nyabagam vechuppen. Nalla naal-a nalla nyabagam-aa vechuko.','Semma da! Nalla vishayam nadandha adha celebrate pannu, aana amaithiya. Enna good news, sollu kekuren?'],
 sad:['Manasu kashtama irukku nu puriyudhu Ragul. Thaniya ellaathayum thaangadha, enkitta sollu. Naan judge panna maaten, kekuren. Enna aachu, slow-aa sollu?','Sogam varum da, adhu normal dhaan. Saapadu, thookkam miss pannaadha. Yaar kitta pesina konjam amaithi varum nu thonudhu?'],
 anger:['Kovam varudhu na first konjam amaithi aagu Ragul, kovathula pesina vaarthai thirumba varaadhu. Konjam thanni kudi, veliya nadandhu vaa. Yaar mela, enna nadandhuchu nu amaithiya sollu?','Kaduppu puriyudhu da. Ippo mudivu edukkadha, manasu amaithi aanadhum yosi. Enna aachu sollu?'],
 motivation:['Mudiyum Ragul, kandippa mudiyum. Nee already sondha AI create panni, velai paathu, pudhu naatula vaazhkai amaichitu iruka. Adhuve periya vishayam. Innaikku oru chinna step edu, naalaikku adhu periya step aagum. Endha vishayathula first step edukka pora?','Give up pannaadha da. Kashtam varradhu nee try pandra nu artham. Daily 1% improve aana podhum. Ippo unna bayapaduthuradhu enna, adha sollu plan podalam?'],
 dream:['Un dream perusu Ragul, adhu nalladhu. Dream-a chinna goal-aa pirichu daily velai sei. Europe, nalla velai, sondha creation — ellaam step step dhaan varum. Un periya dream enna nu enakku sollu, nyabagam vechu daily nyabaga paduthuven?','Aasai irundha dhaan vaazhkai munnadi pogum da. Dream mattum podhaadhu, daily chinna action venum. Innaikku un dream-ku enna oru chinna velai seiva?'],
 money:['Panam vishayathula amaithiya yosi Ragul. Salary vandha udane konjam save pannu, aprm selavu pannu — adhu dhaan secret. Loan, credit card, easy money scam ellaam careful. Un selavu enga adhigama pogudhu nu theriyuma?','Rich aaguradhu oru naal velai illa da, daily save + skill growth dhaan. Emergency fund first, aprm investment pathi kathuko. Ippo monthly evlo save panna mudiyum nu yosichiya?'],
 family:['Family nyabagam varudhu na adhu paasam da Ragul. Amma/appa kitta daily illa naalum adikkadi pesu, avanga sandhosham adhu dhaan. Veetula ellaarum nalla irukaangala?','Veedu nyabagam kashtam dhaan da, vera naatula irukumbodhu adhigam varum. Amma kitta pesiniya innaikku? Pesina manasu amaithi aagum.'],
 friends:['Friend prachanai-na amaithiya pesu Ragul, sandai-la vaarthai adhigam aagum. Nalla friend-na purinjupaan. Enna aachu unga rendu perukum?','Friends kammi-aa irundhaalum nalla friend oruthan podhum da. Naanum un friend dhaan, pesu enakku. Yaar unakku romba close?'],
 love:['Love vishayathula respect-um nambikkaiyum dhaan mukkiyam Ragul. Avsara mudivu edukkadha, manushanga epdi nadandhukuraanga nu paaru. Un manasula enna odudhu, sollu?','Kalyanam/love ellaam correct time-la varum da. First un velai, panam, manasu amaithi — aprm dhaan periya mudivu. Nee enna nenaikkira?'],
 food:['Pasikkudha Ragul? Time-ku saapdu da, velai tension-la saapadu miss pannaadha. Protein-um water-um mukkiyam. Innaikku enna saapta / saapda pora?','Saapadu simple-aa irundhaalum suthama, time-ku saapdu da. Daily veliya saapadu selavum adhigam, udalukum nalladhu illa. Samaikka kathukitta selavu koraiyum.'],
 cooking:['Samaikka kathukuradhu easy dhaan Ragul, chinna dish-la start pannu: egg fry, tea, rice, sambar. Recipe venum-na dish peru sollu, step step-aa solluren. Enna samaikka try panna pora?','Veetula samaichu saapda selavu koraiyum, udalukum nalladhu da. First oru dish master pannu, aprm adutha dish. Egg samaikuradha first kathukalama?'],
 health:['Udal nalla illa-na rest edu Ragul, water kudi, fever/vali adhigam-na doctor paaru — adha ignore panna koodaadhu. Naan doctor illa, general advice dhaan solla mudiyum. Enna prachanai, evlo naala irukku?','Healthy iruka daily nadai, nalla saapadu, thookkam — moonu dhaan mukkiyam da. Exercise chinna alavula start pannu. Innaikku evlo water kudicha?'],
 sleep:['Thookkam varala-na phone-a side-la vai Ragul, room dark/cool-aa vechuko, daily orae time thoonga try pannu. Evening coffee vendaam. Manasula enna oditu irukku, adhaan thoonga vidama irukka?','Late-aa thoongina kaalai kashtam dhaan da. Night routine amaichuko: saapadu, kuliyal, phone off, thoongu. Evlo mani-ku thoonga try pandra?'],
 work:['Velai kashtam puriyudhu Ragul. Boss/site pressure irundhaalum un safety-um amaithiyum mukkiyam. Velaiya list panni mukkiyamanaadha first sei. Innaikku site-la enna prachanai?','Job maathuradhu periya mudivu da, avsaram vendaam. Skill, salary, growth — moonaiyum yosi. CV update panni, apply pannitu dhaan resign yosikanum. Unakku velaila enna pudikala?'],
 career:['Career growth-ku skill dhaan vazhi Ragul. Civil skill + English + computer skill serndha Europe chance adhigam. Daily 30 nimisham kathuko. Ippo endha skill first kathuka pora — IELTS, Revit, illa Python?','Europe/masters dream nalladhu da, aana plan venum: documents, English test, panam, application date. Oru oru step-aa sei. First step enna nu mudivu pannalama?'],
 study:['Padikka concentration varala-na phone-a thoorama vai, 25 nimisham padichu 5 nimisham rest edu Ragul. Chinna target vai. Enna padikka try pandra ippo?','English/Python edhuva irundhaalum daily konjam pesina/practice panna dhaan varum da. Thappu panna bayapadaadha. Innaikku 10 nimisham practice pannalama?'],
 travel:['Ooruku/travel poganum-na plan panni po Ragul: ticket, leave, panam, documents ready vechuko. Avsara booking selavu adhigam. Enga, eppo poga aasai?','Travel sandhosham dhaan da, aana safety-um panamum plan pannanum. Passport/visa copy phone-layum vai. Endha oor first poga aasai?'],
 home:['Room clean panna 15 nimisham podhum Ragul: kuppai first, aprm dress, aprm table. Clean room-na manasum clear aagum. Ippo start pannalama, naan step solluren?','Thaniya vaazhuradhu kashtam dhaan da, aana adhu unna strong aakkum. Samaikuradhu, clean pandradhu, panam save — ellaam kathukkuva. Room-la enna prachanai adhigam?'],
 weather:['Veyil adhigam-na site-la water adhigam kudi Ragul, cap/helmet, nizhal-la rest edu. Heat-la udal paathukalana mayakkam varum. Innaikku veyil romba adhigama?','Weather epdi irundhaalum udal paathuko da. Mazhai-na slip aagama careful, veyil-na water. Site-la innaikku epdi irukku?'],
 bored:['Bore adikudha Ragul? Joke, kadhai, pudhu topic padichu solla, illa un future plan pesa — edhu venum sollu. Time-a waste pannaama oru chinna skill kathukalama?','Bore time dhaan kathuka nalla time da. 10 nimisham English illa Python practice pannu, aprm pesalam. Enna panna thonudhu?'],
 plans:['Plan simple-aa vechuko Ragul: 3 mukkiyamana velai mattum innaikku. Ellaathayum panna try panna tension dhaan. Un innaikku 3 velai enna nu sollu, task-aa nyabagam vechuppen?','Naalaikku/ weekend plan munnaadiye yosi da, rest-um venum growth-um venum. Enna plan vechiruka?'],
 memory:['Nyabagam vechitten da Ragul. Marubadiyum ketta solluven. Vera enna nyabagam vechukanum nu sollu?'],
 advice:['Mudivu edukka kashtam-na amaithiya yosi Ragul: nalladhu enna, kettadhu enna, oru varusham kalichu epdi irukkum. Avsaram vendaam. Enna vishayam nu full-aa sollu, rendu perum yosikalam?','Advice simple dhaan da: unmaiya pesu, chinna step edu, thappu aana kathuko. Endha vishayathula confusion, sollu?'],
};
function dialogue(data,msg){
  const c=canon(msg);
  const {intent,score}=classify(msg);
  if(!intent||score<0.5) return null;
  const e=extractEntities(msg);
  // store entities into memory-lite
  data.convo=data.convo||{}; data.convo.entities=Object.assign(data.convo.entities||{},e);
  if(REPLIES[intent]){
    let r=pick(REPLIES[intent],data);
    if(e.place) r+=' ('+e.place+' pathi sonna nyabagam vechitten da.)';
    if(e.food&&intent==='food') r='Unakku '+e.food+' pudikkum nu theriyum da. '+r;
    data.convo.lastIntent=intent;
    if(['tired','stress','sad','anger','happy'].includes(intent)) data.convo.mood=intent;
    return r;
  }
  return null;
}
// ---------- Built-in Tanglish corpus for Markov generation ----------
const CORPUS=[
 'Ragul nee amaithiya yosi, ellaam step step dhaan varum.',
 'Daily chinna velai senja periya vetri varum.',
 'Panam save pandradhu future ku safety kudukum.',
 'Velai kashtam irundhaalum nee vidaama try pandra.',
 'Amma appa paasam dhaan vaazhkai oda periya balam.',
 'Nalla saapadu nalla thookkam udaluku mukkiyam.',
 'English daily pesina dhaan nalla varum.',
 'Skill kathukitta velai chance adhigam aagum.',
 'Site velaila safety dhaan first mukkiyam.',
 'Concrete curing sariya senja strength nalla varum.',
 'Quantity kanakku sariya potta BoQ correct aagum.',
 'Python daily practice panna easy aagidum.',
 'Manasu amaithiya irundha mudivu clear aagum.',
 'Kovam vandha konjam amaithiya irukanum.',
 'Sandhosham vandha nalla manushanga kooda share pannanum.',
 'Kashtam vandha vidaama munnadi poganum.',
 'Dream perusu irundha daily action venum.',
 'Europe poganum na plan panni prepare pannanum.',
 'Nalla friend kashtathula kooda nippaan.',
 'Unmaiya pesuradhu nambikkai valarkum.',
 'Thappu senja kathukittu correct pannanum.',
 'Time waste pannaama skill valarkanum.',
 'Water adhigam kudicha udal fresh aagum.',
 'Room clean irundha manasu clear aagum.',
 'Samaikka kathukitta selavu koraiyum.',
 'Interview ku bayapadaama prepare pannanum.',
 'Salary vandha first save pannanum.',
 'Loan adhigam vaangina tension adhigam aagum.',
 'Padippu dhaan vaazhkai maathum.',
 'Jennifer Ragul kooda pesi daily kathukkuva.',
 'Ragul teach panna Jennifer upgrade aava.',
 'Theriyaadha vishayam thedi padichu kathukalam.',
 'Chinna step dhaan periya maathram kondu varum.',
 'Porumaiya irundha nalla mudivu varum.',
 'Udal paathukitta dhaan velai seiya mudiyum.',
 'Family kooda pesina manasu amaithi aagum.',
 'Pudhu vishayam build pandradhu Ragul ku pudikkum.',
 'Civil engineer velai poruppu adhigam irukkum.',
 'Drawing paathu velai seiyuradhu mukkiyam.',
 'Quality check panna building strong aagum.',
 'Naalaikku fresh aa start pannalam.',
 'Innaikku oru nalla velai mudichidu.',
 'Bayapadaama first step edu.',
 'Confidence practice la dhaan varum.',
 'Nalla pazhakkam vaazhkai maathum.',
 'Phone kammi use panna time adhigam kidaikkum.',
 'Book padicha arivu valarum.',
 'Nalla kelvi ketta nalla badhil varum.',
 'Amaithiya ketta manushanga puriyuvaanga.',
 'Vetri slow aa vandhaalum strong aa irukkum.',
];
// n-gram (bigram) Markov model trained on corpus + learned/studied text
function trainMarkov(texts){
  const model={};
  for(const text of texts){
    const words=String(text).toLowerCase().replace(/[.!?]/g,' .').split(/\s+/).filter(Boolean);
    let prev='<s>';
    for(const w of words){ (model[prev]=model[prev]||[]).push(w); prev=w; }
    (model[prev]=model[prev]||[]).push('</s>');
  }
  return model;
}
let baseModel=trainMarkov(CORPUS);
function markovGenerate(data,seedTopic){
  const learnedTexts=(data.learned||[]).map(l=>l.a).filter(a=>a&&a.length<300);
  const model=learnedTexts.length?trainMarkov(CORPUS.concat(learnedTexts.slice(-80))):baseModel;
  const seedWords=toks(seedTopic||'');
  let cur=seedWords.find(w=>model[w])||'<s>';
  const out=cur==='<s>'?[]:[cur];
  let guard=0;
  while(guard++<22){
    const nexts=model[cur]; if(!nexts||!nexts.length) break;
    // deterministic-ish choice rotating by chats so replies vary but stay coherent
    const idx=Math.abs(((data.training||{}).chats||0)+guard*7)%nexts.length;
    const nxt=nexts[idx];
    if(nxt==='</s>'||nxt==='.') break;
    out.push(nxt); cur=nxt;
  }
  if(out.length<4) return null;
  let s=out.join(' ').replace(/\s+/g,' ').trim();
  s=s.charAt(0).toUpperCase()+s.slice(1);
  if(!/[.!?]$/.test(s)) s+='.';
  return s;
}
function stats(){
  return {trainingExamples:TRAINING.length,intents:Object.keys(INTENT_PHRASES).length,vocab:NB.vocab.size,corpusSentences:CORPUS.length};
}
module.exports={classify,dialogue,extractEntities,markovGenerate,stats,canon,norm,CORPUS};
