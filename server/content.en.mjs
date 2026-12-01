// English prompt bank. Same theme ids and order as content.tr.mjs; {name} = focus player.
export const EN = (() => {
const T = (id, name, emoji, color, blurb, who, guess, word, draw, selfie) =>
  ({ id, name, emoji, color, blurb, who, guess, word, draw, selfie });
const g = (q, ...o) => ({ q, o });
return {
  themes: [
    T('party', 'House Party', '🎉', '#ff5d8f', 'Music is on, the doorbell rings, everyone is a little too excited.',
      ['Who arrives at the party last?', 'Who opens the dance floor?', 'Who answers the door when the neighbours complain?', 'Who never leaves the kitchen at a party?', 'Who gathers everyone for a group photo at the end of the night?', 'Who kills the mood by playing the wrong song?'],
      [
        g('What costume does {name} wear to the party?', '🧛 Vampire', '🦸 Superhero', '🤡 Clown', '🕵️ Detective'),
        g('Where do you find {name} at a party?', '💃 On the dance floor', '🍕 By the snacks', '🛋️ On the sofa', '📱 In a corner on the phone'),
        g('What does {name} bring to the party?', '🎂 A cake', '🎲 A board game', '🎵 A speaker', '🤷 Nothing at all')
      ],
      ['What would the invitation say if {name} threw a party?', 'What would a cocktail named after {name} be called?'],
      ['{name} turned up to the party like this. Draw the costume!', '{name} just got hit by a confetti cannon. Draw it!'],
      ['Your face when your favourite song comes on.', 'Make the face of someone who just watched the cake fall!']
    ),
    T('holiday', 'Holiday Resort', '🏖️', '#2ec4b6', 'All-inclusive, sun overhead, the sun-lounger war is on.',
      ['Who reserves a sun lounger with a towel at 6am?', 'Who piles their plate sky-high at the buffet?', 'Who reads work emails on holiday?', 'Who gets pulled on stage by the entertainers?', 'Who will lose their passport?', 'Who forgets sunscreen and turns into a lobster?'],
      [
        g('What does {name} do first on holiday?', '🏊 Jumps in the pool', '🍹 Heads to the bar', '😴 Sleeps', '📸 Takes photos'),
        g('Which holiday would {name} pick?', '🏝️ Desert island', '🏙️ Big city', '🏔️ Mountain cabin', '🚢 Cruise'),
        g('What does {name} definitely pack?', '👙 Five swimsuits', '📚 A book', '🍫 Snacks', '🔌 Every charger they own')
      ],
      ['What caption would {name} put on their holiday photo?', 'What would {name} call their own hotel?'],
      ['{name} fell asleep in the sun all day. Draw the result!', 'Draw the coolest holiday outfit for {name}!'],
      ['The flight is delayed! Your face when you hear it.', 'Your ice cream just fell on the sand. Act it out!']
    ),
    T('camp', 'Campfire', '🏕️', '#f4a261', 'Tents up, fire lit, strange noises from the woods.',
      ['Who gets scared of the noise in the woods first?', 'Who is the only one who can pitch a tent?', 'Who tells ghost stories by the fire?', 'Who wakes everyone up to go to the toilet at night?', 'Who reads the map wrong and gets everyone lost?', 'Who would survive the longest in a zombie apocalypse?'],
      [
        g('How prepared is {name} for camping?', '🎒 Fully packed', '🔦 Just a torch', '🍫 Only snacks', '🙈 Totally unprepared'),
        g('What does {name} do if they see a bear?', '🏃 Runs', '🧘 Stays calm', '📸 Takes a photo', '🐻 Makes friends'),
        g('What does {name} cook on the campfire?', '🌭 Sausages', '🍡 Marshmallows', '🥔 Baked potatoes', '🔥 Burns everything')
      ],
      ['What note would {name} leave behind if lost in the woods?', 'What would a camp legend about {name} be called?'],
      ['{name} got lost in the woods overnight and came back like this. Draw it!', '{name} turned into a forest creature. Draw it!'],
      ['There is a spider in your tent! That face.', 'Your face at the scariest moment of a ghost story!']
    ),
    T('office', 'Office Life', '💼', '#5e60ce', 'Monday morning, the meeting started five minutes ago.',
      ['Who turns up to meetings last?', 'Who eats the last slice of cake in the kitchen?', 'Who would get on best with the boss?', 'Who accidentally hits "reply all"?', 'Who has five empty coffee cups on their desk?', 'Who will be the company boss one day?'],
      [
        g('What does {name} do in meetings?', '📝 Takes notes', '😴 Sleeps with eyes open', '🗣️ Talks nonstop', '🍩 Snacks'),
        g('If {name} won the lottery, what would they tell work?', '👋 I quit, today', '😎 One more month', '🏢 Buys the company', '🤫 Tells no one'),
        g('Which job would {name} be best at?', '🎤 Singer', '👨‍🍳 Chef', '🕵️ Spy', '👩‍🚀 Astronaut')
      ],
      ['What would the subject line of {name}\'s goodbye email be?', 'What job title would be on {name}\'s business card?'],
      ['{name} won employee of the year! Draw the award photo!', '{name} has been in a meeting for 12 hours. Draw it!'],
      ['Your face when the Monday alarm goes off.', 'You just got a pay rise! Show us.']
    ),
    T('wedding', 'Wedding Hall', '💍', '#e76f51', 'The dancing has started, the cake is coming, the aunties are watching.',
      ['Who leads the dance line?', 'Who cries the most at a wedding?', 'Who dresses better than the couple?', 'Who finishes the starters before the food arrives?', 'Who gets asked "you\'re next!" the most?', 'Who grabs the mic for a very long speech?'],
      [
        g('What gift does {name} bring to a wedding?', '💰 An envelope', '🥘 Cookware set', '🖼️ A painting', '🎁 Last-minute gift'),
        g('Where is {name} at the wedding?', '💃 On the dance floor', '🍰 By the cake', '📸 Next to the photographer', '🪑 Chatting at the table'),
        g('What is {name}\'s dream wedding like?', '🏰 In a castle', '🏖️ On a beach', '🏡 In a garden', '🏛️ Simple, at the registry office')
      ],
      ['What would {name} write in a wedding card?', 'What would the first song at {name}\'s wedding be called?'],
      ['{name} fell into the wedding cake. Draw it!', 'Draw the most over-the-top wedding outfit for {name}!'],
      ['The bouquet is flying straight at you! That moment.', 'Give the wedding photographer your most serious pose!']
    ),
    T('haunted', 'Haunted Mansion', '👻', '#8338ec', 'Doors creak, lights flicker, and there is this cold draught...',
      ['Who would die first in a horror film?', 'Who walks into the haunted mansion first?', 'Who scares everyone by asking "did you hear that?"', 'Who would make friends with a ghost?', 'Who leaves everyone behind while running away?', 'Who would play pranks even on ghosts?'],
      [
        g('Which monster would {name} be?', '🧛 Vampire', '🧟 Zombie', '🐺 Werewolf', '👻 Ghost'),
        g('What does {name} do when they hear a noise at night?', '🔦 Goes to check', '🛏️ Hides under the duvet', '📞 Calls someone', '😴 Keeps sleeping'),
        g('Where does {name} hide in the haunted mansion?', '🍷 In the cellar', '📚 In the library', '🍳 In the kitchen', '🚪 Inside a wardrobe')
      ],
      ['What note would {name} leave as a ghost?', 'What would a horror film starring {name} be called?'],
      ['{name} just saw a ghost. Draw their face!', '{name} is turning into a monster. Draw it!'],
      ['Someone is behind you! Your face when you turn around.', 'Your face at the scariest scene in a horror film.']
    ),
    T('space', 'Spaceship', '🚀', '#3a86ff', 'The crew is heading to Mars. Low on fuel, even lower on snacks.',
      ['Who should captain the spaceship?', 'Who would talk to the aliens first?', 'Who presses the wrong button and turns the ship around?', 'Who would miss Earth the most?', 'Who might secretly be an alien?', 'Who has the most fun in zero gravity?'],
      [
        g('What does {name} take into space?', '🧸 A teddy bear', '🎮 A games console', '🌱 A plant', '🍕 Pizza'),
        g('Which job does {name} take on the ship?', '👩‍✈️ Pilot', '🔧 Engineer', '👨‍🍳 Cook', '😴 Passenger'),
        g('What does {name} say when meeting an alien?', '👋 Hello!', '🏃 Nothing, runs', '🤝 Makes a deal', '🤳 Asks for a selfie')
      ],
      ['What is the first message {name} sends to Earth from Mars?', 'What would the planet {name} discovers be called?'],
      ['{name} was abducted by aliens and came back like this. Draw it!', 'Draw a helmet and space suit for {name}!'],
      ['Gravity just switched off! Your face.', 'You just saw Earth from the window for the first time!']
    ),
    T('dinner', 'Family Dinner', '🍽️', '#ffbe0b', 'The holiday table is set, everyone is here, the questions are about to start.',
      ['Who sits down at the table last?', 'Who attacks the dessert first?', 'Who escapes doing the dishes?', 'Who gets asked the most questions by relatives?', 'Who tells the longest story at the table?', 'Who falls asleep first after dinner?'],
      [
        g('What does {name} reach for first?', '🥗 Salad', '🍖 Meat', '🍰 Dessert', '🥖 Bread'),
        g('If {name} were a dish, what would it be?', '🌶️ Spicy kebab', '🍝 Pasta', '🍲 Lentil soup', '🍫 Chocolate soufflé'),
        g('What does {name} do most at the table?', '😂 Cracks jokes', '🍽️ Eats quietly', '📱 Plays on the phone', '🙋 Serves everyone')
      ],
      ['What would {name}\'s secret recipe be called?', 'What would {name}\'s first line be if they stood up to give a speech?'],
      ['{name} just ate a hot chilli. Draw it!', '{name} at the head of a giant feast. Draw it!'],
      ['Your aunt asks "when are you getting married?" Your face.', 'Make the face of someone who can\'t say the food is bland!']
    ),
    T('school', 'School Days', '🎒', '#06d6a0', 'The bell rang, the teacher walked in, the exam papers are coming round.',
      ['Who would be the class clown?', 'Who always does their homework the night before?', 'Who would be the teacher\'s pet?', 'Who gets lost on the school trip?', 'Who would get caught cheating?', 'Who will become head teacher?'],
      [
        g('What was {name}\'s favourite subject?', '🎨 Art', '⚽ PE', '🔢 Maths', '🍔 Break time'),
        g('How does {name} look in the school photo?', '😁 Huge smile', '😑 Eyes closed', '🤪 Pulling a face', '😎 Cool pose'),
        g('Which school club was {name} in?', '🎭 Drama', '♟️ Chess', '🎸 Music', '🛋️ None')
      ],
      ['What would the teacher write on {name}\'s report card?', 'What would {name} name their own school?'],
      ['{name} posed like this for the yearbook. Draw it!', 'Draw a graduation outfit for {name}!'],
      ['The moment you see a question you can\'t answer.', 'The moment the teacher says "I\'ve marked your exams".']
    ),
    T('roadtrip', 'Road Trip', '🚐', '#ff9f1c', 'Boot packed, tank full, the sat-nav has a mind of its own.',
      ['Who controls the music in the car?', 'Who wants to stop at every service station?', 'Who falls asleep first on the trip?', 'Who keeps asking "are we there yet?"', 'Who takes a wrong turn and calls it a shortcut?', 'Who finishes all the snacks in the first hour?'],
      [
        g('Which seat does {name} pick?', '🚗 Driver', '🗺️ Front, navigator', '😴 Back seat, nap', '🎒 The boot, for peace'),
        g('What road-trip music does {name} put on?', '🎤 Power ballads', '🎸 Rock', '🎧 Pop', '📻 Whatever the radio plays'),
        g('What does {name} buy at the services?', '🥯 A pastry', '☕ Coffee', '🍫 Chocolate', '🧲 A fridge magnet')
      ],
      ['What would the documentary of {name}\'s road trip be called?', 'What sticker would {name} put on the back window?'],
      ['{name} got out after a 12-hour drive looking like this. Draw it!', 'Draw the coolest travel vehicle for {name}!'],
      ['Your face when the sat-nav says "recalculating".', 'You just realised the car left without you at the services!']
    )
  ],
  ui: {
    rather: 'Which would you rather?',
    yes: '👍 Yes',
    no: '👎 No',
    mimic: 'Copy the face on the screen!',
    finalVote: 'Which portrait nailed the challenge? (Double points!)',
    awards: {
      star: ['Star of the Table', 'Got the most "that\'s you" votes'],
      mind: ['Mind Reader', 'Best at guessing friends\' answers'],
      artist: ['Table Picasso', 'Drawings got the most votes'],
      writer: ['Wordsmith', 'Writing got the most love'],
      poser: ['Pose Monster', 'Selfies got the most votes'],
      sly: ['Sneaky Pen', 'Fooled the most people in "Who Wrote It?"'],
      sync: ['Hive Mind', 'Agreed with the table the most']
    }
  },
  rather: [
    ['🏖️ Beach holiday', '🏔️ Mountain holiday'], ['🦸 Be able to fly', '👻 Be invisible'], ['🍕 Pizza forever', '🍔 Burgers forever'],
    ['🌅 Get up early', '🌙 Stay up late'], ['🐶 Dog', '🐱 Cat'], ['📚 Read the book', '🎬 Watch the film'],
    ['⏪ Travel to the past', '⏩ Travel to the future'], ['🏙️ Live in a big city', '🌾 Live in the countryside'], ['🎤 Sing in front of everyone', '💃 Dance in front of everyone'],
    ['🫖 Tea', '☕ Coffee'], ['🧥 Always winter', '🩳 Always summer'], ['📵 A month without a phone', '🍫 A month without sweets'],
    ['🐉 Have a dragon', '🦄 Have a unicorn'], ['🤐 Never speak', '🙉 Never hear'], ['🚀 Go to space', '🌊 Go to the ocean floor'],
    ['🧠 Be super smart', '😂 Be super funny'], ['🏰 Live in a castle', '🛥️ Live on a yacht'], ['🎁 Surprise party', '🗓️ Planned celebration'],
    ['🍋 Sour', '🌶️ Spicy'], ['🏃 Run everywhere', '🐢 Go everywhere slowly']
  ],
  picture: [
    g('If {name} were an animal, which one?', '🦁', '🐢', '🦊', '🐧', '🐬', '🦥'),
    g('Which one is {name} in the morning?', '😴', '🤩', '😡', '🧟', '☕', '🏃'),
    g('Which weather best describes {name}\'s mood?', '☀️', '🌧️', '⛈️', '🌈', '❄️', '🌪️'),
    g('If {name} were a food, which one?', '🍕', '🥗', '🌶️', '🍰', '🍜', '🥨'),
    g('What would {name}\'s superpower be?', '⚡', '🔥', '❄️', '🧲', '🌀', '💤'),
    g('If {name} were a vehicle, which one?', '🚀', '🚲', '🚜', '🛵', '🚂', '🛸'),
    g('What does {name}\'s home look like?', '🏰', '⛺', '🏚️', '🏢', '🛖', '🏝️'),
    g('What does the inside of {name}\'s head look like right now?', '🎢', '🎪', '📚', '🌌', '🍭', '🐝'),
    g('If {name} were an instrument?', '🥁', '🎻', '🎺', '🎸', '🪗', '🎹'),
    g('{name}\'s weekend plan?', '🛋️', '🎉', '🥾', '🎮', '🛍️', '📺'),
    g('If {name} were a plant?', '🌵', '🌻', '🌹', '🍄', '🌴', '🌱'),
    g('{name}\'s secret fear?', '🕷️', '🤡', '🦈', '🌑', '🎤', '📞')
  ],
  truth: [
    'Has {name} ever cheated in an exam?', 'Has {name} ever burnt food and binned it?', 'Has {name} ever forgotten someone\'s birthday?',
    'Has {name} ever rehearsed a speech in the mirror?', 'Has {name} ever texted the wrong person?', 'Has {name} ever cried at a film?',
    'Has {name} ever sung on stage?', 'Has {name} ever got lost and asked for help?', 'Has {name} ever had a show spoiled by someone?',
    'Has {name} ever been late from hitting snooze?', 'Has {name} ever talked to themselves out loud?', 'Has {name} ever run away from an animal?',
    'Has {name} ever told someone "it\'s lovely" without meaning it?', 'Has {name} ever raided the fridge at midnight?', 'Has {name} ever claimed to have read a book they didn\'t finish?',
    'Has {name} ever entered a dance contest?'
  ],
  scale: [
    'How would {name} rate their dancing out of 10?', 'How would {name} rate their cooking out of 10?', 'How punctual is {name}? (1-10)',
    'How brave is {name} with horror films? (1-10)', 'How messy is {name}? (1-10)', 'How energetic is {name} in the morning? (1-10)',
    'How would {name} rate their singing? (1-10)', 'How competitive is {name}? (1-10)', 'How romantic is {name}? (1-10)',
    'How patient is {name}? (1-10)', 'How addicted to their phone is {name}? (1-10)', 'How adventurous is {name}? (1-10)'
  ],
  write: [
    'What did you want to be when you grew up?', 'What would the film of your life be called?', 'What is your weirdest food combination?',
    'The one thing you\'d take to a desert island?', 'The word that makes you laugh the most?', 'What is your hidden talent?',
    'The silliest thing you ever did for the first time?', 'If you were invisible for a day, what would you do first?', 'Your favourite made-up word?',
    'If you were a superhero, what would your name be?', 'The last thing you searched on your phone? (be honest!)', 'Your most unforgettable holiday moment in one line?'
  ],
  caption: [
    'What is {name} really thinking in this photo?', 'If this photo were a magazine cover, what would the headline be?', 'What caption would {name} post this with?',
    'What is the story behind this photo?', 'What exactly is {name} saying right now?', 'If this were a film poster, what would the film be called?'
  ],
  mimic: ['😱', '😍', '🤔', '😤', '🥺', '😎', '🤪', '😴', '🤢', '🤯', '😇', '🥶'],
  finals: [
    'Turn this portrait into a pirate captain!', 'Turn this person into a superhero!', 'Turn this face into a rock star!',
    'Turn this person into a royal portrait!', 'Make this face 100 years old!', 'Turn this person into a forest monster!'
  ]
};
})();
