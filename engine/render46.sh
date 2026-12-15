#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts46
N=$(python3 -c "import bob46 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob46 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts46/ranges.txt
i=0
while read a b; do
  echo "python3 bob46.py render $a $b parts46/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts46/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts46/p*.mp4 | sed "s/^parts46\//file '/;s/$/'/" > parts46/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts46/list.txt -c copy video46.mp4
echo done
