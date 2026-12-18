# Varlıklar ve lisanslar

Uygulamayla birlikte dağıtılan her görsel, ses, font ve kütüphane burada kaynağı ve lisansıyla kayıtlıdır. Yeni bir varlık eklerken buraya bir satır ekleyin.

| Varlık | Yol | Kaynak / araç | Tarih | Lisans |
|---|---|---|---|---|
| Baloo 2 fontu (latin, latin-ext, ağırlık 500–800) | `public/fonts/baloo2-*.woff2` | Google Fonts, The Baloo 2 Project Authors | 2026-12-05 | SIL Open Font License 1.1 (`public/fonts/OFL.txt`) |
| QR kod üreticisi | `public/qr.js` | Üçüncü taraf kütüphane | — | MIT (dosyanın başında) |
| Uygulama ikonları | `public/icon-192.png`, `public/icon-512.png`, `public/favicon.svg` | Proje içinde üretildi | — | Projeye ait |
| Müzik ve ses efektleri | `public/sfx.js` | Tarayıcıda kodla üretilir, dosya yok | — | Projeye ait |
| Baloo Bhaijaan 2 fontu (Arapça alt küme) | `public/fonts/baloobhaijaan2-arabic.woff2` | Google Fonts, The Baloo Project Authors | 2026-12-05 | SIL Open Font License 1.1 (`public/fonts/OFL-BalooBhaijaan2.txt`) |
| Anlatıcı seslendirmeleri (6 dil × 21 sabit cümle) | `public/voice/<dil>/*.mp3` | ElevenLabs Eleven v4, kütüphane sesleri: TR Belma, EN Milly, DE Gabi, ES Amparo, FR Elisa, AR Jumana (TR ve ES yüksek kaliteli stüdyo sesleri). Tek kayıt, duraklamalardan ffmpeg ile bölündü, mono 32 kbps | 2026-12-05 | ElevenLabs ücretli plan (Starter) ile üretildi; ticari kullanım izni plan koşullarına bağlı, plan değişince yeniden kontrol edilir |
| Kart seslendirmeleri (TR 67 kart, EN 37 kart; en sık çıkan kartlar, oyuncu adı yerine "yıldızımız / our star") | `public/voice/<dil>/c/<kart-id>.mp3` | ElevenLabs Eleven v4, TR Belma, EN Milly; aynı yöntemle bölündü. Sesi olmayan kart cihazın kendi sesiyle okunur | 2026-12-05 | Yukarıdaki satırla aynı |
| Sahne görselleri: 13 sahne (bg, mid, fg), logo, kutu, kupa, şövale çerçeve | `public/scenes/<tema>/*.webp`, `public/scenes/logo.webp`, `public/scenes/props/*.webp` | Higgsfield üzerinden GPT Image 2.6 (2K, yüksek kalite; mid/fg şeffaf), istemler `docs/ART-PROMPTS.md`; 1920 px WebP'ye çevrildi. Kaynak PNG'ler `art/inbox/` (git dışı) | 2026-12-05 | Higgsfield kullanım koşulları (4.4): çıktıların sahipliğini talep etmez, ticari kullanımı kısıtlamaz. Yasanın gerektirdiği yerde yapay zekâ ile üretildiği belirtilir |
| Bölüm madalyonları (13 küçük kare) | `public/scenes/<tema>/thumb.webp` | Sahnelerin kendi `bg.webp` görselinden ffmpeg ile kesildi | 2026-12-05 | Sahne görselleriyle aynı |
| Oyun ikonları (12: ödüller, zar, kronometre, zarf, fırça, kanepe) | `public/scenes/icons/*.webp` | Higgsfield gpt_image_2_6, tek ikon sayfası olarak üretilip kesildi | 2026-12-05 | Sahne görselleriyle aynı |
| Taklit yüzleri (16 ifade, özgün karakter) | `public/scenes/faces/<n>.webp` | Higgsfield gpt_image_2_6, tek ifade sayfası olarak üretilip kesildi; sıra `server/cards.mjs` içindeki MIMIC ile aynı | 2026-12-05 | Sahne görselleriyle aynı |
| three.js r187 (3D motoru) | `public/vendor/three/three.module.js`, `three.core.js`, `RoomEnvironment.js` | npm `three@0.187.0`, mrdoob ve three.js yazarları | 2026-12-18 | MIT (`public/vendor/three/LICENSE`) |
| Masa dokuları: süet kumaş (normal, pürüzlülük), siyah ceviz kaplama (renk, normal, pürüzlülük) | `public/assets/3d/*.webp` | Poly Haven `scuba_suede`, `black_walnut_veneer_01`; 1k JPG, 512 px WebP'ye çevrildi, üst veri silindi | 2026-12-18 | CC0 (kamu malı) |
