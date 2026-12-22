# Mission and Activity module

Maps to the Assignment 1 report: classes `Mission` and `Activity` (2.1), the sequence diagram (3.1), and the `missions`, `activities` and `data` packages (4.2).

## How it fits together

| Layer | File | Job |
|---|---|---|
| Screens | `features/missions/MissionsPage`, `MissionRun`, `MissionComplete` | Show missions, steps and the celebration |
| Flow | `features/missions/useMissionRun` | Runs the sequence diagram |
| Rules | `features/missions/missionSession` | Steps, points, resume. No screen or network code |
| Service | `features/missions/missionService` | `viewMissions()`, `startMission()`, offline fallback |
| Repository | `features/missions/missionRepository` | The only file here that talks to Supabase |
| Activities | `features/activities` | `initTask()`, `completeTask()` and the activity types |

| Report (3.1) | Code |
|---|---|
| `startMission()` | `missionService.startMission` |
| `initTask()` | `activityService.initTask` |
| `provideGuidance()` | `GuidancePanel` (Learning Guidance module) |
| `completeTask()` validates input | `activityService.completeTask` |
| Award points and badge | `awardMissionReward` (Reward and Progress module) |
| `updateProgress()`, asynchronous | `updateProgress` (Reward and Progress module), never awaited |

## Database setup

Run in the Supabase SQL Editor, in this order:

1. `supabase/migrations/0003_mission_activity.sql` adds four columns. Existing data is kept.
2. `supabase/seed_missions.sql` adds the six default missions. A mission whose title already exists is upgraded in place, keeping its ids, rewards and every child's progress.

The app also works before step 1; every step then shows as "I did this step!".

## Activity settings

Stored in `activities.activity_type` and `activities.activity_config`. An item is `{ "id", "label", "picture" }`, where `picture` is an emoji or a drawing name from `components/Picture.tsx`.

| Type | Settings |
|---|---|
| `self_check` | `{}` |
| `tap_choice` | `{ "question", "choices": [item, ...], "correct": "item id" }` |
| `sequence` | `{ "question", "items": [item, ...] }` in the correct order |
| `match` | `{ "question", "pairs": [{ "left": item, "right": item }, ...] }` |

## Quality attributes and evidence

| Attribute | Design decision | Evidence | Show it in the demo |
|---|---|---|---|
| Usability and accessibility | One task per screen, large picture buttons, gentle retry, hint after two mistakes, states shown in words as well as colour, reduced motion respected | Picture buttons are at least 130 x 148 px. Test: "a wrong tap is gentle and costs nothing" | Tap two wrong pictures and show the hint |
| Extensibility | Each activity type is a self-contained folder listed in `activityRegistry.ts` | A new type needs one new folder and two lines in the registry | Open the registry and one type folder |
| Offline resilience | Missions are saved on the device. Progress is queued on the device before it is sent | Tests: "offline steps wait in the queue", "no connection: uses the copy saved on the device" | Turn Wi-Fi off mid-mission, finish it, turn Wi-Fi on, show the teacher dashboard |
| Performance | Answers are checked on the device. Nothing waits for the network | Tap to updated screen measured at 5 to 10 ms on a development Mac with the server delayed by 3 s (target: 100 ms). Test: "the celebration never waits for a network that hangs" | Set the network to Slow 3G in browser tools and play |
| Reliability | Points are counted from finished steps, not added per tap. Broken database settings fall back to `self_check` | Tests: "double taps on the last step give points once", "bad database content falls back to self_check" | Refresh mid-mission and show it resume |

Measure performance again on the real tablet before quoting a number for it.

Run all tests with `npm test`.

## Adding an activity type

1. Create `features/activities/types/<name>/` with an `index.ts` that exports an `ActivityTypeDefinition` (copy `tap-choice` as a start).
2. Import it and add `register(...)` in `activityRegistry.ts`.
3. Set `activity_type` to its name on a row in the `activities` table.

## Known limits

- The app must be opened once with a connection. Reloading the page while offline needs a service worker, which is not part of this module.
- A half-finished mission resumes only on the same device.
