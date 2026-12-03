# sh tools/patch_segments.sh A0 A1 B0 B1 : re-renders two frame ranges and splices them into build/video_prev.mp4
rm -rf build/frames; FROM=$1 TOF=$2 node tools/render.mjs > build/render.log 2>&1; FROM=$3 TOF=$4 node tools/render.mjs >> build/render.log 2>&1
V="tmix=frames=6,select='eq(mod(n\,6)\,5)',setpts=N/30/TB,noise=alls=3:allf=t,format=yuv420p"
for s in "a $1 $2" "b $3 $4"; do set -- $s; ffmpeg -v error -y -framerate 180 -start_number $(($2*6)) -i build/frames/%05d.jpg -frames:v $(($3-$2)) -vf "$V" -r 30 -c:v libx264 -preset fast -crf 12 build/seg_$1.mp4; done
