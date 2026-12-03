import * as THREE from 'three'
import {W,H,OR,clamp,P,lerp,outE,outC,inC,inE,io,ioS,lin,back,rng,key} from './util.js'
import {gl,makeCubes,makePhone,makeAds,makeBlocks} from './scenes3d.js'
const FPS=30,DURATION=45
const cv=document.getElementById('c')
let g=cv.getContext('2d')

/* ---------- cues: word times from the narration, with fallbacks ---------- */
let CUES=[]
const cue=(line,word,fb,end,exact)=>{const l=CUES.find(c=>c.line==line);const w=l&&l.words.find(x=>exact?x[0]==word:x[0].startsWith(word));return w?w[end?2:1]:fb}
const CUT=[0,5.3,10,18.95,27.2,36.7,DURATION]
const S4={t1:24.55,t2:25.75}
let T={}
/* ---------- the scenes are drawn in "film" time; NODES stretches it to the real narration and to the beat ---------- */
let NODES=[[0,0],[60,60]],REAL_DURATION=45
const warp=(x,i,o)=>{for(let k=1;k<NODES.length;k++)if(x<=NODES[k][i]||k==NODES.length-1){const a=NODES[k-1],b=NODES[k];return a[o]+(x-a[i])/(b[i]-a[i])*(b[o]-a[o])}}
const toFilm=r=>warp(r,1,0),toReal=f=>warp(f,0,1)
function buildNodes(){
 const r=(l,w,e,x)=>cue(l,w,0,e,x),bt=n=>5.3+n*60/79
 const snap=Math.max(r(3,'completar',1)-.25,18),par=r(4,'parar'),mil=r(4,'milhares'),vis=r(5,'aparece',1,1),conq=r(8,'conquista',1),exp=r(6,'experi'),mar=r(6,'marca'),fim=r(6,'lembrada',1)
 const at=l=>CUES.find(c=>c.line==l).start,s3=at(3)-.3,s5=at(5)-.25
 NODES=[[0,0],[5.3,5.3],[8.3,r(2,'isso',1)-.1],[9.3,Math.max(s3-.85,r(2,'isso',1)+.3)],[10,s3],[12.9,14.0],[17,snap],[18.3,snap+1.25],[18.95,bt(20)],
  [21.45,par],[22.8,mil-.1],[23.47,mil+1.45],[24.55,s5-2.75],[25.75,s5-1.45],[27.2,s5],[29.48,vis],[30.08,vis+.6],[32.69,r(7,'novo',1)+.1],[32.96,r(8,'visib')-.04],[34.4,r(8,'experi')-.06],[35.1,r(8,'conquista')-.06],[35.9,conq+.55],[36.7,conq+1.3],[37.05,conq+1.65],[40.1,exp+.35],[41.1,mar],[45,mar+3.9]]
 REAL_DURATION=Math.ceil((Math.max(mar+4,fim+2.2))*30)/30
 for(let k=1;k<NODES.length;k++)if(NODES[k][1]<=NODES[k-1][1])throw Error('time goes backwards at '+NODES[k])
 for(const l of CUES)for(const w of l.words){w[1]=toFilm(w[1]);w[2]=toFilm(w[2])}
}
function buildTimes(){
 T={w1:cue(2,'por',5.9)-.03,w2:cue(2,'ficou',6.5),w3:cue(2,'olhando',7.4)-.05,w4:cue(2,'isso',8.4,1)+.08,
  halt:clamp(cue(4,'parar',21.35),20.6,22.2),
  falta:clamp(cue(3,'falta',13.6),12.9,14.2),snap:clamp(cue(3,'completar',16.4)+.3,15.8,17.2),
  vista:clamp(cue(5,'aparece',29.8,1,1),29.2,30.2),seat:clamp(cue(6,'experi',39.8)+.35,39.2,40.8),spark:37.05}
 T.w4=clamp(T.w4,8.0,9.1);T.outras=clamp(cue(4,'milhares',23.0),T.halt+.6,23.2)
 T.queremos=clamp(cue(3,'cérebro',15.0),T.falta+1.1,T.snap-1.3);T.b2=Math.min(Math.max(T.falta+1.3,T.queremos-.15),T.snap-1.05)
 T.marca=clamp(cue(6,'marca',41.1),T.seat+.8,42);T.q0=S4.t1-6*.18
 // the clip comes back while the narrator talks about what people want to follow, and is cut again before contact
 T.back=T.vista+.6;T.cut2=clamp(cue(7,"novo",32.5,1)+.12,T.back+2,32.92);T.t5=Math.max(T.cut2+.1,cue(8,"visib",33.05)-.04);T.tx=Math.max(T.t5+.5,cue(8,"experi",33.95)-.06);T.tq=Math.max(T.tx+.25,cue(8,"conquista",34.6)-.06)
}

