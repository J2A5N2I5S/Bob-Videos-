#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts23
N=$(python3 -c "import bob23 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob23 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts23/ranges.txt
i=0
while read a b; do
  echo "python3 bob23.py render $a $b parts23/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts23/ranges.txt | xargs -P 4 -I{} sh -c "{}"
ls parts23/p*.mp4 | sed "s/^parts23\//file '/;s/$/'/" > parts23/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts23/list.txt -c copy video23.mp4
echo done
