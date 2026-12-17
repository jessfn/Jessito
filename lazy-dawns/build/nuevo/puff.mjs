// Cabello abultado y rizado de Lazy: nube de rizos con espirales, detras y delante de la cabeza (coords rig2d, cabeza en ~(512,250))
const rn = (n) => { const x = Math.sin(n * 91.3 + 17.7) * 43758.5; return x - Math.floor(x); };
const spiral = (cx, cy, r0, turns, rot, col, w) => { let d = ''; const N = 26; for (let i = 0; i <= N; i++) { const u = i / N, a = rot + u * turns * Math.PI * 2, r = r0 * (0.18 + 0.82 * u); d += (i ? 'L' : 'M') + (cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r * 0.92).toFixed(1); } return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
const clump = (x, y, r, i, lit) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#hpg)"/>` + spiral(x, y, r * 0.86, 2.8, i * 1.9, '#1c0f08', 4.2) + spiral(x - r * 0.08, y - r * 0.1, r * 0.74, 2.2, i * 1.9 + 0.5, lit ? '#a0693f' : '#6a4228', 2.8) + spiral(x, y, r * 0.5, 1.5, i * 2.7, '#2a160b', 2.4);
export function puff(opts = {}) {
  const { cx = 512, cy = 215, R = 1 } = opts; let back = '', front = '';
  const ring = (n, rx, ry, rr, off, lit, tgt) => { for (let i = 0; i < n; i++) { const a = -Math.PI * 1.05 + (i / (n - 1)) * Math.PI * 1.1 + off, j = rn(i * 3 + n), x = cx + Math.cos(a) * rx * R * (0.92 + j * 0.16), y = cy + Math.sin(a) * ry * R * (0.92 + j * 0.16) + (a > -0.1 || a < -3.04 ? 30 : 0); tgt.push(clump(x, y, rr * R * (0.85 + j * 0.3), i + off * 9, lit)); } };
  const B = []; ring(19, 262, 240, 42, 0.0, false, B); ring(16, 222, 206, 40, 0.04, true, B); ring(13, 176, 168, 38, 0.1, false, B); ring(10, 120, 130, 36, 0.12, true, B);
  // lados bajando (rizos que caen a los hombros)
  for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { B.push(clump(cx + sd * (250 - rn(i + sd) * 40 - (i > 5 ? 20 : 0)) * R, cy + 90 + i * 42, (40 + rn(i + 5 * sd) * 8) * R, i * 2 + sd + 40, (i + sd) % 2)); B.push(clump(cx + sd * (215 - rn(i + 3 * sd) * 30) * R, cy + 110 + i * 40, 36 * R, i * 3 + sd + 80, 1)); }
  back = `<ellipse cx="${cx}" cy="${cy + 70}" rx="${250 * R}" ry="${250 * R}" fill="#170b05"/>` + B.join('');
  const F = [[-150, -130, 34], [-100, -160, 36], [-50, -176, 36], [0, -182, 38], [52, -174, 36], [102, -158, 36], [152, -128, 34], [-196, -80, 34], [196, -80, 34], [-222, -22, 32], [222, -22, 32], [-112, -118, 28], [114, -116, 28]]; F.forEach(([dx, dy, r], i) => front += clump(cx + dx * R, cy + dy * R, r * R, i + 100, 1));
  return { defs: `<radialGradient id="hpg" cx="0.4" cy="0.3" r="0.9"><stop offset="0" stop-color="#4a2c19"/><stop offset=".6" stop-color="#2e190d"/><stop offset="1" stop-color="#170b05"/></radialGradient>`, back, front };
}
