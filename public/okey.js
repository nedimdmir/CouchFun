// Okey & 101: emerald-felt tabletop, wooden two-row rack (ıstaka), gifts & table chat.
(() => {
  'use strict';

  const GIFT_META = {
    tea: ['☕', 'Çay'],
    flower: ['🌹', 'Gül'],
    nazar: ['🧿', 'Nazar'],
    cake: ['🍰', 'Pasta'],
    crown: ['👑', 'Taç'],
    confetti: ['🎉', 'Konfeti']
  };
  const GIFT_KEYS = Object.keys(GIFT_META);

  const TXT = {
    tr: {
      name: 'Okey & 101',
      sub: 'İster Düz Okey ister 101! Taşlarını diz, elini aç, hediye gönder ve masada sohbet et.',
      variants: { '101': '101 Okey', classic: 'Düz Okey' },
      variantDesc: { '101': '101 puanla ya da 5 çiftle el aç, taş işle, en az ceza ile kazan.', classic: '14 taşı seri veya 7 çift yap, 15. taşı atıp bitir!' },
      rounds: n => `${n} El`,
      players: 'Oyuncular', addBot: '+ Bot ekle', start: 'Dağıt ve başla', needTwo: 'En az 2 oyuncu (botlar sayılır)',
      scan: u => `Telefonunla QR kodu okut ya da ${u} adresine girip kodu yaz.`,
      playHere: '🎮 Bu cihazla da oyna', dockJoined: '✓ Bu cihazda oynuyorsun', dockTitle: 'Istakam',
      bot: 'bot', you: 'sen',
      yourTurn: 'Sıra sende!', turnOf: n => `Sıra: ${n}`,
      drawStep: 'Yer\'den ya da yandan taş çek', playStep: 'Taş seç ve at (veya el aç / bitir)',
      drawDeck: 'Yer\'den Çek', drawSide: 'Yandan Al', discard: 'Taş At', finish: '🏆 Bitir!',
      openRuns: n => `El Aç (${n})`, openPairs: n => `Çift Aç (${n})`, openMore: n => `Per Aç (${n}p)`, openMorePairs: n => `Çift Aç (${n})`, layoff: 'Taş İşle',
      dropDiscard: '⬆ Taşı ıstaka dışına bırak: Taş At', dropFinish: '🏆 Buraya bırak: Oyunu Bitir!', dragDrawHint: 'Sürükleyip ıstakanda istediğin yere koy',
      sortRuns: 'Seri Diz', sortPairs: 'Çift Diz', pickTile: 'Atmak için ıstakadan bir taş seç',
      giftBtn: '🎁 Hediye', chatBtn: '💬 Sohbet', giftTitle: 'Kime hediye göndereceksin?', chatPh: 'Masaya mesaj yaz…', send: 'Gönder',
      openedTag: 'Açtı ✓', pairsTag: 'Çift ✓', deckLeft: 'Yer', indicator: 'Gösterge', okeyTile: 'Okey',
      openMeldsTitle: 'Açık Perler', tilesCount: n => `${n} taş`, waitStart: 'Kaptan oyunu başlatınca taşların gelecek.',
      roundWin: (n, v) => `${n} eli kazandı${v ? ' (Okeyle!)' : '!'}`, drawOut: 'Yerde taş bitti — berabere!',
      gameWin: n => `Masa şampiyonu: ${n}!`, nextRound: 'Sonraki El ▶', again: 'Yeni Oyun', close: 'Odayı Kapat',
      gifts: { tea: 'Çay', flower: 'Gül', nazar: 'Nazarlık', cake: 'Pasta', crown: 'Taç', confetti: 'Konfeti' },
      giftSent: (a, b, g) => `${a} → ${b}: ${g}`,
      quick: ['Elinize sağlık!', 'Çaylar benden ☕', 'Geliyor 101!', 'Hadi bakalım 👏', 'Bu taş bana lazımdı 😎', 'Dikkat Okey bende!']
    },
    en: {
      name: 'Okey & 101',
      sub: 'Play Classic Okey or 101! Arrange your wooden rack, meld sets, send gifts and chat at the table.',
      variants: { '101': '101 Okey', classic: 'Classic Okey' },
      variantDesc: { '101': 'Open with 101+ points or 5 pairs, lay off tiles, keep penalties lowest.', classic: 'Complete 14 tiles into runs/sets or 7 pairs, discard the 15th to win!' },
      rounds: n => `${n} Hands`,
      players: 'Players', addBot: '+ Add Bot', start: 'Deal & Start', needTwo: 'At least 2 players (bots count)',
      scan: u => `Scan the QR code with your phone or open ${u} and enter the code.`,
      playHere: '🎮 Play on this device too', dockJoined: '✓ Playing on this device', dockTitle: 'My Rack',
      bot: 'bot', you: 'you',
      yourTurn: 'Your turn!', turnOf: n => `${n}'s turn`,
      drawStep: 'Draw from centre or take left tile', playStep: 'Pick a tile to discard (or open / finish)',
      drawDeck: 'Draw Stack', drawSide: 'Take Side', discard: 'Discard', finish: '🏆 Finish!',
      openRuns: n => `Open (${n})`, openPairs: n => `Pairs (${n})`, openMore: n => `Add Meld (${n})`, openMorePairs: n => `Add Pairs (${n})`, layoff: 'Lay Off',
      dropDiscard: '⬆ Drop outside rack to Discard', dropFinish: '🏆 Drop here to Finish!', dragDrawHint: 'Drag onto any slot on your rack',
      sortRuns: 'Sort Runs', sortPairs: 'Sort Pairs', pickTile: 'Tap a tile on your rack to discard or lay off',
      giftBtn: '🎁 Gift', chatBtn: '💬 Chat', giftTitle: 'Send a gift to:', chatPh: 'Write to the table…', send: 'Send',
      openedTag: 'Opened ✓', pairsTag: 'Pairs ✓', deckLeft: 'Deck', indicator: 'Indicator', okeyTile: 'Okey',
      openMeldsTitle: 'Opened Melds', tilesCount: n => `${n} tiles`, waitStart: 'Your tiles will be dealt when the captain starts.',
      roundWin: (n, v) => `${n} won the hand${v ? ' with Okey!' : '!'}`, drawOut: 'Deck empty — draw hand!',
      gameWin: n => `Champion: ${n}!`, nextRound: 'Next Hand ▶', again: 'New Game', close: 'Close Room',
      gifts: { tea: 'Tea', flower: 'Rose', nazar: 'Charm', cake: 'Cake', crown: 'Crown', confetti: 'Confetti' },
      giftSent: (a, b, g) => `${a} → ${b}: ${g}`,
      quick: ['Nice hand!', 'Tea is on me ☕', '101 incoming!', 'Let’s go 👏', 'Needed that tile 😎', 'Watch out!']
    },
    de: {
      name: 'Okey & 101',
      sub: 'Klassisches Okey oder 101! Ordne deine Steine, leg Serien aus, sende Geschenke und chatte am Tisch.',
      variants: { '101': '101 Okey', classic: 'Klassik Okey' },
      variantDesc: { '101': 'Mit 101+ Punkten oder 5 Paaren eröffnen und Steine anlegen.', classic: '14 Steine in Reihen oder 7 Paare legen und den 15. abwerfen!' },
      rounds: n => `${n} Runden`,
      players: 'Spieler', addBot: '+ Bot', start: 'Geben & Start', needTwo: 'Mindestens 2 Spieler',
      scan: u => `QR-Code scannen oder ${u} öffnen und Code eingeben.`,
      playHere: '🎮 Auch hier mitspielen', dockJoined: '✓ Du spielst hier mit', dockTitle: 'Meine Bank',
      bot: 'Bot', you: 'du',
      yourTurn: 'Du bist dran!', turnOf: n => `${n} ist dran`,
      drawStep: 'Vom Stapel oder links ziehen', playStep: 'Stein abwerfen oder eröffnen',
      drawDeck: 'Ziehen', drawSide: 'Links nehmen', discard: 'Abwerfen', finish: '🏆 Beenden!',
      openRuns: n => `Eröffnen (${n})`, openPairs: n => `Paare (${n})`, openMore: n => `Ablegen (${n})`, openMorePairs: n => `Paare (${n})`, layoff: 'Anlegen',
      dropDiscard: '⬆ Außerhalb ablegen: Abwerfen', dropFinish: '🏆 Hier ablegen: Beenden!', dragDrawHint: 'Ziehe den Stein auf ein Feld',
      sortRuns: 'Reihen', sortPairs: 'Paare', pickTile: 'Wähle einen Stein auf deiner Bank',
      giftBtn: '🎁 Geschenk', chatBtn: '💬 Chat', giftTitle: 'Geschenk senden an:', chatPh: 'Nachricht an den Tisch…', send: 'Senden',
      openedTag: 'Offen ✓', pairsTag: 'Paare ✓', deckLeft: 'Stapel', indicator: 'Zeiger', okeyTile: 'Okey',
      openMeldsTitle: 'Offene Reihen', tilesCount: n => `${n} Steine`, waitStart: 'Deine Steine kommen gleich.',
      roundWin: (n, v) => `${n} gewinnt die Runde${v ? ' mit Okey!' : '!'}`, drawOut: 'Stapel leer — unentschieden!',
      gameWin: n => `Tischsieger: ${n}!`, nextRound: 'Nächste Runde ▶', again: 'Neues Spiel', close: 'Schließen',
      gifts: { tea: 'Tee', flower: 'Rose', nazar: 'Amulet', cake: 'Kuchen', crown: 'Krone', confetti: 'Konfetti' },
      giftSent: (a, b, g) => `${a} → ${b}: ${g}`,
      quick: ['Starke Hand!', 'Tee für alle ☕', '101 kommt!', 'Weiter so 👏', 'Genau mein Stein 😎', 'Aufgepasst!']
    },
    es: {
      name: 'Okey & 101',
      sub: '¡Okey clásico o 101! Ordena tu atril de madera, abre juego, envía regalos y chatea en la mesa.',
      variants: { '101': '101 Okey', classic: 'Okey Clásico' },
      variantDesc: { '101': 'Abre con 101+ puntos o 5 pares y añade fichas.', classic: '¡Arma 14 fichas en series o 7 pares y descarta la 15ª!' },
      rounds: n => `${n} Manos`,
      players: 'Jugadores', addBot: '+ Añadir bot', start: 'Repartir y empezar', needTwo: 'Mínimo 2 jugadores',
      scan: u => `Escanea el QR o abre ${u} e introduce el código.`,
      playHere: '🎮 Jugar también aquí', dockJoined: '✓ Jugando aquí', dockTitle: 'Mi Atril',
      bot: 'bot', you: 'tú',
      yourTurn: '¡Tu turno!', turnOf: n => `Turno de ${n}`,
      drawStep: 'Roba del centro o toma la de la izquierda', playStep: 'Elige una ficha para descartar o abrir',
      drawDeck: 'Robar', drawSide: 'Tomar lado', discard: 'Descartar', finish: '🏆 ¡Ganar!',
      openRuns: n => `Abrir (${n})`, openPairs: n => `Pares (${n})`, openMore: n => `Bajar (${n})`, openMorePairs: n => `Pares (${n})`, layoff: 'Añadir',
      dropDiscard: '⬆ Suelta fuera para Descartar', dropFinish: '🏆 ¡Suelta aquí para Ganar!', dragDrawHint: 'Arrastra a cualquier hueco del atril',
      sortRuns: 'Series', sortPairs: 'Pares', pickTile: 'Toca una ficha de tu atril',
      giftBtn: '🎁 Regalo', chatBtn: '💬 Chat', giftTitle: 'Enviar regalo a:', chatPh: 'Escribe a la mesa…', send: 'Enviar',
      openedTag: 'Abrió ✓', pairsTag: 'Pares ✓', deckLeft: 'Mazo', indicator: 'Indicador', okeyTile: 'Okey',
      openMeldsTitle: 'Series abiertas', tilesCount: n => `${n} fichas`, waitStart: 'Tus fichas llegarán al empezar.',
      roundWin: (n, v) => `¡${n} ganó la mano${v ? ' con Okey!' : '!'}`, drawOut: '¡Sin fichas — empate!',
      gameWin: n => `Campeón: ${n}!`, nextRound: 'Siguiente ▶', again: 'Nueva partida', close: 'Cerrar',
      gifts: { tea: 'Té', flower: 'Rosa', nazar: 'Amuleto', cake: 'Pastel', crown: 'Corona', confetti: 'Confeti' },
      giftSent: (a, b, g) => `${a} → ${b}: ${g}`,
      quick: ['¡Buena mano!', '¡Invito el té ☕!', '¡Viene el 101!', '¡Vamos 👏!', '¡La necesitaba 😎!', '¡Cuidado!']
    },
    fr: {
      name: 'Okey & 101',
      sub: 'Okey classique ou 101 ! Range ton chevalet, pose tes combinaisons, envoie des cadeaux et discute.',
      variants: { '101': '101 Okey', classic: 'Okey Classique' },
      variantDesc: { '101': 'Ouvre avec 101+ points ou 5 paires et complète sur la table.', classic: 'Forme 14 tuiles en suites/brelans ou 7 paires et défausse la 15e !' },
      rounds: n => `${n} Manches`,
      players: 'Joueurs', addBot: '+ Ajouter bot', start: 'Distribuer', needTwo: 'Au moins 2 joueurs',
      scan: u => `Scanne le QR ou ouvre ${u} avec le code.`,
      playHere: '🎮 Jouer aussi ici', dockJoined: '✓ Tu joues ici', dockTitle: 'Mon Chevalet',
      bot: 'bot', you: 'toi',
      yourTurn: 'À toi !', turnOf: n => `Tour de ${n}`,
      drawStep: 'Pioche au centre ou prends à gauche', playStep: 'Choisis une tuile à défausser ou ouvrir',
      drawDeck: 'Piocher', drawSide: 'Prendre côté', discard: 'Défausser', finish: '🏆 Finir !',
      openRuns: n => `Ouvrir (${n})`, openPairs: n => `Paires (${n})`, openMore: n => `Poser (${n})`, openMorePairs: n => `Paires (${n})`, layoff: 'Compléter',
      dropDiscard: '⬆ Lâcher hors du chevalet : Défausser', dropFinish: '🏆 Lâcher ici : Finir !', dragDrawHint: 'Glisse la tuile sur une case du chevalet',
      sortRuns: 'Suites', sortPairs: 'Paires', pickTile: 'Touche une tuile de ton chevalet',
      giftBtn: '🎁 Cadeau', chatBtn: '💬 Chat', giftTitle: 'Envoyer un cadeau à :', chatPh: 'Écris à la table…', send: 'Envoyer',
      openedTag: 'Ouvert ✓', pairsTag: 'Paires ✓', deckLeft: 'Pioche', indicator: 'Témoin', okeyTile: 'Okey',
      openMeldsTitle: 'Combinaisons ouvertes', tilesCount: n => `${n} tuiles`, waitStart: 'Tes tuiles arrivent au lancement.',
      roundWin: (n, v) => `${n} gagne la manche${v ? ' avec l’Okey !' : ' !'}`, drawOut: 'Pioche vide — égalité !',
      gameWin: n => `Champion : ${n} !`, nextRound: 'Manche suivante ▶', again: 'Rejouer', close: 'Fermer',
      gifts: { tea: 'Thé', flower: 'Rose', nazar: 'Porte-bonheur', cake: 'Gâteau', crown: 'Couronne', confetti: 'Confettis' },
      giftSent: (a, b, g) => `${a} → ${b} : ${g}`,
      quick: ['Joli jeu !', 'Tournée de thé ☕', '101 en vue !', 'Allez 👏', 'Il me la fallait 😎', 'Attention !']
    },
    ar: {
      name: 'أوكي & 101',
      sub: 'العب أوكي الكلاسيكية أو 101! رتّب حاملك الخشبي، افتح أوراقك، أرسل الهدايا وتحدّث على الطاولة.',
      variants: { '101': '101 أوكي', classic: 'أوكي كلاسيك' },
      variantDesc: { '101': 'افتح بـ 101+ نقطة أو 5 أزواج وأضف القطع.', classic: 'كوّن 14 قطعة متتالية أو 7 أزواج وارمِ القطعة 15!' },
      rounds: n => `${n} جولات`,
      players: 'اللاعبون', addBot: '+ أضف آلي', start: 'وزّع وابدأ', needTwo: 'لاعبان على الأقل',
      scan: u => `امسح رمز QR بهاتفك أو افتح ${u} وأدخل الرمز.`,
      playHere: '🎮 العب على هذا الجهاز أيضًا', dockJoined: '✓ تلعب هنا', dockTitle: 'حاملي',
      bot: 'آلي', you: 'أنت',
      yourTurn: 'دورك!', turnOf: n => `دور ${n}`,
      drawStep: 'اسحب من الوسط أو خذ من اليسار', playStep: 'اختر قطعة للرمي أو افتح يدك',
      drawDeck: 'اسحب', drawSide: 'خذ الجانب', discard: 'ارمِ', finish: '🏆 أنهِ!',
      openRuns: n => `افتح (${n})`, openPairs: n => `أزواج (${n})`, openMore: n => `أنزل (${n})`, openMorePairs: n => `أزواج (${n})`, layoff: 'أضف',
      dropDiscard: '⬆ أفلت خارج الحامل للرمي', dropFinish: '🏆 أفلت هنا للإنهاء!', dragDrawHint: 'اسحب القطعة إلى أي مكان في حاملك',
      sortRuns: 'ترتيب متسلسل', sortPairs: 'ترتيب أزواج', pickTile: 'اختر قطعة من حاملك أولاً',
      giftBtn: '🎁 هدية', chatBtn: '💬 دردشة', giftTitle: 'أرسل هدية إلى:', chatPh: 'اكتب للطاولة…', send: 'إرسال',
      openedTag: 'فتح ✓', pairsTag: 'أزواج ✓', deckLeft: 'السحب', indicator: 'المؤشر', okeyTile: 'أوكي',
      openMeldsTitle: 'المجموعات المفتوحة', tilesCount: n => `${n} قطعة`, waitStart: 'ستصلك القطع عند بدء اللعب.',
      roundWin: (n, v) => `${n} فاز بالجولة${v ? ' بالأوكي!' : '!'}`, drawOut: 'نفدت القطع — تعادل!',
      gameWin: n => `بطل الطاولة: ${n}!`, nextRound: 'الجولة التالية ▶', again: 'لعبة جديدة', close: 'إغلاق',
      gifts: { tea: 'شاي', flower: 'وردة', nazar: 'تعويذة', cake: 'كعكة', crown: 'تاج', confetti: 'احتفال' },
      giftSent: (a, b, g) => `${a} ← ${b}: ${g}`,
      quick: ['لعب رائع!', 'الشاي على حسابي ☕', '101 قادم!', 'هيا بنا 👏', 'كنت أحتاجها 😎', 'انتبهوا!']
    }
  };

  const COLS = 13, SLOTS = 26;
  let tvKey = '', lastKey = '', dockKey = '';
  let rackSlots = Array(SLOTS).fill(null), selectedId = null, freshTileId = null, popover = null, giftTo = null, lastRoundTag = -1, pendingDrawSlot = null;
  let suppressClickUntil = 0, dragState = null, winDragBound = false;
  const boundRoots = typeof WeakSet !== 'undefined' ? new WeakSet() : null;

  const isWild = (t, okey) => !!(t && okey && !t.fake && t.c === okey.c && t.n === okey.n);

  function tileHtml(t, okey, cls = '', attrs = '') {
    if (!t) return `<span class="ot back ${cls}" ${attrs}></span>`;
    if (t.fake) {
      const col = okey ? `c${okey.c}` : 'c4';
      return `<span class="ot fake ${col} ${cls}" ${attrs}><b>★</b><small>${okey ? okey.n : ''}</small></span>`;
    }
    const wild = isWild(t, okey);
    return `<span class="ot c${t.c} ${wild ? 'okey' : ''} ${cls}" ${attrs}><b>${t.n}</b><i></i></span>`;
  }

  function applyTileToGhost(g, t, okey) {
    if (!g) return;
    if (!t) {
      g.className = 'ot back drag-ghost';
      g.innerHTML = '';
      return;
    }
    if (t.fake) {
      const col = okey ? `c${okey.c}` : 'c4';
      g.className = `ot fake ${col} drag-ghost revealed`;
      g.innerHTML = `<b>★</b><small>${okey ? okey.n : ''}</small>`;
      return;
    }
    const wild = isWild(t, okey);
    g.className = `ot c${t.c} ${wild ? 'okey' : ''} drag-ghost revealed`;
    g.innerHTML = `<b>${t.n}</b><i></i>`;
  }

  const meldTileHtml = (t, okey) => {
    if (t.wildAs) {
      return `<span class="ot c${t.wildAs.c} okey mini" title="Okey"><b>${t.wildAs.n}</b><i>★</i></span>`;
    }
    return tileHtml(t, okey, 'mini');
  };

  const effTile = (t, okey) => t.fake && okey ? { c: okey.c, n: okey.n } : { c: t.c, n: t.n };
  const tileSortKey = (t, okey) => isWild(t, okey) ? 9999 : (effTile(t, okey).c * 100 + effTile(t, okey).n);

  function placeRackGroups(groups, leftovers) {
    const slots = Array(SLOTS).fill(null);
    let cursor = 0;
    const putGroup = g => {
      if (cursor < COLS && cursor + g.length > COLS) cursor = COLS; // keep group intact on Row 2
      if (cursor + g.length <= SLOTS) {
        for (const t of g) slots[cursor++] = t.id;
        if (cursor < SLOTS && cursor !== COLS) cursor++; // 1-slot breathing gap after group
        return true;
      }
      return false;
    };
    const overflow = [];
    for (const g of groups) if (!putGroup(g)) overflow.push(...g);
    const tail = [...overflow, ...leftovers];
    let li = 0;
    for (let i = Math.min(cursor, SLOTS); i < SLOTS && li < tail.length; i++) {
      if (!slots[i]) slots[i] = tail[li++].id;
    }
    for (let i = 0; i < SLOTS && li < tail.length; i++) {
      if (!slots[i]) slots[i] = tail[li++].id;
    }
    return slots;
  }

  function syncRack(hand, okey) {
    const ids = new Set(hand.map(t => t.id));
    for (let i = 0; i < SLOTS; i++) if (rackSlots[i] && !ids.has(rackSlots[i])) rackSlots[i] = null;
    const placed = new Set(rackSlots.filter(Boolean));
    const missing = hand.filter(t => !placed.has(t.id));
    if (missing.length === 1 && pendingDrawSlot !== null && pendingDrawSlot >= 0 && pendingDrawSlot < SLOTS) {
      const target = pendingDrawSlot;
      pendingDrawSlot = null;
      if (rackSlots[target]) {
        let alt = rackSlots.findIndex((x, i) => !x && i >= COLS);
        if (alt < 0) alt = rackSlots.findIndex(x => !x);
        if (alt >= 0) rackSlots[alt] = rackSlots[target];
      }
      rackSlots[target] = missing[0].id;
    } else {
      pendingDrawSlot = null;
      for (const t of missing) {
        let idx = rackSlots.findIndex((x, i) => !x && i >= COLS);
        if (idx < 0) idx = rackSlots.findIndex(x => !x);
        if (idx >= 0) rackSlots[idx] = t.id;
      }
    }
    if (selectedId && !ids.has(selectedId)) selectedId = null;
  }

  function sortRackRuns(hand, okey) {
    const used = new Set();
    const groups = [];
    const wilds = hand.filter(t => isWild(t, okey));
    const reals = hand.filter(t => !isWild(t, okey));

    // Extract consecutive same-color runs (>= 3)
    for (let c = 0; c < 4; c++) {
      const byNum = Array.from({ length: 14 }, () => []);
      for (const t of reals) {
        const e = effTile(t, okey);
        if (e.c === c && !used.has(t.id)) byNum[e.n].push(t);
      }
      let prog = true;
      while (prog) {
        prog = false;
        let run = [];
        for (let n = 1; n <= 13; n++) {
          if (byNum[n].length) run.push(byNum[n][0]);
          else {
            if (run.length >= 3) {
              for (const t of run) { used.add(t.id); byNum[effTile(t, okey).n].shift(); }
              groups.push(run); prog = true;
            }
            run = [];
          }
        }
        if (run.length >= 3) {
          for (const t of run) { used.add(t.id); byNum[effTile(t, okey).n].shift(); }
          groups.push(run); prog = true;
        }
      }
    }

    // Extract same-number sets (>= 3 distinct colors) from remaining reals
    for (let n = 1; n <= 13; n++) {
      let prog = true;
      while (prog) {
        prog = false;
        const picked = [];
        for (let c = 0; c < 4; c++) {
          const t = reals.find(x => !used.has(x.id) && effTile(x, okey).c === c && effTile(x, okey).n === n);
          if (t) picked.push(t);
        }
        if (picked.length >= 3) {
          for (const t of picked) used.add(t.id);
          groups.push(picked);
          prog = true;
        }
      }
    }

    const leftovers = [...reals.filter(t => !used.has(t.id)).sort((a, b) => tileSortKey(a, okey) - tileSortKey(b, okey)), ...wilds];
    rackSlots = placeRackGroups(groups, leftovers);
  }

  function sortRackPairs(hand, okey) {
    const groups = [], singles = [], byKey = new Map();
    const wilds = hand.filter(t => isWild(t, okey));
    for (const t of hand) {
      if (isWild(t, okey)) continue;
      const e = effTile(t, okey);
      const k = `${e.c}:${e.n}`;
      (byKey.get(k) || byKey.set(k, []).get(k)).push(t);
    }
    for (const arr of byKey.values()) {
      for (let i = 0; i + 1 < arr.length; i += 2) groups.push([arr[i], arr[i + 1]]);
      if (arr.length % 2 === 1) singles.push(arr.at(-1));
    }
    groups.sort((a, b) => tileSortKey(a[0], okey) - tileSortKey(b[0], okey));
    const leftovers = [...singles.sort((a, b) => tileSortKey(a, okey) - tileSortKey(b, okey)), ...wilds];
    rackSlots = placeRackGroups(groups, leftovers);
  }

  // a garland of hanging lanterns, stars and crescents across the top of the room (our own drawing)
  const decor = () => [6, 18, 30, 42, 58, 70, 82, 94].map((x, i) => {
    const shape = i % 3 === 0
      ? '<svg viewBox="0 0 24 50"><path d="M7 0h10v6H7z" class="cap"/><path d="M3 6h18l-3 30H6z" class="lan"/><circle cx="12" cy="21" r="5" class="glow"/><path d="M8 36h8l-4 10z" class="cap"/></svg>'
      : i % 3 === 1
        ? '<svg viewBox="0 0 24 24"><path d="M12 1l3.2 7 7.6.8-5.7 5 1.7 7.6L12 17.5l-6.8 3.9 1.7-7.6-5.7-5 7.6-.8z" class="star"/></svg>'
        : '<svg viewBox="0 0 24 24"><path d="M16 3A9 9 0 1 0 16 21A11 11 0 0 1 16 3z" class="moon"/></svg>';
    return `<i class="hang ${i % 3 === 0 ? 'lantern' : ''}" style="left:${x}%;--len:${3 + (i * 37) % 9}vh;--d:${(i % 4) * .7}s">${shape}</i>`;
  }).join('');
  const logo = () => `<span class="ok-logo"><b>OKEY</b><small>&amp; 101</small></span>`;

  function tvLobby(h, R, T) {
    const url = h.joinUrl();
    const seats = `<ul class="st-seats">${R.players.map(p => `<li>${h.face(p, 'sm')}<span class="nm">${h.esc(p.name)}</span>${p.bot ? `<em>${T.bot}</em>` : ''}${p.id === R.me ? `<em>${T.you}</em>` : ''}
      ${p.bot ? `<button class="x" data-act="ok" data-t="unbot" data-v='${JSON.stringify({ id: p.id })}' aria-label="×">×</button>` : ''}</li>`).join('')}</ul>`;
    return `<section class="tv st-lobby ok-lobby">
      <div class="join-box">
        <h1>${logo()}</h1>
        <p class="lead">${T.sub}</p>
        <p class="tiny">${T.scan(h.esc(url.replace(/^https?:\/\//, '').replace(/\?room=.*/, '')))}</p>
        <div class="qr">${globalThis.roomQR ? roomQR(url) : ''}</div>
        <div class="code">${h.esc(R.code)}</div>
        ${h.hasPlayer?.() ? `<span class="dock-joined-pill">${T.dockJoined}</span>` : `<button class="btn play-here" data-act="play-here">${T.playHere}</button>`}
      </div>
      <div class="lobby-side">
        <div class="st-players-head"><h2>${T.players} <small>${R.players.length}/4</small></h2>
          <button class="btn sm" data-act="ok" data-t="bot" ${R.players.length >= 4 ? 'disabled' : ''}>${T.addBot}</button></div>
        ${seats}
        <div class="ok-mode-box">
          <div class="seg">${['101', 'classic'].map(v => `<button class="btn ${R.rules.variant === v ? 'on' : ''}" data-act="ok" data-t="rules" data-v='${JSON.stringify({ variant: v })}'><b>${T.variants[v]}</b></button>`).join('')}</div>
          <p class="tiny">${T.variantDesc[R.rules.variant]}</p>
          <div class="seg">${[1, 3, 5].map(n => `<button class="btn sm ${R.rules.rounds === n ? 'on' : ''}" data-act="ok" data-t="rules" data-v='${JSON.stringify({ rounds: n })}'>${T.rounds(n)}</button>`).join('')}</div>
        </div>
        <button class="btn primary" data-act="ok" data-t="start" data-auto ${R.players.length < 2 ? 'disabled' : ''}>${R.players.length < 2 ? T.needTwo : T.start}</button>
      </div>
    </section>`;
  }

  function tvTable(h, R, T) {
    if (R.phase === 'round' || R.phase === 'end') return tvResult(h, R, T);
    const now = Date.now();
    const n = R.players.length;
    // Standard 2-4 seat placement around emerald felt: 0=bottom, 1=right, 2=top, 3=left (for 2: bottom & top)
    const seatSlots = n === 2 ? [[50, 86], [50, 19]]
      : n === 3 ? [[50, 86], [85, 52], [15, 52]]
      : [[50, 87], [86, 53], [50, 19], [14, 53]];
    // each player's discard lies beside their card, where the next player can reach it
    const cornerSlots = n === 2 ? [[62, 86], [38, 19]]
      : n === 3 ? [[62, 86], [85, 33], [15, 71]]
      : [[62, 87], [86, 34], [38, 19], [14, 72]];

    const recentChatBy = new Map();
    for (const m of (R.chat || [])) if (now - m.at < 7000) recentChatBy.set(m.by, m);
    const recentGiftTo = new Map();
    for (const g of (R.gifts || [])) if (now - g.at < 4500) recentGiftTo.set(g.to, g);

    const seats = R.players.map((p, i) => {
      const [x, y] = seatSlots[i];
      const active = p.id === R.cur;
      const bubble = recentChatBy.get(p.id);
      const gift = recentGiftTo.get(p.id);
      const gMeta = gift && GIFT_META[gift.item];
      return `<div class="ok-seat ${active ? 'now' : ''} ${p.opened ? 'opened' : ''}" style="--x:${x}%;--y:${y}%">
        <div class="ok-plate">${h.face(p, 'sm')}<div><b class="nm">${h.esc(p.name)}</b><small>${p.score}p · ${T.tilesCount(p.count)}</small></div>
          ${p.opened ? `<em class="ok-optag">${p.openedPairs ? T.pairsTag : T.openedTag}</em>` : ''}</div>
        ${bubble ? `<div class="ok-bubble">${h.esc(bubble.text)}</div>` : ''}
        ${gMeta ? `<div class="ok-gift-pop"><span>${gMeta[0]}</span><small>${h.esc(gift.fromName)}</small></div>` : ''}
      </div>`;
    }).join('');

    const P = h.PR?.();
    const dockDraw = !!(P && P.phase === 'play' && P.cur === P.me && P.step === 'draw');
    const dockPlay = !!(P && P.phase === 'play' && P.cur === P.me && P.step === 'play');
    const meIdx = P ? R.players.findIndex(x => x.id === P.me) : -1;
    const prevIdx = meIdx >= 0 ? (meIdx - 1 + n) % n : -1;

    const discards = R.players.map((p, i) => {
      const [dx, dy] = cornerSlots[i];
      const canDragSide = dockDraw && i === prevIdx && p.topDiscard;
      const sideCls = canDragSide ? (P.canTakeSide ? 'draggable' : 'side-locked') : '';
      const sideAttrs = canDragSide ? `data-draw-src="side" ${P.canTakeSide ? '' : 'data-disabled="1"'}` : '';
      return `<div class="ok-discard ${sideCls}" style="--x:${dx}%;--y:${dy}%" ${sideAttrs}>${p.topDiscard ? tileHtml(p.topDiscard, R.okey, 'mini') : '<span class="ot empty"></span>'}</div>`;
    }).join('');

    const meldsHtml = R.tableMelds.length
      ? `<div class="ok-melds">${R.tableMelds.slice(0, 14).map(m => `<div class="ok-meld">${m.tiles.map(t => meldTileHtml(t, R.okey)).join('')}</div>`).join('')}</div>`
      : '';

    const curP = R.players.find(x => x.id === R.cur);
    const chatList = (R.chat || []).slice(-3);
    const indDrop = dockPlay && R.rules.variant === 'classic' && P?.canFinish;
    return `<section class="tv ok-table">
      <div class="ok-rim" aria-hidden="true"></div>
      <div class="ok-decor" aria-hidden="true">${decor()}</div>
      <div class="ok-top">
        <span class="ok-varbadge">${T.variants[R.rules.variant]} · ${R.round}/${R.rules.rounds}</span>
        <b>${curP ? h.face(curP, 'xs') : ''} ${T.turnOf(h.esc(curP?.name || '?'))}</b>
      </div>
      <div class="ok-center">
        <div class="ok-stack-group">
          <div class="ok-ind ${indDrop ? 'can-finish' : ''}" ${indDrop ? 'data-drop="finish"' : ''}><small>${T.indicator}</small>${R.indicator ? tileHtml(R.indicator, R.okey, 'sm') : ''}</div>
          <div class="ok-deck ${dockDraw ? 'draggable' : ''}" ${dockDraw ? 'data-draw-src="deck"' : ''}><span class="ot back b3"></span><span class="ot back b2"></span><span class="ot back"><b>${R.deckLeft}</b></span><small>${T.deckLeft}</small></div>
        </div>
        ${meldsHtml}
      </div>
      ${discards}
      ${seats}
      ${chatList.length ? `<ol class="ok-chatlog">${chatList.map(m => `<li><b>${h.esc(m.name)}:</b> ${h.esc(m.text)}</li>`).join('')}</ol>` : ''}
      <div class="timer" aria-hidden="true"><i></i><b></b></div>
    </section>`;
  }

  function tvResult(h, R, T) {
    const res = R.result || {};
    const w = R.players.find(p => p.id === (R.phase === 'end' ? res.matchWinner : res.winner));
    const ranked = [...R.players].sort((a, b) => R.rules.variant === '101' ? a.score - b.score : b.score - a.score);
    const head = res.drawOut ? T.drawOut : R.phase === 'end' ? T.gameWin(h.esc(w?.name)) : T.roundWin(h.esc(w?.name), res.viaOkey);
    return `<section class="tv st-result ok-result">
      ${w ? h.face(w, 'xl') : ''}
      <h1>${head}</h1>
      <ol class="st-score">${ranked.map(p => {
        const d = res.deltas?.[p.id];
        const dStr = d ? ` (${d > 0 ? '+' + d : d})` : '';
        return `<li>${h.face(p, 'xs')}<span class="nm">${h.esc(p.name)}</span><b>${p.score}${dStr}</b></li>`;
      }).join('')}</ol>
      ${R.phase === 'end'
        ? (R.canControl ? `<button class="btn primary" data-act="ok" data-t="again" data-auto>${T.again}</button><button class="btn" data-act="ok" data-t="close">${T.close}</button>` : '')
        : (R.canControl ? `<button class="btn primary" data-act="ok" data-t="next" data-auto>${T.nextRound}</button><div class="timer" aria-hidden="true"><i></i><b></b></div>` : `<div class="timer" aria-hidden="true"><i></i><b></b></div>`)}
    </section>`;
  }

  function rackView(h, R, T, isDock) {
    const me = R.players.find(p => p.id === R.me);
    if (!me) return '';
    if (R.round !== lastRoundTag) { lastRoundTag = R.round; selectedId = null; freshTileId = null; pendingDrawSlot = null; sortRackRuns(R.hand || [], R.okey); }
    syncRack(R.hand || [], R.okey);
    const byId = new Map((R.hand || []).map(t => [t.id, t]));
    const slotHtml = idx => {
      const tid = rackSlots[idx];
      const t = tid && byId.get(tid);
      if (t) {
        const held = !!(dragState?.active && dragState.drawnTile?.id === t.id);
        const cls = [selectedId === t.id ? 'sel' : '', freshTileId === t.id ? 'fresh' : ''].filter(Boolean).join(' ');
        return `<div class="ok-slot has ${held ? 'dragging' : ''}" data-act="ok" data-t="slot" data-v="${idx}" data-slot="${idx}" role="button" tabindex="0">${tileHtml(t, R.okey, cls, `data-tid="${t.id}"`)}</div>`;
      }
      return `<div class="ok-slot empty" data-act="ok" data-t="slot" data-v="${idx}" data-slot="${idx}"></div>`;
    };
    const rowHtml = start => `<div class="ok-row">${Array.from({ length: COLS }, (_, k) => slotHtml(start + k)).join('')}</div>`;

    const mine = R.cur === R.me && R.phase === 'play';
    const inPlayStep = mine && R.step === 'play';
    const inDrawStep = mine && R.step === 'draw';
    const curName = R.players.find(x => x.id === R.cur)?.name || '?';
    const others = R.players.filter(x => x.id !== R.me);
    if (!giftTo && others[0]) giftTo = others[0].id;

    let popHtml = '';
    if (popover === 'gift') {
      popHtml = `<div class="ok-popover">
        <div class="ok-pop-head"><b>${T.giftTitle}</b><button type="button" class="icon-button sm" data-act="ok" data-t="pop" data-v="">✕</button></div>
        <div class="ok-recip">${others.map(o => `<button type="button" class="btn sm ${giftTo === o.id ? 'on' : ''}" data-act="ok" data-t="gift-to" data-v="${o.id}">${h.face(o, 'xs')}<span>${h.esc(o.name)}</span></button>`).join('')}</div>
        <div class="ok-gift-grid">${GIFT_KEYS.map(g => `<button type="button" class="btn sm" data-act="ok" data-t="gift-send" data-v="${g}">${GIFT_META[g][0]} <small>${T.gifts[g]}</small></button>`).join('')}</div>
      </div>`;
    } else if (popover === 'chat') {
      popHtml = `<div class="ok-popover">
        <div class="ok-pop-head"><b>${T.chatBtn}</b><button type="button" class="icon-button sm" data-act="ok" data-t="pop" data-v="">✕</button></div>
        <div class="ok-chat-msgs">${(R.chat || []).slice(-6).map(m => `<p><b>${h.esc(m.name)}:</b> ${h.esc(m.text)}</p>`).join('') || `<p class="tiny">—</p>`}</div>
        <div class="ok-quick">${T.quick.map(q => `<button type="button" class="btn sm" data-act="ok" data-t="chat-quick" data-v="${h.esc(q)}">${h.esc(q)}</button>`).join('')}</div>
        <form class="ok-chatform" data-form="okey-chat"><input id="ok-chat-in" maxlength="80" placeholder="${T.chatPh}" autocomplete="off"><button class="btn sm primary">${T.send}</button></form>
      </div>`;
    }

    const recentChat = (R.chat || []).slice(-2);
    // under the TV table these rows would cover the bottom player: there the table itself is what tiles are dragged from and dropped on
    const drawTray = inDrawStep && !isDock ? `<div class="ok-draw-tray" title="${T.dragDrawHint}">
      <div class="ok-draw-src" data-draw-src="deck" data-act="ok" data-t="draw-deck" role="button" tabindex="0"><span class="ok-draw-stack"><span class="ot back sm b2"></span><span class="ot back sm"><b>${R.deckLeft}</b></span></span><small>${T.deckLeft}</small></div>
      ${R.prevTop ? `<div class="ok-draw-src ${R.canTakeSide ? '' : 'disabled'}" data-draw-src="side" ${R.canTakeSide ? 'data-act="ok" data-t="draw-side" role="button" tabindex="0"' : 'data-disabled="1" aria-disabled="true"'}>${tileHtml(R.prevTop, R.okey, 'sm')}<small>${T.drawSide}</small></div>` : ''}
      <span class="ok-drag-tip">${T.dragDrawHint}</span>
    </div>` : '';
    const dropBar = inPlayStep && !isDock ? `<div class="ok-drop-bar">
      <div class="ok-drop-zone discard" data-drop="discard">${T.dropDiscard}</div>
      ${R.rules.variant === 'classic' && R.canFinish ? `<div class="ok-drop-zone finish" data-drop="finish">${T.dropFinish}</div>` : ''}
    </div>` : '';

    return `<section class="phone ok-phone ${mine ? 'mine' : ''} ${isDock ? 'in-dock' : ''}">
      ${!isDock ? `<div class="ok-phead"><span class="ok-var">${T.variants[R.rules.variant]}</span><b>${mine ? T.yourTurn : T.turnOf(h.esc(curName))}</b><span class="tiny">${T.deckLeft}: ${R.deckLeft} · ${T.okeyTile}: ${R.okey?.n ?? ''}</span></div>
        <div class="ok-opps">${others.map(p => `<span class="${p.id === R.cur ? 'now' : ''}">${h.face(p, 'xs')}<b>${h.esc(p.name)}</b><small>${p.score}p · ${p.count}</small></span>`).join('')}</div>` : ''}
      ${inDrawStep ? `<div class="ok-banner">${T.drawStep}</div>` : inPlayStep ? `<div class="ok-banner">${T.playStep}</div>` : ''}
      ${drawTray}${dropBar}
      <div class="ok-rack" aria-label="${T.dockTitle}">
        ${rowHtml(0)}
        ${rowHtml(COLS)}
      </div>
      <div class="ok-controls">
        ${inDrawStep ? `<button type="button" class="btn primary sm" data-act="ok" data-t="draw-deck">${T.drawDeck}</button>
          <button type="button" class="btn sm" data-act="ok" data-t="draw-side" ${R.canTakeSide ? '' : 'disabled'}>${T.drawSide}</button>` : ''}
        ${inPlayStep ? `<button type="button" class="btn primary sm" data-act="ok" data-t="discard" ${selectedId ? '' : 'disabled'}>${T.discard}</button>
          ${R.rules.variant === 'classic' ? `<button type="button" class="btn ok-win sm" data-act="ok" data-t="finish" ${selectedId && R.canFinish ? '' : 'disabled'}>${T.finish}</button>` : ''}
          ${R.rules.variant === '101' && !me.opened ? `<button type="button" class="btn ok-open sm" data-act="ok" data-t="open-runs" ${R.canOpenRuns >= 101 ? '' : 'disabled'}>${T.openRuns(R.canOpenRuns)}</button>
            <button type="button" class="btn sm" data-act="ok" data-t="open-pairs" ${R.canOpenPairs >= 5 ? '' : 'disabled'}>${T.openPairs(R.canOpenPairs)}</button>` : ''}
          ${R.rules.variant === '101' && me.opened && !me.openedPairs && R.canOpenRuns > 0 ? `<button type="button" class="btn ok-open sm" data-act="ok" data-t="open-runs">${T.openMore(R.canOpenRuns)}</button>` : ''}
          ${R.rules.variant === '101' && me.opened && me.openedPairs && R.canOpenPairs > 0 ? `<button type="button" class="btn ok-open sm" data-act="ok" data-t="open-pairs">${T.openMorePairs(R.canOpenPairs)}</button>` : ''}
          ${R.rules.variant === '101' && me.opened && !me.openedPairs && R.tableMelds.length ? `<button type="button" class="btn sm" data-act="ok" data-t="layoff" ${selectedId ? '' : 'disabled'}>${T.layoff}</button>` : ''}` : ''}
        <button type="button" class="btn sm" data-act="ok" data-t="sort-runs">${T.sortRuns}</button>
        <button type="button" class="btn sm" data-act="ok" data-t="sort-pairs">${T.sortPairs}</button>
        <button type="button" class="btn sm ${popover === 'gift' ? 'on' : ''}" data-act="ok" data-t="pop" data-v="gift">${T.giftBtn}</button>
        <button type="button" class="btn sm ${popover === 'chat' ? 'on' : ''}" data-act="ok" data-t="pop" data-v="chat">${T.chatBtn}</button>
      </div>
      ${popHtml}
      ${!isDock && recentChat.length ? `<div class="ok-mini-chat">${recentChat.map(m => `<span><b>${h.esc(m.name)}:</b> ${h.esc(m.text)}</span>`).join('')}</div>` : ''}
    </section>`;
  }

  function phoneView(h, R, T) {
    const me = R.players.find(p => p.id === R.me);
    const top = `<div class="me-bar">${h.face(me, 'sm')}<b class="nm">${h.esc(me?.name)}</b><span>${me?.score ?? 0}</span></div>`;
    if (R.phase === 'lobby') {
      const seats = `<ul class="st-seats">${R.players.map(p => `<li>${h.face(p, 'sm')}<span class="nm">${h.esc(p.name)}</span>${p.bot ? `<em>${T.bot}</em>` : ''}${p.id === R.me ? `<em>${T.you}</em>` : ''}</li>`).join('')}</ul>`;
      return `${top}<section class="phone center st-plobby"><h1>${logo()}</h1>
        <div class="room-code-pill"><span>${h.esc(R.code)}</span>${globalThis.roomQR ? `<details class="qr-toggle"><summary>QR</summary><div class="qr sm">${roomQR(h.joinUrl())}</div></details>` : ''}</div>
        <p>${R.canControl ? T.sub : T.waitStart}</p>${seats}
        ${R.canControl ? `<div class="seg">${['101', 'classic'].map(v => `<button class="btn sm ${R.rules.variant === v ? 'on' : ''}" data-act="ok" data-t="rules" data-v='${JSON.stringify({ variant: v })}'>${T.variants[v]}</button>`).join('')}</div>
          <div class="seg">${[1, 3, 5].map(n => `<button class="btn sm ${R.rules.rounds === n ? 'on' : ''}" data-act="ok" data-t="rules" data-v='${JSON.stringify({ rounds: n })}'>${T.rounds(n)}</button>`).join('')}</div>
          <button class="btn" data-act="ok" data-t="bot" ${R.players.length >= 4 ? 'disabled' : ''}>${T.addBot}</button>
          <button class="btn primary" data-act="ok" data-t="start" ${R.players.length < 2 ? 'disabled' : ''}>${R.players.length < 2 ? T.needTwo : T.start}</button>` : ''}</section>`;
    }
    if (R.phase !== 'play') return top + tvResult(h, R, T);
    return top + rackView(h, R, T, false);
  }

  function bindRackDrag(root, h, isDock) {
    if (typeof document === 'undefined' || !root || !boundRoots) return;
    const stateFor = (help, dockFlag) => (dockFlag && help.PR ? help.PR() : help.R());
    if (!boundRoots.has(root)) {
      boundRoots.add(root);
      root.addEventListener('pointerdown', e => {
        if (e.button && e.button !== 0) return;
        const drawSrc = e.target.closest('[data-draw-src]');
        if (drawSrc && !drawSrc.hasAttribute('data-disabled')) {
          const st = h.PR?.() || h.R();
          if (!st || st.phase !== 'play' || st.cur !== st.me || st.step !== 'draw') return;
          const tileEl = drawSrc.querySelector('.ot:not(.b2):not(.b3)') || drawSrc.querySelector('.ot');
          if (!tileEl) return;
          const from = drawSrc.dataset.drawSrc === 'side' ? 'side' : 'deck';
          const d = {
            mode: 'draw',
            id: e.pointerId,
            from,
            srcEl: drawSrc,
            tileEl,
            startX: e.clientX,
            startY: e.clientY,
            active: false,
            ghost: null,
            overEl: null,
            drawnTile: null,
            drawDone: false,
            h,
            isDock: isDock || !!h.PR?.()
          };
          dragState = d;
          if (from === 'deck') {
            suppressClickUntil = Date.now() + 700;
            const prevIds = new Set((st.hand || []).map(t => t.id));
            freshTileId = null;
            h.sfx('tick');
            h.act('draw', { from: 'deck' }, d.isDock).then(ok => {
              d.drawDone = true;
              if (!ok) return;
              const nextSt = stateFor(d.h, d.isDock);
              const drawn = (nextSt?.hand || []).find(t => !prevIds.has(t.id));
              if (drawn) {
                d.drawnTile = drawn;
                freshTileId = drawn.id;
                if (dragState === d) {
                  if (d.ghost) applyTileToGhost(d.ghost, drawn, nextSt.okey);
                  if (d.active) {
                    if (d.isDock) { dockKey = ''; drawDock(d.h); }
                    else { lastKey = ''; draw(d.h); }
                  }
                }
              }
            });
          }
          return;
        }
        const tileEl = e.target.closest('.ok-slot.has .ot');
        if (!tileEl) return;
        const slotEl = tileEl.closest('.ok-slot[data-slot]');
        const rackEl = tileEl.closest('.ok-rack');
        if (!slotEl || !rackEl) return;
        dragState = {
          mode: 'tile',
          id: e.pointerId,
          fromSlot: Number(slotEl.dataset.slot),
          tileId: tileEl.dataset.tid,
          tileEl,
          slotEl,
          rackEl,
          rackRect: rackEl.getBoundingClientRect(),
          startX: e.clientX,
          startY: e.clientY,
          active: false,
          ghost: null,
          overEl: null,
          h,
          isDock
        };
      });
    }
    if (!winDragBound && typeof window !== 'undefined') {
      winDragBound = true;
      const clearDrop = d => {
        if (d.overEl) { d.overEl.classList.remove('drop-over'); d.overEl = null; }
      };
      const curState = d => stateFor(d.h, d.isDock);
      const classifyTileDrop = (d, e, hit) => {
        const st = curState(d);
        const inPlay = !!(st && st.phase === 'play' && st.cur === st.me && st.step === 'play');
        const finTarget = inPlay && st.rules?.variant === 'classic' && st.canFinish
          ? hit?.closest('[data-drop="finish"], [data-act="ok"][data-t="finish"]:not([disabled])')
          : null;
        if (finTarget) return { kind: 'finish', el: finTarget };
        const toSlot = hit?.closest('.ok-slot[data-slot]');
        if (toSlot) return { kind: 'slot', el: toSlot };
        const explicitDiscard = inPlay ? hit?.closest('[data-drop="discard"], [data-act="ok"][data-t="discard"]:not([disabled])') : null;
        if (explicitDiscard) return { kind: 'discard', el: explicitDiscard };
        if (inPlay && !hit?.closest('.ok-rack') && (hit?.closest('.ok-table') || e.clientY < d.rackRect.top - 14 || e.clientY > d.rackRect.bottom + 24)) {
          const fallbackEl = document.querySelector('[data-drop="discard"], [data-act="ok"][data-t="discard"]:not([disabled]), .ok-table');
          return { kind: 'discard', el: fallbackEl };
        }
        return { kind: 'none', el: null };
      };
      const finishDrag = (e, commit) => {
        const d = dragState;
        if (!d || (e && d.id !== e.pointerId)) return;
        dragState = null;
        clearDrop(d);
        document.body.classList.remove('ok-dragging-play', 'ok-dragging-draw');
        d.slotEl?.classList.remove('dragging');
        if (d.ghost) { d.ghost.remove(); d.ghost = null; }
        if (!d.active || !commit || !e) return;
        suppressClickUntil = Date.now() + 280;
        const hit = document.elementFromPoint(e.clientX, e.clientY);

        if (d.mode === 'draw') {
          const toSlot = hit?.closest('.ok-slot[data-slot]');
          const toRack = hit?.closest('.ok-rack');
          if (d.from === 'deck') {
            if (toSlot) {
              const targetSlot = Number(toSlot.dataset.slot);
              if (d.drawnTile) {
                const curIdx = rackSlots.indexOf(d.drawnTile.id);
                if (curIdx >= 0 && curIdx !== targetSlot) {
                  [rackSlots[curIdx], rackSlots[targetSlot]] = [rackSlots[targetSlot], rackSlots[curIdx]];
                  d.h.sfx('tick');
                }
              } else {
                pendingDrawSlot = targetSlot;
              }
            }
            if (d.isDock) { dockKey = ''; drawDock(d.h); }
            else { lastKey = ''; draw(d.h); }
            return;
          }
          if (!toSlot && !toRack) return;
          pendingDrawSlot = toSlot ? Number(toSlot.dataset.slot) : null;
          freshTileId = null;
          d.h.sfx('tick');
          d.h.act('draw', { from: d.from }, d.isDock);
          return;
        }

        const drop = classifyTileDrop(d, e, hit);
        if (drop.kind === 'finish') {
          selectedId = null;
          freshTileId = null;
          d.h.sfx('win');
          d.h.act('finish', { tile: d.tileId }, d.isDock);
          return;
        }
        if (drop.kind === 'discard') {
          selectedId = null;
          freshTileId = null;
          d.h.sfx('tap');
          d.h.act('discard', { tile: d.tileId }, d.isDock);
          return;
        }
        if (drop.kind === 'slot') {
          const toSlot = Number(drop.el.dataset.slot);
          if (toSlot !== d.fromSlot) {
            [rackSlots[d.fromSlot], rackSlots[toSlot]] = [rackSlots[toSlot], rackSlots[d.fromSlot]];
            selectedId = null;
            d.h.sfx('tick');
            if (d.isDock) { dockKey = ''; drawDock(d.h); }
            else { lastKey = ''; draw(d.h); }
          }
        }
      };
      window.addEventListener('pointermove', e => {
        const d = dragState;
        if (!d || d.id !== e.pointerId) return;
        if (!d.active) {
          if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < 6) return;
          d.active = true;
          d.slotEl?.classList.add('dragging');
          const st = curState(d);
          if (d.mode === 'draw') document.body.classList.add('ok-dragging-draw');
          else if (st && st.phase === 'play' && st.cur === st.me && st.step === 'play') document.body.classList.add('ok-dragging-play');
          const r = d.tileEl.getBoundingClientRect();
          let g;
          if (d.mode === 'draw' && d.from === 'deck') {
            g = document.createElement('span');
            applyTileToGhost(g, d.drawnTile, st?.okey);
            if (d.drawnTile) {
              if (d.isDock) { dockKey = ''; drawDock(d.h); }
              else { lastKey = ''; draw(d.h); }
            }
          } else {
            g = d.tileEl.cloneNode(true);
            g.classList.remove('sel', 'mini', 'sm', 'fresh');
            g.classList.add('drag-ghost');
          }
          g.style.width = Math.max(36, Math.min(54, r.width)) + 'px';
          g.style.height = Math.max(50, Math.min(76, r.height)) + 'px';
          g.style.left = e.clientX + 'px';
          g.style.top = e.clientY + 'px';
          document.body.append(g);
          d.ghost = g;
        }
        d.ghost.style.left = e.clientX + 'px';
        d.ghost.style.top = e.clientY + 'px';
        const hit = document.elementFromPoint(e.clientX, e.clientY);
        const target = d.mode === 'draw'
          ? (hit?.closest('.ok-slot[data-slot], .ok-rack') || null)
          : classifyTileDrop(d, e, hit).el;
        if (target !== d.overEl) {
          clearDrop(d);
          if (target && target !== d.slotEl) {
            target.classList.add('drop-over');
            d.overEl = target;
          }
        }
      });
      window.addEventListener('pointerup', e => finishDrag(e, true));
      window.addEventListener('pointercancel', e => finishDrag(e, false));
    }
  }

  let lastH = null;
  globalThis.addEventListener?.('masa-3d-ready', () => { if (lastH?.tv() && lastH.R()?.game === 'okey') { tvKey = ''; draw(lastH); } });
  function draw(h) {
    lastH = h;
    const R = h.R(), T = TXT[R.lang] || TXT.en;
    h.setDocLang(R.lang);
    document.body.classList.toggle('is-tv', h.tv());
    document.body.classList.remove('storm-on');
    document.body.classList.add('okey-on');
    globalThis.MasaStage?.hide();
    h.header();
    h.music?.(R.phase === 'play' ? 'lobby' : R.phase === 'lobby' ? 'lobby' : 'end');
    if (h.tv()) {
      const P = h.PR?.();
      const key = JSON.stringify([R, R.phase === 'lobby' && h.joinUrl(), !!h.hasPlayer?.(), P?.phase, P?.cur, P?.step, !!P?.canTakeSide, !!P?.canFinish]);
      if (key !== tvKey) {
        tvKey = key;
        h.A.innerHTML = R.phase === 'lobby' ? tvLobby(h, R, T) : tvTable(h, R, T);
        const t3 = globalThis.MasaTable3D, table = R.phase === 'play' && h.A.querySelector('.ok-table');
        if (table && !matchMedia('(prefers-reduced-motion: reduce)').matches) t3?.showOkey(table, R); else t3?.hide();
        if (R.phase === 'play' && h.hasPlayer?.()) bindRackDrag(h.A, h, true);
      }
    } else {
      const key = JSON.stringify([R.turn, R.phase, R.cur, R.step, R.hand, R.prevTop?.id, R.canTakeSide, R.canOpenRuns, R.canOpenPairs, R.canFinish, R.tableMelds.length, rackSlots, selectedId, freshTileId, popover, giftTo, (R.chat || []).length]);
      if (key !== lastKey) {
        lastKey = key;
        const prevIn = h.A.querySelector('#ok-chat-in');
        const keepVal = prevIn?.value || '', keepFocus = document.activeElement === prevIn;
        h.A.innerHTML = phoneView(h, R, T);
        bindRackDrag(h.A, h, false);
        if (keepFocus || keepVal) {
          const nextIn = h.A.querySelector('#ok-chat-in');
          if (nextIn) { nextIn.value = keepVal; if (keepFocus) nextIn.focus(); }
        }
      }
    }
    h.after();
  }

  function drawDock(h) {
    const R = h.R();
    if (!R || R.phase !== 'play') {
      dockKey = '';
      if (h.D.innerHTML) h.D.innerHTML = '';
      return;
    }
    const T = TXT[R.lang] || TXT.en;
    const key = JSON.stringify([R.turn, R.cur, R.step, R.hand, R.prevTop?.id, R.canTakeSide, R.canOpenRuns, R.canOpenPairs, R.canFinish, R.tableMelds.length, rackSlots, selectedId, freshTileId, popover, giftTo, (R.chat || []).length]);
    if (key === dockKey) return;
    dockKey = key;
    const prevIn = h.D.querySelector('#ok-chat-in');
    const keepVal = prevIn?.value || '', keepFocus = document.activeElement === prevIn;
    h.D.innerHTML = `<div class="dock-okey-wrap">${rackView(h, R, T, true)}</div>`;
    bindRackDrag(h.D, h, true);
    if (keepFocus || keepVal) {
      const nextIn = h.D.querySelector('#ok-chat-in');
      if (nextIn) { nextIn.value = keepVal; if (keepFocus) nextIn.focus(); }
    }
    h.after?.();
  }

  async function click(b, h) {
    if (Date.now() < suppressClickUntil) return;
    const R = h.R(), t = b.dataset.t, v = b.dataset.v;
    const isDock = !!h.isDock;
    const refresh = () => (isDock ? drawDock(h) : draw(h));
    const send = (type, extra = {}) => h.act(type, extra, isDock);

    if (t === 'slot') {
      const idx = Number(v);
      const tid = rackSlots[idx];
      if (!selectedId) {
        if (tid) selectedId = tid;
        else return;
      } else if (tid === selectedId) {
        selectedId = null;
      } else {
        const fromIdx = rackSlots.indexOf(selectedId);
        if (fromIdx >= 0) {
          [rackSlots[fromIdx], rackSlots[idx]] = [rackSlots[idx], rackSlots[fromIdx]];
        }
        selectedId = null;
        h.sfx('tick');
      }
      if (isDock) dockKey = ''; else lastKey = '';
      return refresh();
    }
    if (t === 'sort-runs') { sortRackRuns(R.hand || [], R.okey); selectedId = null; if (isDock) dockKey = ''; else lastKey = ''; return refresh(); }
    if (t === 'sort-pairs') { sortRackPairs(R.hand || [], R.okey); selectedId = null; if (isDock) dockKey = ''; else lastKey = ''; return refresh(); }
    if (t === 'pop') { popover = popover === v || !v ? null : v; if (isDock) dockKey = ''; else lastKey = ''; return refresh(); }
    if (t === 'gift-to') { giftTo = v; if (isDock) dockKey = ''; else lastKey = ''; return refresh(); }
    if (t === 'gift-send') {
      const to = giftTo || R.players.find(x => x.id !== R.me)?.id;
      popover = null;
      if (to) { h.sfx('join'); return send('gift', { to, item: v }); }
      return;
    }
    if (t === 'chat-quick') { popover = null; return send('chat', { text: v }); }

    if (t === 'draw-deck') {
      const prevIds = new Set((R.hand || []).map(x => x.id));
      h.sfx('tick');
      const ok = await send('draw', { from: 'deck' });
      if (ok) {
        const nextR = h.R();
        const drawn = (nextR?.hand || []).find(x => !prevIds.has(x.id));
        if (drawn) {
          freshTileId = drawn.id;
          if (isDock) { dockKey = ''; drawDock(h); }
          else { lastKey = ''; draw(h); }
        }
      }
      return ok;
    }
    if (t === 'draw-side') { freshTileId = null; h.sfx('tick'); return send('draw', { from: 'side' }); }
    if (t === 'discard') { if (!selectedId) return; const id = selectedId; selectedId = null; freshTileId = null; h.sfx('tap'); return send('discard', { tile: id }); }
    if (t === 'finish') { if (!selectedId) return; const id = selectedId; selectedId = null; freshTileId = null; h.sfx('win'); return send('finish', { tile: id }); }
    if (t === 'open-runs') { h.sfx('reveal'); return send('open', { mode: 'runs' }); }
    if (t === 'open-pairs') { h.sfx('reveal'); return send('open', { mode: 'pairs' }); }
    if (t === 'layoff') { if (!selectedId) return; const id = selectedId; selectedId = null; h.sfx('tap'); return send('layoff', { tile: id }); }

    if (['rules', 'unbot'].includes(t)) return send(t, JSON.parse(v));
    return send(t);
  }

  async function sendChat(text, h, isDock) {
    const cleanText = String(text || '').trim();
    if (!cleanText) return;
    popover = null;
    await h.act('chat', { text: cleanText }, isDock);
  }

  const reset = () => { tvKey = ''; lastKey = ''; dockKey = ''; rackSlots = Array(SLOTS).fill(null); selectedId = null; freshTileId = null; popover = null; giftTo = null; lastRoundTag = -1; pendingDrawSlot = null; dragState = null; document.body?.classList?.remove('ok-dragging-play', 'ok-dragging-draw'); };
  globalThis.MasaOkey = { draw, drawDock, click, sendChat, reset, text: lang => TXT[lang] || TXT.en };
})();
