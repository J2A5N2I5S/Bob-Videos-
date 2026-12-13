#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts42
N=$(python3 -c "import bob42 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob42 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts42/ranges.txt
i=0
while read a b; do
  echo "python3 bob42.py render $a $b parts42/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts42/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts42/p*.mp4 | sed "s/^parts42\//file '/;s/$/'/" > parts42/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts42/list.txt -c copy video42.mp4
echo done
