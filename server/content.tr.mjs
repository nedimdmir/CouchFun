// Turkish prompt bank. {name} is replaced with the round's focus player.
// Wrapped in a function so helper names don't clash when the Worker build concatenates files.
export const TR = (() => {
const T = (id, name, emoji, color, blurb, who, guess, word, draw, selfie) =>
  ({ id, name, emoji, color, blurb, who, guess, word, draw, selfie });
const g = (q, ...o) => ({ q, o });
return {
  themes: [
    T('party', 'Ev Partisi', '🎉', '#ff5d8f', 'Müzik açık, kapı çalıyor, herkes biraz fazla heyecanlı.',
      [
        'Partiye en son kim gelir?',
        'Dans pistini ilk kim açar?',
        'Komşular şikâyete gelince kapıyı kim açar?',
        'Partide mutfaktan hiç çıkmayan kim?',
        'Gecenin sonunda herkesi toplayıp fotoğraf çektiren kim?',
        'Yanlış şarkıyı koyup partinin havasını söndüren kim?'
      ],
      [
        g('{name} partiye hangi kostümle gelir?', '🧛 Vampir', '🦸 Süper kahraman', '🤡 Palyaço', '🕵️ Dedektif'),
        g('{name} partide en çok nerede bulunur?', '💃 Dans pistinde', '🍕 Atıştırmalıkların yanında', '🛋️ Kanepede', '📱 Köşede telefonla'),
        g('{name} partiye ne getirir?', '🎂 Pasta', '🎲 Kutu oyunu', '🎵 Hoparlör', '🤷 Hiçbir şey')
      ],
      ['{name} bir parti verse davetiyede ne yazardı?', '{name} adına çıkacak bir kokteylin adı ne olurdu?'],
      ['{name} partiye bu kılıkta geldi. Kostümü çiz!', '{name} az önce konfeti bombasının ortasında kaldı. Çiz!'],
      ['Partide sevdiğin şarkı çaldığında yaptığın yüzü çek!', 'Pastanın düştüğünü gören birinin yüzünü yap!']
    ),
    T('holiday', 'Tatil Köyü', '🏖️', '#2ec4b6', 'Her şey dahil, güneş tepede, havuz başında şezlong savaşı.',
      [
        'Sabah 6\'da havlu ile şezlong kapan kim?',
        'Açık büfede tabağını tepeleme dolduran kim?',
        'Tatilde bile iş e-postası okuyan kim?',
        'Animatörlerin gösterisine sahneye çıkan kim?',
        'Pasaportunu kaybedecek kişi kim?',
        'Güneş kremini unutup ıstakoza dönen kim?'
      ],
      [
        g('{name} tatilde ilk ne yapar?', '🏊 Havuza atlar', '🍹 Bara gider', '😴 Uyur', '📸 Fotoğraf çeker'),
        g('{name} hangi tatili seçer?', '🏝️ Issız ada', '🏙️ Büyük şehir', '🏔️ Dağ evi', '🚢 Gemi turu'),
        g('{name} valizine kesin ne koyar?', '👙 Beş mayo', '📚 Kitap', '🍫 Atıştırmalık', '🔌 Bütün şarj aletleri')
      ],
      ['{name} tatilden döndüğünde paylaşacağı fotoğrafın açıklaması ne olur?', '{name} bir otel açsa adı ne olurdu?'],
      ['{name} az önce bütün gün güneşte uyuyakaldı. Sonucu çiz!', '{name} için en havalı tatil kıyafetini çiz!'],
      ['Uçak rötar yaptı! Duyduğun anki yüzün.', 'Plajda dondurman yere düştü, o anı canlandır!']
    ),
    T('camp', 'Kamp Ateşi', '🏕️', '#f4a261', 'Çadırlar kuruldu, ateş yandı, ormandan garip sesler geliyor.',
      [
        'Ormandaki sesten ilk korkan kim?',
        'Çadırı kurmayı bilen tek kişi kim?',
        'Kamp ateşinde korku hikâyesi anlatan kim?',
        'Gece tuvalete gitmek için herkesi uyandıran kim?',
        'Haritayı yanlış okuyup herkesi kaybeden kim?',
        'Zombi kıyametinde en uzun hayatta kalacak kişi kim?'
      ],
      [
        g('{name} kampa ne kadar hazırlıklı gelir?', '🎒 Her şey tam', '🔦 Sadece fener', '🍫 Sadece yiyecek', '🙈 Hiç hazırlıksız'),
        g('{name} ormanda bir ayı görse ne yapar?', '🏃 Koşar', '🧘 Sakin kalır', '📸 Fotoğraf çeker', '🐻 Arkadaş olur'),
        g('{name} kamp ateşinde ne pişirir?', '🌭 Sosis', '🍡 Marşmelov', '🥔 Közde patates', '🔥 Hepsini yakar')
      ],
      ['{name} ormanda kaybolsa geride bırakacağı not ne olur?', '{name} hakkında bir kamp efsanesinin adı ne olurdu?'],
      ['{name} bir gece ormanda kayboldu, sabah böyle döndü. Çiz!', '{name} bir orman yaratığına dönüştü. Çiz!'],
      ['Çadırının içinde örümcek gördün! O yüz.', 'Korku hikâyesinin en heyecanlı anını dinleyen yüzünü yap!']
    ),
    T('office', 'Ofis Hayatı', '💼', '#5e60ce', 'Pazartesi sabahı, toplantı 5 dakika önce başladı.',
      [
        'Toplantıya en geç kim gelir?',
        'Mutfaktaki kekin son dilimini kim yer?',
        'Patronla en iyi geçinen kim olurdu?',
        '"Hepinize cevapla" tuşuna yanlışlıkla kim basar?',
        'Masasında 5 boş kahve bardağı olan kim?',
        'Bir gün şirketin patronu olacak kişi kim?'
      ],
      [
        g('{name} toplantıda ne yapar?', '📝 Not alır', '😴 Gözü açık uyur', '🗣️ Hep konuşur', '🍩 Atıştırır'),
        g('{name} piyangoyu tutturursa işe ne der?', '👋 Hemen istifa', '😎 Bir ay daha gelir', '🏢 Şirketi satın alır', '🤫 Kimseye söylemez'),
        g('{name} hangi işte en başarılı olurdu?', '🎤 Şarkıcı', '👨‍🍳 Aşçı', '🕵️ Ajan', '👩‍🚀 Astronot')
      ],
      ['{name} işten ayrılırken atacağı veda e-postasının konusu ne olur?', '{name}\'ın kartvizitinde hangi unvan yazardı?'],
      ['{name} yılın çalışanı seçildi! Plaket fotoğrafını çiz!', '{name} 12 saattir toplantıda. Hâlini çiz!'],
      ['Pazartesi sabahı alarm çaldığında yüzün.', 'Maaş zammı haberi aldın! Yüzünü göster.']
    ),
    T('wedding', 'Düğün Salonu', '💍', '#e76f51', 'Halay başladı, pasta kesilecek, teyzeler masada.',
      [
        'Halayın başını kim çeker?',
        'Düğünde en çok ağlayan kim olur?',
        'Gelin-damattan daha şık giyinen kim?',
        'Yemek gelmeden önce aperatifleri bitiren kim?',
        'Teyzelerin "sıra sende" sorusuna en çok maruz kalan kim?',
        'Mikrofonu kapıp uzun bir konuşma yapan kim?'
      ],
      [
        g('{name} düğüne hangi hediyeyi götürür?', '💰 Zarf', '🥘 Tencere seti', '🖼️ Tablo', '🎁 Son dakika hediyesi'),
        g('{name} düğünde nerede olur?', '💃 Pistte', '🍰 Pasta başında', '📸 Fotoğrafçının yanında', '🪑 Masada sohbette'),
        g('{name}\'ın hayalindeki düğün nasıl?', '🏰 Şatoda', '🏖️ Sahilde', '🏡 Bahçede', '🏛️ Nikâh dairesinde, sade')
      ],
      ['{name} gelin ya da damada nasıl bir tebrik kartı yazar?', '{name}\'ın düğününde çalacak ilk şarkının adı ne olur?'],
      ['{name} düğünde pastanın içine düştü. Çiz!', '{name} için en abartılı düğün kıyafetini çiz!'],
      ['Gelin buketi tam sana doğru geliyor! O an.', 'Düğün fotoğrafçısına en ciddi pozunu ver!']
    ),
    T('haunted', 'Perili Konak', '👻', '#8338ec', 'Kapılar gıcırdıyor, ışıklar titriyor, bir de bu soğuk rüzgâr...',
      [
        'Korku filminde ilk ölen kim olurdu?',
        'Perili konağa giren ilk kişi kim?',
        '"Duydunuz mu?" diye herkesi korkutan kim?',
        'Hayaletle arkadaş olacak kişi kim?',
        'Korkudan kaçarken herkesi geride bırakan kim?',
        'Hayaletlere bile şaka yapan kim?'
      ],
      [
        g('{name} hangi canavar olurdu?', '🧛 Vampir', '🧟 Zombi', '🐺 Kurt adam', '👻 Hayalet'),
        g('{name} gece bir ses duysa ne yapar?', '🔦 Gidip bakar', '🛏️ Yorgana saklanır', '📞 Birini arar', '😴 Uyumaya devam'),
        g('{name} perili konakta hangi odada saklanır?', '🍷 Mahzende', '📚 Kütüphanede', '🍳 Mutfakta', '🚪 Dolabın içinde')
      ],
      ['{name} bir hayalet olsa konağa hangi notu bırakırdı?', '{name}\'ın başrolde olduğu korku filminin adı ne olur?'],
      ['{name} az önce bir hayalet gördü. Yüzünü çiz!', '{name} bir canavara dönüşüyor. Çiz!'],
      ['Arkanda biri var! Döndüğünde yaptığın yüz.', 'Korku filminin en korkunç sahnesinde yüzün.']
    ),
    T('space', 'Uzay Gemisi', '🚀', '#3a86ff', 'Ekip Mars\'a gidiyor. Yakıt az, atıştırmalık daha da az.',
      [
        'Uzay gemisinin kaptanı kim olmalı?',
        'Uzaylılarla ilk konuşacak kişi kim?',
        'Yanlış düğmeye basıp gemiyi çevirecek kişi kim?',
        'Uzayda en çok Dünya\'yı özleyecek kişi kim?',
        'Gizlice uzaylı olabilecek kişi kim?',
        'Yer çekimsiz ortamda en eğlenen kim?'
      ],
      [
        g('{name} uzaya yanında ne götürür?', '🧸 Oyuncak ayı', '🎮 Oyun konsolu', '🌱 Bir bitki', '🍕 Pizza'),
        g('{name} gemide hangi görevi alır?', '👩‍✈️ Pilot', '🔧 Mühendis', '👨‍🍳 Aşçı', '😴 Yolcu'),
        g('{name} bir uzaylıyla karşılaşınca ne der?', '👋 Merhaba!', '🏃 Hiçbir şey, kaçar', '🤝 Anlaşma yapar', '🤳 Selfie ister')
      ],
      ['{name} Mars\'tan Dünya\'ya ilk ne mesaj atar?', '{name}\'ın keşfettiği gezegenin adı ne olur?'],
      ['{name} uzaylılar tarafından kaçırıldı ve böyle döndü. Çiz!', '{name} için bir astronot kaskı ve uzay kıyafeti çiz!'],
      ['Yer çekimi bir anda kayboldu! Yüzün.', 'Pencereden ilk kez Dünya\'yı gördün. O an!']
    ),
    T('dinner', 'Aile Sofrası', '🍽️', '#ffbe0b', 'Bayram sofrası kuruldu, herkes geldi, sorular başlamak üzere.',
      [
        'Sofraya en son kim oturur?',
        'Tatlıya ilk kim saldırır?',
        'Bulaşıkları yıkamaktan kaçan kim?',
        'Akrabaların en çok soru sorduğu kişi kim?',
        'Sofrada en uzun hikâyeyi anlatan kim?',
        'Yemekten sonra ilk uyuyakalan kim?'
      ],
      [
        g('{name} sofrada ilk neye uzanır?', '🥗 Salata', '🍖 Et', '🍰 Tatlı', '🥖 Ekmek'),
        g('{name} bir yemek olsa ne olurdu?', '🌶️ Acılı kebap', '🍝 Makarna', '🍲 Mercimek çorbası', '🍫 Çikolatalı sufle'),
        g('{name} sofrada en çok ne yapar?', '😂 Şaka yapar', '🍽️ Sessizce yer', '📱 Telefonla oynar', '🙋 Servis yapar')
      ],
      ['{name}\'ın gizli tarifinin adı ne olurdu?', '{name} sofrada kalkıp bir konuşma yapsa ilk cümlesi ne olur?'],
      ['{name} az önce acı biber yedi. Çiz!', '{name} dev bir ziyafet sofrasının başında. Çiz!'],
      ['Teyzen "ne zaman evleniyorsun" diye sordu. Yüzün.', 'Yemeğin tuzsuz olduğunu söyleyemeyen yüzünü yap!']
    ),
    T('school', 'Okul Günleri', '🎒', '#06d6a0', 'Zil çaldı, öğretmen içeri girdi, sınav kâğıtları dağıtılıyor.',
      [
        'Sınıfın palyaçosu kim olurdu?',
        'Ödevini her zaman son gece yapan kim?',
        'Öğretmenin gözdesi kim olurdu?',
        'Okul gezisinde kaybolan kim?',
        'Kopya çekerken yakalanacak kişi kim?',
        'Okul müdürü olacak kişi kim?'
      ],
      [
        g('{name} en sevdiği ders hangisiydi?', '🎨 Resim', '⚽ Beden eğitimi', '🔢 Matematik', '🍔 Teneffüs'),
        g('{name} okul fotoğrafında nasıl çıkar?', '😁 Kocaman gülümser', '😑 Gözleri kapalı', '🤪 Surat yapar', '😎 Havalı poz verir'),
        g('{name} okulda hangi kulüpteydi?', '🎭 Tiyatro', '♟️ Satranç', '🎸 Müzik', '🛋️ Hiçbiri')
      ],
      ['{name}\'ın karnesinde öğretmen notu olarak ne yazardı?', '{name} bir okul kurarsa adı ne olurdu?'],
      ['{name} okul yıllığı fotoğrafı için böyle poz verdi. Çiz!', '{name} için bir mezuniyet kıyafeti çiz!'],
      ['Sınavda bilmediğin soruyu gördüğün an.', 'Öğretmen "sınav kâğıtlarını okudum" dediği an.']
    ),
    T('roadtrip', 'Yol Macerası', '🚐', '#ff9f1c', 'Bagaj dolu, depo dolu, navigasyon kafasına göre takılıyor.',
      [
        'Arabada müziği kim kontrol eder?',
        'Her mola yerinde durmak isteyen kim?',
        'Yolculukta ilk uyuyakalan kim?',
        '"Daha ne kadar var?" diye sürekli soran kim?',
        'Yanlış yola sapıp "kestirme" diyen kim?',
        'Bütün atıştırmalıkları ilk saatte bitiren kim?'
      ],
      [
        g('{name} arabada hangi koltuğu seçer?', '🚗 Şoför koltuğu', '🗺️ Ön yolcu, navigatör', '😴 Arka koltuk, uyku', '🎒 Bagaj, sessizlik'),
        g('{name} yol müziği olarak ne açar?', '🎤 Arabesk', '🎸 Rock', '🎧 Pop', '📻 Radyo ne çalarsa'),
        g('{name} mola yerinde ne alır?', '🥯 Simit', '☕ Kahve', '🍫 Çikolata', '🧲 Hatıra magneti')
      ],
      ['{name} yol macerası belgeselinin adı ne olurdu?', '{name} arabanın arka camına hangi yazıyı yapıştırır?'],
      ['{name} 12 saatlik yolculuktan sonra böyle indi. Çiz!', '{name} için en havalı yolculuk aracını çiz!'],
      ['Navigasyon "yeniden hesaplanıyor" dediğinde yüzün.', 'Mola yerinde arabanın gittiğini fark ettin!']
    )
  ],
  ui: {
    rather: 'Hangisini tercih edersin?',
    yes: '👍 Evet',
    no: '👎 Hayır',
    mimic: 'Ekrandaki yüzü taklit et!',
    finalVote: 'Hangi portre görevi en iyi yaptı? (Puanlar iki kat!)',
    awards: {
      star: ['Masanın Yıldızı', 'En çok "bu sensin" oyu alan'],
      mind: ['Akıl Okuyucu', 'Arkadaşlarının cevabını en iyi tahmin eden'],
      artist: ['Masanın Picasso\'su', 'Çizimleri en çok oy alan'],
      writer: ['Söz Ustası', 'Yazdıkları en çok beğenilen'],
      poser: ['Poz Canavarı', 'Selfie\'leri en çok oy alan'],
      sly: ['Sinsi Kalem', '"Kim yazdı?"da herkesi en çok yanıltan'],
      sync: ['Ortak Akıl', 'Masayla en çok aynı düşünen']
    }
  },
  rather: [
    ['🏖️ Deniz tatili', '🏔️ Dağ tatili'], ['🦸 Uçabilmek', '👻 Görünmez olmak'], ['🍕 Ömür boyu pizza', '🍔 Ömür boyu hamburger'],
    ['🌅 Erken kalkmak', '🌙 Geç yatmak'], ['🐶 Köpek', '🐱 Kedi'], ['📚 Kitabı okumak', '🎬 Filmini izlemek'],
    ['⏪ Geçmişe gitmek', '⏩ Geleceğe gitmek'], ['🏙️ Büyük şehirde yaşamak', '🌾 Köyde yaşamak'], ['🎤 Herkesin önünde şarkı söylemek', '💃 Herkesin önünde dans etmek'],
    ['☕ Çay', '☕ Kahve'], ['🧥 Hep kış', '🩳 Hep yaz'], ['📵 Bir ay telefonsuz', '🍫 Bir ay tatlısız'],
    ['🐉 Ejderhan olsun', '🦄 Tek boynuzlu atın olsun'], ['🤐 Hiç konuşamamak', '🙉 Hiç duyamamak'], ['🚀 Uzaya gitmek', '🌊 Okyanusun dibine inmek'],
    ['🧠 Çok zeki olmak', '😂 Çok komik olmak'], ['🏰 Şatoda yaşamak', '🛥️ Yatta yaşamak'], ['🎁 Sürpriz parti', '🗓️ Planlı kutlama'],
    ['🍋 Ekşi', '🌶️ Acı'], ['🏃 Her yere koşarak gitmek', '🐢 Her yere yavaş gitmek']
  ],
  picture: [
    g('{name} bir hayvan olsa hangisi olurdu?', '🦁', '🐢', '🦊', '🐧', '🐬', '🦥'),
    g('{name}\'ın sabah hâli hangisi?', '😴', '🤩', '😡', '🧟', '☕', '🏃'),
    g('{name}\'ın ruh hâlini en iyi hangi hava anlatır?', '☀️', '🌧️', '⛈️', '🌈', '❄️', '🌪️'),
    g('{name} bir yemek olsa hangisi?', '🍕', '🥗', '🌶️', '🍰', '🍜', '🥨'),
    g('{name}\'ın süper gücü hangisi olurdu?', '⚡', '🔥', '❄️', '🧲', '🌀', '💤'),
    g('{name} bir araç olsa hangisi?', '🚀', '🚲', '🚜', '🛵', '🚂', '🛸'),
    g('{name}\'ın evi neye benzer?', '🏰', '⛺', '🏚️', '🏢', '🛖', '🏝️'),
    g('{name}\'ın kafasının içi şu an neye benziyor?', '🎢', '🎪', '📚', '🌌', '🍭', '🐝'),
    g('{name} bir müzik aleti olsa?', '🥁', '🎻', '🎺', '🎸', '🪗', '🎹'),
    g('{name}\'ın hafta sonu planı?', '🛋️', '🎉', '🥾', '🎮', '🛍️', '📺'),
    g('{name} bir bitki olsa?', '🌵', '🌻', '🌹', '🍄', '🌴', '🌱'),
    g('{name}\'ın gizli korkusu?', '🕷️', '🤡', '🦈', '🌑', '🎤', '📞')
  ],
  truth: [
    '{name} hiç bir sınavdan kopya çekti mi?', '{name} hiç yemeği yakıp çöpe attı mı?', '{name} hiç birinin doğum gününü unuttu mu?',
    '{name} hiç ayna karşısında konuşma provası yaptı mı?', '{name} hiç yanlış kişiye mesaj attı mı?', '{name} hiç bir filmde ağladı mı?',
    '{name} hiç sahnede şarkı söyledi mi?', '{name} hiç kaybolup yardım istedi mi?', '{name} hiç dizinin sonunu başkasından öğrendi mi?',
    '{name} hiç alarmı ertelemekten işe/okula geç kaldı mı?', '{name} hiç kendi kendine yüksek sesle konuştu mu?', '{name} hiç bir hayvandan korkup kaçtı mı?',
    '{name} hiç birine yalandan "çok güzel olmuş" dedi mi?', '{name} hiç gece yarısı buzdolabına baskın yaptı mı?', '{name} hiç bir kitabı sonuna kadar okumadan okudum dedi mi?',
    '{name} hiç dans yarışmasına katıldı mı?'
  ],
  scale: [
    '{name} dans yeteneğine 10 üzerinden kaç verir?', '{name} yemek yapma becerisine 10 üzerinden kaç verir?', '{name} ne kadar dakik? (1-10)',
    '{name} korku filmlerine ne kadar dayanıklı? (1-10)', '{name} ne kadar dağınık? (1-10)', '{name} sabahları ne kadar enerjik? (1-10)',
    '{name} şarkı söyleme yeteneğine kaç verir? (1-10)', '{name} ne kadar rekabetçi? (1-10)', '{name} ne kadar romantik? (1-10)',
    '{name} sabır seviyesine kaç verir? (1-10)', '{name} telefonuna ne kadar bağımlı? (1-10)', '{name} ne kadar maceracı? (1-10)'
  ],
  write: [
    'Çocukken büyüyünce ne olmak isterdin?', 'Hayatının filminin adı ne olurdu?', 'En garip yemek kombinasyonun nedir?',
    'Issız adaya yanına alacağın tek şey?', 'Seni en çok güldüren kelime?', 'Gizli yeteneğin nedir?',
    'İlk kez yaptığın en saçma şey neydi?', 'Bir gün görünmez olsan ilk ne yaparsın?', 'En sevdiğin uydurma kelime?',
    'Bir süper kahraman olsan adın ne olurdu?', 'Telefonunda en son aradığın şey neydi? (dürüst ol!)', 'En unutulmaz tatil anın tek cümleyle?'
  ],
  caption: [
    '{name} bu fotoğrafta aslında ne düşünüyor?', 'Bu fotoğraf bir dergi kapağı olsa başlık ne olurdu?', '{name} bu fotoğrafı hangi açıklamayla paylaşır?',
    'Bu fotoğrafın arkasındaki hikâye ne?', '{name} şu an tam olarak ne söylüyor?', 'Bu fotoğraf bir filmin afişi olsa filmin adı ne olurdu?'
  ],
  mimic: ['😱', '😍', '🤔', '😤', '🥺', '😎', '🤪', '😴', '🤢', '🤯', '😇', '🥶'],
  finals: [
    'Bu portreyi bir korsan kaptana dönüştür!',
    'Bu kişiyi bir süper kahramana dönüştür!',
    'Bu yüzü bir rock yıldızına dönüştür!',
    'Bu kişiyi bir kraliyet portresine dönüştür!',
    'Bu yüzü 100 yaşına getir!',
    'Bu kişiyi bir orman canavarına dönüştür!'
  ]
};
})();
