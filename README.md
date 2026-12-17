# Chặn Quảng Cáo YouTube trên iPhone (Miễn phí 100%, Vĩnh viễn)

Giải pháp này **hoàn toàn miễn phí**, **không hết hạn sau 7 ngày** như cài IPA, và **không cần mua Shadowrocket**.

> **Lưu ý quan trọng trước khi cài:**
> - **KHÔNG mở app YouTube gốc** để xem video (vì DNS không thể chặn quảng cáo video trong app YouTube gốc).
> - Sau khi cài xong, bạn sẽ xem YouTube qua **Safari** (hoặc ghim ra màn hình chính dùng giống hệt app, không quảng cáo, tắt màn hình vẫn nghe được nhạc).

---

## Phần 1: Cài DNS chặn quảng cáo toàn máy iPhone (Tùy chọn nhưng nên cài)
Giúp chặn quảng cáo banner, tracker trong Safari, game và các app khác.

1. Tải file [`ytb_adblock_dns.mobileconfig`](ytb_adblock_dns.mobileconfig) về iPhone (gửi qua AirDrop, Telegram, Zalo hoặc tải trực tiếp bằng **Safari**).
2. Mở ứng dụng **Cài đặt (Settings)** trên iPhone → chọn mục **Đã tải về hồ sơ (Profile Downloaded)** ở ngay phía trên → bấm **Cài đặt (Install)** → nhập mật khẩu máy → bấm **Cài đặt** lần nữa để xác nhận.
3. Kiểm tra lại: vào **Cài đặt → Cài đặt chung → Quản lý VPN & Thiết bị → DNS** → đảm bảo đang chọn **AdBlock DNS (DoH)**.

*(Nếu muốn tự dựng server DNS riêng miễn phí trên Cloudflare Workers: deploy file `cloudflare_doh/worker.js`, rồi chạy `python make_mobileconfig.py https://<ten-worker>.workers.dev/dns-query` để tạo file `.mobileconfig` riêng.)*

---

## Phần 2: Chặn 100% quảng cáo Video YouTube + Nghe nhạc tắt màn hình (Bắt buộc)

### Bước 1: Tải app Userscripts
- Vào **App Store** trên iPhone, tìm và tải ứng dụng **Userscripts** (miễn phí, icon hình tờ giấy có chữ `</>`).

### Bước 2: Chép file script vào iPhone
1. Tải file [`yt_adblock_ios.user.js`](yt_adblock_ios.user.js) về iPhone (lưu vào app **Tệp / Files**).
2. Mở ứng dụng **Userscripts** trên iPhone → bấm **Set Userscripts Directory** → chọn thư mục chứa file `yt_adblock_ios.user.js` bạn vừa lưu (hoặc chép file `yt_adblock_ios.user.js` vào thư mục **Userscripts** trong app **Tệp**).

### Bước 3: Bật Extension trong Safari
1. Mở **Cài đặt (Settings)** trên iPhone → kéo xuống chọn **Safari** → **Phần mở rộng (Extensions)**.
2. Chọn **Userscripts** → bật công tắc **Cho phép phần mở rộng (Allow Extension)**.
3. Ở mục quyền trang web bên dưới, chọn **youtube.com** → đặt thành **Cho phép (Allow)** (hoặc **Tất cả trang web → Cho phép**).

### Bước 4: Xem YouTube không quảng cáo như app thật
1. Mở **Safari**, truy cập **`m.youtube.com`**.
2. Bấm nút **Chia sẻ (Share)** (biểu tượng ô vuông có mũi tên hướng lên ở thanh dưới) → chọn **Thêm vào MH chính (Add to Home Screen)** → bấm **Thêm (Add)**.
3. Từ giờ, bấm vào icon **YouTube** vừa tạo trên màn hình chính để xem — **chặn sạch quảng cáo video, không banner, tắt màn hình vẫn phát nhạc**.
