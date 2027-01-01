#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts66
N=$(python3 -c "import bob66 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob66 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts66/ranges.txt
i=0
while read a b; do
  echo "python3 bob66.py render $a $b parts66/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts66/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts66/p*.mp4 | sed "s/^parts66\//file '/;s/$/'/" > parts66/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts66/list.txt -c copy video66.mp4
echo done
