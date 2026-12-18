// Klotzwelt 2.0 – Überleben, Höhlen, Erze, Herstellen, Monster und Tiere. Alles selbst gezeichnet, ohne fremde Texturen.
const cv=$('c'),gl=cv.getContext('webgl');
if(matchMedia('(pointer:coarse) and (orientation:portrait)').matches){cv.width=600;cv.height=700}
const W=96,H=48,D=96,C=16,SEA=13,NC=W/C;
const world=new Uint8Array(W*H*D),topY=new Int16Array(W*D);
const ix=(x,y,z)=>x+W*(z+D*y);
// ---------- Blöcke und Gegenstände ----------
// Block: Name, [oben,seite,unten], Härte, nötige Werkzeugstufe (-1 keine), Drop, Flags (c=durchsichtig, w=Wasser, v=Lava, l=leuchtet)
const T=(n,t,h,need,drop,f='')=>({n,t,h,need,drop,f});
const B=[null,T('Gras',[0,1,2],.6,-1,2),T('Erde',[2,2,2],.5,-1,2),T('Stein',[3,3,3],1.5,0,11),T('Holz',[5,4,5],2,-1,4),T('Laub',[6,6,6],.2,-1,0,'c'),T('Sand',[7,7,7],.5,-1,6),T('Bretter',[8,8,8],2,-1,7),T('Ziegel',[9,9,9],2,0,8),T('Glas',[10,10,10],.3,-1,0,'c'),T('Wasser',[11,11,11],0,-1,0,'cw'),
 T('Bruchstein',[12,12,12],2,0,11),T('Kohleerz',[13,13,13],3,0,33),T('Eisenerz',[14,14,14],3,1,13),T('Golderz',[15,15,15],3,2,14),T('Diamanterz',[16,16,16],3,2,36),T('Grundgestein',[17,17,17],-1,99,0),
 T('Schnee',[18,25,2],.2,-1,17),T('Kaktus',[20,19,20],.4,-1,18),T('Werkbank',[21,22,8],2.5,-1,19),T('Laterne',[23,23,23],.1,-1,20,'l'),T('Lava',[24,24,24],0,-1,0,'cv')];
const WATER=10,LAVA=21,BENCH=19,LANT=20,GLASS=9,LEAF=5;
const TOOLS={39:['Holzspitzhacke','p',0],40:['Steinspitzhacke','p',1],41:['Eisenspitzhacke','p',2],42:['Diamantspitzhacke','p',3],43:['Holzschwert','s',0],44:['Steinschwert','s',1],45:['Eisenschwert','s',2],46:['Diamantschwert','s',3]};
const DUR=[60,132,251,1562],SPD=[2,4,6,8],DMG=[4,5,6,7];
const ITEM={32:'Stock',33:'Kohle',34:'Eisenbarren',35:'Goldbarren',36:'Diamant',37:'Fleisch',38:'Apfel'};
const nameOf=id=>B[id]?B[id].n:TOOLS[id]?TOOLS[id][0]:ITEM[id]||'?';
const isBlock=id=>!!B[id]&&!(B[id].f.includes('w')||B[id].f.includes('v'));
const clearB=t=>t==0||B[t].f.includes('c');
const liquid=t=>t==WATER||t==LAVA;
// Rezepte: [Ergebnis, Anzahl, [[Zutat,Anzahl],...], braucht Werkbank]
const RE=[[7,4,[[4,1]],0],[32,4,[[7,2]],0],[BENCH,1,[[7,4]],0],[LANT,4,[[33,1],[32,1]],0],[34,1,[[13,1],[33,1]],0],[35,1,[[14,1],[33,1]],0],[3,1,[[11,1],[33,1]],0],[8,2,[[11,2],[6,1]],0],[9,2,[[6,2],[33,1]],0],
 [39,1,[[7,3],[32,2]],1],[40,1,[[11,3],[32,2]],1],[41,1,[[34,3],[32,2]],1],[42,1,[[36,3],[32,2]],1],[43,1,[[7,2],[32,1]],1],[44,1,[[11,2],[32,1]],1],[45,1,[[34,2],[32,1]],1],[46,1,[[36,2],[32,1]],1]];
// ---------- Texturen (selbst gezeichnet, 8×8 Kacheln à 16 Pixel) ----------
const atlas=document.createElement('canvas');atlas.width=atlas.height=128;const ag=atlas.getContext('2d');
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
function tex(i,fn){for(let x=0;x<16;x++)for(let y=0;y<16;y++){const c=fn(x,y,rnd());if(!c)continue;ag.fillStyle=`rgb(${c.map(Math.round)})`;ag.fillRect(i%8*16+x,(i>>3)*16+y,1,1)}}
const shade=(c,r,s=.25)=>c.map(v=>v*(1-s/2+r*s));
const GR=[98,178,74],DI=[140,98,60],ST=[138,142,152];
tex(0,(x,y,r)=>shade(GR,r));tex(1,(x,y,r)=>y<3+(x*7%3)?shade(GR,r):shade(DI,r));tex(2,(x,y,r)=>shade(DI,r));tex(3,(x,y,r)=>shade(ST,r,.2));
tex(4,(x,y,r)=>shade(x%4?[122,88,48]:[88,62,34],r));tex(5,(x,y,r)=>shade(Math.max(Math.abs(x-7.5),Math.abs(y-7.5))%3<1?[120,86,46]:[184,142,86],r,.1));
tex(6,(x,y,r)=>r<.12?null:shade([48,122,56],r,.5));tex(7,(x,y,r)=>shade([224,206,146],r,.12));
tex(8,(x,y,r)=>shade(y%4==3||(x==(y>>2)*5%16)?[116,84,46]:[188,146,88],r,.1));tex(9,(x,y,r)=>y%4==3||(x+(y>>2&1)*4)%8==7?[196,190,182]:shade([170,70,56],r,.15));
tex(10,(x,y)=>x==0||y==0||x==15||y==15||(x==y&&x>2&&x<7)?[220,244,255]:null);tex(11,(x,y,r)=>shade([52,110,214],r,.12));
tex(12,(x,y,r)=>(x+(y>>2&1)*3)%6==0||y%5==0?shade([88,92,102],r,.2):shade([142,146,156],r,.3));
const ore=(i,col)=>tex(i,(x,y,r)=>{const b=shade(ST,r,.2),h=(x*7+y*13)%11;return(h<2||(x*3+y*5)%17==0)&&x>1&&x<14&&y>1&&y<14?shade(col,r,.2):b});
ore(13,[34,34,40]);ore(14,[216,170,130]);ore(15,[250,210,60]);ore(16,[80,230,240]);
tex(17,(x,y,r)=>shade([46,46,52],r,.7));tex(18,(x,y,r)=>shade([240,246,252],r,.08));
tex(19,(x,y,r)=>x%5==2?shade([34,110,46],r,.15):(y%4==1&&x%5==0)?[220,230,200]:shade([54,146,62],r,.15));tex(20,(x,y,r)=>Math.max(Math.abs(x-7.5),Math.abs(y-7.5))>5.5?shade([34,110,46],r):shade([70,170,76],r,.1));
tex(21,(x,y,r)=>x%5==0||y%5==0?shade([96,64,34],r,.1):shade([196,154,92],r,.1));tex(22,(x,y,r)=>y<4?shade([96,64,34],r,.1):(x>3&&x<7&&y>6&&y<13)||(x>9&&x<13&&y>5&&y<10)?[90,96,108]:shade([188,146,88],r,.1));
tex(23,(x,y,r)=>x<2||y<2||x>13||y>13?[70,60,40]:shade([255,220,110],r,.15));tex(24,(x,y,r)=>shade(r>.65?[255,200,60]:[230,90,20],r,.3));
tex(25,(x,y,r)=>y<4+(x*5%3)?shade([240,246,252],r,.08):shade(DI,r));
// Symbole für Gegenstände (16×16), selbst gezeichnet
function icon(id,size=28){const c=document.createElement('canvas');c.width=c.height=16;c.style.cssText=`width:${size}px;height:${size}px;image-rendering:pixelated;display:block`;const g=c.getContext('2d'),R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 if(B[id]){const t=B[id].t[1];g.drawImage(atlas,t%8*16,(t>>3)*16,16,16,0,0,16,16);return c}
 const dg=(col,pts)=>pts.forEach(([x,y])=>R(x,y,2,2,col));
 if(id==32)for(let i=0;i<10;i++)R(3+i,12-i,2,2,'#8d6e3f');
 else if(id==33){R(4,5,8,7,'#25252b');R(5,4,6,2,'#3a3a44');R(6,7,2,2,'#4d4d58')}
 else if(id==34||id==35){const col=id==34?['#d8d8dc','#a9a9b0']:['#ffd84a','#d3a520'];R(2,6,12,6,col[1]);R(3,5,10,3,col[0])}
 else if(id==36){R(6,2,4,2,'#9ff');R(4,4,8,3,'#4de6f0');R(5,7,6,3,'#27b8c4');R(7,10,2,3,'#1a8f9c')}
 else if(id==37){R(3,6,10,6,'#e56a78');R(4,5,6,2,'#f08a96');R(10,8,4,3,'#f5e6d3')}
 else if(id==38){R(4,5,8,8,'#d9332b');R(5,4,6,2,'#e8473d');R(7,2,2,3,'#6d4c2a');R(8,3,3,2,'#4caf50')}
 else if(TOOLS[id]){const t=TOOLS[id],col=['#a1783d','#9a9fa8','#e4e6ea','#4de6f0'][t[2]];
  if(t[1]=='p'){for(let i=0;i<10;i++)R(3+i,13-i,2,2,'#7a5a2f');R(3,3,10,2,col);R(2,4,2,3,col);R(12,4,2,3,col)}
  else{for(let i=0;i<9;i++)R(4+i,11-i,2,2,col);R(2,10,5,2,'#6d4c2a');R(3,12,2,3,'#6d4c2a')}}
 return c}
