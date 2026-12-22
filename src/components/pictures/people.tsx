import type { ReactNode } from 'react';
import { Face } from './Face';
import { C, stroke } from './palette';

const cheeks = (
  <>
    <circle cx="34" cy="82" r="7" fill={C.blush} />
    <circle cx="86" cy="82" r="7" fill={C.blush} />
  </>
);
const openEyes = (
  <>
    <circle cx="44" cy="68" r="5" fill={C.navy} />
    <circle cx="76" cy="68" r="5" fill={C.navy} />
  </>
);

export const PEOPLE: Record<string, ReactNode> = {
  happy: (
    <Face>
      {cheeks}
      {openEyes}
      <path d="M43 80h34c0 12-7 19-17 19s-17-7-17-19z" fill={C.redDeep} />
      <path d="M46 80h28v5H46z" fill={C.white} />
    </Face>
  ),
  sad: (
    <Face>
      {openEyes}
      <path d="M36 58l12-5M84 58l-12-5" {...stroke(C.hair, 4)} />
      <path d="M47 94c5-9 21-9 26 0" {...stroke(C.navy, 5)} />
      <path d="M84 76c6 8 8 11 8 15a8 8 0 0 1-16 0c0-4 2-7 8-15z" fill={C.sky} />
    </Face>
  ),
  shout: (
    <Face>
      {openEyes}
      <path d="M35 54l15 6M85 54l-15 6" {...stroke(C.hair, 5)} />
      <ellipse cx="60" cy="90" rx="14" ry="12" fill={C.redDeep} />
      <path d="M51 82h18v5H51z" fill={C.white} />
    </Face>
  ),
  sleep: (
    <>
      <Face>
        {cheeks}
        <path d="M37 69c4 5 10 5 14 0M69 69c4 5 10 5 14 0" {...stroke(C.navy, 4.5)} />
        <ellipse cx="60" cy="88" rx="5" ry="4" fill={C.redDeep} />
      </Face>
      <path d="M92 8h16L92 28h16" {...stroke(C.blue, 5)} />
    </>
  ),
  hurt: (
    <Face>
      {openEyes}
      <path d="M36 58l12-5M84 58l-12-5" {...stroke(C.hair, 4)} />
      <path d="M40 95c4-8 18-8 22 0" {...stroke(C.navy, 5)} />
      <g transform="rotate(-32 84 84)">
        <rect x="67" y="77" width="34" height="15" rx="7.5" fill={C.cream} />
        <rect x="78" y="77" width="12" height="15" fill={C.orange} />
      </g>
    </Face>
  ),
  wave: (
    <>
      <path d="M86 88 100 46" {...stroke(C.red, 17)} />
      <circle cx="102" cy="33" r="11" fill={C.skin} />
      <path d="M96 27l-3-9M102 24V13M108 26l4-9" {...stroke(C.skin, 6)} />
      <path d="M22 112c0-26 14-38 36-38s36 12 36 38z" fill={C.red} />
      <path d="M44 75c3 9 25 9 28 0" fill={C.redDeep} />
      <circle cx="31" cy="45" r="6" fill={C.skinDeep} />
      <circle cx="85" cy="45" r="6" fill={C.skinDeep} />
      <circle cx="58" cy="44" r="28" fill={C.skin} />
      <path d="M29 45C26 18 40 9 58 9s33 10 29 36c-4-11-10-16-18-19-10 8-25 10-32 6-4 3-7 8-8 13z" fill={C.hair} />
      <circle cx="48" cy="46" r="3.5" fill={C.navy} />
      <circle cx="69" cy="46" r="3.5" fill={C.navy} />
      <path d="M48 55h21c0 8-4 12-10.5 12S48 63 48 55z" fill={C.redDeep} />
    </>
  ),
  walk: (
    <>
      <path d="M56 76 40 106M62 76l16 30" {...stroke(C.navy, 12)} />
      <path d="M34 109h13M75 109h13" {...stroke(C.red, 9)} />
      <rect x="26" y="40" width="26" height="36" rx="9" fill={C.green} />
      <rect x="22" y="54" width="14" height="18" rx="5" fill={C.greenDeep} />
      <rect x="42" y="38" width="32" height="44" rx="13" fill={C.yellow} />
      <path d="M60 50l18 14" {...stroke(C.orange, 9)} />
      <circle cx="82" cy="66" r="5.5" fill={C.skin} />
      <circle cx="61" cy="23" r="18" fill={C.skin} />
      <path d="M43 26C40 8 50 3 62 3s18 8 17 15c-9 2-18 1-23-4-1 8-6 12-13 12z" fill={C.hair} />
      <circle cx="70" cy="25" r="2.5" fill={C.navy} />
      <path d="M66 33c3 1 5 1 7-1" {...stroke(C.navy, 2.5)} />
    </>
  ),
  smile: (
    <>
      <path d="M8 44c30 12 74 12 104 0-3 38-24 60-52 60S11 82 8 44z" fill={C.redDeep} />
      <path d="M11 46c29 11 69 11 98 0-2 9-5 17-9 23-24 9-56 9-80 0-4-6-7-14-9-23z" fill={C.white} />
      <path d="M36 52v20M60 54v21M84 52v20" {...stroke(C.mist, 3)} />
      <path d="M40 94c8-9 32-9 40 0-6 7-12 10-20 10s-14-3-20-10z" fill={C.blush} />
      <g transform="rotate(-14 70 40)">
        <rect x="42" y="24" width="78" height="12" rx="6" fill={C.blue} />
        <rect x="42" y="36" width="30" height="12" rx="2" fill={C.sky} />
      </g>
    </>
  ),
};
