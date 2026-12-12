#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts38
N=$(python3 -c "import bob38 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob38 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts38/ranges.txt
i=0
while read a b; do
  echo "python3 bob38.py render $a $b parts38/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts38/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts38/p*.mp4 | sed "s/^parts38\//file '/;s/$/'/" > parts38/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts38/list.txt -c copy video38.mp4
echo done