// ---------- Zufall und Rauschen (Welt entsteht aus einer Zahl, gespeichert werden nur Änderungen) ----------
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(x,y,z,s)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(z|0,1440662683)+Math.imul(s|0,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const sm=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
function n3(x,y,z,s){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),fx=sm(x-X),fy=sm(y-Y),fz=sm(z-Z),h=(i,j,k)=>hash(X+i,Y+j,Z+k,s);
 return lerp(lerp(lerp(h(0,0,0),h(1,0,0),fx),lerp(h(0,1,0),h(1,1,0),fx),fy),lerp(lerp(h(0,0,1),h(1,0,1),fx),lerp(h(0,1,1),h(1,1,1),fx),fy),fz)}
const fbm=(x,z,s,o=4)=>{let a=1,f=1,sum=0,n=0;for(let i=0;i<o;i++){sum+=a*n3(x*f,0,z*f,s+i*17);n+=a;a/=2;f*=2}return sum/n};
const inside=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<W&&y<H&&z<D;
const get=(x,y,z)=>inside(x,y,z)?world[ix(x,y,z)]:0;
let genning=false,seed=1,diff=new Map(),lanterns=new Set();
const blocks=t=>t!=0&&!clearB(t)||t==LEAF;
function setTop(x,z){let y=H-1;while(y>=0){const t=world[ix(x,y,z)];if(t&&t!=GLASS&&!liquid(t))break;y--}topY[x+z*W]=y}
function put(x,y,z,v){if(!inside(x,y,z))return;const i=ix(x,y,z),old=world[i];world[i]=v;if(!genning){diff.set(i,v);setTop(x,z)}
 if(v==LANT)lanterns.add(i);else if(old==LANT)lanterns.delete(i)}
function generate(sed){seed=sed;genning=true;world.fill(0);lanterns.clear();const R=rng(seed);
 for(let x=0;x<W;x++)for(let z=0;z<D;z++){
  const m=Math.max(0,fbm(x*.006,z*.006,seed+9,3)-.55)*70;let h=Math.floor(16+(fbm(x*.011,z*.011,seed)-.45)*38+m);h=Math.max(3,Math.min(H-8,h));
  const temp=fbm(x*.008,z*.008,seed+31,3),desert=temp>.6&&h<=SEA+7,snowy=!desert&&(temp<.36||h>30),beach=h<=SEA+1;
  for(let y=0;y<=h;y++){let t=3;if(y==0)t=16;else if(y==h)t=beach||desert?6:snowy?17:1;else if(y>h-(desert||beach?4:3))t=beach||desert?6:2;
   if(y>1&&y<h-3){const c1=n3(x*.07,y*.1,z*.07,seed+5),c2=n3(x*.07+50,y*.1,z*.07+50,seed+6);
    if((Math.abs(c1-.5)<.045&&Math.abs(c2-.5)<.045)||n3(x*.04,y*.06,z*.04,seed+8)>.74){t=y<=8?LAVA:0}
    else if(y<h-1){if(n3(x*.25,y*.25,z*.25,seed+40)>.8)t=12;else if(y<30&&n3(x*.3,y*.3,z*.3,seed+41)>.84)t=13;else if(y<15&&n3(x*.3,y*.3,z*.3,seed+42)>.88)t=14;else if(y<10&&n3(x*.3,y*.3,z*.3,seed+43)>.89)t=15}}
   world[ix(x,y,z)]=t}
  for(let y=h+1;y<=SEA;y++)world[ix(x,y,z)]=WATER;
  if(h>SEA+1){const r=hash(x,z,0,seed+7);
   if(desert&&r<.012){const k=1+(hash(x,z,1,seed)*3|0);for(let y=1;y<=k;y++)world[ix(x,h+y,z)]=18}
   else if(!desert&&r<(snowy?.004:.014)&&x>3&&z>3&&x<W-4&&z<D-4){const k=4+(hash(x,z,2,seed)*3|0);
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=k-2;c<=k+1;c++)if(Math.abs(a)+Math.abs(b)+Math.max(0,c-k)*1.5<=3.2&&!world[ix(x+a,h+c,z+b)])world[ix(x+a,h+c,z+b)]=LEAF;
    for(let y=1;y<=k;y++)world[ix(x,h+y,z)]=4}}}
 genning=false;for(let x=0;x<W;x++)for(let z=0;z<D;z++)setTop(x,z)}
