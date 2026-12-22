/** A small crayon mark in the colour of the text beside it. */
export function Icon({ name }: { name: 'arrow' | 'back' | 'check' | 'speaker' }) {
  return <span className={`dq-icon dq-icon--${name}`} aria-hidden="true" />;
}
