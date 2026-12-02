// English shared pools for the general mini-games. Same order and length as content.tr.mjs; {name} = focus player.
export const EN = (() => {
const g = (q, ...o) => ({ q, o });
return {
  ui: {
    rather: 'Which would {name} pick?',
    yes: '👍 Yes',
    no: '👎 No',
    mimic: 'Copy the face on the screen!',
    finalVote: 'Which portrait nailed the challenge? (Double points!)',
    awards: {
      star: ['Star of the Table', 'Got the most "that\'s you" votes'],
      mind: ['Mind Reader', 'Best at guessing friends\' answers'],
      artist: ['Table Picasso', 'Drawings got the most votes'],
      writer: ['Wordsmith', 'Writing got the most love'],
      poser: ['Pose Monster', 'Photos got the most votes'],
      sly: ['Sneaky Pen', 'Fooled their friends the most'],
      sync: ['Hive Mind', 'Agreed with the table the most'],
      sharp: ['Sharp Eye', 'Closest with the number guesses']
    }
  },
  rather: [
    ['⏪ Change the past', '🔮 See the future'],
    ['🗣️ Speak every language on Earth', '🐾 Talk to animals'],
    ['🏝️ A month alone on a desert island', '🏠 A month sharing a house with 10 people'],
    ['🎤 Be a famous singer', '🎬 Be a famous actor'],
    ['🧠 Remember everything', '🧽 Forget anything at will'],
    ['⏰ Always arrive 20 minutes early', '🏃 Always arrive 20 minutes late'],
    ['📱 Everyone sees the photo gallery', '💬 Everyone reads the message history'],
    ['🌍 Live in a new country every year', '🏡 Live in the same city forever'],
    ['😂 Burst out laughing in front of everyone', '😭 Burst into tears in front of everyone'],
    ['🦸 Be a secret superhero', '🌟 Be a celebrity everyone knows'],
    ['✨ Teleport', '⏸️ Stop time'],
    ['🙊 Never be able to lie', '🕵️ Always spot a lie instantly'],
    ['🎂 Everyone forgets the birthday', '🎉 An unwanted surprise party every year'],
    ['👕 Wear one outfit forever', '🍝 Eat one dish forever'],
    ['🏆 Win but be disliked', '🤝 Lose but be loved'],
    ['🦖 Go back to the age of dinosaurs', '🤖 Go forward to the age of robots'],
    ['🍳 Always do the cooking', '🧽 Always do the washing-up'],
    ['📵 A month without a phone', '🍬 A year without sweets'],
    ['🎤 Sing in front of a crowd', '💃 Dance in front of a crowd'],
    ['🧳 Lose the luggage on every holiday', '✈️ Miss the flight on every holiday'],
    ['🏔️ Climb Everest', '⛵ Sail across the ocean'],
    ['🐶 Hear what dogs are thinking', '🐱 Hear what cats are thinking'],
    ['🎢 A new adventure every day', '🛋️ A peaceful day at home every day'],
    ['📞 Only ever talk on the phone', '💬 Only ever send messages']
  ],
  sketch: [
    'Draw the dream house for {name}!',
    '{name} just adopted a pet. What kind? Draw it!',
    '{name} became a superhero. Draw their logo!',
    '{name} ordered their favourite food. Draw the plate!',
    '{name} bought their dream car. Draw it!',
    '{name} is stranded on a desert island. What did they bring? Draw it!',
    '{name} went on holiday. Where? Draw it!',
    '{name} wants a birthday cake. What kind? Draw it!',
    '{name} took up a new hobby. Draw what it is!',
    '{name} opened a museum. Draw the first exhibit!'
  ],
  picture: [
    g('If {name} were an animal, which one?', '🦁', '🐢', '🦊', '🐧', '🐬', '🦥'),
    g('Which one is {name} in the morning?', '😴', '🤩', '😡', '🧟', '☕', '🏃'),
    g('Which weather matches {name} today?', '☀️', '🌧️', '⛈️', '🌈', '❄️', '🌪️'),
    g('If {name} were a food, which one?', '🍕', '🥗', '🌶️', '🍰', '🍜', '🥨'),
    g('Which superpower would {name} have?', '⚡', '🔥', '❄️', '🧲', '🌀', '💤'),
    g('If {name} were a vehicle, which one?', '🚀', '🚲', '🚜', '🛵', '🚂', '🛸'),
    g('Which home would {name} love to live in?', '🏰', '⛺', '🏡', '🏢', '🛖', '🏝️'),
    g('Which season does {name} love most?', '🌸', '☀️', '🍂', '❄️', '🌧️', '🌈'),
    g('If {name} were an instrument, which one?', '🥁', '🎻', '🎺', '🎸', '🪗', '🎹'),
    g('How does {name} spend an ideal weekend?', '🛋️', '🎉', '🥾', '🎮', '🛍️', '📺'),
    g('If {name} were a plant, which one?', '🌵', '🌻', '🌹', '🍄', '🌴', '🌱'),
    g('What scares {name} most?', '🕷️', '🤡', '🦈', '🌑', '🎤', '📞')
  ],
  truth: [
    'Has {name} ever cheated in an exam?', 'Has {name} ever burnt food and binned it?', 'Has {name} ever forgotten someone\'s birthday?',
    'Has {name} ever rehearsed a speech in the mirror?', 'Has {name} ever texted the wrong person?', 'Has {name} ever cried at a film?',
    'Has {name} ever sung on stage?', 'Has {name} ever got lost and asked for directions?', 'Has {name} ever had a show spoiled by someone?',
    'Has {name} ever been late from hitting snooze too many times?', 'Has {name} ever talked to themselves out loud?', 'Has {name} ever run away from an animal?',
    'Has {name} ever called a gift they disliked "lovely"?', 'Has {name} ever raided the fridge at midnight?', 'Has {name} ever claimed to have read a book they didn\'t?',
    'Has {name} ever entered a dance contest?', 'Has {name} ever pretended not to have seen a message they read?', 'Has {name} ever eaten food off the floor using the five-second rule?',
    'Has {name} ever had a photo taken with someone famous?', 'Has {name} ever danced alone in a lift?'
  ],
  scale: [
    'How would {name} rate their dancing out of 10?', 'How would {name} rate their cooking out of 10?', 'How punctual is {name}? (1-10)',
    'How brave is {name} with horror films? (1-10)', 'How messy is {name}? (1-10)', 'How energetic is {name} in the morning? (1-10)',
    'How would {name} rate their singing out of 10?', 'How competitive is {name}? (1-10)', 'How romantic is {name}? (1-10)',
    'How would {name} rate their patience out of 10?', 'How addicted to their phone is {name}? (1-10)', 'How adventurous is {name}? (1-10)',
    'How jealous is {name}? (1-10)', 'How much does {name} love gossip? (1-10)'
  ],
  caption: [
    'What is {name} really thinking in this photo?', 'If this photo were a magazine cover, what would the headline be?', 'What caption would {name} post this with?',
    'What is the story behind this photo?', 'What exactly is {name} saying right now?', 'If this were a film poster, what would the film be called?',
    'What moment made {name} pull this face?', 'If this photo were used in an ad, what would it be selling?'
  ],
  mimic: ['😱', '😍', '🤔', '😤', '🥺', '😎', '🤪', '😴', '🤢', '🤯', '😇', '🥶', '🥳', '😬', '🤨', '😭'],
  finals: [
    'Turn this portrait into a pirate captain!', 'Turn this person into a superhero!', 'Turn this face into a rock star!',
    'Turn this person into a king or queen!', 'Make this face 100 years old!', 'Turn this person into a forest monster!'
  ],
  instruments: [
    ['Drums', '🥁', 'boom-tsk, boom-boom-tsk'], ['Bass', '🎸', 'dum, dum-dum, dum'], ['Trumpet', '🎺', 'pa-pa-paaa!'], ['Maracas', '🪇', 'shk-shk-shk-shk'],
    ['Keyboard', '🎹', 'ting-ting-tiddly-ting'], ['Violin', '🎻', 'eeee-eeee'], ['Electric guitar', '⚡', 'wheeow-wheeow'], ['Bell', '🔔', 'ding… ding!']
  ]
};
})();
