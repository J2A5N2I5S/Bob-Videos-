#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts51
N=$(python3 -c "import bob51 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob51 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts51/ranges.txt
i=0
while read a b; do
  echo "python3 bob51.py render $a $b parts51/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts51/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts51/p*.mp4 | sed "s/^parts51\//file '/;s/$/'/" > parts51/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts51/list.txt -c copy video51.mp4
echo done
