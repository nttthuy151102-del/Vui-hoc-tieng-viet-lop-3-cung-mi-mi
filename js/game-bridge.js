const Bridge=(()=>{
 let frame,session,origin,listener;
 function result(data,g){
 const {id,score,maxScore,stars,completed,badge,at}=data;
 if(!g||id!==g.id||g.status!=='active'||![score,maxScore,stars].every(Number.isSafeInteger)||score<0||score>maxScore||maxScore<1||maxScore>1e7||stars<1||stars>g.maxStars||completed!==true||typeof badge!=='string'||badge.length>90||typeof at!=='string'||!Number.isFinite(Date.parse(at)))return false;
 const r=best(g),record=!!r.completed&&score>r.score,improved=!r.completed||record||stars>r.stars||(!r.badge&&badge);
 state.records[id]={id,score:Math.max(r.score||0,score),maxScore:r.score>score?r.maxScore:maxScore,stars:Math.max(r.stars||0,stars),completed:true,badge:badge||r.badge||'',at:improved?at:r.at};
 save();if(improved)celebrate();return {record,improved}
 }
 function launch(g){
 const trusted=Object.hasOwn(MimiTrusted,g.id)&&MimiTrusted[g.id]===g.url&&(['http:','https:'].includes(location.protocol))&&(g.url.startsWith('games/')||g.url.startsWith('https://'));
 app.innerHTML=header(g.name)+'<iframe class="external" title="'+esc(g.name)+'" referrerpolicy="no-referrer" sandbox="allow-scripts'+(trusted?' allow-same-origin':'')+'"></iframe>';
 frame=$('iframe');frame.src=g.url;
 if(!trusted)return;
 origin=new URL(g.url,location.href).origin;session=Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
 frame.onload=()=>frame.contentWindow.postMessage({type:'mimi:init',id:g.id,session,settings:settings()},origin);
 listener=e=>{if(!session||e.source!==frame?.contentWindow||e.origin!==origin||e.data?.session!==session||e.data.type!=='mimi:complete')return;
 if(result(e.data,g)){toast('Đã lưu kết quả!');session=null;window.removeEventListener('message',listener)}};
 window.addEventListener('message',listener)
 }
 return {launch,result,clear(){if(listener)window.removeEventListener('message',listener);frame=listener=session=null}}
})();
