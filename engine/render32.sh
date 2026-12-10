#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts32
N=$(python3 -c "import bob32 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob32 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts32/ranges.txt
i=0
while read a b; do
  echo "python3 bob32.py render $a $b parts32/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts32/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts32/p*.mp4 | sed "s/^parts32\//file '/;s/$/'/" > parts32/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts32/list.txt -c copy video32.mp4
echo done
