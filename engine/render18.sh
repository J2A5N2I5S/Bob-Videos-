#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts18
N=$(python3 -c "import bob18 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob18 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts18/ranges.txt
i=0
while read a b; do
  echo "python3 bob18.py render $a $b parts18/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts18/ranges.txt | xargs -P 2 -I{} sh -c "{}"
ls parts18/p*.mp4 | sed "s/^parts18\//file '/;s/$/'/" > parts18/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts18/list.txt -c copy video18.mp4
echo done
