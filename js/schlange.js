const g=document.getElementById('c').getContext('2d'),info=document.getElementById('info'),N=20;
let s,d,next,food,over,score;
function apple(){do food=[Math.random()*N|0,Math.random()*N|0];while(s.some(q=>q[0]==food[0]&&q[1]==food[1]))}
function reset(){s=[[8,10],[7,10],[6,10]];d=next=[1,0];over=false;score=0;apple()}
const K={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
onkeydown=e=>{const n=K[e.key];if(n){e.preventDefault();if(n[0]!=-d[0]||n[1]!=-d[1])next=n}if(e.key==' '){e.preventDefault();reset()}};
function step(){if(!over){d=next;const h=[s[0][0]+d[0],s[0][1]+d[1]],eat=h[0]==food[0]&&h[1]==food[1];
 if(h.some(v=>v<0||v>=N)||s.slice(0,eat?s.length:-1).some(q=>q[0]==h[0]&&q[1]==h[1]))over=true;
 else{s.unshift(h);if(eat){score++;apple()}else s.pop()}}
 g.clearRect(0,0,400,400);g.fillStyle='#e5484d';g.fillRect(food[0]*20+2,food[1]*20+2,16,16);
 g.fillStyle='#4ade80';s.forEach(q=>g.fillRect(q[0]*20+1,q[1]*20+1,18,18));
 info.textContent='Punkte: '+score+(over?' — Game Over (Leertaste)':'')}
reset();setInterval(step,110);
