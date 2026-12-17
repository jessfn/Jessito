// Sue v2: rostro rediseñado + cabello lacio (silk press): 'long' | 'bob' | 'pony'
import { SKIN, faceLazy, lazyHairBack, lazyHairFront, OL, rn } from './head2.mjs';
const rc = (x, bl) => bl ? x.replaceAll('hg_lazy', 'hg_sb').replaceAll('#8a5e3a', '#fff0b8').replaceAll('#050302', '#a87a30').replaceAll('#c49a6c', '#fff6d8').replaceAll('#fff3df', '#ffffff') : x.replaceAll('hg_lazy', 'hg_s2').replaceAll('#8a5e3a', '#6a7aa8').replaceAll('#c49a6c', '#8aa0d0').replaceAll('#fff3df', '#d8e4ff');
const S = SKIN.sue; const BO = { neutral: 0, happy: -4, laugh: -8, surprise: -16, serious: 5, worried: -6, whisper: -2 };
const B = SKIN.sueB;
export const DEFS4 = `<defs><linearGradient id="fk_sueB" x1="0" y1="-160" x2="0" y2="175" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${B.lite}"/><stop offset=".4" stop-color="${B.base}"/><stop offset="1" stop-color="${B.dark}"/></linearGradient><radialGradient id="bl_sueB"><stop offset="0" stop-color="${B.blush}" stop-opacity=".55"/><stop offset="1" stop-color="${B.blush}" stop-opacity="0"/></radialGradient><linearGradient id="lp_sueB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${B.lip[0]}"/><stop offset="1" stop-color="${B.lip[1]}"/></linearGradient><radialGradient id="irG" cx=".5" cy=".4" r=".65"><stop offset="0" stop-color="#a8e8a0"/><stop offset=".5" stop-color="#2f9a54"/><stop offset="1" stop-color="#0e4a2a"/></radialGradient><linearGradient id="hg_sb" x1="0" y1="-1" x2="0" y2="1"><stop offset="0" stop-color="#fcf2cc"/><stop offset=".45" stop-color="#f2d890"/><stop offset="1" stop-color="#d8b05a"/></linearGradient><linearGradient id="hg_s2" x1="0" y1="-1" x2="0" y2="1"><stop offset="0" stop-color="#1c1410"/><stop offset=".5" stop-color="#0c0806"/><stop offset="1" stop-color="#050302"/></linearGradient></defs>`;
export function faceSue2(o, bl = false) {
  let s = faceLazy(o).replaceAll('fk_lazy', 'fk_sue').replaceAll('bl_lazy', 'bl_sue').replaceAll('lp_lazy', 'lp_sue').replaceAll('url(#irL)', 'url(#irS)').replaceAll('url(#esh)', 'url(#esh2)');
  s = s.replace('M-118,-52 Q-124,-152 0,-160 Q124,-152 118,-52 Q122,48 90,114 Q52,172 0,178 Q-52,172 -90,114 Q-122,48 -118,-52Z', 'M-120,-52 Q-126,-152 0,-160 Q126,-152 120,-52 Q122,36 90,106 Q52,168 0,180 Q-52,168 -90,106 Q-122,36 -120,-52Z');
  s = s.replace('M-22,56 Q-26,64 -14,66 Q-6,67 -3,61 M22,56 Q26,64 14,66 Q6,67 3,61', 'M-27,55 Q-32,66 -16,68 Q-6,69 -3,62 M27,55 Q32,66 16,68 Q6,69 3,62');
  s = s.replace('<ellipse cx="0" cy="48" rx="15" ry="11" fill="#f6d9be" fill-opacity=".6"/>', '<ellipse cx="0" cy="49" rx="16" ry="11" fill="#c58a5e" fill-opacity=".5"/>');
  if (bl) s = s.replaceAll('fk_sue', 'fk_sueB').replaceAll('bl_sue', 'bl_sueB').replaceAll('lp_sue', 'lp_sueB').replaceAll('url(#irS)', 'url(#irG)').replaceAll('#2a170d', '#9a6a30').replaceAll('#c58a5e', '#e8b898');
  const bo = BO[o.emo] ?? 0;
  const glam = [-1, 1].map((sd) => `<g transform="translate(${sd * 58},-2) scale(${sd},1)"><path d="M35,-5 Q56,-16 80,-38 Q64,-8 40,9Z" fill="#0b0608"/><path d="M-34,-24 Q4,-42 40,-14" fill="none" stroke="#3a1c10" stroke-width="3.5" stroke-opacity=".8"/><ellipse cx="4" cy="-32" rx="28" ry="8" fill="#f3c969" fill-opacity=".4"/><path d="M-36,8 Q0,22 36,4" fill="none" stroke="#fff" stroke-width="2" stroke-opacity=".35"/></g><g transform="translate(0,${bo})"><path d="M${sd * 106},-66 Q${sd * 70},-116 ${sd * 22},-82 Q${sd * 64},-98 ${sd * 106},-66Z" fill="${bl ? '#9a6a30' : '#1b0e08'}" stroke="${bl ? '#9a6a30' : '#1b0e08'}" stroke-width="3" stroke-linejoin="round"/></g>`).join('')
    + `<ellipse cx="-92" cy="52" rx="18" ry="8" fill="#ffe3a0" fill-opacity=".28" transform="rotate(-20 -92 52)"/><ellipse cx="92" cy="52" rx="18" ry="8" fill="#ffe3a0" fill-opacity=".28" transform="rotate(20 92 52)"/><path d="M-104,96 Q-80,70 -50,62 M104,96 Q80,70 50,62" fill="none" stroke="${bl ? '#c98a68' : '#5a3018'}" stroke-width="9" stroke-opacity=".18" stroke-linecap="round"/><path d="M0,-38 L0,30" stroke="#fff0d0" stroke-width="6" stroke-opacity=".3" stroke-linecap="round"/><ellipse cx="0" cy="84" rx="11" ry="3.5" fill="#fff" fill-opacity=".55"/><ellipse cx="-1" cy="115" rx="18" ry="5" fill="#fff" fill-opacity=".42"/><circle cx="34" cy="128" r="3.2" fill="#2a1208"/>`;
  return s + glam;
}
const strands = (n, x0, x1, y0, y1, len, sw, col, bl = false) => Array.from({ length: n }, (_, i) => { const x = x0 + (x1 - x0) * i / (n - 1); return `<path d="M${x.toFixed(1)},${(y0 + rn(i) * 30).toFixed(1)} Q${(x + (i - n / 2) * 2.2 + sw).toFixed(1)},${(y1 * 0.6).toFixed(1)} ${(x + (i - n / 2) * 3).toFixed(1)},${(y1 + rn(i + 4) * len).toFixed(1)}" fill="none" stroke="${bl ? (i % 3 ? '#fff0b8' : '#a87a30') : (i % 3 ? '#5a6a8a' : '#000')}" stroke-width="${(1.6 + rn(i + 9) * 2).toFixed(1)}" stroke-linecap="round" stroke-opacity="${i % 3 ? 0.35 : 0.6}"/>`; }).join('');
export function sueHair2Back(style0, t = 0) {
  const bl = style0.endsWith('B'), style = style0.replace('B', ''); const HG = bl ? 'hg_sb' : 'hg_s2';
  const sw = Math.sin(t * 1.3) * 3;
  if (style === 'bob') return `<path d="M-146,-60 Q-156,-214 0,-222 Q156,-214 146,-60 Q176,80 158,196 Q104,242 0,238 Q-104,242 -158,196 Q-176,80 -146,-60Z" fill="url(#${HG})" stroke="${OL}" stroke-width="9" stroke-linejoin="round" transform="translate(${sw * 0.3},0)"/>${strands(26, -140, 140, -30, 176, 36, sw, 0, bl)}`;
  const base = rc(lazyHairBack(t), bl);
  if (style === 'half') return `<g transform="translate(${sw * 0.6},0)"><path d="M-46,-206 Q-120,-300 -20,-350 Q90,-330 50,-206Z" fill="url(#${HG})" stroke="${OL}" stroke-width="8"/><path d="M-30,-290 Q0,-250 24,-290" stroke="#8aa0d0" stroke-width="6" fill="none" stroke-opacity=".4"/></g>${base}`;
  return base;
}
export function sueHair2Front(style0, t = 0) {
  const bl = style0.endsWith('B'), style = style0.replace('B', '');
  const sw = Math.sin(t * 1.3 + 1) * 3, G = bl ? 'url(#hg_sb)' : 'url(#hg_s2)';
  const shine = (d) => `<path d="${d}" fill="none" stroke="${bl ? '#fff6d0' : '#8aa0d0'}" stroke-width="9" stroke-linecap="round" stroke-opacity=".38"/>`;
  if (style === 'bob') { const side = (sd) => `<g transform="scale(${sd},1)"><path d="M0,-204 Q-108,-208 -134,-118 Q-150,-40 -142,50 Q-158,150 -146,210 Q-122,232 -94,218 Q-106,150 -114,80 Q-122,10 -118,-30 Q-100,-100 -54,-122 Q-20,-134 0,-134Z" fill="${G}" stroke="${OL}" stroke-width="8" stroke-linejoin="round" transform="translate(${sw * 0.4},0)"/>${shine('M-30,-182 Q-100,-172 -120,-100 Q-132,-30 -124,50')}</g>`;
    return `${side(-1)}${side(1)}<path d="M0,-134 Q-64,-122 -108,-56 Q-60,-98 0,-102 Q60,-98 108,-56 Q64,-122 0,-134Z" fill="${G}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>`; }
  return rc(lazyHairFront(t), bl);
}
