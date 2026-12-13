// Danh mục gốc. Có thể thay mảng này bằng thuộc tính games trong JSON đã xuất.
window.MimiCatalog = [
["Chuyến tàu từ vựng","Xếp từ ngữ về nhà trường và thư viện vào đúng toa tàu."],
["Bảng ô chữ kì diệu","Tìm từ ngữ qua các ô chữ."],
["Vườn hoa thời tiết","Khám phá những từ ngữ chỉ thời tiết."],
["Bản đồ đất nước mến yêu","Mở rộng vốn từ về đất nước."],
["Ong non tìm mật","Cùng ong non khám phá từ ngữ."],
["Mảnh ghép tương đồng","Tìm các từ có nghĩa giống nhau."],
["Khám phá danh lam","Làm quen với từ ngữ về danh lam thắng cảnh."],
["Đôi bạn từ trái nghĩa","Ghép các từ có nghĩa trái ngược nhau."],
["Ếch con sang sông","Cùng ếch con vượt qua thử thách từ ngữ."],
["Vượt cầu đến trường","Ôn luyện từ và câu trên đường đến trường."],
["Bức tranh núi rừng xanh tươi","Tìm từ ngữ miêu tả cảnh núi rừng."],
["Ghép thẻ gọi tên mưa và gió","Nhận biết từ ngữ về mưa và gió."]
].map(([name,description],i)=>({
 id:'G'+(1+Math.floor(i/4))+'-0'+(1+i%4), name,description,
 goal:i?'':'Mở rộng và phân loại vốn từ về nhà trường, thư viện.',
 topic:i?'':'Nhà trường và thư viện', cover:i?'':'games/G1-01/assets/covers/game_cover.webp',
 url:i?'':'games/G1-01/index.html',maxStars:3,order:i+1,status:i?'soon':'active'
}));
Object.assign(window.MimiCatalog.find(g=>g.id==='G2-01'),{
 goal:'Giải câu đố, giải nghĩa từ và hiểu nghĩa của từ trong câu.',topic:'Nghĩa của từ',
 cover:'games/G2-01/assets/cover_G2-01.webp',url:'games/G2-01/index.html',status:'active'
});
window.MimiTrusted = {}; // Mã trò chơi → đường dẫn cục bộ hoặc URL HTTPS đã kiểm định cho phép báo điểm.

Object.assign(MimiCatalog.find(g=>g.id==='G3-02'),{topic:'Từ ngữ về trường học',goal:'Phân loại từ ngữ chỉ sự vật, hoạt động, đặc điểm và ghép câu.',cover:'games/G3-02/assets/cover_G3-02.webp',url:'games/G3-02/index.html',status:'active'});
