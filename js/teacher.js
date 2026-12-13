const Teacher=(()=>{
const idTest=/^[A-Z][A-Z0-9_-]{1,29}$/, statuses={active:'Có thể chơi',soon:'Sắp ra mắt',hidden:'Tạm ẩn'};
const sane=(v,n)=>typeof v==='string'&&v.length<=n;
function check(g){
 if(!g||!idTest.test(g.id)||typeof g.id!=='string'||!sane(g.name,100)||!g.name.trim()||!sane(g.description,350)||!sane(g.goal,400)||!sane(g.topic,150)||!Object.hasOwn(statuses,g.status)||!Number.isInteger(g.order)||g.order<1||g.order>99999||![1,2,3].includes(g.maxStars))throw Error('Kiểm tra mã, tên, số sao, thứ tự và nội dung.');
 if(!sane(g.url,1500)||(!g.url&&g.status==='active'))throw Error('Hãy thêm đường dẫn trước khi mở trò chơi.');
 if(g.url&&!/^games\/[A-Za-z0-9_-]+\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.html$/.test(g.url)){
 if(!/^https:\/\/[^\\\s]+$/.test(g.url)||new URL(g.url).username||new URL(g.url).password)throw Error('Dùng địa chỉ HTTPS hoặc games/MA/index.html.');
 }
 if(!sane(g.cover,750000)||(g.cover&&!/^(?:games|assets)\/(?:[\w-]+\/)*[\w-]+\.(?:webp|png|jpe?g)$/i.test(g.cover)&&!/^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/]+=*$/i.test(g.cover)))throw Error('Ảnh bìa phải là PNG, JPEG hoặc WebP cục bộ.');
 const original=MimiCatalog.find(a=>a.id===g.id);
 if(original&&original.name!==g.name)throw Error('Giữ nguyên tên của trò chơi trong danh mục gốc.');
 if(g.id==='G1-01'&&(g.url!=='games/G1-01/index.html'||g.maxStars!==3))throw Error('G1-01 dùng mô-đun gốc và 3 sao.');
 if(g.id!=='G1-01'&&g.url==='games/G1-01/index.html')throw Error('Đường dẫn này dành riêng cho G1-01.');
 if(g.id==='G2-01'&&(g.url!=='games/G2-01/index.html'||g.maxStars!==3))throw Error('G2-01 dùng mô-đun gốc và 3 sao.');
 if(g.id!=='G2-01'&&g.url==='games/G2-01/index.html')throw Error('Đường dẫn này dành riêng cho G2-01.');
 if(g.id==='G3-02'&&(g.url!=='games/G3-02/index.html'||g.maxStars!==3))throw Error('G3-02 dùng mô-đun gốc và 3 sao.');
 if(g.id!=='G3-02'&&g.url==='games/G3-02/index.html')throw Error('Đường dẫn này dành riêng cho G3-02.');
 return g
}
function download(all=false){
 const obj={version:1,games:games(),...(all?{settings:settings(),records:state.records}:{})};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));a.download=all?'mimi-sao-luu.json':'mimi-danh-muc.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function restore(input,all=false){
 try{
 const f=input.files[0];if(!f)return;input.value='';if(f.size>15000000)throw Error('Tệp vượt quá 15 MB.');
 const o=JSON.parse(await f.text());if(Array.isArray(o.games))o.games=o.games.map(upgradeBee);if(o.version!==1||!Array.isArray(o.games)||new Set(o.games.map(g=>check(g).id)).size!==o.games.length)throw Error('Tệp không đúng phiên bản hoặc trùng mã.');
 const next={...state,games:o.games.map(g=>Object.fromEntries(Object.entries(g).filter(([k])=>k!=='before'||['active','soon'].includes(g.before))))};
 if(all){
 const s=o.settings;
 if(!s||Object.keys(defaults).some(k=>typeof s[k]!==typeof defaults[k])||!['auto','full','reduce'].includes(s.motion)||s.volume<0||s.volume>100||!o.records||typeof o.records!=='object'||Array.isArray(o.records))throw Error('Thiếu cài đặt hoặc thành tích.');
 next.settings=s;next.records={...state.records};
 for(const [id,r] of Object.entries(o.records)){
 if(!idTest.test(id)||!r||r.id!==id||r.completed!==true||![r.stars,id==='G3-02'&&typeof r.score==='number'?r.score*2:r.score,r.maxScore].every(Number.isSafeInteger)||r.score>r.maxScore||r.score<0||r.maxScore<1||r.stars<1||r.stars>3||!sane(r.badge,90)||!sane(r.at,64)||!Number.isFinite(Date.parse(r.at)))throw Error('Thành tích không hợp lệ.');
 const old=next.records[id];next.records[id]=old?{...(r.score>old.score?r:old),stars:Math.max(old.stars,r.stars),badge:old.badge||r.badge}:r
 }
 }
 if(next.games.some(g=>next.records[g.id]?.stars>g.maxStars))throw Error('Số sao tối đa thấp hơn thành tích đã lưu.');
 confirmBox('Nhập '+o.games.length+' trò chơi?',(all?'Thay cài đặt và danh mục trên máy, giữ thành tích tốt hơn.':'Thay danh mục trên máy và giữ nguyên thành tích.')+' Chỉ nhập tệp từ nguồn tin cậy.','Nhập dữ liệu',()=>{state=next;save();render()})
 }catch(e){toast('Không thể nhập. '+e.message)}
}
function show(){
 app.innerHTML=header('QUẢN LÍ TRÒ CHƠI')+`<section class="panel">
 <div class="intro">${ui('mascot/wise')}<div><h2>Dành cho giáo viên</h2><p>Thay đổi chỉ lưu trong trình duyệt này. Hãy xuất danh mục để chuyển sang máy khác. Trang tĩnh không ghi tệp lên máy chủ hoặc chạy gói ZIP.</p>
 <div class="actions"><button class="btn" id="addGame">${ui('buttons/add','tiny')} Thêm trò chơi</button><button class="btn alt" id="exportGames">Xuất danh mục</button><label class="btn">Nhập danh mục<input class="sr" id="importGames" type="file" accept=".json"></label></div></div></div>
 <div id="editor"></div><h2>Danh mục (${games().length})</h2>${games().map(g=>`<div class="record manage"><b>${g.order}. ${g.id} · ${esc(g.name)}</b><span>${statuses[g.status]}</span><button data-edit="${g.id}">Sửa</button><button data-hide="${g.id}">${g.status==='hidden'?'Hiện':'Ẩn'}</button><button data-delete="${g.id}">Xóa</button></div>`).join('')}
 <button class="btn alt" id="original">Khôi phục danh mục gốc</button></section>`;
 $('#addGame').onclick=()=>edit();$('#exportGames').onclick=()=>download();$('#importGames').onchange=e=>restore(e.target);
 $('#original').onclick=()=>confirmBox('Khôi phục 12 trò gốc?','Các tùy chỉnh danh mục sẽ mất. Thành tích được giữ lại.','Khôi phục',()=>update(null));
 $$('[data-edit]').forEach(b=>b.onclick=()=>edit(games().find(g=>g.id===b.dataset.edit)));
 $$('[data-hide]').forEach(b=>b.onclick=()=>update(games().map(g=>g.id!==b.dataset.hide?g:{...g,status:g.status==='hidden'?(g.url&&g.before==='active'?'active':'soon'):'hidden',before:g.status})));
 $$('[data-delete]').forEach(b=>b.onclick=()=>confirmBox('Xóa '+b.dataset.delete+' khỏi danh mục?','Tệp trò chơi và thành tích trên máy vẫn được giữ lại.','Xóa khỏi danh mục',()=>update(games().filter(g=>g.id!==b.dataset.delete))))
}
function update(list){state.games=list;save();show();syncTools()}
function edit(old){
 const g=old||{order:games().length+1,maxStars:3,status:'soon',cover:''};
 const initial=!!MimiCatalog.find(x=>x.id===g.id);
 const field=(k,n,len,extra='')=>`<label>${n}<input name="${k}" maxlength="${len}" value="${esc(g[k])}" ${extra}></label>`;
 $('#editor').innerHTML=`<h2>${old?'Chỉnh sửa':'Thêm trò chơi'}</h2><form class="fields">
 ${field('id','Mã trò chơi',30,old?'readonly':'required placeholder="G4-01"')}
 ${field('name','Tên trò chơi',100,initial?'readonly':'required')}
 ${field('description','Mô tả',350,'required')}${field('goal','Mục tiêu học tập',400)}
 ${field('topic','Chủ đề kiến thức',150)}<label>Ảnh bìa (tối đa 500 KB)<input type="file" name="image" accept="image/png,image/webp,image/jpeg"></label>
 <label class="wide">Đường dẫn HTML trong games hoặc địa chỉ HTTPS<input name="url" maxlength="1500" placeholder="games/G4-01/index.html" value="${esc(g.url)}" ${['G1-01','G2-01','G3-02'].includes(g.id)?'readonly':''}></label>
 ${field('maxStars','Số sao tối đa',1,'type="number" min="1" max="3" required '+(['G1-01','G2-01','G3-02'].includes(g.id)?'readonly':''))}
 ${field('order','Thứ tự hiển thị',5,'type="number" min="1" max="99999" required')}
 <label>Trạng thái<select name="status">${Object.entries(statuses).map(([k,n])=>`<option value="${k}" ${g.status===k?'selected':''}>${n}</option>`).join('')}</select></label>
 <div class="actions wide"><button class="btn">Lưu trò chơi</button><button type="button" class="btn alt" id="cancelEdit">Hủy</button></div></form>`;
 $('#editor').scrollIntoView({block:'start'});$('#cancelEdit').onclick=()=>$('#editor').replaceChildren();
 $('form').onsubmit=async e=>{
 e.preventDefault();
 try{
 const obj=Object.fromEntries(new FormData(e.target)),f=obj.image;delete obj.image;obj.id=obj.id.trim().toUpperCase();obj.name=obj.name.trim();obj.url=obj.url.trim();obj.order=+obj.order;obj.maxStars=+obj.maxStars;obj.cover=g.cover;
 if(!old&&games().some(a=>a.id===obj.id))throw Error('Mã trò chơi đã tồn tại.');
 if((best(obj).stars||0)>obj.maxStars)throw Error('Số sao tối đa thấp hơn thành tích đã lưu.');
 if(f.size){
 if(f.size>500000||!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error('Chọn PNG, JPEG hoặc WebP tối đa 500 KB.');
 const bitmap=await createImageBitmap(f);bitmap.close();
 obj.cover=await new Promise((res,rej)=>{const reader=new FileReader();reader.onload=()=>res(reader.result);reader.onerror=rej;reader.readAsDataURL(f)})
 }
 check(obj);
 const list=games().filter(a=>a.id!==obj.id);list.splice(Math.min(obj.order-1,list.length),0,obj);update(list.map((a,i)=>({...a,order:i+1})));if(permanent)toast('Đã lưu '+obj.id+'.')
 }catch(err){toast(err.message)}
 }
}
return {show,restore,download,check}
})();
