const g=document.getElementById('c').getContext('2d'),info=document.getElementById('info');
const SH=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]],[[1,1,0],[0,1,1]],[[0,1,1],[1,1,0]]];
const COL=['#22d3ee','#facc15','#c084fc','#60a5fa','#fb923c','#f87171','#4ade80'];
let b,p,over,lines,t=0;
const fits=(m,x,y)=>m.every((r,j)=>r.every((v,i)=>!v||(x+i>=0&&x+i<10&&y+j<20&&!b[y+j][x+i])));
function spawn(){const k=Math.random()*7|0;p={m:SH[k],c:COL[k],x:3,y:0};if(!fits(p.m,p.x,p.y))over=true}
function reset(){b=Array.from({length:20},()=>Array(10).fill(0));over=false;lines=0;spawn();draw()}
function down(){if(fits(p.m,p.x,p.y+1)){p.y++;return true}
 p.m.forEach((r,j)=>r.forEach((v,i)=>{if(v)b[p.y+j][p.x+i]=p.c}));
 b=b.filter(r=>r.some(v=>!v));while(b.length<20){b.unshift(Array(10).fill(0));lines++}spawn();return false}
function cell(x,y,c){g.fillStyle=c;g.fillRect(x*25+1,y*25+1,23,23)}
function draw(){g.clearRect(0,0,250,500);b.forEach((r,y)=>r.forEach((v,x)=>v&&cell(x,y,v)));
 if(!over)p.m.forEach((r,j)=>r.forEach((v,i)=>v&&cell(p.x+i,p.y+j,p.c)));info.textContent='Reihen: '+lines+(over?' — Game Over (R)':'')}
onkeydown=e=>{if(e.key.startsWith('Arrow')||e.key==' ')e.preventDefault();if(e.key=='r'){reset();return}if(over)return;
 if(e.key=='ArrowLeft'&&fits(p.m,p.x-1,p.y))p.x--;if(e.key=='ArrowRight'&&fits(p.m,p.x+1,p.y))p.x++;
 if(e.key=='ArrowDown')down();if(e.key==' ')while(down());
 if(e.key=='ArrowUp'){const m=p.m[0].map((_,i)=>p.m.map(r=>r[i]).reverse());for(const o of[0,-1,1,-2,2])if(fits(m,p.x+o,p.y)){p.m=m;p.x+=o;break}}draw()};
reset();setInterval(()=>{if(!over&&++t*50>=Math.max(100,600-lines*15)){t=0;down();draw()}},50);
