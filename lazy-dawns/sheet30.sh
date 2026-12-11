#!/bin/bash
# uso: sheet30.sh salida.png t1 t2 ... (muestra frames preview en hoja)
out=$1; shift
node r30_main.mjs preview "$@" 2>&1 | grep -v "^ok" | head -3
args=(); for t in "$@"; do args+=(-i build/dia30/p_$t.png); done
n=$#; cols=$(( n<4 ? n : 4 )); rows=$(( (n+cols-1)/cols ))
ffmpeg -y -loglevel error "${args[@]}" -filter_complex "$(for i in $(seq 0 $((n-1))); do printf "[$i:v]scale=270:-1[s$i];"; done)$(for i in $(seq 0 $((n-1))); do printf "[s$i]"; done)xstack=inputs=$n:layout=$(for i in $(seq 0 $((n-1))); do printf "$(( (i%cols)*270 ))_$(( (i/cols)*480 ))|"; done | sed 's/|$//')" -frames:v 1 $out
