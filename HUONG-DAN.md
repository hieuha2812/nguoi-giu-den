# Người giữ đèn: tự mở máy chủ

Game chạy theo ba cách từ cùng một file `index.html`:

- **Ngoại tuyến:** mở thẳng `index.html` bằng trình duyệt.
- **Bản web trên Claude:** chỉ gặp nhau khi được mời đích danh bằng email và đã đăng nhập Claude. Người mở bằng link công khai chơi một mình.
- **Bản chơi chung:** https://nguoi-giu-den.onrender.com, ai có đường dẫn cũng chơi được, không cần tài khoản.

## Chạy máy chủ

1. Cài Node.js bản LTS (18 trở lên) từ https://nodejs.org.
2. Giải nén cả thư mục.
3. Windows: bấm đúp `CHAY-MAY-CHU.bat`. Mac và Linux: mở cửa sổ lệnh trong thư mục, chạy `sh chay-may-chu.sh`.

Thư viện cần thiết đã có sẵn trong thư mục, không phải cài thêm. Giữ cửa sổ lệnh mở trong lúc chơi.

Mở http://localhost:3000. Cửa sổ lệnh cũng in ra địa chỉ dạng `http://192.168.x.x:3000`: gửi địa chỉ đó cho bạn bè đang dùng chung Wi-Fi. Nếu họ không mở được, cho phép Node.js đi qua tường lửa của máy bạn.

## Đưa lên internet

Dùng nơi chạy được tiến trình Node lâu dài và hỗ trợ WebSocket. Nơi chỉ chứa trang tĩnh sẽ không chạy được phần online.
Lệnh cài là `npm install`, lệnh chạy là `npm start`. Bật HTTPS.

### Bản đang chạy trên Render

Dịch vụ `nguoi-giu-den`, gói miễn phí, vùng Singapore, lấy mã từ nhánh `main` của kho GitHub `nguoi-giu-den`.

Gói miễn phí ngủ sau 15 phút không ai chơi, người mở đầu tiên chờ khoảng một phút. Mỗi tháng có 750 giờ chạy. Khi máy chủ khởi động lại, bảng xếp hạng bị xóa; nhân vật vẫn còn vì lưu trong trình duyệt từng người.
Mang nhân vật từ bản khác sang: Cài đặt → Mã bản lưu, chép ở bản cũ rồi dán vào bản mới.

| Biến | Ý nghĩa | Mặc định |
|---|---|---|
| `PORT` | Cổng | 3000 |
| `DATA_DIR` | Thư mục giữ `rank.json`, cần là ổ đĩa không bị xóa khi khởi động lại | thư mục game |
| `MAX_PLAYERS` | Số người tối đa cùng lúc | 200 |
| `NAP_KEY` | Khóa bí mật để mở quầy Kim Đăng, ít nhất 16 ký tự | không đặt thì quầy đóng |

## Nhịp cày theo cấp

Game chỉ còn một mức chơi chung cho mọi người. Quái ở vùng đúng cấp gục nhanh và hồi lại sau khoảng 4–5 giây; càng lên cao càng cần nhiều con để lên cấp.

| Cấp | Vùng | Số quái cần để lên một cấp (ước lượng) |
|---|---|---|
| 1–10 | Tân thủ | dưới 15 |
| 10–50 | Luyện công | 10–45 |
| 50–100 | Cao thủ | 45–85 |
| 100–150 | Tông sư | 85–170 |
| 150–200 | Truyền thuyết | 170–260 |

**Sau cấp 200:** ba vùng cuối (Bãi Đất Sét, Xóm Lò Gốm, Lò Bầu) lớn theo bạn, không có trần, đồ rơi ở đó cũng lên theo. Mỗi cấp trên 200 cho một ngọn đèn để thắp lên Cây Đèn (Menu → Cảnh giới → Cây Đèn); thu lại miễn phí lúc nào cũng được.

