// Theme zones and the prepared card bank, with every language side by side so translations stay aligned.
// {name} is the round's focus player and always appears in the nominative case: never attach a
// Turkish suffix to it (write "{name} için…", not "{name}'ın…").
// zone: null marks a general card that fits every zone.
// Wrapped in a function so helper names don't clash when the Worker build concatenates files.
export const CARDS = (() => {
const Z = (id, emoji, color, tr, en) => ({ id, emoji, color, tr: { name: tr[0], blurb: tr[1] }, en: { name: en[0], blurb: en[1] } });
const zones = [
  Z('hotel', '🏨', '#e76f51', ['Fransız Oteli', 'Kruvasan kokan lobi, minicik asansör, tatil aşkları ve odasını bulamayan misafirler.'],
    ['French Hotel', 'A lobby that smells of croissants, a tiny lift, holiday romances and guests who can\'t find their room.']),
  Z('camp', '🏕️', '#f4a261', ['Kamp Alanı', 'Çadırlar kuruldu, ateş yandı, ormandan gelen her ses biraz fazla yakın.'],
    ['Campsite', 'Tents up, fire lit, and every noise from the woods sounds a little too close.']),
  Z('school', '🎒', '#06d6a0', ['Okul', 'Zil çaldı, teneffüs kapıda, sıra altında hâlâ geçen yılın notları duruyor.'],
    ['School', 'The bell has rung, break time is coming and last year\'s notes are still under the desk.']),
  Z('party', '🎉', '#ff5d8f', ['Ev Partisi', 'Müzik açık, kapı çalıyor, mutfak her zamanki gibi en kalabalık oda.'],
    ['House Party', 'Music on, doorbell ringing, and the kitchen is the busiest room as usual.']),
  Z('road', '🚐', '#ff9f1c', ['Yol Macerası', 'Bagaj dolu, depo dolu, navigasyon kendi bildiğini okuyor.'],
    ['Road Trip', 'Boot packed, tank full, and the sat-nav has its own ideas.']),
  Z('office', '💼', '#5e60ce', ['Ofis', 'Pazartesi sabahı, kahve makinesinde kuyruk var, toplantı beş dakika önce başladı.'],
    ['Office', 'Monday morning, a queue at the coffee machine, and the meeting started five minutes ago.']),
  Z('kitchen', '🍽️', '#ffbe0b', ['Aile Sofrası', 'Sofra kuruldu, herkes geldi, tatlı fırında ve sorular başlamak üzere.'],
    ['Family Dinner', 'The table is set, everyone is here, dessert is in the oven and the questions are about to start.']),
  Z('haunted', '👻', '#8338ec', ['Perili Konak', 'Kapılar gıcırdıyor, ışıklar titriyor ve tavan arasından tuhaf sesler geliyor.'],
    ['Haunted Manor', 'Doors creak, lights flicker and strange sounds come from the attic.'])
];

const cards = [];
const add = (type, zone, list, extra = {}) => list.forEach((c, i) => cards.push({ id: `${type}-${zone || 'gen'}-${i + 1}`, type, zone, ...extra, ...c }));
const q = (tr, en, more = {}) => ({ tr, en, ...more });
const o = (q, ...opts) => ({ q, o: opts });

// ---------- 32 "Who would…?" cards: the group votes for the best fit ----------
add('who', 'hotel', [
  q('Otel asansöründe yanlış düğmeye basıp asansörü her katta durduran kim olur?', 'Who presses the wrong button and makes the hotel lift stop at every floor?'),
  q('Resepsiyonda "bonjour" demeyi abartıp opera gibi söyleyen kim olur?', 'Who overdoes it at reception and sings "bonjour" like an opera?'),
  q('Kahvaltı büfesinden çantasına gizlice kruvasan saklayan kim olur?', 'Who sneaks croissants from the breakfast buffet into their bag?'),
  q('Gece yarısı otel odasında herkese ilişki tavsiyesi veren kim olur?', 'Who ends up giving everyone relationship advice in the hotel room at midnight?')
]);
add('who', 'camp', [
  q('Kampa gelirken el fenerini unutup üç çeşit sos getiren kim olur?', 'Who forgets the torch but brings three kinds of sauce to camp?'),
  q('Talimatı okumadan çadır kurup sonunda çadırın içinde mahsur kalan kim olur?', 'Who pitches the tent without reading the instructions and ends up trapped inside it?'),
  q('Gece bir dal kırılınca "ayı!" diye herkesi uyandıran kim olur?', 'Who hears a twig snap at night and wakes everyone up shouting "bear!"?'),
  q('Islak odunla bile kamp ateşini yakmayı başaran kim olur?', 'Who manages to light the campfire even with damp wood?')
]);
add('who', 'school', [
  q('Teneffüs zili çalmadan çantasını toplayıp kapıda bekleyen kim olur?', 'Who packs their bag and waits by the door before the break bell rings?'),
  q('Ödevini unutan arkadaşına beş dakikada özet çıkaran kim olur?', 'Who writes a five-minute summary for a friend who forgot their homework?'),
  q('Okul gezisinde otobüsteki bütün şarkıları başlatan kim olur?', 'Who starts every single song on the school trip bus?'),
  q('Sınıf fotoğrafında tam deklanşör anında gözünü kırpan kim olur?', 'Who blinks at the exact moment the class photo is taken?')
]);
add('who', 'party', [
  q('Partide çalan her şarkı için "bunu ben açtım" diyen kim olur?', 'Who says "I put this on!" about every song at the party?'),
  q('Bütün gece ev sahibinin kedisiyle sohbet eden kim olur?', 'Who spends the whole night chatting with the host\'s cat?'),
  q('"Biraz uğrayacağım" deyip partiden en son çıkan kim olur?', 'Who says "I\'ll just pop in" and is the last to leave the party?'),
  q('Dökülen içeceği daha kimse fark etmeden temizleyen kim olur?', 'Who cleans up a spilled drink before anyone even notices?')
]);
add('who', 'road', [
  q('Navigasyonla tartışıp "ben kestirmeyi bilirim" diyen kim olur?', 'Who argues with the sat-nav because they "know a shortcut"?'),
  q('Her mola yerinde magnet alıp buzdolabını haritaya çeviren kim olur?', 'Who buys a magnet at every rest stop until their fridge becomes a map?'),
  q('Daha sokaktan çıkmadan atıştırmalıkların yarısını bitiren kim olur?', 'Who finishes half the snacks before the car has left the street?'),
  q('Lastik patlayınca videoya bakarak lastiği değiştiren kim olur?', 'Who changes a flat tyre by following a video?')
]);
add('who', 'office', [
  q('Toplantıda mikrofonu açık unutup evdeki sohbeti herkese dinleten kim olur?', 'Who leaves their mic on in a meeting and broadcasts a conversation at home?'),
  q('"Herkese yanıtla"ya basıp bütün şirkete tatil fotoğrafı gönderen kim olur?', 'Who hits "reply all" and sends holiday photos to the whole company?'),
  q('Bozulan yazıcıyı tek bir dokunuşla çalıştıran kim olur?', 'Who fixes the broken printer with one well-placed tap?'),
  q('Mutfaktaki son kurabiyeyi "kimse yemiyordu" diye yiyen kim olur?', 'Who eats the last biscuit in the kitchen because "nobody was having it"?')
]);
add('who', 'kitchen', [
  q('"Göz kararı" pişirdiği için aynı yemeği her seferinde farklı yapan kim olur?', 'Who cooks "by eye", so the same dish tastes different every time?'),
  q('Misafir gelmeden on dakika önce bütün evi toplayan kim olur?', 'Who tidies the whole house in the ten minutes before guests arrive?'),
  q('Herkes doyduktan sonra "bir tabak daha al" diye ısrar eden kim olur?', 'Who keeps saying "have another plate" after everyone is full?'),
  q('Bulaşık sırası gelince birden önemli bir telefonu çıkan kim olur?', 'Who suddenly gets an important phone call when it\'s their turn to wash up?')
]);
add('who', 'haunted', [
  q('Perili konakta gıcırdayan kapıyı açmaya ilk gönüllü olan kim olur?', 'Who volunteers first to open the creaking door in the haunted manor?'),
  q('Hayalete "korkma, biz iyi insanlarız" diye kendini tanıtan kim olur?', 'Who introduces themselves to the ghost with "don\'t worry, we\'re nice people"?'),
  q('Işıklar sönünce herkesin telefon fenerini düzenleyen kim olur?', 'Who organises everyone\'s phone torches when the lights go out?'),
  q('Korkudan kaçarken mutfağa girip atıştırmalık bulan kim olur?', 'Who runs away in fear, ends up in the kitchen and finds snacks?')
]);

// ---------- 16 focus-player cards: the star answers honestly, everyone else predicts ----------
const gq = (zone, list) => add('guess', zone, list.map(([tr, en]) => ({ tr, en })));
gq('hotel', [
  [o('{name} otel odasının penceresinden manzara yerine duvar görüyor. Ne yapar?', '🛎️ Resepsiyona gidip kibarca oda değiştirir', '😴 "Zaten uyuyacağız" deyip perdeyi kapatır', '📸 Duvarın fotoğrafını esprili bir notla paylaşır', '🖼️ Duvara bir manzara posteri yapıştırır'),
   o('{name}\'s hotel window shows a brick wall instead of a view. What do they do?', '🛎️ Politely asks reception for another room', '😴 Closes the curtains: "we\'ll be asleep anyway"', '📸 Posts a photo of the wall with a witty caption', '🖼️ Sticks a landscape poster on the wall')],
  [o('{name} tatilde eski sevgilisini aynı otelde görüyor. İlk hamlesi ne olur?', '👋 Gülümseyip selam verir', '🕶️ Güneş gözlüğünü takıp havuza dalar', '📱 Hemen arkadaş grubuna mesaj atar', '🛎️ Resepsiyondan başka kata geçmeyi ister'),
   o('{name} spots their ex at the same holiday hotel. What is their first move?', '👋 Smiles and says hello', '🕶️ Puts on sunglasses and dives into the pool', '📱 Messages the group chat immediately', '🛎️ Asks reception for a room on another floor')]
]);
gq('camp', [
  [o('Yağmur çadırın içine damlamaya başladı. {name} ne yapar?', '🩹 Poşet ve bantla çatıyı tamir eder', '😴 Uyku tulumuna gömülüp uyumaya devam eder', '🚗 Herkesi arabaya taşır', '🎧 Damla sesini kaydedip "doğal ASMR" der'),
   o('Rain starts dripping into the tent. What does {name} do?', '🩹 Patches the roof with a bag and tape', '😴 Burrows into the sleeping bag and sleeps on', '🚗 Moves everyone into the car', '🎧 Records the drips and calls it "natural ASMR"')],
  [o('Kamp ateşinin başında {name} hangi görevi kapar?', '🔥 Ateşi yakmayı', '🍡 Marşmelov kızartmayı', '👻 Korku hikâyesi anlatmayı', '🧣 Herkese battaniye dağıtmayı'),
   o('Which job does {name} grab around the campfire?', '🔥 Lighting the fire', '🍡 Toasting marshmallows', '👻 Telling ghost stories', '🧣 Handing out blankets')]
]);
gq('school', [
  [o('{name} sözlüye kalktı ama konuyu hiç bilmiyor. Ne yapar?', '🔗 Konuyu bildiği bir yere bağlar', '🙋 Dürüstçe "çalışmadım" der', '❓ Öğretmene soru sorarak süreyi doldurur', '🧑‍🏫 Tahtaya kocaman bir şema çizip zaman kazanır'),
   o('{name} is called to the board but knows nothing about the topic. What do they do?', '🔗 Steers it to something they do know', '🙋 Honestly says "I didn\'t study"', '❓ Asks the teacher questions until time runs out', '🧑‍🏫 Draws a huge diagram to buy time')],
  [o('Teneffüs başladı. {name} nerede olur?', '🥪 Kantin kuyruğunun en önünde', '⚽ Bahçede topun peşinde', '📖 Sınıfta kitabını okurken', '🗣️ Koridorda herkesle sohbette'),
   o('Break time! Where is {name}?', '🥪 At the front of the canteen queue', '⚽ Chasing the ball in the yard', '📖 Reading in the classroom', '🗣️ Chatting with everyone in the corridor')]
]);
gq('party', [
  [o('Parti sıkıcı gidiyor. {name} ne yapar?', '💃 Müziği değiştirip dansı başlatır', '🎲 Bir oyun önerip herkesi toplar', '🍝 Mutfağa geçip yemek yapmaya başlar', '🧥 Sessizce montunu alıp çıkar'),
   o('The party is dragging. What does {name} do?', '💃 Changes the music and starts the dancing', '🎲 Suggests a game and rounds everyone up', '🍝 Heads to the kitchen and starts cooking', '🧥 Quietly grabs their coat and leaves')],
  [o('{name} partiye geç kaldı. Kapıda ne der?', '🚗 "Trafik vardı" der', '🎉 "Ben geldim, parti başlasın!" der', '🤫 Hiçbir şey demeden içeri süzülür', '🍰 Getirdiği tatlıyı uzatıp gönül alır'),
   o('{name} is late for the party. What do they say at the door?', '🚗 "The traffic was awful"', '🎉 "I\'m here, let the party begin!"', '🤫 Says nothing and slips in quietly', '🍰 Holds out a dessert as a peace offering')]
]);
gq('road', [
  [o('Uzun yolda müzik {name} kontrolüne geçti. Ne çalar?', '📻 Eski hit şarkılar', '🔍 Kimsenin bilmediği yeni keşifler', '🎙️ Bir podcast', '📝 Kendi hazırladığı yol listesi'),
   o('{name} takes charge of the music on a long drive. What plays?', '📻 Old hits', '🔍 New finds nobody has heard of', '🎙️ A podcast', '📝 Their own road-trip playlist')],
  [o('Mola yerinde araba {name} binmeden yola çıktı! {name} ne yapar?', '🏃 Koşup yetişmeye çalışır', '📞 Sakince arar', '☕ Kafeye oturup çay söyler', '👋 Yoldan geçen bir araca el sallar'),
   o('At a rest stop the car leaves without {name}! What does {name} do?', '🏃 Runs after it', '📞 Calmly phones them', '☕ Sits down in the café and orders tea', '👋 Waves at a passing car')]
]);
gq('office', [
  [o('{name} pazartesi sabah toplantısına nasıl gelir?', '🗂️ On dakika erken, notlarıyla', '☕ Elinde kocaman bir kahveyle son saniyede', '📷 Kamerası kapalı, sesi yarım', '📅 Toplantının iptal olduğunu sanıp hiç gelmez'),
   o('How does {name} arrive at the Monday morning meeting?', '🗂️ Ten minutes early, with notes', '☕ At the last second, holding a giant coffee', '📷 Camera off, sound cutting out', '📅 Never, convinced it was cancelled')],
  [o('Patron bir saat içinde sunum istedi. {name} ne yapar?', '✨ Şık bir sunum hazırlar', '🤝 Bir arkadaşıyla paylaşıp yetiştirir', '🎤 Konuşmasına güvenip hiç slayt hazırlamaz', '🎬 Araya bir video koyup süreyi doldurur'),
   o('The boss wants a presentation within the hour. What does {name} do?', '✨ Builds a polished deck', '🤝 Splits it with a colleague and makes it', '🎤 Trusts their talking and makes no slides', '🎬 Fills the time with a video')]
]);
gq('kitchen', [
  [o('{name} yemeği biraz yaktı. Ne yapar?', '🍽️ "İsli tat, özel tarif" deyip servis eder', '🛵 Hemen dışarıdan sipariş verir', '🔪 Yanık kısmı kesip yemeği kurtarır', '🤫 Kimseye söylemeden çöpe atar'),
   o('{name} has slightly burnt dinner. What do they do?', '🍽️ Serves it as a "smoky special"', '🛵 Orders takeaway straight away', '🔪 Cuts off the burnt bits and saves it', '🤫 Bins it without telling anyone')],
  [o('Kalabalık bir aile yemeğinde {name} hangi görevi üstlenir?', '🫖 Çay servisini', '🗣️ Akrabaların sorularını yanıtlamayı', '🍮 Tatlı tabaklarını', '🧸 Çocuklarla oyun oynamayı'),
   o('Which job does {name} take on at a big family dinner?', '🫖 Serving the tea', '🗣️ Answering the relatives\' questions', '🍮 Handing out dessert', '🧸 Playing with the kids')]
]);
gq('haunted', [
  [o('Gece yarısı tavan arasından adım sesleri geliyor. {name} ne yapar?', '🔦 Fenerle gidip bakar', '🛏️ Yorganı başına çeker', '📣 Herkesi uyandırıp toplantı yapar', '🫖 "Kim o? Çay içer misin?" diye seslenir'),
   o('Footsteps from the attic at midnight. What does {name} do?', '🔦 Goes up with a torch', '🛏️ Pulls the duvet over their head', '📣 Wakes everyone for a meeting', '🫖 Calls out "Who\'s there? Fancy a tea?"')],
  [o('Konaktaki tablonun gözleri hareket ediyor gibi. {name} ne yapar?', '🔄 Tabloyu ters çevirir', '👋 Tabloya isim koyup selam verir', '🚪 Odayı hemen terk eder', '📸 Kanıt için fotoğrafını çeker'),
   o('The eyes in the manor\'s painting seem to move. What does {name} do?', '🔄 Turns the painting round', '👋 Names it and says hello', '🚪 Leaves the room at once', '📸 Takes a photo as evidence')]
]);

// ---------- 12 word cards: pick a label; "match" scores agreement, "focus" predicts the star ----------
const lq = (zone, mode, tr, en) => cards.push({ id: `label-${zone || 'gen'}-${cards.filter(c => c.type === 'label' && c.zone === zone).length + 1}`, type: 'label', zone, mode, tr, en });
lq('hotel', 'match', o('Bu otel bir yorum alsa en çok hangi kelime geçerdi?', 'Romantik', 'Gıcırtılı', 'Kruvasanlı', 'Gizemli', 'Pahalı', 'Sevimli'),
  o('If this hotel got a review, which word would appear most?', 'Romantic', 'Creaky', 'Croissant-filled', 'Mysterious', 'Pricey', 'Charming'));
lq('camp', 'focus', o('{name} kampta kendine hangi lakabı takar?', 'Ateş Ustası', 'Harita Okuyucu', 'Atıştırmalık Bakanı', 'Çadır Mühendisi', 'Sivrisinek Avcısı', 'Uyku Tulumu Kralı'),
  o('Which nickname does {name} pick for themselves at camp?', 'Fire Master', 'Map Reader', 'Minister of Snacks', 'Tent Engineer', 'Mosquito Hunter', 'Sleeping Bag Royalty'));
lq('school', 'focus', o('{name} okul yıllığında hangi etiketle anılmak ister?', 'Sınıfın Neşesi', 'En Çalışkan', 'En Yardımsever', 'En Geç Kalan', 'En Yaratıcı', 'En Sakin'),
  o('Which yearbook title would {name} like?', 'Class Clown', 'Hardest Worker', 'Most Helpful', 'Always Late', 'Most Creative', 'Calmest'));
lq('party', 'match', o('Bu partinin müziğini tek kelimeyle anlat.', 'Efsane', 'Nostaljik', 'Kaotik', 'Dans ettiren', 'Tuhaf', 'Çok yüksek'),
  o('Describe this party\'s music in one word.', 'Legendary', 'Nostalgic', 'Chaotic', 'Danceable', 'Weird', 'Too loud'));
lq('road', 'focus', o('{name} yolculukta arabada hangi rolü üstlenir?', 'Kaptan Pilot', 'DJ', 'Atıştırmalık Sorumlusu', 'Fotoğrafçı', 'Uykucu', 'Rota Eleştirmeni'),
  o('Which role does {name} take in the car?', 'Captain Pilot', 'DJ', 'Snack Officer', 'Photographer', 'Sleeper', 'Route Critic'));
lq('office', 'match', o('Pazartesi sabahını tek kelimeyle anlat.', 'Uykulu', 'Kahveli', 'Umutlu', 'Telaşlı', 'Sessiz', 'Sonsuz'),
  o('Describe Monday morning in one word.', 'Sleepy', 'Caffeinated', 'Hopeful', 'Hectic', 'Quiet', 'Endless'));
lq('kitchen', 'focus', o('{name} bir yemek olsa hangi etiket ona uyar?', 'Acılı', 'Tatlı', 'Çıtır', 'Ev yapımı', 'Egzotik', 'Doyurucu'),
  o('If {name} were a dish, which label fits?', 'Spicy', 'Sweet', 'Crunchy', 'Homemade', 'Exotic', 'Filling'));
lq('haunted', 'match', o('Bu konaktaki hayalet nasıl bir hayalettir?', 'Utangaç', 'Dedikoducu', 'Kibar', 'Huysuz', 'Unutkan', 'Şakacı'),
  o('What kind of ghost haunts this manor?', 'Shy', 'Gossipy', 'Polite', 'Grumpy', 'Forgetful', 'Prankster'));
lq(null, 'focus', o('{name} için en uygun süper güç hangisi?', 'Her şeyi tamir eder', 'Herkesi güldürür', 'Asla kaybolmaz', 'Hep zamanında gelir', 'Her dili konuşur', 'Her tartışmayı çözer'),
  o('Which superpower suits {name} best?', 'Fixes anything', 'Makes everyone laugh', 'Never gets lost', 'Always on time', 'Speaks every language', 'Settles every argument'));
lq(null, 'match', o('Bu grubun ortak sloganı ne olmalı?', 'Önce atıştırmalık', 'Son dakika ustaları', 'Plan yok, macera var', 'Herkes biraz haklı', 'Bir fotoğraf daha', 'Yarın erken kalkarız'),
  o('What should this group\'s motto be?', 'Snacks first', 'Last-minute masters', 'No plan, just adventure', 'Everyone\'s a bit right', 'One more photo', 'Early start tomorrow'));
lq(null, 'focus', o('{name} sabahları hangi moddadır?', 'Güneş gibi', 'Zombi', 'Sessiz film', 'Alarm düşmanı', 'Kahve bağımlısı', 'Planlı robot'),
  o('What mode is {name} in each morning?', 'Sunshine', 'Zombie', 'Silent film', 'Alarm\'s enemy', 'Coffee addict', 'Scheduled robot'));
lq(null, 'match', o('Arkadaş grubunuz bir film olsa türü ne olurdu?', 'Komedi', 'Macera', 'Gerilim', 'Romantik', 'Belgesel', 'Müzikal'),
  o('If your friend group were a film, what genre would it be?', 'Comedy', 'Adventure', 'Thriller', 'Romance', 'Documentary', 'Musical'));

// ---------- 8 free text / sentence completion / picture-choice cards ----------
const tq = (type, zone, tr, en) => cards.push({ id: `${type}-${zone}-1`, type, zone, tr, en });
tq('word', 'hotel', 'Cümleyi tamamla: "Bu otelin en garip kuralı…"', 'Finish the sentence: "The strangest rule in this hotel is…"');
tq('picture', 'camp', o('{name} kampta hangi eşya olmadan yapamaz?', '🔦', '🍫', '🧴', '🎸', '📱', '🧭'), o('Which item can {name} not camp without?', '🔦', '🍫', '🧴', '🎸', '📱', '🧭'));
tq('write', 'school', 'Okulda başına gelen en komik olayı tek cümleyle yaz.', 'Write the funniest thing that happened to you at school in one sentence.');
tq('word', 'party', 'Cümleyi tamamla: "Partiden çıkarken ev sahibine söylenebilecek en tuhaf şey…"', 'Finish the sentence: "The strangest thing to say to the host as you leave a party is…"');
tq('write', 'road', 'Bir yolculukta unuttuğun en önemli şey neydi?', 'What is the most important thing you have ever forgotten on a trip?');
tq('word', 'office', 'Cümleyi tamamla: "Bu e-postayı yanlışlıkla herkese gönderdim çünkü…"', 'Finish the sentence: "I accidentally sent this email to everyone because…"');
tq('picture', 'kitchen', o('{name} bir tatlı olsa hangisi olurdu?', '🍰', '🍩', '🍮', '🍪', '🧁', '🍫'), o('If {name} were a dessert, which one?', '🍰', '🍩', '🍮', '🍪', '🧁', '🍫'));
tq('write', 'haunted', 'Konaktaki hayalete bırakacağın kibar notu yaz.', 'Write the polite note you would leave for the manor\'s ghost.');

// ---------- 6 draw-on-the-photo tasks (always drawn on the focus player's photo) ----------
add('draw', 'hotel', [q('{name} otelde bornozla kahvaltıya indi. Fotoğrafa bornozu, terlikleri ve elindeki kruvasanı çiz!', '{name} came down to breakfast in a bathrobe. Draw the robe, the slippers and the croissant in their hand!')]);
add('draw', 'camp', [q('Bu fotoğrafa kamp rehberinin "her ihtimale karşı" getirdiği en gereksiz eşyayı çiz.', 'Draw on this photo the most useless thing the camp guide brought "just in case".')]);
add('draw', 'school', [q('{name} okulun yeni müdürü oldu. Fotoğrafa müdür gözlüğünü, düdüğü ve en sevdiği kuralı yazan tabelayı çiz!', '{name} is the new head teacher. Draw the glasses, the whistle and a sign with their favourite rule!')]);
add('draw', 'party', [q('{name} partinin dans yıldızı seçildi. Fotoğrafa tacı, disko topunu ve ışıltılı kostümü çiz!', '{name} was voted the party\'s dance star. Draw the crown, the disco ball and a sparkly outfit!')]);
add('draw', null, [
  q('{name} süper kahraman oldu. Pelerini, maskeyi ve süper gücünü gösteren bir sembolü çiz!', '{name} became a superhero. Draw the cape, the mask and a symbol for their superpower!'),
  q('{name} 90 yaşına geldi. Beyaz saçları, gözlüğü ve gençlik maceralarından kalan bir eşyayı çiz!', '{name} just turned 90. Draw the white hair, the glasses and a souvenir from their wild youth!')
]);

// ---------- 6 guided selfie tasks ----------
add('selfie', 'road', [q('Navigasyon "rota yeniden hesaplanıyor" dedi. Bir elinle direksiyon tutuyormuş gibi yap, diğerini alnına koy!', 'The sat-nav says "recalculating". Hold an invisible steering wheel with one hand and put the other on your forehead!')]);
add('selfie', 'office', [q('Görüntülü toplantıda internetin dondu! Ağzın açık, bir elin havada donmuş gibi poz ver.', 'Your video call just froze! Pose with your mouth open and one hand stuck in the air.')]);
add('selfie', 'kitchen', [q('Yemeği tadan bir şef ol: bir gözünü kapat, parmak uçlarını öp ve "mükemmel" pozu ver.', 'Be a chef tasting the food: close one eye, kiss your fingertips and strike a "perfect!" pose.')]);
add('selfie', 'haunted', [q('Arkanda bir hayalet var! Omzunun üstünden korkuyla bakıyormuş gibi poz ver.', 'There\'s a ghost behind you! Pose looking over your shoulder in horror.')]);
add('selfie', null, [
  q('Ellerinle bir üçgen yap, yüzünü içine al ve gizli bir işaret görmüş gibi poz ver.', 'Make a triangle with your hands, frame your face in it and pose as if you just spotted a secret sign.'),
  q('Parmaklarınla bir çerçeve yap ve dünyanın en ciddi fotoğrafçısı gibi poz ver.', 'Make a frame with your fingers and pose like the world\'s most serious photographer.')
]);

// =================== mini-game content (counted separately from the 80 cards) ===================

// Kendi Orkestramız / Our Own Orchestra: one tune per zone; roles are handed out per player.
const tune = (zone, bpm, tr, en) => cards.push({ id: `band-${zone || 'gen'}`, type: 'band', zone, bpm, tr, en });
tune('hotel', 96, 'Lobi Cazı', 'Lobby Jazz');
tune('camp', 88, 'Kamp Ateşi Bluesu', 'Campfire Blues');
tune('school', 112, 'Teneffüs Marşı', 'Break-Time March');
tune('party', 120, 'Mutfak Disko', 'Kitchen Disco');
tune('road', 104, 'Otoban Rock', 'Motorway Rock');
tune('office', 100, 'Pazartesi Funk', 'Monday Funk');
tune('kitchen', 92, 'Tencere Kapak Polkası', 'Pots and Pans Polka');
tune('haunted', 84, 'Gıcırtılı Vals', 'Creaky Waltz');

// Beş Saniyede Yaz / Five-Second Write: short categories.
const cat = (zone, list) => list.forEach(([tr, en], i) => cards.push({ id: `fast-${zone || 'gen'}-${i + 1}`, type: 'fast', zone, tr, en }));
cat('hotel', [['Otel odasında bulunan eşyalar', 'Things in a hotel room'], ['Bavula konan şeyler', 'Things you pack in a suitcase']]);
cat('camp', [['Kamp eşyaları', 'Camping gear'], ['Ormanda yaşayan hayvanlar', 'Animals that live in the forest']]);
cat('school', [['Okul çantasında bulunanlar', 'Things in a school bag'], ['Okul dersleri', 'School subjects']]);
cat('party', [['Parti atıştırmalıkları', 'Party snacks'], ['Dans adımları ya da dans türleri', 'Dance moves or dance styles']]);
cat('road', [['Arabada bulunan şeyler', 'Things in a car'], ['Mola yerinde satılanlar', 'Things sold at a rest stop']]);
cat('office', [['Masa üstündeki eşyalar', 'Things on a desk'], ['Ofis bahaneleri', 'Office excuses']]);
cat('kitchen', [['Mutfak gereçleri', 'Kitchen utensils'], ['Sofraya konan yiyecekler', 'Food you put on the dinner table']]);
cat('haunted', [['Korku filmi yaratıkları', 'Horror film creatures'], ['Eski bir konakta bulunan eşyalar', 'Things in an old manor']]);
cat(null, [['Kırmızı renkli şeyler', 'Things that are red'], ['Meyveler', 'Fruits'], ['Hayvanlar', 'Animals'], ['Ülkeler', 'Countries']]);

// Bu Fotoğrafı Kim Yükledi? / Who Took This Photo?: a secret photo task for one player.
const snap = (zone, list) => list.forEach(([tr, en], i) => cards.push({ id: `snap-${zone || 'gen'}-${i + 1}`, type: 'snap', zone, tr, en }));
snap('hotel', [['Yakınındaki en tuhaf kupanın ya da bardağın fotoğrafını çek.', 'Take a photo of the strangest mug or glass near you.']]);
snap('camp', [['Yakınında doğadan bir şey bul (bitki, taş, yaprak) ve fotoğrafını çek.', 'Find something from nature near you (a plant, a stone, a leaf) and photograph it.']]);
snap('school', [['Bir kalemin ya da defterin en sanatsal açıdan fotoğrafını çek.', 'Take the most artistic photo you can of a pen or notebook.']]);
snap('party', [['Yakınındaki en parlak ya da en renkli şeyin fotoğrafını çek.', 'Photograph the shiniest or most colourful thing near you.']]);
snap('road', [['Ayakkabılarının ya da terliklerinin fotoğrafını çek.', 'Take a photo of your shoes or slippers.']]);
snap('office', [['Masanda ya da çevrende en düzensiz köşenin fotoğrafını çek.', 'Photograph the messiest corner of your desk or surroundings.']]);
snap('kitchen', [['Yakınındaki bir yiyeceği ya da atıştırmalığı ilginç bir açıdan çek.', 'Photograph a food or snack near you from an unusual angle.']]);
snap('haunted', [['Bir gölge ya da karanlık bir köşe bul, ürkütücü bir fotoğraf çek.', 'Find a shadow or a dark corner and take a spooky photo.']]);
snap(null, [['Yakınındaki en sevimli eşyanın fotoğrafını çek.', 'Photograph the cutest object near you.'], ['Elinin yakın çekim fotoğrafını çek; sadece el görünsün.', 'Take a close-up of your hand, just the hand.'], ['Yukarı bak ve tavanın fotoğrafını çek.', 'Look up and photograph the ceiling.']]);

// Kim Masum, Kim Suçlu? / Who's Guilty?: light, fictional mysteries. Each clue fits its event.
const crime = (zone, tr, en) => cards.push({ id: `culprit-${zone}`, type: 'culprit', zone, tr, en });
const cz = (event, clues, hint) => ({ event, clues, hint });
crime('hotel', cz('Odanın kapısına asılan "Rahatsız etmeyin" levhası kayboldu.', ['Levha kahvaltı salonunda bir kruvasan sepetinin altından çıktı.', 'Asansörde levhanın ipinden bir parça bulundu.', 'Resepsiyon, levhayı taşıyan birinin gülerek koştuğunu söyledi.'], 'Levhayı sen aldın. Kimseye çaktırma!'),
  cz('The "Do not disturb" sign on a room door has vanished.', ['The sign turned up under a croissant basket in the breakfast room.', 'A bit of the sign\'s string was found in the lift.', 'Reception saw someone running off with it, giggling.'], 'You took the sign. Don\'t let on!'));
crime('camp', cz('Kampın son çikolatası kayboldu.', ['Ambalajı ilk yardım çantasından çıktı.', 'Çadırın önünde çikolatalı parmak izleri var.', 'Gece birinin fenerle erzak kutusuna gittiği görüldü.'], 'Çikolatayı sen yedin. Masum görün!'),
  cz('The camp\'s last bar of chocolate has gone missing.', ['The wrapper turned up in the first-aid kit.', 'There are chocolatey fingerprints outside a tent.', 'Someone was seen heading to the food box with a torch at night.'], 'You ate the chocolate. Look innocent!'));
crime('school', cz('Öğretmenin kırmızı kalemi kayboldu ve sınav kâğıtları okunamadı.', ['Kalem kantindeki tost makinesinin yanında bulundu.', 'Tahtada kırmızı bir gülen yüz çizilmiş.', 'Bir öğrencinin çantasından kırmızı mürekkep lekesi çıktı.'], 'Kalemi sen aldın. Sınavı ertelemek istedin!'),
  cz('The teacher\'s red pen disappeared, so the tests couldn\'t be marked.', ['The pen was found next to the canteen toaster.', 'Someone drew a red smiley face on the board.', 'A schoolbag has a red ink stain inside.'], 'You took the pen to delay the test!'));
crime('party', cz('Parti için hazırlanan pastanın tepesindeki çilek kayboldu.', ['Kremada küçük bir kaşık izi var.', 'Peçetelerden birinde pembe bir leke bulundu.', 'Müzik en yüksekken mutfağa biri girdi.'], 'Çileği sen yedin. Kremayı yüzünden sil!'),
  cz('The strawberry on top of the party cake has disappeared.', ['There\'s a small spoon mark in the cream.', 'A napkin has a pink stain on it.', 'Someone slipped into the kitchen when the music was loudest.'], 'You ate the strawberry. Wipe the cream off your face!'));
crime('road', cz('Arabadaki yol haritası kayboldu ve herkes yanlış çıkışa saptı.', ['Harita arka koltuktaki yastığın içinden çıktı.', 'Harita katlanıp uçak yapılmış.', 'Mola yerinde biri haritayla yelpazelenirken görüldü.'], 'Haritayı sen sakladın. Navigasyona güven!'),
  cz('The car\'s road map disappeared and everyone took the wrong exit.', ['The map turned up inside a cushion on the back seat.', 'The map had been folded into a paper plane.', 'Someone was seen fanning themselves with it at the rest stop.'], 'You hid the map. Trust the sat-nav!'));
crime('office', cz('Ofisteki kahve makinesinin sihirli düğmesi kimseye söylenmeden değiştirildi; herkes sıcak çikolata içti.', ['Makinenin üstünde çikolata tozu var.', 'Ayar kılavuzu birinin çekmecesinden çıktı.', 'Sabah en erken gelen kişi neşeyle ıslık çalıyordu.'], 'Ayarı sen değiştirdin. Sıcak çikolatayı sen istedin!'),
  cz('Someone secretly changed the office coffee machine setting and everyone got hot chocolate.', ['There\'s cocoa powder on top of the machine.', 'The settings manual turned up in someone\'s drawer.', 'The first person in this morning was whistling happily.'], 'You changed the setting because you wanted hot chocolate!'));
crime('kitchen', cz('Sofradaki sarmaların yarısı yemekten önce kayboldu.', ['Tabağın yanında bir kürdan bırakılmış.', 'Mutfak kapısının arkasında yağlı bir peçete bulundu.', 'Biri "sadece tadına bakıyorum" derken duyuldu.'], 'Sarmaları sen yedin. Tadına baktım de!'),
  cz('Half the stuffed vine leaves vanished before dinner was served.', ['A toothpick was left next to the plate.', 'An oily napkin was found behind the kitchen door.', 'Someone was heard saying "just tasting".'], 'You ate them. Say you were "just tasting"!'));
crime('haunted', cz('Konaktaki saat gece yarısı on üç kez çaldı.', ['Saatin kapağı açık bırakılmış.', 'Yerde bir tornavida ve bisküvi kırıntıları var.', 'Merdivende terlikli ayak izleri bulundu.'], 'Saatle sen oynadın. Hayaletin işi de!'),
  cz('The manor clock struck thirteen at midnight.', ['The clock\'s cover was left open.', 'There\'s a screwdriver and biscuit crumbs on the floor.', 'Slipper footprints were found on the stairs.'], 'You tinkered with the clock. Blame the ghost!'));

// Bunu Kim Satın Alırdı? / Who Would Buy This?: made-up products.
const ware = (zone, emoji, tr, en) => cards.push({ id: `buy-${zone || 'gen'}-${cards.filter(c => c.type === 'buy' && c.zone === zone).length + 1}`, type: 'buy', zone, emoji, tr, en });
const pr = (name, desc, price) => ({ name, desc, price });
ware('hotel', '🧳', pr('Yastık Bavulu', 'Otel yastığına özel, tekerlekli mini bavul.', '79,99 ₺ + bir kruvasan'), pr('Pillow Suitcase', 'A tiny wheeled suitcase made just for hotel pillows.', '£7.99 and a croissant'));
ware('camp', '🪑', pr('Kendi Kendine Açılan Sandalye', 'Yağmur yağınca kendi kendine açılan kamp sandalyesi.', '3 marşmelov'), pr('Self-Opening Chair', 'A camping chair that unfolds by itself when it rains.', '3 marshmallows'));
ware('school', '✏️', pr('Bahane Kalemi', 'Ödev yaparken senin yerine bahane üreten kalem.', '1 teneffüs'), pr('Excuse Pen', 'A pen that writes excuses for you while you do homework.', '1 break time'));
ware('party', '🪩', pr('Cep Disko Topu', 'Cebe sığan, şarkı değişince renk değiştiren disko topu.', '5 dans hamlesi'), pr('Pocket Disco Ball', 'A disco ball that fits in your pocket and changes colour with the song.', '5 dance moves'));
ware('road', '🧭', pr('Kestirme Pusulası', 'Her zaman en uzun yolu "kestirme" diye gösteren pusula.', '2 mola simidi'), pr('Shortcut Compass', 'A compass that always calls the longest route a "shortcut".', '2 rest-stop pretzels'));
ware('office', '☕', pr('Toplantı Kupası', 'Toplantı uzayınca kendi kendine "bence bitirelim" diyen kupa.', '45 dakika'), pr('Meeting Mug', 'A mug that says "let\'s wrap up" when a meeting overruns.', '45 minutes'));
ware('kitchen', '🥄', pr('Tadımcı Kaşık', 'Yemeğin tuzunu söyleyen ama hep "biraz daha" diyen kaşık.', '1 tabak sarma'), pr('Taster Spoon', 'A spoon that judges the salt but always says "a bit more".', '1 plate of dumplings'));
ware('haunted', '🕯️', pr('Utangaç Hayalet Mumu', 'Yakınca odaya utangaç bir hayalet sesi yayan mum.', '13 kuruş'), pr('Shy Ghost Candle', 'A candle that fills the room with the whispers of a shy ghost.', '13 pennies'));
ware(null, '🧦', pr('Eş Bulucu Çorap', 'Kaybolan teki bulunca öten çorap.', '2 tek çorap'), pr('Sock Finder', 'A sock that beeps when its lost partner is nearby.', '2 odd socks'));
ware(null, '⏰', pr('Pazarlıkçı Çalar Saat', 'Ertelemek için seninle pazarlık yapan çalar saat.', '5 dakika daha'), pr('Haggling Alarm Clock', 'An alarm clock that negotiates every snooze.', '5 more minutes'));
ware(null, '🌂', pr('Dedikodu Şemsiyesi', 'Yağmurda yanındakilerin konuşmalarını özetleyen şemsiye.', '1 sır'), pr('Gossip Umbrella', 'An umbrella that summarises what people nearby are saying.', '1 secret'));
ware(null, '🪴', pr('Kompliman Saksısı', 'Sulayınca sana iltifat eden saksı.', '1 bardak su'), pr('Compliment Pot', 'A plant pot that compliments you when you water it.', '1 glass of water'));

// En Yakın Tahmin / Closest Guess: verifiable numbers with sources. decimals: digits allowed after the comma.
const num = (id, cat, answer, unit, decimals, source, tr, en, note = {}) => cards.push({ id: 'closest-' + id, type: 'closest', zone: null, cat, answer, unit, decimals, source, tr, en, note });
const U = { m: { tr: 'metre', en: 'metres' }, km: { tr: 'km', en: 'km' }, year: { tr: 'yıl', en: 'year' }, count: { tr: 'adet', en: '' }, kms: { tr: 'km/sn', en: 'km/s' }, f: { tr: '°F', en: '°F' }, age: { tr: 'yaş', en: 'years old' }, days: { tr: 'gün', en: 'days' }, mps: { tr: 'm/sn', en: 'm/s' } };
num('eiffel-height', 'height', 330, U.m, 0, 'https://www.toureiffel.paris/en/news/history-and-culture/300-330-meters-story-towers-height',
  'Eyfel Kulesi antenleriyle birlikte kaç metre yüksekliğindedir? (2022 itibarıyla)', 'How tall is the Eiffel Tower including its antennas, in metres? (as of 2022)');
num('eiffel-year', 'date', 1889, U.year, 0, 'https://www.toureiffel.paris/en/the-monument/history',
  'Eyfel Kulesi hangi yıl ziyaretçilere açıldı?', 'In which year did the Eiffel Tower open to visitors?');
num('everest', 'height', 8848.86, U.m, 2, 'https://en.wikipedia.org/wiki/Mount_Everest',
  'Everest Dağı\'nın 2020 Çin-Nepal ortak ölçümüne göre yüksekliği kaç metredir?', 'How high is Mount Everest in metres according to the 2020 China–Nepal survey?');
num('burj', 'height', 828, U.m, 0, 'https://en.wikipedia.org/wiki/Burj_Khalifa',
  'Dubai\'deki Burj Khalifa\'nın toplam yüksekliği kaç metredir?', 'What is the total height of the Burj Khalifa in Dubai, in metres?');
num('bosphorus', 'length', 1074, U.m, 0, 'https://www.kgm.gov.tr/SiteCollectionDocuments/KGMdocuments/Bolgeler/1Bolge/BogaziciKoprusuProjeBilgileri.pdf',
  '15 Temmuz Şehitler Köprüsü\'nün kuleler arasındaki orta açıklığı kaç metredir?', 'How long is the main span between the towers of Istanbul\'s 15 July Martyrs (Bosphorus) Bridge, in metres?');
num('marathon', 'distance', 42.195, U.km, 3, 'https://en.wikipedia.org/wiki/Marathon',
  'Resmî maraton mesafesi kaç kilometredir?', 'How long is the official marathon distance in kilometres?');
num('moon-distance', 'distance', 384400, U.km, 0, 'https://science.nasa.gov/moon/facts/',
  'Ay\'ın Dünya\'ya ortalama uzaklığı kaç kilometredir? (NASA, yüze yuvarlanmış)', 'What is the Moon\'s average distance from Earth in kilometres? (NASA, rounded to the nearest hundred)');
num('light', 'distance', 299792.458, U.kms, 3, 'https://en.wikipedia.org/wiki/Speed_of_light',
  'Işığın boşluktaki hızı saniyede kaç kilometredir?', 'What is the speed of light in a vacuum, in kilometres per second?');
num('sound', 'distance', 343, U.mps, 0, 'https://en.wikipedia.org/wiki/Speed_of_sound',
  'Sesin 20 °C kuru havadaki hızı saniyede yaklaşık kaç metredir?', 'Roughly how fast does sound travel in dry air at 20 °C, in metres per second?');
num('moon-landing', 'date', 1969, U.year, 0, 'https://en.wikipedia.org/wiki/Apollo_11',
  'İnsanlar Ay\'a ilk kez hangi yıl ayak bastı?', 'In which year did people first walk on the Moon?');
num('republic', 'date', 1923, U.year, 0, 'https://en.wikipedia.org/wiki/Proclamation_of_the_Republic_of_Turkey',
  'Türkiye Cumhuriyeti hangi yıl ilan edildi?', 'In which year was the Republic of Turkey proclaimed?');
num('istanbul-1453', 'date', 1453, U.year, 0, 'https://en.wikipedia.org/wiki/Fall_of_Constantinople',
  'İstanbul hangi yıl fethedildi?', 'In which year did Constantinople fall to the Ottomans?');
num('titanic', 'date', 1912, U.year, 0, 'https://en.wikipedia.org/wiki/Titanic',
  'Titanik hangi yıl battı?', 'In which year did the Titanic sink?');
num('berlin-wall', 'date', 1989, U.year, 0, 'https://en.wikipedia.org/wiki/Fall_of_the_Berlin_Wall',
  'Berlin Duvarı hangi yıl yıkıldı?', 'In which year did the Berlin Wall fall?');
num('world-cup', 'date', 1930, U.year, 0, 'https://en.wikipedia.org/wiki/1930_FIFA_World_Cup',
  'İlk FIFA Dünya Kupası hangi yıl oynandı?', 'In which year was the first FIFA World Cup played?');
num('piano', 'count', 88, U.count, 0, 'https://en.wikipedia.org/wiki/Piano',
  'Standart bir piyanoda kaç tuş vardır?', 'How many keys does a standard piano have?');
num('bones', 'count', 206, U.count, 0, 'https://en.wikipedia.org/wiki/List_of_bones_of_the_human_skeleton',
  'Yetişkin bir insan iskeletinde tipik olarak kaç kemik vardır?', 'How many bones does a typical adult human skeleton have?');
num('un-members', 'count', 193, U.count, 0, 'https://www.un.org/en/about-us/member-states',
  'Birleşmiş Milletler\'in kaç üye devleti var? (2026 itibarıyla)', 'How many member states does the United Nations have? (as of 2026)');
num('provinces', 'count', 81, U.count, 0, 'https://en.wikipedia.org/wiki/Provinces_of_Turkey',
  'Türkiye\'de kaç il vardır?', 'How many provinces does Turkey have?');
num('teeth', 'count', 32, U.count, 0, 'https://en.wikipedia.org/wiki/Human_tooth',
  'Yetişkin bir insanın tam takım kalıcı dişi kaç tanedir?', 'How many teeth are in a full adult set of permanent teeth?');
num('boil-f', 'temperature', 212, U.f, 0, 'https://en.wikipedia.org/wiki/Boiling_point',
  'Su deniz seviyesinde kaç Fahrenheit derecede kaynar?', 'At how many degrees Fahrenheit does water boil at sea level?');
num('moon-orbit', 'time', 27.3, U.days, 1, 'https://science.nasa.gov/moon/facts/',
  'Ay, Dünya etrafındaki bir turunu (yıldızlara göre) yaklaşık kaç günde tamamlar?', 'About how many days does the Moon take to orbit Earth once (relative to the stars)?');
num('elizabeth', 'age', 96, U.age, 0, 'https://en.wikipedia.org/wiki/Elizabeth_II',
  'Kraliçe II. Elizabeth kaç yaşında hayatını kaybetti?', 'How old was Queen Elizabeth II when she died?');
num('pyramid', 'height', 146.6, U.m, 1, 'https://en.wikipedia.org/wiki/Great_Pyramid_of_Giza',
  'Gize\'deki Büyük Piramit inşa edildiğinde yaklaşık kaç metre yüksekliğindeydi?', 'About how tall was the Great Pyramid of Giza when it was built, in metres?');

return { zones, cards };
})();
