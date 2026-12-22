import { Icon, Picture } from '../../components';
import type { ActivityItem } from './activityItems';

type ItemState = 'idle' | 'picked' | 'hint' | 'tried' | 'correct';

interface ItemButtonProps {
  item: ActivityItem;
  state: ItemState;
  pressed?: boolean;
  disabled: boolean;
  onTap: () => void;
}

/** A paper tile with one thing on it. Words or a mark back up every colour. */
export function ItemButton({ item, state, pressed, disabled, onTap }: ItemButtonProps) {
  return (
    <button
      type="button"
      className={`dq-tile dq-tile--${state}`}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onTap}
    >
      <Picture name={item.picture} />
      <span className="dq-tile__label">{item.label}</span>
      {state === 'hint' && <span className="dq-tile__hint">Try this one</span>}
      {state === 'tried' && <span className="dq-sr">Not this one</span>}
      {state === 'correct' && (
        <span className="dq-stamp">
          <Icon name="check" />
          <span className="dq-sr">Correct</span>
        </span>
      )}
    </button>
  );
}
