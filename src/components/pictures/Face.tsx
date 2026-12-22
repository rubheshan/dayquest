import type { ReactNode } from 'react';
import { C } from './palette';

/** The same child appears in every feeling, so only the feeling changes. */
export function Face({ children }: { children: ReactNode }) {
  return (
    <>
      <circle cx="19" cy="68" r="9" fill={C.skinDeep} />
      <circle cx="101" cy="68" r="9" fill={C.skinDeep} />
      <circle cx="60" cy="66" r="42" fill={C.skin} />
      <path d="M17 66C12 28 34 12 60 12s49 16 43 54C97 50 88 42 76 38 62 50 40 52 30 46 23 50 19 57 17 66z" fill={C.hair} />
      {children}
    </>
  );
}
