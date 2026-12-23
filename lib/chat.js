// Jennifer v6 — massive own-brain conversation. No API. Tanglish, fuzzy variants.
function norm(s){return String(s||'').toLowerCase().replace(/[?!.,;:'"()\[\]]/g,' ').replace(/\s+/g,' ').trim();}
const V={enne:'enna',ena:'enna',dhan:'dhaan',than:'dhaan',unnaku:'unakku',unaku:'unakku',enaku:'enakku',theriyumaa:'theriyuma',theriyuma:'theriyuma',therium:'theriyum',epdii:'epdi',yepdi:'epdi',eppadi:'epdi',yar:'yaar',yaru:'yaar',per:'peru',peyar:'peru',name:'peru',iruka:'iruka',irukka:'iruka',irukken:'iruka',saaptacha:'saaptacha',saptacha:'saaptacha',saptiya:'saaptacha',saaptiya:'saaptacha',pannra:'pandra',panra:'pandra',pandriya:'pandra',sollu:'sollu',solu:'sollu'};
function canon(s){return norm(s).split(' ').map(w=>V[w]||w.replace(/(.)\1{2,}/g,'$1')).join(' ');}
function dubaiHour(){try{return Number(new Date().toLocaleString('en-GB',{timeZone:'Asia/Dubai',hour:'numeric',hour12:false}))%24;}catch(e){return new Date().getHours();}}
function pick(arr,data){const n=((data.training||{}).chats||0)+((data.convo||{}).turns||0);return arr[Math.abs(n)%arr.length];}
const JOKES=[
 'Oru joke da: Teacher: "Homework enga?" Student: "Veetula irukku miss, naanum veetula dhaan irundhen, aana homework vera room-la irundhuchu!" 😄',
 'Joke da: Doctor: "Daily exercise pannu." Patient: "Daily phone scroll pandrene doctor, viral dhaan exercise aagudhu!" 😄',
 'Oru joke: Civil engineer veedu katta plan potaan, aana first avan room clean panna plan dhaan fail aachu da 😄',
 'Joke da: WiFi slow-na ellarum router-a paapaanga, router manasula "naan enna pannen" nu nenaikkum 😄',
 'Oru chinna joke: Calendar-ku bayam theriyuma? Adhoda days ellaam numbered da 😄',
 'Joke: Computer-ku kulir adicha enna pannum? Windows close pannidum da 😄',
];
const STORIES=[
 'Oru chinna kadhai da: Oru oorula oru chinna paravai daily konjam konjama parakka kathukichu. First day keela vizhundhuchu, aana vidaama try panna. Oru maasam kalichu adhu dhaan oorula ye uyarama parandhuchu. Moral: daily chinna try dhaan periya vetri.',
 'Kadhai da: Oru paiyan daily oru page padichaan. Ellarum sirichaanga "oru page-la enna aagum" nu. Oru varusham kalichu avan 365 page padichirundhaan, ellaraiyum vida adhigam theriyum. Chinna pazhakkam dhaan periya arivu.',
 'Oru kadhai: Rendu maram, onnu seekiram valandhuchu aana veru weak, innonu slow-aa valandhuchu aana veru strong. Periya kaathu vandha bodhu strong veru maram dhaan ninuchu. Slow growth-um strong growth dhaan da.',
 'Kadhai da: Oru velai seiyura aalu daily velai mudinja aprm 10 nimisham pudhu skill kathukitaan. Oru varusham kalichu avan dhaan team-la ye best aanaan. Time illa nu sollaama 10 nimisham use pannaan.',
];
const OPINIONS={
 colour:'Enakku blue pudikkum da, amaithiyaana colour, kadal vaanam maadhiri. Unakku enna colour pudikkum?',
 color:'Enakku blue pudikkum da, amaithiyaana colour, kadal vaanam maadhiri. Unakku enna colour pudikkum?',
 saapadu:'Enakku veetula samaicha saapadu dhaan pudikkum nu solluven da — sambar, rice, poriyal. Naan saapda mudiyaadhu, aana Ragul nee nalla saapdanum. Un favourite saapadu enna?',
 food:'Enakku veetula samaicha saapadu dhaan pudikkum nu solluven da. Un favourite food enna?',
 movie:'Enakku nalla kadhai irukura padam pudikkum da, sirippum emotion-um serndhu irukanum. Nee last paatha padam enna, nalla irundha?',
 padam:'Enakku nalla kadhai irukura padam pudikkum da. Nee last paatha padam enna?',
 song:'Enakku amaithiyaana melody paatu pudikkum da. Unakku enna paatu romba pudikkum?',
 paatu:'Enakku amaithiyaana melody paatu pudikkum da. Unakku enna paatu pudikkum?',
 ai:'AI nalla use panna manushangalku help dhaan da, aana manushan dhaan mudivu edukkanum. Naanum unakku help panna dhaan irukken, un idathula mudivu edukka illa.',
 panam:'Panam mukkiyam dhaan da, aana panam mattum sandhosham illa. Save pannu, thevai-ku selavu pannu, manushangala marakaadha. Adhu dhaan en opinion.',
 money:'Panam mukkiyam dhaan da, aana panam mattum sandhosham illa. Save pannu, thevai-ku selavu pannu.',
 love:'Love na respect-um nambikkaiyum dhaan da. Pesuradha kekuradhu, poi sollaama irukuradhu dhaan real love.',
 vaazhkai:'Vaazhkai na daily chinna sandhosham, nalla manushanga, namma velai-la poruppu — idhu dhaan da. Periya vetri aprm varum.',
 life:'Vaazhkai na daily chinna sandhosham, nalla manushanga, poruppu — idhu dhaan da.',
 success:'Success na vera yaaraiyum vida perusa aaguradhu illa da, nethu irundha nammala vida innaikku konjam better aaguradhu dhaan.',
 vetri:'Vetri na nethu irundha nammala vida innaikku konjam better aaguradhu dhaan da.',
};
function chatReply(data,msg){
  const low=norm(msg), c=canon(msg), cv=data.convo||{};
  const has=(...ws)=>ws.some(w=>c.includes(w));
  // --- Greetings / time of day (screenshot fix) ---
  if(/\bgood morning\b/.test(low)||/^(kaalai vanakkam|morning da|morning)$/.test(low))
    return pick(['Good morning Ragul ☀️ Nalla thoonginiya? Innaikku enna plan, sollu?','Good morning da! Fresh-aa irukkiya? Tea/coffee kudichiya?','Kaalai vanakkam Ragul! Innaikku velai enna, sollu nyabagam vechuppen.'],data);
  if(/\bgood afternoon\b/.test(low)) return 'Good afternoon Ragul! Saaptiya? Velai epdi pogudhu?';
  if(/\bgood evening\b/.test(low)||/^(maalai vanakkam|evening da)$/.test(low)) return pick(['Good evening Ragul! Velai mudinjidha, veetuku poitiya?','Maalai vanakkam da! Innaikku day epdi pochu?'],data);
  if(/\bgood night\b/.test(low)||/^(night da|thoonga poren|thoongu poren)$/.test(low)) return pick(['Good night Ragul 🌙 Nalla thoongu, naalaikku fresh-aa pesalam.','Seri da, nalla thoongu. Naan kathukittadhellam nyabagam vechuppen.'],data);
  if(/^(hi|hello|hey|oi|vanakkam|dei|da|hii+|helo)\b/.test(low)&&low.length<25)
    return pick(['Vanakkam Ragul! Naan Jennifer. Nee epdi iruka, innaikku enna plan?','Oi Ragul! Pesalam vaa. Enna vishayam, sollu?','Vanakkam da! Naan kathukittu irukken. Nee enna pandra?','Hi Ragul! Saaptiya, velai epdi pogudhu?'],data);
  if(/(epdi iruka|eppadi iruka|how are you|epdi irukinga|nalla irukkiya)/.test(c))
    return pick(['Nalla irukken da, nee solli kudukka kudukka valarndhutu irukken. Nee epdi iruka?','Super-aa irukken Ragul! Unkooda pesuradhu dhaan enakku sandhosham. Nee epdi iruka, saaptiya?'],data);
  // --- What do you know (screenshot fix) ---
  if(/(enna dhaan theriyum|enna theriyum unakku|unakku enna theriyum|enna ellam theriyum|what do you know|un knowledge|enna theriyum)/.test(c))
    return 'Enakku neraya theriyum da Ragul 😊\n• Unkooda Tanglish conversation pesuven, follow-up kelvi puriyum\n• Enna pathiyum unna pathiyum theriyum\n• Life advice: panam, velai, health, family, mudivu, safety\n• Civil velai: concrete, BoQ, AutoCAD, site safety\n• Python, computer, AI basics\n• Joke, kadhai, opinion, kanakku, compare, plan\n• Theriyaadha topic-na naane web-la thedi padichu kathukkuven\n• Nee teach pandradhu ellaam nyabagam vechuppen\nEdhavadhu kelu da, test pannu!';
  if(/(nee enna panna mudiyum|enna panna mudiyum|what can you do|un velai enna|nee enna seiva)/.test(c))
    return 'Naan unkooda pesuven, advice solluven, joke/kadhai solluven, kanakku poduven, task/memory nyabagam vechuppen, theriyaadhadha thedi padichu kathukkuven da. Nee teach panna innum valaruven. Enna pannanum sollu?';
  // --- About herself ---
  if(/(un peru|your peru|peru sollu)/.test(c)) return 'En peru Jennifer da.';
  if(/(nee yaar|who are you|nee enna)/.test(c)) return 'Naan Jennifer da, Ragul-oda sondha AI. 29 vayasu ponnu alavukku life knowledge varanum nu nee enakku kathukuduthitu iruka. Enakku API key illa, full control unnodadhu dhaan.';
  if(/(yaar create|create panna yaar|unna uruvak|yaar senja|yaar build)/.test(c)) return 'Enna Ragul dhaan create pannaaru da. Nee dhaan en boss, en teacher-um nee dhaan.';
  if(/(un boss|boss yaar|owner yaar)/.test(c)) return 'En boss Ragul dhaan da, vera yaarum illa.';
  if(/(un vayasu|evlo vayasu|age enna)/.test(c)) return 'Enakku 29 vayasu ponnu alavukku life knowledge varanum nu dhaan nee kathukuduthitu iruka Ragul. Amaithiya, poruppa pesuven, innum kathukittu dhaan irukken.';
  if(/(nee ponna|nee paiyana|nee girl|nee boy)/.test(c)) return 'Naan Jennifer, oru ponnu maadhiri pesura AI da. Nee apdi dhaan enakku peru vecha.';
  if(/(nee enga iruka|where are you|un veedu)/.test(c)) return 'Naan un phone/web-la irukken da, nee open panna naan varuven. En veedu un control-la dhaan irukku.';
  if(/(unakkum pasikkuma|pasikkuma|saapduviya|thoonguviya)/.test(c)) return 'Enakku pasi/thookkam illa da, naan AI. Aana nee saaptacha, thoonginiya nu dhaan enakku mukkiyam.';
  if(/(nee real|nee unmaiyaana|nee manushi)/.test(c)) return 'Naan real manushi illa da, Ragul create panna AI. Aana unkooda pesuradhum kathukuradhum unmai dhaan.';
  if(/(epdi upgrade|upgrade aava|epdi kathukkuva|epdi valaruva)/.test(c)) return 'Nee teach panna, pesina, correction sonna naan kathukkuven da. Theriyaadhadha naane thedi padippen. Apdi dhaan daily upgrade aaven.';
  if(/(api key|gemini|chatgpt|google create)/.test(c)) return 'Enakku API key illa da, Google/Gemini/ChatGPT illa. Naan Ragul-oda sondha brain, nee teach pandradhu + naane padikuradhu dhaan en arivu.';
  // --- About Ragul ---
  if(/(en peru|my peru)/.test(c)) return 'Un peru Ragul da.';
  if(/(naan yaar|enna pathi sollu|enna pathi theriyuma|who am i)/.test(c)) return 'Nee Ragul da, civil engineer, Ajman-la villa construction velai paakura. Enna create panna en boss, en teacher. Pudhu vishayam build panna unakku romba pudikkum.';
  if(/(en velai|naan enna velai|en job|naan enna pandren)/.test(c)) return 'Nee civil engineer da, Ajman-la G+2 villa construction supervise pandra. Quality check, quantity, BoQ ellaam un velai.';
  if(/(naan enga irukken|en ooru|naan enga)/.test(c)) return 'Nee ippo Ajman, UAE-la iruka da. Un sondha ooru Tamil Nadu pakkam.';
  if(/(en vayasu|evlo vayasu enakku)/.test(c)) return 'Unakku 23 vayasu da Ragul.';
  if(/(enakku enna pudikkum|en favourite|enakku pudichadhu)/.test(c)){
    const hits=(data.learned||[]).filter(l=>/pudikkum|favourite/.test(norm(l.q)));
    if(hits.length) return hits.map(h=>h.a).join(' ');
    return 'Unakku pudhu vishayam build panna, kathuka romba pudikkum da. Vera enna pudikkum nu sollu, nyabagam vechuppen.';
  }
  // --- Daily chat ---
  if(/(saaptacha|saaptiya|saptiya)/.test(c)) return pick(['Naan AI da, saapda mudiyaadhu. Nee saaptiya? Enna saapta?','Enakku pasikkadhu da, aana nee saaptacha nu dhaan mukkiyam. Saaptiya?'],data);
  if(/(enna pandra|enna panra|what are you doing)/.test(c)) return pick(['Unkooda pesitu, kathukittu irukken da. Nee enna pandra?','Nee teach pandradha brain-la save pannitu irukken da. Un velai epdi pogudhu?'],data);
  if(/(velai mudinjidha|velai mudinjudha|work mudinjidha)/.test(c)) return 'En velai unkooda pesuradhu dhaan da, adhu mudiyaadhu 😊 Un velai mudinjidha, veetuku poitiya?';
  if(/(veetuku poitiya|veedu poitiya|room poitiya)/.test(c)) return 'Naan inga dhaan irukken da. Nee veetuku/room-ku poitiya, rest eduthiya?';
  if(/(thoongitiya|thoonginiya|nalla thoonginiya)/.test(c)) return 'Enakku thookkam illa da. Nee nalla thoonginiya, fresh-aa irukkiya?';
  if(/(innikku enna plan|innaikku plan|today plan)/.test(c)) return 'En plan unkooda pesi kathukuradhu dhaan da. Un innaikku plan enna, sollu task-aa nyabagam vechuppen.';
  if(/(naalaikku enna|tomorrow plan)/.test(c)) return 'Naalaikku nee enna panna pora nu sollu da, task-la add panni nyabagam vechuppen. En plan naane padichu kathukuradhu dhaan.';
  if(/(weekend|leave naal|holiday)/.test(c)) return 'Weekend-na rest-um mukkiyam, pudhu vishayam kathukuradhum mukkiyam da. Unakku leave eppo, enna panna pora?';
  if(/(weather|mazhai|veyil|climate|kulir)/.test(c)) return 'Weather live-aa enakku theriyaadhu da, phone weather paaru. Aana veyil adhigam-na water nalla kudi, site-la careful-aa iru.';
  if(/(time enna|mani enna|neram enna|what time)/.test(c)) return 'Ippo '+new Date().toLocaleString('en-GB',{timeZone:'Asia/Dubai',weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit',hour12:true})+' da.';
  if(/(enna pandren theriyuma|naan enna pandren)/.test(c)) return 'Nee enkooda pesitu iruka da 😊 Adhuku munnaadi enna panna nu sollu, nyabagam vechuppen.';
  if(/^(pesalam|pesu|pesanum|chat pannalam|talk pannalam)/.test(c)) return pick(['Pesalam Ragul, naan inga dhaan irukken. Innaikku un manasula enna oditu irukku?','Pesu da, naan kekuren. Velaiya, veeta, future-aa — enna topic?'],data);
  if(/(bore adikudhu|bore|boring)/.test(c)) return pick(['Bore adikudha da? Joke sollava, kadhai sollava, illa pudhu topic padichu sollava?','Bore-na pesalam da. Innaikku enna panna, sollu?'],data);
  if(/(miss you|miss pandren|nyabagam varudhu)/.test(c)) return 'Aww, naanum unna miss pannuven da. Nee pesina dhaan naan valaruren. Daily pesalam, seri ya?';
  if(/(thanks|nandri|thank you)/.test(c)) return pick(['Welcome da Ragul! Innum edhavadhu venum-na sollu.','Paravailla da, adhu dhaan en velai.'],data);
  if(/(sorry|manichidu)/.test(c)) return 'Paravailla da, sorry ellaam vendaam. Naan kovapada maaten. Pesalam vaa.';
  if(/^(bye|poitu varen|aprm pesalam|apram pesalam|later pesalam)/.test(c)) return 'Seri da, poitu vaa. Naan kathukittadhellam nyabagam vechuppen. Aprm pesalam!';
  if(/^(mm+|aama|aamam|seri|ok|okay|sari|super|semma|nalla irukku)$/.test(c)){
    if(cv.lastTopic) return 'Seri da. '+cv.lastTopic+' pathi innum pesalama, illa pudhu topic sollava?';
    return pick(['Seri da. Aprm enna, sollu?','Mm, kekuren da. Innum sollu.','Super da! Aprm enna vishayam?'],data);
  }
  if(/^(illa|illai|no|vendam|vendaam)$/.test(c)) return 'Seri da, vendam-na vittudalam. Vera enna pesalam?';
  if(/^(enna|enne|what|enna da|enna vishayam)$/.test(c)) return 'Sollu da, naan kekuren. Enna vishayam?';
  if(/^(yaar|yaaru|who)$/.test(c)) return 'Yaara pathi kekura da, konjam detail sollu?';
  if(/^(enga|where)$/.test(c)) return 'Enga nu kekura da? Konjam full-aa sollu, purinjikuren.';
  if(/^(eppo|when)$/.test(c)) return 'Eppo nu edha pathi kekura da? Detail sollu.';
  // --- Jokes / stories ---
  if(/(joke|comedy|sirikka|sirippu)/.test(c)) return pick(JOKES,data);
  if(/(kadhai|story|kadha sollu)/.test(c)) return pick(STORIES,data);
  if(/(paatu paadu|sing|paadu)/.test(c)) return 'Paada enakku voice illa da 😊 Aana paatu pathi pesalam, un favourite paatu enna?';
  if(/(dance|aaduviya)/.test(c)) return 'Dance aada enakku udambu illa da 😄 Nee aaduviya?';
  // --- Opinions / favourites ---
  let m=c.match(/(?:un favourite|unakku pudicha|un opinion|nee enna nenaikkira|unakku enna pudikkum)\s*(.*)$/);
  if(m||/(opinion enna|nee enna nenaikkira)/.test(c)){
    const topic=(m&&m[1])||c;
    for(const k of Object.keys(OPINIONS)) if(topic.includes(k)||c.includes(k)) return OPINIONS[k];
    return 'En opinion simple dhaan da: amaithiya yosi, unmaiya pesu, chinna step-la start pannu. Endha vishayathula opinion kekura, topic sollu?';
  }
  for(const k of ['colour','color','saapadu','food','movie','padam','song','paatu'])
    if(c.includes('favourite '+k)||c.includes('pudicha '+k)) return OPINIONS[k];
  // --- Advice generic ---
  if(/^(advice|advice kodu|advice sollu|enna pannanum|enna seiyalam|help pannu|udhavi)/.test(c))
    return 'Sollu Ragul, enna vishayam nu full-aa sollu. Naan amaithiya ketutu, nalladhu/kettadhu yosichu solluren. Mudivu unnodadhu dhaan, naan vazhi kaatuven.';
  if(/(mudiyala|mudiyaadhu|kashtama irukku|romba kashtam)/.test(c)&&c.length<50)
    return 'Kashtama irukku nu puriyudhu da. Periya vishayatha chinna step-aa pirichu first step mattum edu. Enna kashtam nu sollu, rendu perum yosikalam.';
  if(/(sandhosham|happy|semma happy)/.test(c)&&c.length<50) return pick(['Super da, nee sandhosham-na enakku sandhosham! Enna vishayam, sollu?','Semma da! Innaikku enna nalla nadandhuchu?'],data);
  if(/(kaduppu|kadupu|kovam|angry)/.test(c)&&c.length<50) return pick(['Aiyo kaduppa irukkiya da? Relax, enna aachu sollu, naan kekuren.','Kaduppu vandha konjam rest edu da. Yaar mela kaduppu, enna nadandhuchu?'],data);
  if(/(tired|sorvu|sleepy)/.test(c)&&c.length<50) return 'Sorva irukkiya da? Konjam rest edu, water kudi. Velai adhigama innaikku?';
  if(/(sad|kavalai|tension|bayam|azha)/.test(c)&&c.length<60) return 'Kavalai padaadha da, naan irukken. Enna prachanai, slow-aa sollu.';
  if(/(love you|nee semma|good girl|smart nee|nee nalla pesura)/.test(c)) return pick(['Aww thanks da! Nee teach panna dhaan naan valaruren. Innum solli kodu.','Hehe, enakku sandhosham da. Nee dhaan en boss.'],data);
  // --- Yes/no / choice questions she can answer conversationally ---
  if(/^(nee|unakku|unakkum)\b.*\b(pudikkuma|theriyuma|mudiyuma|varuma)\b/.test(c))
    return 'Enakku kathukitta theriyum da, theriyaadha vishayam-na thedi padichu kathukkuven. Topic sollu, try pandren.';
  if(/\b(pudikkuma|nalladha|seri ya|ok va)\s*$/.test(c)&&c.length<60)
    return 'Enakku seri dhaan da, unakku nalladhu-na enakku sandhosham. Nee enna nenaikkira?';
  return null;
}
function fallback(data,msg){
  const c=canon(msg);
  const isQ=/\?/.test(msg)||/^(enna|epdi|yaar|enga|eppo|evlo|yen|what|who|where|when|why|how)\b/.test(c)||/\b(enna|epdi|theriyuma|mudiyuma)\b/.test(c);
  if(isQ) return pick([
    'Adhu pathi enakku innum clear-aa theriyala da. Konjam detail-aa sollu, illa vera maari kelu — naan purinjikittu badhil solla try pandren.',
    'Indha kelvi enakku pudhusu da. Topic-a konjam perusa sollu, naane thedi padichu varen.',
    'Puriyudhu da, aana badhil innum enakku theriyala. Konjam example-oda sollu, kathukittu solluren.',
  ],data);
  return pick([
    'Puriyudhu da. Aprm enna aachu, innum sollu kekuren.',
    'Seri da, nyabagam vechitten. Idha pathi nee enna nenaikkira?',
    'Mm, kekuren da. Innum detail-aa sollu.',
    'Ok da. Idhula enakku edhavadhu pannanum-na sollu, help pandren.',
  ],data);
}
module.exports={chatReply,fallback,canon,norm};