// ---------- Grafik ----------
function shader(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
function program(vs,fs){const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,vs));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);return p}
const pr=program('attribute vec3 p;attribute vec2 t;attribute vec3 l;uniform mat4 m;varying vec2 u;varying vec3 s;varying float f;void main(){u=t;s=l;gl_Position=m*vec4(p,1.);f=clamp((gl_Position.w-40.)/52.,0.,1.);}',
 'precision mediump float;uniform sampler2D a;uniform vec3 sky;uniform float day,alpha;varying vec2 u;varying vec3 s;varying float f;void main(){vec4 c=texture2D(a,u);if(c.a<.5)discard;float li=max(s.z,s.y*day);gl_FragColor=vec4(mix(c.rgb*s.x*(.3+.7*li),sky,f),alpha);}');
const cp=program('attribute vec3 p;attribute vec4 c;uniform mat4 m;varying vec4 v;varying float f;void main(){v=c;gl_Position=m*vec4(p,1.);f=clamp((gl_Position.w-40.)/52.,0.,1.);}',
 'precision mediump float;uniform vec3 sky;uniform float lite;varying vec4 v;varying float f;void main(){gl_FragColor=vec4(mix(v.rgb*lite,sky,f*.85),v.a);}');
const A={p:gl.getAttribLocation(pr,'p'),t:gl.getAttribLocation(pr,'t'),l:gl.getAttribLocation(pr,'l')},CA={p:gl.getAttribLocation(cp,'p'),c:gl.getAttribLocation(cp,'c')};
const U={},CU={};gl.useProgram(pr);for(const k of['m','sky','day','alpha'])U[k]=gl.getUniformLocation(pr,k);for(const k of['m','sky','lite'])CU[k]=gl.getUniformLocation(cp,k);
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
const chunks=[],dirty=new Set();for(let z=0;z<D/C;z++)for(let x=0;x<NC;x++)chunks.push({x:x*C,z:z*C,solid:{b:gl.createBuffer()},water:{b:gl.createBuffer()}});
const faces=[[[1,0,0],[[1,0,0],[1,1,0],[1,1,1],[1,0,1]],.8],[[-1,0,0],[[0,0,1],[0,1,1],[0,1,0],[0,0,0]],.72],[[0,1,0],[[0,1,0],[0,1,1],[1,1,1],[1,1,0]],1],[[0,-1,0],[[0,0,1],[0,0,0],[1,0,0],[1,0,1]],.5],[[0,0,1],[[1,0,1],[1,1,1],[0,1,1],[0,0,1]],.9],[[0,0,-1],[[0,0,0],[0,1,0],[1,1,0],[1,0,0]],.62]];
function mesh(ch){const solid=[],water=[],ls=[];const R=10;
 for(const i of lanterns){const x=i%W,z=(i/W|0)%D,y=i/(W*D)|0;if(x>=ch.x-R&&x<ch.x+C+R&&z>=ch.z-R&&z<ch.z+C+R)ls.push([x+.5,y+.5,z+.5])}
 for(let y=0;y<H;y++)for(let z=ch.z;z<ch.z+C;z++)for(let x=ch.x;x<ch.x+C;x++){const t=world[ix(x,y,z)];if(!t)continue;const bt=B[t],emit=bt.f.includes('l')||bt.f.includes('v');
 for(const[d,q,s]of faces){const nx=x+d[0],ny=y+d[1],nz=z+d[2],nb=get(nx,ny,nz);if(ny<0||!clearB(nb)||(nb==t&&t!=LEAF))continue;if(t!=WATER&&nb==WATER&&false)continue;
  const tile=bt.t[d[1]>0?0:d[1]<0?2:1],out=t==WATER?water:solid;
  let sk=1,bl=0;if(emit)bl=1;else{if(inside(nx,ny,nz))sk=ny>topY[nx+nz*W]?1:0;for(const l of ls){const dd=Math.hypot(nx+.5-l[0],ny+.5-l[1],nz+.5-l[2]);if(dd<R)bl=Math.max(bl,1-dd/R)}}
  for(const i of[0,1,2,0,2,3]){const v=q[i],uu=d[0]?v[2]:v[0],vv=d[1]?v[2]:1-v[1];
   out.push(x+v[0],y+v[1]-(t==WATER&&d[1]>0&&v[1]?.12:0),z+v[2],(tile%8+.001+uu*.998)/8,((tile>>3)+.001+vv*.998)/8,emit?1:s,sk,bl)}}}
 for(const[m,a]of[[ch.solid,solid],[ch.water,water]]){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);m.n=a.length/8}}
function touch(x,z,r=1){for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const X=Math.floor((x+a*C/2)/C),Z=Math.floor((z+b*C/2)/C);if(X>=0&&Z>=0&&X<NC&&Z<D/C)dirty.add(chunks[X+Z*NC])}}
function touchBlock(x,z){for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const X=Math.floor((x+a)/C),Z=Math.floor((z+b)/C);if(X>=0&&Z>=0&&X<NC&&Z<D/C)dirty.add(chunks[X+Z*NC])}}
// ---------- Spieler ----------
const p={x:48.5,y:30,z:48.5,vy:0,yaw:0,pitch:-.25,ground:false,fly:false,hp:20,air:10,peak:30,hurtT:0,regen:0,lava:0},keys={};
let active=false,mode=store.get('klotzmodus','survival'),sel=0,panel=false,held=null,time=60,mining=false,mineT={k:'',p:0},cool=0;
const solidAt=(x,y,z)=>{const t=get(x,y,z);return t!=0&&!liquid(t)};
const hit=(x,y,z,w=.3,h=1.7)=>{for(let a=Math.floor(x-w);a<=Math.floor(x+w);a++)for(let b=Math.floor(y);b<=Math.floor(y+h);b++)for(let c=Math.floor(z-w);c<=Math.floor(z+w);c++)if(a<0||c<0||a>=W||c>=D||b<0||solidAt(a,b,c))return true;return false};
function spawnPlayer(){let best=null;for(let r=0;r<40&&!best;r+=2)for(let k=0;k<12;k++){const a=k*.52,x=Math.floor(48+Math.cos(a)*r),z=Math.floor(48+Math.sin(a)*r);if(inside(x,0,z)&&topY[x+z*W]>SEA&&get(x,topY[x+z*W]+1,z)==0&&get(x,topY[x+z*W]+2,z)==0){best=[x,topY[x+z*W]+1,z];break}}
 const[x,y,z]=best||[48,topY[48+48*W]+2,48];p.x=x+.5;p.y=y;p.z=z+.5;p.vy=0;p.yaw=0;p.pitch=-.25;p.peak=p.y}
