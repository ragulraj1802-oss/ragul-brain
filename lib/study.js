// Jennifer self-study: searches public web, no API key. Wikipedia + DuckDuckGo instant answers.
async function fetchJson(url, ms){
  const ctrl=new AbortController();
  const t=setTimeout(()=>ctrl.abort(), ms||6000);
  try{
    const r=await fetch(url,{signal:ctrl.signal,headers:{'User-Agent':'JenniferPersonalAI/4.0 (Ragul personal learning app)','Accept':'application/json'}});
    if(!r.ok) return null;
    return await r.json();
  }catch(e){ return null; }
  finally{ clearTimeout(t); }
}
function cleanTopic(s){
  return String(s||'').replace(/\b(padichu|thedi|search|panni|sollu|pathi|about|enna|epdi|please|da)\b/gi,' ')
    .replace(/[?!.,;:'"()\[\]]/g,' ').replace(/\s+/g,' ').trim();
}
async function wikipedia(topic){
  const q=encodeURIComponent(topic);
  const search=await fetchJson('https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch='+q+'&srlimit=1&format=json');
  const hit=search&&search.query&&search.query.search&&search.query.search[0];
  const title=hit?hit.title:topic;
  const sum=await fetchJson('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(title.replace(/ /g,'_')));
  if(sum&&sum.extract){
    return {title:sum.title||title,summary:sum.extract,source:'Wikipedia',
      url:(sum.content_urls&&sum.content_urls.desktop&&sum.content_urls.desktop.page)||('https://en.wikipedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_')))};
  }
  return null;
}
async function duckduckgo(topic){
  const d=await fetchJson('https://api.duckduckgo.com/?q='+encodeURIComponent(topic)+'&format=json&no_html=1&skip_disambig=1');
  if(d&&(d.AbstractText||d.Definition)){
    return {title:d.Heading||topic,summary:d.AbstractText||d.Definition,
      source:d.AbstractSource||'DuckDuckGo',url:d.AbstractURL||d.DefinitionURL||''};
  }
  return null;
}
async function studyTopic(rawTopic){
  const topic=cleanTopic(rawTopic);
  if(!topic||topic.length<2) return null;
  // Wikipedia first (full summary), DuckDuckGo fallback. Graceful offline: both null.
  return (await wikipedia(topic)) || (await duckduckgo(topic));
}
const STUDY_TOPICS=[
  'concrete curing','reinforced concrete','quantity surveying','bill of quantities',
  'AutoCAD','construction safety','foundation engineering','soil compaction',
  'Python programming language','Python function','Python list','artificial intelligence',
  'machine learning','neural network','large language model','web hosting',
  'structural engineering','building materials','estimation construction','surveying'
];
module.exports={studyTopic,cleanTopic,STUDY_TOPICS};
