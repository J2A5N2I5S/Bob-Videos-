#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts68
N=$(python3 -c "import bob68 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob68 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts68/ranges.txt
i=0
while read a b; do
  echo "python3 bob68.py render $a $b parts68/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts68/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts68/p*.mp4 | sed "s/^parts68\//file '/;s/$/'/" > parts68/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts68/list.txt -c copy video68.mp4
echo done
