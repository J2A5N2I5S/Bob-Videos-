#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts45
N=$(python3 -c "import bob45 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob45 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts45/ranges.txt
i=0
while read a b; do
  echo "python3 bob45.py render $a $b parts45/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts45/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts45/p*.mp4 | sed "s/^parts45\//file '/;s/$/'/" > parts45/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts45/list.txt -c copy video45.mp4
echo done
