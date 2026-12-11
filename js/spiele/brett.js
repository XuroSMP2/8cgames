// ---------- Brettspiele ----------
const B='Brett';
const lineAt=(b,w,h,i,len)=>{const x=i%w,y=i/w|0,q=b[i];if(!q)return null;for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const c=[i];for(const s of[1,-1])for(let k=1;;k++){const X=x+dx*k*s,Y=y+dy*k*s;if(X<0||Y<0||X>=w||Y>=h||b[Y*w+X]!==q)break;c.push(Y*w+X)}if(c.length>=len)return c}return null};
const mark=(cells,list)=>list.forEach(i=>cells[i].classList.add('hl'));

game('tictactoe','⭕','Drei in einer Reihe',B,'Du bist ✕ und beginnst.',a=>{
 const b=Array(9).fill(0);let busy=false;
 const cells=a.grid(3,3,{size:90,gap:6,click:i=>{if(busy||b[i])return;if(!put(i,1)){busy=true;a.later(()=>{put(move(),2);busy=false},300)}}});
 const put=(i,q)=>{b[i]=q;cells[i].textContent=q==1?'✕':'◯';sfx('move');const l=lineAt(b,3,3,i,3);if(l){mark(cells,l);q==1?a.win():a.lose();return true}if(b.every(v=>v)){a.end('Unentschieden');return true}return false};
 const score=(q)=>{let top=-2;for(let i=0;i<9;i++)if(!b[i]){b[i]=q;const v=lineAt(b,3,3,i,3)?1:b.every(x=>x)?0:-score(3-q);b[i]=0;if(v>top)top=v}return top};
 const move=()=>{const free=b.map((v,i)=>v?-1:i).filter(i=>i>=0);if(Math.random()<.25)return pick(free);const r=free.map(i=>{b[i]=2;const v=lineAt(b,3,3,i,3)?1:b.every(x=>x)?0:-score(1);b[i]=0;return[v+Math.random()*.1,i]});return r.sort((x,y)=>y[0]-x[0])[0][1]};
});

game('fuenf','⚫','Fünf in Reihe',B,'Du bist Schwarz. Fünf Steine in einer Linie gewinnen.',a=>{
 const N=13,b=Array(N*N).fill(0);let busy=false,last;
 const cells=a.grid(N,N,{size:34,gap:2,click:i=>{if(busy||b[i])return;if(!put(i,1)){busy=true;a.later(()=>{put(move(),2);busy=false},200)}}});
 const put=(i,q)=>{b[i]=q;cells[i].textContent=q==1?'⚫':'⚪';last?.classList.remove('hl');last=cells[i];last.classList.add('hl');sfx('move');const l=lineAt(b,N,N,i,5);if(l){mark(cells,l);q==1?a.win():a.lose();return true}if(b.every(v=>v)){a.end('Unentschieden');return true}return false};
 const value=(i,q)=>{const x=i%N,y=i/N|0;let sum=0;for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){let n=1,open=0;for(const s of[1,-1])for(let k=1;k<6;k++){const X=x+dx*k*s,Y=y+dy*k*s,v=X<0||Y<0||X>=N||Y>=N?-1:b[Y*N+X];if(v===q)n++;else{if(v===0)open++;break}}sum+=n>=5?100000:n==4?(open==2?10000:open?900:0):n==3?(open==2?800:open?60:0):n==2?(open==2?50:open?8:0):open}return sum};
 const move=()=>{let top=-1,m=0;for(let i=0;i<N*N;i++)if(!b[i]){const v=value(i,2)*1.1+value(i,1)-(Math.abs(i%N-6)+Math.abs((i/N|0)-6))*.1;if(v>top){top=v;m=i}}return m};
});

