// Dia 28: personajes nuevos — la detective (blazer azul marino, mono bajo) y el papa de Lazy (camisa de franela). 2D, brazos continuos, boca hablante.
import { eyes, MOODS } from './chars.mjs';
import { armsC, mouthT } from './chars12.mjs';
const OUT = '#12090a'; const O = `stroke="${OUT}" stroke-width="7" stroke-linejoin="round"`;

export function drawDetective(p) {
  const m = MOODS[p.mood || 'serious'], t = p.t || 0, bob = Math.sin(t * 1.8 + 0.9) * 2.2, blink = p.blink || 0, SK = '#b98259', SKD = '#9c6a46', HR = '#2a1a14';
  const spec = { sleeve: '#1f2b45', skin: SK, frac: 0.8, cuff: '#f1f1f5', sh: 108, shy: 206, wU: 42, wF: 34 };
  if (p.part === 'tool') return `<g transform="translate(0,${bob})">${armsC(p, spec, 'tool')}</g>`;
  return `<g transform="translate(0,${bob})">
    <path d="M-68,470 L-8,470 L-10,760 L-72,760Z" fill="#22222c" ${O}/><path d="M68,470 L8,470 L10,760 L72,760Z" fill="#22222c" ${O}/>
    <path d="M-80,764 q-8,26 12,26 h70 q6,-16 -6,-26Z" fill="#0d0d12" ${O}/><path d="M80,764 q8,26 -12,26 h-70 q-6,-16 6,-26Z" fill="#0d0d12" ${O}/>
    <path d="M-120,640 Q-128,230 -66,196 L66,196 Q128,230 120,640Z" fill="#1f2b45" ${O}/><path d="M-52,196 L0,330 L52,196Z" fill="#f4f4f8" ${O}/><path d="M-52,196 L-18,330 L-84,300Z M52,196 L18,330 L84,300Z" fill="#161f36" ${O}/>
    <path d="M0,330 V640" stroke="${OUT}" stroke-width="5" opacity="0.5"/><rect x="-120" y="560" width="240" height="20" fill="#14141a" ${O}/><rect x="-16" y="556" width="32" height="28" rx="4" fill="#c9a24a" ${O}/>
    <path d="M62,520 l24,0 l4,34 l-26,10 l-4,-18Z" fill="#d4a24c" ${O}/><circle cx="76" cy="538" r="6" fill="#fff6c0"/>
    <rect x="-18" y="100" width="36" height="106" fill="${SKD}" ${O}/>
    <circle cx="0" cy="-118" r="52" fill="${HR}" ${O}/><ellipse cx="0" cy="-150" rx="46" ry="30" fill="${HR}" ${O}/>
    <ellipse cx="0" cy="0" rx="84" ry="110" fill="${SK}" ${O}/><ellipse cx="-88" cy="10" rx="11" ry="21" fill="${SK}" ${O}/><ellipse cx="88" cy="10" rx="11" ry="21" fill="${SK}" ${O}/>
    <circle cx="-90" cy="38" r="7" fill="#e8e8f0" ${O}/><circle cx="90" cy="38" r="7" fill="#e8e8f0" ${O}/>
    <path d="M-92,-20 Q-100,-132 0,-138 Q100,-132 92,-20 Q74,-76 6,-86 Q-56,-84 -92,-20Z" fill="${HR}" ${O}/><path d="M-60,-90 Q-20,-120 40,-100" stroke="#5a3a2c" stroke-width="5" fill="none" opacity="0.7" stroke-linecap="round"/><path d="M56,-82 Q80,-60 86,-26" stroke="${HR}" stroke-width="11" fill="none" stroke-linecap="round"/>
    ${eyes(34, -4, blink, p.look || 0, m.big * 0.8, m.b)}
    <path d="M-62,-30 q18,-14 38,-6 M62,-30 q-18,-14 -38,-6" stroke="#1a100c" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M0,14 q-7,16 0,22 q7,-2 8,-6" stroke="#7a4a30" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="-52" cy="34" rx="17" ry="8" fill="#d77a7a" opacity="0.3"/><ellipse cx="52" cy="34" rx="17" ry="8" fill="#d77a7a" opacity="0.3"/>${mouthT(p.mood || 'serious', 56, p.mouthOpen || 0, '#8a2a3a', 0.4)}
    ${armsC(p, spec, 'body')}
  </g>`;
}

