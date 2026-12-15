#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts47
N=$(python3 -c "import bob47 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob47 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts47/ranges.txt
i=0
while read a b; do
  echo "python3 bob47.py render $a $b parts47/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts47/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts47/p*.mp4 | sed "s/^parts47\//file '/;s/$/'/" > parts47/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts47/list.txt -c copy video47.mp4
echo done