**Bãi quái:** mỗi vùng hoang rộng 7.420 bước vẽ, chia năm bãi: Bãi Ngoài, Bãi Giữa, Bãi Chung, Bãi Sâu, Bãi Tinh Anh. Mỗi bãi 8 con. Càng vào sâu quái càng cao cấp (thêm 0 đến 3 cấp) và càng nhiều kinh nghiệm; Bãi Tinh Anh hay có con phát sáng. Mỗi con có chỗ đứng riêng, đuổi hụt thì tự về, hạ xong khoảng 4–5 giây thì hồi lại đúng chỗ. Đầu bãi có biển gỗ ghi tên quái và cấp.

**Trạm nghỉ:** nằm giữa Bãi Chung và Bãi Sâu. Quái không tự tấn công người đứng ở đây. Đứng đó thì hồi máu và dầu. Đã thắp đèn của vùng thì đi nhanh tới trạm được từ Bản đồ → Bãi quái.

**Thủ lĩnh:** hạ đủ 40 quái ở một vùng hoang thì con đầu đàn ra mặt. Nó giậm đất thành ba vạch báo, né ra là không sao. Hạ được thì có tinh hoa, sao và ít nhất hai món đồ tốt.

**Thương nhân ẩn:** có bốn người bán đồ quý và cải trang VIP, chỉ nhận Đồng Điếu (rơi từ quái phát sáng, thủ lĩnh, trùm và rương). Bà Hàng Nước dọn quán lúc đêm xuống; Lái Buôn Ghe Ma mỗi giờ đổi một vùng, đứng trên bệ cao nhất; Ông Lão Gốc Đa hiện ra khi chuỗi hạ quái đạt 100; Cậu Ấm Rơi Đèn tới khi bạn mở hết rương trong vùng. Chỗ đứng giờ này ghi ở cuối trang Bản đồ.

**Chuỗi hạ quái:** hạ liên tục, mỗi con cách nhau không quá 10 giây, thì chuỗi dài ra. Các mốc 10, 25, 50, 100, 200, 400 con cho kinh nghiệm và xu tăng dần từ 5% lên 30%, kèm sao. Về làng thì chuỗi được giữ nguyên.

**Thẻ đồ tốt hơn:** nhặt được món mạnh hơn món đang mặc thì hiện thẻ có nút Mặc. Bật Tự đeo trong túi đồ thì không hỏi nữa.

**Chỉ số từ thẻ quái cũ:** tính năng thẻ đã bỏ, phần chỉ số bạn đã gom được vẫn cộng như trước.

Mảnh mộng rơi từ quái phát sáng và trùm sau khi bạn xong truyện chính. Rương nằm cả trên các bệ tầng cao: nhảy đôi để leo, máy quay sẽ dâng theo. Trong các trang đầy đủ: vuốt ngang hoặc bấm phím `[` `]` để đổi mục trong cùng nhóm.

