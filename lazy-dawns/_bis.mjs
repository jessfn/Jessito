import * as R from './render_dia30.mjs'; import './scenes_v2.mjs'; import { Resvg } from '@resvg/resvg-js';
const t=+process.argv[2]; const sc=R.SC.find(s=>t>=s.a&&t<s.b); const r=sc.fn(t,0.5);
const parts={bg:R.noLayer(r.bg),fg:R.noLayer(r.fg),fx:R.noLayer(r.fx||"")};
import { spawnSync } from 'child_process';
for(const [k,v] of Object.entries(parts)){ const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920">${R.DEFS}<g transform="${r.cam}">${v}</g></svg>`; require_ok(k,svg);}
function require_ok(k,svg){ import('fs').then(fs=>{fs.writeFileSync(`/tmp/claude-0/s/915962965382/scratchpad/bis_${k}.svg`,svg)}); }
