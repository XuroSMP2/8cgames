const cv=$('c'),g=cv.getContext('2d'),N=20,S=24;
let s,d,queue,food,gold,score,tick,state='start',wrap=store.get('wrap',false);
const free=()=>{let p;do p=[Math.random()*N|0,Math.random()*N|0];while(s.some(q=>q[0]==p[0]&&q[1]==p[1])||(food&&food[0]==p[0]&&food[1]==p[1]));return p};
function reset(){s=[[8,10],[7,10],[6,10]];d=[1,0];queue=[];score=0;tick=0;gold=null;food=null;food=free()}
function start(){reset();state='run';hide()}
const DIR={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]};
function turn(k){const n=DIR[k],l=queue.length?queue[queue.length-1]:d;if(state=='run'&&queue.length<3&&n[0]!=-l[0]&&n[1]!=-l[1])queue.push(n)}
function pause(){if(state=='run'){state='pause';overlay('Pause','','Weiter',()=>state='run')}else if(state=='pause'){state='run';hide()}else start()}
const K={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D',a:'L',d:'R',w:'U',s:'D'};
addEventListener('keydown',e=>{if(K[e.key]){e.preventDefault();turn(K[e.key])}if(e.key==' '||e.key=='p'){e.preventDefault();pause()}});
swipe(cv,turn);pad([['⏸',pause]]);
const label=()=>$('wrap').textContent=wrap?'Wände: offen':'Wände: tödlich';
$('wrap').onclick=()=>{wrap=!wrap;store.set('wrap',wrap);label();state='start';reset();ask()};
function step(){if(queue.length)d=queue.shift();let h=[s[0][0]+d[0],s[0][1]+d[1]];if(wrap)h=h.map(v=>(v+N)%N);
 const at=p=>p&&p[0]==h[0]&&p[1]==h[1],eat=at(food),eg=gold&&at(gold.p);
 if(h.some(v=>v<0||v>=N)||s.slice(0,eat||eg?s.length:-1).some(at)){state='over';sfx('bad');best('schlange',score);overlay('Game Over',score+' Punkte','Nochmal',start);return}
 s.unshift(h);
 if(eat){score++;food=free();sfx('good');if(!gold&&Math.random()<.2)gold={p:free(),t:50}}else if(eg){score+=5;gold=null;sfx('win')}else s.pop();
 if(gold&&--gold.t<0)gold=null;best('schlange',score)}
function update(){if(state=='run'&&++tick>=Math.max(4,9-Math.floor(score/8))){tick=0;step()}}
function dot(p,c,r){g.fillStyle=c;g.beginPath();g.roundRect(p[0]*S+1,p[1]*S+1,S-2,S-2,r);g.fill()}
function draw(){for(let x=0;x<N;x++)for(let y=0;y<N;y++){g.fillStyle=(x+y)%2?'#10132a':'#131734';g.fillRect(x*S,y*S,S,S)}
 dot(food,'#ff5d6c',12);if(gold)dot(gold.p,'#ffd54a',12);
 s.forEach((q,i)=>dot(q,i?`hsl(140,65%,${Math.max(35,60-i)}%)`:'#9dffbd',7));
 g.fillStyle='#0b2a17';g.beginPath();g.arc(s[0][0]*S+12+d[0]*5,s[0][1]*S+12+d[1]*5,3,0,7);g.fill();
 stat([['Punkte',score],['Rekord',best('schlange')]])}
const ask=()=>overlay('Schlange','Friss die Früchte, beiß dich nicht','Start',start);
label();reset();ask();run(update,draw);
