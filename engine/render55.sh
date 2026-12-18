#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts55
N=$(python3 -c "import bob55 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob55 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts55/ranges.txt
i=0
while read a b; do
  echo "python3 bob55.py render $a $b parts55/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts55/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts55/p*.mp4 | sed "s/^parts55\//file '/;s/$/'/" > parts55/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts55/list.txt -c copy video55.mp4
echo done
