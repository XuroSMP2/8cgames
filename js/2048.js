const box=document.getElementById('b'),info=document.getElementById('info');let v,score;
function add(){const f=v.map((x,i)=>x?-1:i).filter(i=>i>=0);v[f[Math.random()*f.length|0]]=Math.random()<.9?2:4}
function reset(){v=Array(16).fill(0);score=0;add();add();draw()}
const line=(d,i)=>[0,1,2,3].map(j=>d=='L'?i*4+j:d=='R'?i*4+3-j:d=='U'?j*4+i:(3-j)*4+i);
function slide(a){const t=a.filter(x=>x),o=[];for(let i=0;i<t.length;i++){if(t[i]==t[i+1]){o.push(t[i]*2);score+=t[i]*2;i++}else o.push(t[i])}while(o.length<4)o.push(0);return o}
function move(d){let ch=false;for(let i=0;i<4;i++){const ix=line(d,i),o=slide(ix.map(k=>v[k]));ix.forEach((k,j)=>{if(v[k]!=o[j])ch=true;v[k]=o[j]})}if(ch){add();draw()}}
function draw(){box.innerHTML=v.map(x=>`<div style="height:80px;display:flex;align-items:center;justify-content:center;border-radius:8px;font-weight:700;font-size:24px;background:${x?`hsl(${45-Math.log2(x)*9},70%,45%)`:'#232842'}">${x||''}</div>`).join('');
 const stuck=v.every((x,i)=>x&&(i%4==3||x!=v[i+1])&&(i>11||x!=v[i+4]));
 info.textContent='Punkte: '+score+(v.includes(2048)?' — 2048 erreicht!':'')+(stuck?' — Keine Züge mehr':'')}
const K={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D'};
onkeydown=e=>{if(K[e.key]){e.preventDefault();move(K[e.key])}};
let s;box.onpointerdown=e=>s=[e.clientX,e.clientY];onpointerup=e=>{if(!s)return;const x=e.clientX-s[0],y=e.clientY-s[1];s=null;if(Math.max(Math.abs(x),Math.abs(y))>30)move(Math.abs(x)>Math.abs(y)?(x<0?'L':'R'):(y<0?'U':'D'))};
reset();
