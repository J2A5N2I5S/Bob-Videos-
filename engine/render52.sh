#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts52
N=$(python3 -c "import bob52 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob52 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts52/ranges.txt
i=0
while read a b; do
  echo "python3 bob52.py render $a $b parts52/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts52/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts52/p*.mp4 | sed "s/^parts52\//file '/;s/$/'/" > parts52/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts52/list.txt -c copy video52.mp4
echo done
