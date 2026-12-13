const Train=(()=>{
 const C=G101Config,D=G101Dialogues, A=(role,c='',alt='')=>img('games/G1-01/'+G101Assets[role].path,c,alt);
 const group=['wagon_red','wagon_yellow','wagon_green','wagon_blue'], modes={sgk:'Theo SGK',expanded:'Mở rộng',journey:'Hành trình'};
 let game,run,phase,paused,locked,trial,drag,waiting=[],last={},openAnswer,comment,extra,selected;
 const mounted=()=>!!$('#train');
 const text=(...keys)=>keys.map(k=>D[k]).join(' ');
 function random(key){
 const ids=Object.keys(D).filter(k=>k.startsWith(key+'_')&&k!==last[key]&&(k!=='CORRECT_18'||(!trial&&[9,10,11].includes(run.answers.length))));
 last[key]=TrainRules.mix(ids)[0];return D[last[key]]
 }
 function later(fn,ms,tag=''){
 const task={fn,ms,tag};waiting.push(task);schedule(task)
 }
 function schedule(task){task.start=performance.now();task.id=setTimeout(()=>{waiting=waiting.filter(a=>a!==task);if(!paused&&mounted())task.fn()},task.ms)}
 function clear(tag){waiting=waiting.filter(t=>{if(!tag||t.tag===tag){clearTimeout(t.id);return false}return true})}
 function idle(){clear('idle');if(!locked&&!paused&&phase==='word')later(()=>speak(random('IDLE'),'think'),C.idleSeconds*1000,'idle')}
 function speak(line,pose='idle'){
 if($('#speech'))$('#speech').textContent=line;
 if($('#driver'))$('#driver').src='games/G1-01/'+G101Assets['mimi_'+pose].path;
 audio.say(line)
 }
 function bar(label){
 const n=run?.answers.length||0;
 return `<div class="trainBar"><button id="leave" aria-label="Quay lại kho trò chơi">${A('back')}</button><div class="route"><b>${C.title}</b><span>${label}</span></div>
 <div class="meter"><progress aria-label="Số từ đã xếp đúng" value="${n}" max="24"></progress><b>${n} / 24</b></div><strong id="points">${run?.score||0} điểm</strong>
 <div class="tools">${soundButtons()}<button class="icon" id="pause" aria-label="Tạm dừng">${A('pause')}</button></div></div>`
 }
 function screen(name,label,html){
 clear();audio.stop();phase=name;locked=false;drag=null;
 app.innerHTML=`<section id="train" class="${name}">${bar(label)}<div class="scene">${html}</div></section>`;syncTools();
 $('#leave').onclick=()=>quit('kho');$('#pause').onclick=()=>pause(false);scrollTo(0,0);
 }
 function step(name,label,title,line,pose,buttons,detail=''){
 screen(name,label,`<div class="story">${A('mimi_'+pose,'host','Mi Mi lái tàu')}<div class="storyText"><h1>${title}</h1><p>${line}</p>${detail}<div class="actions">${buttons.map(([t,,k],i)=>`<button class="btn ${i?'alt':''}" data-option="${i}">${k?A(k):''}${t}</button>`).join('')}</div></div></div>`);
 $$('[data-option]').forEach((b,i)=>b.onclick=buttons[i][1]);audio.say(line)
 }
 function intro(){step('introGame','G1-01','Chuyến tàu từ vựng',text('INTRO_01','INTRO_02','INTRO_03','INTRO_04','INTRO_05'),'flag',[['Bắt đầu',guideGame,'start'],['Chọn chế độ',choose]],'')}
 function guideGame(){step('how','Hướng dẫn','Cách chơi',text('GUIDE_01','GUIDE_02','GUIDE_03','GUIDE_04','GUIDE_05','GUIDE_06','GUIDE_07'),'idle',[['Chơi thử',()=>word(true),'start'],['Chọn chế độ',choose]])}
 function choose(){
 run=null;trial=false;openAnswer=comment=extra='';
 step('choose','Chọn chế độ','Em muốn chơi thế nào?','Hai nhà ga, 24 thùng hàng. Em có thể suy nghĩ bao lâu tùy thích.','flag',Object.entries(modes).map(([m,n])=>[n,()=>{run=TrainRules.start(m);station(false)},m==='journey'?'badge':'']),'<div class="modeInfo"><p><b>Theo SGK</b> · Xếp từ mẫu và tìm thêm từ về trường học, thư viện.</p><p><b>Mở rộng</b> · Thử các từ ngữ chọn ngẫu nhiên từ cả hai chủ đề.</p><p><b>Hành trình</b> · Hoàn thành hai chặng theo SGK để nhận cúp và huy hiệu.</p></div>')
 }
 function station(tv){
 const title=tv?'Nhà ga Thư viện':'Nhà ga Nhà trường';
 const line=tv?text('LIBRARY_01','LIBRARY_02','LIBRARY_03','LIBRARY_07'):D.SCHOOL_06;
 step('station',modes[run.mode],title,line,'flag',[['Xếp hàng lên tàu',()=>word(false),'start']],`<div class="keyRow">${C.stages[+tv].groups.map((g,i)=>`<span>${A(group[i])}${g}</span>`).join('')}</div>`)
 }
 function train(groups,ride=false){
 return `<div class="rails"><div class="carriages"><div class="engine">${A('engine')}${A('smoke','smoke')}${ride?A('wheel','wheel'):''}</div>${groups.map((g,i)=>ride?`<div class="car">${A(group[i])}</div>`:`<button class="car" data-group="${g}" aria-label="${g}">${A(group[i])}<span>${g}</span></button>`).join('')}</div></div>`
 }
 function word(demo=false){
 trial=demo;selected=false;
 const q=demo?G101Questions.find(q=>q.id==='NT01'):run.current,tv=q.stage==='TV',groups=C.stages[+tv].groups;
 const title=demo?'Chơi thử · Không tính điểm':(tv?'Thư viện':'Nhà trường')+' · Từ '+(run.answers.length%12+1)+'/12';
 screen('word',title,`<div class="ask"><img id="driver" draggable="false" alt="Mi Mi" src="games/G1-01/${G101Assets.mimi_idle.path}"><div class="talk" id="speech" aria-live="polite"></div>
 <button id="hint">${A('hint')}Gợi ý</button></div>
 <div class="cargo"><button id="crate" aria-pressed="false">${A('crate')}<strong>${esc(q.word)}</strong></button><div class="feedback"></div></div>
 ${train(groups)}`);
 const prompt=demo?text('DEMO_02','DEMO_03'):tv?D.LIBRARY_07:D.SCHOOL_05;
 if(demo||run.answers.length%12===0)speak(prompt);
 else $('#speech').textContent=prompt;
 const box=$('#crate');
 function select(){if(locked||paused)return;selected=true;box.setAttribute('aria-pressed','true');audio.fx('pick');idle()}
 box.onclick=e=>{if(e.detail===0)select()};
 function target(e){return document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-group]')}
 box.onpointerdown=e=>{
 if(locked||paused||drag||!e.isPrimary||e.button!==0)return;
 e.preventDefault();box.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};select()
 };
 box.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id||paused)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)<6&&!drag.moved)return;
 drag.moved=true;box.classList.add('dragging');box.style.transform='translate('+dx+'px,'+dy+'px) scale(.8)';
 const to=target(e);$$('.car').forEach(b=>b.classList.toggle('over',b===to))
 };
 box.onpointerup=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const to=drag.moved?target(e):null;resetDrag();if(to)answer(to)
 };
 box.onpointercancel=resetDrag;box.onlostpointercapture=()=>{if(drag)resetDrag()};
 $('#hint').onclick=()=>{if(!locked&&!paused){if(!demo)run.hint();speak(D['HINT_'+q.id],'think');audio.fx('hint');idle()}};
 $$('[data-group]').forEach(b=>b.onclick=()=>{if(!selected){speak('Em hãy chọn thùng hàng trước nhé!','think');box.focus();return}answer(b)});
 function answer(b){
 if(locked||paused||phase!=='word')return;
 locked=true;clear('idle');const ok=demo?b.dataset.group===q.answer:run.answer(q.id,b.dataset.group);
 if(!ok){
 box.classList.add('shake');speak(random('RETRY'),'encourage');audio.fx('retry');$('.feedback').innerHTML=A('wrong');
 later(()=>{box.classList.remove('shake');$('.feedback').replaceChildren();locked=false;idle()},motion()?100:520);return
 }
 const to=b.getBoundingClientRect(),from=box.getBoundingClientRect();
 box.style.setProperty('--dx',to.left+to.width/2-from.left-from.width/2+'px');box.style.setProperty('--dy',to.top+to.height*.45-from.top-from.height/2+'px');box.classList.add('delivered');b.classList.add('over');
 $('.feedback').innerHTML=A('correct')+(demo?'':'+'+ok.points);b.insertAdjacentHTML('beforeend',A('sparkle','success'));
 audio.fx('yes');
 const n=demo?0:run.answers.length,progress={6:'01',12:'02',18:'03',21:'04',22:'05',23:'06',24:'07'}[n];
 speak(demo?D.DEMO_05:progress?D['PROGRESS_'+progress]:random('CORRECT'),'clap');
 if(!demo){$('#points').textContent=run.score+' điểm';$('progress').value=n;$('.meter b').textContent=n+' / 24'}
 const keyboard=!!document.activeElement?.matches('.car:focus-visible');
 later(()=>{if(demo)choose();else if(n===12)extend();else if(n===24)finish();else word();if(keyboard)($('#crate')||$('[data-option]')||$('#openWord'))?.focus({preventScroll:true})},motion()?310:progress||demo?1850:1130)
 }
 idle()
 }
 function resetDrag(){drag=null;const box=$('#crate');if(box){box.classList.remove('dragging');box.style.transform=''}$$('.over').forEach(b=>b.classList.remove('over'))}
 function extend(){
 extra=D['EXTEND_0'+(2+Math.floor(Math.random()*4))];
 step('extend','Nhà trường · Không tính điểm','Tìm thêm từ',extra,'think',[['Cho tàu khởi hành',()=>{openAnswer=$('#openWord').value.trim();comment=$('#teacherNote').value.trim();transit()},'next']],`<p>${D.EXTEND_06}</p><label>Từ em tìm được (có thể nói miệng)<input id="openWord" maxlength="90"></label><label>Nhận xét của giáo viên (nếu có)<input id="teacherNote" maxlength="160"></label>`)
 }
 function transit(){
 screen('ride','Đang đến Thư viện',`<div class="travel" id="speech" aria-live="polite"></div>${A('cloud','skyCloud')}<div class="signal">${A('signal')}</div>${train(C.stages[0].groups,true)}<button class="btn" id="arrive">Đến Thư viện</button>`);
 speak(D.TRANSIT_01);$('#arrive').onclick=()=>station(true);
 later(()=>{$('.signal').classList.add('go');speak(D.TRANSIT_03);audio.fx('train')},1400);
 later(()=>{$('.ride').classList.add('going');speak(text('TRANSIT_04','TRANSIT_06'))},2900);
 later(()=>station(true),motion()?5200:8300)
 }
 function finish(){
 const r=run.result(),out=Bridge.result(r,game);
 const line=[D.FINISH_01,D['REWARD_0'+r.stars],r.badge?D.REWARD_05:'',out.record?D.REWARD_06:''].join(' ').trim();
 const next=active()[active().findIndex(g=>g.id===game.id)+1];
 step('finish','Đã hoàn thành','Hoàn thành chuyến tàu!',line,r.badge?'trophy':'clap',[['Chơi lại',choose,'replay'],['Xem kết quả',review],['Kho trò chơi',()=>location.hash='kho'],...(next?[['Chơi tiếp',()=>location.hash='choi/'+next.id]]:[])],
 `<div class="prize">${stars(r.stars)}<b>${r.score} / 240 điểm</b></div><p>Đúng ngay không cần gợi ý: <b>${run.first}/24</b><br>Đã hoàn thành: <b>24/24</b></p>${r.badge?'<div class="badge">'+A('badge')+r.badge+A('trophy')+'</div>':''}`)
 }
 function review(){
 modal(`<h2>Kết quả từng từ</h2><p>Đúng ngay được 10 điểm. Sau gợi ý hoặc thử lại được 5 điểm.</p>${run.answers.map((r,i)=>`${i===0?'<h3>Nhà trường</h3>':i===12?'<h3>Thư viện</h3>':''}<div class="resultLine"><span>${r.word}</span> <b>${r.answer}</b> +${r.points}</div>`).join('')}<p>${esc(extra)}<br>${esc(openAnswer)||'Trao đổi trực tiếp'}<br>${esc(comment)}</p><button class="btn" id="done">Đóng</button>`,()=>dlg.close());$('#done').onclick=()=>dlg.close();dlg.scrollTop=0
 }
 function resume(){
 paused=false;dlg.close();$('#train')?.classList.remove('paused');audio.pause(false);waiting.forEach(schedule)
 }
 function pause(leaving,dest='kho'){
 if(paused)return;
 paused=true;if(drag)resetDrag();$('#train').classList.add('paused');audio.pause(true);
 waiting.forEach(t=>{clearTimeout(t.id);t.ms=Math.max(0,t.ms-(performance.now()-t.start))});
 modal(`<h2>${leaving?'Kết thúc lượt chơi?':'Tạm dừng'}</h2><p>${leaving?'Lượt chưa hoàn thành sẽ không được lưu.':D.UI_04}</p><div class="actions"><button class="btn" id="continue">Tiếp tục</button><button class="btn alt" id="end">${leaving?(dest==='kho'?'Về kho':'Thoát lượt chơi'):'Kết thúc'}</button></div>`,resume);
 $('#continue').onclick=resume;$('#end').onclick=()=>{resume();if(leaving){destroy();location.hash=dest}else quit('kho')}
 }
 function busy(){return !!phase&&mounted()&&!['introGame','how','choose','finish'].includes(phase)}
 function quit(dest){if(busy())pause(true,dest);else location.hash=dest}
 function destroy(){clear();if(paused)audio.pause(false);game=run=phase=drag=null;paused=locked=trial=false;dlg.close()}
 return {mount(g){game=g;intro()},quit,busy,destroy}
})();
