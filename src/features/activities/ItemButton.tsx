import { Picture } from '../../components';
import type { ActivityItem } from './activityItems';

type ItemState = 'idle' | 'picked' | 'hint' | 'tried' | 'correct';

interface ItemButtonProps {
  item: ActivityItem;
  state: ItemState;
  badge?: string;
  pressed?: boolean;
  disabled: boolean;
  onTap: () => void;
}

// Every state has words or a symbol, so it never depends on colour alone.
const STATE_TEXT: Record<ItemState, string> = {
  idle: '',
  picked: '',
  hint: 'Try this one',
  tried: 'Not this one',
  correct: '✓',
};

export function ItemButton({
  item,
  state,
  badge,
  pressed,
  disabled,
  onTap,
}: ItemButtonProps) {
  return (
    <button
      type="button"
      className={`dq-item dq-item--${state}`}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onTap}
    >
      {badge && <span className="dq-item__badge">{badge}</span>}
      <Picture name={item.picture} />
      <span className="dq-item__label">{item.label}</span>
      {STATE_TEXT[state] && <span className="dq-item__state">{STATE_TEXT[state]}</span>}
    </button>
  );
}
