#!/bin/bash
# uso: ./prev28.sh nombre t1 t2 ...  -> build/dia28/sheet_nombre.png (contact sheet 6 columnas)
cd "$(dirname "$0")"; name=$1; shift
rm -f build/dia28/p_*.png
node render_dia28.mjs preview "$@" 2>&1 | tail -1
i=0; for t in "$@"; do ffmpeg -loglevel error -y -i build/dia28/p_$t.png -vf scale=300:-1 build/dia28/s_$(printf %03d $i).png; i=$((i+1)); done
ffmpeg -loglevel error -y -framerate 1 -i build/dia28/s_%03d.png -vf "tile=6x$(( (i+5)/6 ))" -frames:v 1 build/dia28/sheet_$name.png
rm -f build/dia28/s_*.png
