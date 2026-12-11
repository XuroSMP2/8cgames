const cv=$('c'),g=cv.getContext('2d');
let px,pw,balls,bricks,drops,bits,lives,score,lv,wide,state='start';const keys={};
function build(){bricks=[];const rows=Math.min(8,3+lv);for(let r=0;r<rows;r++)for(let i=0;i<10;i++){
 if(lv%3==2&&(i+r)%2)continue;if(lv%3==0&&(i<r/2||i>9-r/2))continue;
 bricks.push({x:i*59+7,y:r*22+30,hp:lv>1&&r<Math.min(3,lv-1)?2:1,h:r*45})}park()}
function park(){balls=[{x:px+pw/2,y:393,vx:0,vy:0,stuck:true}];drops=[];wide=0;pw=100}
function start(){lives=3;score=0;lv=1;pw=100;px=250;bits=[];state='run';hide();build()}
function launch(){if(state!='run')return;const sp=5+Math.min(3,lv*.4);balls.forEach(b=>{if(b.stuck){b.stuck=false;const an=(Math.random()-.5)*.9;b.vx=sp*Math.sin(an);b.vy=-sp*Math.cos(an)}})}
const clamp=v=>Math.max(0,Math.min(600-pw,v));
cv.onpointermove=e=>{if(state!='run')return;const r=cv.getBoundingClientRect();px=clamp((e.clientX-r.left)*600/r.width-pw/2)};
cv.onpointerup=launch;cv.onpointerdown=e=>cv.onpointermove(e);
function pause(){if(state=='run'){state='pause';overlay('Pause','','Weiter',()=>state='run')}else if(state=='pause'){state='run';hide()}}
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code.startsWith('Arrow')||e.code=='Space')e.preventDefault();if(e.code=='Space')launch();if(e.code=='KeyP')pause()});
addEventListener('keyup',e=>keys[e.code]=false);pad([['⏸',pause]]);
function apply(k){sfx('good');if(k=='W'){wide=600;pw=160;px=clamp(px)}else if(k=='♥')lives++;else{const b=balls[0];if(b&&!b.stuck){const sp=Math.hypot(b.vx,b.vy);for(const d of[-.5,.5])balls.push({x:b.x,y:b.y,vx:sp*Math.sin(d),vy:-sp*Math.cos(d)})}}}
function update(){if(state!='run')return;px=clamp(px+((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*9);if(wide&&!--wide)pw=100;
 for(const b of balls){if(b.stuck){b.x=px+pw/2;continue}
  b.x+=b.vx;b.y+=b.vy;if(b.x<7){b.x=7;b.vx=Math.abs(b.vx)}if(b.x>593){b.x=593;b.vx=-Math.abs(b.vx)}if(b.y<7){b.y=7;b.vy=Math.abs(b.vy)}
  if(b.vy>0&&b.y>=393&&b.y<406&&b.x>px-7&&b.x<px+pw+7){const sp=Math.hypot(b.vx,b.vy),an=Math.max(-1,Math.min(1,(b.x-px-pw/2)/(pw/2)))*1.1;b.vx=sp*Math.sin(an);b.vy=-sp*Math.cos(an);sfx('move')}
  const i=bricks.findIndex(k=>b.x>k.x-6&&b.x<k.x+60&&b.y>k.y-6&&b.y<k.y+24);
  if(i>=0){const k=bricks[i];const side=Math.min(b.x-(k.x-6),k.x+60-b.x)<Math.min(b.y-(k.y-6),k.y+24-b.y);
   if(side)b.vx=b.x<k.x+27?-Math.abs(b.vx):Math.abs(b.vx);else b.vy=b.y<k.y+9?-Math.abs(b.vy):Math.abs(b.vy);
   sfx('hit');if(--k.hp<1){bricks.splice(i,1);score+=10*lv;for(let n=0;n<8;n++)bits.push({x:k.x+27,y:k.y+9,vx:Math.random()*6-3,vy:Math.random()*4-3,t:30,h:k.h});
    if(Math.random()<.13)drops.push({x:k.x+27,y:k.y,k:['W','M','♥'][Math.random()<.15?2:Math.random()*2|0]})}}}
 balls=balls.filter(b=>b.y<430);
 drops.forEach(d=>{d.y+=2.5;if(d.y>388&&d.y<412&&d.x>px-10&&d.x<px+pw+10){d.got=true;apply(d.k)}});drops=drops.filter(d=>!d.got&&d.y<440);
 bits.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.2;q.t--});bits=bits.filter(q=>q.t>0);
 best('mauer',score);
 if(!balls.length){sfx('bad');if(--lives>0)park();else{state='over';overlay('Game Over',score+' Punkte','Nochmal',start)}}
 if(!bricks.length){lv++;sfx('win');build();state='pause';overlay('Geschafft!','Weiter zu Level '+lv,'Los',()=>state='run')}}
function box(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,5);g.fill()}
function draw(){g.clearRect(0,0,600,420);bricks.forEach(k=>{box(k.x,k.y,54,18,`hsl(${k.h},75%,${k.hp>1?42:62}%)`);if(k.hp>1){g.strokeStyle='#fff9';g.strokeRect(k.x+4,k.y+4,46,10)}});
 bits.forEach(q=>{g.fillStyle=`hsl(${q.h},75%,65%)`;g.fillRect(q.x,q.y,4,4)});box(px,400,pw,11,'#7c8cff');
 g.font='bold 14px system-ui';g.textAlign='center';drops.forEach(d=>{box(d.x-13,d.y-9,26,18,'#ffd54a');g.fillStyle='#111';g.fillText(d.k,d.x,d.y+5)});
 g.fillStyle='#fff';balls.forEach(b=>{g.beginPath();g.arc(b.x,b.y,7,0,7);g.fill()});
 stat([['Punkte',score],['Leben',lives],['Level',lv],['Rekord',best('mauer')]])}
lives=3;score=0;lv=1;pw=100;px=250;bits=[];build();overlay('Mauerbrecher','Räume alle Steine ab','Start',start);run(update,draw);
