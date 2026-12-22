import type { ReactNode } from 'react';
import { Hand } from './Hand';
import { C, stroke } from './palette';

const DROP = 'M60 8c22 28 34 46 34 64a34 34 0 0 1-68 0c0-18 12-36 34-64z';

/** Drawn on a 120 x 120 grid. Objects that stand up reach y=112, so they share a floor. */
export const THINGS: Record<string, ReactNode> = {
  toothbrush: (
    <g transform="translate(-9 0) rotate(14 60 112)">
      <rect x="52" y="2" width="20" height="110" rx="10" fill={C.red} />
      <rect x="31" y="7" width="23" height="38" rx="4" fill={C.sky} />
      <path d="M33 20h19M33 32h19" {...stroke(C.blue, 3)} />
      <path d="M62 66v32" {...stroke(C.redDeep, 7)} />
    </g>
  ),
  toothpaste: (
    <>
      <path d="M28 12h64L80 94H40z" fill={C.green} />
      <path d="M26 6h68v12H26z" fill={C.greenDeep} />
      <path d="M32.5 42h55L83 72H37z" fill={C.white} />
      <path d="M46 62c8-14 20 4 28-10" {...stroke(C.red, 6)} />
      <rect x="44" y="94" width="32" height="18" rx="3" fill={C.navy} />
    </>
  ),
  cup: (
    <>
      <path d="M26 24h68l-9 88H35z" fill={C.sky} />
      <path d="M29.3 56h61.4L85 112H35z" fill={C.blue} />
      <path d="M40 34l5 64" {...stroke(C.white, 5)} />
    </>
  ),
  tap: (
    <>
      <rect x="8" y="26" width="12" height="44" rx="4" fill={C.navy} />
      <path d="M20 38h44c18 0 28 11 28 28v8H72v-6c0-6-4-10-10-10H20z" fill={C.steel} />
      <rect x="42" y="20" width="10" height="20" fill={C.navy} />
      <rect x="26" y="10" width="42" height="13" rx="6.5" fill={C.red} />
      <path d="M82 82c8 10 11 15 11 20a11 11 0 0 1-22 0c0-5 3-10 11-20z" fill={C.blue} />
    </>
  ),
  soap: (
    <>
      <rect x="30" y="46" width="58" height="66" rx="12" fill={C.yellow} />
      <path d="M50 34h18v14H50z" fill={C.orange} />
      <path d="M55 18h8v18h-8z" fill={C.navy} />
      <path d="M34 8h34a7 7 0 0 1 0 14H46v8H34z" fill={C.navy} />
      <circle cx="59" cy="80" r="18" fill={C.white} />
      <path d="M59 68c6 8 9 12 9 16a9 9 0 0 1-18 0c0-4 3-8 9-16z" fill={C.blue} />
      <circle cx="100" cy="42" r="9" fill={C.sky} />
      <circle cx="106" cy="62" r="5" fill={C.sky} />
    </>
  ),
  towel: (
    <>
      <path d="M10 16h100" {...stroke(C.navy, 9)} />
      <path d="M24 12h72v98H24z" fill={C.orange} />
      <path d="M24 12h22v98H24z" fill="#d97b25" />
      <path d="M24 78h72v7H24zM24 92h72v7H24z" fill={C.white} />
    </>
  ),
  'water-bottle': (
    <>
      <rect x="46" y="6" width="28" height="18" rx="4" fill={C.navy} />
      <path d="M50 24h20c0 8 14 10 14 24v56a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8V48c0-14 14-16 14-24z" fill={C.blue} />
      <path d="M36 58h48v26H36z" fill={C.yellow} />
      <path d="M45 46v48" {...stroke(C.sky, 5)} />
    </>
  ),
  'pencil-case': (
    <>
      <rect x="8" y="42" width="104" height="58" rx="16" fill={C.red} />
      <path d="M8 74h104v10a16 16 0 0 1-16 16H24A16 16 0 0 1 8 84z" fill={C.redDeep} />
      <path d="M24 58h66" {...stroke(C.cream, 6)} />
      <path d="M90 58v14" {...stroke(C.yellow, 7)} />
    </>
  ),
  notebook: (
    <>
      <path d="M30 104h66v8H30z" fill={C.mist} />
      <path d="M22 14a6 6 0 0 1 6-6h62a6 6 0 0 1 6 6v92H22z" fill={C.blue} />
      <path d="M22 14a6 6 0 0 1 6-6h10v98H22z" fill={C.blueDeep} />
      <rect x="50" y="28" width="34" height="24" rx="3" fill={C.white} />
      <path d="M57 40h20" {...stroke(C.steel, 4)} />
    </>
  ),
  bag: (
    <>
      <path d="M46 20v-4a14 14 0 0 1 28 0v4" {...stroke(C.navy, 8)} />
      <rect x="10" y="64" width="22" height="42" rx="9" fill={C.greenDeep} />
      <rect x="88" y="64" width="22" height="42" rx="9" fill={C.greenDeep} />
      <path d="M22 54c0-24 14-38 38-38s38 14 38 38v48a10 10 0 0 1-10 10H32a10 10 0 0 1-10-10z" fill={C.green} />
      <path d="M38 44h44" {...stroke(C.greenDeep, 6)} />
      <rect x="34" y="62" width="52" height="38" rx="9" fill={C.yellow} />
      <path d="M34 78h52" {...stroke(C.orange, 5)} />
      <path d="M60 78v10" {...stroke(C.navy, 6)} />
    </>
  ),
  shirt: (
    <>
      <path d="M42 12 12 32l13 27 11-6v57h48V53l11 6 13-27-30-20c-8 10-28 10-36 0z" fill={C.blue} />
      <path d="M42 12c8 10 28 10 36 0l6 4c-10 16-38 16-48 0z" fill={C.navy} />
      <path d="M36 62h48v11H36zM36 84h48v11H36z" fill={C.yellow} />
    </>
  ),
  shoe: (
    <>
      <path d="M12 44c10 8 26 6 34-8l30 28c6 6 14 7 21 8 10 2 13 9 13 20H12z" fill={C.red} />
      <path d="M12 44c10 8 26 6 34-8l7 6C42 58 26 62 12 58z" fill={C.redDeep} />
      <path d="M56 58l9-9M66 67l9-9" {...stroke(C.white, 6)} />
      <path d="M87 70c14 1 23 6 23 22H84c-3-8-2-17 3-22z" fill={C.cream} />
      <rect x="8" y="88" width="104" height="16" rx="8" fill={C.navy} />
    </>
  ),
  socks: (
    <>
      <path d="M66 12h28v52c0 8-3 12-10 17l-20 15c-9 7-20 5-24-3l26-22z" fill={C.greenDeep} />
      <path d="M36 14h30v54c0 8-3 12-10 17l-20 16c-10 8-22 5-26-4s-1-16 7-21l14-9c4-3 5-5 5-10z" fill={C.green} />
      <path d="M66 6h30v16H66z" fill={C.orange} />
      <path d="M34 8h34v16H34z" fill={C.yellow} />
      <path d="M36 36h30M36 48h30" {...stroke(C.leaf, 5)} />
    </>
  ),
  foot: (
    <>
      <path d="M34 6h34v48c0 12 8 18 22 24 13 5 20 12 20 22 0 8-5 12-12 12H42c-10 0-14-7-12-16 3-12 4-22 4-36z" fill={C.skin} />
      <path d="M100 84c6 4 10 9 10 16 0 8-5 12-12 12-7-6-7-20 2-28z" fill={C.skinDeep} opacity=".55" />
      <path d="M86 100v6M74 101v6" {...stroke(C.skinDeep, 4)} />
      <path d="M34 6h34v16H34z" fill={C.blue} />
    </>
  ),
  hand: <Hand fill={C.skin} shade={C.skinDeep} />,
  gloves: (
    <>
      <Hand fill={C.red} shade={C.redDeep} />
      <rect x="32" y="96" width="59" height="17" rx="5" fill={C.yellow} />
    </>
  ),
  spoon: (
    <g transform="rotate(20 60 60)">
      <path d="M60 50v60" {...stroke(C.steel, 11)} />
      <ellipse cx="60" cy="30" rx="21" ry="27" fill={C.steel} />
      <ellipse cx="60" cy="30" rx="13" ry="19" fill={C.mist} />
    </g>
  ),
  plate: (
    <>
      <circle cx="60" cy="60" r="54" fill={C.blue} />
      <circle cx="60" cy="60" r="48" fill={C.white} />
      <circle cx="60" cy="60" r="33" fill={C.mist} />
      <circle cx="60" cy="62" r="31" fill={C.white} />
    </>
  ),
  rice: (
    <>
      <path d="M20 60c2-26 18-42 40-42s38 16 40 42z" fill={C.mist} />
      <path d="M44 34l6-3M62 30l6 2M54 44l7-1M74 42l5 3" {...stroke(C.white, 5)} />
      <path d="M10 56h100c-1 26-14 42-32 48v8H42v-8C24 98 11 82 10 56z" fill={C.red} />
      <path d="M10 56h100l-1 11H11z" fill={C.redDeep} />
    </>
  ),
  bread: (
    <>
      <path d="M20 50C6 40 16 14 60 14s54 26 40 36v52a8 8 0 0 1-8 8H28a8 8 0 0 1-8-8z" fill="#c9762f" />
      <path d="M30 48c-12-6-4-24 30-24s42 18 30 24v48a4 4 0 0 1-4 4H34a4 4 0 0 1-4-4z" fill={C.cream} />
    </>
  ),
  ball: (
    <>
      <circle cx="60" cy="60" r="50" fill={C.yellow} />
      <path d="M60 10c-34 26-34 74 0 100a50 50 0 0 1 0-100z" fill={C.red} />
      <path d="M60 10c34 26 34 74 0 100a50 50 0 0 0 0-100z" fill={C.blue} />
      <circle cx="60" cy="60" r="10" fill={C.white} />
    </>
  ),
  bed: (
    <>
      <path d="M12 30v78M108 62v46" {...stroke(C.navy, 11)} />
      <path d="M12 72h96v24H12z" fill={C.mist} />
      <rect x="20" y="52" width="32" height="22" rx="9" fill={C.steel} />
      <path d="M46 72c0-10 6-16 16-16h30c10 0 16 6 16 16v24H46z" fill={C.blue} />
      <path d="M46 72h62v8H46z" fill={C.sky} />
    </>
  ),
  water: (
    <>
      <path d={DROP} fill={C.blue} />
      <path d="M42 72c0 12 6 19 16 21" {...stroke(C.sky, 7)} />
    </>
  ),
  rain: (
    <>
      <path d="M30 72a22 22 0 0 1-2-44 32 32 0 0 1 60-4 24 24 0 0 1 4 48z" fill={C.steel} />
      <path d="M34 86l-6 16M60 86l-6 16M86 86l-6 16" {...stroke(C.blue, 9)} />
    </>
  ),
  umbrella: (
    <>
      <path d="M60 14v84c0 14 20 14 20 0" {...stroke(C.navy, 8)} />
      <path d="M6 66C8 34 30 14 60 14s52 20 54 52c-9-8-19-8-27 0-8-8-19-8-27 0-8-8-19-8-27 0-8-8-18-8-27 0z" fill={C.red} />
      <path d="M33 66c1-24 11-44 27-52 16 8 26 28 27 52-8-8-19-8-27 0-8-8-19-8-27 0z" fill={C.yellow} />
    </>
  ),
  pencil: (
    <g transform="rotate(42 60 60)">
      <path d="M48 24h24v66H48z" fill={C.yellow} />
      <path d="M48 24h9v66h-9z" fill={C.orange} />
      <path d="M48 90h24L60 114z" fill={C.cream} />
      <path d="M55.5 105h9L60 114z" fill={C.navy} />
      <path d="M48 14h24v11H48z" fill={C.steel} />
      <path d="M48 14V8a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v6z" fill={C.blush} />
    </g>
  ),
  books: (
    <>
      <path d="M12 88h92v24H12z" fill={C.red} />
      <path d="M26 93h78v14H26z" fill={C.white} />
      <path d="M22 62h88v26H22z" fill={C.blue} />
      <path d="M22 67h74v15H22z" fill={C.white} />
      <path d="M16 38h78v24H16z" fill={C.yellow} />
      <path d="M30 43h64v14H30z" fill={C.white} />
      <path d="M34 50h52M30 74h58M36 100h60" {...stroke(C.mist, 3)} />
    </>
  ),
  key: (
    <>
      <path fillRule="evenodd" d="M60 6a27 27 0 1 0 0 54 27 27 0 0 0 0-54zm0 15a11 11 0 1 1 0 22 11 11 0 0 1 0-22z" fill={C.yellow} />
      <path d="M54 56h13v56H54z" fill={C.yellow} />
      <path d="M67 80h16v11H67zM67 99h12v11H67z" fill={C.orange} />
    </>
  ),
  present: (
    <>
      <path d="M18 52h84v60H18z" fill={C.red} />
      <path d="M12 38h96v20H12z" fill={C.redDeep} />
      <path d="M52 38h16v74H52z" fill={C.yellow} />
      <path d="M60 38C46 40 28 36 30 22s24-8 30 16zM60 38c14 2 32-2 30-16s-24-8-30 16z" fill={C.yellow} />
      <path d="M54 30h12v10H54z" fill={C.orange} />
    </>
  ),
  star: (
    <path d="M60 8l16 33 36 5-26 26 6 37-32-17-32 17 6-37L8 46l36-5z" fill={C.yellow} stroke={C.yellow} strokeWidth="6" strokeLinejoin="round" />
  ),
};
