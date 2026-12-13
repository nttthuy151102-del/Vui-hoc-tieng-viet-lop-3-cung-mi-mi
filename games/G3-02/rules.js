const VCRules=(()=>{
 const {vocabulary:words,sentences:all,config:c}=VCData;
 function shuffle(items){
  let a=items.slice();
  for(let i=a.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 function round(mode){
  const chosen=shuffle(mode==='sgk'?[all.find(a=>a.id===c.requiredSgkBundle),...shuffle(all.filter(a=>a.id!==c.requiredSgkBundle)).slice(0,4)]:shuffle(all).slice(0,5));
  const decks=c.stages.slice(0,3).map(k=>shuffle([...words.filter(w=>w.category===k&&chosen.some(q=>q.id===w.bundleId)),...shuffle(words.filter(w=>w.category!==k&&!chosen.some(q=>q.id===w.bundleId))).slice(0,5)]));
  let score=0,hints=0,first=0,assisted=false,spent=new Set();
  function hint(){assisted=true;hints++}
  function pay(key){
   if(spent.has(key)||spent.size>=20)return 0;
   const pts=assisted?c.retryPoints:c.firstTryPoints; if(!assisted)first++;
   spent.add(key);assisted=false;score+=pts;return pts
  }
  function answer(i,id){
   const w=decks[i].find(a=>a.id===id);
   if(!w||spent.has(id)||w.removed)return null;
   if(w.category!==c.stages[i]){assisted=true;decks[i]=decks[i].filter(a=>a!==w);return 0}
   return pay(id)
  }
  function sentence(i,order){
   const q=chosen[i]; if(!q||spent.has(q.id)||order.length!==3||new Set(order).size!==3||order.some(j=>![0,1,2].includes(j)))return null;
   if(!q.acceptedOrders.some(a=>a.every((v,j)=>order[j]===v))){assisted=true;return 0}
   return pay(q.id)
  }
  return {chosen,mode,decks,answer,sentence,hint,get score(){return score},get first(){return first},get hints(){return hints},get done(){return spent.size},result(){return spent.size===20?{id:c.gameId,score,maxScore:100,stars:c.stars.find(s=>score>=s.min).stars,first,hints,mode,badge:c.badge,completed:true,at:new Date().toISOString()}:null}}
 }
 const normalize=t=>t.normalize('NFC').toLocaleLowerCase('vi').trim().replace(/\s+/gu,' ');
 function contains(line,word){return new RegExp('(?:^|[^\\p{L}\\p{M}\\p{N}_])'+normalize(word)+'(?=$|[^\\p{L}\\p{M}\\p{N}_])','u').test(normalize(line))}
 return {contains,round,shuffle}
})();