// ---------- Inventar ----------
const inv=Array(36).fill(null);const maxStack=id=>TOOLS[id]?1:64;
function addItem(id,n=1){for(let i=0;i<36&&n>0;i++){const s=inv[i];if(s&&s.id==id&&s.n<maxStack(id)){const k=Math.min(n,maxStack(id)-s.n);s.n+=k;n-=k}}
 for(let i=0;i<36&&n>0;i++)if(!inv[i]){const k=Math.min(n,maxStack(id));inv[i]={id,n:k};if(TOOLS[id])inv[i].d=DUR[TOOLS[id][2]];n-=k}return n}
const count=id=>inv.reduce((s,x)=>s+(x&&x.id==id?x.n:0),0);
function take(id,n){for(let i=35;i>=0&&n>0;i--){const s=inv[i];if(s&&s.id==id){const k=Math.min(n,s.n);s.n-=k;n-=k;if(!s.n)inv[i]=null}}}
const creative=()=>mode=='creative';
const cur=()=>inv[sel];
function use1(){const s=inv[sel];if(!s||creative())return;s.n--;if(s.n<=0)inv[sel]=null;drawBar()}
function wear(){const s=inv[sel];if(!s||!TOOLS[s.id]||creative())return;if(--s.d<=0){inv[sel]=null;sfx('bad');toast(TOOLS[s.id][0]+' ist kaputt')}drawBar()}
// ---------- Anzeige ----------
const stage=document.querySelector('.stage'),bar=$('bar');
const tlayer=document.createElement('div');tlayer.style.cssText='position:absolute;left:0;right:0;bottom:10px;text-align:center;pointer-events:none;font-weight:700;text-shadow:0 0 4px #000,0 0 2px #000;color:#fff';stage.appendChild(tlayer);
const flash=document.createElement('div');flash.style.cssText='position:absolute;inset:0;background:#e53935;opacity:0;pointer-events:none;transition:opacity .25s;border-radius:12px';stage.appendChild(flash);
let toastT=0;function toast(m){tlayer.textContent=m;clearTimeout(toastT);toastT=setTimeout(()=>tlayer.textContent='',2200)}
function drawBar(){bar.innerHTML='';for(let i=0;i<9;i++){const s=inv[i],b=document.createElement('button');if(sel==i)b.className='on';b.style.cssText='position:relative;min-width:54px;min-height:50px;padding:4px';
  if(s){b.append(icon(s.id,30));b.title=nameOf(s.id)+(s.d?' ('+s.d+')':'');const c=document.createElement('b');c.style.cssText='position:absolute;right:4px;bottom:1px;font-size:.78rem;text-shadow:0 0 3px #000';c.textContent=creative()?'':s.n>1?s.n:'';b.appendChild(c)}else b.textContent=i+1;
  b.onclick=()=>{b.blur();sel=i;drawBar()};bar.appendChild(b)}}
const panelEl=document.createElement('div');panelEl.className='klp';panelEl.hidden=true;document.body.appendChild(panelEl);
function slotEl(i){const s=inv[i],b=document.createElement('button');b.className='ks'+(i<9?' hot':'');if(s){b.append(icon(s.id,32));b.title=nameOf(s.id)+(s.d?' ('+s.d+')':'');if(s.n>1){const c=document.createElement('b');c.textContent=s.n;b.appendChild(c)}}
 b.onclick=()=>{if(!held){if(s){held=s;inv[i]=null}}else if(s&&s.id==held.id&&!TOOLS[s.id]){const k=Math.min(held.n,64-s.n);s.n+=k;held.n-=k;if(!held.n)held=null}else{inv[i]=held;held=s}renderPanel();drawBar()};return b}
const nearBench=()=>{for(let a=-4;a<=4;a++)for(let b=-3;b<=3;b++)for(let c=-4;c<=4;c++)if(get(Math.floor(p.x)+a,Math.floor(p.y)+b,Math.floor(p.z)+c)==BENCH)return true;return false};
function craft(r){const[res,n,ing]=r;if(ing.some(([id,k])=>count(id)<k))return;if(r[3]&&!nearBench()){toast('Dafür brauchst du eine Werkbank in der Nähe');return}ing.forEach(([id,k])=>take(id,k));const left=addItem(res,n);if(left)toast('Inventar voll!');sfx('good');renderPanel();drawBar()}
function renderPanel(){const near=nearBench();panelEl.innerHTML='';const box=document.createElement('div');box.className='kbox';
 const h=document.createElement('div');h.className='kh';h.innerHTML=`<b>🎒 Inventar</b><span>${held?'In der Hand: '+nameOf(held.id)+' ×'+held.n:'Tippe Gegenstände zum Verschieben'}</span>`;const x=document.createElement('button');x.textContent='✕';x.onclick=closePanel;h.appendChild(x);box.appendChild(h);
 const g=document.createElement('div');g.className='kg';for(let i=9;i<36;i++)g.appendChild(slotEl(i));const hb=document.createElement('div');hb.className='kg';for(let i=0;i<9;i++)hb.appendChild(slotEl(i));const lf=document.createElement('div');lf.append(g,hb);box.append(lf);
 const rt=document.createElement('div');rt.className='kr';
 if(creative()){rt.innerHTML='<b>Kreativ: Block für die gewählte Leiste</b>';const pg=document.createElement('div');pg.className='kg';for(let id=1;id<B.length;id++){if(liquid(id)&&id==LAVA)continue;const b=document.createElement('button');b.className='ks';b.append(icon(id,32));b.title=nameOf(id);b.onclick=()=>{inv[sel]={id,n:64};renderPanel();drawBar()};pg.appendChild(b)}rt.appendChild(pg)}
 else{rt.innerHTML=`<b>Herstellen</b> <small>${near?'🔨 Werkbank in der Nähe':'(Werkzeuge brauchen eine Werkbank in der Nähe)'}</small>`;
  for(const r of RE){const ok=r[2].every(([id,k])=>count(id)>=k)&&(!r[3]||near),b=document.createElement('button');b.className='kc';b.disabled=!ok;
   b.append(icon(r[0],26));const t=document.createElement('span');t.innerHTML=`<b>${nameOf(r[0])}${r[1]>1?' ×'+r[1]:''}</b><br><small>${r[2].map(([id,k])=>k+' '+nameOf(id)).join(' + ')}${r[3]?' · Werkbank':''}</small>`;b.appendChild(t);b.onclick=()=>craft(r);rt.appendChild(b)}}
 box.appendChild(rt);panelEl.appendChild(box)}