/* ---------- kinetic type ---------- */
const root=document.getElementById('txt'),lines=[]
// each letter travels on its own: rise + flip + focus + weight
function kt(str,o){const d=document.createElement('div');d.className='t '+o.cls;d.style.cssText=o.css;const chars=[]
 for(const word of str.split(' ')){const w=document.createElement('span');w.className='w';for(const ch of word){const c=document.createElement('span');c.className=ch=='.'&&o.dot!==false?'ch dot':'ch';c.textContent=ch=='.'&&o.dot!==false?'':ch;w.append(c);chars.push(c)}d.append(w)}
 root.append(d);const x={d,chars,...o};lines.push(x);return x}
function drawLine(x,t){const on=t>=x.a-.01&&t<x.b;x.d.style.visibility=on?'visible':'hidden';if(!on)return
 const n=x.chars.length,st=x.st??.028,dur=x.dur??.75,od=x.od??.32
 x.chars.forEach((c,i)=>{const at=x.a+(x.from=='mid'?Math.abs(i-(n-1)/2):i)*st,k=P(t,at,at+dur),e=outE(k)
  const ot=x.b-od-(n-i)*.012,q=x.out?inC(P(t,ot,ot+od)):0
  const y=(1-e)*(x.y??.9)-q*(x.oy??.7),r=(1-e)*(x.rx??-80)+q*70,z=(1-e)*(x.z??-200)+q*(x.oz??0)
  c.style.transform=`translate3d(${(1-e)*(x.x??0)}em,${y}em,${z}px) rotateX(${r}deg) rotateZ(${(1-e)*(x.rz??6)}deg)`
  c.style.opacity=Math.min(1,k*3.5)*(1-q);const bl=(1-e)*9+q*12;c.style.filter=bl>.15?`blur(${bl.toFixed(2)}px)`:'none'
  if(x.wg)c.style.fontVariationSettings=`'wght' ${Math.round(lerp(x.wg[0],x.wg[1],outC(P(t,at,at+dur*1.1))))}`
 })
 const ls=x.track?lerp(x.track[0],x.track[1],P(t,x.a,x.b)):null;if(ls!=null)x.d.style.letterSpacing=ls+'em'
 x.d.style.transform=x.fx?x.fx(t):''}
