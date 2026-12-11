#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts34
N=$(python3 -c "import bob34 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob34 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts34/ranges.txt
i=0
while read a b; do
  echo "python3 bob34.py render $a $b parts34/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts34/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts34/p*.mp4 | sed "s/^parts34\//file '/;s/$/'/" > parts34/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts34/list.txt -c copy video34.mp4
echo done
