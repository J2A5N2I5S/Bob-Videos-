#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts36
N=$(python3 -c "import bob36 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob36 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts36/ranges.txt
i=0
while read a b; do
  echo "python3 bob36.py render $a $b parts36/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts36/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts36/p*.mp4 | sed "s/^parts36\//file '/;s/$/'/" > parts36/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts36/list.txt -c copy video36.mp4
echo done