**Học trò (từ cấp 50):** Menu → Học trò, hoặc phím H. Có sáu đứa để nhận, lên tới cấp 300 nhưng không vượt cấp của bạn. Trang có ba thẻ: Trò, Đồ và chiêu, Nuôi lớn.
- Bốn lệnh: Đi theo, Xông lên, Bảo vệ (đỡ giùm 20% sát thương), Ở nhà. Bấm tên trò ở góc trái để đổi nhanh.
- Trò có máu và thể lực riêng. Hết máu thì ngất 25 giây; bạn ăn bánh nếp là nó khỏe lại theo.
- Tiềm năng: mỗi cấp 3 điểm vào Sức đánh, Máu, Giáp, Chí mạng. Bật Tự cộng nếu không muốn bấm tay.
- Đồ: trò mặc đủ 8 món. Trong Hành trang, chọn một món rồi bấm Cho trò.
- Bốn chiêu mở khi **sức mạnh** của trò đạt 150 nghìn, 2 triệu, 10 triệu và 80 triệu. Mỗi chiêu có 7 cấp, nâng bằng tinh hoa; thẻ chiêu ghi rõ cấp sau được thêm gì. Ba chiêu sau đổi kiểu được bằng 20 tinh hoa, cấp chiêu giữ nguyên.
- **Cải trang của trò có chỉ số**: sáu bộ ở Cậu Thợ May cho thêm sức đánh, máu, giảm sát thương hoặc chí mạng, bộ đắt hơn thì mạnh hơn. Chỉ tính bộ đang mặc. Mượn bộ của bạn thì được 3% sức đánh và máu, riêng bộ mua bằng Kim Đăng chỉ để đẹp.
- Trò tự tìm quái, nhảy lên bệ, ưu tiên con bạn đang khóa và trùm. Bị kẹt thì vọt tới chỗ quái, gần ngất thì lùi về sau lưng bạn cho khỏe lại.
- **Hợp Đèn** (trò cấp 30, phím O hoặc nút Hợp): trò nhập vào bạn, tăng sức đánh và máu trong 60 giây. Gom 20 mảnh Khuyên Đèn từ trùm thì không giới hạn thời gian.
- **Kén Đèn** rơi từ trùm, ấp 3 giờ thì trò lên bậc Sáng Dạ rồi Đèn Trời.
- **Thân thiết:** mười bậc, mỗi bậc trò mạnh thêm 1%. Tăng khi cho ăn, cùng hạ trùm và xoa đầu mỗi ngày.
- Trò ở nhà thì học nhanh gấp 1,6 lần.

