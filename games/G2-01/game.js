'use strict';
const Bee=(()=>{
 const {CONFIG:C,DIALOGUES,ASSETS,rules}=OngNon;
 const byID=Object.fromEntries(DIALOGUES.map(d=>[d.id,d]));
 const group=(g,a=1,b=99)=>DIALOGUES.filter(x=>x.group===g).slice(a-1,b).map(x=>x.id);
 const one=list=>list[Math.floor(Math.random()*list.length)];
 const src=k=>'games/G2-01/assets/'+k+'.webp';
 const pic=(k,c='',alt='')=>img(src(k),c,alt);
 const button=(k,t,c='',icon='')=>`<button data-do="${k}" class="btn ${c}">${icon?art('buttons/'+icon):''}${t}</button>`;
 const icon=(k,t,i)=>`<button class="icon" data-do="${k}" title="${t}" aria-label="${t}">${art('buttons/'+i)}</button>`;
 const speechBox=()=>`<button class="speech" data-do="advance" aria-live="polite" title="Chuyển lời thoại"><b></b><span></span><i aria-hidden="true">›</i></button>`;
 let heardFull=false,g,stage,mode,deck,q,turn,seen,score,honey,locked,paused,trial,finished,reminded,idleTimer;
 let queue=[],speechJob,callback,ticket=0,animations=[],jobs=new Set();
 const busy=()=>!!g&&['play','full','home'].includes(stage)&&!finished;
 // Timers preserve the remaining animation duration when the pupil pauses.
 function later(ms,fn){
  const job={ms,run(){this.start=performance.now();this.id=setTimeout(()=>{jobs.delete(this);fn()},this.ms)},
   hold(){clearTimeout(this.id);this.ms=Math.max(0,this.ms-(performance.now()-this.start))},
   cancel(){clearTimeout(this.id);jobs.delete(this)}};
  jobs.add(job);if(!paused)job.run();return job
 }
 function timed(name,fn){return later(motion()?20:1000*C.animationSeconds[name][0],fn)}
 function idle(){
  idleTimer?.cancel();
  if(stage!=='play'||paused||reminded||locked||queue.length)return;
  idleTimer=later(C.idleSeconds*1000,()=>{reminded=true;say([one(group('IDLE'))])})
 }
 function silence(){
  ++ticket;audio.stop();speechJob?.cancel();idleTimer?.cancel();queue=[];callback=null
 }
 function advance(){
  if(paused||!queue.length)return;
  ++ticket;speechJob?.cancel();audio.stop();queue.shift();read()
 }
 function read(){
  const box=$('#bee .speech');
  if(!queue.length){
   if(stage==='play'&&!locked){$('#bee .cat').src=src('mimi_bee_thinking');$('#bee .little').src=src('bee_thinking')}
   if(box){box.disabled=true;box.classList.add('end')}
   const fn=callback;callback=null;fn?.();idle();return
  }
  const key=queue[0],d=byID[key]||key;
  if(key==='PROGRESS_10')heardFull=true;
  const token=++ticket;
  if(box){
   box.disabled=false;box.classList.remove('end');
   box.querySelector('b').textContent=d.speaker;box.querySelector('span').textContent=d.text;
   box.classList.toggle('yellow',d.speaker==='Ong non');
   box.classList.toggle('duplicate',/^(HINT_OM|EXPLAIN_|DEMO_0[45])/.test(key));
  }
  const who=$('#bee .cat');
  if(typeof key==="string"&&who&&stage==='play'&&!locked)who.src=src('mimi_bee_'+(key.startsWith('HINT')||key==='UI_03'?'thinking':key.includes('RETRY')?'encourage':'idle'));
  $$('#bee .bloom').forEach(el=>el.classList.toggle('reading',key==='OPTION_'+q?.id+'_'+el.dataset.id||key.opt===el.dataset.id));
  const fallback=()=>{if(box){box.style.visibility='visible';box.classList.remove('silent')}speechJob=later(Math.max(1650,d.text.length*60),advance)};
  const spoken=audio.say(d.text,ok=>{
   if(ticket!==token)return;
   speechJob?.cancel();if(ok)speechJob=later(240,advance);else fallback()
  },d.speaker==='Ong non'?1.17:1);
  if(box)box.style.visibility=!spoken||settings().subtitles||['intro','guide','extend','summary'].includes(stage)?'visible':'hidden';
  if(box)box.classList.toggle('silent',box.style.visibility==='hidden');
  if(!spoken)fallback();
  else speechJob=later(5000+d.text.length*155,()=>{audio.stop();fallback()})
 }
 function say(lines,done){
  silence();queue=lines.filter(Boolean);callback=done;read()
 }
 function soundChanged(){if(!g||paused)return;if(locked&&!queue.length)return;const rest=queue.slice();say([!settings().mute&&'UI_10',...rest],callback)}
 function clear(){
  silence();jobs.forEach(j=>j.cancel());animations.forEach(a=>a.cancel());animations=[];
  if(paused){paused=false;audio.pause(false);dlg.close()}
 }
 function screen(name,body,play=false){
  clear();stage=name;locked=false;
  audio.theme(play?2:['full','home','reward','summary','extend'].includes(name)?3:1);
  app.innerHTML=`<section id="bee" class="b-${name} ${play?'playing':''}" aria-label="Ong non tìm mật">
   <div class="bTop">${icon('back','Kho trò chơi','back')}
   <strong>${play?(trial?'Chơi thử':'Câu '+(honey+1)+' / 10'):name==='intro'?'':'Ong non tìm mật'}</strong>
   ${play?`<div class="bMeter"><span id="score">${score} điểm</span><div class="hjar">${pic('honey_progress_base')}${pic('honey_progress_fill','nectar')}</div><span id="honey">${honey}/10</span></div>`:''}
   <div class="tools">${soundButtons()}${icon('pause','Tạm dừng và cài đặt','pause')}</div></div>
   ${body}</section>`;
  const root=$('#bee');root.onclick=action;root.tabIndex=-1;root.focus({preventScroll:true});syncTools();scrollTo(0,0);
  if(play)fill()
 }
 function fill(){
  $('#score').textContent=score+' điểm';$('#honey').textContent=honey+'/10';
  $('.nectar').style.setProperty('--cut',(88.7-5.31*honey)+'%')
 }
 function scene(name,title,extra,actions,cat='wave',bee='happy'){
  const opening=name==='intro',home=name==='home';
  screen(name,`<div class="bStory">
   ${pic('butterfly','butter')}${pic('flower_bush','bush')}
   ${home?pic('beehive','hive'):''}
   ${pic('mimi_bee_'+cat,'cat','Mi Mi')}${pic('bee_'+bee,'little','Ong non')}
   <div class="center"><h1>${title}</h1>${extra}${speechBox()}
   <div class="bActions">${actions}</div></div>
   ${opening?`<div class="sprouts">${[1,2,3,4].map((i)=>pic('sunflower_blank','s'+i)).join('')}${pic('honey_jar_empty','empty','Hũ mật rỗng')}</div>`:''}
   </div>`)
 }
 function intro(){
  scene('intro','Ong non<br><em>tìm mật</em>',pic('sunflower_petal','petal'),button('advance','Lời tiếp')+button('mode','Bỏ qua','alt'));
  say(group('INTRO'),modes)
 }
 function modes(replay=false){
  trial=false;score=honey=0;finished=false;q=null;seen=new Set();
  scene('mode','Chọn hành trình',`<div class="paths">
   <button data-do="sgk">${pic('sunflower_blank')}<span>Luyện tập theo SGK<small>10 câu quen thuộc</small></span></button>
   <button data-do="more">${pic('honeycomb')}<span>Khám phá mở rộng<small>10 câu ngẫu nhiên</small></span></button></div>`,'','idle','idle');
  say([replay&&'UI_06',...group('MODE')])
 }
 function guide(k){
  mode=k;
  scene('guide','Cách chơi',`<div class="example">${pic('sunflower_correct')}${pic('honey_drop')}${pic('honey_jar_full')}</div>`,button('demo','Chơi thử')+button('start','Bỏ qua hướng dẫn','alt')+button('mode','Đổi chế độ','alt'),'idle','flying');
  say(['UI_02',...group('GUIDE')],()=>question(true))
 }
 function start(){
  heardFull=false;score=honey=0;deck=rules.round(mode);seen=new Set();question(false)
 }
 function question(demo=false){
  trial=demo;reminded=false;q=trial?rules.demo():deck[honey];turn=rules.attempt(q);
  const type=['riddle','meaning','context'].indexOf(q.type);
  let prompt=esc(q.question);
  if(type===2||type===1){
   const word=[...q.question.matchAll(/“(.+?)”/g)].pop()?.[1];
   if(word)prompt=prompt.replaceAll(esc(word),`<mark>${esc(word)}</mark>`)
  }
  screen(trial?'demo':'play',`<div class="beeAsk">${pic('mimi_bee_idle','cat','Mi Mi')}
   <h1>${prompt}</h1><div class="perch">${pic('bee_idle','little','Ong non')}</div></div>
   <div class="field">${q.options.map(({id,text},i)=>`<button class="bloom ${text.length>13?'long':''}" data-id="${id}" aria-keyshortcuts="${i+1}">
    ${pic('sunflower_stem','stem')}${pic('sunflower_blank','face')}<span>${esc(text)}</span><b aria-hidden="true">${i+1}</b></button>`).join('')}</div>
   <div class="bFoot">${speechBox()}<div class="bFeedback" role="status"></div>
   <div class="bActions" id="controls">${button('listen','Nghe','alt','sound_on')}${button('hint','Gợi ý','','hint')}${trial?button('start','Chơi thật','alt'):''}</div></div>`,true);
  audio.fx('open');
  if(trial)say(group('DEMO',1,3));
  else{
   const typeLine=seen.has(type)?one(group('TYPE',4)):group('TYPE')[type];seen.add(type);
   say([!honey&&'UI_01',typeLine,'QUESTION_'+q.id],()=>{$('#bee .cat').src=src('mimi_bee_thinking')})
  }
 }
 function listen(){
  $('.bFeedback').textContent='';
  const lines=trial?[byID.DEMO_02,...q.options.map(o=>({speaker:'Mi Mi',text:o.text,opt:o.id}))]:
  ['QUESTION_'+q.id,...q.options.map(o=>'OPTION_'+q.id+'_'+o.id)];
  say(lines,()=>{$$('#bee .reading').forEach(e=>e.classList.remove('reading'))})
 }
 function hint(){
  turn.hint();audio.fx('hint');
  const hintID=trial?'DEMO_04':'HINT_'+q.id;
  $('.bFeedback').textContent=byID[hintID].text;
  $('.little').src=src('bee_thinking');
  const extra=['HINT_01','HINT_02','HINT_10'];
  if(q.type==='riddle')extra.push('HINT_03','HINT_04','HINT_05','HINT_11');
  if(q.type==='context')extra.push('HINT_09');
  if(['OM14','OM15','OM18','OM19','OM20','OM21','OM22','OM23','OM24','OM28','OM29','OM30'].includes(q.id))extra.push('HINT_06');
  if(['OM13','OM16','OM17','OM18','OM32','OM35'].includes(q.id))extra.push('HINT_07');
  if(['OM01','OM14','OM15','OM20','OM34'].includes(q.id))extra.push('HINT_08');
  say(trial?[hintID]:[one(['UI_03',...extra]),hintID,'HINT_12'])
 }

 function glide(el,target,kind,done,offset=0){
  const a=el.getBoundingClientRect(),b=target.getBoundingClientRect();
  const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height*offset-a.top;
  const path=[{transform:'none'},{transform:`translate(${dx*.5}px,${dy*.5-40}px) rotate(-10deg)`},{transform:`translate(${dx}px,${dy}px)`}];
  if(!motion()&&el.animate){
   const a=el.animate(path,{duration:C.animationSeconds[kind][0]*1000,easing:'ease-in-out',fill:'forwards'});
   animations.push(a);timed(kind,()=>done(a))
  }else timed(kind,()=>done(null))
 }
 function choose(f){
  if(locked||paused)return;
  const result=turn.choose(f.dataset.id);if(!result)return;
  silence();locked=true;
  $('.speech').style.visibility='hidden';$('.bFeedback').textContent='';
  $$('#bee .bloom,#controls button').forEach(el=>{el.disabled=true;el.classList.remove('reading')});
  const bee=$('#bee .little'),cat=$('#bee .cat'),face=f.querySelector('.face');
  bee.src=src('bee_flying');bee.classList.add('beeTravel');
  audio.fx('pick');audio.fx('fly');
  glide(bee,f,'fly',flight=>{
   function back(done){
    bee.src=src('bee_flying');
    if(flight&&!motion()){flight.reverse();flight.playbackRate=-1.2}
    timed('return',()=>{flight?.cancel();bee.classList.remove('beeTravel');bee.src=src(result.right?'bee_happy':'bee_idle');done()})
   }
   if(!result.right){
    face.src=src('sunflower_closed');f.classList.add('shut');cat.src=src('mimi_bee_encourage');
    audio.fx('close');audio.fx('retry');
    const id=trial?'DEMO_04':one([...group('RETRY'),...group('BEE_RETRY')].filter(x=>x!=='RETRY_07'||q.type!=='riddle'));
    timed('close',()=>back(()=>{
     locked=false;f.classList.remove('shut');face.src=src('sunflower_blank');
     $$('#bee .bloom,#controls button').forEach(el=>el.disabled=false);
     f.focus({preventScroll:true});say([id])
    }));return
   }
   face.src=src('sunflower_correct');f.classList.add('lit');f.insertAdjacentHTML('beforeend',pic('fx_honey_sparkle','shine'));
   bee.src=src('bee_collecting');cat.src=src('mimi_bee_clap');audio.fx('yes');audio.fx('open');
   timed('collect',()=>{
    audio.fx('collect');
    const r=f.getBoundingClientRect();const drop=new Image();drop.src=src('honey_drop');drop.className='drop';
    drop.style.cssText=`left:${r.left+r.width/2-24}px;top:${r.top+r.height*.3}px`;$('#bee').append(drop);
    glide(drop,$('.hjar'),'drop',()=>{
     drop.remove();audio.fx('drop');score+=result.points;honey+=result.drops;fill();
     $('.hjar').insertAdjacentHTML('beforeend',pic('fx_honey_drip','drip'));
     timed('fill',()=>{$('.drip')?.remove()});
     back(()=>explain(result))
    },.2)
   })
  },-.13)
 }
 function explain(result){
  const msg=trial?'DEMO_05':'EXPLAIN_'+q.id;
  $('.bFeedback').innerHTML=`<strong>${trial?'Chơi thử':'+'+result.points+' điểm'}</strong> ${esc(byID[msg].text)}`;
  $('#controls').innerHTML=button('next',trial?'Bắt đầu chơi':honey===10?'Xem hũ mật':'Tiếp tục');
  $('#controls button').focus({preventScroll:true});
  const praise=one([...group('CORRECT'),...group('BEE_CORRECT')].filter(id=>
   (id!=='CORRECT_09'||q.type!=='riddle')&&(id!=='BEE_CORRECT_09'||honey<10)));
  say(trial?group('DEMO',5):[praise,msg,C.progressVoiceMilestones.includes(honey)&&group('PROGRESS')[honey-1]])
 }
 function fullJar(){
  scene('full','Đủ 10 giọt mật!',`<div class="glow">${pic('honey_jar_full')}${pic('fx_honey_sparkle')}</div>`,button('home','Cùng về tổ'),'victory','happy');
  audio.fx('full');say(group('FULL',heardFull?2:1),goHome)
 }
 function goHome(){
  scene('home','Về tổ thôi!',pic('honey_jar_full','arrived'),button('reward','Xem kết quả'),'wave','carrying_honey');
  const bee=$('#bee .little');audio.fx('scene');audio.fx('fly');
  $('#bee [data-do="reward"]').disabled=true;
  glide(bee,$('.hive'),'flyHome',()=>{
   $('.arrived').classList.add('show');audio.fx('sparkle');$('#bee [data-do="reward"]').disabled=false;
   bee.src=src('bee_happy')
  },.55);
  say(group('HOME'),reward)
 }
 function reward(){
  const r=rules.result(score,honey);if(!r||finished)return;finished=true;
  const rec=Bridge.result(r,g);
  scene('reward',score+' / 100 điểm',`<div class="bPrize">${art('rewards/trophy')}${stars(r.stars)}${pic('badge_hardworking_bee','','Huy hiệu')}</div>
  <h2>${C.badge}</h2>${rec?.record?'<strong>Kỷ lục mới!</strong>':''}`,
  button('again','Chơi lại')+button('summary','Ôn lại','alt')+button('extend','Vận dụng','alt')+button('back','Kho trò chơi','alt')+button('exit','Trang chủ','alt'),'clap','happy');
  audio.fx('trophy');later(450,()=>audio.fx('badge'));later(900,()=>audio.fx('confetti'));
  for(let i=0;i<r.stars;i++)later(400*i,()=>audio.fx('star'));
  say(['UI_11',...group('REWARD',2*r.stars-1,2*r.stars),...group('REWARD',7,9),rec?.record&&'REWARD_10',...group('SUMMARY'),'EXTEND_01'])
 }
 function extra(isTask){
  const id=one(group('EXTEND',2,5));
  scene(isTask?'extend':'summary',isTask?'Vận dụng':'Cùng nhớ lại',isTask?`<p class="task">${esc(byID[id].text)}</p>`:stars(rules.result(score,honey).stars),
   button('again','Chơi lại')+button(isTask?'summary':'extend',isTask?'Ôn lại':'Vận dụng','alt')+button('back','Kho trò chơi','alt')+button('exit','Trang chủ','alt'),'wave','happy');
  say(isTask?['EXTEND_01',id,...group('EXTEND',6)]:group('SUMMARY'))
 }
 function pause(leaving=false,dest='kho'){
  if(!g)return;
  if(!paused){
   paused=true;ticket++;speechJob?.cancel();idleTimer?.cancel();jobs.forEach(j=>j.hold());
   $('#bee').classList.add('frozen');animations.forEach(a=>{if(a.playState==='running')a.pause()})
  }else dlg.close();
  audio.stop();audio.pause(true);
  const s=settings(),line=byID[leaving?(dest==='kho'?'UI_12':'UI_07'):'UI_04'].text;
  modal(`<h2>${line}</h2>${leaving?'<p>Tiến độ của lượt này sẽ không được lưu.</p>':
   `<div class="beePrefs">${[['music','Nhạc nền'],['effects','Hiệu ứng âm thanh'],['voice','Giọng đọc'],['subtitles','Phụ đề']].map(([k,label])=>`<label>${label}<input class="switch" type="checkbox" data-pref="${k}" ${s[k]?'checked':''}></label>`).join('')}
   <label>Âm lượng <input data-pref="volume" type="range" value="${s.volume}" min="0" max="100"><output>${s.volume}%</output></label>
   <label>Giảm chuyển động<input class="switch" data-pref="motion" type="checkbox" ${motion()?'checked':''}></label></div>`}
   <div class="actions">${button('resume','Tiếp tục')}${button('leave',leaving?'Thoát':'Kho trò chơi','alt')}</div>`,resume);
  $$('#dialog [data-pref]').forEach(x=>x.oninput=()=>{
   const k=x.dataset.pref;s[k]=k==='motion'?(x.checked?'reduce':'full'):k==='volume'?+x.value:x.checked;
   $('#dialog output').value=s.volume+'%';apply();save()
  });
  $('#dialog [data-do=resume]').onclick=resume;
  $('#dialog [data-do=leave]').onclick=()=>{if(!leaving&&busy())pause(true);else leave(dest)}
 }
 function resume(){
  dlg.close();paused=false;audio.pause(false);$('#bee').classList.remove('frozen');
  jobs.forEach(j=>j.run());animations.forEach(a=>{if(a.playState==='paused')a.play()});
  if(!locked&&stage==='play'&&queue[0]!=='UI_05')queue.unshift('UI_05');
  if(queue.length)read();else idle()
 }
 function leave(dest){
  const id=dest==='kho'?'UI_08':'UI_09';destroy();location.hash=dest;
  setTimeout(()=>{if(location.hash==='#'+dest&&!g){toast(byID[id].text);audio.say(byID[id].text)}},130)
 }
 function quit(dest){if(busy())pause(true,dest);else leave(dest)}
 function action(e){
  if(paused)return;
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.id)return choose(b);
  const op=b.dataset.do;
  const handlers={advance,back:()=>quit('kho'),exit:()=>quit('home'),mode:()=>modes(),sgk:()=>guide('sgk'),more:()=>guide('more'),start,demo:()=>question(true),listen,hint,
   next:()=>trial?start():honey===10?fullJar():question(),home:goHome,reward,again:()=>modes(true),summary:()=>extra(false),extend:()=>extra(true),pause:()=>pause()};
  handlers[op]?.()
 }
 function destroy(){if(!g)return;clear();g=stage=q=null;finished=false;audio.theme(0)}
 document.addEventListener('keydown',e=>{
  if(!g||paused||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'){e.preventDefault();pause();return}
  if(/^[1-4]$/.test(e.key)&&$('#bee .field')){e.preventDefault();$$('#bee .bloom')[+e.key-1].click()}
  idle()
 });
 document.addEventListener('pointerdown',()=>{if(g)idle()},true);
 window.addEventListener('pagehide',()=>{if(g){if(!paused)pause();audio.stop()}});
 document.addEventListener('visibilitychange',()=>{if(g&&document.hidden&&!paused&&!finished)pause()});
 return {mount(game){
  g=game;ASSETS.filter(a=>a.kind==='image').forEach(a=>{const el=new Image();el.src=src(a.filename.slice(0,-4))});intro()
 },destroy,quit,busy,soundChanged}
})();
