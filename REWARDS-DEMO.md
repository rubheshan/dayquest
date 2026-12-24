# DayQuest reward and progress demonstration

Run `npm ci`, `npm run build` and `npm run preview`. Open the printed address with `/rewards-demo.html` appended. The demo simulates successful steps in Brush Your Teeth. It stores only its own step count in this browser. Reset demo clears that count.

## Assignment 2 evidence

| Quality attribute | Demonstration | What to check |
| --- | --- | --- |
| Usability | Finish each step and open My badges. | The point total grows, each earned badge names its step, and the mission changes to Done. |
| Accessibility | Use Tab and Enter to finish a step and expand Steps I finished. | Focus stays visible. The progress bar has a mission name. Feedback uses a live status region and completion is shown in words. |
| Offline resilience | Load the demo, disconnect, finish a step, then switch views. Reconnect and reload. | The step remains. Run the offline service test for separate student caches and the sync queue tests for retries. The demo itself never uploads. |
| Modularity | Compare RewardsDemo and ProgressPage with AchievementBook. | Both supply the same view with different data. Activity reward values and the default step score come from mission data and getStepPoints. |

## Integrated student flow

Configure the project using .env.example and the existing Supabase setup. Sign in as a student, choose a database mission and complete it. Open My badges from the finish screen, then My progress. Expand the step list and replay the mission. Check that earlier achievements remain and badges are unique. Bundled practice missions do not save to student records.

The mission runner calls updateProgress for successful steps and awardMissionReward when an activity has a reward. The services use student-specific storage and the offline queue. The teacher dashboard reads the saved progress through its existing reporting flow.

Run `npm test` for automated evidence. See tests/rewardsProgress.spec.tsx, tests/missionRun.spec.tsx and tests/syncQueue.spec.ts. These checks use local or mocked data. Record a live database walkthrough separately for evidence of server persistence.
