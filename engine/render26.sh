#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts26
N=$(python3 -c "import bob26 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob26 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts26/ranges.txt
i=0
while read a b; do
  echo "python3 bob26.py render $a $b parts26/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts26/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts26/p*.mp4 | sed "s/^parts26\//file '/;s/$/'/" > parts26/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts26/list.txt -c copy video26.mp4
echo done
