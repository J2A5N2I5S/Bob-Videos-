#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts49
N=$(python3 -c "import bob49 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob49 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts49/ranges.txt
i=0
while read a b; do
  echo "python3 bob49.py render $a $b parts49/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts49/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts49/p*.mp4 | sed "s/^parts49\//file '/;s/$/'/" > parts49/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts49/list.txt -c copy video49.mp4
echo done
