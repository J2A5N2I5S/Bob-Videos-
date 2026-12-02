#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts25
N=$(python3 -c "import bob25 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob25 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts25/ranges.txt
i=0
while read a b; do
  echo "python3 bob25.py render $a $b parts25/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts25/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts25/p*.mp4 | sed "s/^parts25\//file '/;s/$/'/" > parts25/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts25/list.txt -c copy video25.mp4
echo done
