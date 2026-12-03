# sh tools/sheet.sh t1 t2 ...  -> build/sheet.jpg
rm -f build/still_*.jpg; node tools/render.mjs "$@" && python -c "
import glob;from PIL import Image
fs=sorted(glob.glob('build/still_*.jpg'));W=Image.new('RGB',(6*340,(len(fs)+5)//6*604))
for k,f in enumerate(fs): W.paste(Image.open(f).resize((340,604)),(k%6*340,k//6*604))
W.save('build/sheet.jpg')"
