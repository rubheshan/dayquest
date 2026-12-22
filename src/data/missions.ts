import type { Activity, Mission } from '../types';

/**
 * Default daily living skill missions (Section 3.1 & 4.2: data package).
 *
 * Used in two ways:
 * 1. Bundled with the app, for a device with no connection and no saved copy.
 * 2. Source for supabase/seed_missions.sql. After editing this file, run
 *    `npm run seed:missions` to update that SQL.
 *
 * `picture` is a drawing name or emoji listed in components/pictures.
 */

type Step = Pick<Activity, 'taskName' | 'instructions' | 'guidance'> &
  Partial<Pick<Activity, 'activityType' | 'activityConfig'>> & {
    reward?: { points: number; badge: string };
  };

interface MissionDefinition
  extends Pick<Mission, 'title' | 'description' | 'learningLevel'> {
  picture: string;
  /** Badge for finishing the last step. */
  badge: string;
  steps: Step[];
}

// Starts high so bundled missions are never mistaken for database ones.
const FIRST_BUILT_IN_ID = 9001;
const BADGE_POINTS = 10;

const item = (id: string, label: string, picture: string) => ({ id, label, picture });

const DEFINITIONS: MissionDefinition[] = [
  {
    title: 'Brush Your Teeth',
    description: 'Follow the step-by-step morning brushing routine.',
    learningLevel: 'Beginner',
    picture: 'toothbrush',
    badge: 'Bright Smile Star',
    steps: [
      {
        taskName: 'Find your toothbrush',
        instructions: 'Look at the pictures. Tap the toothbrush.',
        guidance: {
          visualInstruction: 'A toothbrush has a long handle and soft bristles',
          audioInstruction: 'Which one do we use to brush our teeth? Tap the toothbrush.',
        },
        activityType: 'tap_choice',
        activityConfig: {
          question: 'What do we brush our teeth with?',
          choices: [
            item('toothbrush', 'Toothbrush', 'toothbrush'),
            item('shoe', 'Shoe', '👟'),
            item('spoon', 'Spoon', '🥄'),
          ],
          correct: 'toothbrush',
        },
        reward: { points: 10, badge: 'Ready to Brush' },
      },
      {
        taskName: 'Brush gently in circles',
        instructions: 'Brush the front, left, and right teeth slowly.',
        guidance: {
          visualInstruction: 'Gentle circular brushing motion on teeth',
          audioInstruction: 'Brush your teeth gently in small circles.',
        },
        reward: { points: 10, badge: 'Circle Brusher' },
      },
      {
        taskName: 'Rinse with water',
        instructions: 'Rinse your mouth and put the toothbrush back neatly.',
        guidance: {
          visualInstruction: 'Cup of water and clean sink',
          audioInstruction: 'Rinse your mouth with water and put your toothbrush away.',
        },
        activityConfig: { picture: 'cup' },
        reward: { points: 15, badge: 'Sparkle Smile' },
      },
      {
        taskName: 'Put the steps in order',
        instructions: 'Tap what we do first. Then tap what comes next.',
        guidance: {
          visualInstruction: 'Toothpaste first, then brush, then rinse',
          audioInstruction: 'First put on toothpaste. Then brush your teeth. Then rinse with water.',
        },
        activityType: 'sequence',
        activityConfig: {
          question: 'What comes first?',
          items: [
            item('toothpaste', 'Put on toothpaste', 'toothpaste'),
            item('brush', 'Brush your teeth', '🦷'),
            item('rinse', 'Rinse with water', 'cup'),
          ],
        },
      },
    ],
  },
  {
    title: 'Wash Your Hands',
    description: 'Learn how to wash hands with soap before meals.',
    learningLevel: 'Beginner',
    picture: 'soap',
    badge: 'Clean Hands Star',
    steps: [
      {
        taskName: 'Find the soap',
        instructions: 'Look at the pictures. Tap the soap.',
        guidance: {
          visualInstruction: 'Soap makes bubbles that clean our hands',
          audioInstruction: 'What makes our hands clean? Tap the soap.',
        },
        activityType: 'tap_choice',
        activityConfig: {
          question: 'What makes our hands clean?',
          choices: [
            item('soap', 'Soap', 'soap'),
            item('ball', 'Ball', '⚽'),
            item('bread', 'Bread', '🍞'),
          ],
          correct: 'soap',
        },
        reward: { points: 10, badge: 'Bubble Starter' },
      },
      {
        taskName: 'Scrub and rinse clean',
        instructions: 'Rub palms and fingers, then rinse and dry with a towel.',
        guidance: {
          visualInstruction: 'Bubbly hands rinsed and dried with a towel',
          audioInstruction: 'Rub your hands together, rinse with water, and dry them.',
        },
        reward: { points: 15, badge: 'Clean Hands Hero' },
      },
      {
        taskName: 'Put the steps in order',
        instructions: 'Tap what we do first. Then tap what comes next.',
        guidance: {
          visualInstruction: 'Wet hands first, then soap, then dry',
          audioInstruction: 'First wet your hands. Then rub with soap and rinse. Then dry with a towel.',
        },
        activityType: 'sequence',
        activityConfig: {
          question: 'What comes first?',
          items: [
            item('wet', 'Wet your hands', 'tap'),
            item('rub', 'Rub with soap', 'soap'),
            item('dry', 'Dry your hands', 'towel'),
          ],
        },
      },
    ],
  },
  {
    title: 'Get Dressed',
    description: 'Learn where clothes go and put them on.',
    learningLevel: 'Beginner',
    picture: '👕',
    badge: 'Ready to Go Star',
    steps: [
      {
        taskName: 'Where does it go?',
        instructions: 'Look at the clothes on top. Tap where each one goes.',
        guidance: {
          visualInstruction: 'Socks go on feet and gloves go on hands',
          audioInstruction: 'Socks go on your feet. Gloves go on your hands. Tap where each one goes.',
        },
        activityType: 'match',
        activityConfig: {
          question: 'Where does each one go?',
          pairs: [
            { left: item('socks', 'Socks', '🧦'), right: item('foot', 'Foot', '🦶') },
            { left: item('gloves', 'Gloves', '🧤'), right: item('hand', 'Hand', '✋') },
          ],
        },
      },
      {
        taskName: 'Socks or shoes first?',
        instructions: 'Tap what we put on first. Then tap what comes next.',
        guidance: {
          visualInstruction: 'Socks go on before shoes',
          audioInstruction: 'First put on your socks. Then put on your shoes.',
        },
        activityType: 'sequence',
        activityConfig: {
          question: 'What do we put on first?',
          items: [item('socks', 'Socks', '🧦'), item('shoes', 'Shoes', '👟')],
        },
      },
      {
        taskName: 'Now get dressed',
        instructions: 'Put on your clothes, socks and shoes. Ask for help if you need it.',
        guidance: {
          visualInstruction: 'Shirt, trousers, socks and shoes on',
          audioInstruction: 'Put on your clothes, your socks and your shoes. You can ask for help.',
        },
      },
    ],
  },
  {
    title: 'Say Hello',
    description: 'Practise greeting a friend and naming feelings.',
    learningLevel: 'Beginner',
    picture: '👋',
    badge: 'Friendly Star',
    steps: [
      {
        taskName: 'A friend waves at you',
        instructions: 'Your friend says hello. Tap what you can do.',
        guidance: {
          visualInstruction: 'A friend smiling and waving',
          audioInstruction: 'Your friend waves and says hello. What can you do? You can wave back.',
        },
        activityType: 'tap_choice',
        activityConfig: {
          question: 'What can you do?',
          choices: [
            item('wave', 'Wave back', '👋'),
            item('shout', 'Shout', '😠'),
            item('sleep', 'Go to sleep', '😴'),
          ],
          correct: 'wave',
        },
      },
      {
        taskName: 'How do they feel?',
        instructions: 'Look at each face on top. Tap what happened.',
        guidance: {
          visualInstruction: 'A present makes us happy and a fall makes us sad',
          audioInstruction: 'We feel happy when we get a present. We feel sad when we fall down.',
        },
        activityType: 'match',
        activityConfig: {
          question: 'Why do they feel this way?',
          pairs: [
            { left: item('happy', 'Happy', '😊'), right: item('present', 'Got a present', '🎁') },
            { left: item('sad', 'Sad', '😢'), right: item('fell', 'Fell down', '🤕') },
          ],
        },
      },
      {
        taskName: 'Now say hello',
        instructions: 'Say hello, wave or smile to someone near you.',
        guidance: {
          visualInstruction: 'Waving to someone nearby',
          audioInstruction: 'Find someone near you. You can say hello, wave, or smile.',
        },
      },
    ],
  },
  {
    title: 'Pack School Bag',
    description: 'Prepare books and water bottle for the PPDK center.',
    learningLevel: 'Intermediate',
    picture: 'bag',
    badge: 'Super Packer Star',
    steps: [
      {
        taskName: 'What do we write in?',
        instructions: 'Tap the thing we write in at the center.',
        guidance: {
          visualInstruction: 'A notebook has pages for writing',
          audioInstruction: 'What do we write in? Tap the notebook.',
        },
        activityType: 'tap_choice',
        activityConfig: {
          question: 'What do we write in?',
          choices: [
            item('notebook', 'Notebook', 'notebook'),
            item('bed', 'Bed', '🛏️'),
            item('plate', 'Plate', '🍽️'),
            item('ball', 'Ball', '⚽'),
          ],
          correct: 'notebook',
        },
      },
      {
        taskName: 'Match your things',
        instructions: 'Look at the things on top. Tap what we use each one for.',
        guidance: {
          visualInstruction: 'Water bottle for drinking, pencil case for writing',
          audioInstruction: 'We use the water bottle to drink. We use the pencil case to write.',
        },
        activityType: 'match',
        activityConfig: {
          question: 'What is each one for?',
          pairs: [
            { left: item('bottle', 'Water bottle', 'water-bottle'), right: item('drink', 'To drink', '💧') },
            { left: item('case', 'Pencil case', 'pencil-case'), right: item('write', 'To write', '✏️') },
            { left: item('umbrella', 'Umbrella', '☂️'), right: item('rain', 'For the rain', '🌧️') },
          ],
        },
      },
      {
        taskName: 'Pack in order',
        instructions: 'Tap what we do first. Then tap what comes next.',
        guidance: {
          visualInstruction: 'Open the bag, put books in, then carry it',
          audioInstruction: 'First open your bag. Then put your books inside. Then carry your bag.',
        },
        activityType: 'sequence',
        activityConfig: {
          question: 'What comes first?',
          items: [
            item('open', 'Open the bag', 'bag'),
            item('books', 'Put books in', '📚'),
            item('carry', 'Carry your bag', '🚶'),
          ],
        },
      },
      {
        taskName: 'Now pack your bag',
        instructions: 'Put your notebook, pencil case and water bottle inside. Zip it closed.',
        guidance: {
          visualInstruction: 'Water bottle in side pocket with zipper closed',
          audioInstruction: 'Put your things in your bag and zip it closed.',
        },
      },
    ],
  },
  {
    title: 'Set the Table',
    description: 'Get the table ready for a meal.',
    learningLevel: 'Intermediate',
    picture: '🍽️',
    badge: 'Table Helper Star',
    steps: [
      {
        taskName: 'What do we eat soup with?',
        instructions: 'Tap the thing we use to eat soup.',
        guidance: {
          visualInstruction: 'A spoon can hold soup',
          audioInstruction: 'What do we use to eat soup? Tap the spoon.',
        },
        activityType: 'tap_choice',
        activityConfig: {
          question: 'What do we eat soup with?',
          choices: [
            item('spoon', 'Spoon', '🥄'),
            item('pencil', 'Pencil', '✏️'),
            item('key', 'Key', '🔑'),
            item('toothbrush', 'Toothbrush', 'toothbrush'),
          ],
          correct: 'spoon',
        },
      },
      {
        taskName: 'What goes where?',
        instructions: 'Look at the things on top. Tap what goes in or on each one.',
        guidance: {
          visualInstruction: 'Water goes in a cup and rice goes on a plate',
          audioInstruction: 'Water goes in the cup. Rice goes on the plate.',
        },
        activityType: 'match',
        activityConfig: {
          question: 'What goes in or on each one?',
          pairs: [
            { left: item('cup', 'Cup', 'cup'), right: item('water', 'Water', '💧') },
            { left: item('plate', 'Plate', '🍽️'), right: item('rice', 'Rice', '🍚') },
          ],
        },
      },
      {
        taskName: 'Now set the table',
        instructions: 'Put a plate, a spoon and a cup on the table for each person.',
        guidance: {
          visualInstruction: 'Plate in the middle, spoon beside it, cup above',
          audioInstruction: 'Put a plate, a spoon and a cup on the table for each person.',
        },
      },
    ],
  },
];

function buildMission(definition: MissionDefinition, index: number): Mission {
  const { steps, badge, ...details } = definition;
  const missionID = FIRST_BUILT_IN_ID + index;

  return {
    ...details,
    missionID,
    isBuiltIn: true,
    activities: steps.map((step, stepIndex) => {
      const activityID = missionID * 100 + stepIndex + 1;
      const isLastStep = stepIndex === steps.length - 1;
      const reward = isLastStep ? { points: BADGE_POINTS, badge } : step.reward;
      return {
        activityType: 'self_check',
        activityConfig: {},
        ...step,
        activityID,
        missionID,
        stepOrder: stepIndex + 1,
        reward: reward ? { rewardID: activityID, ...reward } : null,
      };
    }),
  };
}

export const MISSIONS: Mission[] = DEFINITIONS.map(buildMission);
