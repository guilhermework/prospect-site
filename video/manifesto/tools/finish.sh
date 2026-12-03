#!/bin/sh
# Join the brand's animated logo (9:16 story, logo centred on pure black) to the rendered 16:9 film and mux the mix.
# The logo clip times match LOGO_IN / LOGO_LEN in tools/timeline.py (0.30 s in, 7.20 s long).
set -e
cd "$(dirname "$0")/.."
ffmpeg -v error -y -ss 0.30 -t 7.20 -i assets/brand/prospect_story_assinatura.mp4 \
  -vf "fps=24,crop=1080:608:0:656,scale=1188:-2:flags=lanczos,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black,setsar=1" \
  -an -c:v libx264 -crf 14 -preset slow -pix_fmt yuv420p build/logo16x9.mp4
ffmpeg -v error -y -i build/video.mp4 -i build/logo16x9.mp4 -filter_complex "[0:v][1:v]concat=n=2:v=1:a=0[v]" -map "[v]" \
  -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p build/video_full.mp4
ffmpeg -v error -y -i build/video_full.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -c:a aac -b:a 256k -shortest -movflags +faststart \
  prospect-manifesto-16x9.mp4
echo "prospect-manifesto-16x9.mp4"
