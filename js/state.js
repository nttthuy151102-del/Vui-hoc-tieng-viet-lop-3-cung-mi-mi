'use strict';
const app=document.querySelector('#app'),dlg=document.querySelector('#dialog');
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ga='games/G1-01/assets/', logo='assets/branding/logo.webp';
const img=(p,c='',alt='')=>'<img draggable="false" class="'+c+'" src="'+esc(p)+'" alt="'+esc(alt)+'">';
const art=(k,c='',alt='')=>img(ga+k+'.webp',c,alt);
const ui=(k,c='',alt='')=>img('assets/'+k+'.webp',c,alt);
const key='mimi.v1',defaults={music:true,effects:true,voice:true,volume:55,subtitles:true,motion:'auto',mute:false};
let state={version:1,settings:{...defaults},games:null,records:{}},permanent=true,noticeTimer;
try{const raw=JSON.parse(localStorage.getItem(key));if(raw?.version===1&&raw.records&&typeof raw.records==='object'&&(!raw.games||Array.isArray(raw.games)))state={...state,...raw,settings:{...defaults,...raw.settings}};if(!raw)localStorage.setItem(key,JSON.stringify(state))}catch{permanent=false}
function upgradeBee(g){
 if(!['G2-01','G3-02'].includes(g?.id)||g.url)return g;
 const bee=MimiCatalog.find(x=>x.id===g.id);
 return {...g,url:bee.url,maxStars:3,cover:g.cover||bee.cover,goal:g.goal||bee.goal,topic:g.topic||bee.topic,
  status:g.status==='hidden'?'hidden':'active',...(g.status==='hidden'?{before:'active'}:{})}
}
if(state.games)state.games=state.games.map(upgradeBee);
const settings=()=>state.settings, games=()=>[...(state.games||MimiCatalog)].sort((a,b)=>a.order-b.order);
const active=()=>games().filter(g=>g.status==='active'), visible=()=>games().filter(g=>g.status!=='hidden');
const best=g=>state.records[g.id]||{};
function toast(s){$('#toast').textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#toast').textContent='',4200)}
function save(){try{localStorage.setItem(key,JSON.stringify(state));permanent=true;return true}catch{permanent=false;toast('Không lưu được trên máy. Hãy xuất bản sao trước khi đóng trang.');return false}}
function stars(n=0,max=3){return '<span class="stars" role="img" aria-label="'+n+' trên '+max+' sao">'+Array.from({length:max},(_,i)=>art('rewards/star_'+(i<n?'gold':'gray'))).join('')+'</span>'}
function modal(html,close){dlg.innerHTML=html;dlg.oncancel=e=>{e.preventDefault();close()};dlg.showModal()}
function confirmBox(title,desc,ok,fn){modal('<h2>'+title+'</h2><p>'+desc+'</p><div class="actions"><button class="btn" id="cancel">Hủy</button><button class="btn danger" id="accept">'+ok+'</button></div>',()=>dlg.close());$('#cancel').onclick=()=>dlg.close();$('#accept').onclick=()=>{dlg.close();fn()}}
function motion(){return settings().motion==='reduce'||(settings().motion==='auto'&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function apply(){document.body.classList.toggle('reduced',motion());audio.sync()}
function celebrate(){if(motion())return;for(let i=0;i<32;i++){let bit=document.createElement('i');bit.className='paper';bit.style.cssText='left:'+Math.random()*99+'%;background:'+['#f44375','#ffd21a','#73e22c','#3475ed'][i%4]+';animation-delay:'+Math.random()*.7+'s';document.body.append(bit);setTimeout(()=>bit.remove(),3200)}audio.fx('win')}
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Trình duyệt này chưa hỗ trợ toàn màn hình. Trên máy tính, em có thể dùng F11.')}syncTools()}
function syncTools(){
 $$('[data-sound]').forEach(b=>{b.innerHTML=art('buttons/sound_'+(settings().mute?'off':'on')); b.title=b.ariaLabel=settings().mute?'Bật âm thanh':'Tắt âm thanh'});
 $$('[data-full]').forEach(b=>{b.title=b.ariaLabel=document.fullscreenElement?'Thoát toàn màn hình':'Toàn màn hình';if(b.hasAttribute('data-label'))b.textContent=b.title})
}
document.addEventListener('fullscreenchange',syncTools);