let L={},half,dot
function setupTexts(){
 // 2 — the last word arrives in half and only closes when the sentence does
 L.a=kt('Por que você',{cls:'sans',css:'left:88px;top:728px;font-size:100px',a:T.w1,b:9.7,wg:[100,620],out:1,od:.2,oy:-.2})
 L.b=kt('ficou tanto tempo',{cls:'sans',css:'left:88px;top:848px;font-size:100px',a:T.w2,b:9.72,wg:[100,620],x:.5,rz:0,out:1,od:.2,oy:-.2})
 half=document.createElement('div');half.className='t serif';half.style.cssText='left:80px;top:955px;font-size:250px;letter-spacing:-.03em';half.innerHTML='<div class="h1">olhando</div><div class="h2">olhando</div><u>?</u><b></b>';root.append(half)
 // 3
 L.c=kt('Curiosidade',{cls:'serif',css:'left:84px;top:1250px;font-size:200px',a:T.snap+.1,b:18.75,st:.035,z:-500,out:1,dot:false})
 L.d=kt('é um poderoso',{cls:'sans',css:'left:92px;top:1448px;font-size:58px;color:#cfcfcf',a:T.snap+.45,b:18.8,st:.018,out:1,wg:[200,480]})
 L.e=kt('gatilho de atenção.',{cls:'sans',css:'left:92px;top:1514px;font-size:92px',a:T.snap+.65,b:18.85,st:.02,out:1,wg:[100,680]})
 // 4
 kt('Não basta',{cls:'sans c',css:'top:790px;font-size:100px',a:S4.t1,b:S4.t2,st:.02,dur:.5,wg:[100,620]})
 kt('aparecer.',{cls:'serif c',css:'top:876px;font-size:236px',a:S4.t1+.14,b:S4.t2,st:.025,dur:.55,from:'mid',z:600,y:0,rx:0})
 kt('É preciso despertar',{cls:'sans c',css:'top:388px;font-size:82px',a:S4.t2+.02,b:27.2,st:.014,dur:.5,wg:[100,580]})
 // 5
 kt('Visibilidade',{cls:'sans',css:'left:88px;top:640px;font-size:116px',a:T.t5,b:36.45,st:.018,dur:.6,wg:[100,540],out:1,oy:1.2})
 kt('chama.',{cls:'sans',css:'left:88px;top:760px;font-size:116px;color:#8d8d8d',a:T.t5+.42,b:36.45,st:.025,dur:.6,wg:[100,540],out:1,oy:1.2,dot:false})
 kt('Experiência',{cls:'serif',css:'left:78px;top:940px;font-size:196px',a:T.tx,b:36.5,st:.028,dur:.8,z:-600,out:1,oy:1})
 L.q=kt('conquista.',{cls:'serif',css:'left:78px;top:1114px;font-size:228px',a:T.tq,b:36.55,st:.032,dur:.85,z:500,y:0,rx:0,out:1,oy:.8})
 // 6
 kt('Sua estrela brilhando como nunca antes.',{cls:'sans c',css:'top:1066px;font-size:45px;color:#bdbdbd;letter-spacing:.005em',a:T.marca+1.1,b:99,st:.016,dur:.9,y:.5,rx:-40,rz:0,z:0,wg:[150,430],dot:false})
 dot=document.createElement('div');dot.id='dot';root.append(dot)
}
const rectOf=el=>{const r=el.getBoundingClientRect(),p=root.getBoundingClientRect();return[r.left+r.width/2-p.left,r.top+r.height/2-p.top,r.width/2]}
function setDot(x,y,r,color,op=1,glow=0){dot.style.cssText=`display:${r>0&&op>0?'block':'none'};left:${x-r}px;top:${y-r}px;width:${2*r}px;height:${2*r}px;background:${color};opacity:${op};box-shadow:${glow?`0 0 ${glow}px ${glow/3}px ${color}`:'none'}`}
let dotB=null
const QX=46,QY=.797
function drawText(t){
 for(const x of lines)drawLine(x,t)
 const on=t>=T.w3&&t<9.95;half.style.visibility=on?'visible':'hidden'
 if(on){const h1=half.querySelector('.h1'),h2=half.querySelector('.h2'),b=half.querySelector('b'),k=outE(P(t,T.w3,T.w3+.6)),d=outE(P(t,T.w4,T.w4+.5)),o=inC(P(t,9.5,9.75))
  const sh=t<T.w4?(1-d)*Math.sin(t*38)*1.2*P(t,T.w3+.5,T.w4):0
  h1.style.clipPath=`inset(${lerp(56,-20,k)}% -10% 44% -10%)`;h1.style.transform=`translateX(${sh}px)`
  h2.style.clipPath=`inset(55.9% -10% ${lerp(44,-30,d)}% -10%)`;h2.style.transform=`translateX(${(1-d)*90}px)`
  const u=half.querySelector('u'),uk=back(P(t,T.w4+.02,T.w4+.42));u.style.opacity=t>T.w4+.02?1:0;u.style.transform=`translateY(${(1-uk)*-.5}em) rotate(${(1-uk)*30}deg)`
  b.style.transformOrigin=d>0?'right':'left';b.style.transform=`scaleX(${d>0?1-d:k})`;half.style.opacity=1-o;half.style.filter=o?`blur(${o*14}px)`:'none'}
 // the orange full stop is the thread: it closes a sentence, then becomes the next scene
 if(t>=T.w4+.12&&t<10.5){const k=back(P(t,T.w4+.12,T.w4+.5)),gr=inE(P(t,9.35,10)),bx=half.offsetLeft+half.offsetWidth+QX,by=half.offsetTop+half.offsetHeight*QY
  setDot(lerp(bx,540,io(P(t,9.3,9.95))),lerp(by,960,io(P(t,9.3,9.95))),15*k*(1+.12*Math.sin((t-T.w4)*9)*(t>T.w4+.5))+1250*gr,OR,1-P(t,10.0,10.3))}
 else if(t>=35.9&&t<T.spark+.5){const el=L.q.chars.at(-1);if(!dotB)dotB=rectOf(el);el.style.visibility=t>=35.95?'hidden':''
  const k=io(P(t,36.1,T.spark-.05)),x=lerp(dotB[0],540,k),y=lerp(dotB[1],900,k)-Math.sin(k*Math.PI)*120
  const c=OR
  setDot(x,y,lerp(dotB[2],9,k),c,1-P(t,T.spark+.1,T.spark+.3),0)}
 else{setDot(0,0,0,OR,0);if(L.q)L.q.chars.at(-1).style.visibility=''}
}

