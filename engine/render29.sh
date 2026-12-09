#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts29
N=$(python3 -c "import bob29 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob29 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts29/ranges.txt
i=0
while read a b; do
  echo "python3 bob29.py render $a $b parts29/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts29/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts29/p*.mp4 | sed "s/^parts29\//file '/;s/$/'/" > parts29/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts29/list.txt -c copy video29.mp4
echo done
