#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts58
N=$(python3 -c "import bob58 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob58 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts58/ranges.txt
i=0
while read a b; do
  echo "python3 bob58.py render $a $b parts58/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts58/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts58/p*.mp4 | sed "s/^parts58\//file '/;s/$/'/" > parts58/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts58/list.txt -c copy video58.mp4
echo done
