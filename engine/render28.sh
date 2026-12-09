#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts28
N=$(python3 -c "import bob28 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob28 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts28/ranges.txt
i=0
while read a b; do
  echo "python3 bob28.py render $a $b parts28/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts28/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts28/p*.mp4 | sed "s/^parts28\//file '/;s/$/'/" > parts28/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts28/list.txt -c copy video28.mp4
echo done
