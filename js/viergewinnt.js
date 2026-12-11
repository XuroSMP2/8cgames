const c=document.getElementById('c'),g=c.getContext('2d'),info=document.getElementById('info');let b,p,win,n;
const COL=['#232842','#f87171','#facc15'],NAME=['','Rot','Gelb'];
function reset(){b=Array.from({length:6},()=>Array(7).fill(0));p=1;win=0;n=0;draw()}
function won(r,x){return[[0,1],[1,0],[1,1],[1,-1]].some(([a,d])=>{let k=1;for(const s of[1,-1])for(let i=1;b[r+a*i*s]?.[x+d*i*s]==p;i++)k++;return k>=4})}
c.onclick=e=>{if(win||n==42)return;const x=(e.clientX-c.getBoundingClientRect().left)/c.getBoundingClientRect().width*7|0;
 for(let r=5;r>=0;r--)if(x>=0&&x<7&&!b[r][x]){b[r][x]=p;n++;if(won(r,x))win=p;else p=3-p;break}draw()};
function draw(){g.clearRect(0,0,490,420);b.forEach((row,r)=>row.forEach((v,x)=>{g.fillStyle=COL[v];g.beginPath();g.arc(x*70+35,r*70+35,29,0,7);g.fill()}));
 info.textContent=win?NAME[win]+' gewinnt!':n==42?'Unentschieden':NAME[p]+' ist dran'}
reset();
