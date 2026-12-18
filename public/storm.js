// Ters Yüz: the card game's screens. app.js hands over its helpers (h) and calls draw()/click().
// Our own look: two-faced cards (four light and four dark colours of our own), a tilted diamond on each face, an arena table.
(() => {
  'use strict';
  const COLORS = ['#ff5d73', '#ffc23d', '#2ed3a5', '#3d8bff', '#e0399b', '#12b5b0', '#ff7a1a', '#8a4dff']; // light 0-3, dark 4-7
  const TXT = {
    tr: {
      name: 'Ters Yüz', sub: 'Rengi ya da işareti eşleştir, elini ilk sen bitir. Ters kart bütün masayı çevirir: aydınlık taraf karanlığa döner.',
      colors: ['Mercan', 'Güneş', 'Nane', 'Gök', 'Fuşya', 'Turkuaz', 'Mandalina', 'Gece'], scan: u => `Telefonunla QR kodu okut ya da ${u} adresine girip kodu yaz.`,
      players: 'Oyuncular', addBot: '+ Bot ekle', start: 'Dağıt ve başla', needTwo: 'En az 2 oyuncu (botlar sayılır)',
      rules: 'Ev kuralları', target: 'Oyun', one: 'Tek el', pts: n => `${n} puana`,
      rule: { flip: ['Çift yüzlü deste', 'Her kartın aydınlık ve karanlık yüzü var; Ters kart masayı çevirir. Kapalıysa klasik deste.'], stack: ['Ceza biriktir', '+2 üstüne +2, +4 üstüne +4 atılır; cezayı atamayan hepsini çeker.'], sevenZero: ['7-0', '7 atan biriyle elini değiştirir, 0 atınca bütün eller sıradakine geçer.'],
        jumpIn: ['Araya gir', 'Ortadakinin aynısı sende varsa sıranı beklemeden atabilirsin.'], drawUntil: ['Uyana kadar çek', 'Atacak kartın yoksa uyan kart gelene kadar çekersin.'] },
      bot: 'bot', you: 'sen', yourTurn: 'Sıra sende!', turnOf: n => `Sıra: ${n}`, draw: 'Kart çek', pass: 'Pas geç', last: 'Son kart!', catch: n => `Yakala: ${n} son kartı demedi!`,
      pickColor: 'Renk seç', swapWith: 'Kiminle elini değiştireceksin?', cancel: 'Vazgeç', pending: n => `+${n} ceza birikti`, cards: n => `${n} kart`,
      drew: (a, n) => `${a} ${n} kart çekti`, hit: (a, n) => `${a} +${n} yedi`, caught: a => `${a} yakalandı: +2 kart`, swapped: (a, b) => `${a} ile ${b} ellerini değiştirdi`,
      rotated: 'Bütün eller el değiştirdi', played: a => `${a} oynadı`, wins: n => `${n} eli bitirdi!`, got: n => `+${n} puan`, gameWin: n => `${n} kazandı!`,
      flipped: s => s === 'b' ? 'Masa karanlığa döndü!' : 'Masa aydınlığa döndü!', skipAll: a => `${a} herkesi atladı, yine oynuyor`,
      threw: 'attı', youGot: n => `+${n} kart çektin!`,
      catchBtn: 'Yakala!',
      again: 'Yeni oyun', close: 'Odayı kapat', nextHand: 'Sonraki el birazdan', joined: 'Masaya oturdun!', waitStart: 'Kaptan oyunu başlatınca kartların gelecek.',
      dirCw: 'Saat yönü', dirCcw: 'Ters yön', mustColor: 'Önce renk seç', lastTip: 'İkinci son kartını atarken "Son kart!" de, yoksa yakalanırsın.',
      playHere: '🎮 Bu cihazla da oyna', dockJoined: '✓ Bu cihazda oynuyorsun'
    },
    en: {
      name: 'Topsy Turvy', sub: 'Match the colour or the symbol and empty your hand first. A flip card turns the whole table over: light turns dark.',
      colors: ['Coral', 'Sun', 'Mint', 'Sky', 'Fuchsia', 'Teal', 'Tangerine', 'Night'], scan: u => `Scan the QR code with your phone, or open ${u} and type the code.`,
      players: 'Players', addBot: '+ Add a bot', start: 'Deal and start', needTwo: 'At least 2 players (bots count)',
      rules: 'House rules', target: 'Game', one: 'One hand', pts: n => `To ${n} points`,
      rule: { flip: ['Two-faced deck', 'Every card has a light and a dark face; a flip card turns the table over. Off: the classic deck.'], stack: ['Stack penalties', '+2 on +2, +4 on +4; whoever can\'t answer draws them all.'], sevenZero: ['7-0', 'A 7 swaps hands with a player you pick; a 0 passes every hand along.'],
        jumpIn: ['Jump in', 'Hold the exact same card as the pile? Throw it in, even out of turn.'], drawUntil: ['Draw till it fits', 'No card to play? Keep drawing until one fits.'] },
      bot: 'bot', you: 'you', yourTurn: 'Your turn!', turnOf: n => `${n}'s turn`, draw: 'Draw a card', pass: 'Pass', last: 'Last card!', catch: n => `Catch ${n}: no "last card" call!`,
      pickColor: 'Pick a colour', swapWith: 'Swap hands with whom?', cancel: 'Cancel', pending: n => `+${n} penalty building`, cards: n => `${n} cards`,
      drew: (a, n) => `${a} drew ${n}`, hit: (a, n) => `${a} takes +${n}`, caught: a => `${a} got caught: +2 cards`, swapped: (a, b) => `${a} and ${b} swapped hands`,
      rotated: 'Every hand moved along', played: a => `${a} played`, wins: n => `${n} emptied their hand!`, got: n => `+${n} points`, gameWin: n => `${n} wins!`,
      flipped: s => s === 'b' ? 'The table flipped to dark!' : 'The table flipped back to light!', skipAll: a => `${a} skipped everyone and goes again`,
      threw: 'played', youGot: n => `You drew +${n}!`,
      catchBtn: 'Catch!',
      again: 'New game', close: 'Close the room', nextHand: 'Next hand in a moment', joined: 'You\'re at the table!', waitStart: 'Your cards arrive when the captain starts.',
      dirCw: 'Clockwise', dirCcw: 'Reversed', mustColor: 'Pick a colour first', lastTip: 'Say "Last card!" as you play your second-to-last card, or you can be caught.',
      playHere: '🎮 Play on this device too', dockJoined: '✓ Playing on this device'
    },
    de: {
      name: 'Kopfüber', sub: 'Lege gleiche Farbe oder gleiches Zeichen und werde als Erster alle Karten los. Eine Wendekarte dreht den ganzen Tisch um: hell wird dunkel.',
      colors: ['Koralle', 'Sonne', 'Minze', 'Himmel', 'Fuchsie', 'Türkis', 'Mandarine', 'Nacht'], scan: u => `Scanne den QR-Code mit dem Handy oder öffne ${u} und gib den Code ein.`,
      players: 'Spieler', addBot: '+ Bot hinzufügen', start: 'Austeilen und los', needTwo: 'Mindestens 2 Spieler (Bots zählen)',
      rules: 'Hausregeln', target: 'Spiel', one: 'Eine Runde', pts: n => `Bis ${n} Punkte`,
      rule: { flip: ['Zweiseitiges Deck', 'Jede Karte hat eine helle und eine dunkle Seite; eine Wendekarte dreht den Tisch um. Aus: das klassische Deck.'], stack: ['Strafen stapeln', '+2 auf +2, +4 auf +4; wer nicht kontern kann, zieht alles.'], sevenZero: ['7-0', 'Mit einer 7 tauschst du die Hand mit jemandem, mit einer 0 wandern alle Hände weiter.'],
        jumpIn: ['Dazwischenwerfen', 'Hast du genau die Karte, die oben liegt? Wirf sie, auch wenn du nicht dran bist.'], drawUntil: ['Ziehen bis es passt', 'Keine passende Karte? Zieh, bis eine passt.'] },
      bot: 'Bot', you: 'du', yourTurn: 'Du bist dran!', turnOf: n => `${n} ist dran`, draw: 'Karte ziehen', pass: 'Passen', last: 'Letzte Karte!', catch: n => `Erwischt: ${n} hat „Letzte Karte“ vergessen!`,
      pickColor: 'Farbe wählen', swapWith: 'Mit wem tauschst du die Hand?', cancel: 'Abbrechen', pending: n => `+${n} Strafe wächst`, cards: n => `${n} Karten`,
      drew: (a, n) => `${a} zieht ${n}`, hit: (a, n) => `${a} kassiert +${n}`, caught: a => `${a} erwischt: +2 Karten`, swapped: (a, b) => `${a} und ${b} tauschen die Hände`,
      rotated: 'Alle Hände sind weitergewandert', played: a => `${a} hat gelegt`, wins: n => `${n} hat keine Karten mehr!`, got: n => `+${n} Punkte`, gameWin: n => `${n} gewinnt!`,
      flipped: s => s === 'b' ? 'Der Tisch ist jetzt dunkel!' : 'Der Tisch ist wieder hell!', skipAll: a => `${a} überspringt alle und ist nochmal dran`,
      threw: 'legt', youGot: n => `Du ziehst +${n}!`,
      catchBtn: 'Erwischt!',
      again: 'Neues Spiel', close: 'Raum schließen', nextHand: 'Gleich geht die nächste Runde los', joined: 'Du sitzt am Tisch!', waitStart: 'Deine Karten kommen, sobald der Kapitän startet.',
      dirCw: 'Im Uhrzeigersinn', dirCcw: 'Andersherum', mustColor: 'Wähle zuerst eine Farbe', lastTip: 'Sag „Letzte Karte!“, wenn du deine vorletzte Karte legst, sonst wirst du erwischt.',
      playHere: '🎮 Auch auf diesem Gerät spielen', dockJoined: '✓ Du spielst hier mit'
    },
    es: {
      name: 'Patas Arriba', sub: 'Iguala el color o el símbolo y quédate sin cartas antes que nadie. Una carta de giro voltea toda la mesa: lo claro se vuelve oscuro.',
      colors: ['Coral', 'Sol', 'Menta', 'Cielo', 'Fucsia', 'Turquesa', 'Mandarina', 'Noche'], scan: u => `Escanea el código QR con el móvil o abre ${u} y escribe el código.`,
      players: 'Jugadores', addBot: '+ Añadir bot', start: 'Repartir y empezar', needTwo: 'Mínimo 2 jugadores (los bots cuentan)',
      rules: 'Reglas de la casa', target: 'Partida', one: 'Una mano', pts: n => `A ${n} puntos`,
      rule: { flip: ['Baraja de dos caras', 'Cada carta tiene una cara clara y otra oscura; una carta de giro voltea la mesa. Apagado: la baraja clásica.'], stack: ['Acumular castigos', '+2 sobre +2, +4 sobre +4; quien no pueda responder roba todo.'], sevenZero: ['7-0', 'Con un 7 cambias tu mano con quien elijas; con un 0 todas las manos pasan al siguiente.'],
        jumpIn: ['Colarse', '¿Tienes la misma carta que la de arriba? Échala aunque no sea tu turno.'], drawUntil: ['Robar hasta que sirva', '¿No puedes jugar? Roba hasta que salga una que sirva.'] },
      bot: 'bot', you: 'tú', yourTurn: '¡Te toca!', turnOf: n => `Turno de ${n}`, draw: 'Robar carta', pass: 'Pasar', last: '¡Última carta!', catch: n => `¡Pilla a ${n}: no dijo «última carta»!`,
      pickColor: 'Elige un color', swapWith: '¿Con quién cambias tu mano?', cancel: 'Cancelar', pending: n => `+${n} de castigo acumulado`, cards: n => `${n} cartas`,
      drew: (a, n) => `${a} robó ${n}`, hit: (a, n) => `${a} se come +${n}`, caught: a => `¡Pillado ${a}: +2 cartas!`, swapped: (a, b) => `${a} y ${b} cambiaron sus manos`,
      rotated: 'Todas las manos han pasado al siguiente', played: a => `${a} jugó`, wins: n => `¡${n} se quedó sin cartas!`, got: n => `+${n} puntos`, gameWin: n => `¡Gana ${n}!`,
      flipped: s => s === 'b' ? '¡La mesa se volvió oscura!' : '¡La mesa volvió a la luz!', skipAll: a => `${a} se salta a todos y vuelve a jugar`,
      threw: 'tira', youGot: n => `¡Robas +${n}!`,
      catchBtn: '¡Pillado!',
      again: 'Nueva partida', close: 'Cerrar la sala', nextHand: 'La siguiente mano empieza enseguida', joined: '¡Ya estás en la mesa!', waitStart: 'Tus cartas llegarán cuando el capitán empiece.',
      dirCw: 'Sentido horario', dirCcw: 'Sentido contrario', mustColor: 'Primero elige un color', lastTip: 'Di «¡Última carta!» al jugar tu penúltima carta o te pueden pillar.',
      playHere: '🎮 Jugar también en este dispositivo', dockJoined: '✓ Jugando en este dispositivo'
    },
    fr: {
      name: 'Sens Dessus Dessous', sub: 'Pose la même couleur ou le même symbole et vide ta main le premier. Une carte retournement fait basculer la table : le clair devient sombre.',
      colors: ['Corail', 'Soleil', 'Menthe', 'Ciel', 'Fuchsia', 'Turquoise', 'Mandarine', 'Nuit'], scan: u => `Scanne le QR code avec ton téléphone ou ouvre ${u} et tape le code.`,
      players: 'Joueurs', addBot: '+ Ajouter un bot', start: 'Distribuer et jouer', needTwo: 'Au moins 2 joueurs (les bots comptent)',
      rules: 'Règles maison', target: 'Partie', one: 'Une manche', pts: n => `En ${n} points`,
      rule: { flip: ['Jeu à deux faces', 'Chaque carte a une face claire et une face sombre ; une carte retournement fait basculer la table. Désactivé : le jeu classique.'], stack: ['Cumuler les pénalités', '+2 sur +2, +4 sur +4 ; celui qui ne peut pas répondre pioche tout.'], sevenZero: ['7-0', 'Un 7 échange ta main avec qui tu veux ; un 0 fait passer toutes les mains au suivant.'],
        jumpIn: ['Intercepter', 'Tu as exactement la carte du dessus ? Pose-la, même hors de ton tour.'], drawUntil: ['Piocher jusqu\'à pouvoir jouer', 'Rien à poser ? Pioche jusqu\'à tomber sur une carte jouable.'] },
      bot: 'bot', you: 'toi', yourTurn: 'À toi !', turnOf: n => `Au tour de ${n}`, draw: 'Piocher', pass: 'Passer', last: 'Dernière carte !', catch: n => `Attrape ${n} : pas de « dernière carte » !`,
      pickColor: 'Choisis une couleur', swapWith: 'Avec qui échanger ta main ?', cancel: 'Annuler', pending: n => `+${n} de pénalité en cours`, cards: n => `${n} cartes`,
      drew: (a, n) => `${a} pioche ${n}`, hit: (a, n) => `${a} prend +${n}`, caught: a => `${a} attrapé : +2 cartes`, swapped: (a, b) => `${a} et ${b} échangent leurs mains`,
      rotated: 'Toutes les mains ont tourné', played: a => `${a} a joué`, wins: n => `${n} a vidé sa main !`, got: n => `+${n} points`, gameWin: n => `${n} gagne !`,
      flipped: s => s === 'b' ? 'La table passe dans l\'ombre !' : 'La table revient à la lumière !', skipAll: a => `${a} saute tout le monde et rejoue`,
      threw: 'joue', youGot: n => `Tu pioches +${n} !`,
      catchBtn: 'Attrapé !',
      again: 'Nouvelle partie', close: 'Fermer la salle', nextHand: 'La manche suivante arrive', joined: 'Tu es à table !', waitStart: 'Tes cartes arrivent quand le capitaine lance la partie.',
      dirCw: 'Sens horaire', dirCcw: 'Sens inverse', mustColor: 'Choisis d\'abord une couleur', lastTip: 'Dis « Dernière carte ! » en posant ton avant-dernière carte, sinon on peut t\'attraper.',
      playHere: '🎮 Jouer aussi sur cet appareil', dockJoined: '✓ Tu joues sur cet appareil'
    },
    ar: {
      name: 'رأسًا على عقب', sub: 'طابِق اللون أو الرمز، وكن أول من يتخلص من أوراقه. ورقة القلب تقلب الطاولة كلها: النور يصبح ظلامًا.',
      colors: ['مرجاني', 'شمسي', 'نعناعي', 'سماوي', 'فوشيا', 'فيروزي', 'برتقالي', 'ليلي'], scan: u => `امسح رمز QR بهاتفك أو افتح ${u} واكتب الرمز.`,
      players: 'اللاعبون', addBot: '+ أضف لاعبًا آليًا', start: 'وزّع وابدأ', needTwo: 'لاعبان على الأقل (الآليون يُحسبون)',
      rules: 'قواعد البيت', target: 'اللعبة', one: 'جولة واحدة', pts: n => `حتى ${n} نقطة`,
      rule: { flip: ['أوراق بوجهين', 'لكل ورقة وجه مضيء ووجه مظلم؛ ورقة القلب تقلب الطاولة كلها. عند الإيقاف: الأوراق الكلاسيكية.'], stack: ['تكديس العقوبات', '+2 فوق +2، و+4 فوق +4؛ من لا يستطيع الرد يسحبها كلها.'], sevenZero: ['7-0', 'بالـ7 تبادل أوراقك مع من تختار، وبالـ0 تنتقل كل الأيدي إلى التالي.'],
        jumpIn: ['التدخّل', 'معك الورقة نفسها التي في الأعلى؟ ارمِها حتى لو لم يكن دورك.'], drawUntil: ['اسحب حتى تناسب', 'لا ورقة مناسبة؟ اسحب حتى تأتيك واحدة.'] },
      bot: 'آلي', you: 'أنت', yourTurn: 'دورك!', turnOf: n => `دور ${n}`, draw: 'اسحب ورقة', pass: 'تمرير', last: 'آخر ورقة!', catch: n => `امسك ${n}: لم يقل «آخر ورقة»!`,
      pickColor: 'اختر لونًا', swapWith: 'مع من تتبادل أوراقك؟', cancel: 'إلغاء', pending: n => `عقوبة متراكمة +${n}`, cards: n => `${n} أوراق`,
      drew: (a, n) => `${a} سحب ${n}`, hit: (a, n) => `${a} أخذ +${n}`, caught: a => `أُمسك ${a}: +2 ورقة`, swapped: (a, b) => `${a} و${b} تبادلا الأوراق`,
      rotated: 'انتقلت كل الأيدي', played: a => `${a} لعب`, wins: n => `${n} أنهى أوراقه!`, got: n => `+${n} نقطة`, gameWin: n => `${n} فاز!`,
      flipped: s => s === 'b' ? 'انقلبت الطاولة إلى الظلام!' : 'عادت الطاولة إلى النور!', skipAll: a => `${a} تخطّى الجميع ويلعب مرة أخرى`,
      threw: 'لعب', youGot: n => `سحبت +${n}!`,
      catchBtn: 'أمسكتك!',
      again: 'لعبة جديدة', close: 'أغلق الغرفة', nextHand: 'الجولة التالية بعد قليل', joined: 'أنت على الطاولة!', waitStart: 'ستصلك أوراقك عندما يبدأ القائد اللعبة.',
      dirCw: 'مع عقارب الساعة', dirCcw: 'عكس عقارب الساعة', mustColor: 'اختر لونًا أولًا', lastTip: 'قل «آخر ورقة!» وأنت تلعب الورقة قبل الأخيرة، وإلا قد يمسكونك.',
      playHere: '🎮 العب على هذا الجهاز أيضًا', dockJoined: '✓ تلعب على هذا الجهاز'
    }
  };
  const SYM = { skip: '⊘', skipAll: '⊘⊘', rev: '⇄', d1: '+1', d2: '+2', d5: '+5', wild: '✦', w2: '+2', w4: '+4', wdc: '+?', flip: '⇅' };
  const sym = v => SYM[v] ?? v;
  let pick = null, dockPick = null; // a wild or 7 waiting for the colour / the swap partner
  let seenN = 0, lastKey = '', dockKey = '', SIDE = 'a';
  const fx = { n: null, at: 0, side: null, flipAt: 0 }; const log = []; let prevHand = null, prevSide = null; // TV effects survive re-renders: elapsed time becomes a negative delay

  // a card face; dark faces are the dark colours, a wild takes the side it lies on (its back shows the other one)
  const card = (f, cls = '', attrs = '', dk = f.c === null ? SIDE === 'b' : f.c >= 4, css = '') =>
    `<span class="sc ${f.c === null ? 'wild' : ''} ${dk ? 'dk' : ''} ${/^\d$/.test(f.v) ? '' : 'act'} ${f.v === 'skipAll' ? 'two' : ''} ${cls}" style="--cc:${f.c === null ? '#1b1433' : COLORS[f.c]};${css}" ${attrs}>
    <i class="k1">${sym(f.v)}</i><b>${sym(f.v)}</b><i class="k2">${sym(f.v)}</i></span>`;
  // your hand grouped by colour, numbers before symbols, wild cards last
  const ORDER = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'skip', 'skipAll', 'rev', 'flip', 'd1', 'd2', 'd5', 'wild', 'w2', 'w4', 'wdc'];
  const sorted = hand => [...hand].sort((a, b) => (a.c ?? 99) - (b.c ?? 99) || ORDER.indexOf(a.v) - ORDER.indexOf(b.v));
  const back = (cls = '') => `<span class="sc back ${cls}"><b>TY</b></span>`;
  const logo = n => { const i = n.lastIndexOf(' '); return i < 0 ? n : `${n.slice(0, i)} <span class="turn">${n.slice(i + 1)}</span>`; }; // the last word stands on its head
  const since = at => `animation-delay:-${Math.max(0, Date.now() - at)}ms`;
  const STEP = 300, FLY = 700; // dealing on the TV: one card every STEP ms, each in the air for FLY ms
  let tvKey = '';

  let lastH = null;
  globalThis.addEventListener?.('masa-3d-ready', () => { if (lastH?.tv() && lastH.R()?.game === 'storm') { tvKey = ''; draw(lastH); } });
  function draw(h) {
    lastH = h;
    const R = h.R(), T = TXT[R.lang] || TXT.en;
    SIDE = R.side || 'a';
    if (pick && !R.hand.some(c => c.id === pick.id)) pick = null; // the card left the hand (swap, turn timer)
    h.setDocLang(R.lang);
    document.body.classList.toggle('is-tv', h.tv());
    document.body.classList.add('storm-on');
    if (h.tv() && R.phase !== 'play') globalThis.MasaStage?.update({ theme: 'lobby', phase: 'lobby', turn: 0, route: [] });
    else globalThis.MasaStage?.hide(); // the table brings its own arena
    h.header();
    h.music?.(R.phase === 'play' ? (SIDE === 'b' ? 'cardsDark' : 'cards') : R.phase === 'lobby' ? 'lobby' : 'end');
    // sounds and the TV's big pop for what just happened on the table
    if (R.last && R.last.n !== seenN) {
      if (seenN && h.tv() && R.last.card && R.players.find(p => p.id === R.last.by)?.count === 1) h.sfx('win'); // last card: the big moment
      else if (seenN) h.sfx(R.last.caught ? 'sad' : R.last.flip ? 'whoosh' : R.last.hit || R.last.drew > 1 ? 'whoosh' : R.last.card ? 'tap' : 'tick');
      if (seenN && !h.tv() && (R.last.hit?.id === R.me || R.last.caught === R.me)) navigator.vibrate?.([60, 40, 60]);
      seenN = R.last.n;
      log.unshift({ t: event(R, T), c: R.last.card || null, side: SIDE });
      log.length = Math.min(log.length, 4);
    }
    // your turn: the phone buzzes and chimes, like a nudge across the table
    const mineNow = !h.tv() && R.phase === 'play' && R.cur === R.me;
    if (mineNow && !draw.mine) { navigator.vibrate?.([40, 30, 40]); h.sfx('join'); }
    draw.mine = mineNow;
    if (h.tv()) {
      // the TV redraws only when the table changes, so running animations are never cut short
      const key = JSON.stringify([R, R.phase === 'lobby' && h.joinUrl(), !!h.hasPlayer?.()]);
      if (key !== tvKey) {
        tvKey = key;
        const fresh = R.phase === 'play' && R.last && R.last.n !== fx.n;
        h.A.innerHTML = tv(h, R, T, fresh);
        const t3 = globalThis.MasaTable3D;
        if (R.phase === 'play' && !reduced()) t3?.show(h.A.querySelector('.st-table'), R, look3d, fresh && !!R.last.card,
          R.players.map(p => ({ el: h.A.querySelector(`.st-seat[data-id="${p.id}"] .fan`), count: p.count, faces: p.backs?.map(f => ({ ...look3d(f), dark: f.c === null ? SIDE !== 'b' : f.c >= 4 })) })));
        else t3?.hide();
        if (fresh) tvFx(h, R);
      }
    }
    else {
      const key = [R.turn, R.phase, R.side, pick?.id, pick?.step].join(':');
      if (key !== lastKey) { lastKey = key; h.A.innerHTML = phone(h, R, T); phoneFx(R); }
    }
    h.after();
  }

  const name = (R, id) => R.players.find(p => p.id === id)?.name || '?';
  function event(R, T) {
    const l = R.last;
    if (!l) return '';
    if (l.caught) return T.caught(name(R, l.caught));
    if (l.flip) return T.flipped(l.flip);
    if (l.skipAll) return T.skipAll(name(R, l.by));
    if (l.swap) return T.swapped(name(R, l.by), name(R, l.swap));
    if (l.rotate) return T.rotated;
    if (l.hit) return `${T.played(name(R, l.by))} → ${T.hit(name(R, l.hit.id), l.hit.n)}`;
    if (l.drew) return T.drew(name(R, l.by), l.drew);
    return T.played(name(R, l.by));
  }
  // the one big sign over the pile for an action
  function popSign(R) {
    const l = R.last;
    if (!l || l.drew) return '';
    if (l.flip) return SYM.flip;
    if (R.pending) return '+' + R.pending;
    if (l.caught) return '+2';
    if (l.hit) return '+' + l.hit.n;
    if (l.skipAll) return SYM.skipAll;
    return { skip: SYM.skip, rev: SYM.rev }[l.card?.v] || '';
  }
  const ruleBtns = (R, T, act) => `<div class="st-rules">${Object.keys(T.rule).map(k => `<button class="btn st-rule ${R.rules[k] ? 'on' : ''}" ${act ? `data-act="st" data-t="rules" data-v='${JSON.stringify({ [k]: !R.rules[k] })}'` : 'disabled'} aria-pressed="${R.rules[k]}"><b>${T.rule[k][0]}</b><small>${T.rule[k][1]}</small></button>`).join('')}</div>
    <div class="seg">${[0, 200, 500].map(n => `<button class="btn sm ${R.rules.target === n ? 'on' : ''}" ${act ? `data-act="st" data-t="rules" data-v='{"target":${n}}'` : 'disabled'}>${n ? T.pts(n) : T.one}</button>`).join('')}</div>`;
  const seatList = (h, R, T, edit) => `<ul class="st-seats">${R.players.map(p => `<li>${h.face(p, 'sm')}<span class="nm">${h.esc(p.name)}</span>${p.bot ? `<em>${T.bot}</em>` : ''}${p.id === R.me ? `<em>${T.you}</em>` : ''}
    ${edit && p.bot ? `<button class="x" data-act="st" data-t="unbot" data-v='{"id":"${p.id}"}' aria-label="×">×</button>` : ''}</li>`).join('')}</ul>`;

  // three curved arrows round the table; mirrored when play runs the other way
  const ARROWS = [0, 1, 2].map(k => {
    const p = a => [50 + 44 * Math.cos(a * Math.PI / 180), 50 + 44 * Math.sin(a * Math.PI / 180)].map(n => n.toFixed(2)).join(' ');
    return `<path d="M ${p(k * 120 + 12)} A 44 44 0 0 1 ${p(k * 120 + 92)}" marker-end="url(#st-head)"/>`;
  }).join('');
  const arrows = ccw => `<div class="st-arrows ${ccw ? 'ccw' : ''}"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><marker id="st-head" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0 10 5 0 10z"/></marker></defs>${ARROWS}</svg></div>`;
  // a stable little tilt for each card under the top one
  const tilt = (f, i) => ((f.v.charCodeAt(0) * 7 + (f.c ?? 3) * 13 + i * 29) % 50) - 25;

  // ---------- TV: the table ----------
  function tv(h, R, T, fresh) {
    if (R.phase === 'lobby') {
      const url = h.joinUrl();
      return `<section class="tv st-lobby">
        <div class="join-box"><h1 class="st-logo">${logo(T.name)}</h1><p class="lead">${T.sub}</p>
          <p class="tiny">${T.scan(h.esc(url.replace(/^https?:\/\//, '').replace(/\?room=.*/, '')))}</p>
          <div class="qr">${globalThis.roomQR ? roomQR(url) : ''}</div><div class="code">${h.esc(R.code)}</div>
          ${h.hasPlayer?.() ? `<span class="dock-joined-pill">${T.dockJoined}</span>` : `<button class="btn play-here" data-act="play-here">${T.playHere}</button>`}</div>
        <div class="lobby-side"><div class="st-players-head"><h2>${T.players} <small>${R.players.length}/8</small></h2>
          <button class="btn sm" data-act="st" data-t="bot" ${R.players.length >= 8 ? 'disabled' : ''}>${T.addBot}</button></div>${seatList(h, R, T, true)}
          <h2>${T.rules}</h2>${ruleBtns(R, T, true)}
          <button class="btn primary" data-act="st" data-t="start" data-auto ${R.players.length < 2 ? 'disabled' : ''}>${R.players.length < 2 ? T.needTwo : T.start}</button></div></section>`;
    }
    if (R.phase !== 'play') return result(h, R, T, true);
    const now = Date.now();
    if (R.last?.n !== fx.n) { fx.n = R.last?.n; fx.at = fx.n == null ? 0 : now; }
    if (R.side !== fx.side) { if (fx.side) fx.flipAt = now; fx.side = R.side; }
    const lastOne = R.last?.card && R.players.find(p => p.id === R.last.by)?.count === 1;
    const sign = now - fx.at < 1700 && !lastOne ? popSign(R) : '';
    const one = lastOne && now - fx.at < 3200 ? R.players.find(p => p.id === R.last.by) : null;
    const curP = R.players.find(p => p.id === R.cur);
    const flipping = now - fx.flipAt < 1200;
    const n = R.players.length, L = R.last || {};
    const pos = i => { const a = (90 + i * 360 / n) * Math.PI / 180; return [50 + 40 * Math.cos(a), 56 + 26 * Math.sin(a)]; }; // first seat at the bottom, clear of the timer
    const pc = L.card ? (L.card.c === null ? COLORS[R.color] : COLORS[L.card.c]) : COLORS[R.color];
    // who just drew, and how many: those cards fly from the deck to that seat
    const taker = L.hit ? [L.hit.id, L.hit.n] : L.caught ? [L.caught, 2] : L.drew ? [L.by, L.drew] : null;
    const owed = fresh && taker && !reduced() ? taker[1] : 0; // still in the deck: tvFx deals them one by one
    const seats = R.players.map((p, i) => {
      const [x, y] = pos(i);
      const hit = taker && p.id === taker[0];
      const tag = hit ? `<i class="tag-ev ${L.drew ? 'drew' : 'hit'}">+${taker[1]}</i>` : '';
      const have = hit ? p.count - owed : p.count; // the count grows card by card as the dealt cards land
      const shown = Math.min(p.count, 14), wait = hit ? Math.min(shown, owed) : 0; // the fan's last `wait` cards appear as they land
      const cls = k => `mini ${k >= shown - wait ? 'wait' : ''}`;
      const fan = (p.backs ? p.backs.slice(-shown).map((f, k) => card(f, cls(k), '', f.c === null ? SIDE !== 'b' : f.c >= 4))
        : Array.from({ length: shown }, (_, k) => `<span class="sc back ${cls(k)}"><b>TY</b></span>`)).join('');
      return `<div data-id="${p.id}" class="st-seat ${p.count === 1 ? 'one' : ''} ${p.id === R.cur ? 'now' : ''} ${hit ? (L.drew ? 'drew' : 'hit') : ''}" style="--x:${x.toFixed(1)}%;--y:${y.toFixed(1)}%">${p.id === R.cur ? '<i class="tag-now" aria-hidden="true">▼</i>' : ''}${tag}
        <div class="plate">${h.face(p, 'sm')}<span class="tag">${h.esc(p.name)}</span><b class="cnt ${hit && owed ? 'up' : ''}" data-to="${p.count}">${have}</b>${p.score ? `<small class="pts">${p.score}</small>` : ''}</div>
        <div class="fan ${shown > 8 ? 'many' : ''}">${fan}</div>${p.count === 1 ? `<i class="lastflag">${T.last}</i>` : ''}</div>`;
    }).join('');
    const heavyHit = Boolean(L.n && now - fx.at < 900 && (L.flip || L.caught || (L.hit?.n >= 4) || L.skipAll || ['d5', 'wdc', 'w4'].includes(L.card?.v)));
    const softHit = Boolean(!heavyHit && L.n && now - fx.at < 700 && (L.hit || (L.drew && L.drew > 1)));
    const impact = Boolean(L.card && now - fx.at < 850);
    const deckCard = cls => R.deckBack ? card(R.deckBack, cls, '', R.deckBack.c === null ? SIDE !== 'b' : R.deckBack.c >= 4) : back(cls);
    return `<section class="tv st-table side-${SIDE} ${heavyHit ? 'shake-hard' : softHit ? 'shake-soft' : ''}" style="--tc:${COLORS[R.color]};--pc:${pc}">
      <div class="st-floor" aria-hidden="true"></div>
      <ol class="st-log">${log.slice(1).map(e => `<li>${e.c ? card(e.c, 'mini', '', e.c.c === null ? e.side === 'b' : e.c.c >= 4) : ''}<span>${h.esc(e.t)}</span></li>`).join('')}</ol>
      <div class="st-arena ${flipping ? 'flipping' : ''}" style="${flipping ? since(fx.flipAt) : ''}"><div class="st-ring"></div><div class="st-glow"></div>${arrows(R.dir < 0)}</div>
      <div class="st-top"><p class="st-turn">${curP ? h.face(curP, 'sm') : ''}<span>${T.turnOf(h.esc(name(R, R.cur)))}</span> · <span class="st-colorname">${T.colors[R.color]}</span></p>
        <p class="st-event">${L.card ? card(L.card, 'mini') : ''}${h.esc(event(R, T))}${R.pending ? ` · <b>${T.pending(R.pending)}</b>` : ''}</p></div>
      ${seats}
      <div class="st-deck">${deckCard('b3')}${deckCard('b2')}${deckCard('')}<small>${R.deckLeft}</small></div>
      <div class="st-pile"><div class="halo"></div>${impact ? `<div class="st-shockwave" style="${since(fx.at)}"></div><div class="st-sparks" style="${since(fx.at)}"><i></i><i></i><i></i><i></i><i></i><i></i></div>` : ''}${(R.under || []).map((f, i) => card(f, 'under', '', undefined, `--t:${tilt(f, i)}deg;--d:${tilt(f, i) * .7}px`)).join('')}
        ${R.top ? card(R.top, 'top') : ''}</div>
      ${flipping ? `<div class="st-flipbanner" style="${since(fx.flipAt)}"><span>${h.esc(T.flipped(SIDE))}</span></div>` : ''}
      ${one ? `<div class="st-takeover" style="${since(fx.at)}"><div class="rays" style="${since(fx.at)}"></div><div class="tk-face" style="${since(fx.at)}">${h.face(one, 'xl')}</div><h2 style="${since(fx.at)}">${T.last}</h2><p>${h.esc(one.name)}</p></div>` : ''}
      ${sign ? `<div class="st-pop" style="${since(fx.at)}">${sign}${taker && !L.drew ? `<small>${h.esc(name(R, taker[0]))}</small>` : ''}</div>` : ''}
      <div class="timer" aria-hidden="true"><i></i><b></b></div></section>`;
  }

  function result(h, R, T, onTv) {
    const res = R.result, w = R.players.find(p => p.id === res?.winner);
    const ranked = [...R.players].sort((a, b) => b.score - a.score);
    return `<section class="${onTv ? 'tv' : 'phone center'} st-result">${h.face(w, onTv ? 'xl' : 'lg')}
      <h1>${R.phase === 'end' ? T.gameWin(h.esc(w?.name)) : T.wins(h.esc(w?.name))}</h1><p class="st-got">${T.got(res?.got || 0)}</p>
      <ol class="st-score">${ranked.map(p => `<li>${h.face(p, 'xs')}<span class="nm">${h.esc(p.name)}</span><b>${p.score}</b></li>`).join('')}</ol>
      ${R.phase === 'end' ? (R.canControl ? `<button class="btn primary" data-act="st" data-t="again" data-auto>${T.again}</button><button class="btn" data-act="st" data-t="close">${T.close}</button>` : '') : `<p class="hint">${T.nextHand}</p><div class="timer" aria-hidden="true"><i></i><b></b></div>`}</section>`;
  }

  // ---------- phone: your hand ----------
  function phone(h, R, T) {
    const me = R.players.find(p => p.id === R.me);
    const top = `<div class="me-bar">${h.face(me, 'sm')}<b class="nm">${h.esc(me?.name)}</b><span>${me?.score ?? 0}</span></div>`;
    if (R.phase === 'lobby') {
      return `${top}<section class="phone center st-plobby"><h1 class="st-logo sm">${logo(T.name)}</h1>
        <div class="room-code-pill"><span>${h.esc(R.code)}</span>${globalThis.roomQR ? `<details class="qr-toggle"><summary>QR</summary><div class="qr sm">${roomQR(h.joinUrl())}</div></details>` : ''}</div>
        <p>${R.canControl ? T.sub : T.waitStart}</p>${seatList(h, R, T, R.canControl)}
        ${R.canControl ? `<button class="btn" data-act="st" data-t="bot" ${R.players.length >= 8 ? 'disabled' : ''}>${T.addBot}</button>${ruleBtns(R, T, true)}
        <button class="btn primary" data-act="st" data-t="start" ${R.players.length < 2 ? 'disabled' : ''}>${R.players.length < 2 ? T.needTwo : T.start}</button>` : ''}</section>`;
    }
    if (R.phase !== 'play') return top + result(h, R, T, false);
    const mine = R.cur === R.me;
    const ok = new Set(R.playable);
    const others = R.players.filter(p => p.id !== R.me);
    if (pick) {
      const b = SIDE === 'b' ? 4 : 0;
      const sheet = pick.step === 'color'
        ? `<h2>${T.pickColor}</h2><div class="st-colors">${[0, 1, 2, 3].map(j => `<button class="st-color" style="--cc:${COLORS[b + j]}" data-act="st" data-t="color" data-v="${b + j}">${T.colors[b + j]}</button>`).join('')}</div>`
        : `<h2>${T.swapWith}</h2><div class="st-swap">${others.map(p => `<button class="btn" data-act="st" data-t="swap" data-v="${p.id}">${h.face(p, 'xs')} ${h.esc(p.name)} · ${T.cards(p.count)}</button>`).join('')}</div>`;
      return `${top}<section class="phone center st-pick side-${SIDE}">${card(R.hand.find(c => c.id === pick.id) || { c: null, v: 'wild' }, 'big')}${sheet}<button class="link" data-act="st" data-t="cancel">${T.cancel}</button></section>`;
    }
    // a gentle fan: the cards lean out from the middle and dip at the ends
    const fresh = new Set(prevHand ? R.hand.filter(c => !prevHand.has(c.id)).map(c => c.id) : []);
    prevHand = new Set(R.hand.map(c => c.id));
    const hand = sorted(R.hand), order = R.hand.filter(c => fresh.has(c.id)).map(c => c.id); // drawn order
    const sideFlipped = Boolean(prevSide && prevSide !== SIDE);
    prevSide = SIDE;
    const rows = hand.length > 14 ? [hand.slice(0, Math.ceil(hand.length / 2)), hand.slice(Math.ceil(hand.length / 2))] : [hand]; // a big hand takes two rows, so nothing runs off the screen
    return `${top}<section class="phone st-phone side-${SIDE} ${mine ? 'mine' : ''}" style="--tc:${COLORS[R.color]}">
      <div class="st-opps">${others.map(p => `<span data-id="${p.id}" class="${p.id === R.cur ? 'now' : ''} ${p.count === 1 ? 'one' : ''} ${(R.last?.hit?.id || R.last?.caught) === p.id ? 'hit' : ''}">${h.face(p, 'xs')}<b>${p.count}</b></span>`).join('')}</div>
      <div class="st-mid">${R.top ? card(R.top, 'mid') : ''}<div><p class="st-status">${mine ? T.yourTurn : T.turnOf(h.esc(name(R, R.cur)))}</p>
        <p class="tiny">${T.colors[R.color]}${R.pending ? ` · <b class="st-pend">${T.pending(R.pending)}</b>` : ''}</p></div></div>
      ${others.filter(p => p.count === 1).map(p => `<p class="st-oneline">${h.face(p, 'xs')} ${h.esc(p.name)}: ${T.last}</p>`).join('')}
      <p class="st-evline">${R.last?.card ? card(R.last.card, 'mini') : ''}<span>${h.esc(event(R, T))}</span></p>
      ${R.last?.hit?.id === R.me || R.last?.caught === R.me ? `<p class="st-hitme">${T.youGot(R.last.hit?.n || 2)}</p>` : ''}
      ${mine ? '<div class="timer" aria-hidden="true"><i></i><b></b></div>' : ''}
      ${rows.map(row => { const m = (row.length - 1) / 2, st = Math.min(4, 26 / Math.max(1, row.length)); return `<div class="hand ${sideFlipped ? 'side-flip' : ''}" style="--n:${row.length}">${row.map((c, i) => card(c, `${ok.has(c.id) ? 'on' : 'off'} ${fresh.has(c.id) ? 'new' : ''}`,
        ok.has(c.id) ? `data-act="st" data-t="play" data-v="${c.id}" role="button" tabindex="0"` : '', undefined,
        `--r:${((i - m) * st).toFixed(1)}deg;--y:${(Math.abs(i - m) ** 2 * st * 0.35).toFixed(1)}px${fresh.has(c.id) ? `;animation-delay:${order.indexOf(c.id) * 170}ms` : ''}`)).join('')}</div>`; }).join('')}
      <div class="st-actions"><button class="btn st-last ${me.safe ? 'done' : ''}" data-act="st" data-t="last">${T.last}</button><button class="btn st-catch" data-act="st" data-t="catch">${T.catchBtn}</button></div>
      <div class="st-actions">
        ${mine && !R.drawn ? `<button class="btn primary" data-act="st" data-t="draw">${R.pending ? `+${R.pending}` : T.draw}</button>` : ''}
        ${mine && R.drawn ? `<button class="btn" data-act="st" data-t="pass">${T.pass}</button>` : ''}</div>
</section>`; // no reminders: people keep track of "last card" themselves
  }

  // phone: the played card flies in from whoever played it; drawn cards fly from the pile to whoever draws, one by one
  function phoneFx(R) {
    const L = R.last, first = phoneFx.n === undefined;
    if (!L || L.n === phoneFx.n) return;
    phoneFx.n = L.n;
    if (first || R.phase !== 'play' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const top = document.querySelector('.st-mid .sc');
    const spot = id => id === R.me ? document.querySelector('.hand') : document.querySelector(`.st-opps [data-id="${id}"]`);
    if (!top) return;
    const [tx, ty] = mid(top);
    if (L.card && spot(L.by)) {
      const [fx0, fy0] = mid(spot(L.by));
      top.animate([{ transform: `translate(${fx0 - tx}px, ${fy0 - ty}px) rotate(30deg) scale(.4)` }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.2, .9, .3, 1)' });
    }
    const taker = L.hit ? [L.hit.id, L.hit.n] : L.caught ? [L.caught, 2] : L.drew ? [L.by, L.drew] : null;
    if (!taker || taker[0] === R.me || !spot(taker[0])) return; // your own new cards arrive in your hand one by one
    const [gx, gy] = mid(spot(taker[0]));
    for (let i = 0; i < Math.min(taker[1], 10); i++) {
      const c = document.createElement('span');
      c.className = 'sc back mini st-flyer';
      c.innerHTML = '<b>TY</b>';
      c.style.cssText = `left:${tx}px;top:${ty}px`;
      document.body.append(c);
      c.animate([{ transform: 'translate(-50%, -50%) scale(1.6)', opacity: 1 }, { transform: `translate(calc(-50% + ${gx - tx}px), calc(-50% + ${gy - ty}px)) rotate(25deg) scale(.8)`, opacity: .9 }],
        { duration: 520, delay: 160 + i * 140, easing: 'cubic-bezier(.3, .7, .3, 1)', fill: 'both' }).onfinish = () => c.remove();
    }
  }

  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mid = el => { const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
  // TV: the played card flies big from the player's seat onto the pile; drawn cards leave the deck one by one,
  // arc over the table to the seat that takes them, and its count and fan grow as each one lands
  // what a card face looks like, for the 3D table's painted textures
  const look3d = f => ({ color: f.c === null ? '#1b1433' : COLORS[f.c], sym: sym(f.v), wild: f.c === null, dark: f.c === null ? SIDE === 'b' : f.c >= 4 });
  function tvFx(h, R) {
    const L = R.last, A = h.A, n = L.n;
    if (reduced()) return;
    const seat = id => A.querySelector(`.st-seat[data-id="${id}"]`);
    const taker3 = L.hit ? [L.hit.id, L.hit.n] : L.caught ? [L.caught, 2] : L.drew ? [L.by, L.drew] : null;
    // each dealt card that lands: a tick, one more in the fan, the count climbs
    const land = (to, taker, flights) => i => {
      if (fx.n !== n) return; // the table moved on and was redrawn
      h.sfx('tick');
      const cnt = to.querySelector('.cnt.up'), slot = to.querySelector('.fan .wait');
      slot?.classList.replace('wait', 'land');
      if (cnt) { cnt.textContent = +cnt.dataset.to - taker[1] + Math.round((i + 1) / flights * taker[1]); cnt.classList.toggle('up', i < flights - 1); }
      to.querySelector('.plate')?.animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 220, composite: 'add' });
    };
    if (globalThis.MasaTable3D?.active) {
      const to = taker3 && seat(taker3[0]), flights = taker3 ? Math.min(taker3[1], 12) : 0;
      const heavy = !!(L.flip || L.caught || L.hit?.n >= 4 || L.skipAll || ['d5', 'wdc', 'w4'].includes(L.card?.v));
      globalThis.MasaTable3D.fx(R, { from: L.card && seat(L.by)?.querySelector('.plate'), to: to && (to.querySelector('.fan') || to), n: flights, heavy, onLand: to && land(to, taker3, flights) });
      return;
    }
    const top = A.querySelector('.st-pile .sc.top');
    if (L.card && top && seat(L.by)) {
      const [sx, sy] = mid(seat(L.by).querySelector('.plate')), [tx, ty] = mid(top);
      top.animate([{ transform: `translate(${sx - tx}px, ${sy - ty}px) rotate(-50deg) scale(.45)`, filter: 'brightness(1.6)' },
        { transform: `translate(${(sx - tx) * .3}px, ${(sy - ty) * .3 - 90}px) rotate(12deg) scale(1.35)`, offset: .6 },
        { transform: 'rotate(-4deg)', filter: 'none' }], { duration: 760, easing: 'cubic-bezier(.25, .8, .3, 1)' });
    }
    const taker = L.hit ? [L.hit.id, L.hit.n] : L.caught ? [L.caught, 2] : L.drew ? [L.by, L.drew] : null;
    const deck = A.querySelector('.st-deck .sc:not(.b2):not(.b3)'), to = taker && seat(taker[0]);
    if (!to || !deck) return;
    const flights = Math.min(taker[1], 12), [dx, dy] = mid(deck), w = deck.getBoundingClientRect().width;
    const [gx, gy] = mid(to.querySelector('.fan') || to);
    const start = L.card ? 650 : 120; // a penalty is dealt once the card that caused it has landed
    for (let i = 0; i < flights; i++) {
      const c = document.createElement('span');
      c.className = 'sc back st-flyer';
      c.innerHTML = '<b>TY</b>';
      c.style.cssText = `left:${dx}px;top:${dy}px;--w:${w}px`;
      document.body.append(c);
      const lift = Math.min(160, Math.hypot(gx - dx, gy - dy) * .3);
      c.animate([{ transform: 'translate(-50%, -50%) rotate(-8deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${(gx - dx) / 2}px), calc(-50% + ${(gy - dy) / 2 - lift}px)) rotate(180deg) scale(1.1)`, offset: .5 },
        { transform: `translate(calc(-50% + ${gx - dx}px), calc(-50% + ${gy - dy}px)) rotate(370deg) scale(.32)`, opacity: .95 }],
        { duration: FLY, delay: start + i * STEP, easing: 'cubic-bezier(.4, .1, .4, 1)', fill: 'both' }).onfinish = () => { c.remove(); land(to, taker, flights)(i); };
    }
  }

  function drawDock(h) {
    const R = h.R();
    if (!R || R.phase !== 'play') {
      dockPick = null;
      dockKey = '';
      if (h.D.innerHTML) h.D.innerHTML = '';
      return;
    }
    const T = TXT[R.lang] || TXT.en;
    SIDE = R.side || 'a';
    if (dockPick && !R.hand.some(c => c.id === dockPick.id)) dockPick = null;
    const key = [R.turn, R.phase, R.side, dockPick?.id, dockPick?.step, R.cur === R.me, R.drawn, R.hand.map(c => c.id).join()].join(':');
    if (key === dockKey) return;
    dockKey = key;
    const saved = pick;
    pick = dockPick;
    try {
      h.D.innerHTML = `<div class="dock-storm-wrap">${phone(h, R, T)}</div>`;
    } finally {
      pick = saved;
    }
    h.after?.();
  }

  async function click(b, h) {
    const R = h.R(), t = b.dataset.t, v = b.dataset.v;
    const isDock = !!h.isDock;
    const getPick = () => (isDock ? dockPick : pick);
    const setPick = val => { if (isDock) dockPick = val; else pick = val; };
    const refresh = () => (isDock ? drawDock(h) : draw(h));
    const send = (type, extra = {}) => h.act(type, extra, isDock);
    if (t === 'play') {
      const c = R.hand.find(x => x.id === v);
      if (!c) return;
      const swap = c.v === '7' && R.rules.sevenZero && R.players.length > 1;
      if (c.c === null || swap) { setPick({ id: c.id, step: c.c === null ? 'color' : 'swap' }); refresh(); return; }
      navigator.vibrate?.(20);
      return send('play', { card: c.id });
    }
    if (t === 'color') { const p = getPick(); if (!p) return; setPick(null); return send('play', { card: p.id, color: Number(v) }); }
    if (t === 'swap') { const p = getPick(); if (!p) return; setPick(null); return send('play', { card: p.id, with: v }); }
    if (t === 'cancel') { setPick(null); return refresh(); }
    if (['rules', 'unbot'].includes(t)) return send(t, JSON.parse(v));
    return send(t);
  }

  // shared by app.js: a new room resets the local choices
  const reset = () => { tvKey = ''; phoneFx.n = undefined; pick = null; dockPick = null; seenN = 0; lastKey = ''; dockKey = ''; fx.n = null; fx.side = null; log.length = 0; prevHand = null; prevSide = null; };
  globalThis.MasaStorm = { draw, drawDock, click, reset, text: lang => TXT[lang] || TXT.en };
})();
