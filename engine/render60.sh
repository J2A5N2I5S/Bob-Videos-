#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts60
N=$(python3 -c "import bob60 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob60 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts60/ranges.txt
i=0
while read a b; do
  echo "python3 bob60.py render $a $b parts60/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts60/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts60/p*.mp4 | sed "s/^parts60\//file '/;s/$/'/" > parts60/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts60/list.txt -c copy video60.mp4
echo done
