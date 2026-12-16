#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts50
N=$(python3 -c "import bob50 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob50 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts50/ranges.txt
i=0
while read a b; do
  echo "python3 bob50.py render $a $b parts50/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts50/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts50/p*.mp4 | sed "s/^parts50\//file '/;s/$/'/" > parts50/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts50/list.txt -c copy video50.mp4
echo done