/* ---------- images ---------- */
const IM={}
const load=(k,src)=>new Promise((r,j)=>{const i=new Image;i.onload=()=>{IM[k]=i;r()};i.onerror=j;i.src=src})
const clipCache=new Map()
async function clip(n){n=clamp(Math.round(n),0,815);if(!clipCache.has(n)){const i=new Image;i.src=`build/clip/${String(n).padStart(4,'0')}.jpg`;await i.decode();clipCache.set(n,i);if(clipCache.size>6)clipCache.delete(clipCache.keys().next().value)}return clipCache.get(n)}
function cover(x,im,a,b,w,h,fx=.5,fy=.5,z=1){const s=Math.max(w/im.width,h/im.height)*z,sw=w/s,sh=h/s;x.drawImage(im,(im.width-sw)*fx,(im.height-sh)*fy,sw,sh,a,b,w,h)}
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
function fade(x0,y0,x1,y1,stops){const q=g.createLinearGradient(x0,y0,x1,y1);stops.forEach(([p,a])=>q.addColorStop(p,`rgba(0,0,0,${a})`));g.fillStyle=q;g.fillRect(0,0,W,H)}


/* ---------- 1 + 5b: the supplied clip, clean, never reaching contact. clip index = (source frame - 136) * 4 ---------- */
function clipFrame(im,scale,cx,cy,ox,oy){g.save();g.translate(cx,cy);g.scale(scale,scale);g.drawImage(im,-ox,-oy,W,H);g.restore()}
function corner(x0,x1,y){const q=g.createLinearGradient(x0,0,x1,0);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(x0,y,W-x0,H-y)}
async function scene1(t){
 const src=key(t,[[0,143],[5.3,241.2,lin]]) // 242 is one breath before contact
 clipFrame(await clip((src-136)*4),1.06+.16*ioS(P(t,0,5.3)),540,1130,540,1130);corner(748,766,1340)
}
async function scene5b(t){
 const src=key(t,[[T.back,222],[T.cut2,241.6,lin]]),z=key(t,[[T.back,1.5],[T.cut2,2.15]])
 clipFrame(await clip((src-136)*4),z,540,960,520,1140)
 corner(lerp(860,930,P(t,T.back,T.cut2)),lerp(885,955,P(t,T.back,T.cut2)),1200)
 fade(0,1500,0,1920,[[0,0],[1,.85]])
 g.fillStyle='#000';g.globalAlpha=1-ioS(P(t,T.back,T.back+.5));g.fillRect(0,0,W,H);g.globalAlpha=1
}
let R3,R4,R5,R6
const blit=()=>g.drawImage(gl.domElement,0,0,W,H)
function scene3(t){R3(t);blit();const f=ioS(P(t,12.9,14))*(1-P(t,18.5,18.95));if(f>0)fade(0,1080,0,1330,[[0,0],[1,.94*f]])}

