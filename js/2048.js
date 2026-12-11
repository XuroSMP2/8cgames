const box=$('b');let v,score,prev,won,merged=[],fresh=-1;
const COL={2:'#475083',4:'#5560a0',8:'#d9822b',16:'#e06a2f',32:'#e5533d',64:'#e5383b',128:'#d4a017',256:'#caa81a',512:'#3fa65c',1024:'#2e8f8a',2048:'#8b5cf6'};
function add(){const f=v.map((x,i)=>x?-1:i).filter(i=>i>=0);fresh=f[Math.random()*f.length|0];v[fresh]=Math.random()<.9?2:4}
const stuck=()=>v.every((x,i)=>x&&(i%4==3||x!=v[i+1])&&(i>11||x!=v[i+4]));
function save(){store.set('2048state',{v,score,won});best('2048',score)}
function reset(){hide();v=Array(16).fill(0);score=0;won=false;prev=null;merged=[];add();add();save();draw()}
const line=(d,i)=>[0,1,2,3].map(j=>d=='L'?i*4+j:d=='R'?i*4+3-j:d=='U'?j*4+i:(3-j)*4+i);
function move(d){if(document.querySelector('.overlay:not([hidden])'))return;const before={v:[...v],score};let ch=false,gain=0;merged=[];
 for(let i=0;i<4;i++){const ix=line(d,i),t=ix.map(k=>v[k]).filter(x=>x),o=[];
  for(let a=0;a<t.length;a++){if(t[a]==t[a+1]){o.push(t[a]*2);gain+=t[a]*2;merged.push(ix[o.length-1]);a++}else o.push(t[a])}
  ix.forEach((k,j)=>{if(v[k]!=(o[j]||0))ch=true;v[k]=o[j]||0})}
 if(!ch)return;prev=before;score+=gain;add();sfx(gain?'good':'move');save();draw();
 if(!won&&v.includes(2048)){won=true;save();sfx('win');overlay('2048!','Du hast es geschafft','Weiterspielen')}
 else if(stuck()){sfx('bad');overlay('Keine Züge mehr',score+' Punkte','Neues Spiel',reset)}}
function draw(){box.innerHTML=v.map((x,i)=>`<div data-i="${i}" style="aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:8px;font-weight:800;font-size:${x>999?22:28}px;background:${x?COL[x]||'#111':'#252a4a'}">${x||''}</div>`).join('');
 [...merged,fresh].forEach(i=>box.children[i]?.animate([{transform:i==fresh?'scale(.4)':'scale(1.18)'},{transform:'scale(1)'}],130));
 stat([['Punkte',score],['Rekord',best('2048')]])}
const K={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D',a:'L',d:'R',w:'U',s:'D'};
addEventListener('keydown',e=>{if(K[e.key]){e.preventDefault();move(K[e.key])}});swipe(box,move);
$('new').onclick=reset;
$('undo').onclick=()=>{if(!prev)return;hide();v=prev.v;score=prev.score;prev=null;merged=[];fresh=-1;save();draw()};
const s=store.get('2048state',null);
if(s&&Array.isArray(s.v)&&s.v.length==16){({v,score,won}=s);draw()}else reset();