function openPanel(){if(panel)return;panel=true;active=false;for(const k in keys)keys[k]=false;mining=false;try{document.exitPointerLock()}catch(e){}hide();renderPanel();panelEl.hidden=false}
function closePanel(){if(!panel)return;if(held){addItem(held.id,held.n);if(held.d){const s=inv.find(x=>x&&x.id==held.id&&!x.d);if(s)s.d=held.d}held=null}panel=false;panelEl.hidden=true;drawBar();play()}
// ---------- Zielen und Handeln ----------
const dir=()=>[Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),-Math.cos(p.yaw)*Math.cos(p.pitch)];
function aim(reach=5.5){const d=dir(),e=[p.x,p.y+1.55,p.z];let prev=null;for(let t=0;t<reach;t+=.04){const c=e.map((v,i)=>Math.floor(v+d[i]*t));const k=get(...c);if(k&&!liquid(k))return{block:c,prev,t};prev=c}return null}
function mobAim(reach=3.6){const d=dir(),e=[p.x,p.y+1.55,p.z];let best=null;for(const m of mobs){const cx=m.x-e[0],cy=m.y+m.h/2-e[1],cz=m.z-e[2],t=cx*d[0]+cy*d[1]+cz*d[2];if(t<0||t>reach)continue;const px=cx-d[0]*t,py=cy-d[1]*t,pz=cz-d[2]*t;if(px*px+py*py+pz*pz<(Math.max(m.w,m.h/2)*.85)**2&&(!best||t<best.t))best={m,t}}return best}
const toolOf=()=>{const s=cur();return s&&TOOLS[s.id]?TOOLS[s.id]:null};
function breakTime(t){const b=B[t];if(b.h<0)return Infinity;if(creative())return .08;const tl=toolOf(),tier=tl&&tl[1]=='p'?tl[2]:-1;let tm=b.h*1.5;if(tier>=0)tm/=SPD[tier];if(b.need>=0&&tier<b.need)tm*=3.3;return Math.max(.12,tm)}
function breakBlock(c){const t=get(...c),b=B[t];const tl=toolOf(),tier=tl&&tl[1]=='p'?tl[2]:-1;
 put(...c,0);touchBlock(c[0],c[2]);if(t==LANT)touch(c[0],c[2],1);sfx('hit');burst(c,t);
 if(!creative()){if(b.need<0||tier>=b.need){if(b.drop)addItem(b.drop,1);if(t==LEAF&&Math.random()<.07){addItem(38,1);toast('Du hast einen Apfel gefunden')}}else toast('Dafür brauchst du eine bessere Spitzhacke');if(tier>=0)wear()}
 drawBar()}
function attack(m){const tl=toolOf(),dmg=creative()?20:tl&&tl[1]=='s'?DMG[tl[2]]:1;m.hp-=dmg;m.hurt=.35;const dx=m.x-p.x,dz=m.z-p.z,l=Math.hypot(dx,dz)||1;m.kx=dx/l*6;m.kz=dz/l*6;m.vy=4;sfx('bad');if(tl&&tl[1]=='s')wear();
 if(m.hp<=0){mobs.splice(mobs.indexOf(m),1);if(m.k=='z'){if(Math.random()<.5)addItem(33,1)}else addItem(37,1+(Math.random()<.5?1:0));sfx('good')}}
function leftDown(){const mm=mobAim(),a=aim();if(mm&&(!a||mm.t<a.t)&&cool<=0){cool=.4;attack(mm.m);return}mining=true;mineT={k:'',p:0}}
function useBtn(){const a=aim(),s=cur();
 if(a&&get(...a.block)==BENCH&&!keys.ShiftLeft){openPanel();return}
 if(s&&(s.id==37||s.id==38)){if(p.hp<20||creative()){p.hp=Math.min(20,p.hp+(s.id==37?6:4));use1();sfx('good')}return}
 if(!a||!s||!isBlock(s.id))return;const c=a.prev;if(!c||!inside(...c)||c[1]<1)return;const old=get(...c);if(old&&!liquid(old))return;
 put(...c,s.id);if(hit(p.x,p.y,p.z)||mobs.some(m=>Math.abs(m.x-(c[0]+.5))<.7&&Math.abs(m.z-(c[2]+.5))<.7&&m.y<c[1]+1&&m.y+m.h>c[1])){put(...c,old);return}
 touchBlock(c[0],c[2]);if(s.id==LANT)touch(c[0],c[2],1);sfx('hit');use1()}
// ---------- Teilchen und Gegner ----------
const parts=[],mobs=[];
const avgCol=t=>{const tile=B[t].t[1],d=ag.getImageData(tile%8*16,(tile>>3)*16,16,16).data;let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]){r+=d[i];g+=d[i+1];b+=d[i+2];n++}return[r/n/255,g/n/255,b/n/255]};
const avgC={};function burst(c,t){const col=avgC[t]||(avgC[t]=avgCol(t));for(let i=0;i<8;i++)parts.push({x:c[0]+.5+(Math.random()-.5)*.6,y:c[1]+.5+(Math.random()-.5)*.6,z:c[2]+.5+(Math.random()-.5)*.6,vx:(Math.random()-.5)*3,vy:Math.random()*3,vz:(Math.random()-.5)*3,l:.8,col})}
function spawnMob(k,x,y,z){const sz={z:[.3,1.8,12],p:[.35,.9,6],c:[.4,1.4,8]}[k];mobs.push({k,x,y,z,vy:0,yaw:Math.random()*6.28,w:sz[0],h:sz[1],hp:sz[2],hurt:0,t:Math.random()*3,kx:0,kz:0,walk:0,atk:0})}
function surfaceAt(x,z){const y=topY[x+z*W]+1;return y>0&&y<H-3&&get(x,y,z)==0&&get(x,y+1,z)==0&&!liquid(get(x,y-1,z))?y:-1}
function trySpawn(){const night=daylight()<.38,z=mobs.filter(m=>m.k=='z').length,an=mobs.length-z;
 const a=Math.random()*6.28,r=14+Math.random()*16,x=Math.floor(p.x+Math.cos(a)*r),zz=Math.floor(p.z+Math.sin(a)*r);if(!inside(x,2,zz))return;
 if(night&&z<7&&!creative()){const y=surfaceAt(x,zz);if(y>0)spawnMob('z',x+.5,y,zz+.5)}
 else if(!creative()&&z<3){const y=1+Math.floor(Math.random()*Math.max(2,topY[x+zz*W]-2));if(y>1&&topY[x+zz*W]>y+1&&get(x,y,zz)==0&&get(x,y+1,zz)==0&&solidAt(x,y-1,zz)&&Math.hypot(x-p.x,y-p.y,zz-p.z)>9)spawnMob('z',x+.5,y,zz+.5)}
 if(an<14&&daylight()>.5){const y=surfaceAt(x,zz);if(y>SEA&&get(x,y-1,zz)==1&&Math.hypot(x-p.x,zz-p.z)>12)spawnMob(Math.random()<.5?'p':'c',x+.5,y,zz+.5)}}
function moveMob(m,dt){const sp=m.k=='z'?2.5:1;let dx=Math.sin(m.yaw)*sp,dz=-Math.cos(m.yaw)*sp;if(m.moving===false){dx=dz=0}
 dx+=m.kx;dz+=m.kz;m.kx*=.86;m.kz*=.86;const nx=m.x+dx*dt,nz=m.z+dz*dt;let blocked=false;
 if(!hit(nx,m.y+.01,m.z,m.w,m.h))m.x=nx;else blocked=true;if(!hit(m.x,m.y+.01,nz,m.w,m.h))m.z=nz;else blocked=true;
 const wet=liquid(get(Math.floor(m.x),Math.floor(m.y+.3),Math.floor(m.z)));m.vy=wet?Math.max(m.vy-4*dt,-1.5)+(blocked||m.k=='z'?5*dt:0):m.vy-22*dt;
 const ny=m.y+m.vy*dt;let ground=false;if(hit(m.x,ny,m.z,m.w,m.h)){if(m.vy<0)ground=true;m.vy=0}else m.y=ny;
 if(blocked&&ground&&m.moving!==false)m.vy=7;m.walk+=Math.hypot(dx,dz)*dt}
