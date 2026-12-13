const Cross=(()=>{
 const {dialogues,config:c}=VCData, D=Object.fromEntries(dialogues.map(a=>[a.id,a.text])),R=VCRules;
 const pick=a=>a[Math.floor(Math.random()*a.length)],choose=(g,n=99)=>pick(dialogues.filter(a=>a.group===g&&Number(a.id.slice(-2))<=n)).text;
 const path=n=>'games/G3-02/assets/'+VCImages[n]+'.webp',src=n=>typeof miFile==='function'?miFile(path(n)):new URL(path(n),document.baseURI).href,pic=(n,cl='',alt='')=>img(path(n),cl,alt);
 const fmt=n=>String(n).replace('.',','),modes={sgk:'Luyện tập theo SGK',extended:'Khám phá mở rộng'},titles=['Cầu sự vật','Cầu hoạt động','Cầu đặc điểm','Cổng trường'];
 const groups=['OBJECT','ACTION','FEATURE'],questions=['Tìm 5 từ ngữ chỉ sự vật ở trường.','Tìm 5 từ ngữ chỉ hoạt động ở trường.','Tìm 5 từ ngữ chỉ đặc điểm ở trường.','Ghép các thẻ thành câu có nghĩa.'];
 const btn=(act,label,cl='')=>`<button data-v="${act}" class="vcBtn ${cl}">${label}</button>`;
 const icon=(act,name,title)=>`<button data-v="${act}" class="vcIcon" aria-label="${title}" title="${title}">${art('buttons/'+name)}</button>`;
 let freezes=[],game,root,run,phase='',stage,num,busy=false,locked,paused=false,elapsed,raf,tasks=[],line,subtitle,tiles,order,selected,drag,blockClick,roundResult,record,points,lastIdle,mode='sgk';
 function frame(now){
  if(!root)return;
  if(!paused&&!document.hidden){
   const dt=Math.min(now-elapsed,1000);
   for(const a of [...tasks])if((a.ms-=dt)<=0&&tasks.includes(a)){tasks.splice(tasks.indexOf(a),1);a.fn()}
   if(busy&&!locked&&['bridge','gate'].includes(phase)&&(lastIdle+=dt)>c.idleSeconds*1000){talk(choose('IDLE'),true);lastIdle=-1e8}
  }
  elapsed=now;if(root)raf=requestAnimationFrame(frame)
 }
 const after=(ms,fn,animation=true)=>tasks.push({ms:animation&&motion()?15:ms,fn});
 function talk(t,extra=false){
  line=t;subtitle=extra;lastIdle=0;
  const spoken=audio.say(t),s=$('#vcText');
  if(s){s.textContent=extra&&!settings().subtitles&&spoken?'':t;s.classList.toggle('lengthy',t.length>76)}
 }
 function pose(i){let a=$('.vcCat');if(a)a.src=src(i)}
 function top(){
  const playing=['bridge','gate'].includes(phase),score=run?run.score:best(game).score;
  return `<div class="vcTop"><div>${icon('exit','back','Về kho trò chơi')}${busy?icon('pause','pause','Tạm dừng'):icon('help','help','Cách chơi')}</div>
  ${playing?`<div class="vcPath" aria-label="Chặng ${stage+1} trên 4">${pic(35)}${titles.map((t,i)=>`<span class="${i<stage?'past':i===stage?'now':''}" style="left:${16+i*22.67}%" title="${t}">${i<stage?'✓':i+1}</span>`).join('')}</div>`:''}
  <div>${score!=null?`<div class="vcScore" title="${run?'Điểm':'Kỉ lục'}">${art(run?'rewards/star_gold':'rewards/trophy')}<b id="vcScore">${fmt(score)}</b></div>`:''}
  <button class="vcIcon vcSound" data-sound></button><button class="vcIcon vcFull" data-full>${art('buttons/fullscreen')}</button></div></div>`
 }
 function scene(key,bg,body){
  phase=key;tasks=[];locked=false;lastIdle=0;line='';audio.stop();root.className='vc vc-'+key;root.dataset.stage=stage;root.style.setProperty('--scene','url("'+src(bg)+'")');
  root.innerHTML=top()+body;syncTools();window.scrollTo(0,0);
 }
 function intro(){
  busy=false;run=null;audio.theme(1);
  scene('intro',10,`<div class="vcWelcome">
   <div class="vcMascot">${pic(2,'vcCat','Mi Mi vẫy tay')}${pic(30,'vcBush')}</div>
   <div class="vcHero"><h1>${art('rewards/star_gold','vcStar l')}<span>Vượt cầu</span><span>đến trường</span>${art('rewards/star_gold','vcStar r')}</h1>
   <div class="vcPick"><p id="vcText">${D.MODE_01}</p>
   ${btn('sgk',art('buttons/help')+modes.sgk,'vcSky')}${btn('extended',ui('buttons/games')+modes.extended,'leaf')}
   <button data-v="story" class="vcStory">${art('buttons/sound_on')} Nghe Mi Mi kể chuyện</button></div></div>
  </div>`)
 }
 function pop(title,content,buttons,close=resume){
  if(!paused){freezes=root.getAnimations({subtree:true}).filter(a=>a.playState==='running');freezes.forEach(a=>a.pause())}paused=true;root.classList.add('vcPaused');audio.pause(true);
  modal(`<div class="vcPopup"><h2>${title}</h2>${content}<div class="vcRow">${buttons}</div></div>`,close)
 }
 function resume(){dlg.close();freezes.forEach(a=>{if(a.playState==='paused')a.play()});freezes=[];paused=false;root?.classList.remove('vcPaused');audio.pause(false);lastIdle=0}
 function menu(){
  const s=settings();
  pop('Tạm dừng',`<div class="vcPrefs">${[['music','Nhạc nền'],['effects','Hiệu ứng'],['voice','Giọng Mi Mi'],['subtitles','Phụ đề']].map(([k,v])=>`<label><input type="checkbox" data-pref="${k}" ${s[k]?'checked':''}>${v}</label>`).join('')}</div><p>${audio.voice()?'':'Máy chưa có giọng Việt. Mi Mi sẽ hiện lời nhắn.'}</p>`,
  btn('resume','Tiếp tục','leaf')+btn('help','Cách chơi')+btn('again','Chơi lại','orange')+btn('exit','Về kho','plain'))
 }
 function help(){pop('Cách chơi',`<div class="vcInfo"><p>${D.GUIDE_02} ${D.GUIDE_04} ${D.GUIDE_05}</p><p>${D.GUIDE_08} ${D.GUIDE_09}</p><p>${D.GUIDE_10} ${D.GATE_07} ${D.GUIDE_11}</p><p>Chọn bằng phím Tab và Enter, hoặc dùng phím số 1–9 và 0. Nhấn H để nhận gợi ý.</p></div>`,btn('resume',busy?'Tiếp tục':'Đã hiểu','leaf'))}
 function quit(hash='kho'){
  if(!busy){location.hash=hash;return}
  pop('Về kho trò chơi?',`<p>Lượt này chưa hoàn thành nên điểm sẽ không được lưu.</p>`,btn('resume','Chơi tiếp','leaf')+btn('leave','Thoát lượt','orange'));
  $('[data-v=leave]').onclick=()=>{resume();busy=false;location.hash=hash}
 }
 function start(m){
  mode=m;busy=true;run=null;stage=0;num=0;
  scene('demo',11,`<div class="vcDemo">${pic(6,'vcCat')}<div class="vcPane">
  <div class="vcTag">Chơi thử · Không tính điểm</div><h2>${c.demo.question}</h2><p id="vcText" aria-live="polite"></p>
  <div class="vcTest">${c.demo.options.map((w,i)=>`<button class="vcCard" data-demo="${i}">${w}</button>`).join('')}</div>
  <div class="vcRow">${btn('go','Bỏ qua chơi thử','leaf')}</div></div></div>`);
  talk(D.DEMO_01+' '+D.DEMO_02,true)
 }
 function demo(i){
  if(locked)return;
  if(i!==c.demo.answer){pose(7);audio.fx('retry');talk(D.DEMO_03);return}
  locked=true;pose(8);audio.fx('yes');talk(D.DEMO_04);$('.vcTest button').classList.add('right');$('[data-v=go]').textContent='Bắt đầu';$('[data-v=go]').focus()
 }
 function go(){
  busy=true;stage=0;num=0;run=R.round(mode);audio.theme(2);bridge()
 }
 function heading(){return `<div class="vcQuestion"><strong>${titles[stage]}</strong><span>${questions[stage]}</span></div>`}
 function feedback(){return `<div class="vcFeedback"><button class="vcHear" data-v="hear" title="Nghe lại" aria-label="Nghe lại">${art('buttons/sound_on')}</button><div id="vcText" aria-live="polite"></div><button data-v="hint" class="vcHint" aria-label="Gợi ý">${art('buttons/hint')}<span>Gợi ý</span></button></div>`}
 function bridge(){
  stage=run.done/5;num=0;const g=groups[stage];
  scene('bridge',11,`<div class="vcField">${heading()}
   <div class="vcWorld">
    <div class="vcSpan" data-drop="bridge">${pic(18)}${pic(15+stage,'vcBuilt')}</div>
    ${pic(1,'vcCat','Mi Mi')}${pic(28,'vcFlag')}<div class="vcSign">${pic(24)}<b id="vcCount">0/5</b></div>
    ${pic(31,'vcStone')}${pic(30,'vcGrass')}
   </div></div>
   <div class="vcHand">${feedback()}<div class="vcDeck">${run.decks[stage].map((w,i)=>`<button class="vcCard" data-word="${w.id}" aria-label="${w.text}" aria-keyshortcuts="${(i+1)%10}">${w.text}</button>`).join('')}</div></div>`)
  talk(D[g+'_01']+' '+D[g+'_03'],true)
 }
 function lock(v){locked=v;root.classList.toggle('vcLocked',v);const hint=$('[data-v=hint]');if(hint)hint.disabled=v}
 function award(pts){
  $('#vcScore').textContent=fmt(run.score);const el=document.createElement('i');el.className='vcFloat';el.textContent='+'+fmt(pts);$('.vcScore').append(el);after(1150,()=>el.remove())
 }
 function fly(b,i){
  const dest=$('.vcSpan').getBoundingClientRect(),a=b.getBoundingClientRect(),p=new Image();
  p.src=src(19+stage);p.className='vcFly';const size=dest.width*.18;
  p.style.cssText=`width:${size}px;left:${a.left+(a.width-size)/2}px;top:${a.top+(a.height-size)/2}px;--tx:${dest.left+dest.width*(.165+i*.164)-a.left-a.width/2}px;--ty:${dest.top+dest.height*.52-a.top-a.height/2}px`;
  root.append(p);after(600,()=>p.remove())
 }
 function word(b){
  if(locked||b.disabled||phase!=='bridge')return;
  const id=b.dataset.word,w=run.decks[stage].find(z=>z.id===id),pts=run.answer(stage,id);if(pts===null)return;
  const g=groups[stage],hadFocus=b===document.activeElement;
  lock(true);b.disabled=true;audio.fx(pts?'collect':'retry');b.classList.add(pts?'right':'wrong');
  const explain=D['EXPLAIN_'+id]||w.explanation;
  if(!pts){
   pose(7);talk(explain+' '+choose('RETRY'));
   after(740,()=>{b.classList.add('spent');lock(false);if(hadFocus)$('[data-word]:enabled')?.focus({preventScroll:true})},false);return
  }
  pose(7);if(!motion())fly(b,num);num++;award(pts);
  const prefix=num===1?D[g+'_05']:num===4?D[g+'_06']:num===5?D[g+'_07']:choose('CORRECT',num<3?9:15);
  talk(prefix+' '+explain);
  after(600,()=>{
   const top=[0,27.5,42.4,57.7,72.5,100][num],bottom=[0,25.4,41.9,58.2,74.7,100][num];
   $('.vcBuilt').style.clipPath=`polygon(0 0,${top}% 0,${top}% 32%,${bottom}% 72%,${bottom}% 100%,0 100%)`;
   $('#vcCount').textContent=num+'/5';audio.fx('drop');
   if(num<5){pose(1);lock(false);if(hadFocus)$('[data-word]:enabled')?.focus({preventScroll:true});return}
   pose(8);$('.vcSpan').classList.add('vcLit');audio.fx('full');
   after(motion()?1050:750,cross,false)
  })
 }
 function cross(){
  const cat=$('.vcWorld .vcCat');cat.classList.add('walking');pose(3);
  if(!motion())for(let i=1;i<=14;i++)after(i*162,()=>{pose(i%2?4:3);if(i%3===0)audio.fx('pick')});
  after(2500,()=>{pose(8);talk(D[groups[stage]+'_08'],true);root.classList.add('vcFade');after(650,()=>stage<2?bridge():gate(),false)})
 }
 function hint(){
  if(locked||!['gate','bridge'].includes(phase))return;
  run.hint();pose(5);audio.fx('hint');
  if(stage===3){const q=run.chosen[num];let i=order.findIndex((a,j)=>a!==j);talk(i<0?D.HINT_SENTENCE_06:D.HINT_SENTENCE_05+' Thẻ thứ '+(i+1)+' là “'+q.sentenceTiles[i]+'”.');return}
  const id=$('[data-word]:enabled')&&$$('[data-word]:enabled').find(b=>b.dataset.word.endsWith('_'+c.stages[stage])).dataset.word;
  const w=VCData.vocabulary.find(w=>w.id===id);
  talk(D['HINT_'+groups[stage]+'_04']+' '+w.explanation.split('. ').slice(1).join('. ')+' Thử tìm từ bắt đầu bằng “'+w.text[0]+'”.')
 }
 function gate(){
  stage=3;num=0;
  scene('gate',12,`<div class="vcField">${heading()}<div class="vcSchool">${pic(1,'vcCat')}<div class="vcGate">${pic(26,'closed')}${pic(25,'shut')}<b id="vcCount">0/5</b></div></div></div>
  <div class="vcHand">${feedback()}<div id="vcTiles"></div><div class="vcRow">${btn('clear','Xếp lại','plain')}${btn('check','Kiểm tra','leaf')}</div></div>`);question()
 }
 function question(){
  order=[null,null,null];tiles=R.shuffle([0,1,2]);if(tiles.join('')==='012')tiles.reverse();
  lock(false);pose(1);draw();talk(num?D.GATE_06:D.GATE_03+' '+D.GATE_06,true)
 }
 function draw(){
  const q=run.chosen[num];
  const card=(v,k)=>v===null?`<button disabled class="vcSlot" aria-label="Vị trí ${k+1} trống">${k+1}</button>`:`<button class="vcCard" data-tile="${v}" data-uid="${q.id}_${v}">${q.sentenceTiles[v]}</button>`;
  $('#vcTiles').innerHTML=`<div class="vcSlots">${order.map((v,j)=>`<div data-slot="${j}">${card(v,j)}</div>`).join('')}</div><div class="vcTray">${tiles.map(v=>order.includes(v)?'<div></div>':card(v)).join('')}</div>`;
  $('[data-v=check]').disabled=order.includes(null);$('[data-v=clear]').disabled=order.every(x=>x===null)
 }
 function move(v,to){
  if(locked||phase!=='gate')return;
  const from=order.indexOf(v);
  if(to===undefined)to=from>=0?-1:order.indexOf(null);
  if(from>=0)order[from]=to>=0?order[to]:null;
  if(to>=0)order[to]=v;
  draw();audio.fx('pick');pose(1);
  const focus=$('.vcTray button')||$('[data-v=check]');focus?.focus({preventScroll:true});
  if(!order.includes(null))talk(D.GATE_07,true)
 }
 function check(){
  if(locked||phase!=='gate')return;
  const pts=run.sentence(num,order);if(pts===null)return;
  lock(true);
  if(!pts){pose(7);talk(choose('SENTENCE_RETRY'));audio.fx('retry');$('.vcSlots').classList.add('wrong');after(530,()=>{order.fill(null);draw();lock(false);$('.vcTray button').focus({preventScroll:true})},false);return}
  const q=run.chosen[num++];award(pts);pose(8);audio.fx('yes');
  $('#vcCount').textContent=num+'/5';$('.vcSlots').classList.add('right');
  talk((num===4?D.SENTENCE_OK_05:choose('SENTENCE_OK',4))+' '+D['READ_'+q.id]);
  $('.vcTray').innerHTML='';$('[data-v=clear]').hidden=true;$('[data-v=check]').hidden=true;
  if(num<5){
   $('.vcTray').innerHTML=btn('next','Câu tiếp theo','leaf');$('[data-v=next]').focus({preventScroll:true});return
  }
  after(800,()=>{audio.fx('open');$('.vcGate').classList.add('opened');talk(D.FINISH_01+' '+D.FINISH_02);
   after(850,()=>{pose(3);$('.vcCat').classList.add('vcEnter');after(520,()=>pose(4));after(1250,extend,false)})
  })
 }
 function extend(){
  selected=[];audio.theme(1);
  scene('extend',13,`<div class="vcYard">${pic(27,'vcBuilding')}${pic(6,'vcCat')}</div>
  <div class="vcPane"><div class="vcTag">Sân trường · Không tính điểm</div><h2>Em tập đặt câu</h2><p>Chọn 2–3 từ ngữ rồi đặt một câu với các từ đã chọn.</p>
  <div class="vcChips">${[0,1,2].map(i=>run.chosen.map(q=>`<button aria-pressed="false" data-chip="${q[c.stages[i]]}">${q[c.stages[i]]}</button>`).join('')).join('')}</div>
  <textarea id="vcWrite" rows="2" maxlength="400" placeholder="Viết câu của em ở đây…" aria-label="Câu của em"></textarea>
  <p role="status" id="vcText"></p><div class="vcRow">${btn('oral','Trả lời miệng','plain')}${btn('review','Đối chiếu từ','leaf')}</div>
  <button data-v="reward" class="vcSkip">Bỏ qua và nhận thưởng</button></div>`);$('#vcWrite').oninput=()=>{resetReview();$('#vcText').textContent=D.EXTEND_04};talk(D.EXTEND_01,true)
 }
 function resetReview(){const b=$('[data-v=reward]');if(!b)return;b.textContent='Bỏ qua và nhận thưởng';b.className='vcSkip'}
 function review(){
  if(selected.length<2){talk(D.EXTEND_02);return}
  const missing=selected.filter(w=>!R.contains($('#vcWrite').value,w));
  if(missing.length){talk('Em hãy kiểm tra lại các từ ngữ còn thiếu hoặc viết khác dấu – '+missing.join(', ')+'.');return}
  talk('Em đã dùng đủ các từ đã chọn. Hãy cùng thầy cô kiểm tra nghĩa và cách viết câu nhé!');
  $('[data-v=reward]').className='vcBtn leaf';$('[data-v=reward]').textContent='Nhận thưởng'
 }
 function reward(){
  if(!busy||run.done!==20)return;
  roundResult=run.result();const r=roundResult,prev=best(game);
  record=prev.completed&&r.score>prev.score;
  state.records[game.id]={...(prev.score>r.score?prev:r),plays:(Number(prev.plays)||0)+1,last:{score:r.score,first:r.first,hints:r.hints,mode:r.mode,stars:r.stars,at:r.at}};
  save();busy=false;audio.theme(3);
  scene('reward',13,`<div class="vcParty">${pic(9,'vcCat')}<div class="vcPane"><h2>Đến trường rồi!</h2>
  <div class="vcStars">${stars(r.stars)}</div><strong>${fmt(r.score)} / 100 điểm</strong><div class="vcMedal">${pic(36,'','Huy hiệu')}${r.score===100?art('rewards/trophy','','Cúp điểm tuyệt đối'):''}</div><b>${c.badge}</b><p id="vcText"></p>${btn('summary','Xem kết quả','leaf')}</div></div>`);
  celebrate();talk([D['REWARD_0'+(r.stars*2-1)],r.score===100?D.REWARD_07:D.REWARD_08,record?D.REWARD_10:''].join(' '),true);
  for(let j=0;j<r.stars;j++)after(j*500+60,()=>audio.fx('star'));after(1700,()=>audio.fx(r.score===100?'trophy':'badge'))
 }
 function summary(){
  const r=roundResult;
  scene('summary',10,`<div class="vcPane"><div class="vcTag">${modes[mode]}</div><h2>Hành trình của em</h2>
   <div class="vcResult">${stars(r.stars)} <strong>${fmt(r.score)} / 100 điểm</strong></div>
   <p>Đúng ngay lần đầu, không gợi ý <b>${r.first}/20</b> · Dùng gợi ý <b>${r.hints} lần</b></p>
   <p>Thành tích tốt nhất <b>${fmt(best(game).score)} điểm</b> · ${best(game).plays} lượt hoàn thành</p>
   <div class="vcReading">${run.chosen.map(q=>`<button data-read="${q.id}">${art('buttons/sound_on')}${q.sentence}</button>`).join('')}</div>
   <div class="vcRow">${btn('exit','Về kho','plain')}${btn('modes','Đổi chế độ')}${btn('go','Chơi lại','leaf')}</div></div>`);audio.say(D.SUMMARY_01+' '+D.SUMMARY_06)
 }
 function story(i=1){
  if(i>8){talk(D.MODE_01);$('.vcStory').innerHTML=art('buttons/sound_on')+' Nghe Mi Mi kể chuyện';return}
  const t=D['INTRO_0'+i];$('#vcText').textContent=t;$('.vcStory').textContent='Bỏ qua lời kể';
  const next=()=>{if(phase==='intro'&&$('.vcStory')?.textContent==='Bỏ qua lời kể')after(260,()=>story(i+1),false)};
  let sent=false;const advance=()=>{if(sent)return;sent=true;next()};if(!audio.say(t,advance))after(Math.max(2250,t.length*58),advance,false);else after(Math.max(5500,t.length*105),advance,false)
 }
 const actions={sgk:()=>start('sgk'),extended:()=>start('extended'),go,exit:()=>quit(),help,pause:menu,resume,story:()=>{if($('.vcStory').textContent.includes('Bỏ qua')){tasks=[];story(9)}else story()},hint,hear:()=>{if(!audio.say(line))toast('Em có thể đọc lời nhắn của Mi Mi trên màn hình.')},
  again:()=>pop('Chơi lại từ đầu?','<p>Điểm của lượt đang chơi sẽ không được lưu.</p>',btn('resume','Chơi tiếp')+btn('restart','Chơi lại','orange')),restart:()=>{resume();go()},
  next:()=>{$('[data-v=check]').hidden=false;$('[data-v=clear]').hidden=false;question()},clear:()=>{if(!locked){order.fill(null);draw()}},check,
  oral:()=>pop('Em nói, thầy cô lắng nghe',`<p>${selected.length>=2?'Hãy đặt một câu với '+selected.join(', ')+'.':D.EXTEND_02+' '+D.EXTEND_03} ${D.EXTEND_06}</p>`,btn('resume','Quay lại')+btn('said','Em đã nói xong','leaf')),
  said:()=>{resume();reward()},review,reward,summary,modes:intro};
 function click(e){
  let b=e.target.closest('button');if(!b||b.disabled||blockClick||paused&&!dlg.contains(b))return;
  const d=b.dataset;
  if(d.v){actions[d.v]?.();return}
  if(d.read){if(!audio.say(D['READ_'+d.read]))toast('Máy cần có giọng tiếng Việt để đọc câu.');return}
  if(d.demo)demo(+d.demo);
  if(d.word)word(b);
  if(d.tile)move(+d.tile);
  if(d.chip){resetReview();
   if(selected.includes(d.chip))selected=selected.filter(w=>w!==d.chip);
   else if(selected.length<3)selected.push(d.chip);else{talk('Em có thể chọn tối đa ba từ ngữ.');return}
   b.setAttribute('aria-pressed',selected.includes(d.chip));talk(selected.length<2?D.EXTEND_02:D.EXTEND_03)
  }
 }
 function keydown(e){
  if(paused||e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='TEXTAREA'||e.repeat)return;
  if(e.key==='Escape'&&busy){e.preventDefault();menu();return}
  if(locked)return;
  if(e.key.toLowerCase()==='h')$('[data-v=hint]')?.click();
  if(/^[0-9]$/.test(e.key))$$('[data-word],[data-demo],.vcTray [data-tile]')[(+e.key+9)%10]?.click()
 }
 function down(e){
  let b=e.target.closest('[data-word],[data-tile]');if(!b||b.disabled||locked||paused||e.button!==0||drag)return;
  drag={b,x:e.clientX,y:e.clientY,id:e.pointerId};b.setPointerCapture(e.pointerId)
 }
 function slide(e){
  if(!drag||e.pointerId!==drag.id||paused)return;
  const d=drag;if(!d.ghost&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>9){
   d.ghost=d.b.cloneNode(true);d.ghost.removeAttribute('data-word');d.ghost.removeAttribute('data-tile');d.ghost.className='vcCard vcGhost';root.append(d.ghost);d.b.classList.add('grabbed')
  }
  if(d.ghost){d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px'}
 }
 function drop(e){
  if(!drag||e.pointerId!==drag.id)return;
  const {b,ghost}=drag;drag=null;if(!ghost)return;
  ghost.remove();b.classList.remove('grabbed');blockClick=true;setTimeout(()=>blockClick=false,60);
  if(paused||e.type==='pointercancel')return;
  const hit=document.elementFromPoint(e.clientX,e.clientY);
  if(b.dataset.word&&hit?.closest('.vcWorld'))word(b);
  else if(b.dataset.tile){
   const slot=hit?.closest('[data-slot]');if(slot)move(+b.dataset.tile,+slot.dataset.slot);
   else if(hit?.closest('.vcTray'))move(+b.dataset.tile,-1)
  }
 }
 function mount(g){
  game=g;app.innerHTML='<section class="vc"></section>';root=app.firstChild;
  for(const n of [30,32,33,34])root.style.setProperty('--a'+n,'url("'+src(n)+'")');
  root.onclick=click;root.onpointerdown=down;root.onpointermove=slide;root.onpointerup=root.onpointercancel=drop;
  dlg.onclick=click;dlg.onchange=e=>{const k=e.target.dataset.pref;if(k){settings()[k]=e.target.checked;save();apply()}};
  document.addEventListener('keydown',keydown);elapsed=performance.now();raf=requestAnimationFrame(frame);
  intro();for(let i=1;i<=36;i++)new Image().src=src(i)
 }
 function destroy(){if(!root)return;cancelAnimationFrame(raf);tasks=[];resume();dlg.onclick=dlg.onchange=null;document.removeEventListener('keydown',keydown);root=run=game=drag=null;busy=false;phase='';audio.theme(0)}
 return {mount,destroy,busy:()=>busy,quit}
})();