/* ---------- 4 wall of pieces + magnifier ---------- */
function tx(x,s,f,a,b,col='#fff',al='left',ls='0px'){x.font=f;x.fillStyle=col;x.textAlign=al;x.letterSpacing=ls;x.textBaseline='alphabetic';x.fillText(s,a,b)}
const CARD={
 poster:(x,w,h)=>{cover(x,IM['fashion-1'],0,0,w,h,.45,.2);tx(x,'INVERNO','114px Anton',w/2,h-70,'#fff','center');tx(x,'COLEÇÃO 01','500 18px Archivo',w/2,h-30,OR,'center','5px')},
 site:(x,w,h)=>{x.fillStyle='#0d0d0d';x.fillRect(0,0,w,h);cover(x,IM['arch-1'],0,34,w,h-34);for(let i=0;i<3;i++){x.fillStyle=i?'#555':OR;x.beginPath();x.arc(20+i*18,17,5,0,7);x.fill()}const q=x.createLinearGradient(0,h*.5,0,h);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.85)');x.fillStyle=q;x.fillRect(0,0,w,h);tx(x,'Habitar o silêncio','44px Italiana',24,h-28);tx(x,'projetos   estúdio   contato','400 13px Archivo',w-24,62,'#ddd','right')},
 video:(x,w,h)=>{cover(x,IM['auto-2'],0,0,w,h);x.fillStyle='rgba(255,255,255,.95)';x.beginPath();x.arc(w/2,h/2,38,0,7);x.fill();x.fillStyle='#000';x.beginPath();x.moveTo(w/2-11,h/2-17);x.lineTo(w/2+19,h/2);x.lineTo(w/2-11,h/2+17);x.fill();x.fillStyle='rgba(255,255,255,.35)';x.fillRect(22,h-26,w-44,4);x.fillStyle=OR;x.fillRect(22,h-26,(w-44)*.4,4)},
 story:(x,w,h)=>{cover(x,IM['clinic-2'],0,0,w,h,.6,.2);for(let i=0;i<4;i++){x.fillStyle=i<2?'#fff':'rgba(255,255,255,.35)';x.fillRect(18+i*(w-30)/4,18,(w-30)/4-8,4)}const q=x.createLinearGradient(0,h*.55,0,h);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.85)');x.fillStyle=q;x.fillRect(0,0,w,h);tx(x,'pele,','italic 80px Bodoni',28,h-136);tx(x,'sem filtro','italic 80px Bodoni',28,h-56)},
 print:(x,w,h)=>{x.fillStyle='#efece6';x.fillRect(0,0,w,h);cover(x,IM['food-1'],24,24,w-48,h-150,.45,.5);tx(x,'O prato','italic 62px Serif',24,h-62,'#111');tx(x,'é só o começo.','italic 40px Serif',26,h-22,OR)},
 site2:(x,w,h)=>{cover(x,IM['estate-2'],0,0,w,h);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,0,w,h);tx(x,'CASA 12','42px Michroma',w/2,h/2,'#fff','center');x.strokeStyle='#fff';x.lineWidth=1.5;rr(x,w/2-80,h/2+28,160,42,21);x.stroke();tx(x,'visitar','500 18px Archivo',w/2,h/2+55,'#fff','center')},
 gym:(x,w,h)=>{cover(x,IM['fitness-2'],0,0,w,h,.5,.5,1.25);tx(x,'MAIS','150px Anton',22,160);tx(x,'UMA.','150px Anton',w-22,h-34,OR,'right')},
 barber:(x,w,h)=>{cover(x,IM['barber-1'],0,0,w,h,.2,.3);tx(x,'N.º 7','italic 92px Serif',24,h-36);tx(x,'BARBEARIA','600 17px Archivo',w-24,40,'#fff','right','4px')},
 hero:(x,w,h)=>{x.fillStyle='#050505';x.fillRect(0,0,w,h);cover(x,IM.hero,0,0,w,h)},
 tower:(x,w,h)=>{x.fillStyle=OR;x.fillRect(0,0,w,h);x.globalCompositeOperation='multiply';cover(x,IM['arch-2'],0,0,w,h);x.globalCompositeOperation='source-over';tx(x,'ALTO','700 92px Archivo',24,104,'#000','left','-4px')},
 reel:(x,w,h)=>{cover(x,IM['fashion-2'],0,0,w,h,.62,.2);tx(x,'olhe de novo','italic 70px Serif',w/2,h-60,'#fff','center')},
 ooh:(x,w,h)=>{cover(x,IM.ads,0,0,w,h,.3,.4)},
}
function lens(x,y,R,paint,zoom){
 g.save();g.translate(x,y);g.rotate(Math.PI*.25) // handle
 const hg=g.createLinearGradient(0,-26,0,26);hg.addColorStop(0,'#555');hg.addColorStop(.3,'#1c1c1c');hg.addColorStop(.75,'#0a0a0a');hg.addColorStop(1,'#333')
 const ng=g.createLinearGradient(0,-15,0,15);ng.addColorStop(0,'#fff');ng.addColorStop(.5,'#777');ng.addColorStop(1,'#222')
 g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=50;g.shadowOffsetY=20
 g.fillStyle=ng;g.fillRect(R,-14,74,28);g.fillStyle=hg;rr(g,R+58,-26,300,52,26);g.fill();g.shadowBlur=0;g.shadowOffsetY=0;g.fillStyle=OR;g.fillRect(R+82,-26,6,52);g.restore()
 // glass: paint magnified into a buffer, then remap pixels for a smooth barrel bulge
 const D=2*R,A=Object.assign(document.createElement('canvas'),{width:D,height:D}),main=g
 g=A.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,D,D);g.translate(R,R);g.scale(zoom,zoom);g.translate(-x,-y);paint()
 const I=g.getImageData(0,0,D,D),O=g.createImageData(D,D),sd=I.data,od=O.data;g=main
 for(let py=0;py<D;py++)for(let px=0;px<D;px++){const dx=(px-R)/R,dy=(py-R)/R,r2=dx*dx+dy*dy;if(r2>1)continue
  const m=(.86+.14*r2*r2),u=clamp(R+dx*m*R,0,D-2),v=clamp(R+dy*m*R,0,D-2),u0=u|0,v0=v|0,a=u-u0,b=v-v0,o=(py*D+px)*4,p=(v0*D+u0)*4
  for(let c=0;c<3;c++)od[o+c]=(sd[p+c]*(1-a)+sd[p+4+c]*a)*(1-b)+(sd[p+D*4+c]*(1-a)+sd[p+D*4+4+c]*a)*b
  od[o+3]=255}
 A.getContext('2d').putImageData(O,0,0)
 g.save();g.beginPath();g.arc(x,y,R,0,7);g.clip();g.drawImage(A,x-R,y-R)
 let q=g.createRadialGradient(x,y,R*.72,x,y,R);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.62)');g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R)
 q=g.createLinearGradient(x-R,y-R,x,y);q.addColorStop(.15,'rgba(255,255,255,.20)');q.addColorStop(.6,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.ellipse(x-R*.28,y-R*.42,R*.62,R*.42,-.7,0,7);g.fill()
 g.restore()
 const c=g.createConicGradient(-.6,x,y);[[0,'#fff'],[.12,'#6b6b6b'],[.3,'#1d1d1d'],[.45,'#9a9a9a'],[.55,'#f5f5f5'],[.68,'#444'],[.85,'#111'],[1,'#fff']].forEach(s=>c.addColorStop(...s))
 g.lineWidth=20;g.strokeStyle=c;g.beginPath();g.arc(x,y,R+6,0,7);g.stroke();g.lineWidth=2;g.strokeStyle='rgba(0,0,0,.8)';g.beginPath();g.arc(x,y,R-4,0,7);g.stroke()
}
const QUICK=['poster','site','video','story','gym','tower']
const QSIZE={poster:[920,1340],site:[960,700],video:[960,560],story:[860,1500],gym:[920,1120],tower:[860,1240]}
function scene4(t){
 if(t<T.q0){
  R4(t);const h=T.halt+.12,arr=io(P(t,h-.15,h+.5)),off=io(P(t,T.outras-.3,T.outras+.4))
  const dim=arr*(1-io(P(t,T.outras-.3,T.outras+.2)))
  g.save();if(dim>.01)g.filter=`blur(${(5*dim).toFixed(2)}px) brightness(${lerp(1,.3,dim)})`;blit();g.restore()
  fade(0,0,0,H,[[0,.7],[.2,0],[.8,0],[1,.8]])
  if(arr>0&&off<1){const lx=lerp(1700,540,arr)+off*1300+10*Math.sin(t*1.7),ly=lerp(1650,745,arr)+off*500+8*Math.cos(t*1.3),R=330
   lens(lx,ly,R,()=>g.drawImage(gl.domElement,0,0,W,H),1.5)}
 }else if(t<S4.t1){
  const i=Math.min(QUICK.length-1,Math.floor((t-T.q0)/.18)),k=(t-T.q0-i*.18)/.18,n=QUICK[i],[w,h]=QSIZE[n],f=w/400
  g.save();g.translate(540,960);const z=1.12-.12*outC(k)-.015*k;g.rotate((i%2?1:-1)*.03*(1-outC(k)));g.scale(z*f,z*f);g.translate(-200,-h/f/2);rr(g,0,0,400,h/f,6);g.clip();CARD[n](g,400,h/f);g.restore();g.letterSpacing='0px'
 }else if(t>=S4.t2){
  const k=outE(P(t,S4.t2+.1,S4.t2+.8))
  const word=()=>{g.font='italic 190px Serif';g.letterSpacing='-4px';g.textAlign='center';g.textBaseline='middle';g.fillStyle=OR;g.fillText('interesse.',540,1000)}
  if(t>S4.t2+.05){g.save();g.globalAlpha=.2;g.filter='blur(5px)';word();g.restore()}
  lens(lerp(1500,540,k)+6*Math.sin(t*1.3),lerp(1280,1000,k),430,word,lerp(1.5,1.1,k))
 }
}

