#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts64
N=$(python3 -c "import bob64 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob64 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts64/ranges.txt
i=0
while read a b; do
  echo "python3 bob64.py render $a $b parts64/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts64/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts64/p*.mp4 | sed "s/^parts64\//file '/;s/$/'/" > parts64/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts64/list.txt -c copy video64.mp4
echo done
