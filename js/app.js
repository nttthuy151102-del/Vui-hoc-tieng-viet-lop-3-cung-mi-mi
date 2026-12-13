const hello='Xin chào các bạn! Mình là Mi Mi. Chào mừng các bạn đến với thế giới Tiếng Việt đầy thú vị. Chúng mình cùng học và chơi nhé!';
const nav=[['kho','Kho trò chơi','games'],['sao','Thành tích','awards'],['huong-dan','Hướng dẫn','guide'],['cai-dat','Cài đặt','settings']];
const soundButtons=()=>`<button class="icon sound" data-sound></button><button class="icon" data-full>${art('buttons/fullscreen')}</button>`;
function header(title){return `<header class="bar"><a href="#home" class="logo" aria-label="Trang chủ">${img(logo)}<span>Trang chủ</span></a>
<nav>${nav.map(([h,n])=>`<a class="${location.hash==='#'+h?'active':''}" href="#${h}">${n}</a>`).join('')}</nav>
<div class="tools">${soundButtons()}</div></header>${title?'<h1 class="pageTitle">'+esc(title)+'</h1>':''}`}
function home(){
 app.innerHTML=`<div class="home"><div class="land"></div><div class="sky"></div><div class="garden"></div><div class="foliage"></div>
 ${art('objects/cloud','cloud one')}${art('objects/cloud','cloud two')}
 <div class="homeTools"><a href="#home" aria-label="Trang chủ" class="homeLogo">${img(logo)}</a><div class="tools">${soundButtons()}</div></div>
 <div class="stage">
 <div class="titleArt">${ui('frames/title')}<h1><span>VUI HỌC</span> <b>TIẾNG VIỆT</b> <strong>CÙNG <em>MI MI</em></strong></h1></div>
 <div class="motto">Học thật vui – Chơi thật giỏi!</div>
 <button id="greet" aria-label="Nghe Mi Mi chào" aria-expanded="false">${ui('mascot/wave','','Mi Mi vẫy tay')}${art('effects/sparkle','glint')}</button>
 <div class="bubble" id="bubble" role="status"><b>Xin chào các bạn!</b> Mình là Mi Mi.</div>
 <div class="choices">
 <a class="play" href="#kho">${ui('buttons/games')}<span>Kho trò chơi</span></a>
 <div class="shortcuts">${nav.slice(1).map(([h,n,k])=>`<a href="#${h}">${ui('buttons/'+k)}<span>${n}</span></a>`).join('')}</div>
 </div></div>
 ${active().some(g=>g.id==='G3-02')?`<a class="miniBridge" href="#choi/G3-02">${img('games/G3-02/assets/mimi_school_walk_01.webp')}<span>Vượt cầu đến trường</span></a>`:''}
 <a class="teacherLink" href="#giao-vien">${ui('buttons/add')}<span>Thêm trò chơi</span></a></div>`;
 const bubble=$('#bubble');
 bubble.hidden=!settings().subtitles;
 $('#greet').onclick=()=>{
 audio.say(hello);
 if(!settings().subtitles&&audio.voice()&&!settings().mute&&settings().voice&&settings().volume)return;
 const close=()=>{dlg.close();audio.stop();$('#greet').setAttribute('aria-expanded','false')};
 $('#greet').setAttribute('aria-expanded','true');
 modal('<h2>Mi Mi</h2><p>'+hello+'</p><button class="btn" id="helloOk">Cùng chơi nào!</button>',close);
 $('#helloOk').onclick=()=>{close();location.hash='kho'};
 };
}
function card(g){
 const r=best(g),on=g.status==='active';
 return `<article class="card" data-ready="${on}"><div class="cover">${g.cover?img(g.cover):ui('frames/card')+'<span>'+esc(g.id)+'</span>'}</div>
 <div class="line"><small>${g.cover?g.id:'Thành tích'}</small>${stars(r.stars,g.maxStars)}</div>
 <h2>${esc(g.name)}</h2><p>${esc(g.description)}</p>
 ${on?`<a class="btn" href="#choi/${g.id}">${r.completed?'Chơi lại':'Chơi ngay'}</a><small>${r.completed?'Đã hoàn thành':'Có thể chơi'}</small>`:'<strong class="soon">Sắp ra mắt</strong>'}</article>`
}
function library(){
 app.innerHTML=header('KHO TRÒ CHƠI')+`<div class="quickFilter" role="group" aria-label="Lọc trò chơi"><button aria-pressed="true">Tất cả (${visible().length})</button><button aria-pressed="false">Có thể chơi (${active().length})</button></div><section class="grid">${visible().map(card).join('')||'<p>Chưa có trò chơi hiển thị.</p>'}</section>`
 const filters=$$('.quickFilter button');
 filters.forEach((b,i)=>b.onclick=()=>{filters.forEach(k=>k.setAttribute('aria-pressed',k===b));$$('.grid .card').forEach(el=>el.hidden=!!i&&el.dataset.ready!=='true')})
}
function awards(){
 const list=active(),done=list.filter(g=>best(g).completed),todo=list.filter(g=>!best(g).completed),sum=(a,k)=>a.reduce((s,r)=>s+(r[k]||0),0);
 const n=sum(done.map(best),'stars'),badges=done.filter(g=>best(g).badge);
 app.innerHTML=header('THÀNH TÍCH CỦA EM')+`<section class="panel"><div class="awardIntro">${ui('mascot/celebrate')}<strong>${done.length?'Mi Mi chúc mừng em!':'Cùng Mi Mi nhận sao nhé!'}</strong></div>
 <div class="numbers">${[['rewards/trophy',done.length+' / '+list.length,'Trò đã hoàn thành'],['rewards/star_gold',n+' / '+sum(list,'maxStars'),'Sao đã nhận'],['rewards/badge',badges.length,'Huy hiệu'],['effects/sparkle',sum(done.map(best),'score'),'Tổng điểm cao nhất']].map(([p,v,n])=>`<div>${art(p)}<b>${v}</b>${n}</div>`).join('')}</div>
 <p class="muted">Cả kho có ${visible().length} trò chơi, dự kiến ${sum(visible(),'maxStars')} sao. Mỗi trò chỉ tính kết quả cao nhất.</p>
 ${[['Đã hoàn thành',done],['Chưa hoàn thành',todo]].map(([t,a])=>`<h2>${t}</h2>${a.map(g=>`<a class="record" href="#choi/${g.id}"><b>${esc(g.name)}</b>${best(g).completed?`${stars(best(g).stars,g.maxStars)} <span>${best(g).score} / ${best(g).maxScore} điểm</span>${best(g).badge?(g.id==='G2-01'?img('games/G2-01/assets/badge_hardworking_bee.webp'):g.id==='G3-02'?img('games/G3-02/assets/badge_good_student.webp'):art('rewards/badge'))+esc(best(g).badge):''}`:'Chơi ngay'}</a>`).join('')||'<p>Chưa có trò chơi trong mục này.</p>'}`).join('')}
 <a href="#kho" class="btn">Kho trò chơi</a></section>`
}
function guide(){
 const steps=['Mở kho trò chơi.','Chọn trò chơi yêu thích.','Đọc hoặc nghe hướng dẫn của Mi Mi.','Thực hiện nhiệm vụ học tập.','Nhận sao và huy hiệu.','Xem thành tích hoặc tiếp tục khám phá trò chơi khác.'];
 app.innerHTML=header('HƯỚNG DẪN SỬ DỤNG')+`<section class="panel"><div class="intro">${ui('mascot/read')}<div>${steps.map((s,i)=>'<p><b>Bước '+(i+1)+'.</b> '+s+'</p>').join('')}</div></div>
 <div class="tips">${[['buttons/help','Vượt cầu đến trường có ba cây cầu. Chọn 5 từ phù hợp mỗi cầu, sau đó ghép 5 câu để mở cổng trường.'],['buttons/hint','Trong Ong non tìm mật, chọn một bông hoa bằng cách chạm, bấm chuột hoặc nhấn phím từ 1 đến 4. Trả lời đúng để nhận mật. Bóng đèn giúp em tìm đáp án.'],['buttons/help','Giữ chuột hoặc ngón tay trên thùng, kéo tới toa rồi thả. Em cũng có thể chạm vào thùng rồi chạm vào toa. Dùng Tab để di chuyển và Enter hoặc phím cách để chọn.'],['buttons/sound_on','Bấm vào loa để bật hoặc tắt âm thanh. Trong Cài đặt, em có thể chỉnh giọng đọc và nhạc.'],['buttons/hint','Bấm bóng đèn để nghe hoặc đọc gợi ý. Em vẫn được thử lại nếu chọn sai.'],['buttons/pause','Bấm Tạm dừng khi cần nghỉ. Bấm Tiếp tục để chơi tiếp.'],['buttons/back','Bấm Quay lại, rồi chọn Về kho nếu muốn kết thúc lượt chơi.']].map(([a,s])=>'<p>'+art(a)+s+'</p>').join('')}</div><a class="btn" href="#kho">Mở kho trò chơi</a></section>`
}
function preferences(){
 const s=settings();
 app.innerHTML=header('CÀI ĐẶT')+`<section class="panel prefs">
 ${[['music','Nhạc nền'],['effects','Hiệu ứng âm thanh'],['voice','Giọng nói Mi Mi'],['subtitles','Phụ đề của Mi Mi']].map(([k,n])=>`<label>${n}<input class="switch" data-setting="${k}" type="checkbox" ${s[k]?'checked':''}></label>`).join('')}
 <label>Âm lượng <input data-setting="volume" type="range" min="0" max="100" value="${s.volume}"><output>${s.volume}%</output></label>
 <label>Chuyển động <select data-setting="motion">${[['auto','Theo thiết bị'],['full','Đầy đủ'],['reduce','Giảm chuyển động']].map(([k,n])=>'<option value="'+k+'" '+(s.motion===k?'selected':'')+'>'+n+'</option>').join('')}</select></label>
 <p class="muted" id="voiceInfo"></p><p class="muted" id="offlineInfo"></p><p class="muted">Trong Chuyến tàu từ vựng, lời hướng dẫn và gợi ý luôn hiện để em đọc được khi tắt tiếng.</p>
 <div class="actions"><button class="btn" data-full data-label></button><button class="btn" id="listen">Nghe thử</button><button class="btn alt" id="reset">Khôi phục mặc định</button></div>
 <h2>Dữ liệu trên thiết bị</h2><div class="actions"><button class="btn" id="exportAll">Sao lưu JSON</button><label class="btn">Nhập bản sao<input type="file" accept=".json" id="importAll" class="sr"></label><button class="btn danger" id="wipe">Xóa thành tích</button></div></section>`;
 function status(){if($('#voiceInfo'))$('#voiceInfo').textContent=s.mute?'Âm thanh đang tắt. Bấm vào loa để bật.':audio.voice()?'Giọng đọc của thiết bị: '+audio.voice().name:'Chưa tìm thấy giọng đọc tiếng Việt. Mi Mi sẽ dùng lời nhắn.'}
 status();
 const offline=$('#offlineInfo');
 offline.textContent=location.protocol==='file:'?'Đang mở từ thư mục trên máy. Giữ nguyên thư mục để chơi ngoại tuyến.':'Chưa xác nhận bộ nhớ ngoại tuyến.';
 if(location.protocol!=='file:'&&navigator.serviceWorker&&window.caches)navigator.serviceWorker.ready.then(async reg=>{
 const names=await caches.keys();
 const name=names.find(n=>n.startsWith('mimi-'+reg.scope+'-'));
 if(name&&(await (await caches.open(name)).match('./index.html'))&&(await (await caches.open(name)).match('./games/G3-02/game.js')))offline.textContent='Đã lưu trang, Chuyến tàu từ vựng, Ong non tìm mật và Vượt cầu đến trường để chơi ngoại tuyến trên trình duyệt này.'
 }).catch(()=>{});
 if(window.speechSynthesis)speechSynthesis.onvoiceschanged=status;
 $$('[data-setting]').forEach(x=>x.oninput=()=>{s[x.dataset.setting]=x.type==='checkbox'?x.checked:x.type==='range'?+x.value:x.value;$('output').value=s.volume+'%';audio.stop();apply();save()});
 $('#listen').onclick=()=>{if(!audio.voice()||!s.voice||s.mute||!s.volume)toast('Hãy bật loa, âm lượng và giọng đọc tiếng Việt.');else audio.say(hello)};
 $('#reset').onclick=()=>{state.settings={...defaults};save();render()};
 $('#wipe').onclick=()=>confirmBox('Xóa toàn bộ thành tích?','Điểm, sao và huy hiệu trên thiết bị này sẽ bị xóa. Không thể hoàn tác nếu chưa sao lưu.','Xóa thành tích',()=>{state.records={};save();toast('Đã xóa thành tích trên thiết bị.')});
 $('#exportAll').onclick=()=>Teacher.download(true);$('#importAll').onchange=e=>Teacher.restore(e.target,true);
}
let page='',lastHash='';
app.addEventListener('error',e=>{
 if(e.target.closest('.cover')&&!e.target.src.endsWith('/frames/card.webp'))e.target.closest('.cover').innerHTML=ui('frames/card')+'<span>Chưa có bìa</span>'
},true);
function render(){
 const hash=location.hash.slice(1)||'home', [part,id]=hash.split('/');
 if(page==='choi'&&Train.busy()&&lastHash!==hash){history.replaceState(null,'','#'+lastHash);Train.quit(hash);return}
 if(page==='choi'&&Bee.busy()&&lastHash!==hash){history.replaceState(null,'','#'+lastHash);Bee.quit(hash);return}
 if(page==='choi'&&Cross.busy()&&lastHash!==hash){history.replaceState(null,'','#'+lastHash);Cross.quit(hash);return}
 Cross.destroy();Bee.destroy();Train.destroy();Bridge.clear();audio.stop();dlg.close();apply();page=part;lastHash=hash;document.body.dataset.page=part;
 if(part==='choi'){
 const g=active().find(g=>g.id===id);if(!g){location.replace('#kho');return}
 if(id==='G1-01')Train.mount(g);else if(id==='G2-01')Bee.mount(g);else if(id==='G3-02')Cross.mount(g);else Bridge.launch(g)
 }else ({home,kho:library,sao:awards,'huong-dan':guide,'cai-dat':preferences,'giao-vien':Teacher.show}[part]||home)();
 syncTools();scrollTo(0,0);if(!permanent)toast('Dữ liệu chỉ được giữ trong phiên này. Em có thể xuất bản sao trong Cài đặt.')
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-sound]')){settings().mute=!settings().mute;audio.stop();save();syncTools();Bee.soundChanged();if(page==='cai-dat')render();else if(!settings().mute)audio.fx('hint')}
 if(e.target.closest('[data-full]'))full()
});
window.addEventListener('hashchange',render);render();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./service-worker.js').catch(()=>console.warn('Chưa bật bộ nhớ ngoại tuyến.'));