/* ---------- 5 ---------- */
const ADS=[['50%','OFF'],['COMPRE','JÁ!'],['OFERTA','IMPERDÍVEL'],['SÓ','HOJE!!!'],['CLIQUE','AQUI'],['PROMO','ÇÃO'],['ÚLTIMAS','UNIDADES'],['FRETE','GRÁTIS'],['NÃO','PERCA'],['QUALIDADE','E PREÇO BAIXO']]
function paintAd(x,w,h,k,v){const bg=['#e9e9e9','#9a9a9a','#262626','#cfcfcf'][v],fg=['#111','#fff','#f2f2f2','#222'][v]
 x.fillStyle=bg;x.fillRect(0,0,w,h);const [p,q]=ADS[k];x.strokeStyle=fg;x.lineWidth=5;x.strokeRect(14,14,w-28,h-28);x.translate(w/2,h/2)
 x.letterSpacing='-3px';x.textBaseline='alphabetic';x.textAlign='center';x.fillStyle=fg
 const fit=(s,m,f)=>{do{x.font=`900 ${f}px Archivo`;f-=4}while(x.measureText(s).width>m&&f>20)}
 fit(p,w-200,140);x.fillText(p,0,-36);fit(q,w-80,120);x.fillText(q,0,82)
 rr(x,-130,112,260,62,10);x.fill();x.fillStyle=bg;x.font='800 28px Archivo';x.letterSpacing='1px';x.fillText('SAIBA MAIS',0,153)
 x.fillStyle=fg;x.translate(w/2-86,-h/2+86);x.beginPath();for(let i=0;i<28;i++){const R=i%2?48:64,an=i/28*Math.PI*2;x.lineTo(Math.cos(an)*R,Math.sin(an)*R)}x.fill();x.fillStyle=bg;x.font='900 28px Archivo';x.rotate(.2);x.fillText('-50%',0,10)}
