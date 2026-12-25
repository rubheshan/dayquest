/** Development only: plays the bundled missions without logging in. */
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { MISSIONS } from './data';
import { MissionRun } from './features/missions/MissionRun';
import './index.css';

function GuidanceDemo() {
  const [index, setIndex] = useState(0);

  return (
    <div className="dq-shell">
      <label>
        Mission:{' '}
        <select value={index} onChange={(event) => setIndex(Number(event.target.value))}>
          {MISSIONS.map((mission, i) => (
            <option key={mission.missionID} value={i}>
              {mission.title}
            </option>
          ))}
        </select>
      </label>
      <main className="dq-main">
        <MissionRun key={MISSIONS[index].missionID} mission={MISSIONS[index]} studentID={null} />
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MemoryRouter>
      <GuidanceDemo />
    </MemoryRouter>
  </StrictMode>,
);