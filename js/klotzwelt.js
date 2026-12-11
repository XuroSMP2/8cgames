const cv=$('c'),gl=cv.getContext('webgl');
if(matchMedia('(pointer:coarse) and (orientation:portrait)').matches){cv.width=600;cv.height=700}
const W=64,H=32,D=64,C=16,SEA=7,world=new Uint8Array(W*H*D);
// Blöcke: Name, Texturen [oben, Seite, unten]
const types=[null,['Gras',[0,1,2]],['Erde',[2,2,2]],['Stein',[3,3,3]],['Holz',[5,4,5]],['Laub',[6,6,6]],['Sand',[7,7,7]],['Bretter',[8,8,8]],['Ziegel',[9,9,9]],['Glas',[10,10,10]],['Wasser',[11,11,11]]];
const WATER=10,GLASS=9;
// Eigene 16×16-Pixeltexturen, zur Laufzeit erzeugt
const atlas=document.createElement('canvas');atlas.width=atlas.height=64;const ag=atlas.getContext('2d');
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function tex(i,fn){for(let x=0;x<16;x++)for(let y=0;y<16;y++){const c=fn(x,y,rnd());if(!c)continue;ag.fillStyle=`rgb(${c.map(Math.round)})`;ag.fillRect(i%4*16+x,(i>>2)*16+y,1,1)}}
const shade=(c,r,s=.25)=>c.map(v=>v*(1-s/2+r*s));
tex(0,(x,y,r)=>shade([98,178,74],r));
tex(1,(x,y,r)=>y<3+(x*7%3)?shade([98,178,74],r):shade([140,98,60],r));
tex(2,(x,y,r)=>shade([140,98,60],r));
tex(3,(x,y,r)=>shade([138,142,152],r,.2));
tex(4,(x,y,r)=>shade(x%4?[122,88,48]:[88,62,34],r));
tex(5,(x,y,r)=>shade(Math.max(Math.abs(x-7.5),Math.abs(y-7.5))%3<1?[120,86,46]:[184,142,86],r,.1));
tex(6,(x,y,r)=>r<.12?null:shade([48,122,56],r,.5));
tex(7,(x,y,r)=>shade([224,206,146],r,.12));
tex(8,(x,y,r)=>shade(y%4==3||(x==(y>>2)*5%16)?[116,84,46]:[188,146,88],r,.1));
tex(9,(x,y,r)=>y%4==3||(x+(y>>2&1)*4)%8==7?[196,190,182]:shade([170,70,56],r,.15));
tex(10,(x,y)=>x==0||y==0||x==15||y==15||(x==y&&x>2&&x<7)?[220,244,255]:null);
tex(11,(x,y,r)=>shade([52,110,214],r,.12));
const inside=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<W&&y<H&&z<D;
const get=(x,y,z)=>inside(x,y,z)?world[x+W*(z+D*y)]:0;
const put=(x,y,z,v)=>{if(inside(x,y,z))world[x+W*(z+D*y)]=v};
function generate(){world.fill(0);const o=[Math.random()*99,Math.random()*99,Math.random()*99];
 const height=(x,z)=>Math.floor(9+3.5*Math.sin(x/9+o[0])+3*Math.cos(z/11+o[1])+1.5*Math.sin((x+z)/6+o[2]));
 for(let x=0;x<W;x++)for(let z=0;z<D;z++){const h=height(x,z),beach=h<=SEA+1;
  for(let y=0;y<=h;y++)put(x,y,z,y==h?(beach?6:1):y>h-3?(beach?6:2):3);for(let y=h+1;y<=SEA;y++)put(x,y,z,WATER)}
 for(let i=0;i<70;i++){const x=3+Math.random()*(W-6)|0,z=3+Math.random()*(D-6)|0,h=height(x,z);
  if(h<=SEA+1||(Math.abs(x-32)<3&&Math.abs(z-32)<3))continue;
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=3;c<=6;c++)if(Math.abs(a)+Math.abs(b)+Math.max(0,c-4)*1.5<4&&!get(x+a,h+c,z+b))put(x+a,h+c,z+b,5);
  for(let y=1;y<=4;y++)put(x,h+y,z,4)}}
