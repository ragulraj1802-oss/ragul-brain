// Jennifer v7 self-study: searches public web aggressively, no API key.
// Multi-source: English Wikipedia + Simple Wikipedia + DuckDuckGo instant answers,
// fetched in parallel, merged, with source list. Graceful offline.
async function fetchJson(url, ms){
  const ctrl=new AbortController();
  const t=setTimeout(()=>ctrl.abort(), ms||7000);
  try{
    const r=await fetch(url,{signal:ctrl.signal,headers:{'User-Agent':'JenniferPersonalAI/7.0 (Ragul personal learning app)','Accept':'application/json'}});
    if(!r.ok) return null;
    return await r.json();
  }catch(e){ return null; }
  finally{ clearTimeout(t); }
}
function cleanTopic(s){
  return String(s||'').replace(/\b(padichu|thedi|search|panni|sollu|pathi|about|enna|epdi|please|da)\b/gi,' ')
    .replace(/[?!.,;:'"()\[\]]/g,' ').replace(/\s+/g,' ').trim();
}
async function wikipedia(topic,lang){
  const host=(lang||'en')+'.wikipedia.org';
  const q=encodeURIComponent(topic);
  const search=await fetchJson('https://'+host+'/w/api.php?action=query&list=search&srsearch='+q+'&srlimit=1&format=json');
  const hit=search&&search.query&&search.query.search&&search.query.search[0];
  const title=hit?hit.title:topic;
  const sum=await fetchJson('https://'+host+'/api/rest_v1/page/summary/'+encodeURIComponent(title.replace(/ /g,'_')));
  if(sum&&sum.extract&&sum.type!=='disambiguation'){
    return {title:sum.title||title,summary:sum.extract,source:lang==='simple'?'Simple Wikipedia':'Wikipedia',
      url:(sum.content_urls&&sum.content_urls.desktop&&sum.content_urls.desktop.page)||('https://'+host+'/wiki/'+encodeURIComponent(title.replace(/ /g,'_')))};
  }
  return null;
}
async function duckduckgo(topic){
  const d=await fetchJson('https://api.duckduckgo.com/?q='+encodeURIComponent(topic)+'&format=json&no_html=1&skip_disambig=1');
  if(d&&(d.AbstractText||d.Definition)){
    return {title:d.Heading||topic,summary:d.AbstractText||d.Definition,
      source:d.AbstractSource||'DuckDuckGo',url:d.AbstractURL||d.DefinitionURL||''};
  }
  // Related topics fallback: first related text with a URL
  const rel=(d&&d.RelatedTopics||[]).find(x=>x&&x.Text&&x.FirstURL);
  if(rel) return {title:topic,summary:rel.Text,source:'DuckDuckGo',url:rel.FirstURL};
  return null;
}
function mergeResults(results,topic){
  const good=results.filter(Boolean);
  if(!good.length) return null;
  // Prefer longest summary as main, append unique sentences from others.
  good.sort((a,b)=>b.summary.length-a.summary.length);
  const main=good[0];
  const seen=new Set(main.summary.toLowerCase().split(/(?<=[.!?])\s+/).map(s=>s.slice(0,40)));
  let extra='';
  for(const r of good.slice(1)){
    for(const sent of r.summary.split(/(?<=[.!?])\s+/)){
      const key=sent.toLowerCase().slice(0,40);
      if(sent.length>40&&!seen.has(key)&&(main.summary+extra).length<900){extra+=' '+sent;seen.add(key);break;}
    }
  }
  return {title:main.title,summary:(main.summary+extra).trim(),source:main.source,url:main.url,
    sources:good.map(r=>({source:r.source,url:r.url,title:r.title}))};
}
async function studyTopic(rawTopic){
  const topic=cleanTopic(rawTopic);
  if(!topic||topic.length<2) return null;
  const results=await Promise.all([
    wikipedia(topic,'en').catch(()=>null),
    wikipedia(topic,'simple').catch(()=>null),
    duckduckgo(topic).catch(()=>null),
  ]);
  return mergeResults(results,topic);
}
const STUDY_TOPICS=[
  'concrete curing','reinforced concrete','quantity surveying','bill of quantities',
  'AutoCAD','construction safety','foundation engineering','soil compaction',
  'Python programming language','Python function','Python list','artificial intelligence',
  'machine learning','neural network','large language model','web hosting',
  'structural engineering','building materials','estimation construction','surveying',
  'photosynthesis','gravity','solar system','climate change','human brain',
  'United Arab Emirates','Dubai','Tamil Nadu','India','money saving','personal finance',
  'healthy diet','exercise','sleep','English language','internet','computer programming',
  'Burj Khalifa','earthquake','volcano','electricity','water cycle'
];
module.exports={studyTopic,cleanTopic,STUDY_TOPICS};
