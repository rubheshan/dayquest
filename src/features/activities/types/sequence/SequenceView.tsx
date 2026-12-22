import { useMemo, useState } from 'react';
import { Picture } from '../../../../components';
import type { ActivityViewProps } from '../../activityType';
import { shuffleItems } from '../../activityItems';
import { ItemButton } from '../../ItemButton';
import type { SequenceConfig } from './logic';

/** Numbered places on top fill from left to right, like a first-then board. */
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
    <div className="dq-sequence" data-count={items.length}>
      <ol className="dq-places" aria-label="Your order">
        {config.items.map((item, index) => {
          const isPlaced = index < placedIDs.length;
          return (
            <li
              key={item.id}
              className={
                isPlaced ? 'is-filled' : index === placedIDs.length ? 'is-next' : undefined
              }
            >
              <span className="dq-places__number">{index + 1}</span>
              {isPlaced && (
                <>
                  <Picture name={item.picture} />
                  <span className="dq-tile__label">{item.label}</span>
                </>
              )}
            </li>
          );
        })}
      </ol>

      <div className="dq-choices">
        {items.map((item) =>
          placedIDs.includes(item.id) ? (
            // Keeps its place, so the other pictures never move.
            <span key={item.id} className="dq-tile-gap" />
          ) : (
            <ItemButton
              key={item.id}
              item={item}
              state={mistakes >= 2 && item.id === nextID ? 'hint' : 'idle'}
              disabled={disabled}
              onTap={() => handleTap(item.id)}
            />
          ),
        )}
      </div>
    </div>
  );
}
