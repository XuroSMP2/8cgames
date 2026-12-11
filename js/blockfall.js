const cv=$('c'),g=cv.getContext('2d'),Q=30;
const SH=[[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],[[1,1],[1,1]],[[0,1,0],[1,1,1],[0,0,0]],[[1,0,0],[1,1,1],[0,0,0]],[[0,0,1],[1,1,1],[0,0,0]],[[1,1,0],[0,1,1],[0,0,0]],[[0,1,1],[1,1,0],[0,0,0]]];
const COL=['#22d3ee','#facc15','#c084fc','#60a5fa','#fb923c','#f87171','#4ade80'];
let b,p,next,held,canHold,bag=[],lines,score,t,state='start';
const level=()=>1+Math.floor(lines/10);
const fits=(m,x,y)=>m.every((r,j)=>r.every((v,i)=>!v||(x+i>=0&&x+i<10&&y+j<20&&(y+j<0||!b[y+j][x+i]))));
const draw1=()=>{if(!bag.length)bag=[0,1,2,3,4,5,6].sort(()=>Math.random()-.5);return bag.pop()};
function spawn(k){if(k===undefined){k=next;next=draw1()}p={k,m:SH[k],x:SH[k].length==2?4:3,y:0};
 if(!fits(p.m,p.x,p.y)){state='over';sfx('bad');best('blockfall',score);overlay('Game Over',score+' Punkte','Nochmal',start)}}
function reset(){b=Array.from({length:20},()=>Array(10).fill(0));bag=[];lines=score=t=0;held=null;canHold=true;next=draw1();spawn()}
function start(){state='run';hide();reset()}
function lock(){p.m.forEach((r,j)=>r.forEach((v,i)=>{if(v&&p.y+j>=0)b[p.y+j][p.x+i]=COL[p.k]}));
 const before=b.length;b=b.filter(r=>r.some(v=>!v));const n=before-b.length;while(b.length<20)b.unshift(Array(10).fill(0));
 score+=[0,100,300,500,800][n]*level();lines+=n;sfx(n==4?'win':n?'good':'hit');canHold=true;best('blockfall',score);spawn()}
const on=f=>()=>{if(state=='run')f()};
const move=dx=>on(()=>{if(fits(p.m,p.x+dx,p.y))p.x+=dx});
const soft=on(()=>{if(fits(p.m,p.x,p.y+1)){p.y++;score++;t=0}else lock()});
const hard=on(()=>{while(fits(p.m,p.x,p.y+1)){p.y++;score+=2}lock()});
const rotate=on(()=>{const m=p.m[0].map((_,i)=>p.m.map(r=>r[i]).reverse());
 for(const[dx,dy]of[[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1]])if(fits(m,p.x+dx,p.y+dy)){p.m=m;p.x+=dx;p.y+=dy;sfx('move');break}});
const hold=on(()=>{if(!canHold)return;const k=p.k,h=held;held=k;canHold=false;spawn(h===null?undefined:h)});
function pause(){if(state=='run'){state='pause';overlay('Pause','','Weiter',()=>state='run')}else if(state=='pause'){state='run';hide()}}
const K={ArrowLeft:move(-1),ArrowRight:move(1),ArrowDown:soft,ArrowUp:rotate,' ':hard,c:hold,p:pause};
addEventListener('keydown',e=>{if(K[e.key]){e.preventDefault();if(e.repeat&&(e.key==' '||e.key=='c'||e.key=='p'))return;K[e.key]()}});
pad([['◀',move(-1),true],['▶',move(1),true],['⟳',rotate],['▼',soft,true],['⤓',hard],['Halt',hold],['⏸',pause]]);
cv.onclick=rotate;
function cell(x,y,c,s=Q){g.fillStyle=c;g.beginPath();g.roundRect(x+1,y+1,s-2,s-2,5);g.fill();g.fillStyle='#ffffff30';g.fillRect(x+5,y+4,s-10,3)}
const shape=(m,x,y,c,s)=>m.forEach((r,j)=>r.forEach((v,i)=>v&&cell(x+i*s,y+j*s,c,s)));
function draw(){g.clearRect(0,0,420,600);g.fillStyle='#131734';for(let x=0;x<10;x++)for(let y=0;y<20;y++)g.fillRect(x*Q+1,y*Q+1,Q-2,Q-2);
 b.forEach((r,y)=>r.forEach((v,x)=>v&&cell(x*Q,y*Q,v)));
 if(state!='over'){let gy=p.y;while(fits(p.m,p.x,gy+1))gy++;shape(p.m,p.x*Q,gy*Q,'#ffffff22',Q);shape(p.m,p.x*Q,p.y*Q,COL[p.k],Q)}
 g.fillStyle='#9aa2c7';g.font='18px system-ui';g.fillText('Nächster',320,30);g.fillText('Halten (C)',320,160);
 shape(SH[next],320,45,COL[next],22);if(held!==null)shape(SH[held],320,175,COL[held],22);
 stat([['Punkte',score],['Level',level()],['Reihen',lines],['Rekord',best('blockfall')]])}
function update(){if(state=='run'&&++t>=Math.max(5,48-(level()-1)*5)){t=0;if(fits(p.m,p.x,p.y+1))p.y++;else lock()}}
reset();overlay('Blockfall','Fülle ganze Reihen','Start',start);run(update,draw);