function updateMobs(dt){const dayl=daylight();
 for(let i=mobs.length-1;i>=0;i--){const m=mobs[i];m.hurt=Math.max(0,m.hurt-dt);m.atk=Math.max(0,m.atk-dt);m.t-=dt;
  const dx=p.x-m.x,dz=p.z-m.z,dist=Math.hypot(dx,dz);
  if(m.k=='z'){if(dist<26&&!creative()){m.yaw=Math.atan2(dx,-dz);m.moving=dist>1;if(dist<1.25&&Math.abs(p.y-m.y)<1.6&&m.atk<=0){m.atk=1;hurt(3)}}else{m.moving=false}
   const ex=topY[Math.floor(m.x)+Math.floor(m.z)*W]<m.y;if(ex&&dayl>.6){m.hp-=dt*2;m.hurt=.1;if(m.hp<=0){mobs.splice(i,1);continue}}
   if(m.y<topY[Math.floor(m.x)+Math.floor(m.z)*W]-30)mobs.splice(i,1)}
  else{if(m.t<=0){m.t=2+Math.random()*3;m.yaw=Math.random()*6.28;m.moving=Math.random()<.65}}
  moveMob(m,dt);if(dist>70||m.y<-5||(m.k!='z'&&m.hp<=0)){mobs.splice(i,1)}}}
// ---------- Leben ----------
function hurt(n){if(creative()||p.hp<=0)return;p.hp-=n;p.regen=0;p.hurtT=.3;flash.style.opacity=.45;setTimeout(()=>flash.style.opacity=0,180);sfx('bad');if(p.hp<=0)die()}
function die(){active=false;mining=false;try{document.exitPointerLock()}catch(e){}p.hp=0;overlay('Du bist gestorben','Deine Sachen hast du behalten.','Neu starten',()=>{p.hp=20;p.air=10;mobs.length=0;spawnPlayer();play()})}
const daylight=()=>{const c=Math.cos(time/480*2*Math.PI);return Math.max(.06,Math.min(1,.5+c*.75))};
// ---------- Speichern ----------
function saveWorld(){try{const d=[];diff.forEach((v,k)=>d.push(k+':'+v));return store.set('welt2',{seed,diff:d.join(','),p:[p.x,p.y,p.z,p.yaw,p.pitch,p.hp],inv,time,sel})}catch(e){return false}}
function loadWorld(){const d=store.get('welt2',null);if(!d||!d.seed)return false;try{generate(d.seed);diff=new Map();genning=true;if(d.diff)for(const e of d.diff.split(',')){const[i,v]=e.split(':').map(Number);world[i]=v;diff.set(i,v);if(v==LANT)lanterns.add(i)}
  for(let i=0;i<world.length;i++)if(world[i]==LANT)lanterns.add(i);genning=false;for(let x=0;x<W;x++)for(let z=0;z<D;z++)setTop(x,z);
  [p.x,p.y,p.z,p.yaw,p.pitch,p.hp]=d.p;p.hp=p.hp||20;inv.fill(null);(d.inv||[]).forEach((s,i)=>inv[i]=s);time=d.time||60;sel=d.sel||0;return true}catch(e){genning=false;return false}}
