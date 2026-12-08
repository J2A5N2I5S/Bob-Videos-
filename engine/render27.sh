#!/bin/bash
cd "$(dirname "$0")"
mkdir -p parts27
N=$(python3 -c "import bob27 as V;print(len(V.FNS))")
for i in $(seq 0 $((N-1))); do
  python3 -c "import bob27 as V;i=$i;print(round(V.ST[i]*30), round(V.ST[i+1]*30))"
done > parts27/ranges.txt
i=0
while read a b; do
  echo "python3 bob27.py render $a $b parts27/p$(printf %02d $i).mp4"
  i=$((i+1))
done < parts27/ranges.txt | xargs -P $(nproc) -I{} sh -c "{}"
ls parts27/p*.mp4 | sed "s/^parts27\//file '/;s/$/'/" > parts27/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts27/list.txt -c copy video27.mp4
echo done
