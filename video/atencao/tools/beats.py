import numpy as np, wave, sys
w=wave.open('assets/music/tiktok.wav');SR=44100;x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2).mean(1)/32768
print('dur',len(x)/SR)
for s in range(0,int(len(x)/SR),1): print(f"{s}:{20*np.log10(np.sqrt((x[s*SR:(s+1)*SR]**2).mean())+1e-6):.0f}",end=' ')
print()
H=441;F=2048;n=(len(x)-F)//H;S=np.abs(np.fft.rfft(np.stack([x[i*H:i*H+F] for i in range(n)])*np.hanning(F),axis=1))
o=np.maximum(0,np.diff(np.log1p(50*S),axis=0)).sum(1);o-=np.convolve(o,np.ones(60)/60,'same');o=np.maximum(o,0)
lo=np.maximum(0,np.diff(np.log1p(50*S[:,1:8]),axis=0)).sum(1)
ac=np.correlate(o,o,'full')[len(o)-1:];best=sorted(((ac[int(round(6000/b))]+.5*ac[min(len(ac)-1,int(round(12000/b)))],b) for b in np.arange(60,180,.5)),reverse=True)[:8];print(best)
def grid(sig):
    r=[]
    for b in np.arange(60,180,.1):
        p=6000/b
        for ph in np.arange(0,p,1.0):
            idx=np.arange(ph,len(sig)-1,p).astype(int);r.append((sig[idx].mean()-sig.mean(),b,ph/100))
    return sorted(r,reverse=True)[:6]
print(grid(np.convolve(o,np.ones(3)/3,'same')));print('low',grid(np.convolve(lo,np.ones(3)/3,'same')))
pk=[i for i in range(2,len(lo)-2) if lo[i]==lo[max(0,i-8):i+9].max() and lo[i]>lo.mean()+2.0*lo.std()];print('kicks',[round(i/100+.02,2) for i in pk][:80])
