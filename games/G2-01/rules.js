(function(data){
 const {CONFIG:c,QUESTIONS:questions}=data;
 function shuffle(list){
  const a=[...list];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 function round(mode){
  const deck=mode==='sgk'?c.sgkIds.map(id=>questions.find(q=>q.id===id)):
   shuffle(Object.entries(c.expandedCounts).flatMap(([t,n])=>shuffle(questions.filter(q=>q.type===t)).slice(0,n)));
  return deck.map(q=>({...q,options:shuffle(q.options)}))
 }
 function demo(){
  const d=c.demo;
  return {id:'demo',question:d.question,options:d.options.map((text,i)=>({id:String(i),text})),correct:String(d.correctIndex)}
 }
 function attempt(q){
  let assist=false,solved=false;
  return {hint(){assist=true},choose(id){
   if(solved||!q.options.some(o=>o.id===id))return null;
   if(id!==q.correct){assist=true;return {right:false,points:0,drops:0}}
   solved=true;
   return {right:true,points:q.id==='demo'?0:assist?c.retryOrHintCorrect:c.firstCorrect,drops:q.id==='demo'?0:c.honeyPerCorrect}
  }}
 }
 function result(score,honey){
  if(honey!==c.maxHoney||score<50||score>c.maxScore||score%5)return null;
  return {id:c.id,score,maxScore:c.maxScore,stars:c.stars.find(s=>score>=s.min).stars,completed:true,badge:c.badge,at:new Date().toISOString()}
 }
 data.rules={round,attempt,demo,result,shuffle}
})(window.OngNon);
