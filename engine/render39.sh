#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts39
N=$(python3 -c "import bob39 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob39 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts39/ranges.txt
i=0
while read a b; do
  echo "python3 bob39.py render $a $b parts39/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts39/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts39/p*.mp4 | sed "s/^parts39\//file '/;s/$/'/" > parts39/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts39/list.txt -c copy video39.mp4
echo done