function newWorld(){diff=new Map();generate(1+Math.floor(Math.random()*1e9));spawnPlayer();p.hp=20;p.air=10;mobs.length=0;inv.fill(null);time=60;for(let i=0;i<10;i++)trySpawn();chunks.forEach(c=>dirty.add(c));drawBar()}
// ---------- Eingabe ----------
const locked=()=>document.pointerLockElement===cv,coarse=matchMedia('(pointer:coarse)').matches;
function play(){active=true;hide();if(!coarse){try{cv.requestPointerLock()?.catch?.(()=>{})}catch(e){}}}
const menu=()=>{active=false;mining=false;for(const k in keys)keys[k]=false;overlay('Klotzwelt','Überlebe die Nacht: Holz sammeln, Werkbank bauen, Spitzhacke herstellen, Erze finden. E öffnet das Inventar.','Spielen',play)};
addEventListener('keydown',e=>{if(e.code=='KeyE'&&!e.repeat&&(active||panel)){e.preventDefault();panel?closePanel():openPanel();return}if(e.code=='Escape'&&panel){closePanel();return}
 if(!active)return;keys[e.code]=true;if(e.key>='1'&&e.key<='9'){sel=+e.key-1;drawBar()}
 if(e.code=='KeyF'&&!e.repeat&&creative()){p.fly=!p.fly;p.vy=0}if(e.code=='Space')e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=false);
cv.addEventListener('wheel',e=>{e.preventDefault();sel=(sel+Math.sign(e.deltaY)+9)%9;drawBar()},{passive:false});
cv.onmousedown=e=>{if(coarse)return;if(!locked()){if(!panel)play();return}e.button==2?useBtn():leftDown()};
addEventListener('mouseup',()=>mining=false);
cv.oncontextmenu=e=>e.preventDefault();
const look=(x,y,s)=>{p.yaw+=x*s;p.pitch=Math.max(-1.55,Math.min(1.55,p.pitch-y*s))};
addEventListener('mousemove',e=>{if(locked())look(e.movementX,e.movementY,.0025)});
document.addEventListener('pointerlockchange',()=>{if(!locked()&&!coarse&&!panel&&p.hp>0)menu()});
let drag=null;cv.addEventListener('pointerdown',e=>{if(e.pointerType=='touch')drag=[e.pointerId,e.clientX,e.clientY]});
cv.addEventListener('pointermove',e=>{if(drag&&drag[0]==e.pointerId){look(e.clientX-drag[1],e.clientY-drag[2],.007);drag=[e.pointerId,e.clientX,e.clientY]}});
function hold(label,code){const b=document.createElement('button');b.textContent=label;const on=v=>e=>{e.preventDefault();keys[code]=v};b.onpointerdown=on(true);b.onpointerup=b.onpointerleave=b.onpointercancel=on(false);b.oncontextmenu=e=>e.preventDefault();$('pad').appendChild(b)}
hold('▲','KeyW');hold('▼','KeyS');hold('◀','KeyA');hold('▶','KeyD');hold('⤒','Space');
{const b=document.createElement('button');b.textContent='⛏️';b.onpointerdown=e=>{e.preventDefault();if(active)leftDown()};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>mining=false;b.oncontextmenu=e=>e.preventDefault();$('pad').appendChild(b)}
pad([['🧱',()=>{if(active)useBtn()}],['🎒',()=>panel?closePanel():openPanel()],['🕊️',()=>{if(creative()){p.fly=!p.fly;p.vy=0}}]]);
$('save').onclick=()=>{const ok=saveWorld();$('save').textContent=ok?'✅ Gespeichert':'⚠️ Speichern nicht möglich';setTimeout(()=>$('save').textContent='💾 Speichern',1500)};
$('new').onclick=()=>{if(!confirm('Neue Welt erzeugen? Die gespeicherte Welt wird überschrieben.'))return;newWorld();saveWorld()};
const mb=$('mode');const modeLab=()=>mb.textContent=creative()?'🎨 Kreativ':'❤️ Überleben';modeLab();
mb.onclick=()=>{mode=creative()?'survival':'creative';store.set('klotzmodus',mode);p.fly=false;p.hp=20;modeLab();drawBar();toast(creative()?'Kreativ: unendlich Blöcke, Fliegen mit F':'Überleben')};
// ---------- Schritt ----------
function update(){if(!active)return;const dt=1/60;time+=dt;cool-=dt;
 const fx=Math.floor(p.x),fz=Math.floor(p.z),feet=get(fx,Math.floor(p.y+.2),fz),head=get(fx,Math.floor(p.y+1.6),fz),wet=liquid(feet)||liquid(get(fx,Math.floor(p.y+.8),fz));
 const f=(keys.KeyW?1:0)-(keys.KeyS?1:0),s=(keys.KeyD?1:0)-(keys.KeyA?1:0),sp=(p.fly?10:wet?3:keys.ShiftLeft&&creative()?5:(keys.ControlLeft?6.5:4.6))*dt/(f&&s?1.414:1);
 const dx=(Math.sin(p.yaw)*f+Math.cos(p.yaw)*s)*sp,dz=(-Math.cos(p.yaw)*f+Math.sin(p.yaw)*s)*sp;
 if(!hit(p.x+dx,p.y,p.z))p.x+=dx;if(!hit(p.x,p.y,p.z+dz))p.z+=dz;
 if(p.fly)p.vy=((keys.Space?1:0)-(keys.ShiftLeft?1:0))*8;else if(wet){p.vy=Math.max(-3,p.vy-8*dt);if(keys.Space)p.vy=4}else{if(keys.Space&&p.ground)p.vy=8;p.vy-=22*dt}
 const ny=p.y+p.vy*dt,was=p.ground;p.ground=false;
 if(hit(p.x,ny,p.z)){if(p.vy<0){p.ground=true;const fall=p.peak-p.y;if(fall>3.4&&!wet&&!p.fly)hurt(Math.floor(fall-3));p.peak=p.y}p.vy=0}else{p.y=Math.min(ny,H+8);if(p.y>p.peak||wet||p.fly)p.peak=p.y}
 if(p.y<-20){p.hp=0;die();return}
 if(!creative()){if(liquid(head)&&head==WATER){p.air-=dt;if(p.air<=0){p.air=0;p.lava+=dt;if(p.lava>=1){p.lava=0;hurt(2)}}}else p.air=Math.min(10,p.air+dt*4);
  if(feet==LAVA||liquid(get(fx,Math.floor(p.y+.8),fz))&&get(fx,Math.floor(p.y+.8),fz)==LAVA){p.lava+=dt;if(p.lava>=.5){p.lava=0;hurt(4)}}
  p.hurtT-=dt;p.regen+=dt;if(p.hp<20&&p.regen>4){p.regen=3;p.hp=Math.min(20,p.hp+1)}}
 // Abbauen
 if(mining){const a=aim();if(!a){mineT={k:'',p:0}}else{const k=a.block.join(',');if(k!=mineT.k)mineT={k,p:0};const t=get(...a.block),bt=breakTime(t);mineT.p+=dt/bt;if(mineT.p>=1){breakBlock(a.block);mineT={k:'',p:0};if(creative())cool=.15}}}else mineT.p=0;
 updateMobs(dt);if((time*10|0)%20==0&&((time*60|0)%6==0))trySpawn();
 for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.vy-=14*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.l-=dt;if(q.l<=0)parts.splice(i,1)}}
function matrix(){const f=1/Math.tan(.65),as=cv.width/cv.height,n=.08,far=120;
 const cy=Math.cos(p.yaw),sy=Math.sin(p.yaw),cp2=Math.cos(p.pitch),sp=Math.sin(p.pitch);
 const r=[cy,0,sy],u=[-sy*sp,cp2,cy*sp],b=[-sy*cp2,-sp,cy*cp2],e=[p.x,p.y+1.55,p.z];
 const dot=v=>v[0]*e[0]+v[1]*e[1]+v[2]*e[2],Aa=(far+n)/(n-far),Bb=2*far*n/(n-far),m=[];
 for(let i=0;i<4;i++){const R=i<3?r[i]:-dot(r),Uu=i<3?u[i]:-dot(u),Z=i<3?b[i]:-dot(b),w=i<3?0:1;m.push(f/as*R,f*Uu,Aa*Z+Bb*w,-Z)}return new Float32Array(m)}
