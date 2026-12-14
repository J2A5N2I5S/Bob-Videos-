#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts44
N=$(python3 -c "import bob44 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob44 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts44/ranges.txt
i=0
while read a b; do
  echo "python3 bob44.py render $a $b parts44/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts44/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts44/p*.mp4 | sed "s/^parts44\//file '/;s/$/'/" > parts44/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts44/list.txt -c copy video44.mp4
echo done
