#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts37
N=$(python3 -c "import bob37 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob37 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts37/ranges.txt
i=0
while read a b; do
  echo "python3 bob37.py render $a $b parts37/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts37/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts37/p*.mp4 | sed "s/^parts37\//file '/;s/$/'/" > parts37/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts37/list.txt -c copy video37.mp4
echo done
