#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts19
N=$(python3 -c "import bob19 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob19 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts19/ranges.txt
i=0
while read a b; do
  echo "python3 bob19.py render $a $b parts19/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts19/ranges.txt | xargs -P 4 -I{} sh -c "{}"
ls parts19/p*.mp4 | sed "s/^parts19\//file '/;s/$/'/" > parts19/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts19/list.txt -c copy video19.mp4
echo done