**Sức mạnh, đổi khu, trùm lang thang, điều ước:**
- **Sức mạnh** ở góc trái là tổng kinh nghiệm cả đời.
- **Đổi khu:** mỗi vùng có 5 khu, đổi ở đầu trang Bản đồ. Chỉ thấy người chơi cùng khu.
- **Trùm lang thang** (từ cấp 10): mười phút một con, ở lại tám phút. Có dải chữ chạy ngang dưới đáy màn báo tên và chỗ đứng, chạm vào để bay tới; trang Bản đồ cũng có nút Bay tới. Người có cùng các vùng đã mở và gần cấp nhau sẽ được báo cùng một chỗ. Ai đứng cùng khu thì đánh chung một con, góp từ 2% máu trở lên là có thưởng.
- **Đài Cao** (từ cấp 20): đấu xếp hạng từ 1000 lên 1, mỗi ngày 10 trận, thưởng theo hạng mỗi ngày. Đối thủ do máy dựng.
- **Bừng Đèn** (từ cấp 40, phím B): biến hình 40 giây, tăng 15%, 22% hoặc 30% sức đánh và máu theo bậc cấp 40, 100, 180.
- **Nét vẽ tay, chibi tách bộ phận**: đầu, thân, lưng, tay, chân, vũ khí là các tờ hình rời ghép quanh khớp, nên chạy nhảy mượt hơn.
- **Menu một chạm**: nút Menu (hoặc phím Esc) mở lưới 16 ô lớn, chạm một ô là vào thẳng trang. Trong mọi trang, nút **‹ Menu** ở góc trái đưa về lưới, nút X về trận.
- **Mục tiêu**: vòng vàng dưới chân quái là con đang nhắm. Chạm hoặc bấm chuột vào quái để khóa (vòng đỏ) và tự chạy tới đánh. Phím `Z` đổi mục tiêu.
- **Thẻ con ở đầu trang**: Hành trang có Túi đồ, Bộ đồ, Khảm ngọc; Cải trang có Trang phục; Cánh và thú có Cánh, Thú cưỡi, Linh thú; Sự kiện có Lễ hội; Thành tựu có Phần thưởng, Danh hiệu; Phường có Chợ ký gửi.
- **Cụm nút**: nút Đánh ở góc, bốn chiêu xếp vòng cung quanh nó, nhảy và lăn nằm sát nút Đánh, hàng nhỏ phía trên là bánh, dầu và thú cưỡi.
- **Chọn cảnh giới để đeo** (Menu → Cảnh giới): đeo vòng sáng của bất kỳ bậc nào đã đạt, ẩn hẳn, hoặc để theo bậc cao nhất. Chỉ số luôn tính theo bậc cao nhất.
- **Qua vùng không cần bấm nút**: giữ cần chạy (hoặc phím A D) tới mép là sang vùng kế. Đứng yên gần mép hay đang bật Tự đánh thì không bị qua nhầm. Đang đánh dở trùm thì giữ thêm khoảng một giây rưỡi.
- **Phím tắt** ghi ngay trên nút: I Túi đồ, C Nhân vật, M Bản đồ, N Nhiệm vụ, H Học trò, V Kỹ năng, X Cải trang, U Cánh và thú, B Bừng Đèn, Esc Menu.
- **Nút "Tới <vùng>"**: từ việc thứ hai, nhận việc xong là đi thẳng tới vùng cần đến được.
- **Mũi tên trong trận trùm**: khi trùm được che kín, mũi tên chỉ chỗ phải tới (chuông, đĩa nhẹ, bọt khí, ô giấy trắng...).
- **Món đã khóa không bao giờ bị tự bán**, kể cả lúc túi đầy.
- **Trang Truyện** chỉ hiện câu hỏi của hồi đang đi; đi hết hồi mới hiện lời kể.
- **Phong cách tranh Đông Hồ**: nền giấy điệp có vệt chổi, màu son, vàng hòe, chàm, xanh lá, mảng phẳng và viền mực đậm. Hình phẳng nên máy cũng nhẹ hơn.
- **Truyện viết lại**: lời ngắn hơn, mười bốn hồi nối nhau bằng một câu hỏi: ai in những mảnh tranh có dòng "Giữ nguyên thì không mất". Xem lại ở Nhiệm vụ → Truyện.
- **Điều khiển**: bấm nút Đánh sớm một chút vẫn được nhớ; cần gạt nhận từ lúc nhích nhẹ, chạy và quay đầu nhanh hơn.
- **Tặng quà** người chơi khác nay dùng bánh nếp, mua ở Cô Hàng Xén.
- **Sắp mở** trong trang Nhiệm vụ cho biết cấp tới sẽ mở thứ gì.

**Phường, chợ ký gửi** (Menu → Phường, cần máy chủ chơi chung):
- **Phường:** lập phường hết 20.000 xu, tối đa 30 người, người khác gửi đơn thì phường trưởng duyệt. Mỗi công góp giá 1.000 xu, mỗi ngày 50 công. Có mười bậc, mỗi bậc thêm 1% kinh nghiệm và xu từ quái. Hạ quái chung theo tuần thì có thưởng.
- **Trùm phường:** mỗi ngày một con, mỗi người đánh ba lượt, máu trùm trừ chung cho cả phường. Góp từ 20 điểm thì được thưởng khi trùm gục.
- **Kênh nhắn:** nút Chung / Phường cạnh ô chat để đổi kênh.
- **Chợ ký gửi:** gửi tối đa 6 món, tự đặt giá bằng xu, chợ giữ 5%. Ba ngày không ai mua thì món về lại túi. Bán được lúc bạn vắng mặt thì lần vào sau nhận xu.

**Đã bỏ ở đợt 83**: Tháp Học Trò và Đấu trò. Mỗi tầng đã qua đổi thành 6 tinh hoa, nhận một lần ở thẻ hiện ra khi vào game.

