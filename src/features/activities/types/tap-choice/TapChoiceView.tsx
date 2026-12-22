import { useMemo, useState } from 'react';
import type { ActivityViewProps } from '../../activityType';
import { shuffleItems } from '../../activityItems';
import { ItemButton } from '../../ItemButton';
import type { TapChoiceConfig } from './logic';

export function TapChoiceView({
  config,
  seed,
  disabled,
  onAnswer,
}: ActivityViewProps<TapChoiceConfig, string>) {
  const choices = useMemo(() => shuffleItems(config.choices, seed), [config, seed]);
  const [triedIDs, setTriedIDs] = useState<string[]>([]);

  function handleTap(choiceID: string) {
    if (onAnswer(choiceID) === 'retry') {
      setTriedIDs((tried) => [...tried, choiceID]);
    }
  }

  return (
    <div className="dq-activity">
      <p className="dq-activity__question">{config.question}</p>
      <div className="dq-items">
        {choices.map((choice) => {
          const isCorrect = choice.id === config.correctID;
          const tried = triedIDs.includes(choice.id);
          return (
            <ItemButton
              key={choice.id}
              item={choice}
              state={
                disabled && isCorrect
                  ? 'correct'
                  : tried
                    ? 'tried'
                    : !disabled && isCorrect && triedIDs.length >= 2
                      ? 'hint'
                      : 'idle'
              }
              disabled={disabled || tried}
              onTap={() => handleTap(choice.id)}
            />
          );
        })}
      </div>
    </div>
  );
}
