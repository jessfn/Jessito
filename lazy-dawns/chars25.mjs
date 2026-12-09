// Dias 25-27: bombero (nuevo personaje, voz Q) + iconos de la votacion del dia 28. 2D.
import { eyes, MOODS } from './chars.mjs';
import { armsC, TOOLS, mouthT } from './chars12.mjs';
const OUT = '#12090a'; const O = `stroke="${OUT}" stroke-width="7" stroke-linejoin="round"`;
export function drawFire(p) {
  const m = MOODS[p.mood || 'serious'], t = p.t || 0, bob = Math.sin(t * 1.9) * 2.2, blink = p.blink || 0, SK = '#d9a273', SKD = '#bd8559';
  const spec = { sleeve: '#d2a424', skin: SK, frac: 1, cuff: '#3a2a08', sh: 112, shy: 214, wU: 40, wF: 32 };
  if (p.part === 'tool') return `<g transform="translate(0,${bob})">${armsC(p, spec, 'tool')}</g>`;
  return `<g transform="translate(0,${bob})">
    <path d="M-70,470 L-8,470 L-12,760 L-76,760Z" fill="#b88e1a" ${O}/><path d="M70,470 L8,470 L12,760 L76,760Z" fill="#b88e1a" ${O}/>
    <path d="M-84,764 q-8,26 12,26 h72 q6,-16 -6,-26Z" fill="#0d0d10" ${O}/><path d="M84,764 q8,26 -12,26 h-72 q-6,-16 6,-26Z" fill="#0d0d10" ${O}/>
    <path d="M-120,620 Q-128,230 -70,196 L70,196 Q128,230 120,620Z" fill="#d2a424" ${O}/><path d="M-30,204 L0,310 L30,204Z" fill="#2a2a30" ${O}/><path d="M-30,204 L0,310 L30,204" stroke="#7a1020" stroke-width="5" fill="none"/>
    <path d="M-122,430 Q0,452 122,430 L121,462 Q0,484 -121,462Z" fill="#e9e9e0" ${O.replace('7','3')}/><path d="M-123,600 Q0,622 123,600 L122,630 Q0,650 -122,630Z" fill="#e9e9e0" ${O.replace('7','3')}/><rect x="-118" y="540" width="236" height="22" fill="#0d0d10" ${O}/><rect x="-14" y="536" width="28" height="30" rx="4" fill="#d4a24c" ${O}/>
    <path d="M56,270 l20,0 l4,26 l-22,8 l-4,-14Z" fill="#d4a24c" ${O}/><circle cx="66" cy="284" r="5" fill="#fff6c0"/>
    <rect x="-98" y="260" width="34" height="44" rx="6" fill="#0d0d10" ${O}/><path d="M-90,296 q6,22 -4,40" stroke="#0d0d10" stroke-width="5" fill="none"/>
    <rect x="-18" y="100" width="36" height="106" fill="${SKD}" ${O}/>
    <ellipse cx="0" cy="0" rx="82" ry="108" fill="${SK}" ${O}/><ellipse cx="-86" cy="10" rx="11" ry="20" fill="${SK}" ${O}/><ellipse cx="86" cy="10" rx="11" ry="20" fill="${SK}" ${O}/>
    <path d="M-86,-40 Q-90,-120 0,-124 Q90,-120 86,-40 L88,-70 Q0,-150 -88,-70Z" fill="#d2a424" ${O}/><path d="M-96,-52 H96 Q104,-52 102,-36 Q0,-24 -102,-36 Q-104,-52 -96,-52Z" fill="#8a0f14" ${O}/>
    <path d="M-34,-96 Q0,-126 34,-96 L28,-70 Q0,-60 -28,-70Z" fill="#f2c230" ${O}/>
    <path d="M-60,20 Q-40,40 -52,64 M52,10 Q70,30 58,52" stroke="#3a2a20" stroke-width="9" opacity="0.35" fill="none" stroke-linecap="round"/>${eyes(34, 0, blink, p.look || 0, m.big * 0.6, m.b)}<path d="M-64,-22 q18,-10 38,-4 M64,-22 q-18,-10 -38,-4" stroke="#2a1a10" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M0,16 q-8,16 0,22 q8,-2 8,-6" stroke="#8a5a3a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M-46,52 Q-24,38 0,50 Q24,38 46,52 Q24,66 0,56 Q-24,66 -46,52Z" fill="#2a1a10" ${O.replace('7', '4')}/>${mouthT(p.mood || 'serious', 82, p.mouthOpen || 0, '#a8423a', 0.4)}
    ${armsC(p, spec, 'body')}
  </g>`; }

export const ICON25 = {
  PISTA: `<circle cx="-8" cy="-8" r="26" fill="#cfeaff" fill-opacity="0.55" stroke="${OUT}" stroke-width="6"/><path d="M-8,-4 a7,7 0 1 1 0.1,0Z M-22,12 Q-8,-2 6,12 Q-8,20 -22,12Z" fill="#1a1020"/><path d="M12,12 L34,36" stroke="${OUT}" stroke-width="12" stroke-linecap="round"/><path d="M12,12 L34,36" stroke="#e2b23a" stroke-width="6" stroke-linecap="round"/>`,
  PORQUE: `<path d="M-24,-30 Q-24,-46 -4,-46 Q18,-46 18,-26 Q18,-12 2,-4 Q-6,0 -6,10" fill="none" stroke="${OUT}" stroke-width="14" stroke-linecap="round"/><path d="M-24,-30 Q-24,-46 -4,-46 Q18,-46 18,-26 Q18,-12 2,-4 Q-6,0 -6,10" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="-6" cy="30" r="7" fill="#fff" stroke="${OUT}" stroke-width="4"/><path d="M26,36 C10,26 14,10 26,0 C28,14 40,16 40,28 C40,34 34,40 26,36Z" fill="#ff6a1a" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><path d="M26,34 C20,30 22,22 28,18 C29,24 34,26 33,31 C32,34 29,35 26,34Z" fill="#ffd23a"/>`,
};