async function scene5(t){
 if(t<T.vista+.42){R5(t);blit()
  // everything is sucked into one point of light, which goes out
  const k=P(t,T.vista+.12,T.vista+.42);if(k>0){const a=Math.sin(Math.min(1,k*1.15)*Math.PI),r=lerp(10,150,a);const q=g.createRadialGradient(540,960,0,540,960,r);q.addColorStop(0,`rgba(255,255,255,${a})`);q.addColorStop(.25,`rgba(255,225,205,${a*.6})`);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(300,700,480,520)}
 }else if(t>=T.back&&t<T.cut2)await scene5b(t)
}

/* ---------- 6 signature ---------- */
const polyPath=p=>{const q=new Path2D;p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();return q}
const body=polyPath(MARK_BODY),tip=polyPath(MARK_TIP),wordP=new Path2D(WORD_PATH)
const plen=MARK_BODY.reduce((s,p,i)=>{const q=MARK_BODY[(i+1)%MARK_BODY.length];return s+Math.hypot(p[0]-q[0],p[1]-q[1])},0)
const BIG=2.4
function scene6(t){
 const X=540,Y=900,seat=T.seat
 const punch=t>seat?1+.06*Math.exp(-(t-seat)*7):1
 const mv=io(P(t,T.marca-.1,T.marca+.95)),s0=lerp(BIG,.85,mv)*punch,mx=lerp(X-117*BIG*punch,(W-1012*.85)/2,mv),my=lerp(Y-127*BIG*punch,Y-127*.85,mv),s=s0
 if(t>T.spark-.1&&t<seat+.7){R6(t);blit()}
 // the blocks close their gaps into the exact official mark
 const a2=ioS(P(t,seat+.1,seat+.38));if(a2>0){g.save();g.fillStyle=`rgba(0,0,0,${a2})`;if(t>seat+.4)g.fillRect(0,0,W,H);g.globalAlpha=a2;g.translate(mx,my);g.scale(s,s);g.fillStyle='#fff';g.fill(body);g.fill(tip);g.restore()}
 const wk=io(P(t,T.marca+.25,T.marca+1.15))
 if(wk>0){g.save();g.beginPath();g.rect(mx+244*s,my,(1012-244)*s*wk,254*s);g.clip();g.translate(mx+252*s,my+60*s);g.scale(s,s);g.translate(-(1-wk)*60,0);g.fillStyle='#fff';g.fill(wordP,'evenodd');g.restore()}
}

