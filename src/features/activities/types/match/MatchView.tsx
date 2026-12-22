import { useMemo, useState } from 'react';
import type { ActivityViewProps } from '../../activityType';
import { shuffleItems } from '../../activityItems';
import { ItemButton } from '../../ItemButton';
import type { MatchConfig, MatchedIDs } from './logic';

/** Tap a picture on top, then its partner below. No dragging needed. */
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

  function pairNumber(itemID: string): string | undefined {
    const index = matched.findIndex((pair) => pair.includes(itemID));
    return index >= 0 ? String(index + 1) : undefined;
  }

  return (
    <div className="dq-activity">
      <p className="dq-activity__question">{config.question}</p>

      <div className="dq-items" role="group" aria-label="Pick one">
        {config.pairs.map(({ left }) => {
          const number = pairNumber(left.id);
          return (
            <ItemButton
              key={left.id}
              item={left}
              state={number ? 'correct' : left.id === activeID ? 'picked' : 'idle'}
              badge={number}
              pressed={!number && left.id === activeID}
              disabled={disabled || Boolean(number)}
              onTap={() => {
                setPickedID(left.id);
                setMistakes(0);
              }}
            />
          );
        })}
      </div>

      <p className="dq-activity__arrow" aria-hidden="true">
        ↓ goes with ↓
      </p>

      <div className="dq-items" role="group" aria-label="Pick its partner">
        {rightItems.map((item) => {
          const number = pairNumber(item.id);
          return (
            <ItemButton
              key={item.id}
              item={item}
              state={
                number
                  ? 'correct'
                  : mistakes >= 2 && item.id === partnerID
                    ? 'hint'
                    : 'idle'
              }
              badge={number}
              disabled={disabled || Boolean(number)}
              onTap={() => handleRightTap(item.id)}
            />
          );
        })}
      </div>
    </div>
  );
}
