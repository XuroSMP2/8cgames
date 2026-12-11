const cv=$('c'),g=cv.getContext('2d'),H=80;
let l,r,ball,a,z,wait,state='start',trail=[];const keys={},touch=new Map();
const two=()=>$('mode').value==='0';
function serve(d){ball={x:300,y:200,vx:d*5,vy:Math.random()*5-2.5};wait=45;trail=[]}
function reset(){l=r=160;a=z=0;serve(Math.random()<.5?1:-1)}
function start(){reset();state='run';hide()}
const clamp=v=>Math.max(0,Math.min(400-H,v));
function point(e){const box=cv.getBoundingClientRect(),x=(e.clientX-box.left)/box.width,y=clamp((e.clientY-box.top)*400/box.height-H/2);if(two()&&x>.5)r=y;else l=y}
cv.onpointermove=cv.onpointerdown=point;
function pause(){if(state=='run'){state='pause';overlay('Pause','','Weiter',()=>state='run')}else if(state=='pause'){state='run';hide()}}
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code.startsWith('Arrow')||e.code=='Space')e.preventDefault();if(e.code=='KeyP')pause()});
addEventListener('keyup',e=>keys[e.code]=false);
$('mode').onchange=e=>{e.target.blur();ask()};pad([['⏸',pause]]);
function bounce(py,dir){const off=(ball.y-py-H/2)/(H/2),sp=Math.min(12,Math.hypot(ball.vx,ball.vy)*1.06),an=Math.max(-1,Math.min(1,off))*1;ball.vx=dir*sp*Math.cos(an);ball.vy=sp*Math.sin(an);sfx('hit')}
function update(){if(state!='run')return;
 l=clamp(l+((keys.KeyS?1:0)-(keys.KeyW?1:0))*7);
 const arrows=((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0))*7;
 if(two())r=clamp(r+arrows);else{l=clamp(l+arrows);const ai=+$('mode').value,goal=ball.vx>0?ball.y-H/2+Math.sin(performance.now()/700)*28:160;r=clamp(r+Math.max(-ai,Math.min(ai,goal-r)))}
 if(wait){wait--;return}
 const ox=ball.x;ball.x+=ball.vx;ball.y+=ball.vy;trail.push([ball.x,ball.y]);if(trail.length>8)trail.shift();
 if(ball.y<7){ball.y=7;ball.vy=Math.abs(ball.vy)}if(ball.y>393){ball.y=393;ball.vy=-Math.abs(ball.vy)}
 if(ball.vx<0&&ox>=27&&ball.x<27&&ball.y>l-7&&ball.y<l+H+7){ball.x=27;bounce(l,1)}
 if(ball.vx>0&&ox<=573&&ball.x>573&&ball.y>r-7&&ball.y<r+H+7){ball.x=573;bounce(r,-1)}
 if(ball.x<-10){z++;sfx('bad');serve(1)}if(ball.x>610){a++;sfx('good');serve(-1)}
 if(a>=7||z>=7){state='over';sfx('win');overlay(two()?(a>z?'Links gewinnt!':'Rechts gewinnt!'):(a>z?'Gewonnen!':'Verloren'),a+' : '+z,'Revanche',start)}}
function draw(){g.clearRect(0,0,600,400);g.fillStyle='#2e355c';for(let i=6;i<400;i+=24)g.fillRect(298,i,4,12);
 g.font='bold 64px system-ui';g.textAlign='center';g.fillStyle='#ffffff30';g.fillText(a,230,80);g.fillText(z,370,80);
 g.fillStyle='#7cf0ff';g.beginPath();g.roundRect(10,l,12,H,6);g.fill();g.fillStyle='#ff8fd0';g.beginPath();g.roundRect(578,r,12,H,6);g.fill();
 trail.forEach(([x,y],i)=>{g.fillStyle=`rgba(255,255,255,${i/20})`;g.beginPath();g.arc(x,y,i*.8,0,7);g.fill()});
 g.fillStyle='#fff';g.beginPath();g.arc(ball.x,ball.y,7,0,7);g.fill();stat([[two()?'Links':'Du',a],[two()?'Rechts':'Computer',z]])}
const ask=()=>{reset();state='start';overlay('Paddelduell',two()?'Links: W/S · Rechts: ↑/↓':'Du spielst links','Start',start)};
ask();run(update,draw);
