# MASA! — Yeniden tasarım ve geliştirme planı

Durum: Faz 0–4 ve Faz 6 tamamlandı. Faz 5'in kod tarafı (sahne motoru, animasyonlar, bölüm seçimi ve rota, önyükleme, zayıf cihaz modu) hazır; logo, 13 sahnenin görselleri, kutu, kupa ve şövale çerçeve ile selfie bozma efektleri de eklendi. Kalan: uygulama ikonları (TV, mobil, Steam boyutları).

## Hedef

MASA!, telefonla oynanan ve TV'de izlenen bir parti oyunu olarak kalır. Referans aldığımız PS4 oyununun **türünü, temposunu ve yapım kalitesini** hedefliyoruz; adını, sahnelerini, objelerini ve görünümünü kopyalamıyoruz. Her şey bize özgü olacak: MASA! adına uygun olarak her bölüm, temalı bir **masanın** etrafında geçen sinematik bir mekânda oynanır.

Görsel yaklaşım: **2.5D katmanlı sahneler**. Her mekân 3–5 katmandan oluşur: arka plan, orta plan, ön plan objeleri, ışık ve toz katmanı. Kamera kayması, derinlik bulanıklığı, sıcak ışık huzmeleri ve film greni kodla yapılır. Bu yaklaşım Samsung ve Android TV tarayıcılarında akıcı çalışır, yine de videodaki "sinematik" hissi verir.