game('umdreher','🔄','Umdreher',B,'Du bist Schwarz. Schließe weiße Steine ein, um sie umzudrehen. Punkte markieren gültige Züge.',a=>{
 const b=Array(64).fill(0);b[27]=b[36]=2;b[28]=b[35]=1;let turn=1;
 const flips=(i,q)=>{if(b[i])return[];const out=[];for(const dx of[-1,0,1])for(const dy of[-1,0,1]){if(!dx&&!dy)continue;let x=i%8+dx,y=(i/8|0)+dy;const run=[];while(x>=0&&y>=0&&x<8&&y<8&&b[y*8+x]==3-q){run.push(y*8+x);x+=dx;y+=dy}if(run.length&&x>=0&&y>=0&&x<8&&y<8&&b[y*8+x]==q)out.push(...run)}return out};
 const moves=q=>[...b.keys()].filter(i=>flips(i,q).length);
 const cells=a.grid(8,8,{size:46,gap:2,click:i=>{if(turn==1&&flips(i,1).length)play(i,1)}});
 const draw=()=>{const m=turn==1?moves(1):[];cells.forEach((c,i)=>{c.textContent=b[i]==1?'⚫':b[i]==2?'⚪':m.includes(i)?'·':''});a.stat([['Du',b.filter(v=>v==1).length],['Computer',b.filter(v=>v==2).length]])};
 const play=(i,q)=>{const f=flips(i,q);[i,...f].forEach(k=>b[k]=q);sfx('move');next(3-q)};
 const next=q=>{if(!moves(q).length){q=3-q;if(!moves(q).length){draw();const d=b.filter(v=>v==1).length-b.filter(v=>v==2).length;return d>0?a.win():d<0?a.lose():a.end('Unentschieden')}}turn=q;draw();if(q==2)a.later(ai,500)};
 const ai=()=>{const w=i=>{const x=Math.min(i%8,7-i%8),y=Math.min(i/8|0,7-(i/8|0));return x==0&&y==0?60:x<=1&&y<=1?-25:x==0||y==0?8:0};
  play(moves(2).sort((p,q)=>w(q)+flips(q,2).length-w(p)-flips(p,2).length)[0],2)};
 draw();
});

game('dame','♟️','Dame',B,'Du spielst weiß (unten). Steine ziehen diagonal vorwärts, Schlagen ist Pflicht, Damen ziehen ein Feld in alle Richtungen.',a=>{
 const b=Array(64).fill(null);for(let i=0;i<64;i++)if((i%8+(i/8|0))%2){if(i<24)b[i]={q:2};else if(i>=40)b[i]={q:1}}
 let sel=null,turn=1,chain=null,quiet=0;
 const moves=(i,jumps)=>{const p=b[i],out=[];for(const dy of p.k?[-1,1]:[p.q==1?-1:1])for(const dx of[-1,1]){const x=i%8+dx,y=(i/8|0)+dy;if(x<0||y<0||x>7||y>7)continue;const j=y*8+x;if(!b[j]){if(!jumps)out.push({from:i,to:j})}else if(jumps&&b[j].q!=p.q){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<8&&Y<8&&!b[Y*8+X])out.push({from:i,to:Y*8+X,take:j})}}return out};
 const all=q=>{const own=[...b.keys()].filter(i=>b[i]?.q==q);let m=own.flatMap(i=>moves(i,true));return m.length?m:own.flatMap(i=>moves(i,false))};
 const legal=()=>chain!==null?moves(chain,true):all(turn);
 const cells=a.grid(8,8,{size:48,gap:1,click:i=>{if(turn!=1)return;const m=legal().find(m=>m.from===sel&&m.to==i);if(m)return play(m);if(legal().some(m=>m.from==i)){sel=i;draw()}}});
 const draw=()=>{const m=turn==1?legal():[];cells.forEach((c,i)=>{const p=b[i];c.textContent=p?(p.q==1?(p.k?'👑':'⚪'):(p.k?'🤴':'🔴')):m.some(x=>x.from===sel&&x.to==i)?'·':'';c.style.background=(i%8+(i/8|0))%2?'#4a3b32':'#c9b79c';c.style.outline=i===sel?'3px solid #ffd54a':''});a.stat([['Du',b.filter(p=>p?.q==1).length],['Computer',b.filter(p=>p?.q==2).length]])};
 const play=m=>{const p=b[m.from];b[m.to]=p;b[m.from]=null;if(m.take!==undefined){b[m.take]=null;quiet=0}else quiet++;sfx('move');
  let promoted=false;if(!p.k&&(m.to<8&&p.q==1||m.to>55&&p.q==2)){p.k=true;promoted=true}
  if(m.take!==undefined&&!promoted&&moves(m.to,true).length){chain=m.to;sel=m.to}else{chain=null;sel=null;turn=3-turn}
  draw();if(quiet>60)return a.end('Unentschieden','Zu lange kein Schlag');if(!legal().length)return turn==1?a.lose():a.win();if(turn==2)a.later(ai,500)};
 const ai=()=>{const score=m=>{const p=b[m.from],was=b[m.to];b[m.to]=p;b[m.from]=null;const t=m.take!==undefined?b[m.take]:null;if(t)b[m.take]=null;
   const danger=[...b.keys()].some(i=>b[i]?.q==1&&moves(i,true).length);b[m.from]=p;b[m.to]=was;if(t)b[m.take]=t;
   return(t?10:0)-(danger?6:0)+(!p.k&&m.to>55?5:0)+(m.to%8==0||m.to%8==7?1:0)+Math.random()*2};
  play(legal().map(m=>[score(m),m]).sort((x,y)=>y[0]-x[0])[0][1])};
 draw();
});

