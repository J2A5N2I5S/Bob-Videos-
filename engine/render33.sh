#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts33
N=$(python3 -c "import bob33 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob33 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts33/ranges.txt
i=0
while read a b; do
  echo "python3 bob33.py render $a $b parts33/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts33/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts33/p*.mp4 | sed "s/^parts33\//file '/;s/$/'/" > parts33/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts33/list.txt -c copy video33.mp4
echo done
