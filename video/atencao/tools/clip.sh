# sh tools/clip.sh : slow-motion frames of the supplied clip (only needed if build/clip is gone)
mkdir -p build/src build/clip
ffmpeg -v error -y -ss 4 -t 11 -i assets/lapis-agulha.mov -start_number 120 build/src/%04d.png
ffmpeg -v error -y -start_number 136 -framerate 30 -i build/src/%04d.png -frames:v 820 -vf "minterpolate=fps=120:mi_mode=mci:mc_mode=aobmc:vsbmc=1,hue=h=14:s=1.35,eq=contrast=1.06:gamma=0.97,scale=1080:1920:flags=lanczos,unsharp=5:5:0.6" -q:v 3 -start_number 0 build/clip/%04d.jpg
