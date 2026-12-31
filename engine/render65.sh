#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts65
N=$(python3 -c "import bob65 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob65 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts65/ranges.txt
i=0
while read a b; do
  echo "python3 bob65.py render $a $b parts65/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts65/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts65/p*.mp4 | sed "s/^parts65\//file '/;s/$/'/" > parts65/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts65/list.txt -c copy video65.mp4
echo done
