# Trang xếp team bang hội: bản chạy riêng trên Cloudflare Pages (miễn phí)

Cấu trúc:
- `public/index.html`: toàn bộ trang (2 tab Scrim / Bang chiến).
- `functions/api/*.js`: phần máy chủ nhỏ: lưu dữ liệu chung vào cơ sở dữ liệu D1 và kiểm tra mật khẩu quản trị.

Ai mở link cũng xem được, dữ liệu tự cập nhật mỗi 10 giây. Muốn sửa thì bấm **Đăng nhập quản trị** ở góc trên và nhập mật khẩu.

## Cách 1: đăng qua GitHub (dễ nhất, không cần cài gì)
1. Tạo tài khoản GitHub (nếu chưa có), tạo repository mới, tải cả thư mục này lên (giữ nguyên `public` và `functions`).
2. Tạo tài khoản Cloudflare (miễn phí) tại dash.cloudflare.com.
3. Tạo cơ sở dữ liệu: **Storage & databases → D1 SQL database → Create**, đặt tên `tvngoc`. Không cần tạo bảng, trang tự tạo.
4. Tạo trang: **Workers & Pages → Create → Pages → Connect to Git**, chọn repository vừa tạo.
   - Build command: để trống.
   - Build output directory: `public`
   - Bấm Save and Deploy.
5. Vào dự án vừa tạo → **Settings → Bindings → Add → D1 database**:
   - Variable name: `DB` (viết hoa đúng như vậy)
   - D1 database: chọn `tvngoc`.
6. **Settings → Variables and Secrets → Add**: tên `ADMIN_PASSWORD`, giá trị là mật khẩu quản trị bạn đặt (nên đặt dài, kiểu Secret).
7. **Deployments → Retry deployment** (hoặc đẩy một thay đổi lên GitHub) để binding và mật khẩu có hiệu lực.
8. Mở link dạng `https://ten-du-an.pages.dev`, bấm **Đăng nhập quản trị**, nhập mật khẩu.

## Cách 2: đăng bằng dòng lệnh (cần cài Node.js)
```
npx wrangler login
npx wrangler d1 create tvngoc
npx wrangler pages project create tvngoc --production-branch main
npx wrangler pages deploy public --project-name tvngoc
```
Sau đó làm bước 5, 6, 7 ở trên trong giao diện Cloudflare (gắn D1 tên `DB`, thêm `ADMIN_PASSWORD`, rồi deploy lại).

## Lưu ý
- Gửi mật khẩu quản trị cho người cần quyền sửa. Ai biết mật khẩu đều sửa được. Muốn đổi, sửa biến `ADMIN_PASSWORD` rồi deploy lại.
- Lần đầu quản trị đăng nhập, trang tự tạo dữ liệu mặc định (8 phái và đội hình mẫu). Tab Scrim được sao chép từ tab Bang chiến lúc đó.
- Gói miễn phí của Cloudflare thường đủ cho cả bang. Giới hạn có thể thay đổi, xem trang giá của Cloudflare.
- Muốn dùng tên miền riêng: **Custom domains** trong dự án.

## Nối với bot điểm danh Discord
- File mới `functions/api/discord.js` nhận kết quả điểm danh do bot gửi lên (lưu trong D1, bảng tự tạo).
- Thêm biến **BOT_SYNC_KEY** (Secret) trong Settings → Variables and Secrets, giá trị giống hệt `WEB_SYNC_KEY` của bot, rồi deploy lại.
- Ở mục 2 "Thành viên theo phái" có nút **Lấy điểm danh từ Discord** (chỉ hiện khi đăng nhập quản trị). Bấm ở tab Bang chiến hoặc Scrim để lấy điểm danh của tab đó.
- File `functions/api/publish.js`: hàng chờ "Gửi vào Discord". Trong **Toàn cảnh** (đăng nhập quản trị) có nút **Gửi vào Discord**: web chụp ảnh bảng, bot đăng vào kênh điểm danh và tag từng người đã xếp. Dùng chung biến `BOT_SYNC_KEY`.
