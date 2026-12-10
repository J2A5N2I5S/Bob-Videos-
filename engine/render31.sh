#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts31
N=$(python3 -c "import bob31 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob31 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts31/ranges.txt
i=0
while read a b; do
  echo "python3 bob31.py render $a $b parts31/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts31/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts31/p*.mp4 | sed "s/^parts31\//file '/;s/$/'/" > parts31/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts31/list.txt -c copy video31.mp4
echo done
