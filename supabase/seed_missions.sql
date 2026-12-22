-- Default missions. GENERATED from src/data/missions.ts by: npm run seed:missions
-- Run after migrations/0003_mission_activity.sql.
-- Safe to run again: a mission whose title already exists is left untouched.
do $seed$
declare
  mission jsonb;
  activity jsonb;
  new_mission_id public.missions.id%type;
  new_activity_id public.activities.id%type;
begin
  for mission in select value from jsonb_array_elements($json$
[
  {
    "title": "Brush Your Teeth",
    "description": "Follow the step-by-step morning brushing routine.",
    "learning_level": "Beginner",
    "picture": "toothbrush",
    "activities": [
      {
        "step_order": 1,
        "task_name": "Find your toothbrush",
        "instructions": "Look at the pictures. Tap the toothbrush.",
        "activity_type": "tap_choice",
        "activity_config": {
          "question": "What do we brush our teeth with?",
          "choices": [
            {
              "id": "toothbrush",
              "label": "Toothbrush",
              "picture": "toothbrush"
            },
            {
              "id": "shoe",
              "label": "Shoe",
              "picture": "👟"
            },
            {
              "id": "spoon",
              "label": "Spoon",
              "picture": "🥄"
            }
          ],
          "correct": "toothbrush"
        },
        "visual_instruction": "A toothbrush has a long handle and soft bristles",
        "audio_instruction": "Which one do we use to brush our teeth? Tap the toothbrush.",
        "reward": null
      },
      {
        "step_order": 2,
        "task_name": "Put the steps in order",
        "instructions": "Tap what we do first. Then tap what comes next.",
        "activity_type": "sequence",
        "activity_config": {
          "question": "What comes first?",
          "items": [
            {
              "id": "toothpaste",
              "label": "Put on toothpaste",
              "picture": "toothpaste"
            },
            {
              "id": "brush",
              "label": "Brush your teeth",
              "picture": "🦷"
            },
            {
              "id": "rinse",
              "label": "Rinse with water",
              "picture": "cup"
            }
          ]
        },
        "visual_instruction": "Toothpaste first, then brush, then rinse",
        "audio_instruction": "First put on toothpaste. Then brush your teeth. Then rinse with water.",
        "reward": null
      },
      {
        "step_order": 3,
        "task_name": "Now brush your teeth",
        "instructions": "Brush the front, left and right teeth slowly. Then rinse.",
        "activity_type": "self_check",
        "activity_config": {},
        "visual_instruction": "Gentle circular brushing motion on teeth",
        "audio_instruction": "Brush your teeth gently in small circles. Then rinse your mouth.",
        "reward": {
          "points": 10,
          "badge": "Bright Smile Star"
        }
      }
    ]
  },
  {
    "title": "Wash Your Hands",
    "description": "Learn how to wash hands with soap before meals.",
    "learning_level": "Beginner",
    "picture": "soap",
    "activities": [
      {
        "step_order": 1,
        "task_name": "Find the soap",
        "instructions": "Look at the pictures. Tap the soap.",
        "activity_type": "tap_choice",
        "activity_config": {
          "question": "What makes our hands clean?",
          "choices": [
            {
              "id": "soap",
              "label": "Soap",
              "picture": "soap"
            },
            {
              "id": "ball",
              "label": "Ball",
              "picture": "⚽"
            },
            {
              "id": "bread",
              "label": "Bread",
              "picture": "🍞"
            }
          ],
          "correct": "soap"
        },
        "visual_instruction": "Soap makes bubbles that clean our hands",
        "audio_instruction": "What makes our hands clean? Tap the soap.",
        "reward": null
      },
      {
        "step_order": 2,
        "task_name": "Put the steps in order",
        "instructions": "Tap what we do first. Then tap what comes next.",
        "activity_type": "sequence",
        "activity_config": {
          "question": "What comes first?",
          "items": [
            {
              "id": "wet",
              "label": "Wet your hands",
              "picture": "tap"
            },
            {
              "id": "rub",
              "label": "Rub with soap",
              "picture": "soap"
            },
            {
              "id": "dry",
              "label": "Dry your hands",
              "picture": "towel"
            }
          ]
        },
        "visual_instruction": "Wet hands first, then soap, then dry",
        "audio_instruction": "First wet your hands. Then rub with soap and rinse. Then dry with a towel.",
        "reward": null
      },
      {
        "step_order": 3,
        "task_name": "Now wash your hands",
        "instructions": "Rub your palms and fingers, then rinse and dry with a towel.",
        "activity_type": "self_check",
        "activity_config": {},
        "visual_instruction": "Bubbly hands rinsed and dried with a towel",
        "audio_instruction": "Rub your hands together, rinse with water, and dry them.",
        "reward": {
          "points": 10,
          "badge": "Clean Hands Star"
        }
      }
    ]
  },
  {
    "title": "Get Dressed",
    "description": "Learn where clothes go and put them on.",
    "learning_level": "Beginner",
    "picture": "👕",
    "activities": [
      {
        "step_order": 1,
        "task_name": "Where does it go?",
        "instructions": "Look at the clothes on top. Tap where each one goes.",
        "activity_type": "match",
        "activity_config": {
          "question": "Where does each one go?",
          "pairs": [
            {
              "left": {
                "id": "socks",
                "label": "Socks",
                "picture": "🧦"
              },
              "right": {
                "id": "foot",
                "label": "Foot",
                "picture": "🦶"
              }
            },
            {
              "left": {
                "id": "gloves",
                "label": "Gloves",
                "picture": "🧤"
              },
              "right": {
                "id": "hand",
                "label": "Hand",
                "picture": "✋"
              }
            }
          ]
        },
        "visual_instruction": "Socks go on feet and gloves go on hands",
        "audio_instruction": "Socks go on your feet. Gloves go on your hands. Tap where each one goes.",
        "reward": null
      },
      {
        "step_order": 2,
        "task_name": "Socks or shoes first?",
        "instructions": "Tap what we put on first. Then tap what comes next.",
        "activity_type": "sequence",
        "activity_config": {
          "question": "What do we put on first?",
          "items": [
            {
              "id": "socks",
              "label": "Socks",
              "picture": "🧦"
            },
            {
              "id": "shoes",
              "label": "Shoes",
              "picture": "👟"
            }
          ]
        },
        "visual_instruction": "Socks go on before shoes",
        "audio_instruction": "First put on your socks. Then put on your shoes.",
        "reward": null
      },
      {
        "step_order": 3,
        "task_name": "Now get dressed",
        "instructions": "Put on your clothes, socks and shoes. Ask for help if you need it.",
        "activity_type": "self_check",
        "activity_config": {},
        "visual_instruction": "Shirt, trousers, socks and shoes on",
        "audio_instruction": "Put on your clothes, your socks and your shoes. You can ask for help.",
        "reward": {
          "points": 10,
          "badge": "Ready to Go Star"
        }
      }
    ]
  },
  {
    "title": "Say Hello",
    "description": "Practise greeting a friend and naming feelings.",
    "learning_level": "Beginner",
    "picture": "👋",
    "activities": [
      {
        "step_order": 1,
        "task_name": "A friend waves at you",
        "instructions": "Your friend says hello. Tap what you can do.",
        "activity_type": "tap_choice",
        "activity_config": {
          "question": "What can you do?",
          "choices": [
            {
              "id": "wave",
              "label": "Wave back",
              "picture": "👋"
            },
            {
              "id": "shout",
              "label": "Shout",
              "picture": "😠"
            },
            {
              "id": "sleep",
              "label": "Go to sleep",
              "picture": "😴"
            }
          ],
          "correct": "wave"
        },
        "visual_instruction": "A friend smiling and waving",
        "audio_instruction": "Your friend waves and says hello. What can you do? You can wave back.",
        "reward": null
      },
      {
        "step_order": 2,
        "task_name": "How do they feel?",
        "instructions": "Look at each face on top. Tap what happened.",
        "activity_type": "match",
        "activity_config": {
          "question": "Why do they feel this way?",
          "pairs": [
            {
              "left": {
                "id": "happy",
                "label": "Happy",
                "picture": "😊"
              },
              "right": {
                "id": "present",
                "label": "Got a present",
                "picture": "🎁"
              }
            },
            {
              "left": {
                "id": "sad",
                "label": "Sad",
                "picture": "😢"
              },
              "right": {
                "id": "fell",
                "label": "Fell down",
                "picture": "🤕"
              }
            }
          ]
        },
        "visual_instruction": "A present makes us happy and a fall makes us sad",
        "audio_instruction": "We feel happy when we get a present. We feel sad when we fall down.",
        "reward": null
      },
      {
        "step_order": 3,
        "task_name": "Now say hello",
        "instructions": "Say hello, wave or smile to someone near you.",
        "activity_type": "self_check",
        "activity_config": {},
        "visual_instruction": "Waving to someone nearby",
        "audio_instruction": "Find someone near you. You can say hello, wave, or smile.",
        "reward": {
          "points": 10,
          "badge": "Friendly Star"
        }
      }
    ]
  },
  {
    "title": "Pack School Bag",
    "description": "Prepare books and water bottle for the PPDK center.",
    "learning_level": "Intermediate",
    "picture": "bag",
    "activities": [
      {
        "step_order": 1,
        "task_name": "What do we write in?",
        "instructions": "Tap the thing we write in at the center.",
        "activity_type": "tap_choice",
        "activity_config": {
          "question": "What do we write in?",
          "choices": [
            {
              "id": "notebook",
              "label": "Notebook",
              "picture": "notebook"
            },
            {
              "id": "bed",
              "label": "Bed",
              "picture": "🛏️"
            },
            {
              "id": "plate",
              "label": "Plate",
              "picture": "🍽️"
            },
            {
              "id": "ball",
              "label": "Ball",
              "picture": "⚽"
            }
          ],
          "correct": "notebook"
        },
        "visual_instruction": "A notebook has pages for writing",
        "audio_instruction": "What do we write in? Tap the notebook.",
        "reward": null
      },
      {
        "step_order": 2,
        "task_name": "Match your things",
        "instructions": "Look at the things on top. Tap what we use each one for.",
        "activity_type": "match",
        "activity_config": {
          "question": "What is each one for?",
          "pairs": [
            {
              "left": {
                "id": "bottle",
                "label": "Water bottle",
                "picture": "water-bottle"
              },
              "right": {
                "id": "drink",
                "label": "To drink",
                "picture": "💧"
              }
            },
            {
              "left": {
                "id": "case",
                "label": "Pencil case",
                "picture": "pencil-case"
              },
              "right": {
                "id": "write",
                "label": "To write",
                "picture": "✏️"
              }
            },
            {
              "left": {
                "id": "umbrella",
                "label": "Umbrella",
                "picture": "☂️"
              },
              "right": {
                "id": "rain",
                "label": "For the rain",
                "picture": "🌧️"
              }
            }
          ]
        },
        "visual_instruction": "Water bottle for drinking, pencil case for writing",
        "audio_instruction": "We use the water bottle to drink. We use the pencil case to write.",
        "reward": null
      },
      {
        "step_order": 3,
        "task_name": "Pack in order",
        "instructions": "Tap what we do first. Then tap what comes next.",
        "activity_type": "sequence",
        "activity_config": {
          "question": "What comes first?",
          "items": [
            {
              "id": "open",
              "label": "Open the bag",
              "picture": "bag"
            },
            {
              "id": "books",
              "label": "Put books in",
              "picture": "📚"
            },
            {
              "id": "carry",
              "label": "Carry your bag",
              "picture": "🚶"
            }
          ]
        },
        "visual_instruction": "Open the bag, put books in, then carry it",
        "audio_instruction": "First open your bag. Then put your books inside. Then carry your bag.",
        "reward": null
      },
      {
        "step_order": 4,
        "task_name": "Now pack your bag",
        "instructions": "Put your notebook, pencil case and water bottle inside. Zip it closed.",
        "activity_type": "self_check",
        "activity_config": {},
        "visual_instruction": "Water bottle in side pocket with zipper closed",
        "audio_instruction": "Put your things in your bag and zip it closed.",
        "reward": {
          "points": 10,
          "badge": "Super Packer Star"
        }
      }
    ]
  },
  {
    "title": "Set the Table",
    "description": "Get the table ready for a meal.",
    "learning_level": "Intermediate",
    "picture": "🍽️",
    "activities": [
      {
        "step_order": 1,
        "task_name": "What do we eat soup with?",
        "instructions": "Tap the thing we use to eat soup.",
        "activity_type": "tap_choice",
        "activity_config": {
          "question": "What do we eat soup with?",
          "choices": [
            {
              "id": "spoon",
              "label": "Spoon",
              "picture": "🥄"
            },
            {
              "id": "pencil",
              "label": "Pencil",
              "picture": "✏️"
            },
            {
              "id": "key",
              "label": "Key",
              "picture": "🔑"
            },
            {
              "id": "toothbrush",
              "label": "Toothbrush",
              "picture": "toothbrush"
            }
          ],
          "correct": "spoon"
        },
        "visual_instruction": "A spoon can hold soup",
        "audio_instruction": "What do we use to eat soup? Tap the spoon.",
        "reward": null
      },
      {
        "step_order": 2,
        "task_name": "What goes where?",
        "instructions": "Look at the things on top. Tap what goes in or on each one.",
        "activity_type": "match",
        "activity_config": {
          "question": "What goes in or on each one?",
          "pairs": [
            {
              "left": {
                "id": "cup",
                "label": "Cup",
                "picture": "cup"
              },
              "right": {
                "id": "water",
                "label": "Water",
                "picture": "💧"
              }
            },
            {
              "left": {
                "id": "plate",
                "label": "Plate",
                "picture": "🍽️"
              },
              "right": {
                "id": "rice",
                "label": "Rice",
                "picture": "🍚"
              }
            }
          ]
        },
        "visual_instruction": "Water goes in a cup and rice goes on a plate",
        "audio_instruction": "Water goes in the cup. Rice goes on the plate.",
        "reward": null
      },
      {
        "step_order": 3,
        "task_name": "Now set the table",
        "instructions": "Put a plate, a spoon and a cup on the table for each person.",
        "activity_type": "self_check",
        "activity_config": {},
        "visual_instruction": "Plate in the middle, spoon beside it, cup above",
        "audio_instruction": "Put a plate, a spoon and a cup on the table for each person.",
        "reward": {
          "points": 10,
          "badge": "Table Helper Star"
        }
      }
    ]
  }
]
$json$::jsonb)
  loop
    if exists (select 1 from public.missions where title = mission->>'title') then
      raise notice 'Skipped, already exists: %', mission->>'title';
      continue;
    end if;

    insert into public.missions (title, description, learning_level, picture, is_active)
    values (mission->>'title', mission->>'description', mission->>'learning_level',
            mission->>'picture', true)
    returning id into new_mission_id;

    for activity in select value from jsonb_array_elements(mission->'activities')
    loop
      insert into public.activities
        (mission_id, step_order, task_name, instructions, activity_type, activity_config)
      values (new_mission_id, (activity->>'step_order')::int, activity->>'task_name',
              activity->>'instructions', activity->>'activity_type', activity->'activity_config')
      returning id into new_activity_id;

      insert into public.guidance (activity_id, visual_instruction, audio_instruction)
      values (new_activity_id, activity->>'visual_instruction', activity->>'audio_instruction');

      if activity->'reward' <> 'null'::jsonb then
        insert into public.rewards (activity_id, points, badge)
        values (new_activity_id, (activity->'reward'->>'points')::int, activity->'reward'->>'badge');
      end if;
    end loop;
  end loop;
end
$seed$;
