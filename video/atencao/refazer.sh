# sh refazer.sh : with new files in voice/, realigns everything to the voice and renders again
python tools/voice.py && node tools/render.mjs && python tools/score.py && rm -f build/video.mp4 && sh tools/finish.sh
