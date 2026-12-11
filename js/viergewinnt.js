const cv=$('c'),g=cv.getContext('2d');let b,p,line,n,fall,hover=3,wins=[0,0],busy,timer;
const COL=['#0a0b14','#ff5d6c','#ffd54a'],NAME=['','Rot','Gelb'],ai=()=>+$('mode').value;
function reset(){clearTimeout(timer);b=Array.from({length:6},()=>Array(7).fill(0));p=1;line=null;n=0;fall=null;busy=false;hide()}
const row=x=>{for(let r=5;r>=0;r--)if(!b[r][x])return r;return -1};
function won(r,x,q){for(const[a,d]of[[0,1],[1,0],[1,1],[1,-1]]){const c=[[r,x]];for(const s of[1,-1])for(let i=1;b[r+a*i*s]?.[x+d*i*s]===q;i++)c.push([r+a*i*s,x+d*i*s]);if(c.length>=4)return c}return null}
// Computer: Minimax mit Alpha-Beta-Suche
function rate(){let s=0;for(let r=0;r<6;r++)for(let x=0;x<7;x++){if(b[r][x])s+=(b[r][x]==2?1:-1)*(3-Math.abs(x-3));
 for(const[a,d]of[[0,1],[1,0],[1,1],[1,-1]]){let m=0,o=0,i=0;for(;i<4;i++){const v=b[r+a*i]?.[x+d*i];if(v===undefined)break;if(v==2)m++;else if(v==1)o++}
  if(i==4){if(!o)s+=[0,0,5,40,0][m];if(!m)s-=[0,0,5,50,0][o]}}}return s}
function search(depth,al,be,q){let top=q==2?-1e9:1e9,col=-1,any=false;
 for(const x of[3,2,4,1,5,0,6]){const r=row(x);if(r<0)continue;any=true;b[r][x]=q;
  const v=won(r,x,q)?(q==2?1:-1)*(1e6+depth):depth<=1?rate():search(depth-1,al,be,3-q)[0];b[r][x]=0;
  if(q==2?v>top:v<top){top=v;col=x}if(q==2)al=Math.max(al,v);else be=Math.min(be,v);if(al>=be)break}
 return any?[top,col]:[0,-1]}
function drop(x){if(busy||line||n==42||x<0||x>6)return;const r=row(x);if(r<0)return;busy=true;fall={x,r,q:p,y:-35,v:0}}
function land(){const{x,r,q}=fall;fall=null;b[r][x]=q;n++;sfx('hit');line=won(r,x,q);
 if(line){wins[q-1]++;sfx(ai()&&q==2?'bad':'win');timer=setTimeout(()=>overlay(ai()?(q==1?'Gewonnen!':'Computer gewinnt'):NAME[q]+' gewinnt!','','Nochmal',reset),900);return}
 if(n==42){overlay('Unentschieden','','Nochmal',reset);return}
 p=3-p;if(ai()&&p==2)timer=setTimeout(()=>{busy=false;drop(search(ai(),-1e9,1e9,2)[1])},250);else busy=false}
const col=e=>{const r=cv.getBoundingClientRect();return Math.floor((e.clientX-r.left)/r.width*7)};
cv.onpointermove=e=>hover=col(e);cv.onclick=e=>drop(col(e));
addEventListener('keydown',e=>{if(e.key>='1'&&e.key<='7')drop(e.key-1)});
$('new').onclick=reset;$('mode').onchange=e=>{e.target.blur();wins=[0,0];reset()};
function disc(x,y,c){g.fillStyle=c;g.beginPath();g.arc(x,y,29,0,7);g.fill()}
function update(){if(fall){fall.v+=1.6;fall.y+=fall.v;if(fall.y>=fall.r*70+35)land()}}
function draw(){g.fillStyle='#2b3a8c';g.fillRect(0,0,490,420);
 b.forEach((q,r)=>q.forEach((v,x)=>disc(x*70+35,r*70+35,COL[v])));
 if(!busy&&!line&&row(hover)>=0&&hover>=0&&hover<7){g.globalAlpha=.35;disc(hover*70+35,row(hover)*70+35,COL[p]);g.globalAlpha=1}
 if(fall)disc(fall.x*70+35,Math.min(fall.y,fall.r*70+35),COL[fall.q]);
 if(line){g.strokeStyle='#fff';g.lineWidth=5;line.forEach(([r,x])=>{g.beginPath();g.arc(x*70+35,r*70+35,29,0,7);g.stroke()})}
 stat([['Am Zug',line||n==42?'–':ai()&&p==2?'Computer':NAME[p]],[ai()?'Du':'Rot',wins[0]],[ai()?'Computer':'Gelb',wins[1]]])}
reset();run(update,draw);
