const cv=document.getElementById('c'),gl=cv.getContext('webgl'),info=document.getElementById('info');
const W=48,H=24,D=48,world=new Uint8Array(W*H*D);
const types=[null,['Gras',[.36,.7,.3]],['Erde',[.55,.38,.22]],['Stein',[.55,.56,.6]],['Holz',[.68,.5,.26]],['Laub',[.18,.48,.22]]];
const inside=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<W&&y<H&&z<D;
const get=(x,y,z)=>inside(x,y,z)?world[x+W*(z+D*y)]:0;
const set=(x,y,z,v)=>{if(inside(x,y,z))world[x+W*(z+D*y)]=v};
const height=(x,z)=>Math.floor(7+2.5*Math.sin(x/7)+2*Math.cos(z/9)+Math.sin((x+z)/5));
for(let x=0;x<W;x++)for(let z=0;z<D;z++){const h=height(x,z);for(let y=0;y<=h;y++)set(x,y,z,y==h?1:y>h-3?2:3)}
for(let i=0;i<22;i++){const x=3+Math.random()*(W-6)|0,z=3+Math.random()*(D-6)|0,h=height(x,z);
 if(Math.abs(x-24)<4&&Math.abs(z-24)<4)continue;
 for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=3;c<=5;c++)if(Math.abs(a)+Math.abs(b)+c<8)set(x+a,h+c,z+b,5);
 for(let y=1;y<=4;y++)set(x,h+y,z,4)}
