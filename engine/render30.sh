#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts30
N=$(python3 -c "import bob30 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob30 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts30/ranges.txt
i=0
while read a b; do
  echo "python3 bob30.py render $a $b parts30/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts30/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts30/p*.mp4 | sed "s/^parts30\//file '/;s/$/'/" > parts30/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts30/list.txt -c copy video30.mp4
echo done