function shader(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
const pr=gl.createProgram();
gl.attachShader(pr,shader(gl.VERTEX_SHADER,'attribute vec3 p;attribute vec2 t;attribute float l;uniform mat4 m;varying vec2 u;varying float s,f;void main(){u=t;s=l;gl_Position=m*vec4(p,1.);f=clamp((gl_Position.w-28.)/40.,0.,1.);}'));
gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D a;uniform vec3 sky;uniform float day,alpha;varying vec2 u;varying float s,f;void main(){vec4 c=texture2D(a,u);if(c.a<.5)discard;gl_FragColor=vec4(mix(c.rgb*s*day,sky,f),alpha);}'));
gl.linkProgram(pr);gl.useProgram(pr);
const A={p:gl.getAttribLocation(pr,'p'),t:gl.getAttribLocation(pr,'t'),l:gl.getAttribLocation(pr,'l')};
const U={};for(const k of['m','sky','day','alpha'])U[k]=gl.getUniformLocation(pr,k);
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
// Welt in Abschnitten, damit beim Bauen nur wenig neu berechnet wird
const chunks=[],dirty=new Set();for(let z=0;z<D/C;z++)for(let x=0;x<W/C;x++)chunks.push({x:x*C,z:z*C,solid:{b:gl.createBuffer()},water:{b:gl.createBuffer()}});
const faces=[[[1,0,0],[[1,0,0],[1,1,0],[1,1,1],[1,0,1]],.8],[[-1,0,0],[[0,0,1],[0,1,1],[0,1,0],[0,0,0]],.72],
[[0,1,0],[[0,1,0],[0,1,1],[1,1,1],[1,1,0]],1],[[0,-1,0],[[0,0,1],[0,0,0],[1,0,0],[1,0,1]],.5],
[[0,0,1],[[1,0,1],[1,1,1],[0,1,1],[0,0,1]],.9],[[0,0,-1],[[0,0,0],[0,1,0],[1,1,0],[1,0,0]],.62]];
const clear=t=>t==0||t==WATER||t==GLASS||t==5;
function mesh(ch){const solid=[],water=[];for(let y=0;y<H;y++)for(let z=ch.z;z<ch.z+C;z++)for(let x=ch.x;x<ch.x+C;x++){const t=get(x,y,z);if(!t)continue;
 for(const[d,q,s]of faces){const nb=get(x+d[0],y+d[1],z+d[2]);if(y+d[1]<0||!clear(nb)||(nb==t&&t!=5))continue;
  const tile=types[t][1][d[1]>0?0:d[1]<0?2:1],out=t==WATER?water:solid;
  for(const i of[0,1,2,0,2,3]){const v=q[i],uu=d[0]?v[2]:v[0],vv=d[1]?v[2]:1-v[1];
   out.push(x+v[0],y+v[1]-(t==WATER&&d[1]>0&&v[1]?.12:0),z+v[2],(tile%4+.001+uu*.998)/4,((tile>>2)+.001+vv*.998)/4,s)}}}
 for(const[m,a]of[[ch.solid,solid],[ch.water,water]]){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);m.n=a.length/6}}
function touchBlock(x,z){for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const X=Math.floor((x+a)/C),Z=Math.floor((z+b)/C);if(X>=0&&Z>=0&&X<W/C&&Z<D/C)dirty.add(chunks[X+Z*W/C])}}
const p={x:32.5,y:20,z:32.5,vy:0,yaw:0,pitch:-.25,ground:false,fly:false},keys={};let sel=1,active=false;
const solidAt=(x,y,z)=>{const t=get(x,y,z);return t!=0&&t!=WATER};
const hit=(x,y,z)=>{for(let a=Math.floor(x-.3);a<=Math.floor(x+.3);a++)for(let b=Math.floor(y);b<=Math.floor(y+1.7);b++)for(let c=Math.floor(z-.3);c<=Math.floor(z+.3);c++)if(a<0||c<0||a>=W||c>=D||b<0||solidAt(a,b,c))return true;return false};
function spawnPlayer(){p.x=p.z=32.5;p.y=H;while(p.y>1&&!hit(p.x,p.y-1,p.z))p.y--;p.vy=0;p.yaw=0;p.pitch=-.25}
function saveWorld(){let s='',n=1;for(let i=1;i<=world.length;i++){if(i<world.length&&world[i]==world[i-1])n++;else{s+=world[i-1]+':'+n+',';n=1}}
 return store.set('welt',{s,p:[p.x,p.y,p.z,p.yaw,p.pitch]})}
