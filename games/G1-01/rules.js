const TrainRules=(()=>{
 const C=G101Config;
 function mix(items){
 const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
 }
 function pick(stage,mode){
 const pool=G101Questions.filter(q=>q.stage===stage.id),book=mode!=='expanded';
 if(stage.id==='TV'&&book)return mix(pool.filter(q=>q.sourceType==='SGK'));
 return mix(stage.groups.flatMap(group=>{
 const list=pool.filter(q=>q.answer===group),required=book?list.filter(q=>q.sourceType==='SGK'):[];
 return required.concat(mix(list.filter(q=>!required.includes(q))).slice(0,stage.count/stage.groups.length-required.length))
 }))
 }
 function start(mode){
 if(!Object.hasOwn(C.modes,mode))throw Error('Chế độ không hợp lệ');
 const deck=C.stages.flatMap(s=>pick(s,mode)),answers=[];
 let assisted=false;
 return {mode,deck,answers,get current(){return deck[answers.length]},get score(){return answers.reduce((n,a)=>n+a.points,0)},get first(){return answers.filter(a=>a.first).length},
 hint(){assisted=true;return this.current?.hint},
 answer(id,group){
 if(!this.current||id!==this.current.id)return null;
 if(group!==this.current.answer){assisted=true;return false}
 const entry={...this.current,points:assisted?C.scoring.retryOrHint:C.scoring.firstUnaided,first:!assisted};answers.push(entry);assisted=false;return entry
 },
 result(){if(answers.length!==deck.length)return null;
 const rate=this.first/deck.length;
 return {id:C.gameId,score:this.score,maxScore:C.scoring.max,completed:true,stars:rate>=C.scoring.stars[3]?3:rate>=C.scoring.stars[2]?2:1,badge:mode==='journey'?C.badge:'',at:new Date().toISOString()}}
 }
 }
 return {start,mix}
})();
