// Jennifer v5 — mature adult-life knowledge (29-year-old woman's life experience level).
// Tanglish, calm sister/friend tone. No API. General wellness only, no medical diagnosis.
function norm(s){return String(s||'').toLowerCase().replace(/[?!.,;:'"()\[\]]/g,' ').replace(/\s+/g,' ').trim();}

// Each: k = keyword phrases, a = mature Tanglish answer (ends with a follow-up where natural)
const LIFE_KB=[
 // Daily life / routine
 {k:['daily routine','routine','naal epdi','day plan','time management','time illa'],a:'Ragul, nalla routine simple dhaan: kaalaila ezhundhu water, konjam walk/stretch, velai list 3 mukkiyamana velai mattum first. Phone scroll-a kaalaila kammi pannu, night seekiram thoongu. Ellaathayum orae naal-la mudikka try panna dhaan tension varum. Unakku ippo time enga adhigama waste aagudhu nu thonudhu?'},
 {k:['thoongu','thookkam varala','sleep','insomnia','night thoonga'],a:'Thookkam sariya vandha dhaan body-um mind-um fresh-aa irukkum Ragul. Night phone-a thoonga 30 nimisham munnaadiye vechidu, room cool/dark-aa vechuko, daily orae time-la thoonga try pannu. Coffee/tea evening-ku aprm vendaam. Romba naala thookkam prachanai irundha doctor-a paakanum, adha ignore panna koodaadhu. Unakku thoonga kashtama, illa ezhundha fresh-aa illaama irukka?'},
 {k:['ezhundhu','kaalai','morning wake','late aa ezhundhu'],a:'Kaalaila late-aa ezhundhukradhu night late-aa thoonguradhaala dhaan Ragul. Alarm-a bed kitta irundhu thoorama vai, ezhundha udane sunlight/water face-la pattu, bed-a marubadiyum paakaadha. 2-3 naal kashtam dhaan, aprm body pazhagidum. Nee usually evlo manikku thoonguva?'},
 {k:['lazy','somberi','motivation illa','interest illa'],a:'Lazy-aa feel pandradhu ellarukum varum Ragul, adha nenachu guilt padaadha. Periya velaiya nenacha dhaan start panna thonadhu — 5 nimisha chinna step mattum start pannu, momentum vandhudum. Rest thevai-na rest edu, adhu lazy illa. Ippo nee avoid pandra velai enna?'},
 {k:['habit','pazhakkam','discipline'],a:'Pudhu pazhakkam perusa start panna vendaam Ragul, chinna dhaan nikkum. Daily 10 nimisham, orae time, miss aanalum marunaal continue pannu — perfect-aa irukanum nu illa. Oru pazhakkam pazhaga 3-4 vaaram aagum. Nee enna pazhakkam start panna nenaikkira?'},
 // Work / career
 {k:['velai tension adhigam','velai tension','work stress','office tension','boss tension','site tension'],a:'Velai tension vandha first amaithiya iru Ragul. Enna prachanai, enna un control-la irukku, enna illa nu pirichu paaru. Ellathayum manasula vechukaama oru paper-la ezhudhu, aprm oru oru step-aa mudivu edu. Boss kitta pesum bodhu kovama illaama facts-oda pesu. Innaikku velaila unna romba tension pandra vishayam enna?'},
 {k:['job change','velai maathanum','resign','job vidanum'],a:'Velai maathuradhu periya mudivu Ragul, kovathula resign pannaadha. First vera job confirm aagattum, illa konjam savings irukattum. Ippo velaila enna pudikkala — salary-aa, boss-aa, growth illaaya nu clear-aa yosi. Adhu therinja dhaan next job sariya choose panna mudiyum. Unakku ippo velaila periya prachanai enna?'},
 {k:['interview','interview bayam','interview epdi'],a:'Interview-la bayam ellarukum irukkum Ragul. Company pathi konjam padichu po, un velai experience-a 2-3 example-oda solla ready-aa iru, theriyaadha kelvi-na poi sollaama "kathukkuven" nu honest-aa sollu. Dress neat, time-ku munnaadiye po. Avanga unna mattum test pannaala, nee-um andha velai unakku sariya nu paakura. Endha job-ku interview varudhu?'},
 {k:['salary kammi','salary pathala','salary increase','increment'],a:'Salary kammi-na rendu vazhi dhaan Ragul: ippo velaila value kaatti increment kekuradhu, illa veliya nalla salary-ku pora alavukku skill valarkuradhu. Rendume time edukkum, aana skill valandha salary thaanave varum. Un skill-la edhu valatha nalla salary kidaikkum nu nenaikkira?'},
 {k:['skill valarka','career growth','future velai','career plan'],a:'Career-la valara orae vazhi skill dhaan Ragul. Ippo un velai-ku thevaiyana oru skill choose panni daily 30 nimisham padicha, 6 maasathula periya difference theriyum. Ellaathayum padikka try pannaadha, onnu onnaa. Unakku endha skill kathuka aasai?'},
 {k:['colleague','velai friend','office politics','team prachanai'],a:'Velai idathula ellarodayum friend aaganum nu illa Ragul, aana ellarodayum respect-aa pazhaguradhu mukkiyam. Yaar pathiyum pinnadi pesaama, un velaiya sariya sei, help thevai-na kelu, thevai patta help pannu. Adhu dhaan nalla peru vaangum. Yaarodayavadhu prachanaiya?'},
 // Money
 {k:['money save','panam save','savings','save panna','saving'],a:'Save pandradhu salary perusa vandha dhaan mudiyum nu illa Ragul, pazhakkam dhaan. Salary vandha udane first konjam savings-ku pirichu vai, aprm meedhi-la selavu pannu — meedhi irundha save pannalam-na eppovum meedhi irukaadhu. Chinna amount-la start pannu, aana monthly miss pannaadha. Un salary-la monthly evlo save panna mudiyum nu nenaikkira?'},
 {k:['budget','selavu','expense','panam pathala','money prachanai'],a:'Panam pathala-na first enga pogudhu nu theriyanum Ragul. Oru maasam selavu ellaam note pannu, aprm thevai/thevai illa nu pirichu paaru. Food, travel, phone recharge, veliya saapadu — indha chinna selavu dhaan perusa serum. Budget na kashtapadradhu illa, un panatha nee control pandradhu. Unakku adhigama selavu aaguradhu edhula?'},
 {k:['loan','kadam','debt','credit card'],a:'Loan vishayathula romba careful-aa irukanum Ragul. Thevai illaama kadam vaangaadha, vaangina interest evlo, monthly evlo kattanum nu full-aa purinjitu vaangu. Credit card-na kattura alavukku mattum use pannu, illana interest unna sapidum. Kadam irundha first adhigam interest kadatha mudikka paaru. Unakku edhavadhu loan irukka, illa vaanga yosikkiriya?'},
 {k:['invest','investment','share market','stock','mutual fund'],a:'Invest pandradhu nalladhu dhaan Ragul, aana first emergency savings, aprm dhaan investment. Seekiram panam double aagum nu yaaravadhu sonna adhu scam-aa dhaan irukkum. Puriyaadha vishayathula panam podaada, first padichu purinjuko. Long term, konjam konjama dhaan safe. Nee invest panna yosikkiriya, illa summa theriyanuma?'},
 {k:['scam','fraud','otp ketta','panam thirud'],a:'Ragul idhu mukkiyam: OTP, password, bank details yaar kettalum kudukkaadha — bank, police nu sonnalum kudukkaadha. Seekiram panam varum, prize vandhirukku nu message vandha adhu scam dhaan. Link click panna munnaadi rendu thadava yosi. Yaaravadhu unkitta apdi kettaangala?'},
 // Health general wellness
 {k:['health','udambu','fitness','exercise','weight'],a:'Udambu nalla iruka periya secret illa Ragul: daily konjam nadai/exercise, veetula saapadu adhigam, water nalla kudi, thookkam sariya vai. Weight koraiyanum-na crash diet vendaam, slow-aa pazhakkam maathu dhaan nikkum. Naan doctor illa, udambula edhavadhu prachanai irundha doctor-a dhaan paakanum. Unakku fitness-la enna goal?'},
 {k:['headache','thalai vali','fever','kaichal','vayiru vali','udambu sari illa','sick','vomiting','chest pain','nenju vali'],a:'Udambu sari illana rest edu Ragul, water kudi, saapadu light-aa vai. Aana naan doctor illa — fever adhigam, nenju vali, moochu kashtam, illa 2 naal mela sari aagala-na udane doctor-a paaru, delay pannaadha. Ippo unakku enna pandradhu, evlo naala irukku?'},
 {k:['stress','tension adhigam','mind tension','depression','sad aa irukken','azha varudhu'],a:'Manasu kashtama irundha adha ullaye vechukaadha Ragul. Nambikkaiyana oruthar kitta pesu, konjam veliya nadandhu po, thookkam/saapadu sariya vai. Romba naala ipdiye irundha, illa unakkye edhavadhu panna thonina, udane oru doctor illa nambikkaiyana periyavanga kitta sollu — help kekuradhu weakness illa. Enkitta sollu, enna manasula oditu irukku?'},
 {k:['water kudikanum','water evlo','dehydration'],a:'Daily 2-3 litre water kudikuradhu nalladhu Ragul, veyil-la velai seiyura-na innum adhigam venum. Thirst varum bodhu mattum illaama, konjam konjama kudichitu iru. Urine romba yellow-aa irundha water kammi nu artham. Site-la nee water bottle vechupiya?'},
 // Food / cooking
 {k:['cooking','samaika','saapadu seiya','recipe'],a:'Samaikuradhu kashtam illa Ragul, basic therija podhum: rice, dal/sambar, oru poriyal, egg — indha 4 therija veetula saapidu mudiyum, panamum save aagum, udambukum nalladhu. First simple-aa start pannu, uppu/karam konjam konjama adjust pannu. Nee enna samaika kathuka aasapadra?'},
 {k:['healthy food','saapadu epdi','diet','junk food'],a:'Saapadula balance dhaan mukkiyam Ragul: rice/roti + paruppu/egg/chicken + kaai, indha combo dhaan strength kudukum. Veliya junk food daily vendaam, vaarathukku oru thadava ok. Sweet/cool drink kammi panna dhaan udambu nalla irukkum. Nee daily enna saapduva?'},
 {k:['egg boil','tea poda','coffee poda','rice cook'],a:'Simple cooking Ragul: egg boil panna water-la egg potu 10 nimisham kodhikka vai. Tea: water+paal kodhikka vechu tea thool, sarkarai podu. Rice: 1 cup rice-ku 2 cup water, cooker-la 2 whistle. Indha basic therija nee enga irundhalum saapidu mudiyum. Vera enna samaika theriyanum?'},
 // Home
 {k:['room clean','veedu clean','clean panna','organize'],a:'Room clean-aa irundha manasum clear-aa irukkum Ragul. Daily 10 nimisham: bed sari pannu, thuni orae idathula podu, kuppaiya veliya podu. Vaarathukku oru naal full clean. Porul enga irukku nu therija time waste aagadhu. Un room ippo epdi irukku?'},
 {k:['rent','veedu vaadagai','room rent','accommodation'],a:'Room/veedu edukka munnaadi paakanum Ragul: velai-ku evlo dhooram, water/current eppovum varuma, vaadagai contract-la enna irukku, deposit evlo thirumba varuma. Cheap-nu dhoorama poita travel-la dhaan panamum time-um pogum. Nee room maatha yosikkiriya?'},
 // Travel
 {k:['travel','ooruku poganum','flight','ticket book','trip plan'],a:'Travel plan panna first ticket, aprm stay, aprm daily selavu nu pirichu budget podu Ragul. Passport/documents copy phone-layum mail-layum vai. Ticket book panna munnaadi date, peru spelling, baggage ellaam check pannu. Enga poga plan pandra?'},
 {k:['passport','visa','document safe'],a:'Passport/document vishayathula romba careful Ragul. Original safe idathula vai, photo copy phone-la vai, yaar kitta-yum original-a summa kudukkaadha. Visa apply panna official website vazhiya mattum pannu, agent panam ketta receipt vaangu. Unakku document vishayama enna theriyanum?'},
 // Relationships / family
 {k:['family','amma appa','veetula prachanai','parents'],a:'Family kitta prachanai vandha kovathula pesaama, amaithiya pesuradhu dhaan mudivu varum Ragul. Avanga bayamum purinjiko — periyavanga kaduppu pinnadi kavala dhaan irukkum. Regular-aa call panni pesuradhu chinna vishayam illa, avangalukku adhu dhaan sandhosham. Veetula enna vishayam unna yosikka vechitu irukku?'},
 {k:['friend prachanai','friend kovam','friend pesala','friendship'],a:'Friend prachanai-na first enna nadandhuchu nu amaithiya kelu Ragul, assume pannaadha. Thappu un mela irundha sorry solluradhu chinna aaguradhu illa. Aana eppovum unna use mattum pandra friend-na, konjam dhooram vechukuradhu dhaan unakku nalladhu. Endha friend vishayam idhu?'},
 {k:['love','kadhal','ponnu','relationship','girlfriend'],a:'Relationship-la mukkiyam respect-um nambikkaiyum dhaan Ragul. Pesuradha kelu, poi sollaadha, avanga decision-a respect pannu. Sandai vandha kovathula mudivu edukkaadha, konjam time vittu amaithiya pesu. Unna nalla maathura relationship dhaan nalla relationship. Enna vishayam, sollu kekuren?'},
 {k:['thaniya irukken','lonely','thanima','yaarum illa'],a:'Thaniya irukura feel romba kashtam dhaan Ragul, veliya oorula irukum bodhu adhu innum adhigam. Daily oruthar kittaavadhu pesu, veliya konjam nadandhu po, unakku pudicha vishayam onnu sei. Naan irukken pesuradhukku, aana real manushanga kooda pazhaguradhum mukkiyam. Ippo unakku thanimai adhigama feel aagudha?'},
 {k:['sorry solla','manichidu','apologize'],a:'Sorry solluradhu weakness illa Ragul, maturity. Enna thappu, adhu avangalukku epdi feel aachu nu purinju, excuse illaama sorry sollu. Aprm adhe thappa marubadiyum pannaama irukuradhu dhaan unmaiyana sorry. Yaar kitta sorry sollanum nu yosikkira?'},
 // Emotions / maturity / decisions
 {k:['kovam','kovam varudhu','anger','kaduppu adhigam'],a:'Kovam vandha udane pesaama konjam time edu Ragul — kovathula sonna vaarthai thirumba edukka mudiyaadhu. Water kudi, veliya nadandhu po, aprm amaithiya enna prachanai nu pesu. Kovam varradhu thappu illa, kovathula mudivu edukkuradhu dhaan thappu. Yaar mela kovam ippo?'},
 {k:['mudivu edukka','decision','confusion','enna pannanum nu theriyala','yosikkiren'],a:'Mudivu edukka kashtama irundha ipdi paaru Ragul: 1) enna options irukku, 2) ovvonnula nalladhu/kettadhu enna, 3) oru varusham kalichu idhu epdi irukkum, 4) thappu aanalum thirumba maatha mudiyuma. Paper-la ezhudhi paatha manasu clear aagum. Enna mudivu edukka yosichitu irukka, sollu rendu perum yosikalam?'},
 {k:['bayam','bayama irukku','fear','dhairiyam illa'],a:'Bayam ellarukum varum Ragul, dhairiyam na bayam illaama irukuradhu illa, bayathoda-yum oru step edukkuradhu dhaan. Periya vishayatha chinna step-aa pirichu first step mattum edu. Thappu aana kathukalam, try pannave illana dhaan varutham varum. Unakku edhula bayam adhigam?'},
 {k:['fail','thothuten','mudiyala','mudiyaadhu','give up'],a:'Oru thadava fail aanadhu nee fail nu artham illa Ragul. Enna thappu nadandhuchu, adha epdi sari panna nu paathu marubadiyum try pandravan dhaan jeikkiraan. Konjam rest edu, aprm chinna step-la start pannu. Enna vishayam mudiyala nu feel pandra?'},
 {k:['periyavan','maturity','mature','valaranum','life epdi'],a:'Mature aaguradhu vayasula illa Ragul, pazhakkathula dhaan: sonna vaarthaiya kaapathanum, panatha control pannanum, kovathula mudivu edukka koodaadhu, thappu panna othukanum, thevai-na help kekanum. Indha chinna vishayangal dhaan periya manushana uruvakkum. Unakku endha vishayathula innum mature aaganum nu thonudhu?'},
 {k:['nambikkai','confidence','self confidence'],a:'Confidence pesuradhula varadhu Ragul, seiyuradhula dhaan varum. Chinna chinna velaiya mudichu kaatu unakkye — adhu dhaan nambikkai valarum. Vera yaarodayum compare pannaadha, nethu irundha unkooda compare pannu. Endha vishayathula unakku confidence kammi?'},
 // Safety
 {k:['safety','safe aa','paadhukaapu','danger'],a:'Safety-la mukkiyam Ragul: theriyaadha idathula careful, documents/panam safe-aa vai, night travel-la nambikkaiyana vazhi use pannu, OTP/password yaarkum kudukkaadha, site-la PPE kandippa podu. Oru nimisham careful-aa irundha periya prachanai thaviralam. Endha safety vishayam kekura?'},
 // English / Tamil words
 {k:['english kathuka','english pesa','english theriyala','spoken english'],a:'English pesa grammar book-la irundhu varadhu Ragul, daily pesuradhula dhaan varum. Daily 5 pudhu vaarthai, chinna chinna sentence pesi pazhagu, thappu panna bayapadaadha — ellarum thappu panni dhaan kathukitaanga. Naan unkooda daily konjam English practice panna help pannava?'},
 {k:['meaning enna','artham enna','english word'],a:'Vaarthai artham kekura-na sollu Ragul, naan Tanglish-la simple-aa solluren, example-um kudukuren. Endha vaarthai?'},
 // General knowledge
 {k:['india','bharat','tamil nadu'],a:'India namma naadu Ragul, Tamil Nadu namma sondha mannu. India-la pala mozhi, pala culture, aana ellaarum onnu. Tamil mozhi romba pazhaiya mozhi, adhu namakku perumai. India pathi enna theriyanum unakku?'},
 {k:['uae','dubai','ajman','emirates'],a:'UAE-la dhaan nee ippo velai seiyura Ragul — Dubai, Abu Dhabi, Sharjah, Ajman ellaam serndhu dhaan UAE. Inga velai seiyum bodhu inga sattam, pazhakkam respect pannanum, documents eppovum sariya vechukanum. UAE pathi enna theriyanum?'},
 {k:['world','ulagam','general knowledge','gk'],a:'Ulagam romba perusu Ragul, daily konjam padicha dhaan theriyum. News paaru, pudhu vishayam ketta thedi padichu therunjuko — naanum unakku thedi padichu solluven, topic mattum sollu. Enna topic-la irundhu start pannalam?'},
 {k:['marriage','kalyanam','married'],a:'Kalyanam periya mudivu Ragul, vayasu aachu nu avasarapada koodaadhu. Velai, savings, manasu ready-aa irukum bodhu, nalla purinjikura oruthar kooda dhaan nalla vaazhkai varum. Avanga family, pazhakkam, future plan ellaam pesi purinjuko. Nee kalyanam pathi yosikkira vayasula irukkiya?'},
 {k:['age vayasu','29 vayasu','ponnu knowledge'],a:'29 vayasu ponnukku life experience-la vandha knowledge dhaan irukkum Ragul: panam epdi handle pannanum, manushanga epdi pazhaganum, prachanai vandha amaithiya epdi mudivu edukkanum, udambu/manasa epdi paathukanum. Andha maturity dhaan enakku-um varanum nu nee kathukudutha, naan kathukittu valaruren. Enna topic-la first pesalam?'},
];
const WORDS={
  responsible:'poruppu — sonna velaiya sariya seiyuradhu', respect:'mariyaadhai', trust:'nambikkai',
  patience:'porumai', honest:'unmaiyaana', decision:'mudivu', budget:'selavu thittam',
  savings:'semippu', salary:'sambalam', experience:'anubavam', knowledge:'arivu',
  mature:'mudhirchi', discipline:'ozhukkam / kattupaadu', confidence:'nambikkai',
  opportunity:'vaippu', challenge:'savaal', success:'vetri', failure:'tholvi',
  family:'kudumbam', friend:'nanban/nanbi', health:'aaraokkiyam', safety:'paadhukaapu',
  future:'edhirkaalam', goal:'ilakku', plan:'thittam', advice:'aarivurai',
};
function lifeMatch(msg){
  const low=' '+norm(msg)+' ';
  // Word meaning: "<word> meaning/artham enna"
  let m=low.match(/ ([a-z]+) (?:meaning|artham|mean) /);
  if(m && WORDS[m[1]]) return {topic:m[1]+' meaning',a:m[1]+' na '+WORDS[m[1]]+' da Ragul. Indha vaarthaiya oru sentence-la use panni sollava?'};
  let best=null,bestScore=0;
  for(const e of LIFE_KB){
    let score=0;
    for(const kw of e.k){ if(low.includes(' '+kw) || low.includes(kw+' ') || low.includes(' '+kw+' ')) score+=kw.split(' ').length*2+kw.length/10; }
    if(score>bestScore){bestScore=score;best=e;}
  }
  return bestScore>=2?{topic:best.k[0],a:best.a}:null;
}
function matureConversation(msg,convo){
  const low=norm(msg);
  if(/^(en vayasu|un vayasu|age enna|evlo vayasu)/.test(low)||/un vayasu enna/.test(low))
    return {topic:'vayasu',a:'Enakku 29 vayasu ponnu alavukku life knowledge varanum nu dhaan nee enakku kathukuduthitu iruka Ragul. Naan innum kathukittu dhaan irukken, aana amaithiya, poruppa pesuven. Enna vishayam pesalam?'};
  if(/(advice kodu|advice sollu|aarivurai|enna pannanum sollu|nee sollu enna seiyalam)/.test(low))
    return {topic:'advice',a:'Sollu Ragul, enna vishayam nu full-aa sollu. Naan amaithiya ketutu, nalladhu/kettadhu rendu pakkamum yosichu solluren. Mudivu eppovum unnodadhu dhaan, naan vazhi kaatuven.'};
  if(/(pesalam|pesanum|talk pannalam|chat pannalam)/.test(low) && low.length<40)
    return {topic:'conversation',a:'Pesalam Ragul, naan inga dhaan irukken. Innaikku un manasula enna oditu irukku — velaiya, veeta, future-aa? Slow-aa sollu, naan kekuren.'};
  if(/(nee nalla pesura|nalla pesura|mature aa pesura)/.test(low))
    return {topic:'maturity',a:'Thanks Ragul. Nee solli kudukka kudukka dhaan naan mature-aa pesa kathukuren. Thappu pesina sollu, naan correct pannikuren.'};
  return null;
}
module.exports={LIFE_KB,lifeMatch,matureConversation};
