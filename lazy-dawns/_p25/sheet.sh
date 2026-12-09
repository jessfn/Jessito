#!/bin/bash
# uso: sheet.sh out.png t1 t2 ... (6 por fila)
cd /home/user/Jessito/lazy-dawns; out=$1; shift
node render_dia25.mjs preview "$@" 2>&1 | grep -v "preview ok"
inputs=(); fl=""; i=0; for t in "$@"; do inputs+=(-i build/dia25/p_$t.png); fl+="[$i]scale=300:-1[s$i];"; i=$((i+1)); done
row=""; for ((k=0;k<i;k++)); do row+="[s$k]"; done
ffmpeg -y -loglevel error "${inputs[@]}" -filter_complex "${fl}${row}hstack=$i" $out