function shader(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
const pr=gl.createProgram();
gl.attachShader(pr,shader(gl.VERTEX_SHADER,'attribute vec3 p,c;uniform mat4 m;varying vec3 v;void main(){v=c;gl_Position=m*vec4(p,1.);}'));
gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 v;void main(){gl_FragColor=vec4(v,1.);}'));
gl.linkProgram(pr);gl.useProgram(pr);
const aP=gl.getAttribLocation(pr,'p'),aC=gl.getAttribLocation(pr,'c'),uM=gl.getUniformLocation(pr,'m');
const buf=gl.createBuffer();let count=0,dirty=true;
const faces=[[[1,0,0],[[1,0,0],[1,1,0],[1,1,1],[1,0,1]],.8],[[-1,0,0],[[0,0,1],[0,1,1],[0,1,0],[0,0,0]],.7],
[[0,1,0],[[0,1,0],[0,1,1],[1,1,1],[1,1,0]],1],[[0,-1,0],[[0,0,1],[0,0,0],[1,0,0],[1,0,1]],.5],
[[0,0,1],[[1,0,1],[1,1,1],[0,1,1],[0,0,1]],.9],[[0,0,-1],[[0,0,0],[0,1,0],[1,1,0],[1,0,0]],.6]];
function mesh(){const a=[];for(let y=0;y<H;y++)for(let z=0;z<D;z++)for(let x=0;x<W;x++){const t=get(x,y,z);if(!t)continue;
 const n=.92+((x*7+y*13+z*5)%9)/100;
 for(const[d,q,s]of faces){if(get(x+d[0],y+d[1],z+d[2]))continue;for(const i of[0,1,2,0,2,3]){const v=q[i];a.push(x+v[0],y+v[1],z+v[2],...types[t][1].map(c=>c*s*n))}}}
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);count=a.length/6;dirty=false}
const p={x:24.5,y:height(24,24)+2,z:24.5,vy:0,yaw:0,pitch:-.25,ground:false},keys={};let sel=1;
const bar=document.getElementById('bar');
function drawBar(){bar.innerHTML='';types.slice(1).forEach((t,i)=>{const b=document.createElement('button');b.textContent=(i+1)+' '+t[0];if(sel==i+1)b.style.outline='3px solid #ffd54a';b.onclick=()=>{sel=i+1;drawBar()};bar.appendChild(b)})}drawBar();
const hit=(x,y,z)=>{for(let a=Math.floor(x-.3);a<=Math.floor(x+.3);a++)for(let b=Math.floor(y);b<=Math.floor(y+1.7);b++)for(let c=Math.floor(z-.3);c<=Math.floor(z+.3);c++)if(a<0||c<0||a>=W||c>=D||get(a,b,c))return true;return false};
const dir=()=>[Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),-Math.cos(p.yaw)*Math.cos(p.pitch)];
function aim(){const d=dir(),e=[p.x,p.y+1.55,p.z];let prev=null;for(let t=0;t<6;t+=.02){const c=e.map((v,i)=>Math.floor(v+d[i]*t));if(get(...c))return{block:c,prev};prev=c}return null}
function act(place){const a=aim();if(!a)return;if(!place){if(a.block[1]>0)set(...a.block,0)}else if(a.prev){set(...a.prev,sel);if(hit(p.x,p.y,p.z))set(...a.prev,0)}dirty=true}
onkeydown=e=>{keys[e.code]=true;const n=+e.key;if(n>=1&&n<=5){sel=n;drawBar()}if(e.code=='Space')e.preventDefault()};
onkeyup=e=>keys[e.code]=false;
cv.onmousedown=e=>{if(document.pointerLockElement!==cv){cv.requestPointerLock();return}act(e.button==2)};
cv.oncontextmenu=e=>e.preventDefault();
onmousemove=e=>{if(document.pointerLockElement===cv){p.yaw+=e.movementX*.0025;p.pitch=Math.max(-1.5,Math.min(1.5,p.pitch-e.movementY*.0025))}};
function update(dt){let f=(keys.KeyW?1:0)-(keys.KeyS?1:0),s=(keys.KeyD?1:0)-(keys.KeyA?1:0);const sp=5*dt;
 const dx=(Math.sin(p.yaw)*f+Math.cos(p.yaw)*s)*sp,dz=(-Math.cos(p.yaw)*f+Math.sin(p.yaw)*s)*sp;
 if(!hit(p.x+dx,p.y,p.z))p.x+=dx;if(!hit(p.x,p.y,p.z+dz))p.z+=dz;
 if(keys.Space&&p.ground)p.vy=8;p.vy-=22*dt;const ny=p.y+p.vy*dt;p.ground=false;
 if(hit(p.x,ny,p.z)){if(p.vy<0){p.ground=true;p.y=Math.floor(ny)+1}p.vy=0}else p.y=ny;
 if(p.y<-10){p.y=H;p.vy=0}}
function matrix(){const f=1/Math.tan(.65),as=cv.width/cv.height,n=.1,far=120;
 const cy=Math.cos(p.yaw),sy=Math.sin(p.yaw),cp=Math.cos(p.pitch),sp=Math.sin(p.pitch);
 const r=[cy,0,sy],u=[-sy*sp,cp,cy*sp],b=[-sy*cp,-sp,cy*cp],e=[p.x,p.y+1.55,p.z];
 const dot=v=>v[0]*e[0]+v[1]*e[1]+v[2]*e[2];const A=(far+n)/(n-far),B=2*far*n/(n-far);
 const m=[];for(let i=0;i<4;i++){const R=i<3?r[i]:-dot(r),U=i<3?u[i]:-dot(u),Z=i<3?b[i]:-dot(b),w=i<3?0:1;m.push(f/as*R,f*U,A*Z+B*w,-Z)}return new Float32Array(m)}
let last=performance.now();
function loop(t){const dt=Math.min(.033,(t-last)/1000);last=t;update(dt);if(dirty)mesh();
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.55,.75,.95,1);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(aP);gl.enableVertexAttribArray(aC);
 gl.vertexAttribPointer(aP,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(aC,3,gl.FLOAT,false,24,12);
 gl.uniformMatrix4fv(uM,false,matrix());gl.drawArrays(gl.TRIANGLES,0,count);requestAnimationFrame(loop)}
requestAnimationFrame(loop);
