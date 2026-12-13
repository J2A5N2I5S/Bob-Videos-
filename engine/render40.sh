#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts40
N=$(python3 -c "import bob40 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob40 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts40/ranges.txt
i=0
while read a b; do
  echo "python3 bob40.py render $a $b parts40/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts40/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts40/p*.mp4 | sed "s/^parts40\//file '/;s/$/'/" > parts40/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts40/list.txt -c copy video40.mp4
echo done
