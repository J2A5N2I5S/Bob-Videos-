#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts16
N=$(python3 -c "import bob16 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob16 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts16/ranges.txt
i=0
while read a b; do
  echo "python3 bob16.py render $a $b parts16/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts16/ranges.txt | xargs -P 2 -I{} sh -c "{}"
ls parts16/p*.mp4 | sed "s/^parts16\//file '/;s/$/'/" > parts16/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts16/list.txt -c copy video16.mp4
echo done
