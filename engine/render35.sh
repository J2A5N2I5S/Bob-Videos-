#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts35
N=$(python3 -c "import bob35 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob35 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts35/ranges.txt
i=0
while read a b; do
  echo "python3 bob35.py render $a $b parts35/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts35/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts35/p*.mp4 | sed "s/^parts35\//file '/;s/$/'/" > parts35/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts35/list.txt -c copy video35.mp4
echo done