game('kaestchen','🔳','Käsekästchen',B,'Klick auf eine Linie. Wer ein Kästchen schließt, bekommt es und ist nochmal dran.',a=>{
 const N=5,S=72,M=20,cv=a.canvas(N*S+M*2,N*S+M*2),lines=[],boxes=Array(N*N).fill(0);let turn=1;
 for(let y=0;y<=N;y++)for(let x=0;x<N;x++)lines.push({x,y,h:1,q:0});for(let y=0;y<N;y++)for(let x=0;x<=N;x++)lines.push({x,y,h:0,q:0});
 const find=(x,y,h)=>lines.find(l=>l.x==x&&l.y==y&&l.h==h);
 const sides=i=>{const x=i%N,y=i/N|0;return[find(x,y,1),find(x,y+1,1),find(x,y,0),find(x+1,y,0)]};
 const count=i=>sides(i).filter(l=>l.q).length;
 const mid=l=>[M+(l.x+(l.h?.5:0))*S,M+(l.y+(l.h?0:.5))*S];
 const draw=()=>{const g=cv.g;g.clearRect(0,0,cv.c.width,cv.c.height);const col=['#2e355c','#5ac8fa','#ff6b81'];
  boxes.forEach((q,i)=>{if(q){g.fillStyle=col[q]+'66';g.fillRect(M+i%N*S,M+(i/N|0)*S,S,S)}});
  lines.forEach(l=>{g.strokeStyle=col[l.q];g.lineWidth=8;g.beginPath();g.moveTo(M+l.x*S,M+l.y*S);g.lineTo(M+(l.x+l.h)*S,M+(l.y+1-l.h)*S);g.stroke()});
  g.fillStyle='#fff';for(let x=0;x<=N;x++)for(let y=0;y<=N;y++){g.beginPath();g.arc(M+x*S,M+y*S,6,0,7);g.fill()}
  a.stat([['Du',boxes.filter(v=>v==1).length],['Computer',boxes.filter(v=>v==2).length]])};
 const play=l=>{l.q=turn;let got=false;boxes.forEach((v,i)=>{if(!v&&count(i)==4){boxes[i]=turn;got=true}});sfx(got?'good':'move');draw();
  if(boxes.every(v=>v)){const d=boxes.filter(v=>v==1).length-boxes.filter(v=>v==2).length;return d>0?a.win():a.lose()}
  if(!got)turn=3-turn;if(turn==2)a.later(ai,350)};
 const ai=()=>{const free=lines.filter(l=>!l.q),adj=l=>[...boxes.keys()].filter(i=>sides(i).includes(l));
  play(free.find(l=>adj(l).some(i=>count(i)==3))||pick(free.filter(l=>adj(l).every(i=>count(i)<2)))||pick(free))};
 cv.tap((x,y)=>{if(turn!=1)return;const l=lines.filter(l=>!l.q).map(l=>{const[mx,my]=mid(l);return[Math.hypot(x-mx,y-my),l]}).sort((p,q)=>p[0]-q[0])[0];if(l&&l[0]<S*.4)play(l[1])});
 draw();
});

