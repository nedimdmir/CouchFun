# Samsung Tizen TV Uygulaması (`MASA! CouchFun`)

Bu klasör Samsung Smart TV (Tizen TV 5.0+) için WGT paket yapılandırmasını içerir.

## Paketleme ve TV'ye Yükleme

1. Kök dizinde TV paket dosyalarını oluştur:
   ```sh
   npm run build:tv
   ```
   Bu komut güncel `public/` arayüzünü ve `tv/tizen/` yapılandırmasını `dist/tizen/` içine kopyalar.

2. **Tizen Studio** ile:
   - `File → Open Projects from File System` üzerinden `dist/tizen/` klasörünü aç (veya Import Tizen Project).
   - Certificate Manager üzerinden Samsung TV geliştirici sertifikanı seç.
   - TV'de **Apps → 12345 → Developer Mode ON** yap ve bilgisayar IP'sini gir.
   - `Run As → Tizen Web Application` ile doğrudan Samsung TV'ye yükle.

3. **Komut satırı (`tizen` CLI)** ile:
   ```sh
   cd dist/tizen
   tizen build-web
   tizen package -t wgt -s <sertifika-profili> -- .buildResult
   sdb connect <TV_IP>:26101
   sdb install .buildResult/MasaTV.wgt
   ```

Uygulama açıldığında doğrudan **TV Sahnesi** modunda başlar; uzaktan kumanda ok tuşları ve **OK/Enter** ile yeni oda açabilir, çevrimiçi veya aynı Wi-Fi'daki bilgisayar sunucusuna (`http://<PC_IP>:4173/api`) bağlanabilirsiniz.
