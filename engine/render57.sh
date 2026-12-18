#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts57
N=$(python3 -c "import bob57 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob57 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts57/ranges.txt
i=0
while read a b; do
  echo "python3 bob57.py render $a $b parts57/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts57/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts57/p*.mp4 | sed "s/^parts57\//file '/;s/$/'/" > parts57/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts57/list.txt -c copy video57.mp4
echo done