game('streichholz','🔥','Hölzchen ziehen',B,'Nimm beliebig viele Hölzer aus EINER Reihe. Wer das letzte nimmt, gewinnt.',a=>{
 const h=[3,5,7];let turn=1;const box=a.el('div','display:flex;flex-direction:column;gap:10px;align-items:center;padding:10px;min-height:200px');
 const draw=()=>{box.innerHTML='';h.forEach((n,r)=>{const row=document.createElement('div');for(let i=0;i<n;i++){const b=document.createElement('button');b.textContent='🕯️';b.style.cssText='padding:8px 4px;font-size:24px';b.onclick=()=>{if(a.live()&&turn==1)take(r,n-i)};row.appendChild(b)}box.appendChild(row)});a.stat([['Am Zug',turn==1?'Du':'Computer']])};
 const take=(r,k)=>{h[r]-=k;sfx('move');if(h.every(v=>!v)){draw();return turn==1?a.win():a.lose()}turn=3-turn;draw();if(turn==2)a.later(ai,700)};
 const ai=()=>{const x=h[0]^h[1]^h[2];let r=h.findIndex(v=>(v^x)<v);if(r<0||Math.random()<.2){r=pick([0,1,2].filter(i=>h[i]));return take(r,1+rand(h[r]))}take(r,h[r]-(h[r]^x))};
 draw();
});

game('kalaha','🫘','Kalaha',B,'Klick auf eine deiner Mulden (unten). Letzter Stein im eigenen Speicher: nochmal. In leerer eigener Mulde: Beute von gegenüber.',a=>{
 let s=[4,4,4,4,4,4,0,4,4,4,4,4,4,0],turn=0,msg='Du bist dran';
 const move=(b,i,p)=>{b=[...b];let n=b[i],k=i;b[i]=0;const skip=p?6:13,store=p?13:6;while(n){k=(k+1)%14;if(k==skip)continue;b[k]++;n--}
  const own=p?k>6&&k<13:k<6;if(own&&b[k]==1&&b[12-k]){b[store]+=b[12-k]+1;b[12-k]=b[k]=0}
  let again=k==store;const side=q=>b.slice(q*7,q*7+6).reduce((x,y)=>x+y);
  if(!side(0)||!side(1)){for(const q of[0,1]){b[q*7+6]+=side(q);b.fill(0,q*7,q*7+6)}again=false;return{b,over:true}}return{b,again}};
 const eva=(b,d,p)=>{if(!d)return b[13]-b[6];let top=p?-99:99;for(let i=p*7;i<p*7+6;i++)if(b[i]){const r=move(b,i,p),v=r.over?r.b[13]-r.b[6]:eva(r.b,d-1,r.again?p:1-p);top=p?Math.max(top,v):Math.min(top,v)}return top};
 const box=a.el('div','display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;width:min(560px,94vw);background:#4a3426;padding:10px;border-radius:14px');
 const pits=Array.from({length:14},(_,i)=>{const b=document.createElement('button');b.style.cssText='margin:0;padding:0;border-radius:40px;font-size:20px;font-weight:700;min-height:52px';
  if(i==13)b.style.gridArea='1/1/3/2';else if(i==6)b.style.gridArea='1/8/3/9';else if(i<6)b.style.gridArea=`2/${i+2}`;else b.style.gridArea=`1/${14-i}`;
  b.onclick=()=>{if(a.live()&&turn==0&&i<6&&s[i])play(i)};box.appendChild(b);return b});
 const draw=()=>{pits.forEach((p,i)=>p.textContent=s[i]);a.stat([['Du',s[6]],['Computer',s[13]],['Am Zug',turn?'Computer':'Du']])};
 const play=i=>{const r=move(s,i,turn);s=r.b;sfx('move');if(r.over){draw();return s[6]>s[13]?a.win():s[6]<s[13]?a.lose():a.end('Unentschieden')}if(!r.again)turn=1-turn;draw();if(turn)a.later(ai,800)};
 const ai=()=>{const m=[7,8,9,10,11,12].filter(i=>s[i]).map(i=>{const r=move(s,i,1);return[r.over?(r.b[13]-r.b[6])*2:eva(r.b,5,r.again?1:0),i]}).sort((x,y)=>y[0]-x[0]);play(m[0][1])};
 draw();
});

