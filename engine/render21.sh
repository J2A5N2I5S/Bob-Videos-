#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts21
N=$(python3 -c "import bob21 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob21 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts21/ranges.txt
i=0
while read a b; do
  echo "python3 bob21.py render $a $b parts21/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts21/ranges.txt | xargs -P 4 -I{} sh -c "{}"
ls parts21/p*.mp4 | sed "s/^parts21\//file '/;s/$/'/" > parts21/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts21/list.txt -c copy video21.mp4
echo done
