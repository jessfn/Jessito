import { frame } from './r30_main.mjs'; import { writeFileSync } from 'fs';
writeFileSync('/tmp/claude-0/s/915962965382/scratchpad/fb.svg', frame(+process.argv[2]));
