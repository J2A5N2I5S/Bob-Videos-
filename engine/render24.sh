#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts24
N=$(python3 -c "import bob24 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob24 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts24/ranges.txt
i=0
while read a b; do
  echo "python3 bob24.py render $a $b parts24/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts24/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts24/p*.mp4 | sed "s/^parts24\//file '/;s/$/'/" > parts24/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts24/list.txt -c copy video24.mp4
echo done
