// English prompt bank. Same theme ids and order as content.tr.mjs; {name} = focus player.
// draw prompts are always drawn ON the focus player's photo, so they must be about their face/look.
export const EN = (() => {
const T = (id, name, emoji, color, blurb, who, guess, word, draw, selfie) =>
  ({ id, name, emoji, color, blurb, who, guess, word, draw, selfie });
const g = (q, ...o) => ({ q, o });
const B = {
  themes: [
    T('party', 'House Party', '🎉', '#ff5d8f', 'Music is on, the doorbell rings, everyone is a little too excited.',
      ['Who turns up to the party last?', 'Who gets the dancing started?', 'Who spends the whole party in the kitchen?', 'Who makes everyone do karaoke at midnight?', 'Who slips out of the party without saying goodbye?', 'Who knows all the party gossip the next day?', 'Who spends the night chatting to the host\'s cat?'],
      [
        g('Where do you find {name} at a party?', '💃 On the dance floor', '🍕 By the food', '🛋️ On the corner sofa', '🎤 Holding the mic'),
        g('{name} never arrives empty-handed. What do they bring?', '🍰 A homemade dessert', '🥤 A giant bottle of cola', '🎲 A board game', '🙈 Actually, nothing'),
        g('What does {name} do when the party ends?', '🧹 Helps tidy up', '🍽️ Packs up the leftovers', '😴 Falls asleep on the sofa', '🏃 Left ages ago')
      ],
      ['What would {name}\'s party invitation say?', 'If {name} were a DJ, what would their stage name be?'],
      ['Put a party hat on {name} and give them the wildest party make-up!', '{name} danced until sunrise. Draw what their face looks like the morning after!'],
      ['Your favourite song just came on! That face.', 'Make the face of someone who just watched the cake hit the floor!']
    ),
    T('holiday', 'Holiday Resort', '🏖️', '#2ec4b6', 'All-inclusive, sun overhead, the sun-lounger war is on.',
      ['Who reserves a sun lounger with a towel at 6am?', 'Who piles their plate sky-high at the buffet?', 'Who answers work calls even on holiday?', 'Who ends up on stage with the entertainment team?', 'Who will lose their passport or suitcase?', 'Who forgets sunscreen and turns into a lobster?', 'Who photographs every single moment of the trip?'],
      [
        g('What does {name} do first at the hotel?', '🏊 Jumps in the pool', '🍹 Heads to the bar', '😴 Goes to the room and naps', '📸 Photographs the room'),
        g('Which holiday would {name} pick?', '🏝️ A quiet island', '🏙️ A busy city', '🏔️ A snowy cabin', '🚢 A cruise'),
        g('What does {name} always pack?', '👗 A different outfit for every day', '📚 A book', '🍫 Snacks', '🔌 Every charger they own')
      ],
      ['What caption would {name} put on their holiday photo?', 'What would {name} call their own hotel?'],
      ['{name} fell asleep in the sun! Draw the sunburn and the sunglasses tan line!', 'Give {name} a straw hat and sunglasses!'],
      ['The moment you hear your flight is delayed.', 'Your ice cream just fell on the sand! Act it out.']
    ),
    T('camp', 'Campfire', '🏕️', '#f4a261', 'Tents up, fire lit, strange noises from the woods.',
      ['Who is first to get scared of the noise in the woods?', 'Who is the only one who can pitch a tent?', 'Who tells the scariest story by the fire?', 'Who wakes someone up to go to the toilet at night?', 'Who reads the map wrong and gets everyone lost?', 'Who would survive longest in a zombie outbreak?', 'Who brings a hairdryer camping?'],
      [
        g('How prepared is {name} for camping?', '🎒 Fully packed', '🔦 Just a torch', '🍫 Only snacks', '🙈 Not at all'),
        g('What does {name} do if they see a bear?', '🏃 Runs', '🧘 Stays calm', '📸 Takes a photo', '😱 Faints'),
        g('What does {name} cook on the campfire?', '🌭 Sausages', '🍡 Marshmallows', '🥔 Baked potatoes', '🔥 Whatever it is, it burns')
      ],
      ['What note would {name} pin to a tree if lost in the woods?', 'What would the camp legend about {name} be called?'],
      ['{name} spent three days in the woods! Draw the beard, the leaves and the mud!', '{name} is listening to a ghost story. Draw the fear on their face!'],
      ['There\'s a spider in your tent! That face.', 'Your face at the scariest moment of a ghost story!']
    ),
    T('office', 'Office Life', '💼', '#5e60ce', 'Monday morning, the meeting started five minutes ago.',
      ['Who turns up to meetings last?', 'Who eats the last slice of cake in the kitchen?', 'Who would get on best with the boss?', 'Who accidentally hits "reply all"?', 'Who has five empty coffee cups on their desk?', 'Who will run the company one day?', 'Who falls asleep in a video call with the camera on?'],
      [
        g('What does {name} do in a long meeting?', '📝 Takes notes', '😴 Sleeps with eyes open', '🗣️ Talks more than anyone', '📱 Sneaks a look at the phone'),
        g('{name} wins the lottery. What happens at work the next day?', '👋 Quits on the spot', '🤫 Keeps working, tells no one', '🎉 Buys everyone breakfast', '🏢 Buys the company'),
        g('Which job would {name} be best at?', '🎤 Singer', '👨‍🍳 Chef', '🕵️ Secret agent', '👩‍🏫 Teacher')
      ],
      ['What would the subject line of {name}\'s goodbye email be?', 'What job title should be on {name}\'s business card?'],
      ['Draw 12 hours of meetings on {name}\'s face!', 'Turn {name} into a serious CEO portrait: tie, glasses, moustache!'],
      ['Your face when the Monday alarm goes off.', 'You just found out you got a pay rise! Show us.']
    ),
    T('wedding', 'Wedding Hall', '💍', '#e76f51', 'The dancing has started, the cake is coming, the aunties are watching everything.',
      ['Who leads the dance line?', 'Who cries the most at a wedding?', 'Who dresses better than the couple?', 'Who finishes the nibbles before the food arrives?', 'Who do the aunties tell "you\'re next!"?', 'Who grabs the mic for a very long speech?', 'Who pushes everyone aside to catch the bouquet?'],
      [
        g('What gift does {name} bring to a wedding?', '💰 An envelope of cash', '🥘 A cookware set', '🖼️ A painting', '🎁 Something bought last minute'),
        g('Where is {name} at the wedding?', '💃 On the dance floor', '🍰 Next to the cake', '📸 Following the photographer', '🪑 Chatting at the table'),
        g('What is {name}\'s dream wedding like?', '🏰 In a castle', '🏖️ On a beach', '🏡 In a garden', '🏛️ A simple registry office')
      ],
      ['What would {name} write in a wedding card?', 'What would the first-dance song at {name}\'s wedding be?'],
      ['Get {name} wedding-ready: draw a veil or a bow tie!', '{name} fell into the wedding cake! Draw the icing all over their face!'],
      ['The bouquet is flying straight at you! That moment.', 'Give the wedding photographer your most serious pose!']
    ),
    T('haunted', 'Haunted Mansion', '👻', '#8338ec', 'Doors creak, lights flicker, and there is this cold draught...',
      ['Who would die first in a horror film?', 'Who walks into the haunted mansion first?', 'Who scares everyone by asking "did you hear that?"', 'Who would make friends with a ghost?', 'Who leaves everyone behind while running away?', 'Who would play pranks even on ghosts?', 'Who screams loudest when the lights go out?'],
      [
        g('Which monster would {name} be?', '🧛 Vampire', '🧟 Zombie', '🐺 Werewolf', '👻 Ghost'),
        g('What does {name} do when they hear a strange noise at night?', '🔦 Goes to check', '🛏️ Hides under the duvet', '📞 Calls someone', '😴 Keeps sleeping'),
        g('Where does {name} hide in the haunted mansion?', '🍷 In the cellar', '📚 In the library', '🍳 In the kitchen', '🚪 Inside a wardrobe')
      ],
      ['What note would {name} leave the living if they were a ghost?', 'What would a horror film starring {name} be called?'],
      ['Turn {name} into a vampire: fangs, pale skin, a cape!', '{name} just saw a ghost! Draw the terror on their face!'],
      ['Someone is behind you! Your face when you turn around.', 'Your face at the scariest scene in a horror film.']
    ),
    T('space', 'Spaceship', '🚀', '#3a86ff', 'The crew is heading to Mars. Low on fuel, even lower on snacks.',
      ['Who should captain the spaceship?', 'Who would talk to the aliens first?', 'Who presses the wrong button and flips the ship?', 'Who would miss Earth the most?', 'Who among us is secretly an alien?', 'Who has the most fun in zero gravity?', 'Who eats all the space food on day one?'],
      [
        g('What does {name} take into space?', '🧸 Their teddy bear', '🎮 Their games console', '🌱 A potted plant', '🍕 A box of pizza'),
        g('Which job does {name} take on the ship?', '👩‍✈️ Pilot', '🔧 Mechanic', '👨‍🍳 Cook', '😴 Sleeping passenger'),
        g('What does {name} do on meeting an alien?', '👋 Waves', '🏃 Runs', '🤝 Makes a deal', '🤳 Takes a selfie')
      ],
      ['What is the first message {name} sends to Earth from Mars?', 'What would the planet {name} discovers be called?'],
      ['Draw an astronaut helmet on {name}!', 'Turn {name} into an alien: antennae, extra eyes, green skin!'],
      ['Gravity just switched off! Your face.', 'You just saw Earth from the window for the first time!']
    ),
    T('dinner', 'Family Dinner', '🍽️', '#ffbe0b', 'The holiday table is set, everyone is here, the questions are about to start.',
      ['Who sits down at the table last?', 'Who attacks the dessert first?', 'Who always finds a way out of the washing-up?', 'Who gets asked the most questions by relatives?', 'Who tells the longest story at the table?', 'Who falls asleep first after dinner?', 'Who keeps insisting everyone have another plate?'],
      [
        g('What does {name} reach for first?', '🥗 The salad', '🍖 The meat', '🍰 The dessert', '🥖 The bread'),
        g('If {name} were a dish, what would it be?', '🌶️ Spicy kebab', '🍝 Pasta', '🍲 Lentil soup', '🍫 Chocolate soufflé'),
        g('What does {name} do at family visits?', '😂 Makes everyone laugh', '🍬 Collects the sweets', '📱 Disappears into the phone', '🙋 Serves the tea')
      ],
      ['What would {name}\'s secret recipe be called?', 'If {name} stood up to give a speech at dinner, what would the first line be?'],
      ['{name} just ate a hot chilli! Draw the red face and the tears!', 'Get {name} ready for a family visit: combed hair, best outfit!'],
      ['Your aunt asks "so when are you getting married?" Your face.', 'Make the face of someone who can\'t say the food is bland!']
    ),
    T('school', 'School Days', '🎒', '#06d6a0', 'The bell rang, the teacher walked in, the exam papers are coming round.',
      ['Who would be the class clown?', 'Who always does their homework the night before?', 'Who would be the teacher\'s pet?', 'Who gets lost on the school trip?', 'Who would get caught cheating?', 'Who will be head teacher one day?', 'Who is first out the door when the bell rings?'],
      [
        g('What was {name}\'s favourite subject?', '🎨 Art', '⚽ PE', '🔢 Maths', '🍔 Break time'),
        g('How does {name} look in the school photo?', '😁 Huge smile', '😑 Eyes closed', '🤪 Pulling a face', '😎 Cool pose'),
        g('Where did {name} sit in class?', '🙋 Right at the front', '🪟 By the window', '🔙 At the very back', '🚪 Nearest the door')
      ],
      ['What would the teacher write on {name}\'s report card?', 'What would {name} name their own school?'],
      ['Put a graduation cap on {name} and draw the pride on their face!', '{name} didn\'t sleep the night before the exam! Draw the exhaustion!'],
      ['The moment you see an exam question you can\'t answer.', 'The moment the teacher says "I\'ve marked your exams".']
    ),
    T('roadtrip', 'Road Trip', '🚐', '#ff9f1c', 'Boot packed, tank full, the sat-nav has a mind of its own.',
      ['Who controls the music in the car?', 'Who wants to stop at every service station?', 'Who falls asleep first on the trip?', 'Who keeps asking "are we there yet?"', 'Who takes a wrong turn and calls it a shortcut?', 'Who finishes all the snacks in the first hour?', 'Who argues with the sat-nav?'],
      [
        g('Which seat does {name} pick?', '🚗 The driver\'s seat', '🗺️ Front seat, navigating', '😴 Back seat, napping', '🎧 Any seat, headphones on'),
        g('What music does {name} put on for the drive?', '🎤 Power ballads', '🎸 Rock', '🎧 Pop', '📻 Whatever the radio plays'),
        g('What does {name} buy at the services?', '🥯 A pastry', '☕ Coffee', '🍫 Chocolate', '🧲 A fridge magnet')
      ],
      ['What would the documentary of {name}\'s road trip be called?', 'What sticker would {name} put on the back window?'],
      ['{name} just got out after a 12-hour drive! Draw the tired eyes and wild hair!', 'Give {name} sunglasses and wind-swept hair!'],
      ['Your face when the sat-nav says "recalculating route".', 'You just realised the car left the services without you!']
    )
  ],
  ui: {
    rather: "Which would {name} pick?",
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
    ["⏪ Change the past","🔮 See the future"],
    ["🗣️ Speak every language on Earth","🐾 Talk to animals"],
    ["🏝️ A month alone on a desert island","🏠 A month sharing a house with 10 people"],
    ["🎤 Be a famous singer","🎬 Be a famous actor"],
    ["🧠 Remember everything","🧽 Forget anything at will"],
    ["⏰ Always arrive 20 minutes early","🏃 Always arrive 20 minutes late"],
    ["📱 Everyone sees the photo gallery","💬 Everyone reads the message history"],
    ["🌍 Live in a new country every year","🏡 Live in the same city forever"],
    ["😂 Burst out laughing in front of everyone","😭 Burst into tears in front of everyone"],
    ["🦸 Be a secret superhero","🌟 Be a celebrity everyone knows"],
    ["✨ Teleport","⏸️ Stop time"],
    ["🙊 Never be able to lie","🕵️ Always spot a lie instantly"],
    ["🎂 Everyone forgets the birthday","🎉 An unwanted surprise party every year"],
    ["👕 Wear one outfit forever","🍝 Eat one dish forever"],
    ["🏆 Win but be disliked","🤝 Lose but be loved"],
    ["🦖 Go back to the age of dinosaurs","🤖 Go forward to the age of robots"],
    ["🍳 Always do the cooking","🧽 Always do the washing-up"],
    ["📵 A month without a phone","🍬 A year without sweets"],
    ["🎤 Sing in front of a crowd","💃 Dance in front of a crowd"],
    ["🧳 Lose the luggage on every holiday","✈️ Miss the flight on every holiday"],
    ["🏔️ Climb Everest","⛵ Sail across the ocean"],
    ["🐶 Hear what dogs are thinking","🐱 Hear what cats are thinking"],
    ["🎢 A new adventure every day","🛋️ A peaceful day at home every day"],
    ["📞 Only ever talk on the phone","💬 Only ever send messages"]
  ],
  sketch: [
    "Draw {name}'s dream house!",
    "If {name} had a pet, what would it look like? Draw it!",
    "Draw {name}'s superhero logo!",
    "Draw {name}'s favourite food!",
    "Draw {name}'s dream car!",
    "Draw {name}'s biggest fear!",
    "{name} is stranded on a desert island. What did they bring? Draw it!",
    "Draw {name}'s dream holiday spot!",
    "Draw {name}'s dream birthday cake!",
    "Draw {name}'s favourite hobby!"
  ],
  picture: [
    g('If {name} were an animal, which one?', '🦁', '🐢', '🦊', '🐧', '🐬', '🦥'),
    g('Which one is {name} in the morning?', '😴', '🤩', '😡', '🧟', '☕', '🏃'),
    g('Which weather is {name}\'s mood today?', '☀️', '🌧️', '⛈️', '🌈', '❄️', '🌪️'),
    g('If {name} were a food, which one?', '🍕', '🥗', '🌶️', '🍰', '🍜', '🥨'),
    g('What would {name}\'s superpower be?', '⚡', '🔥', '❄️', '🧲', '🌀', '💤'),
    g('If {name} were a vehicle, which one?', '🚀', '🚲', '🚜', '🛵', '🚂', '🛸'),
    g('Which is {name}\'s dream home?', '🏰', '⛺', '🏡', '🏢', '🛖', '🏝️'),
    g('What is {name}\'s favourite season?', '🌸', '☀️', '🍂', '❄️', '🌧️', '🌈'),
    g('If {name} were an instrument, which one?', '🥁', '🎻', '🎺', '🎸', '🪗', '🎹'),
    g('Which is {name}\'s ideal weekend?', '🛋️', '🎉', '🥾', '🎮', '🛍️', '📺'),
    g('If {name} were a plant, which one?', '🌵', '🌻', '🌹', '🍄', '🌴', '🌱'),
    g('What is {name}\'s biggest fear?', '🕷️', '🤡', '🦈', '🌑', '🎤', '📞')
  ],
  truth: [
    'Has {name} ever cheated in an exam?', 'Has {name} ever burnt food and binned it?', 'Has {name} ever forgotten someone\'s birthday?',
    'Has {name} ever rehearsed a speech in the mirror?', 'Has {name} ever texted the wrong person?', 'Has {name} ever cried at a film?',
    'Has {name} ever sung on stage?', 'Has {name} ever got lost and asked for directions?', 'Has {name} ever had a show spoiled by someone?',
    'Has {name} ever been late from hitting snooze too many times?', 'Has {name} ever talked to themselves out loud?', 'Has {name} ever run away from an animal?',
    'Has {name} ever called a gift they disliked "lovely"?', 'Has {name} ever raided the fridge at midnight?', 'Has {name} ever claimed to have read a book they didn\'t?',
    'Has {name} ever entered a dance contest?'
  ],
  scale: [
    'How would {name} rate their dancing out of 10?', 'How would {name} rate their cooking out of 10?', 'How punctual is {name}? (1-10)',
    'How brave is {name} with horror films? (1-10)', 'How messy is {name}? (1-10)', 'How energetic is {name} in the morning? (1-10)',
    'How would {name} rate their singing out of 10?', 'How competitive is {name}? (1-10)', 'How romantic is {name}? (1-10)',
    'How would {name} rate their patience out of 10?', 'How addicted to their phone is {name}? (1-10)', 'How adventurous is {name}? (1-10)'
  ],
  write: [
    'What did you want to be when you grew up?', 'What would the film of your life be called?', 'What is your weirdest food combination?',
    'The one thing you\'d take to a desert island?', 'What is your hidden talent?', 'If you were invisible for a day, what would you do first?',
    'If you were a superhero, what would your name be?', 'What last made you laugh really hard?', 'Your most unforgettable holiday moment in one line.',
    'What is the strangest thing you have ever eaten?', 'Who would you like to be for a day?', 'What is the silliest thing you own?'
  ],
  caption: [
    'What is {name} really thinking in this photo?', 'If this photo were a magazine cover, what would the headline be?', 'What caption would {name} post this with?',
    'What is the story behind this photo?', 'What exactly is {name} saying right now?', 'If this were a film poster, what would the film be called?'
  ],
  mimic: ['😱', '😍', '🤔', '😤', '🥺', '😎', '🤪', '😴', '🤢', '🤯', '😇', '🥶'],
  finals: [
    'Turn this portrait into a pirate captain!', 'Turn this person into a superhero!', 'Turn this face into a rock star!',
    'Turn this person into a king or queen!', 'Make this face 100 years old!', 'Turn this person into a forest monster!'
  ]
};
// More prompts: extra "who" per theme, two extra themes, and longer shared pools.
const more = {
  party: ['Who answers the door when the neighbours complain?', 'Who makes friends with a stranger fastest at a party?', 'Who always has their eyes closed in photos?'],
  holiday: ['Who does the most cannonballs into the pool?', 'Who brings everyone a souvenir from holiday?', 'Who still gets up early to work out on holiday?'],
  camp: ['Who avoids carrying any of the camping gear?', 'Who stares at the stars and gets deep?', 'Who wakes everyone up with coffee in the morning?'],
  office: ['Who collects money from everyone for the birthday cake?', 'Who does everyone call when their computer breaks?', 'Who vanishes on Friday afternoons?'],
  wedding: ['Who tells the story that embarrasses the couple?', 'Who turns up to the wedding without an invitation?', 'Who somehow ends up in every wedding photo?'],
  haunted: ['Who would say "hello" to the ghost?', 'Who would buy the haunted house because it\'s cheap?', 'Who looks for snacks in the kitchen while everyone else panics?'],
  space: ['Who asks for the Wi-Fi password even in space?', 'Who opens the first restaurant on Mars?', 'Who snores in the capsule and keeps everyone awake?'],
  dinner: ['Who won\'t let anyone eat until they\'ve photographed the food?', 'Who knows all the family gossip?', 'Who brings their own containers to take leftovers home?'],
  school: ['Who would be elected class president?', 'Whose homework does everyone copy?', 'Who dares to argue with the teacher?'],
  roadtrip: ['Who stops the car for a photo at every view?', 'Who says "we can make it" when the tank is nearly empty?', 'Who sings loudest in the car?']
};
for (const t of B.themes) t.who.push(...(more[t.id] || []));
B.themes.push(
  T('gym', 'Gym', '🏋️', '#ef476f', 'Mirror poses, weights everywhere, and the leg day nobody loves.',
    ['Who signs up for the gym and goes once?', 'Who takes selfies in the gym mirror?', 'Who eats a burger right after a workout?', 'Who recommends protein powder to everyone?', 'Who watches a series on the treadmill?', 'Who decides to run a marathon within a month?', 'Who makes the loudest noise dropping the weights?', 'Who skips the warm-up and pulls a muscle?', 'Who buys sportswear and never wears it?'],
    [
      g('What does {name} do most at the gym?', '🏋️ Lifts weights', '🏃 Runs on the treadmill', '🧘 Stretches', '📱 Checks their phone'),
      g('Which sport would {name} be best at?', '⚽ Football', '🏊 Swimming', '🏀 Basketball', '♟️ Chess'),
      g('What does {name} eat after a workout?', '🥗 A salad', '🍗 Chicken and rice', '🍔 A burger', '🍫 Chocolate, "I earned it"')
    ],
    ['What would {name}\'s gym motivation quote be?', 'If {name} launched a sportswear brand, what would it be called?'],
    ['Draw sweat drops on {name} and turn them into a champion!', 'Give {name} a sweatband and hang a gold medal round their neck!'],
    ['Show us your face lifting the heaviest weight in the gym!', 'Your face climbing stairs the day after leg day.']
  ),
  T('concert', 'Concert Night', '🎸', '#9b5de5', 'The lights go down, the crowd roars, the big song is about to start.',
    ['Who gets closest to the stage at a concert?', 'Who knows every single lyric?', 'Who watches the whole concert through their phone screen?', 'Who has lost their voice the next day?', 'Who loses their friends in the crowd?', 'Who would want to get up on stage and sing?', 'Who buys their ticket at the last minute?', 'Who is first to turn on their phone torch for the slow song?', 'Who wears the band T-shirt for weeks afterwards?'],
    [
      g('Where is {name} at a concert?', '🤘 Right at the front', '🥤 In the drinks queue', '🪑 Sitting at the back', '📸 Filming everything'),
      g('If {name} were in a band, what would their role be?', '🎤 Lead singer', '🎸 Guitarist', '🥁 Drummer', '🎛️ Manager'),
      g('What does {name} do when the concert ends?', '🍔 Goes for a late-night meal', '🎤 Keeps singing the songs', '😴 Heads straight home', '📱 Posts every video')
    ],
    ['What would {name}\'s band be called?', 'What would {name}\'s first album be called?'],
    ['Turn {name} into a rock star: stage make-up, piercings, wild hair!', 'Draw the concert lights and glittery stage make-up on {name}!'],
    ['Your favourite song just started! Your face in the crowd.', 'You just got called up on stage! That face.']
  )
);
B.truth.push('Has {name} ever pretended not to have seen a message they read?', 'Has {name} ever eaten food off the floor using the five-second rule?', 'Has {name} ever had a photo taken with someone famous?', 'Has {name} ever danced alone in a lift?');
B.scale.push('How jealous is {name}? (1-10)', 'How much does {name} love gossip? (1-10)');
B.write.push('Your worst first date in one line.', 'If you were an animal, what would you be?', 'What must you do before you die?');
B.caption.push('What moment made {name} pull this face?', 'If this photo were used in an ad, what would it be selling?');
B.mimic.push('🥳', '😬', '🤨', '😭');
return B;
})();