Gelecek: bilgisayar uygulaması (Steam) ve mobil uygulamalar (Android/iOS). Bugünden itibaren buna uygun kuruyoruz: bütün görseller, fontlar ve sesler uygulamanın içinde gelir (dışarıdaki bir sunucuya, CDN'e bağımlı değil), sunucu adresi ayarlanabilir kalır, her varlığın lisansı kayıt altında tutulur.

## Fazlar

Her faz bitince testler çalışır, sonuç sana gösterilir, onayınla bir sonrakine geçilir. Yükleme (GitHub) yalnızca sen istediğinde yapılır.

### Faz 0 — Temizlik ve altyapı düzeltmeleri

Denetimdeki 6 düzeltme:
1. Kapatılmayan odaları silen zamanlanmış görev (Cloudflare cron + yerel sunucuda `setInterval`), test ile.
2. Yerel veritabanının ara dosyasındaki (WAL) eski fotoğraf kopyalarını temizlemek (`wal_checkpoint(TRUNCATE)`); README'deki "sıfırlarla ezer" ifadesini düzeltmek.
3. Fotoğrafların her güncellemede yeniden gönderilmesini kesmek (Faz 1'deki medya yapısıyla birlikte).
4. Otomatik üretilen Android kopyasını git'ten çıkarmak.
5. Tekrar gelen işlemin boşuna kaydedilmesini engellemek.
6. Yerel tabloya `expires` indeksi eklemek.

İstek 10 — kullanılmayan dosyalar: yerel klasör ve GitHub'da izlenen dosyalar tek tek kontrol edilir; kullanılmadığı **doğrulanan** her şey silinir. İlk adaylar: `.openai/hosting.json` (yalnızca build betiği kopyalıyor, Cloudflare kullanmıyor), Android kopyası, eski sürüm kalıntıları. Her silme gerekçesiyle listelenir.

### Faz 1 — Oda izolasyonu ve medya altyapısı (İstek 9)

- Fotoğraflar, çizimler ve sesler oda verisinin (JSON) içinden çıkıp ayrı bir **medya tablosuna** taşınır: `media(id, room, owner, kind, parent, data, expires)`. Böylece oda satırı küçülür ve D1'in 2 MB satır sınırına takılma riski kalkar.
- Medya yalnızca `GET /api/rooms/KOD/media/ID` ile ve **oda üyesinin token'ıyla** okunur. Kod, dosya kimliği veya adres tek başına erişim vermez. Herkese açık kalıcı medya adresi olmaz; imzalı bağlantıya gerek kalmaz.
- Her okuma, yazma ve yoklama (polling) isteğinde oda üyeliği sunucuda doğrulanır. TV'ye ve kaptana özel işlemler için ayrıca yetki kontrolü yapılır.
- Fotoğraftan türeyen her şey (çizim, önizleme) `parent` ile fotoğrafa bağlanır, onunla aynı erişim ve silme kurallarını izler.
- Silme: oda kapanınca, maç bitince, oyuncu ayrılıp medyası artık kullanılmayınca ve süresi dolunca. Silme tekrar çalıştırılabilir (yarıda kalırsa bir sonraki temizlikte tamamlanır). Testler, silinen medyanın eski kimlikle açılamadığını doğrular.
- İstemci, oyuncu fotoğraflarını kimliğe göre önbelleğe alır ve yalnızca yeni olanları indirir.
- Canlı bağlantı: yoklama (her ~0,9 sn) korunur. 8 saniyelik turlar dahil yeterli; WebSocket şimdilik gereksiz.

### Faz 2 — Fotoğraf kutuları ve ölçeklenebilir arayüz (İstek 1)

- Fotoğraflar önizleme, oyuncu kartı, çizim ekranı ve sonuç ekranında kendi kutusuna sığar (`object-fit: contain`). Yatay ve dikey oran korunur, çizim ekranında fotoğrafın tamamı görünür.
- Çizimler artık resim olarak değil, **fotoğrafın kendi koordinatlarında (0–1 aralığında) fırça vuruşları** olarak saklanır. Kova dolgusu da bir işlem olarak kaydedilir. Ekran boyutu veya telefon yönü değişince çizim aynı yerde kalır; telefonda ve TV'de aynı hizada çizilir. Ek kazanç: veri boyutu büyük ölçüde düşer.
- Arayüz dar telefon, yatay telefon ve geniş ekran için akışkan hale gelir (`clamp()` yazı boyutları, içeriğe uyan buton/kart yükseklikleri, satıra bölünen uzun metinler).
- İsimler kutuya sığar: yazı boyutu okunabilir aralıkta küçülür, gerekirse satıra bölünür; boşluksuz uzun adlar ve Türkçe karakterler (`overflow-wrap: anywhere`, `lang` özniteliği) desteklenir.
- Fontlar Google'ın sunucusundan değil, uygulamanın içinden yüklenir (çevrimdışı çalışma, Steam ve gizlilik için).

### Faz 3 — Kart bankası ve oyuncu katkıları (İstek 2 ve 3)

Kart yapısı yeniden kurulur: her kartın benzersiz kimliği, türü, teması, dil karşılıkları ve (gerekiyorsa) seçenekleri olur. Tekrar engeli kart kimliğine göre çalışır ve odanın yakın maç geçmişini de hatırlar.

Mevcut kartlar tek tek gözden geçirilir; anlamsız, belirsiz, birbirine benzeyen veya seçenekleri sorusuyla uyuşmayanlar değiştirilir. En az 160 yeni kart:

| Tür | Adet |
|---|---|
| "Kim daha…?" oyuncu oylaması | 40 |
| Odaktaki oyuncuyu tahmin (seçenekler aynı duruma farklı, makul tepkiler) | 20 |
| Kelime / kısa metin (sıfat, etiket, kısa yanıt) | 20 |
| Serbest yazı, cümle tamamlama, görsel seçim | 20 |
| Oyuncu fotoğrafı üzerine çizim | 30 |
| Yönlendirmeli selfie (poz, şekil, konu) | 30 |

Kurallar: her kart tek bir sahne kurar ve bir bakışta anlaşılır; oyuncu seçme sorularında en az iki kişi makul cevap olabilir; Türkçede ek sorunu çıkaran yerlerde ad yalın kullanılır; diğer dillere çeviri değil uyarlama yapılır. Çizim ve selfie görevleri maçlarda daha sık seçilir, uzunluk elverirse ikisi aynı maçta gelir. Kamera izni olmayan oyuncuya "geç" ya da kamerasız bir alternatif görev (galeriden seçme veya boş tuvale çizim) sunulur.

Oyuncu katkıları:
- Lobide ve maç sırasında yazılı soru (gerekiyorsa seçenekleriyle) veya çizim + kısa görev eklenebilir. Katkı ekranı ayrı bir panel olarak açılır, aktif turu kesmez.
- Boş, fazla uzun veya geçersiz içerik kaydedilmeden önce oyuncuya bildirilir.
- Her katkı uygun tur türü ve temayla eşleşir, yalnızca o odanın havuzuna girer ve sonraki uygun turlarda seçilir. Açık olan kartı veya süren oylamayı değiştirmez.

### Faz 4 — Yeni mini oyunlar (İstek 4–8)

Her biri maç akışına, telefonlara, TV ekranına, dil sistemine ve sonuç ekranına bağlanır. Süre dolduğunda, oyuncu ayrıldığında veya izin verilmediğinde maç ilerler. Doğru cevaplar sonuç aşamasına kadar **yalnızca sunucuda** durur.

1. **Sekiz Saniyede Yaz** — Kategori gösterilir, 8 saniyede bir eşya yazılır. Geri sayım sunucunun bitiş zamanına bağlıdır, süre bitince gönderimler kilitlenir. Karşılaştırmadan önce boşluklar temizlenir, büyük/küçük harf aktif dilin kurallarıyla karşılaştırılır (Türkçe İ/ı). Yoruma açık cevaplar için kaptana hızlı onay düğmesi sunulur. Boş ve geç cevap puan almaz.
2. **Bunu Kim Satın Alırdı?** — Kurgusal ürün kartı (ad, tek cümlelik açıklama, mizahi fiyat, özgün görsel). Oyuncular en yatkın kişiyi oylar, mevcut ortak görüş puanlamasıyla puanlanır. Ürünler temaya göre çeşitlenir.
3. **En Yakın Tahmin** — Sayısal cevaplı, doğrulanabilir genel kültür sorusu (uzunluk, yükseklik, mesafe, yaş, adet, tarih). Her kartta kimlik, yerelleştirilmiş soru, kategori, doğru sayı, birim, kaynak bağlantısı ve gerekiyorsa referans tarihi ile ölçüm şekli bulunur. Tam sayı veya ondalık kabul edilir; ondalık ayıracı aktif dile göre işlenir, belirsiz biçimlerde açıklayıcı uyarı verilir. Sunucu her tahminin doğru cevaba uzaklığını hesaplar; en yakın olan(lar) puan alır, eşit uzaklıktakiler aynı puanı alır. Sonuç ekranında doğru sayı, birim, tüm tahminler, farklar, kazananlar, puan ve kaynak gösterilir. Örnek sorudaki (Pisa Kulesi basamakları) sayı ve hangi güzergâhın sayıldığı güvenilir bir kaynaktan doğrulanmadan kullanılmaz.
4. **Bilgi Yarışması** (çalışma adı; kendi adını ve görünümünü tasarlayacağız) — Dört seçenekli, tek doğru cevaplı sorular; tarih, coğrafya, bilim, sanat, spor, gündelik bilgi; kolay/orta/zor dengesi; makul yanlış seçenekler. Doğru cevap ve kısa açıklama sonuçta gösterilir. Puanlaması En Yakın Tahmin'den ayrıdır. Başka bir yarışmanın adı, logosu, müziği veya görsel düzeni kullanılmaz.
Kalan üçü için önerilerim (değiştirilebilir):

5. **Sahtekâr Ressam** (gizli rol) — Herkesin telefonunda aynı çizim görevi çıkar; yalnızca bir oyuncuya gizlice sadece kategori verilir. Herkes çizer, TV çizimleri yan yana gösterir, oyuncular sahtekârı oylar. Sahtekâr yakalanırsa doğru oylayanlar puan alır; kaçarsa sahtekâr puan alır. Gizli rol yalnızca sunucuda ve o oyuncunun telefonunda bilinir.
6. **Yakın Plan** — TV, bir oyuncunun fotoğrafından çok yakınlaştırılmış bir kesit gösterir ve kesit yavaşça uzaklaşır. Oyuncular fotoğrafın kime ait olduğunu telefondan seçer; ne kadar erken doğru cevap verilirse o kadar çok puan alınır. Fotoğrafı olmayan oyuncular bu turda soru olarak kullanılmaz.
7. **Hikâye Zinciri** — TV, temaya uygun bir hikâye başlangıcı gösterir. Her oyuncu sırayla tek cümle ekler ve yalnızca bir önceki cümleyi görür. Sonunda anlatıcı hikâyenin tamamını okur, oyuncular en komik cümleyi oylar (mevcut oylama puanlaması).

Soru havuzları (En Yakın Tahmin ve Bilgi Yarışması) için her soru kaynağıyla birlikte doğrulanır ve kaynak bağlantısı kartta tutulur.

### Faz 5 — Görsel kimlik, 2.5D sahneler ve animasyonlar (İstek 11)

- **Logo ve kimlik:** özgün MASA! logosu, uygulama ikonları (TV, mobil, Steam boyutları), renk paleti ve tipografi.
- **Mekânlar:** 12 temanın her biri için katmanlı sinematik sahne. Sahnelerin içinde turun yıldızının çerçeveli fotoğrafı bir obje olarak durur.
- **Kamera ve ışık:** yavaş kamera kayması, derinlik bulanıklığı, ışık huzmeleri, film greni, renk tonlaması. Oyuncular telefonda çizerken bile TV'de sahne yaşar.
- **Animasyonlar:** bölüm kutularının açılması, kartların yelpaze gibi açılması, fotoğraf çerçevesinin sahneye girmesi, eğlenceli selfie bozma efektleri, puan çubukları, kürsü ve kutlama.
- **İlerleme:** lobide bölüm seçimi, maç boyunca bölüm haritası veya ilerleme çubuğu.
- **Performans:** görseller WebP, katmanlar önceden yüklenir; zayıf cihazlarda efektler otomatik azaltılır.

Görseller Gemini ile üretilir (`gemini-3-pro-image` / `gemini-3.1-flash-image`), sonra katmanlara ayrılıp düzenlenir. **Karar:** önce logo ve tek bir sahne için birkaç örnek üretilir; kalite ve maliyet görüldükten sonra onayınla devam edilir. Her sahne ve logo onaya sunulur.

### Faz 6 — Diller ve dublaj

- Diller: Türkçe, İngilizce, **Almanca, İspanyolca, Fransızca, Arapça**. Arayüz, kartlar, soru havuzları ve sesler her dilde tutarlı olur. Arapça için sağdan sola (RTL) düzen ve Arapça rakam/ondalık biçimleri desteklenir.
- **Dublaj (karar):** önce anlatıcının **sabit cümleleri** (karşılama, tur geçişleri, mini oyun tanıtımları, sonuç ve kutlama cümleleri) her dilde ElevenLabs ile seslendirilir ve uygulamaya gömülür. En sık çıkan kartların seslendirmesi eklendi (Aralık 2026: TR 67, EN 37 kart; anlatıcı oyuncu adı yerine "yıldızımız" der). Kalanlar aylık kotaya göre sonraki aylarda eklenir; sesi olmayan kart cihazın kendi sesiyle okunur. Oyuncu adları önceden seslendirilemeyeceği için anlatıcı adı söylemeden konuşur ya da adlar için tarayıcının sesi kullanılır.
- Ayarlarda: dil, dublaj dili ve anlatıcı aç/kapa.

### Faz 7 — Gelecek sürümlere hazırlık (şimdi yapılmayacak, sadece önü açılacak)

- Steam: web uygulaması bir masaüstü kabuğu (Electron veya Tauri) ile paketlenir.
- Android/iOS: Capacitor ile paketlenir.
- Bugünden yapılanlar: tüm varlıklar uygulamanın içinde, sunucu adresi ayarlanabilir, ekran ve dokunmatik/kumanda desteği ölçeklenebilir, lisans kayıtları tam.

## Lisans ve telif

- `docs/ASSETS.md` dosyasında her görsel, ses, font ve kütüphane için kaynak, üretim aracı, tarih ve lisans kaydı tutulur.
- **ElevenLabs:** yalnızca ticari kullanım hakkı veren ücretli bir planla üretilen sesler kullanılır; plan değişikliklerinde koşullar yeniden kontrol edilir.
- **Gemini görselleri:** Google, üretilen içeriğin sahipliğini talep etmez. Görsellerde görünmez SynthID filigranı bulunur. Görsel üretimine marka, ünlü kişi veya başka bir oyunun karakteri/görünümü girilmez.
- **Steam:** yapay zekâ ile üretilmiş içerik, mağaza sayfasındaki yapay zekâ açıklama formunda belirtilmek zorundadır.
- **Fontlar:** yalnızca SIL Open Font License gibi ticari kullanıma açık lisanslı fontlar kullanılır ve uygulamaya gömülür.
- **Mevcut kod:** `public/qr.js` MIT lisansını korur.
- Başka bir oyunun veya TV yarışmasının adı, logosu, müziği veya ayırt edici görsel düzeni kullanılmaz.

## Alınan kararlar

- Diller: TR, EN, DE, ES, FR, AR.
- Mini oyunlar 5–7 için önerilerim yukarıda; onay bekliyor.
- Dublaj: önce sabit anlatıcı cümleleri; kartlar aylık seslendirme kotasına göre sonraki aylarda.
- Görseller: önce örnek, maliyet ve kalite görülünce onay.

## Uygulama sırası

Faz 0 → 1 → 2 → 3 → 4 → 5 → 6. Görsel örnekler (Faz 5'in ilk adımı) erken üretilebilir, böylece tasarım kararları kod ilerlerken netleşir.