export function drawDad(p) {
  const m = MOODS[p.mood || 'calm'], t = p.t || 0, bob = Math.sin(t * 1.6 + 0.2) * 2.4, blink = p.blink || 0, SK = '#c58a5c', SKD = '#a86e44', HR = '#2c1d14', GR = '#9a9690';
  const spec = { sleeve: '#7a2a30', skin: SK, frac: 1, cuff: '#5a1c22', sh: 124, shy: 200, wU: 48, wF: 38 };
  if (p.part === 'tool') return `<g transform="translate(0,${bob})">${armsC(p, spec, 'tool')}</g>`;
  const plaid = [-90, -60, -30, 0, 30, 60, 90].map((x) => `<path d="M${x},210 V620" stroke="#2a0c10" stroke-width="5" opacity="0.35"/>`).join('') + [260, 330, 400, 470, 540].map((y) => `<path d="M-130,${y} H130" stroke="#2a0c10" stroke-width="5" opacity="0.35"/>`).join('');
  return `<g transform="translate(0,${bob})">
    <rect x="-74" y="470" width="60" height="230" rx="22" fill="#2f3d5a" ${O}/><rect x="14" y="470" width="60" height="230" rx="22" fill="#2f3d5a" ${O}/>
    <path d="M-88,704 q-4,24 14,24 h64 q4,-16 -6,-24Z" fill="#4a2e1c" ${O}/><path d="M88,704 q4,24 -14,24 h-64 q-4,-16 6,-24Z" fill="#4a2e1c" ${O}/>
    <path d="M-132,620 Q-138,176 -74,152 L74,152 Q138,176 132,620Z" fill="#7a2a30" ${O}/><g clip-path="url(#dadClip)">${plaid}</g><path d="M-52,152 L0,250 L52,152Z" fill="#e9e2d4" ${O}/><path d="M0,200 V620" stroke="${OUT}" stroke-width="5" opacity="0.5"/>
    <rect x="-20" y="96" width="40" height="60" fill="${SKD}" ${O}/>
    <ellipse cx="0" cy="0" rx="92" ry="112" fill="${SK}" ${O}/><ellipse cx="-96" cy="12" rx="12" ry="22" fill="${SK}" ${O}/><ellipse cx="96" cy="12" rx="12" ry="22" fill="${SK}" ${O}/>
    <path d="M-98,-14 Q-108,-122 0,-130 Q108,-122 98,-14 Q66,-74 0,-80 Q-66,-74 -98,-14Z" fill="${HR}" ${O}/><path d="M-96,-20 Q-100,-60 -84,-84 M96,-20 Q100,-60 84,-84" stroke="${GR}" stroke-width="12" fill="none" stroke-linecap="round" opacity="0.9"/>
    ${eyes(38, -4, blink, p.look || 0, m.big * 0.8, m.b)}
    <path d="M-70,-30 q18,-14 40,-6 M70,-30 q-18,-14 -40,-6" stroke="#1a100c" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M-20,66 Q0,60 20,66 M-44,84 Q0,110 44,84" stroke="${HR}" stroke-width="0" fill="none"/><path d="M-70,50 Q-74,110 -30,120 Q0,128 30,120 Q74,110 70,50 Q60,100 0,104 Q-60,100 -70,50Z" fill="#3a2a22" opacity="0.28"/>
    <path d="M0,16 q-9,18 0,24 q9,-2 10,-8" stroke="#7a4a2c" stroke-width="4" fill="none" stroke-linecap="round"/>${mouthT(p.mood || 'calm', 60, p.mouthOpen || 0, '#8a3a30', 0.4)}
    ${armsC(p, spec, 'body')}
  </g>`;
}
export const DADDEF = `<defs><clipPath id="dadClip"><path d="M-132,620 Q-138,176 -74,152 L74,152 Q138,176 132,620Z"/></clipPath></defs>`;
