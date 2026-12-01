# Android TV & Android Telefon Uygulaması (`MASA! CouchFun`)

Bu Gradle projesi hem **Android TV / Google TV** (`LEANBACK_LAUNCHER`) hem de **Android telefon/tablet** (`LAUNCHER`) için tek APK üretir:

- **Android TV'de açıldığında**: Otomatik olarak **TV Sahnesi (`?tv=1`)** modunda başlar. Uzaktan kumanda D-Pad tuşlarıyla oda açabilir veya kod girebilirsiniz.
- **Android Telefonda açıldığında**: Otomatik olarak **Telefon Kumandası** modunda başlar; fotoğraf/selfie çekme ve çizim desteklenir.
- **Çevrimdışı / Yerel Wi-Fi**: İnternet yoksa otomatik olarak pakete gömülü yerel varlıklara (`assets/public/index.html`) düşer ve `npm start` ile çalışan bilgisayar sunucusuna bağlanabilir.

## Derleme ve Yükleme

1. Önce web dosyalarını Android ve Tizen paketlerine eşitle:
   ```sh
   npm run build:tv
   ```
2. `tv/android-tv/` klasörünü **Android Studio** ile aç (veya Gradle kuruluysa `./gradlew assembleDebug` çalıştır).
3. Üretilen APK'yı TV veya telefona yükle:
   ```sh
   adb connect <TV_IP>:5555
   adb install -r app/build/outputs/apk/debug/app-debug.apk
   ```
