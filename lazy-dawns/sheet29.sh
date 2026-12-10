#!/bin/bash
# uso: sheet29.sh nombre t1 t2 ... -> build/dia29/sheet_<nombre>.png
cd "$(dirname "$0")"; n=$1; shift
node render_dia29.mjs preview "$@" > /dev/null 2>&1
python3 - "$n" "$@" <<'P'
import sys
from PIL import Image
n=sys.argv[1]; ts=sys.argv[2:]
cols=min(len(ts),6); rows=(len(ts)+cols-1)//cols; w,h=300,533
S=Image.new('RGB',(cols*w,rows*h),(20,20,20))
for i,t in enumerate(ts):
    im=Image.open(f'build/dia29/p_{t}.png').convert('RGB').resize((w,h)); S.paste(im,((i%cols)*w,(i//cols)*h))
S.save(f'build/dia29/sheet_{n}.png'); print('ok')
P
