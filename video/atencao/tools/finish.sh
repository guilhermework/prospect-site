# sh tools/finish.sh -> final files (6 sub-frames averaged per frame = motion blur)
for v in final sem_musica; do n=$(echo $v | tr _ -)
[ -f build/video.mp4 ] && [ build/video.mp4 -nt build/frames/04000.jpg ] || ffmpeg -v error -y -framerate 180 -i build/frames/%05d.jpg -vf "tmix=frames=6,select='eq(mod(n\,6)\,5)',setpts=N/30/TB,noise=alls=3:allf=t,format=yuv420p" -r 30 -c:v libx264 -preset medium -crf 18 -maxrate 14M -bufsize 28M -profile:v high -color_primaries bt709 -color_trc bt709 -colorspace bt709 build/video.mp4
ffmpeg -v error -y -i build/video.mp4 -i build/mix_$v.wav -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart prospect-atencao-$n.mp4; done
