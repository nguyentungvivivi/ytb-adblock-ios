# iOS YouTube AdBlock (100% Free, No Expiry)

Giải pháp chặn quảng cáo YouTube trên iPhone miễn phí hoàn toàn, không hết hạn 7 ngày:

1. **Tầng DNS toàn máy (`.mobileconfig`)**:
   - `ytb_adblock_dns.mobileconfig` — Profile DoH dùng AdGuard DNS cài trực tiếp vào iPhone.
   - `cloudflare_doh/worker.js` + `make_mobileconfig.py` — Tự host DoH server riêng miễn phí trên Cloudflare Workers và sinh `.mobileconfig` riêng.
2. **Tầng Video Ads + Phát nền (`Safari + Userscripts`)**:
   - `yt_adblock_ios.user.js` — Chặn `adPlacements` / `playerAds` / `adSlots` trong JSON player, tự tua qua quảng cáo fallback, ẩn banner/Shorts ads và giữ âm thanh phát nền khi tắt màn hình.
