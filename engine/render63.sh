#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts63
N=$(python3 -c "import bob63 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob63 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts63/ranges.txt
i=0
while read a b; do
  echo "python3 bob63.py render $a $b parts63/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts63/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts63/p*.mp4 | sed "s/^parts63\//file '/;s/$/'/" > parts63/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts63/list.txt -c copy video63.mp4
echo done
