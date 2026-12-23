export type CardId = 'funny';

export interface BingoCard {
  id: CardId;
  name: string;
  subtitle: string;
  icon: string;
  questions: readonly string[];
}

// Transcribed in row order from the corresponding cards in Documents.
export const CARDS: readonly BingoCard[] = [
  {
    id: 'funny',
    name: 'Funny & embarrassing',
    subtitle: 'The unfiltered edition',
    icon: '02',
    questions: [
      'Walked into a glass door in front of people',
      'Said "You too" when a waiter said "Enjoy your meal"',
      'Laughed so hard drink came out of my nose',
      'Waved back at someone waving to the person behind me',
      'Pushed a door that clearly said "PULL"',
      'Dropped my phone directly on my face while in bed',
      'Tripped over nothing and did a little jog to play it off',
      'Checked behind the shower curtain for intruders',
      'Snorted while laughing in a quiet room',
      'Put the milk in the pantry or cereal in the fridge',
      'Lied about having plans to stay home and do nothing',
      "Checked phone for the time, put it away, still don't know the time",
      'Pretended to text to look busy in an awkward situation',
      'Argued with GPS like it was a real person',
      'Sang the completely wrong lyrics with total confidence',
      'Practiced an argument in the shower and won',
      "Tried to open someone else's car that looked like mine",
      'Laughed at a joke I did not understand to fit in',
      "Stalked a stranger's dog/cat on Instagram",
      'Accidentally liked a years-old post while social media stalking',
      "Eaten a snack in secret so I wouldn't have to share",
      'Said "Bye!" then walked in the exact same direction as them',
      'Smelled my clothes to see if they\'re "clean enough"',
      'Siri or Google Assistant accidentally went off in public',
      'Googled how to spell an embarrassingly easy word',
      'Thought my phone was lost while holding it in my hand',
      'Talked to my pet in a full, serious conversation',
      'Tried to swipe or zoom on a physical paper book',
      'Wore inside-out or backward clothes in public',
      'Spilled water on my pants and looked like I peed',
      'Eaten food that fell on the floor (well past 5 seconds)',
      'Crept through my house in pitch dark like a ninja',
      'Checked the fridge 3 times hoping new food appeared',
      'Used my foot to pick up something I dropped',
      'Pretended to know a song at a party by just mouthing words',
      'Gave a fake laugh that sounded like a dying bird',
    ],
  },
];