function loadWorld(){const d=store.get('welt',null);if(!d)return false;try{let i=0;for(const r of d.s.split(',')){if(!r)continue;const[v,n]=r.split(':').map(Number);if(!types[v]&&v!=0)return false;world.fill(v,i,i+n);i+=n}
 if(i!=world.length)return false;[p.x,p.y,p.z,p.yaw,p.pitch]=d.p;return true}catch(e){return false}}
const bar=$('bar');
function drawBar(){bar.innerHTML='';types.slice(1).forEach((t,i)=>{const b=document.createElement('button');if(sel==i+1)b.className='on';
 const ic=document.createElement('canvas');ic.width=ic.height=16;ic.style.cssText='display:inline-block;width:24px;height:24px;border:0;border-radius:3px;vertical-align:middle;image-rendering:pixelated';
 const tile=t[1][1];ic.getContext('2d').drawImage(atlas,tile%4*16,(tile>>2)*16,16,16,0,0,16,16);
 b.title=t[0];b.append(ic,' '+t[0]);b.onclick=()=>{b.blur();sel=i+1;drawBar()};bar.appendChild(b)})}
const dir=()=>[Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),-Math.cos(p.yaw)*Math.cos(p.pitch)];
function aim(){const d=dir(),e=[p.x,p.y+1.55,p.z];let prev=null;for(let t=0;t<6;t+=.02){const c=e.map((v,i)=>Math.floor(v+d[i]*t));const k=get(...c);if(k&&k!=WATER)return{block:c,prev};prev=c}return null}
function act(place){const a=aim();if(!a)return;let c;
 if(!place){c=a.block;if(c[1]<1)return;put(...c,0)}else{c=a.prev;if(!c||!inside(...c))return;const old=get(...c);put(...c,sel);if(hit(p.x,p.y,p.z)){put(...c,old);return}}
 touchBlock(c[0],c[2]);sfx(place?'hit':'move')}
