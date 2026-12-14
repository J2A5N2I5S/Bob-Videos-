#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts43
N=$(python3 -c "import bob43 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob43 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts43/ranges.txt
i=0
while read a b; do
  echo "python3 bob43.py render $a $b parts43/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts43/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts43/p*.mp4 | sed "s/^parts43\//file '/;s/$/'/" > parts43/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts43/list.txt -c copy video43.mp4
echo done
