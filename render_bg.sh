#!/bin/bash
cd /home/claude/proj
B="--browser-executable=/tmp/chromium --gl=swangle"
TOTAL=21458; STEP=1800; i=0; LIST=out/list.txt; : > $LIST
echo "start $(date)" > out/progress.log
for ((a=0; a<TOTAL; a+=STEP)); do
  b=$((a+STEP-1)); [ $b -ge $((TOTAL-1)) ] && b=$((TOTAL-1))
  f=out/chunks/c$(printf %02d $i).mp4
  if [ ! -s $f ]; then
    npx remotion render src/index.ts Main $f --frames=$a-$b --codec=h264 --crf=18 --image-format=jpeg --jpeg-quality=92 --concurrency=1 --muted $B >> out/render.log 2>&1 || { echo "FAIL chunk $i" >> out/progress.log; exit 1; }
  fi
  echo "file '$PWD/$f'" >> $LIST; echo "chunk $i done $(date) frames $a-$b" >> out/progress.log; i=$((i+1))
done
npx remotion render src/index.ts Main out/audio.aac --codec=aac $B >> out/render.log 2>&1
FF="npx remotion ffmpeg"
$FF -y -f concat -safe 0 -i $LIST -c copy out/video_silent.mp4 >> out/render.log 2>&1
$FF -y -i out/video_silent.mp4 -i out/audio.aac -c:v copy -c:a aac -b:a 192k -shortest out/video.mp4 >> out/render.log 2>&1
node scripts/split.mjs out/video.mp4 /mnt/user-data/outputs/parts >> out/render.log 2>&1
echo "ALL DONE $(date)" >> out/progress.log