const locked=()=>document.pointerLockElement===cv,coarse=matchMedia('(pointer:coarse)').matches;
function play(){active=true;hide();if(!coarse){try{cv.requestPointerLock()?.catch?.(()=>{})}catch(e){}}}
const menu=()=>{active=false;for(const k in keys)keys[k]=false;overlay('Klotzwelt','Baue deine eigene Welt','Spielen',play)};
addEventListener('keydown',e=>{if(!active)return;keys[e.code]=true;const n=+e.key;if(e.key>='1'&&e.key<='9'){sel=n;drawBar()}if(e.key=='0'){sel=10;drawBar()}
 if(e.code=='KeyF'&&!e.repeat){p.fly=!p.fly;p.vy=0}if(e.code=='Space')e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=false);
cv.addEventListener('wheel',e=>{e.preventDefault();sel=(sel-1+Math.sign(e.deltaY)+10)%10+1;drawBar()},{passive:false});
cv.onmousedown=e=>{if(coarse)return;if(!locked()){play();return}act(e.button==2)};
cv.oncontextmenu=e=>e.preventDefault();
const look=(x,y,s)=>{p.yaw+=x*s;p.pitch=Math.max(-1.55,Math.min(1.55,p.pitch-y*s))};
addEventListener('mousemove',e=>{if(locked())look(e.movementX,e.movementY,.0025)});
document.addEventListener('pointerlockchange',()=>{if(!locked()&&!coarse)menu()});
let drag=null;cv.addEventListener('pointerdown',e=>{if(e.pointerType=='touch')drag=[e.pointerId,e.clientX,e.clientY]});
cv.addEventListener('pointermove',e=>{if(drag&&drag[0]==e.pointerId){look(e.clientX-drag[1],e.clientY-drag[2],.007);drag=[e.pointerId,e.clientX,e.clientY]}});
function hold(label,code){const b=document.createElement('button');b.textContent=label;const on=v=>e=>{e.preventDefault();keys[code]=v};b.onpointerdown=on(true);b.onpointerup=b.onpointerleave=b.onpointercancel=on(false);b.oncontextmenu=e=>e.preventDefault();$('pad').appendChild(b)}
hold('▲','KeyW');hold('▼','KeyS');hold('◀','KeyA');hold('▶','KeyD');hold('⤒','Space');
pad([['⛏️',()=>act(false)],['🧱',()=>act(true)],['🕊️',()=>{p.fly=!p.fly;p.vy=0}]]);
$('save').onclick=()=>{const ok=saveWorld();$('save').textContent=ok?'✅ Gespeichert':'⚠️ Speichern nicht möglich';setTimeout(()=>$('save').textContent='💾 Speichern',1500)};
$('new').onclick=()=>{if(!confirm('Neue Welt erzeugen? Die gespeicherte Welt wird überschrieben.'))return;generate();spawnPlayer();chunks.forEach(c=>dirty.add(c));saveWorld()};
function update(){if(!active)return;const dt=1/60,wet=get(Math.floor(p.x),Math.floor(p.y+.5),Math.floor(p.z))==WATER;
 const f=(keys.KeyW?1:0)-(keys.KeyS?1:0),s=(keys.KeyD?1:0)-(keys.KeyA?1:0),sp=(p.fly?10:wet?3:5)*dt/(f&&s?1.414:1);
 const dx=(Math.sin(p.yaw)*f+Math.cos(p.yaw)*s)*sp,dz=(-Math.cos(p.yaw)*f+Math.sin(p.yaw)*s)*sp;
 if(!hit(p.x+dx,p.y,p.z))p.x+=dx;if(!hit(p.x,p.y,p.z+dz))p.z+=dz;
 if(p.fly)p.vy=((keys.Space?1:0)-(keys.ShiftLeft?1:0))*8;
 else if(wet){p.vy=Math.max(-3,p.vy-8*dt);if(keys.Space)p.vy=4}
 else{if(keys.Space&&p.ground)p.vy=8;p.vy-=22*dt}
 const ny=p.y+p.vy*dt;p.ground=false;
 if(hit(p.x,ny,p.z)){if(p.vy<0)p.ground=true;p.vy=0}else p.y=Math.min(ny,H+8)}
function matrix(){const f=1/Math.tan(.65),as=cv.width/cv.height,n=.08,far=100;
 const cy=Math.cos(p.yaw),sy=Math.sin(p.yaw),cp=Math.cos(p.pitch),sp=Math.sin(p.pitch);
 const r=[cy,0,sy],u=[-sy*sp,cp,cy*sp],b=[-sy*cp,-sp,cy*cp],e=[p.x,p.y+1.55,p.z];
 const dot=v=>v[0]*e[0]+v[1]*e[1]+v[2]*e[2],Aa=(far+n)/(n-far),B=2*far*n/(n-far),m=[];
 for(let i=0;i<4;i++){const R=i<3?r[i]:-dot(r),Uu=i<3?u[i]:-dot(u),Z=i<3?b[i]:-dot(b),w=i<3?0:1;m.push(f/as*R,f*Uu,Aa*Z+B*w,-Z)}return new Float32Array(m)}
function layer(m){if(!m.n)return;gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.vertexAttribPointer(A.p,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(A.t,2,gl.FLOAT,false,24,12);gl.vertexAttribPointer(A.l,1,gl.FLOAT,false,24,20);gl.drawArrays(gl.TRIANGLES,0,m.n)}
let time=0;
function draw(){dirty.forEach(mesh);dirty.clear();time+=1/60;
 // Ein Tag dauert 5 Minuten
 const day=.7+.3*Math.max(-1,Math.min(1,Math.cos(time/300*2*Math.PI)*2)),sky=[.55,.76,.96].map(v=>v*(day*1.5-.5));
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(...sky,1);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 Object.values(A).forEach(a=>gl.enableVertexAttribArray(a));gl.uniformMatrix4fv(U.m,false,matrix());gl.uniform3fv(U.sky,sky);gl.uniform1f(U.day,day);
 gl.uniform1f(U.alpha,1);gl.disable(gl.BLEND);chunks.forEach(c=>layer(c.solid));
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(U.alpha,.68);chunks.forEach(c=>layer(c.water));
 const a=aim();stat([['Block',types[sel][0]],['Ziel',a?types[get(...a.block)][0]:'–'],['Modus',p.fly?'Fliegen':'Laufen']])}
if(!gl){$('info').textContent='Dein Browser unterstützt kein WebGL.'}else{
 if(!loadWorld()){generate();spawnPlayer()}chunks.forEach(c=>dirty.add(c));drawBar();menu();run(update,draw);
 addEventListener('pagehide',saveWorld)}
