#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts17
N=$(python3 -c "import bob17 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob17 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts17/ranges.txt
i=0
while read a b; do
  echo "python3 bob17.py render $a $b parts17/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts17/ranges.txt | xargs -P 2 -I{} sh -c "{}"
ls parts17/p*.mp4 | sed "s/^parts17\//file '/;s/$/'/" > parts17/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts17/list.txt -c copy video17.mp4
echo done
