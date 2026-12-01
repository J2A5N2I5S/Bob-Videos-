#!/bin/bash
# usage: tile.sh vid out.png t1 t2 ...  (stills must exist)
V=$1; O=$2; shift 2; args=(); f=""; n=0
for t in "$@"; do args+=(-i "$V/stills/t$(printf %.2f $t).jpg"); f="$f[$n:v]scale=240:-1[v$n];"; n=$((n+1)); done
ins=""; for i in $(seq 0 $((n-1))); do ins="$ins[v$i]"; done
ffmpeg -v error -y "${args[@]}" -filter_complex "${f}${ins}xstack=inputs=$n:layout=$(python3 -c "
n=$n;c=5;print('|'.join(f'{(i%c)*240}_{(i//c)*427}' for i in range(n)))")[o]" -map "[o]" $O
