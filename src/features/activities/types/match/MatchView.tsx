import { useMemo, useState, type CSSProperties } from 'react';
import type { ActivityViewProps } from '../../activityType';
import { shuffleItems } from '../../activityItems';
import { ItemButton } from '../../ItemButton';
import type { MatchConfig, MatchedIDs } from './logic';

/** Tap a picture on the left, then its partner on the right. No dragging needed. */
export function MatchView({
  config,
  seed,
  disabled,
  onAnswer,
}: ActivityViewProps<MatchConfig, MatchedIDs[]>) {
  const rightItems = useMemo(
    () => shuffleItems(config.pairs.map((pair) => pair.right), seed),
    [config, seed],
  );
  const [matched, setMatched] = useState<MatchedIDs[]>([]);
  const [pickedID, setPickedID] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);

  // The first unmatched picture is picked already, so one tap makes a pair.
  const firstOpenID = config.pairs.find(
    ({ left }) => !matched.some(([leftID]) => leftID === left.id),
  )?.left.id;
  const activeID = pickedID ?? firstOpenID;
  const partnerID = config.pairs.find(({ left }) => left.id === activeID)?.right.id;

  function handleRightTap(rightID: string) {
    if (!activeID) return;
    const answer: MatchedIDs[] = [...matched, [activeID, rightID]];
    if (onAnswer(answer) === 'retry') {
      setMistakes((count) => count + 1);
    } else {
      setMatched(answer);
      setPickedID(null);
      setMistakes(0);
    }
  }

  const isMatched = (itemID: string) => matched.some((pair) => pair.includes(itemID));
  const rowCount = config.pairs.length;

  return (
    <div className="dq-match" style={{ '--rows': rowCount } as CSSProperties}>
      <div className="dq-match__side" role="group" aria-label="Pick one">
        {config.pairs.map(({ left }) => (
          <ItemButton
            key={left.id}
            item={left}
            state={isMatched(left.id) ? 'correct' : left.id === activeID ? 'picked' : 'idle'}
            pressed={!isMatched(left.id) && left.id === activeID}
            disabled={disabled || isMatched(left.id)}
            onTap={() => {
              setPickedID(left.id);
              setMistakes(0);
            }}
          />
        ))}
      </div>

      {/* A line joins each finished pair. Each row is 100 units high. */}
      <svg
        className="dq-match__lines"
        viewBox={`0 0 100 ${rowCount * 100}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {matched.map(([leftID, rightID]) => {
          const from = config.pairs.findIndex(({ left }) => left.id === leftID) * 100 + 50;
          const to = rightItems.findIndex((item) => item.id === rightID) * 100 + 50;
          // The middle sags a little, as a line drawn by hand does.
          const line = `M0 ${from}C46 ${from + 7} 40 ${to - 9} 100 ${to}`;
          return (
            <g key={leftID}>
              <path className="dq-match__edge" d={line} />
              <path d={line} />
            </g>
          );
        })}
      </svg>

      <div className="dq-match__side" role="group" aria-label="Pick its partner">
        {rightItems.map((item) => (
          <ItemButton
            key={item.id}
            item={item}
            state={
              isMatched(item.id)
                ? 'correct'
                : mistakes >= 2 && item.id === partnerID
                  ? 'hint'
                  : 'idle'
            }
            disabled={disabled || isMatched(item.id)}
            onTap={() => handleRightTap(item.id)}
          />
        ))}
      </div>
    </div>
  );
}
