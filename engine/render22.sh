#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts22
N=$(python3 -c "import bob22 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob22 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts22/ranges.txt
i=0
while read a b; do
  echo "python3 bob22.py render $a $b parts22/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts22/ranges.txt | xargs -P 4 -I{} sh -c "{}"
ls parts22/p*.mp4 | sed "s/^parts22\//file '/;s/$/'/" > parts22/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts22/list.txt -c copy video22.mp4
echo done