function layer(m){if(!m.n)return;gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.vertexAttribPointer(A.p,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(A.t,2,gl.FLOAT,false,32,12);gl.vertexAttribPointer(A.l,3,gl.FLOAT,false,32,20);gl.drawArrays(gl.TRIANGLES,0,m.n)}
// Farbige Quader für Gegner, Teilchen und Rahmen
const dynBuf=gl.createBuffer();
function box(a,mx,mz,yaw,ox,oy,oz,sx,sy,sz,col,y0,hurtF=0){const cy=Math.cos(yaw),sy2=Math.sin(yaw);const c=col.map((v,i)=>i<3?v*(1-hurtF)+hurtF*(i==0?1:.2):v);
 const P=(i,j,k)=>{const lx=ox+(i-.5)*sx,lz=oz+(k-.5)*sz;return[mx+lx*cy-lz*sy2,y0+oy+j*sy,mz+lx*sy2+lz*cy]};
 const F=[[[1,0,0],[1,1,0],[1,1,1],[1,0,1],.8],[[0,0,1],[0,1,1],[0,1,0],[0,0,0],.7],[[0,1,0],[0,1,1],[1,1,1],[1,1,0],1],[[0,0,1],[0,0,0],[1,0,0],[1,0,1],.5],[[1,0,1],[1,1,1],[0,1,1],[0,0,1],.9],[[0,0,0],[0,1,0],[1,1,0],[1,0,0],.62]];
 for(const f of F){const s=f[4];for(const i of[0,1,2,0,2,3]){const q=P(...f[i]);a.push(q[0],q[1],q[2],c[0]*s,c[1]*s,c[2]*s,c[3]??1)}}}
function drawMob(a,m){const sw=Math.sin(m.walk*3.2)*.18,hf=m.hurt>0?.6:0,y=m.y,x=m.x,z=m.z,yw=m.yaw;
 if(m.k=='z'){const sk=[.35,.62,.35,1],sh=[.2,.45,.72,1],pn=[.25,.25,.6,1];
  box(a,x,z,yw,-.15,0,sw,.24,.7,.26,pn,y,hf);box(a,x,z,yw,.15,0,-sw,.24,.7,.26,pn,y,hf);box(a,x,z,yw,0,.7,0,.54,.75,.3,sh,y,hf);
  box(a,x,z,yw,-.39,.72,-.3,.2,.7,.2,sk,y,hf);box(a,x,z,yw,.39,.72,-.3,.2,.7,.2,sk,y,hf);box(a,x,z,yw,0,1.45,0,.5,.5,.5,sk,y,hf);
  box(a,x,z,yw,-.12,1.62,-.26,.1,.08,.04,[.05,.05,.05,1],y);box(a,x,z,yw,.12,1.62,-.26,.1,.08,.04,[.05,.05,.05,1],y)}
 else{const pig=m.k=='p',body=pig?[.96,.72,.74,1]:[.42,.28,.2,1],leg=pig?[.9,.62,.66,1]:[.3,.2,.14,1],hd=pig?[.97,.76,.78,1]:[.46,.3,.22,1];
  const bl=pig?.8:.95,bh=pig?.45:.6,lh=pig?.3:.5;
  for(const[lx,lz,s]of[[-.2,-bl/2+.12,1],[.2,-bl/2+.12,-1],[-.2,bl/2-.12,-1],[.2,bl/2-.12,1]])box(a,x,z,yw,lx,0,lz+sw*s*.4,.16,lh,.16,leg,y,hf);
  box(a,x,z,yw,0,lh,0,.5,bh,bl,body,y,hf);if(!pig)box(a,x,z,yw,.1,lh+.1,.05,.3,.3,.4,[.95,.95,.95,1],y,hf);
  box(a,x,z,yw,0,lh+bh*.5,-bl/2-.2,.4,.4,.36,hd,y,hf);if(pig)box(a,x,z,yw,0,lh+bh*.5-.04,-bl/2-.42,.2,.14,.1,[.9,.55,.6,1],y,hf);else{box(a,x,z,yw,-.2,lh+bh*.5+.36,-bl/2-.2,.06,.14,.06,[.9,.9,.8,1],y);box(a,x,z,yw,.2,lh+bh*.5+.36,-bl/2-.2,.06,.14,.06,[.9,.9,.8,1],y)}}}
function drawDyn(a,mode){if(!a.length)return;gl.bindBuffer(gl.ARRAY_BUFFER,dynBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);gl.vertexAttribPointer(CA.p,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(CA.c,4,gl.FLOAT,false,28,12);gl.drawArrays(mode,0,a.length/7)}
let frameT=0;
function draw(){dirty.forEach(mesh);dirty.clear();frameT+=1/60;
 const day=daylight(),skyD=[.55,.76,.96],skyN=[.02,.03,.09],sky=skyD.map((v,i)=>v*day+skyN[i]*(1-day)),inW=liquid(get(Math.floor(p.x),Math.floor(p.y+1.55),Math.floor(p.z)));
 const skyc=inW?[.1,.25,.55].map(v=>v*(.3+day*.7)):sky;
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(...skyc,1);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const m=matrix(),d=dir();gl.useProgram(pr);Object.values(A).forEach(a=>gl.enableVertexAttribArray(a));gl.disableVertexAttribArray(CA.c);
 gl.uniformMatrix4fv(U.m,false,m);gl.uniform3fv(U.sky,skyc);gl.uniform1f(U.day,day);gl.uniform1f(U.alpha,1);gl.disable(gl.BLEND);
 const vis=c=>{const cx=c.x+C/2-p.x,cz=c.z+C/2-p.z;return(cx*d[0]+cz*d[2])>-C*1.2||cx*cx+cz*cz<C*C*2.5};
 chunks.forEach(c=>vis(c)&&layer(c.solid));
 // Gegner, Teilchen
 gl.useProgram(cp);gl.disableVertexAttribArray(A.t);gl.disableVertexAttribArray(A.l);gl.disableVertexAttribArray(A.p);gl.enableVertexAttribArray(CA.p);gl.enableVertexAttribArray(CA.c);
 gl.uniformMatrix4fv(CU.m,false,m);gl.uniform3fv(CU.sky,skyc);gl.uniform1f(CU.lite,.35+.65*day);
 const arr=[];mobs.forEach(q=>drawMob(arr,q));parts.forEach(q=>box(arr,q.x,q.z,0,0,0,0,.12,.12,.12,[...q.col,1],q.y-.06));drawDyn(arr,gl.TRIANGLES);
 // Wasser
 gl.useProgram(pr);Object.values(A).forEach(a=>gl.enableVertexAttribArray(a));gl.disableVertexAttribArray(CA.c);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(U.alpha,.68);chunks.forEach(c=>vis(c)&&layer(c.water));
 // Rahmen und Risse
 const a=aim();if(a&&active){gl.useProgram(cp);gl.disableVertexAttribArray(A.t);gl.disableVertexAttribArray(A.l);gl.disableVertexAttribArray(A.p);gl.enableVertexAttribArray(CA.p);gl.enableVertexAttribArray(CA.c);gl.uniformMatrix4fv(CU.m,false,m);gl.uniform3fv(CU.sky,skyc);gl.uniform1f(CU.lite,1);
  const[x,y,z]=a.block,e=.004,l=[];const co=[[0,0,0],[1,0,0],[1,0,1],[0,0,1],[0,1,0],[1,1,0],[1,1,1],[0,1,1]],ed=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
  for(const[i,j]of ed)for(const k of[i,j]){const c=co[k];l.push(x+c[0]*(1+2*e)-e,y+c[1]*(1+2*e)-e,z+c[2]*(1+2*e)-e,0,0,0,.75)}drawDyn(l,gl.LINES);
  if(mineT.p>0&&mineT.k==a.block.join(',')){const q=[];box(q,x+.5,z+.5,0,0,0,0,1.01,1.01,1.01,[0,0,0,mineT.p*.6],y-.005);for(let i=6;i<q.length;i+=7)q[i]=mineT.p*.6;for(let i=3;i<q.length;i+=7){}drawDyn(q,gl.TRIANGLES)}}
 const tl=toolOf(),s2=cur();
 stat([['❤️',creative()?'∞':'❤'.repeat(Math.ceil(Math.max(0,p.hp)/2))],...(p.air<10&&!creative()?[['Luft','○'.repeat(Math.ceil(p.air))]]:[]),['Hand',s2?nameOf(s2.id)+(s2.d?' ('+s2.d+')':''):'leer'],['Zeit',day>.5?(day>.8?'Tag':'Abend'):'Nacht']])}
if(!gl){$('info').textContent='Dein Browser unterstützt kein WebGL.'}else{
 if(!loadWorld())newWorld();else{for(let i=0;i<6;i++)trySpawn()}
 chunks.forEach(c=>dirty.add(c));drawBar();menu();run(update,draw);addEventListener('pagehide',saveWorld);setInterval(()=>{if(active)saveWorld()},30000)}
window.__k={world,p,inv,mobs,B,get,put,addItem,count,craft,RE,breakBlock,hurt,topY,generate,chunks,openPanel,closePanel,setTime:t=>time=t,get time(){return time},get mode(){return mode},update,diff,saveWorld,loadWorld,aim,useBtn,toolOf,breakTime,trySpawn,newWorld,setActive:v=>active=v,spawnMob,get sel(){return sel},set sel(v){sel=v}};