**Đã bỏ ở đợt 82** để game gọn và nhẹ: Cây Quả Đèn, Cổ vật, Thẻ quái, Ải Đỏ, Đại Hội Đèn, Cờ chiến, hội đèn, lửa trại, nhảy sạp, kéo búa bao, kéo co, thi chạy, cưỡi chung. Công sức cũ được đổi thành xu, sao đèn và tinh hoa: lần vào đầu tiên có thẻ **Đổi lại công sức cũ** để nhận. Phần sức mạnh trước nằm ở Ải Đỏ nay tự có theo cấp.

## Kim Đăng: tiền phải nạp mới có

Quầy của Cô Út Kim Hoàn ở cuối Làng Bến Đèn chỉ nhận Kim Đăng. Đánh quái không rơi loại tiền này. Hàng gồm hai cải trang, một đôi cánh và túi bùa.

1. Đặt biến môi trường `NAP_KEY` trên máy chủ, ít nhất 16 ký tự, ví dụ lấy từ lệnh `openssl rand -hex 24`. Trên Render: mở dịch vụ, mục Environment, thêm biến rồi lưu. Không gửi khóa cho ai, không ghi vào mã nguồn.
2. Người chơi đọc mã người chơi ở quầy, dạng `AB12-CD34`, gửi cho bạn.
3. Bạn mở `/nap` trên địa chỉ game, nhập khóa, mã người chơi và số Kim Đăng, rồi gửi mã nạp nhận được cho họ. Mã chỉ dùng cho đúng người đó, một lần, trong 3 ngày.

Game không nối cổng thanh toán nào. Việc thu tiền nằm ngoài game và do bạn tự lo, kể cả giấy phép phát hành nếu thu tiền thật.
Máy chủ giữ số dư trong `online.json`. Khi đĩa bị xóa, số dư được phục hồi từ biên nhận có chữ ký ở máy người chơi. Ai xóa dữ liệu trình duyệt, hoặc khôi phục lại biên nhận cũ, có thể làm số dư sai lệch sau khi máy chủ mất đĩa. Muốn thu tiền thật thì cần ổ đĩa bền hoặc cơ sở dữ liệu. Đổi `NAP_KEY` làm mọi mã và biên nhận cũ mất hiệu lực.

## Giới hạn cần biết

- Sát thương và cấp do máy người chơi tự báo, máy chủ chỉ chặn giá trị vô lý. Hợp để chơi với bạn bè, chưa chống được gian lận.
- Trên máy chủ riêng, tiến trình lưu trong trình duyệt của từng người. Muốn đổi máy thì dùng Mã bản lưu trong Cài đặt.
- Phường và chợ lưu ở `online.json` trong `DATA_DIR`. Trên gói Render miễn phí, tệp này mất khi máy chủ khởi động lại: phường tự dựng lại khi có thành viên cũ vào, món đang gửi tự rao lại khi người bán vào. Nếu món bán xong mà người bán chưa kịp vào nhận xu thì người bán được trả lại món thay vì xu.
- Người chơi thấy tên và lời nhắn của nhau. Chưa có bộ lọc từ ngữ, chỉ có nút Ẩn lời.

## Có gì trong game

- Sáu phái: Gió, Đá, Lửa, Nước, Tre, Sấm. Mỗi phái có làng, vũ khí, bộ chiêu và tuyến truyện riêng.
- Nút **Chỉ đường**: mũi tên chỉ tới chỗ cần tới. Trong trang Nhiệm vụ có thể đổi sang theo tuyến phái.
- Bốn quầy mới ở Làng Bến Đèn: Cô Hàng Xén bán bánh, dầu và bùa; Cậu Thợ May bán trang phục học trò; Bác Lò Rèn Dạo bán đồ đúng cấp; Cô Út Kim Hoàn nhận Kim Đăng.
- Mỗi phái có thêm hai chiêu ở cấp 60 và 160.
- Hợp Đèn đổi hẳn dáng nhân vật, màu theo phái của học trò. Người chơi khác cũng thấy.
- Cài đặt có mục Giữ nhịp 30 hình mỗi giây cho máy yếu.
