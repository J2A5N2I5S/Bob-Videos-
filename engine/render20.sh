#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts20
N=$(python3 -c "import bob20 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob20 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts20/ranges.txt
i=0
while read a b; do
  echo "python3 bob20.py render $a $b parts20/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts20/ranges.txt | xargs -P 4 -I{} sh -c "{}"
ls parts20/p*.mp4 | sed "s/^parts20\//file '/;s/$/'/" > parts20/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts20/list.txt -c copy video20.mp4
echo done
