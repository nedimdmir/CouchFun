// Turkish shared pools for the general mini-games. Theme zones and the prepared cards live in cards.mjs.
// {name} is the round's focus player. Keep it in the nominative case: no suffix directly after {name}.
// Keep every list the same length and order as content.en.mjs.
// Wrapped in a function so helper names don't clash when the Worker build concatenates files.
export const TR = (() => {
const g = (q, ...o) => ({ q, o });
return {
  ui: {
    rather: '{name} hangisini seçerdi?',
    yes: '👍 Evet',
    no: '👎 Hayır',
    mimic: 'Ekrandaki yüzü taklit et!',
    finalVote: 'Hangi portre görevi en iyi yaptı? (Puanlar iki kat!)',
    awards: {
      star: ['Masanın Yıldızı', 'En çok "bu sensin" oyu alan'],
      mind: ['Akıl Okuyucu', 'Arkadaşlarının cevabını en iyi tahmin eden'],
      artist: ['Masanın Picasso\'su', 'Çizimleri en çok oy alan'],
      writer: ['Söz Ustası', 'Yazdıkları en çok beğenilen'],
      poser: ['Poz Canavarı', 'Fotoğrafları en çok oy alan'],
      sly: ['Sinsi Kalem', 'Arkadaşlarını en çok yanıltan'],
      sync: ['Ortak Akıl', 'Masayla en çok aynı düşünen'],
      sharp: ['Keskin Göz', 'Sayı tahminlerinde en çok isabet eden']
    }
  },
  rather: [
    ['⏪ Geçmişi değiştirebilmek', '🔮 Geleceği görebilmek'],
    ['🗣️ Dünyadaki bütün dilleri konuşmak', '🐾 Hayvanlarla konuşabilmek'],
    ['🏝️ Bir ay ıssız adada tek başına kalmak', '🏠 Bir ay 10 kişiyle aynı evde kalmak'],
    ['🎤 Ünlü bir şarkıcı olmak', '🎬 Ünlü bir oyuncu olmak'],
    ['🧠 Her şeyi hatırlamak', '🧽 İstediği her şeyi unutabilmek'],
    ['⏰ Her yere 20 dakika erken gitmek', '🏃 Her yere 20 dakika geç kalmak'],
    ['📱 Telefon galerisinin herkese açılması', '💬 Mesaj geçmişinin herkese açılması'],
    ['🌍 Her yıl başka bir ülkede yaşamak', '🏡 Ömür boyu aynı şehirde yaşamak'],
    ['😂 Herkesin önünde kahkaha krizine girmek', '😭 Herkesin önünde ağlamaya başlamak'],
    ['🦸 Gizli bir süper kahraman olmak', '🌟 Herkesin tanıdığı bir ünlü olmak'],
    ['✨ Işınlanabilmek', '⏸️ Zamanı durdurabilmek'],
    ['🙊 Hiç yalan söyleyememek', '🕵️ Her yalanı anında anlamak'],
    ['🎂 Doğum gününün herkesçe unutulması', '🎉 Her yıl istemediği bir sürpriz parti'],
    ['👕 Ömür boyu tek bir kıyafet giymek', '🍝 Ömür boyu tek bir yemek yemek'],
    ['🏆 Kazanmak ama sevilmemek', '🤝 Kaybetmek ama sevilmek'],
    ['🦖 Dinozorlar çağına gitmek', '🤖 Robotlar çağına gitmek'],
    ['🍳 Ömür boyu hep yemek yapmak', '🧽 Ömür boyu hep bulaşık yıkamak'],
    ['📵 Bir ay telefonsuz kalmak', '🍬 Bir yıl tatlısız kalmak'],
    ['🎤 Kalabalığın önünde şarkı söylemek', '💃 Kalabalığın önünde dans etmek'],
    ['🧳 Her tatilde bavulu kaybetmek', '✈️ Her tatilde uçağı kaçırmak'],
    ['🏔️ Everest\'e tırmanmak', '⛵ Okyanusu yelkenliyle geçmek'],
    ['🐶 Köpeklerin ne düşündüğünü duymak', '🐱 Kedilerin ne düşündüğünü duymak'],
    ['🎢 Her gün yeni bir macera', '🛋️ Her gün evde huzurlu bir gün'],
    ['📞 Sadece telefonda konuşmak', '💬 Sadece mesajlaşmak']
  ],
  sketch: [
    '{name} için hayalindeki evi çiz!',
    '{name} bir evcil hayvan sahiplendi. Nasıl bir hayvan? Çiz!',
    '{name} süper kahraman oldu. Logosunu çiz!',
    '{name} en sevdiği yemeği sipariş etti. Tabağı çiz!',
    '{name} hayalindeki arabayı aldı. Çiz!',
    '{name} ıssız bir adaya düştü. Yanında ne var? Çiz!',
    '{name} tatile çıktı. Nereye gitti? Çiz!',
    '{name} doğum günü pastası istiyor. Nasıl bir pasta? Çiz!',
    '{name} yeni bir hobiye başladı. Ne olduğunu çiz!',
    '{name} bir müze açtı. Vitrindeki ilk eseri çiz!'
  ],
  picture: [
    g('{name} bir hayvan olsa hangisi olurdu?', '🦁', '🐢', '🦊', '🐧', '🐬', '🦥'),
    g('Sabahları {name} hangisine benzer?', '😴', '🤩', '😡', '🧟', '☕', '🏃'),
    g('Bugün {name} hangi hava durumu gibi?', '☀️', '🌧️', '⛈️', '🌈', '❄️', '🌪️'),
    g('{name} bir yemek olsa hangisi olurdu?', '🍕', '🥗', '🌶️', '🍰', '🍜', '🥨'),
    g('{name} hangi süper güce sahip olurdu?', '⚡', '🔥', '❄️', '🧲', '🌀', '💤'),
    g('{name} bir taşıt olsa hangisi olurdu?', '🚀', '🚲', '🚜', '🛵', '🚂', '🛸'),
    g('{name} hangi evde yaşamak isterdi?', '🏰', '⛺', '🏡', '🏢', '🛖', '🏝️'),
    g('{name} en çok hangi mevsimi sever?', '🌸', '☀️', '🍂', '❄️', '🌧️', '🌈'),
    g('{name} bir müzik aleti olsa hangisi olurdu?', '🥁', '🎻', '🎺', '🎸', '🪗', '🎹'),
    g('{name} ideal bir hafta sonunu nasıl geçirir?', '🛋️', '🎉', '🥾', '🎮', '🛍️', '📺'),
    g('{name} bir bitki olsa hangisi olurdu?', '🌵', '🌻', '🌹', '🍄', '🌴', '🌱'),
    g('{name} en çok hangisinden korkar?', '🕷️', '🤡', '🦈', '🌑', '🎤', '📞')
  ],
  truth: [
    '{name} hiç sınavda kopya çekti mi?', '{name} hiç yemeği yakıp çöpe attı mı?', '{name} hiç birinin doğum gününü unuttu mu?',
    '{name} hiç aynanın karşısında konuşma provası yaptı mı?', '{name} hiç yanlış kişiye mesaj attı mı?', '{name} hiç bir filmde ağladı mı?',
    '{name} hiç sahnede şarkı söyledi mi?', '{name} hiç kaybolup yol sordu mu?', '{name} hiç bir dizinin sonunu başkasından öğrendi mi?',
    '{name} hiç alarmı erteleye erteleye geç kaldı mı?', '{name} hiç kendi kendine yüksek sesle konuştu mu?', '{name} hiç bir hayvandan korkup kaçtı mı?',
    '{name} hiç beğenmediği bir hediyeye "çok güzelmiş" dedi mi?', '{name} hiç gece yarısı buzdolabına baskın yaptı mı?', '{name} hiç okumadığı bir kitabı okudum dedi mi?',
    '{name} hiç bir dans yarışmasına katıldı mı?', '{name} hiç okuduğu bir mesajı görmemiş gibi yaptı mı?', '{name} hiç yere düşen bir yemeği "beş saniye kuralı" deyip yedi mi?',
    '{name} hiç ünlü biriyle fotoğraf çektirdi mi?', '{name} hiç asansörde tek başına dans etti mi?'
  ],
  scale: [
    '{name} dans yeteneğine 10 üzerinden kaç verir?', '{name} yemek yapma becerisine 10 üzerinden kaç verir?', '{name} ne kadar dakiktir? (1-10)',
    '{name} korku filmlerine ne kadar dayanıklıdır? (1-10)', '{name} ne kadar dağınıktır? (1-10)', '{name} sabahları ne kadar enerjiktir? (1-10)',
    '{name} şarkı söyleme yeteneğine 10 üzerinden kaç verir?', '{name} ne kadar rekabetçidir? (1-10)', '{name} ne kadar romantiktir? (1-10)',
    '{name} sabrına 10 üzerinden kaç verir?', '{name} telefonuna ne kadar bağımlıdır? (1-10)', '{name} ne kadar maceraperesttir? (1-10)',
    '{name} ne kadar kıskançtır? (1-10)', '{name} dedikoduya ne kadar meraklıdır? (1-10)'
  ],
  caption: [
    '{name} bu fotoğrafta aslında ne düşünüyor?', 'Bu fotoğraf bir dergi kapağı olsa manşet ne olurdu?', '{name} bu fotoğrafı hangi açıklamayla paylaşır?',
    'Bu fotoğrafın arkasındaki hikâye ne?', '{name} şu an tam olarak ne söylüyor?', 'Bu fotoğraf bir film afişi olsa filmin adı ne olurdu?',
    '{name} bu yüzü hangi anda yapmış olabilir?', 'Bu fotoğraf bir reklamda kullanılsa neyin reklamı olurdu?'
  ],
  mimic: ['😱', '😍', '🤔', '😤', '🥺', '😎', '🤪', '😴', '🤢', '🤯', '😇', '🥶', '🥳', '😬', '🤨', '😭'],
  finals: [
    'Bu portreyi bir korsan kaptana dönüştür!',
    'Bu kişiyi bir süper kahramana dönüştür!',
    'Bu yüzü bir rock yıldızına dönüştür!',
    'Bu kişiyi bir kral ya da kraliçeye dönüştür!',
    'Bu yüzü 100 yaşına getir!',
    'Bu kişiyi bir orman canavarına dönüştür!'
  ],
  // Orchestra roles: instrument, emoji and a rhythm hint to imitate.
  instruments: [
    ['Davul', '🥁', 'bum-tak, bum-bum-tak'], ['Bas', '🎸', 'dum, dum-dum, dum'], ['Trompet', '🎺', 'pa-pa-paaa!'], ['Marakas', '🪇', 'şık-şık-şık-şık'],
    ['Klavye', '🎹', 'tin-tin-tiri-tin'], ['Keman', '🎻', 'iiii-iiii'], ['Elektro gitar', '⚡', 'cıyyyn-cıyyn'], ['Zil', '🔔', 'ding… ding!']
  ]
};
})();
