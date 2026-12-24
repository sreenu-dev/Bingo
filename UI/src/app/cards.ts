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
      // 'Tripped over nothing and did a little jog to play it off',
      'Completed a tub of ice cream by myself',
      // 'Checked behind the shower curtain for intruders',
      'Snorted while laughing in a quiet room',
      // 'Put the milk in the pantry or cereal in the fridge',
      'Lied about having plans to stay home and do nothing',
      "Checked phone for something then started scrolling aimlessly",
      // 'Pretended to text to look busy in an awkward situation',
      'Argued with GPS like it was a real person',
      'Sang the completely wrong lyrics with total confidence',
      'Practiced an argument in the shower and won',
      "Tried to open someone else's car that looked like mine",
      'Laughed at a joke I did not understand to fit in',
      // "Stalked a stranger's dog/cat on Instagram",
      'Bargained for less than half price',
      // 'Accidentally liked a years-old post while social media stalking',
      'Planned trips that never happened',
      "Eaten a snack in secret so I wouldn't have to share",
      'Said "Bye!" then walked in the exact same direction as them',
      'Smelled my clothes to see if they\'re "clean enough"',
      // 'Siri or Google Assistant accidentally went off in public',
      'Forgot my purse/wallet/keys somewhere',
      // 'Googled how to spell an embarrassingly easy word',
      'Thought my phone was lost while holding it in my hand',
      'Talked to my pet in a full, serious conversation',
      // 'Tried to swipe or zoom on a physical paper book',
      // 'Wore inside-out or backward clothes in public',
      'Spilled popcorn in theater',
      // 'Spilled water on my pants and looked like I peed',
      'Accidentally called someone by the wrong name',
      // 'Eaten food that fell on the floor (well past 5 seconds)',
      // 'Crept through my house in pitch dark like a ninja',
      'Checked the fridge 3 times hoping new food appeared',
      // 'Used my foot to pick up something I dropped',
      'Pretended to know a song at a party by just mouthing words',
      // 'Gave a fake laugh that sounded like a dying bird',
      'Forgot why I walked into a room',
      'Acted casual after nearly tripping on stairs',
      // 'Told the dentist I floss every day',
      'Lied to parents',
      // 'Clicked "Reply all" and immediately regretted it',
      'Recalled email I meant to send but never did',
      'Rehearsed my coffee order and still said it wrong',
      // 'Took a photo of something and immediately deleted it',
      'Pretended to recognize someone I absolutely did not know',
      'Waved at a reflection thinking it was another person',
      'Used the wrong password until I got locked out',
      // 'Laughed before realizing the story was not funny',
      // 'Put something down for safekeeping and lost it',
      // 'Said "you look familiar" to the person I met yesterday',
      'Bunked college for movie or roaming with friends'
    ],
  },
];
