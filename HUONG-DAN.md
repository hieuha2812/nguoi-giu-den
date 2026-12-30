# Người giữ đèn: tự mở máy chủ

Game chạy theo ba cách từ cùng một file `index.html`:

- **Ngoại tuyến:** mở thẳng `index.html` bằng trình duyệt.
- **Bản web trên Claude:** chỉ gặp nhau khi được mời đích danh bằng email và đã đăng nhập Claude. Người mở bằng link công khai chơi một mình.
- **Máy chủ riêng:** ai có đường dẫn cũng chơi được, không cần tài khoản.

## Chạy máy chủ

1. Cài Node.js bản LTS (18 trở lên) từ https://nodejs.org.
2. Giải nén cả thư mục.
3. Windows: bấm đúp `CHAY-MAY-CHU.bat`. Mac và Linux: mở cửa sổ lệnh trong thư mục, chạy `sh chay-may-chu.sh`.

Thư viện cần thiết đã có sẵn trong thư mục, không phải cài thêm. Giữ cửa sổ lệnh mở trong lúc chơi.

Mở http://localhost:3000. Cửa sổ lệnh cũng in ra địa chỉ dạng `http://192.168.x.x:3000`: gửi địa chỉ đó cho bạn bè đang dùng chung Wi-Fi. Nếu họ không mở được, cho phép Node.js đi qua tường lửa của máy bạn.

## Đưa lên internet

Dùng nơi chạy được tiến trình Node lâu dài và hỗ trợ WebSocket. Nơi chỉ chứa trang tĩnh sẽ không chạy được phần online.
Lệnh cài là `npm install`, lệnh chạy là `npm start`. Bật HTTPS.

### Miễn phí với Render

Render lấy mã từ GitHub, không nhận thẳng tệp zip.

1. Tạo tài khoản ở https://github.com, bấm **New repository**, đặt tên `nguoi-giu-den`, tích **Add a README file**, bấm **Create repository**.
2. Trong kho vừa tạo, bấm **Add file → Upload files**, kéo vào bốn tệp: `index.html`, `server.js`, `package.json`, `package-lock.json`. Bấm **Commit changes**.
3. Vào https://render.com, đăng ký bằng tài khoản GitHub, chọn **New → Web Service**, chọn kho `nguoi-giu-den`.
4. Điền Language `Node`, Build Command `npm install`, Start Command `npm start`, Instance Type **Free**. Bấm nút tạo dịch vụ.
5. Chờ báo Live. Đường dẫn dạng `https://ten-cua-ban.onrender.com` là link gửi cho mọi người.

Gói miễn phí ngủ sau 15 phút không ai chơi, người mở đầu tiên chờ khoảng một phút. Mỗi tháng có 750 giờ chạy. Khi máy chủ khởi động lại, bảng xếp hạng bị xóa; nhân vật vẫn còn vì lưu trong trình duyệt từng người.
Muốn cập nhật game: tải `index.html` mới lên đè trong GitHub, Render tự chạy bản mới.
Mang nhân vật cũ sang link mới: Cài đặt → Mã bản lưu, chép ở bản cũ rồi dán vào bản mới.

| Biến | Ý nghĩa | Mặc định |
|---|---|---|
| `PORT` | Cổng | 3000 |
| `DATA_DIR` | Thư mục giữ `rank.json`, cần là ổ đĩa không bị xóa khi khởi động lại | thư mục game |
| `MAX_PLAYERS` | Số người tối đa cùng lúc | 200 |

## Giới hạn cần biết

- Sát thương và cấp do máy người chơi tự báo, máy chủ chỉ chặn giá trị vô lý. Hợp để chơi với bạn bè, chưa chống được gian lận.
- Trên máy chủ riêng, tiến trình lưu trong trình duyệt của từng người. Muốn đổi máy thì dùng Mã bản lưu trong Cài đặt.
- Người chơi thấy tên và lời nhắn của nhau. Chưa có bộ lọc từ ngữ, chỉ có nút Ẩn lời.
