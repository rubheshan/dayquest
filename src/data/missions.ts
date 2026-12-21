import type { Mission } from '../types';

/**
 * Default daily living skill missions (Section 3.1 & 4.2: data package).
 * Used when the Supabase missions table is empty or the device is offline.
 */
export const MISSIONS: Mission[] = [
  {
    missionID: 1,
    title: 'Brush Your Teeth',
    description: 'Follow the step-by-step morning brushing routine.',
    learningLevel: 'Beginner',
    activities: [
      {
        activityID: 101,
        missionID: 1,
        stepOrder: 1,
        taskName: 'Pick up toothbrush and toothpaste',
        instructions: 'Hold your toothbrush and squeeze a pea-sized drop of toothpaste.',
        guidance: {
          visualInstruction: 'Toothbrush with a small dot of toothpaste',
          audioInstruction: 'Pick up your toothbrush and put a tiny drop of toothpaste on it.',
        },
      },
      {
        activityID: 102,
        missionID: 1,
        stepOrder: 2,
        taskName: 'Brush gently in circles',
        instructions: 'Brush the front, left, and right teeth slowly.',
        guidance: {
          visualInstruction: 'Gentle circular brushing motion on teeth',
          audioInstruction: 'Brush your teeth gently in small circles.',
        },
      },
      {
        activityID: 103,
        missionID: 1,
        stepOrder: 3,
        taskName: 'Rinse with water',
        instructions: 'Rinse your mouth and put the toothbrush back neatly.',
        guidance: {
          visualInstruction: 'Cup of water and clean sink',
          audioInstruction: 'Rinse your mouth with water and put your toothbrush away.',
        },
      },
    ],
  },
  {
    missionID: 2,
    title: 'Wash Your Hands',
    description: 'Learn how to wash hands with soap before meals.',
    learningLevel: 'Beginner',
    activities: [
      {
        activityID: 201,
        missionID: 2,
        stepOrder: 1,
        taskName: 'Wet hands and apply soap',
        instructions: 'Turn on the tap, wet hands, and pump soap once.',
        guidance: {
          visualInstruction: 'Hands under water with one pump of soap',
          audioInstruction: 'Wet your hands and put one pump of soap.',
        },
      },
      {
        activityID: 202,
        missionID: 2,
        stepOrder: 2,
        taskName: 'Scrub and rinse clean',
        instructions: 'Rub palms and fingers, then rinse and dry with a towel.',
        guidance: {
          visualInstruction: 'Bubbly hands rinsed and dried with a towel',
          audioInstruction: 'Rub your hands together, rinse with water, and dry them.',
        },
      },
    ],
  },
  {
    missionID: 3,
    title: 'Pack School Bag',
    description: 'Prepare books and water bottle for the PPDK center.',
    learningLevel: 'Intermediate',
    activities: [
      {
        activityID: 301,
        missionID: 3,
        stepOrder: 1,
        taskName: 'Put notebook and pencil case inside',
        instructions: 'Place your notebook and pencil case into the main pocket.',
        guidance: {
          visualInstruction: 'Open backpack with notebook and pencil case',
          audioInstruction: 'Put your notebook and pencil case inside your bag.',
        },
      },
      {
        activityID: 302,
        missionID: 3,
        stepOrder: 2,
        taskName: 'Pack water bottle and zip bag',
        instructions: 'Place your water bottle in the side pocket and zip the bag closed.',
        guidance: {
          visualInstruction: 'Water bottle in side pocket with zipper closed',
          audioInstruction: 'Put your water bottle in the side pocket and zip your bag.',
        },
      },
    ],
  },
];
