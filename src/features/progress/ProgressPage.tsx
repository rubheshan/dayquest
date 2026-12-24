import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { viewMissions } from '../missions/missionService';
import type { Mission, Progress, Reward } from '../../types';
import { useAuth } from '../authentication';
import { getEarnedRewards } from '../rewards/rewardService';
import { getProgress } from './progressService';
import { AchievementBook } from './AchievementBook';

export function ProgressPage({ badges = false }: { badges?: boolean }) {
  const { user } = useAuth();
  const id = user?.studentID;
  if (!id) return <p className="dq-page">Sign in as a student to see your progress and rewards.</p>;
  return <StudentBook key={id} id={id} badges={badges} />;
}

function StudentBook({ id, badges }: { id: string; badges: boolean }) {
  const [record, setRecord] = useState<{ progress: Progress | null; rewards: Reward[]; missions: Mission[] }>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.all([getProgress(id), getEarnedRewards(id), badges ? [] : viewMissions(id)]).then(([progress, rewards, missions]) => {
      if (active) setRecord({ progress, rewards, missions });
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => { active = false; };
  }, [id, badges]);

  if (failed) return <p role="alert" className="dq-page">We could not find your stars. Please ask your teacher for help.</p>;
  if (!record) return <p role="status" className="dq-page">Finding your stars…</p>;
  return (
    <AchievementBook {...record} badges={badges}
      actions={<>
        <Link to={badges ? '/progress' : '/rewards'}>{badges ? 'My progress' : 'My badges'}</Link>
        <Link to="/missions">Choose a mission</Link>
      </>}
    />
  );
}