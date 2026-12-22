import { useMemo, useState } from 'react';
import type { ActivityViewProps } from '../../activityType';
import { shuffleItems } from '../../activityItems';
import { ItemButton } from '../../ItemButton';
import type { SequenceConfig } from './logic';

export function SequenceView({
  config,
  seed,
  disabled,
  onAnswer,
}: ActivityViewProps<SequenceConfig, string[]>) {
  const items = useMemo(() => shuffleItems(config.items, seed), [config, seed]);
  const [placedIDs, setPlacedIDs] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const nextID = config.items[placedIDs.length]?.id;

  function handleTap(itemID: string) {
    const answer = [...placedIDs, itemID];
    if (onAnswer(answer) === 'retry') {
      setMistakes((count) => count + 1);
    } else {
      setPlacedIDs(answer);
      setMistakes(0);
    }
  }

  return (
    <div className="dq-activity">
      <p className="dq-activity__question">{config.question}</p>
      <div className="dq-items">
        {items.map((item) => {
          const position = placedIDs.indexOf(item.id);
          const placed = position >= 0;
          return (
            <ItemButton
              key={item.id}
              item={item}
              state={
                placed
                  ? 'correct'
                  : mistakes >= 2 && item.id === nextID
                    ? 'hint'
                    : 'idle'
              }
              badge={placed ? String(position + 1) : undefined}
              disabled={disabled || placed}
              onTap={() => handleTap(item.id)}
            />
          );
        })}
      </div>
    </div>
  );
}
