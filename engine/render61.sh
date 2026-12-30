#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts61
N=$(python3 -c "import bob61 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob61 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts61/ranges.txt
i=0
while read a b; do
  echo "python3 bob61.py render $a $b parts61/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts61/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts61/p*.mp4 | sed "s/^parts61\//file '/;s/$/'/" > parts61/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts61/list.txt -c copy video61.mp4
echo done
