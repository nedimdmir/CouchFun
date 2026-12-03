// Turkish prompt bank. {name} is replaced with the round's focus player; "{name}'ın" gets the right
// genitive suffix (Ayşe'nin, Mert'in). Use no other suffix directly after {name}.
// draw prompts are always drawn ON the focus player's photo, so they must be about their face/look.
// Wrapped in a function so helper names don't clash when the Worker build concatenates files.
export const TR = (() => {
const T = (id, name, emoji, color, blurb, who, guess, word, draw, selfie) =>
  ({ id, name, emoji, color, blurb, who, guess, word, draw, selfie });
const g = (q, ...o) => ({ q, o });
const B = {
  themes: [
    T('party', 'Ev Partisi', '🎉', '#ff5d8f', 'Müzik açık, kapı çalıyor, herkes biraz fazla heyecanlı.',
      [
        'Partiye en geç kim gelir?',
        'Dans pistini ilk kim açar?',
        'Partide bütün gece mutfakta takılan kim?',
        'Gece yarısı herkese karaoke yaptıran kim?',
        'Partiden kimseye söylemeden sessizce kaçan kim?',
        'Ertesi gün partinin bütün dedikodusunu bilen kim?',
        'Ev sahibinin kedisiyle bütün gece sohbet eden kim?'
      ],
      [
        g('{name} partide en çok nerede bulunur?', '💃 Dans pistinde', '🍕 Yiyeceklerin başında', '🛋️ Köşedeki koltukta', '🎤 Mikrofonun başında'),
        g('{name} bir partiye eli boş gitmez. Ne götürür?', '🍰 Ev yapımı tatlı', '🥤 Kocaman bir kola', '🎲 Kutu oyunu', '🙈 Aslında eli boş gider'),
        g('Parti bitince {name} ne yapar?', '🧹 Toplamaya yardım eder', '🍽️ Artan yemekleri paketler', '😴 Kanepede uyuyakalır', '🏃 Çoktan gitmiştir')
      ],
      ['{name}\'ın parti davetiyesinde ne yazardı?', '{name} bir DJ olsa sahne adı ne olurdu?'],
      ['{name}\'ın başına parti şapkası tak, yüzüne en çılgın parti makyajını çiz!', '{name} sabaha kadar dans etti. Sabahki hâlini yüzüne çiz!'],
      ['En sevdiğin şarkı çalmaya başladı! O anki yüzün.', 'Pastanın yere düştüğünü görmüş birinin yüzünü yap!']
    ),
    T('holiday', 'Tatil Köyü', '🏖️', '#2ec4b6', 'Her şey dahil, güneş tepede, havuz başında şezlong savaşı.',
      [
        'Sabah 6\'da havluyla şezlong kapan kim?',
        'Açık büfede tabağını tepeleme dolduran kim?',
        'Tatilde bile iş telefonlarına cevap veren kim?',
        'Animasyon ekibiyle sahneye çıkan kim?',
        'Pasaportunu ya da bavulunu kaybedecek kişi kim?',
        'Güneş kremini unutup ıstakoza dönen kim?',
        'Tatilin her anını fotoğraflayan kim?'
      ],
      [
        g('{name} otele varınca ilk ne yapar?', '🏊 Havuza atlar', '🍹 Bara gider', '😴 Odaya girip uyur', '📸 Odanın fotoğrafını çeker'),
        g('{name} hangi tatili seçer?', '🏝️ Sessiz bir ada', '🏙️ Kalabalık bir şehir', '🏔️ Karlı bir dağ evi', '🚢 Gemi turu'),
        g('{name} bavula mutlaka ne koyar?', '👗 Her gün için ayrı kıyafet', '📚 Bir kitap', '🍫 Atıştırmalık', '🔌 Bütün şarj aletleri')
      ],
      ['{name} tatil fotoğrafının altına ne yazar?', '{name} bir otel açsa adı ne olurdu?'],
      ['{name} güneşte uyuyakaldı! Yüzüne güneş yanığını ve gözlük izini çiz!', '{name}\'ın başına hasır şapka, gözüne güneş gözlüğü çiz!'],
      ['Uçağın rötar yaptığını duyduğun an.', 'Dondurman yere düştü! O anı canlandır.']
    ),
    T('camp', 'Kamp Ateşi', '🏕️', '#f4a261', 'Çadırlar kuruldu, ateş yandı, ormandan garip sesler geliyor.',
      [
        'Ormandaki sesten ilk korkan kim?',
        'Çadırı kurmayı bilen tek kişi kim?',
        'Kamp ateşinde en korkunç hikâyeyi anlatan kim?',
        'Gece tuvalete gitmek için birini uyandıran kim?',
        'Haritayı yanlış okuyup herkesi kaybeden kim?',
        'Zombi istilasında en uzun hayatta kalacak kişi kim?',
        'Kampa saç kurutma makinesi getiren kim?'
      ],
      [
        g('{name} kampa ne kadar hazırlıklı gelir?', '🎒 Her şey tam', '🔦 Sadece el feneri', '🍫 Sadece yiyecek', '🙈 Hiç hazırlıksız'),
        g('{name} ormanda bir ayı görse ne yapar?', '🏃 Koşar', '🧘 Sakin kalır', '📸 Fotoğrafını çeker', '😱 Bayılır'),
        g('{name} kamp ateşinde ne pişirir?', '🌭 Sosis', '🍡 Marşmelov', '🥔 Közde patates', '🔥 Ne koysa yakar')
      ],
      ['{name} ormanda kaybolsa ağaca hangi notu bırakır?', '{name} hakkında anlatılan kamp efsanesinin adı ne olurdu?'],
      ['{name} üç gün ormanda kaldı! Yüzüne sakal, yaprak ve çamur çiz!', '{name} kamp ateşinde korku hikâyesi dinliyor. Yüzüne korkuyu çiz!'],
      ['Çadırının içinde örümcek gördün! O yüz.', 'Korku hikâyesinin en heyecanlı yerini dinleyen yüzünü yap!']
    ),
    T('office', 'Ofis Hayatı', '💼', '#5e60ce', 'Pazartesi sabahı, toplantı beş dakika önce başladı.',
      [
        'Toplantıya en geç kim gelir?',
        'Mutfaktaki kekin son dilimini kim yer?',
        'Patronla en iyi geçinen kim olurdu?',
        '"Herkese yanıtla" tuşuna yanlışlıkla kim basar?',
        'Masasında beş boş kahve bardağı biriken kim?',
        'Bir gün şirketin patronu olacak kişi kim?',
        'Toplantıda kamerası açık uyuyakalan kim?'
      ],
      [
        g('{name} uzun bir toplantıda ne yapar?', '📝 Not alır', '😴 Gözü açık uyur', '🗣️ Herkesten çok konuşur', '📱 Gizlice telefona bakar'),
        g('{name} piyangoyu tutturursa ertesi gün işe ne der?', '👋 Hemen istifa eder', '🤫 Kimseye söylemeden çalışmaya devam eder', '🎉 Herkese kahvaltı ısmarlar', '🏢 Şirketi satın alır'),
        g('{name} hangi işte en başarılı olurdu?', '🎤 Şarkıcı', '👨‍🍳 Aşçı', '🕵️ Gizli ajan', '👩‍🏫 Öğretmen')
      ],
      ['{name} işten ayrılırken atacağı veda mesajının konusu ne olur?', '{name}\'ın kartvizitinde hangi unvan yazmalı?'],
      ['{name}\'ın yüzüne 12 saatlik toplantının yorgunluğunu çiz!', '{name}\'ın fotoğrafını ciddi bir CEO portresine çevir: kravat, gözlük, bıyık!'],
      ['Pazartesi sabahı alarm çaldığında yüzün.', 'Maaşına zam geldiğini öğrendin! Yüzünü göster.']
    ),
    T('wedding', 'Düğün Salonu', '💍', '#e76f51', 'Halay başladı, pasta kesilecek, teyzeler her şeyi izliyor.',
      [
        'Halayın başını kim çeker?',
        'Düğünde en çok ağlayan kim olur?',
        'Gelinle damattan daha şık giyinen kim?',
        'Yemek gelmeden önce bütün çerezi bitiren kim?',
        'Teyzelerin "sıra sende" dediği kişi kim?',
        'Mikrofonu kapıp uzun bir konuşma yapan kim?',
        'Gelin buketini kapmak için herkesi iten kim?'
      ],
      [
        g('{name} düğüne hangi hediyeyi götürür?', '💰 Zarf', '🥘 Tencere seti', '🖼️ Tablo', '🎁 Son dakikada alınmış bir şey'),
        g('{name} düğünde nerede olur?', '💃 Pistte', '🍰 Pastanın yanında', '📸 Fotoğrafçının peşinde', '🪑 Masada sohbette'),
        g('{name}\'ın hayalindeki düğün nasıl?', '🏰 Şatoda', '🏖️ Sahilde', '🏡 Bahçede', '🏛️ Sade bir nikâh')
      ],
      ['{name} gelinle damada nasıl bir tebrik kartı yazar?', '{name}\'ın düğününde ilk dans şarkısı ne olurdu?'],
      ['{name}\'ın fotoğrafına duvak ya da papyon çiz, düğüne hazırla!', '{name} pastanın içine düştü! Yüzüne her yere bulaşmış kremayı çiz!'],
      ['Gelin buketi tam sana doğru uçuyor! O an.', 'Düğün fotoğrafçısına en ciddi pozunu ver!']
    ),
    T('haunted', 'Perili Konak', '👻', '#8338ec', 'Kapılar gıcırdıyor, ışıklar titriyor, bir de bu soğuk rüzgâr...',
      [
        'Korku filminde ilk ölen kim olurdu?',
        'Perili konağa ilk giren kim olur?',
        '"Duydunuz mu?" diye herkesi korkutan kim?',
        'Hayaletle arkadaş olacak kişi kim?',
        'Korkudan kaçarken herkesi geride bırakan kim?',
        'Hayaletlere bile şaka yapan kim?',
        'Işıklar sönünce en yüksek sesle çığlık atan kim?'
      ],
      [
        g('{name} hangi canavar olurdu?', '🧛 Vampir', '🧟 Zombi', '🐺 Kurt adam', '👻 Hayalet'),
        g('{name} gece garip bir ses duysa ne yapar?', '🔦 Gidip bakar', '🛏️ Yorganın altına saklanır', '📞 Birini arar', '😴 Uyumaya devam eder'),
        g('{name} perili konakta nereye saklanır?', '🍷 Mahzene', '📚 Kütüphaneye', '🍳 Mutfağa', '🚪 Dolabın içine')
      ],
      ['{name} hayalet olsa konakta yaşayanlara hangi notu bırakırdı?', '{name}\'ın başrolde olduğu korku filminin adı ne olurdu?'],
      ['{name}\'ın yüzünü vampire çevir: sivri dişler, solgun ten, pelerin!', '{name} az önce bir hayalet gördü! Yüzüne dehşeti çiz!'],
      ['Arkanda biri var! Döndüğünde yaptığın yüz.', 'Korku filminin en korkunç sahnesinde yüzün.']
    ),
    T('space', 'Uzay Gemisi', '🚀', '#3a86ff', 'Ekip Mars\'a gidiyor. Yakıt az, atıştırmalık daha da az.',
      [
        'Uzay gemisinin kaptanı kim olmalı?',
        'Uzaylılarla ilk konuşacak kişi kim?',
        'Yanlış düğmeye basıp gemiyi ters çevirecek kişi kim?',
        'Uzayda Dünya\'yı en çok özleyecek kişi kim?',
        'Aramızda gizlice uzaylı olan kim?',
        'Yerçekimsiz ortamda en çok eğlenen kim?',
        'Bütün uzay yemeğini ilk günden bitiren kim?'
      ],
      [
        g('{name} uzaya yanında ne götürür?', '🧸 Oyuncak ayısını', '🎮 Oyun konsolunu', '🌱 Bir saksı çiçeği', '🍕 Bir kutu pizza'),
        g('{name} gemide hangi görevi alır?', '👩‍✈️ Pilot', '🔧 Tamirci', '👨‍🍳 Aşçı', '😴 Uyuyan yolcu'),
        g('{name} bir uzaylıyla karşılaşınca ne yapar?', '👋 El sallar', '🏃 Kaçar', '🤝 Anlaşma yapar', '🤳 Selfie çeker')
      ],
      ['{name} Mars\'tan Dünya\'ya ilk mesaj olarak ne yazar?', '{name}\'ın keşfettiği gezegenin adı ne olurdu?'],
      ['{name}\'ın başına astronot kaskı çiz!', '{name}\'ın fotoğrafını uzaylıya çevir: antenler, ekstra gözler, yeşil ten!'],
      ['Yerçekimi bir anda kayboldu! Yüzün.', 'Pencereden ilk kez Dünya\'yı gördün. O an!']
    ),
    T('dinner', 'Aile Sofrası', '🍽️', '#ffbe0b', 'Bayram sofrası kuruldu, herkes geldi, sorular başlamak üzere.',
      [
        'Sofraya en son kim oturur?',
        'Tatlıya ilk kim saldırır?',
        'Bulaşıklardan kaçmanın bir yolunu bulan kim?',
        'Akrabaların en çok soru sorduğu kişi kim?',
        'Sofrada en uzun hikâyeyi anlatan kim?',
        'Yemekten sonra ilk uyuyakalan kim?',
        'Herkese "bir tabak daha al" diye ısrar eden kim?'
      ],
      [
        g('{name} sofrada ilk neye uzanır?', '🥗 Salataya', '🍖 Ete', '🍰 Tatlıya', '🥖 Ekmeğe'),
        g('{name} bir yemek olsa ne olurdu?', '🌶️ Acılı kebap', '🍝 Makarna', '🍲 Mercimek çorbası', '🍫 Çikolatalı sufle'),
        g('{name} bayram ziyaretinde ne yapar?', '😂 Herkesi güldürür', '🍬 Şekerleri toplar', '📱 Telefona gömülür', '🙋 Çay servisi yapar')
      ],
      ['{name}\'ın gizli tarifinin adı ne olurdu?', '{name} sofrada kalkıp konuşma yapsa ilk cümlesi ne olurdu?'],
      ['{name} az önce acı biber yedi! Yüzüne kızarıklığı ve gözyaşlarını çiz!', '{name}\'ın fotoğrafını bayram ziyaretine hazırla: taranmış saç, bayramlık kıyafet!'],
      ['Teyzen "ne zaman evleniyorsun?" diye sordu. Yüzün.', 'Yemeğin tuzsuz olduğunu söyleyemeyen birinin yüzünü yap!']
    ),
    T('school', 'Okul Günleri', '🎒', '#06d6a0', 'Zil çaldı, öğretmen içeri girdi, sınav kâğıtları dağıtılıyor.',
      [
        'Sınıfın palyaçosu kim olurdu?',
        'Ödevini her zaman son gece yapan kim?',
        'Öğretmenin gözdesi kim olurdu?',
        'Okul gezisinde kaybolan kim?',
        'Kopya çekerken yakalanacak kişi kim?',
        'Bir gün okul müdürü olacak kişi kim?',
        'Teneffüs zili çalınca ilk dışarı fırlayan kim?'
      ],
      [
        g('{name} en çok hangi dersi severdi?', '🎨 Resim', '⚽ Beden eğitimi', '🔢 Matematik', '🍔 Teneffüs'),
        g('{name} okul fotoğrafında nasıl çıkar?', '😁 Kocaman gülümser', '😑 Gözleri kapalı', '🤪 Surat yapar', '😎 Havalı poz verir'),
        g('{name} sınıfta nerede otururdu?', '🙋 En önde', '🪟 Cam kenarında', '🔙 En arkada', '🚪 Kapıya en yakın yerde')
      ],
      ['Öğretmen {name}\'ın karnesine ne not yazardı?', '{name} bir okul kursa adı ne olurdu?'],
      ['{name}\'ın başına mezuniyet kepi tak, yüzüne gurur çiz!', '{name} sınav gecesi hiç uyumadı! Yüzüne uykusuzluğu çiz!'],
      ['Sınavda hiç bilmediğin bir soru gördüğün an.', 'Öğretmen "sınav kâğıtlarınızı okudum" dediği an.']
    ),
    T('roadtrip', 'Yol Macerası', '🚐', '#ff9f1c', 'Bagaj dolu, depo dolu, navigasyon kendi bildiğini okuyor.',
      [
        'Arabada müziği kim kontrol eder?',
        'Her mola yerinde durmak isteyen kim?',
        'Yolculukta ilk uyuyakalan kim?',
        '"Daha ne kadar var?" diye sürekli soran kim?',
        'Yanlış yola sapıp "kestirme" diyen kim?',
        'Bütün atıştırmalıkları ilk saatte bitiren kim?',
        'Navigasyonla tartışan kim?'
      ],
      [
        g('{name} arabada hangi koltuğu seçer?', '🚗 Şoför koltuğunu', '🗺️ Ön koltuğu, yol gösterir', '😴 Arka koltuğu, uyur', '🎧 Fark etmez, kulaklık takar'),
        g('{name} yolda hangi müziği açar?', '🎤 Arabesk', '🎸 Rock', '🎧 Pop', '📻 Radyo ne çalarsa'),
        g('{name} mola yerinde ne alır?', '🥯 Simit', '☕ Kahve', '🍫 Çikolata', '🧲 Hatıra magneti')
      ],
      ['{name}\'ın yol macerasını anlatan belgeselin adı ne olurdu?', '{name} arabanın arka camına hangi yazıyı yapıştırır?'],
      ['{name} 12 saatlik yolculuktan yeni indi! Yüzüne yorgunluğu ve dağılmış saçları çiz!', '{name}\'ın yüzüne güneş gözlüğü çiz, saçlarını rüzgârda uçuştur!'],
      ['Navigasyon "rota yeniden hesaplanıyor" dediğinde yüzün.', 'Mola yerinde arabanın sensiz gittiğini fark ettin!']
    )
  ],
  ui: {
    rather: "{name} hangisini seçerdi?",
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
    ["⏪ Geçmişi değiştirebilmek","🔮 Geleceği görebilmek"],
    ["🗣️ Dünyadaki bütün dilleri konuşmak","🐾 Hayvanlarla konuşabilmek"],
    ["🏝️ Bir ay ıssız adada tek başına kalmak","🏠 Bir ay 10 kişiyle aynı evde kalmak"],
    ["🎤 Ünlü bir şarkıcı olmak","🎬 Ünlü bir oyuncu olmak"],
    ["🧠 Her şeyi hatırlamak","🧽 İstenen her şeyi unutabilmek"],
    ["⏰ Her yere 20 dakika erken gitmek","🏃 Her yere 20 dakika geç kalmak"],
    ["📱 Telefon galerisinin herkese açılması","💬 Mesaj geçmişinin herkese açılması"],
    ["🌍 Her yıl başka bir ülkede yaşamak","🏡 Ömür boyu aynı şehirde yaşamak"],
    ["😂 Herkesin önünde kahkaha krizine girmek","😭 Herkesin önünde ağlamaya başlamak"],
    ["🦸 Gizli bir süper kahraman olmak","🌟 Herkesin tanıdığı bir ünlü olmak"],
    ["✨ Işınlanabilmek","⏸️ Zamanı durdurabilmek"],
    ["🙊 Hiç yalan söyleyememek","🕵️ Her yalanı anında anlamak"],
    ["🎂 Doğum gününü herkesin unutması","🎉 Her yıl istemediği bir sürpriz parti"],
    ["👕 Ömür boyu tek bir kıyafet giymek","🍝 Ömür boyu tek bir yemek yemek"],
    ["🏆 Kazanmak ama sevilmemek","🤝 Kaybetmek ama sevilmek"],
    ["🦖 Dinozorlar çağına gitmek","🤖 Robotlar çağına gitmek"],
    ["🍳 Ömür boyu hep yemek yapmak","🧽 Ömür boyu hep bulaşık yıkamak"],
    ["📵 Bir ay telefonsuz kalmak","🍬 Bir yıl tatlısız kalmak"],
    ["🎤 Kalabalığın önünde şarkı söylemek","💃 Kalabalığın önünde dans etmek"],
    ["🧳 Her tatilde bavulu kaybetmek","✈️ Her tatilde uçağı kaçırmak"],
    ["🏔️ Everest'e tırmanmak","⛵ Okyanusu yelkenliyle geçmek"],
    ["🐶 Köpeklerin ne düşündüğünü duymak","🐱 Kedilerin ne düşündüğünü duymak"],
    ["🎢 Her gün yeni bir macera","🛋️ Her gün evde huzurlu bir gün"],
    ["📞 Sadece telefonda konuşmak","💬 Sadece mesajlaşmak"]
  ],
  sketch: [
    "{name}'ın hayalindeki evi çiz!",
    "{name}'ın evcil hayvanı olsa nasıl görünürdü? Çiz!",
    "{name}'ın süper kahraman logosunu çiz!",
    "{name}'ın en sevdiği yemeği çiz!",
    "{name}'ın hayalindeki arabayı çiz!",
    "{name}'ın en büyük korkusunu çiz!",
    "{name} ıssız bir adaya düştü. Yanında ne var? Çiz!",
    "{name}'ın hayalindeki tatil yerini çiz!",
    "{name}'ın hayalindeki doğum günü pastasını çiz!",
    "{name}'ın en sevdiği hobisini çiz!"
  ],
  picture: [
    g('{name} bir hayvan olsa hangisi olurdu?', '🦁', '🐢', '🦊', '🐧', '🐬', '🦥'),
    g('{name}\'ın sabah hâli hangisi?', '😴', '🤩', '😡', '🧟', '☕', '🏃'),
    g('{name}\'ın bugünkü ruh hâli hangi hava?', '☀️', '🌧️', '⛈️', '🌈', '❄️', '🌪️'),
    g('{name} bir yemek olsa hangisi olurdu?', '🍕', '🥗', '🌶️', '🍰', '🍜', '🥨'),
    g('{name}\'ın süper gücü hangisi olurdu?', '⚡', '🔥', '❄️', '🧲', '🌀', '💤'),
    g('{name} bir taşıt olsa hangisi olurdu?', '🚀', '🚲', '🚜', '🛵', '🚂', '🛸'),
    g('{name}\'ın hayalindeki ev hangisi?', '🏰', '⛺', '🏡', '🏢', '🛖', '🏝️'),
    g('{name}\'ın en sevdiği mevsim hangisi?', '🌸', '☀️', '🍂', '❄️', '🌧️', '🌈'),
    g('{name} bir müzik aleti olsa hangisi olurdu?', '🥁', '🎻', '🎺', '🎸', '🪗', '🎹'),
    g('{name}\'ın ideal hafta sonu hangisi?', '🛋️', '🎉', '🥾', '🎮', '🛍️', '📺'),
    g('{name} bir bitki olsa hangisi olurdu?', '🌵', '🌻', '🌹', '🍄', '🌴', '🌱'),
    g('{name}\'ın en büyük korkusu hangisi?', '🕷️', '🤡', '🦈', '🌑', '🎤', '📞')
  ],
  truth: [
    '{name} hiç sınavda kopya çekti mi?', '{name} hiç yemeği yakıp çöpe attı mı?', '{name} hiç birinin doğum gününü unuttu mu?',
    '{name} hiç aynanın karşısında konuşma provası yaptı mı?', '{name} hiç yanlış kişiye mesaj attı mı?', '{name} hiç bir filmde ağladı mı?',
    '{name} hiç sahnede şarkı söyledi mi?', '{name} hiç kaybolup yol sordu mu?', '{name} hiç bir dizinin sonunu başkasından öğrendi mi?',
    '{name} hiç alarmı erteleye erteleye geç kaldı mı?', '{name} hiç kendi kendine yüksek sesle konuştu mu?', '{name} hiç bir hayvandan korkup kaçtı mı?',
    '{name} hiç beğenmediği bir hediyeye "çok güzelmiş" dedi mi?', '{name} hiç gece yarısı buzdolabına baskın yaptı mı?', '{name} hiç okumadığı bir kitabı okudum dedi mi?',
    '{name} hiç bir dans yarışmasına katıldı mı?'
  ],
  scale: [
    '{name} dans yeteneğine 10 üzerinden kaç verir?', '{name} yemek yapma becerisine 10 üzerinden kaç verir?', '{name} ne kadar dakiktir? (1-10)',
    '{name} korku filmlerine ne kadar dayanıklıdır? (1-10)', '{name} ne kadar dağınıktır? (1-10)', '{name} sabahları ne kadar enerjiktir? (1-10)',
    '{name} şarkı söyleme yeteneğine 10 üzerinden kaç verir?', '{name} ne kadar rekabetçidir? (1-10)', '{name} ne kadar romantiktir? (1-10)',
    '{name} sabrına 10 üzerinden kaç verir?', '{name} telefonuna ne kadar bağımlıdır? (1-10)', '{name} ne kadar maceraperesttir? (1-10)'
  ],
  write: [
    'Çocukken büyüyünce ne olmak isterdin?', 'Hayatının filminin adı ne olurdu?', 'En garip yemek kombinasyonun ne?',
    'Issız bir adaya götüreceğin tek şey ne?', 'Gizli yeteneğin ne?', 'Bir gün görünmez olsan ilk ne yaparsın?',
    'Bir süper kahraman olsan adın ne olurdu?', 'En son ne için çok güldün?', 'En unutulmaz tatil anını tek cümleyle anlat.',
    'Hayatında yediğin en tuhaf şey neydi?', 'Bir günlüğüne kim olmak isterdin?', 'Sahip olduğun en saçma eşya ne?'
  ],
  caption: [
    '{name} bu fotoğrafta aslında ne düşünüyor?', 'Bu fotoğraf bir dergi kapağı olsa manşet ne olurdu?', '{name} bu fotoğrafı hangi açıklamayla paylaşır?',
    'Bu fotoğrafın arkasındaki hikâye ne?', '{name} şu an tam olarak ne söylüyor?', 'Bu fotoğraf bir film afişi olsa filmin adı ne olurdu?'
  ],
  mimic: ['😱', '😍', '🤔', '😤', '🥺', '😎', '🤪', '😴', '🤢', '🤯', '😇', '🥶'],
  finals: [
    'Bu portreyi bir korsan kaptana dönüştür!',
    'Bu kişiyi bir süper kahramana dönüştür!',
    'Bu yüzü bir rock yıldızına dönüştür!',
    'Bu kişiyi bir kral ya da kraliçeye dönüştür!',
    'Bu yüzü 100 yaşına getir!',
    'Bu kişiyi bir orman canavarına dönüştür!'
  ]
};
// More prompts: extra "who" per theme, two extra themes, and longer shared pools.
const more = {
  party: ['Komşular şikâyete gelince kapıyı kim açar?', 'Partide yeni biriyle en çabuk arkadaş olan kim?', 'Fotoğraflarda hep gözü kapalı çıkan kim?'],
  holiday: ['Havuza en çok "bomba" atlayışı yapan kim?', 'Tatil dönüşü herkese hediye getiren kim?', 'Tatilde bile sabah erkenden spor yapan kim?'],
  camp: ['Kamp malzemelerini taşımaktan kaçan kim?', 'Yıldızlara bakıp derin sohbetlere dalan kim?', 'Sabah herkesi kahveyle uyandıran kim?'],
  office: ['Doğum günü pastası için herkesten para toplayan kim?', 'Bilgisayar bozulunca herkesin çağırdığı kişi kim?', 'Cuma öğleden sonra ortadan kaybolan kim?'],
  wedding: ['Damadı ya da gelini utandıracak anıyı anlatan kim?', 'Davetli olmadığı hâlde düğüne gelen kim?', 'Bütün düğün fotoğraflarına bir şekilde giren kim?'],
  haunted: ['Hayaleti görünce "merhaba" diyecek kişi kim?', 'Perili evi ucuz diye satın almayı düşünen kim?', 'Herkes korkarken mutfakta yemek arayan kim?'],
  space: ['Uzayda bile Wi-Fi şifresini soran kim?', 'Mars\'ta ilk restoranı açacak kişi kim?', 'Kapsülde horlayıp kimseyi uyutmayan kim?'],
  dinner: ['Yemeklerin fotoğrafını çekmeden kimseyi yedirmeyen kim?', 'Bütün aile dedikodusunu bilen kim?', 'Artan yemekleri götürmek için yanında saklama kabı getiren kim?'],
  school: ['Sınıf başkanı seçilecek kişi kim?', 'Herkesin ödevini kopyaladığı kişi kim?', 'Öğretmenle tartışmayı göze alan kim?'],
  roadtrip: ['Her manzarada fotoğraf için arabayı durduran kim?', 'Depo boşalırken "daha gider" diyen kim?', 'Arabada en yüksek sesle şarkı söyleyen kim?']
};
for (const t of B.themes) t.who.push(...(more[t.id] || []));
B.themes.push(
  T('gym', 'Spor Salonu', '🏋️', '#ef476f', 'Ayna önünde pozlar, yerinde ağırlıklar ve kimsenin sevmediği bacak günü.',
    ['Spor salonuna yazılıp bir kez giden kim?', 'Aynada kendi fotoğrafını çeken kim?', 'Antrenmandan sonra hamburger yiyen kim?', 'Herkese protein tozu öneren kim?', 'Koşu bandında dizi izleyen kim?', 'Bir ay içinde maraton koşmaya karar veren kim?', 'Ağırlığı yere bırakırken en çok ses çıkaran kim?', 'Isınmadan antrenmana başlayıp sakatlanan kim?', 'Spor kıyafeti alıp hiç giymeyen kim?'],
    [
      g('{name} spor salonunda en çok ne yapar?', '🏋️ Ağırlık kaldırır', '🏃 Koşu bandına çıkar', '🧘 Esneme yapar', '📱 Telefona bakar'),
      g('{name} hangi sporda en iyi olurdu?', '⚽ Futbol', '🏊 Yüzme', '🏀 Basketbol', '♟️ Satranç'),
      g('{name} antrenmandan sonra ne yer?', '🥗 Salata', '🍗 Tavuk ve pilav', '🍔 Hamburger', '🍫 "Hak ettim" deyip çikolata')
    ],
    ['{name}\'ın spor motivasyon sözü ne olurdu?', '{name} bir spor markası kursa adı ne olurdu?'],
    ['{name}\'ın yüzüne ter damlaları çiz, onu bir şampiyona çevir!', '{name}\'ın başına ter bandı tak, boynuna altın madalya as!'],
    ['En ağır ağırlığı kaldırıyormuş gibi yüzünü göster!', 'Bacak gününden sonra merdiven çıkarken yüzün.']
  ),
  T('concert', 'Konser Gecesi', '🎸', '#9b5de5', 'Işıklar söndü, kalabalık bağırıyor, en sevilen şarkı birazdan başlayacak.',
    ['Konserde sahneye en yakın yere giden kim?', 'Bütün şarkıları ezbere bilen kim?', 'Konseri telefon ekranından izleyen kim?', 'Ertesi gün sesi kısılan kim?', 'Konserde arkadaşlarını kaybeden kim?', 'Sahneye çıkıp şarkı söylemek isteyecek kişi kim?', 'Konser biletini son dakikada alan kim?', 'Yavaş şarkıda telefon fenerini ilk yakan kim?', 'Konserden sonra grubun tişörtünü haftalarca giyen kim?'],
    [
      g('{name} konserde nerede olur?', '🤘 En önde', '🥤 İçecek kuyruğunda', '🪑 Arkada oturarak', '📸 Video çekerken'),
      g('{name} bir grupta olsa hangi rolde olurdu?', '🎤 Solist', '🎸 Gitarist', '🥁 Davulcu', '🎛️ Menajer'),
      g('{name} konser bitince ne yapar?', '🍔 Gece yemeğine gider', '🎤 Şarkıları söylemeye devam eder', '😴 Hemen eve gider', '📱 Bütün videoları paylaşır')
    ],
    ['{name}\'ın müzik grubunun adı ne olurdu?', '{name}\'ın ilk albümünün adı ne olurdu?'],
    ['{name}\'ın yüzünü rock yıldızına çevir: sahne makyajı, piercing, çılgın saç!', '{name}\'ın yüzüne konser ışıklarını ve parıltılı sahne makyajını çiz!'],
    ['En sevdiğin şarkı başladı! Kalabalığın içindeki yüzün.', 'Sahneye çağrıldın! O anki yüzün.']
  )
);
B.truth.push('{name} hiç okuduğu bir mesajı görmemiş gibi yaptı mı?', '{name} hiç yere düşen yemeği "beş saniye kuralı" deyip yedi mi?', '{name} hiç ünlü biriyle fotoğraf çektirdi mi?', '{name} hiç asansörde tek başına dans etti mi?');
B.scale.push('{name} ne kadar kıskançtır? (1-10)', '{name} dedikoduya ne kadar meraklıdır? (1-10)');
B.write.push('En kötü ilk buluşma hikâyeni tek cümleyle anlat.', 'Bir hayvan olsan ne olurdun?', 'Ölmeden önce mutlaka yapmak istediğin şey ne?');
B.caption.push('{name} bu yüzü hangi anda yapmış olabilir?', 'Bu fotoğraf bir reklamda kullanılsa neyin reklamı olurdu?');
B.mimic.push('🥳', '😬', '🤨', '😭');
return B;
})();
