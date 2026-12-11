#!/bin/bash
# uso: findbad.sh t  -> imprime elementos hoja que hacen caer a resvg
T=$1; SP=/tmp/claude-0/s/915962965382/scratchpad
node _bis.mjs $T
for k in bg fg fx; do
 node -e "const {Resvg}=require('/home/user/Jessito/node_modules/@resvg/resvg-js');const fs=require('fs');new Resvg(fs.readFileSync('$SP/bis_$k.svg','utf8'),{fitTo:{mode:'width',value:270}}).render()" >/dev/null 2>&1 && continue
 echo "== seccion $k falla"
 n=$(node -e "const fs=require('fs');console.log((fs.readFileSync('$SP/bis_$k.svg','utf8').match(/<(path|ellipse|rect|circle|g|text|image)[ >][^>]*>/g)||[]).length)")
 for i in $(seq 0 $((n-1))); do
  node -e "const {Resvg}=require('/home/user/Jessito/node_modules/@resvg/resvg-js');const fs=require('fs');const s=fs.readFileSync('$SP/bis_$k.svg','utf8');const g=s.match(/<g transform=\"[^\"]*\">/)[0];const m=s.match(/<(path|ellipse|rect|circle|text|image)[ >][^>]*>/g);const e=m[$i];if(!e)process.exit(0);new Resvg('<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1080\" height=\"1920\">'+g+e+'</g></svg>',{fitTo:{mode:'width',value:270}}).render()" >/dev/null 2>&1 || node -e "const fs=require('fs');const s=fs.readFileSync('$SP/bis_$k.svg','utf8');console.log('BAD',s.match(/<(path|ellipse|rect|circle|text|image)[ >][^>]*>/g)[$i].slice(0,220))"
 done
done