game('flotte','🚢','Flottenkampf',B,'Schieße auf das große Feld. Wer zuerst alle gegnerischen Schiffe versenkt, gewinnt.',a=>{
 const N=8;const fleet=()=>{const f=Array(64).fill(0);let id=1;for(const len of[4,3,3,2,2]){for(;;){const h=rand(2),x=rand(h?N-len+1:N),y=rand(h?N:N-len+1),c=Array.from({length:len},(_,k)=>(y+(h?0:k))*N+x+(h?k:0));
   if(c.every(i=>[-9,-8,-7,-1,0,1,7,8,9].every(d=>{const j=i+d;return j<0||j>63||Math.abs(j%8-i%8)>1||!f[j]}))){c.forEach(i=>f[i]=id);id++;break}}}return f};
 const foe=fleet(),me=fleet(),shot=new Set(),back=new Set();let busy=false;
 const big=a.grid(N,N,{size:40,gap:2,click:i=>{if(busy||shot.has(i))return;shot.add(i);const hit=foe[i];sfx(hit?'good':'move');draw();if(left(foe,shot)==0)return a.win();if(!hit){busy=true;a.later(ai,500)}}});
 a.el('p','margin:8px 0 2px;color:#9aa2c7','Deine Flotte');const small=a.grid(N,N,{size:20,gap:1});
 const left=(f,s)=>f.filter((v,i)=>v&&!s.has(i)).length;
 const draw=()=>{big.forEach((c,i)=>{c.textContent=shot.has(i)?(foe[i]?(foe.every((v,j)=>v!=foe[i]||shot.has(j))?'☠️':'💥'):'•'):''});
  small.forEach((c,i)=>{c.textContent=back.has(i)?(me[i]?'💥':'•'):'';c.style.background=me[i]?'#66739e':''});a.stat([['Gegner übrig',left(foe,shot)],['Du übrig',left(me,back)]])};
 const ai=()=>{const free=[...me.keys()].filter(i=>!back.has(i));
  const near=free.filter(i=>[-8,-1,1,8].some(d=>{const j=i+d;return back.has(j)&&me[j]&&(Math.abs(d)==8||(i/8|0)==(j/8|0))&&me.some((v,k)=>v==me[j]&&!back.has(k))}));
  const i=pick(near.length?near:free.filter(i=>(i%8+(i/8|0))%2).length?free.filter(i=>(i%8+(i/8|0))%2):free);back.add(i);draw();if(left(me,back)==0)return a.lose();if(me[i])a.later(ai,500);else busy=false};
 draw();
});