/* ---------- driver ---------- */
async function seek(t){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';g.letterSpacing='0px';g.fillStyle='#000';g.fillRect(0,0,W,H)
 const s=CUT.findIndex((c,i)=>t>=c&&t<(CUT[i+1]??99))
 if(s==0)await scene1(t);else if(s==2)scene3(t);else if(s==3)scene4(t);else if(s==4)await scene5(t);else if(s>=5||s<0)scene6(t)
 drawText(t)}
window.seek=r=>seek(toFilm(r))
window.ready=(async()=>{
 CUES=await fetch('build/cues.json').then(r=>r.json()).catch(()=>[])
 const names=['arch-1','arch-2','auto-2','barber-1','clinic-2','estate-2','fashion-1','fashion-2','fitness-2','food-1','ads']
 await Promise.all([...names.map(n=>load(n,`assets/img/${n}.webp`)),load('hero','assets/img/site_hero_2x.png'),...['500 20px Archivo','900 20px Archivo','italic 20px Serif','20px Anton','italic 20px Bodoni','20px Italiana','20px Michroma'].map(f=>document.fonts.load(f,'Áçãé A'))])
 buildNodes();buildTimes();R3=makeCubes(T,CARD);R4=makePhone(T,CARD);R5=makeAds(T,paintAd);R6=makeBlocks(T,BIG);setupTexts()
 for(const [f,t] of[[R3,16],[R4,21],[R5,29],[R6,40]])f(t)
 const a=T.falta-.25
 window.TIMES={T,CUT,S4,DURATION:REAL_DURATION,NODES,FPS,ads:R5.times,bumps:[a+.8,T.b2],quick:QUICK.map((_,i)=>T.q0+i*.18),words2:[T.w1,T.w2,T.w3,T.w4],squares:R3.popTimes,flip:R3.FL,flicks:R4.flicks,stop:R4.stop,blocks:R6.beats}
 drawText(35.85);await seek(35.85);dotB=rectOf(L.q.chars.at(-1));await seek(0)})()
if(location.hash=='#play')ready.then(()=>{const t0=performance.now();(async function f(){await window.seek(((performance.now()-t0)/1000)%REAL_DURATION);requestAnimationFrame(f)})()})
