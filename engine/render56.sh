#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts56
N=$(python3 -c "import bob56 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob56 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts56/ranges.txt
i=0
while read a b; do
  echo "python3 bob56.py render $a $b parts56/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts56/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts56/p*.mp4 | sed "s/^parts56\//file '/;s/$/'/" > parts56/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts56/list.txt -c copy video56.mp4
echo done
