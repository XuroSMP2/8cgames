// ---------- Beliebte Klassiker (eigene Umsetzungen) ----------
const POP='Action';

// ===== Punktefresser =====
game('punktefresser','🟡','Punktefresser',POP,'Pfeiltasten oder wischen. Friss alle Punkte, meide die Jäger. Kraftpunkte machen sie kurz verwundbar.',a=>{
 const MAP=['###############','#o.....#.....o#','#.###.###.###.#','#.............#','#.###.#.#.###.#','#.....#.#.....#','#.###.....###.#','#.....#.#.....#','#.###.#.#.###.#','#.............#','#.###.###.###.#','#o.....#.....o#','###############'];
 const W=15,H=13,S=32,cv=a.canvas(W*S,H*S);
 const grid=MAP.map(r=>r.split(''));let dots=0;grid.forEach(r=>r.forEach(c=>{if(c=='.'||c=='o')dots++}));
 const open=(x,y)=>grid[y]&&grid[y][x]&&grid[y][x]!='#';
 const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
 const mk=(x,y)=>({x,y,dx:0,dy:0,p:0});
 let me=mk(7,9),want=[0,0],score=0,lives=3,scare=0,ghosts=[];
 const COL=['#ef5350','#f48fb1','#4dd0e1'];
 const resetPos=()=>{me=mk(7,9);want=[0,0];ghosts=[mk(5,6),mk(7,6),mk(9,6)];ghosts.forEach((g,i)=>g.wait=i*90)};
 resetPos();
 const set=(dx,dy)=>{want=[dx,dy]};
 a.key(k=>{({ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1]})[k]&&set(...({ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1]})[k])});
 a.swipe(cv.c,d=>set(...{L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]}[d]));
 [['⬅️',-1,0],['⬆️',0,-1],['⬇️',0,1],['➡️',1,0]].forEach(([l,x,y])=>a.tapkey(l,()=>set(x,y)));
 const pos=e=>[e.x+e.dx*e.p,e.y+e.dy*e.p];
 const eat=()=>{const c=grid[me.y][me.x];if(c=='.'){grid[me.y][me.x]=' ';score+=10;dots--;sfx('move')}else if(c=='o'){grid[me.y][me.x]=' ';score+=50;dots--;scare=420;sfx('good')}a.best(score);if(!dots)a.win(score+' Punkte')};
 const stepMe=()=>{
  if((me.dx||me.dy)&&want[0]==-me.dx&&want[1]==-me.dy&&want[0]+want[1]!=0){me.x+=me.dx;me.y+=me.dy;me.dx=-me.dx;me.dy=-me.dy;me.p=1-me.p}
  if(!me.dx&&!me.dy){if(open(me.x+want[0],me.y+want[1])&&(want[0]||want[1])){me.dx=want[0];me.dy=want[1];me.p=0}}
  if(me.dx||me.dy){me.p+=.13;if(me.p>=1){me.p=0;me.x+=me.dx;me.y+=me.dy;eat();
   if(open(me.x+want[0],me.y+want[1])&&(want[0]||want[1])){me.dx=want[0];me.dy=want[1]}else if(!open(me.x+me.dx,me.y+me.dy)){me.dx=me.dy=0}}}};
 const stepG=g=>{if(g.wait>0){g.wait--;return}
  g.p+=scare>0?.075:.1;if(g.p<1&&(g.dx||g.dy))return;
  if(g.dx||g.dy){g.x+=g.dx;g.y+=g.dy}g.p=0;
  let opts=DIRS.filter(([x,y])=>open(g.x+x,g.y+y)&&!(x==-g.dx&&y==-g.dy&&!(g.dx==0&&g.dy==0)));if(!opts.length)opts=DIRS.filter(([x,y])=>open(g.x+x,g.y+y));
  let best=opts[0],bv=1e9;const tx=me.x,ty=me.y;
  for(const o of opts){let d=(g.x+o[0]-tx)**2+(g.y+o[1]-ty)**2;if(scare>0)d=-d;d+=Math.random()*(scare>0?8:14);if(d<bv){bv=d;best=o}}
  g.dx=best[0];g.dy=best[1]};
 a.loop(()=>{stepMe();ghosts.forEach(stepG);if(scare>0)scare--;
  const[mx,my]=pos(me);for(const g of ghosts){const[gx,gy]=pos(g);if(g.wait>0)continue;if(Math.hypot(gx-mx,gy-my)<.6){
   if(scare>0){score+=200;sfx('good');a.best(score);g.x=7;g.y=6;g.dx=g.dy=0;g.p=0;g.wait=120}
   else{lives--;sfx('bad');if(lives<=0){a.best(score);a.lose(score+' Punkte')}else resetPos();return}}}},
 ()=>{const g=cv.g;g.clearRect(0,0,W*S,H*S);rect(g,0,0,W*S,H*S,'#080a18',0);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=grid[y][x];if(c=='#')rect(g,x*S+2,y*S+2,S-4,S-4,'#2b3a8c',7);else if(c=='.')circ(g,x*S+S/2,y*S+S/2,3,'#ffe9a8');else if(c=='o')circ(g,x*S+S/2,y*S+S/2,8,'#fff')}
  const[mx,my]=pos(me),ang=Math.atan2(me.dy||0,me.dx||1),m=.25*Math.abs(Math.sin(performance.now()/90));
  g.fillStyle='#ffd54a';g.beginPath();g.moveTo(mx*S+S/2,my*S+S/2);g.arc(mx*S+S/2,my*S+S/2,S/2-3,ang+m,ang+Math.PI*2-m);g.fill();
  ghosts.forEach((q,i)=>{const[x,y]=pos(q),cx=x*S+S/2,cy=y*S+S/2,sc=scare>0&&(scare>120||scare%20>10)?'#3949ab':scare>0?'#fff':COL[i];
   g.fillStyle=sc;g.beginPath();g.arc(cx,cy-2,S/2-3,Math.PI,0);g.lineTo(cx+S/2-3,cy+S/2-4);for(let k=3;k>=0;k--)g.lineTo(cx-S/2+3+k*(S-6)/3,cy+S/2-4+(k%2?0:-4));g.fill();circ(g,cx-4,cy-3,3,'#fff');circ(g,cx+4,cy-3,3,'#fff');circ(g,cx-4+q.dx*1.5,cy-3+q.dy*1.5,1.5,'#111');circ(g,cx+4+q.dx*1.5,cy-3+q.dy*1.5,1.5,'#111')});
  hud(a,score,[['Leben','❤️'.repeat(Math.max(0,lives))]])});
 intro(a,'punktefresser');
});

// ===== Ärgere dich nicht =====
game('aergere','🎲','Ärgere dich nicht',B,'Du bist Rot. Mit einer 6 kommst du raus und würfelst nochmal. Wirf gegnerische Figuren zurück.',a=>{
 const R=[];const seg=(x,y,dx,dy,n)=>{for(let i=0;i<n;i++)R.push([x+dx*i,y+dy*i])};
 seg(0,4,1,0,5);seg(4,3,0,-1,4);seg(5,0,1,0,2);seg(6,1,0,1,4);seg(7,4,1,0,4);seg(10,5,0,1,2);seg(9,6,-1,0,4);seg(6,7,0,1,4);seg(5,10,-1,0,2);seg(4,9,0,-1,4);seg(3,6,-1,0,4);seg(0,5,0,-1,1);
 const ST=[0,10,20,30],HOME=[[[1,5],[2,5],[3,5],[4,5]],[[5,1],[5,2],[5,3],[5,4]],[[9,5],[8,5],[7,5],[6,5]],[[5,9],[5,8],[5,7],[5,6]]];
 const YARD=[[[0,0],[1,0],[0,1],[1,1]],[[9,0],[10,0],[9,1],[10,1]],[[9,9],[10,9],[9,10],[10,10]],[[0,9],[1,9],[0,10],[1,10]]];
 const COL=['#e53935','#fdd835','#43a047','#1e88e5'],NAMES=['Rot','Gelb','Grün','Blau'];
 const Z=40,cv=a.canvas(Z*11,Z*11);
 const P=[0,1,2,3].map(()=>[-1,-1,-1,-1]);
 let turn=0,die=0,tries=0,phase='roll',moves=[],over=false;
 const cell=(p,pr,i)=>pr<0?YARD[p][i]:pr<=39?R[(ST[p]+pr)%40]:HOME[p][pr-40];
 const legal=(p,d)=>{const out=[];for(let i=0;i<4;i++){const pr=P[p][i];let np;if(pr<0){if(d!=6)continue;np=0}else np=pr+d;if(np>43)continue;if(P[p].some((q,j)=>j!=i&&q==np))continue;out.push([i,np])}return out};
 const onRing=p=>P[p].some(x=>x>=0&&x<40);
 const move=(p,i,np)=>{P[p][i]=np;sfx('move');if(np<=39){const c=cell(p,np,i);for(let q=0;q<4;q++)if(q!=p)P[q].forEach((x,j)=>{if(x>=0&&x<=39){const c2=cell(q,x,j);if(c2[0]==c[0]&&c2[1]==c[1]){P[q][j]=-1;sfx('bad')}}})}
  if(P[p].every(x=>x>=40)){over=true;a.stat([[NAMES[p],'gewinnt']]);p==0?a.win('Alle Figuren im Haus!'):a.lose(NAMES[p]+' war schneller')}};
 const status=()=>a.stat([['Dran',NAMES[turn]],['Wurf',die||'–']]);
 const advance=(again)=>{if(over)return;if(!again||die!=6){turn=(turn+1)%4;tries=0}die=0;phase='roll';moves=[];status();if(turn!=0)a.later(roll,650)};
 const roll=()=>{if(over||phase!='roll')return;die=1+rand(6);sfx('good');moves=legal(turn,die);status();
  if(!moves.length){if(!onRing(turn)&&P[turn].every(x=>x<0||x>=40)&&tries<2&&P[turn].some(x=>x<0)){tries++;phase='wait';a.later(()=>{die=0;phase='roll';turn==0?status():roll()},700);return}
   phase='wait';a.later(()=>advance(false),800);return}
  if(turn==0){if(moves.length==1){phase='wait';a.later(()=>{const[i,np]=moves[0];move(0,i,np);advance(true)},500)}else phase='pick'}
  else{phase='wait';a.later(()=>{let best=moves[0],bs=-1;for(const m of moves){const[i,np]=m;let s=Math.random();if(np<=39){const c=cell(turn,np,i);for(let q=0;q<4;q++)if(q!=turn)P[q].forEach((x,j)=>{if(x>=0&&x<=39){const c2=cell(q,x,j);if(c2[0]==c[0]&&c2[1]==c[1])s+=50}})}
    if(np>=40)s+=30;if(P[turn][i]<0)s+=25;s+=np*.2;if(s>bs){bs=s;best=m}}
   move(turn,best[0],best[1]);advance(true)},650)}};
 cv.tap((x,y)=>{if(over)return;const gx=x/Z|0,gy=y/Z|0;
  if(turn==0&&phase=='roll'){roll();return}
  if(turn==0&&phase=='pick'){for(const[i,np]of moves){const c=cell(0,P[0][i],i);if(c[0]==gx&&c[1]==gy){phase='wait';move(0,i,np);advance(true);return}}}});
 a.btn('🎲 Würfeln',()=>{if(turn==0&&phase=='roll')roll()});
 status();
 a.loop(()=>{},()=>{const g=cv.g;g.clearRect(0,0,Z*11,Z*11);rect(g,0,0,Z*11,Z*11,'#f6ecd6',0);
  const dot=(c,r,col,st)=>{circ(g,c[0]*Z+Z/2,c[1]*Z+Z/2,r,col);if(st){g.strokeStyle=st;g.lineWidth=2;g.stroke()}};
  for(let p=0;p<4;p++){YARD[p].forEach(c=>dot(c,15,COL[p]+'55'));HOME[p].forEach(c=>dot(c,15,COL[p]+'88'))}
  R.forEach((c,i)=>{const sp=ST.indexOf(i);dot(c,15,sp>=0?COL[sp]:'#fff','#b9a77a')});
  const hl=phase=='pick'&&turn==0?moves.map(m=>m[0]):[];
  for(let p=0;p<4;p++)P[p].forEach((pr,i)=>{const c=cell(p,pr,i);circ(g,c[0]*Z+Z/2,c[1]*Z+Z/2,13,COL[p]);g.strokeStyle=p==0&&hl.includes(i)?'#000':'#fff';g.lineWidth=p==0&&hl.includes(i)?4:2;g.stroke()});
  g.fillStyle='#333';g.font='bold 40px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(die?'⚀⚁⚂⚃⚄⚅'[die-1]:'🎲',Z*5.5,Z*5.5);
  });
 if(turn!=0)a.later(roll,500);
});

// ===== Mühle =====
game('muehle','⚪','Mühle',B,'Setze 9 Steine, bilde Dreierreihen und entferne Steine des Gegners. Du bist Weiß.',a=>{
 const PTS=[];for(let r=0;r<3;r++){const o=r,m=6-r;PTS.push([o,o],[3,o],[m,o],[m,3],[m,m],[3,m],[o,m],[o,3])}
 const ADJ=PTS.map((_,i)=>{const r=i>>3,k=i&7,l=[r*8+(k+1)%8,r*8+(k+7)%8];if(k&1){if(r>0)l.push(i-8);if(r<2)l.push(i+8)}return l});
 const MILLS=[];for(let r=0;r<3;r++)for(let k=0;k<8;k+=2)MILLS.push([r*8+k,r*8+k+1,r*8+(k+2)%8]);for(let k=1;k<8;k+=2)MILLS.push([k,8+k,16+k]);
 const b=Array(24).fill(0),left=[0,9,9];let turn=1,sel=-1,removing=false,over=false;
 const cv=a.canvas(420,420),S=60,O=30;
 const cnt=q=>b.filter(x=>x==q).length;
 const inMill=(i,q=b[i])=>MILLS.some(m=>m.includes(i)&&m.every(j=>b[j]==q));
 const mills=(i)=>MILLS.some(m=>m.includes(i)&&m.every(j=>b[j]==b[i]));
 const dests=(q,from)=>{const e=[];if(left[q]>0){for(let i=0;i<24;i++)if(!b[i])e.push(i)}else if(cnt(q)==3){for(let i=0;i<24;i++)if(!b[i])e.push(i)}else for(const j of ADJ[from])if(!b[j])e.push(j);return e};
 const hasMove=q=>left[q]>0?b.includes(0):b.some((x,i)=>x==q&&dests(q,i).length);
 const status=()=>a.stat([['Dran',turn==1?'Du':'Bot'],['Du setzen',left[1]],['Bot setzen',left[2]],['Steine',cnt(1)+left[1]+'/'+(cnt(2)+left[2])]]);
 const check=()=>{const q=turn;if(left[q]==0&&(cnt(q)<3||!hasMove(q))){over=true;q==1?a.lose(cnt(q)<3?'Nur noch 2 Steine':'Du kannst nicht mehr ziehen'):a.win('Der Bot kann nicht mehr ziehen')}return over};
 const finish=(i)=>{if(mills(i)){sfx('good');if(turn==1){removing=true;status();return}else botRemove()}endTurn()};
 const endTurn=()=>{removing=false;turn=3-turn;status();if(check())return;if(turn==2)a.later(bot,600)};
 const removable=q=>{const all=b.map((x,i)=>x==q?i:-1).filter(i=>i>=0);const free=all.filter(i=>!inMill(i));return free.length?free:all};
 const botRemove=()=>{const c=removable(1);let best=c[0],bs=-1;for(const i of c){let s=Math.random();s+=MILLS.filter(m=>m.includes(i)&&m.filter(j=>b[j]==1).length==2&&m.some(j=>!b[j])).length*3;if(s>bs){bs=s;best=i}}b[best]=0;sfx('bad')};
 const bot=()=>{if(over)return;const q=2,opts=[];
  const froms=left[q]>0?[-1]:b.map((x,i)=>x==q?i:-1).filter(i=>i>=0);
  for(const f of froms)for(const t of dests(q,f<0?0:f)){let s=Math.random()*2;if(f>=0)b[f]=0;b[t]=q;if(mills(t))s+=100;b[t]=1;if(mills(t))s+=45;b[t]=0;if(f>=0)b[f]=q;
   s+=ADJ[t].filter(j=>b[j]==q).length*.6;opts.push([s,f,t])}
  if(!opts.length)return check();opts.sort((x,y)=>y[0]-x[0]);const[,f,t]=opts[0];
  if(f<0)left[q]--;else b[f]=0;b[t]=q;sfx('move');finish(t)};
 cv.tap((x,y)=>{if(over||turn!=1)return;let hit=-1;PTS.forEach(([px,py],i)=>{if(Math.hypot(O+px*S-x,O+py*S-y)<24)hit=i});if(hit<0)return;
  if(removing){if(b[hit]==2&&removable(2).includes(hit)){b[hit]=0;sfx('bad');endTurn()}return}
  if(left[1]>0){if(!b[hit]){b[hit]=1;left[1]--;sfx('move');finish(hit)}return}
  if(b[hit]==1){sel=sel==hit?-1:hit;return}
  if(sel>=0&&!b[hit]&&dests(1,sel).includes(hit)){b[sel]=0;b[hit]=1;sel=-1;sfx('move');finish(hit)}});
 status();
 a.loop(()=>{},()=>{const g=cv.g;g.clearRect(0,0,420,420);rect(g,0,0,420,420,'#d9b27c',14);g.strokeStyle='#5b3a1a';g.lineWidth=3;
  for(let r=0;r<3;r++)g.strokeRect(O+r*S,O+r*S,(6-2*r)*S,(6-2*r)*S);
  [[3,0,3,2],[3,4,3,6],[0,3,2,3],[4,3,6,3]].forEach(([x1,y1,x2,y2])=>{g.beginPath();g.moveTo(O+x1*S,O+y1*S);g.lineTo(O+x2*S,O+y2*S);g.stroke()});
  const can=turn==1&&!over&&!removing&&left[1]==0&&sel<0?b.map((x,i)=>x==1&&dests(1,i).length?i:-1):[];
  PTS.forEach(([px,py],i)=>{const cx=O+px*S,cy=O+py*S;if(!b[i]){circ(g,cx,cy,6,'#5b3a1a');if(sel>=0&&dests(1,sel).includes(i))circ(g,cx,cy,12,'#43a04788')}
   else{circ(g,cx,cy,19,b[i]==1?'#f5f5f5':'#222');g.strokeStyle=sel==i?'#ffd54a':removing&&b[i]==2&&removable(2).includes(i)?'#e53935':'#888';g.lineWidth=sel==i||removing?4:2;g.stroke()}});
  if(removing){g.fillStyle='#e53935';g.font='bold 16px system-ui';g.textAlign='center';g.fillText('Mühle! Tippe einen schwarzen Stein zum Entfernen',210,412)}});
});

// ===== Solitär (Klondike) =====
game('solitaer','🃏','Solitär',L,'Tippe eine Karte und dann das Ziel. Doppeltipp schickt sie nach oben auf den Ablagestapel. Ziehe auf Ass bis König.',a=>{
 const SU=['♠','♥','♦','♣'],RK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
 let deck=[];for(let s=0;s<4;s++)for(let r=1;r<=13;r++)deck.push({r,s,up:false});shuffle(deck);
 const tab=[0,1,2,3,4,5,6].map(i=>{const c=deck.splice(0,i+1);c[i].up=true;return c});
 let stock=deck,waste=[],found=[[],[],[],[]],sel=null,moves=0,t0=Date.now();
 const red=c=>c.s==1||c.s==2;
 const root=a.el('div','width:min(96vw,540px);margin:0 auto;user-select:none');
 const pile=(p,i)=>p=='t'?tab[i]:p=='w'?waste:p=='f'?found[i]:stock;
 const canTab=(c,col)=>col.length?(()=>{const t=col[col.length-1];return t.up&&red(t)!=red(c)&&t.r==c.r+1})():c.r==13;
 const canFound=(c,f)=>f.length?(f[0].s==c.s&&f.length+1==c.r):c.r==1;
 const tryMove=(from,idx,to,ti)=>{const src=pile(from,from=='t'?idx[0]:0);const n=from=='t'?src.length-idx[1]:1;const cards=src.slice(src.length-n);const c=cards[0];
  if(to=='f'){if(n!=1)return false;let fi=ti;if(ti<0)fi=found.findIndex(f=>canFound(c,f));if(fi<0||!canFound(c,found[fi]))return false;found[fi].push(src.pop())}
  else{if(!canTab(c,tab[ti]))return false;if(from=='t'&&idx[0]==ti)return false;src.splice(src.length-n,n);tab[ti].push(...cards)}
  if(from=='t'&&src.length)src[src.length-1].up=true;moves++;sfx('move');return true};
 const done=()=>{if(found.every(f=>f.length==13)){a.best(Math.max(1,10000-moves*10-((Date.now()-t0)/1000|0)));a.win(moves+' Züge')}};
 const html=c=>`<div class="sc ${red(c)?'r':''}"><b>${RK[c.r]}</b>${SU[c.s]}</div>`;
 const render=()=>{
  let h=`<div class="sr"><div class="sk" data-p="s">${stock.length?'<div class="sb"></div>':'↻'}</div><div class="sk" data-p="w">${waste.length?html(waste[waste.length-1]).replace('sc','sc'+(sel&&sel.p=='w'?' sel':'')):''}</div><div style="flex:1"></div>`;
  for(let i=0;i<4;i++)h+=`<div class="sk" data-p="f" data-i="${i}">${found[i].length?html(found[i][found[i].length-1]):SU[i]}</div>`;
  h+='</div><div class="sr tr">';
  tab.forEach((col,i)=>{h+=`<div class="tc" data-p="t" data-i="${i}">${col.length?col.map((c,j)=>c.up?`<div class="tcard ${sel&&sel.p=='t'&&sel.i==i&&j>=sel.j?'sel':''}" data-j="${j}">${html(c)}</div>`:`<div class="tcard dn" data-j="${j}"><div class="sb"></div></div>`).join(''):'<div class="tcard empty"></div>'}</div>`});
  root.innerHTML=h+'</div>';a.stat([['Züge',moves]])};
 const css=document.createElement('style');css.textContent=`.sr{display:flex;gap:6px;margin-bottom:12px}.sk,.tc{flex:0 0 calc((100% - 36px)/7);min-width:0}.sk{aspect-ratio:5/7;border:1px dashed #ffffff44;border-radius:7px;display:grid;place-items:center;color:#ffffff66;font-size:1.3rem}
 .sc{background:#fff;color:#111;border-radius:7px;width:100%;height:100%;display:flex;flex-direction:column;align-items:flex-start;padding:2px 4px;font-size:clamp(.7rem,3.2vw,1rem);line-height:1.05}.sc.r{color:#d32f2f}.sc.sel,.tcard.sel .sc{outline:3px solid #ffd54a}
 .sb{background:repeating-linear-gradient(45deg,#2b3a8c,#2b3a8c 5px,#3949ab 5px,#3949ab 10px);border-radius:7px;width:100%;height:100%;border:2px solid #fff}
 .tr{align-items:flex-start}.tcard{height:clamp(20px,6vw,30px);overflow:visible;text-align:left}.tcard:last-child{height:clamp(52px,15vw,74px)}.tcard.dn{height:clamp(10px,3vw,14px)}.tcard.dn:last-child{height:clamp(52px,15vw,74px)}.tcard.empty{height:clamp(52px,15vw,74px);border:1px dashed #ffffff33;border-radius:7px}`;
 root.before(css);
 root.addEventListener('click',e=>{if(!a.live())return;const el=e.target.closest('[data-p]');if(!el)return;const p=el.dataset.p,i=+(el.dataset.i||0),cj=e.target.closest('.tcard'),j=cj?+cj.dataset.j:-1;
  if(p=='s'){if(stock.length){const c=stock.pop();c.up=true;waste.push(c)}else{stock=waste.reverse().map(c=>({...c,up:false}));waste=[]}sel=null;moves++;sfx('move');render();return}
  if(sel){let ok=false;if(p=='t')ok=tryMove(sel.p,sel.p=='t'?[sel.i,sel.j]:[0,0],'t',i);else if(p=='f')ok=tryMove(sel.p,sel.p=='t'?[sel.i,tab[sel.i].length-1]:[0,0],'f',i);
   if(ok){sel=null;render();done();return}sel=null}
  if(p=='w'&&waste.length)sel={p:'w',i:0,j:0};
  else if(p=='t'&&j>=0&&tab[i][j].up)sel={p:'t',i,j};
  render()});
 root.addEventListener('dblclick',e=>{if(!a.live())return;const el=e.target.closest('[data-p]');if(!el)return;const p=el.dataset.p,i=+(el.dataset.i||0);
  if(p=='w'&&waste.length&&tryMove('w',[0,0],'f',-1)){sel=null;render();done()}else if(p=='t'&&tab[i].length&&tryMove('t',[i,tab[i].length-1],'f',-1)){sel=null;render();done()}});
 a.btn('⬆️ Alles nach oben',()=>{let any=true;while(any){any=false;for(let i=0;i<7;i++)if(tab[i].length&&tryMove('t',[i,tab[i].length-1],'f',-1))any=true;if(waste.length&&tryMove('w',[0,0],'f',-1))any=true}sel=null;render();done()});
 render();
});

// ===== Keks-Klicker =====
game('klicker','🍪','Keks-Klicker',L,'Klicke den Keks, kaufe Helfer, die automatisch backen, und werde zum Keks-König. Dein Fortschritt wird gespeichert.',a=>{
 const B=[['🧑‍🍳','Helfer',15,.2],['🔥','Ofen',100,1.2],['🏪','Bäckerei',1100,8],['🏭','Fabrik',12000,47],['🚀','Raumbäckerei',130000,260],['🌌','Keks-Portal',1400000,1400]];
 const S=Object.assign({n:0,total:0,c:[0,0,0,0,0,0],click:1},store.get('klicker',{}));
 const price=i=>Math.ceil(B[i][2]*1.15**S.c[i]);
 const cps=()=>B.reduce((s,b,i)=>s+b[3]*S.c[i],0);
 const fmt=n=>n>=1e9?(n/1e9).toFixed(2)+' Mrd':n>=1e6?(n/1e6).toFixed(2)+' Mio':n>=1e4?Math.floor(n).toLocaleString('de'):(Math.floor(n*10)/10).toString().replace('.',',');
 const root=a.el('div','display:flex;flex-direction:column;align-items:center;gap:10px;width:min(96vw,460px);margin:0 auto');
 root.innerHTML=`<div id="kn" style="font-size:2rem;font-weight:800"></div><div id="kc" style="color:var(--dim)"></div><button id="kk" style="font-size:5rem;padding:14px 26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3,#0000 60%),#7a4a1e">🍪</button><div id="kb" style="display:grid;gap:6px;width:100%"></div><button id="ku"></button>`;
 const draw=()=>{root.querySelector('#kn').textContent=fmt(S.n)+' Kekse';root.querySelector('#kc').textContent=fmt(cps())+' pro Sekunde · '+S.click+' pro Klick';
  root.querySelector('#kb').innerHTML=B.map((b,i)=>`<button data-i="${i}" style="display:flex;justify-content:space-between;align-items:center;margin:0;opacity:${S.n>=price(i)?1:.5}"><span>${b[0]} ${b[1]} <b>${S.c[i]}</b></span><span>${fmt(price(i))} 🍪</span></button>`).join('');
  const up=Math.ceil(50*3.2**Math.log2(S.click));const bu=root.querySelector('#ku');bu.textContent=`👆 Klickkraft verdoppeln (${fmt(up)} 🍪)`;bu.style.opacity=S.n>=up?1:.5;bu.dataset.p=up;a.best(Math.floor(S.total))};
 const save=()=>store.set('klicker',S);
 root.querySelector('#kk').onclick=e=>{S.n+=S.click;S.total+=S.click;sfx('move');e.target.animate([{transform:'scale(.92)'},{transform:'scale(1)'}],120);draw()};
 root.querySelector('#kb').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(S.n>=price(i)){S.n-=price(i);S.c[i]++;sfx('good');save();draw()}};
 root.querySelector('#ku').onclick=e=>{const p=+e.target.dataset.p;if(S.n>=p){S.n-=p;S.click*=2;sfx('good');save();draw()}};
 a.every(()=>{const g=cps()/10;S.n+=g;S.total+=g;draw()},100);a.every(save,5000);
 a.btn('🗑️ Zurücksetzen',()=>{if(confirm('Fortschritt wirklich löschen?')){store.set('klicker',null);location.reload()}});
 draw();
});

// ===== Farbkarten =====
game('farbkarten','🟥','Farbkarten',L,'Lege Karten gleicher Farbe oder Zahl. Wer zuerst keine Karten mehr hat, gewinnt. Gegen zwei Bots.',a=>{
 const CO=['#e53935','#fdd835','#43a047','#1e88e5'],CN=['Rot','Gelb','Grün','Blau'];
 let deck=[];for(let c=0;c<4;c++){deck.push({c,v:0});for(let v=1;v<=9;v++)deck.push({c,v},{c,v});for(const v of['S','R','+'])deck.push({c,v},{c,v})}for(let i=0;i<4;i++)deck.push({c:-1,v:'W'},{c:-1,v:'4'});shuffle(deck);
 const hands=[[],[],[]];for(let i=0;i<7;i++)hands.forEach(h=>h.push(deck.pop()));
 let top=deck.pop();while(top.c<0){deck.unshift(top);top=deck.pop()}let col=top.c,turn=0,dir=1,drew=false,over=false,pickColor=false;const NAMES=['Du','Bot A','Bot B'];
 const draw1=()=>{if(!deck.length){const keep=top;/*Ablage ist nur die oberste Karte, neu mischen*/deck=shuffle(Array.from({length:60},()=>({c:rand(4),v:rand(10)})))}return deck.pop()};
 const label=c=>c.v=='S'?'⦸':c.v=='R'?'⇄':c.v=='+'?'+2':c.v=='W'?'🌈':c.v=='4'?'+4':c.v;
 const ok=c=>c.c<0||c.c==col||c.v==top.v;
 const root=a.el('div','width:min(96vw,520px);margin:0 auto;display:flex;flex-direction:column;gap:12px;align-items:center');
 const next=(n=1)=>(turn+dir*n+30)%3;
 const play=(p,i)=>{const c=hands[p].splice(i,1)[0];top=c;col=c.c<0?col:c.c;sfx('move');
  if(!hands[p].length){over=true;render();p==0?a.win('Du hast keine Karten mehr!'):a.lose(NAMES[p]+' war schneller');return null}return c};
 const after=(c,p)=>{let n=1;if(c.v=='S')n=2;if(c.v=='R'){dir=-dir;n=1}
  if(c.v=='+'){const v=next();for(let k=0;k<2;k++)hands[v].push(draw1());n=2}if(c.v=='4'){const v=next();for(let k=0;k<4;k++)hands[v].push(draw1());n=2}
  turn=next(n);drew=false;render();if(turn!=0&&!over)a.later(bot,800)};
 const bot=()=>{if(over)return;const h=hands[turn];let i=h.findIndex(ok&&(c=>ok(c)&&c.c>=0));if(i<0)i=h.findIndex(ok);
  if(i<0){const c=draw1();h.push(c);if(ok(c))i=h.length-1;else{turn=next();render();if(turn!=0)a.later(bot,700);return}}
  const c=h[i],p=turn;if(c.c<0){const cnt=[0,0,0,0];h.forEach(x=>x.c>=0&&cnt[x.c]++);const best=cnt.indexOf(Math.max(...cnt));if(play(p,i))col=best;after(c,p)}else{if(play(p,i))after(c,p)}};
 const render=()=>{a.stat([['Dran',NAMES[turn]],['Bot A',hands[1].length],['Bot B',hands[2].length]]);
  const mine=hands[0].map((c,i)=>{const pl=turn==0&&!over&&!pickColor&&ok(c);return`<button data-i="${i}" style="width:52px;height:78px;margin:2px;padding:0;font-size:1.3rem;font-weight:800;background:${c.c<0?'conic-gradient(#e53935,#fdd835,#43a047,#1e88e5,#e53935)':CO[c.c]};color:${c.c==1?'#222':'#fff'};border:3px solid ${pl?'#fff':'transparent'};opacity:${pl||turn!=0?1:.45};transform:${pl?'translateY(-6px)':'none'}">${label(c)}</button>`}).join('');
  root.innerHTML=`<div style="display:flex;gap:18px;align-items:center"><button data-d="1" style="width:60px;height:88px;background:#222;color:#fff;border:2px solid #fff;font-size:.8rem">Ziehen${turn==0&&drew?'<br>/ Passen':''}</button><div style="width:70px;height:100px;border-radius:10px;background:${CO[col]};display:grid;place-items:center;font-size:2rem;font-weight:800;color:${col==1?'#222':'#fff'};border:4px solid #fff">${label(top)}</div><div style="text-align:left;color:var(--dim)">Farbe:<br><b style="color:${CO[col]}">${CN[col]}</b></div></div>${pickColor?'<div>Wähle eine Farbe:'+CO.map((c,i)=>`<button data-c="${i}" style="background:${c};width:46px;height:46px"></button>`).join('')+'</div>':''}<div style="display:flex;flex-wrap:wrap;justify-content:center">${mine}</div>`};
 root.onclick=e=>{if(!a.live()||over)return;const b=e.target.closest('button');if(!b||turn!=0)return;
  if(b.dataset.c!==undefined){col=+b.dataset.c;pickColor=false;after(top,0);return}
  if(pickColor)return;
  if(b.dataset.d){if(drew){turn=next();drew=false;render();a.later(bot,700);return}const c=draw1();hands[0].push(c);drew=true;sfx('move');if(!ok(c)){drew=false;turn=next();render();a.later(bot,900);return}render();return}
  const i=+b.dataset.i,c=hands[0][i];if(!ok(c))return;if(play(0,i)){if(c.c<0){pickColor=true;render()}else after(c,0)}};
 render();
});

// ===== Rennfahrer =====
game('rennen','🏎️','Rennfahrer',POP,'Pfeiltasten, Wischen oder Tippen links/rechts. Weiche dem Verkehr aus und sammle Münzen.',a=>{
 const cv=a.canvas(360,540),LX=[85,150,215,280];let lane=1,x=150,cars=[],coins=[],sp=5,dist=0,score=0,off=0,t=0;
 const go=d=>{lane=Math.max(0,Math.min(3,lane+d));sfx('move')};
 a.key(k=>{if(k=='ArrowLeft'||k=='a')go(-1);if(k=='ArrowRight'||k=='d')go(1)});a.swipe(cv.c,d=>{if(d=='L')go(-1);if(d=='R')go(1)});
 cv.tap(px=>go(px<180?-1:1));a.tapkey('⬅️',()=>go(-1));a.tapkey('➡️',()=>go(1));
 const COL=['#ef5350','#ab47bc','#26c6da','#9ccc65','#ffa726'];
 a.loop(()=>{t++;sp=Math.min(13,5+dist/2200);dist+=sp;off=(off+sp)%60;x+=(LX[lane]-x)*.22;
  if(t%Math.max(22,60-(sp*2.5|0))==0){const l=rand(4);if(!cars.some(c=>c.y<120))cars.push({l,y:-90,c:pick(COL),v:sp*.35+rand(3)})}
  if(t%70==0){const l=rand(4);if(!cars.some(c=>c.l==l&&c.y<80))coins.push({l,y:-30})}
  cars.forEach(c=>c.y+=sp-c.v*.6);coins.forEach(c=>c.y+=sp);cars=cars.filter(c=>c.y<620);coins=coins.filter(c=>c.y<600);
  coins=coins.filter(c=>{if(Math.abs(LX[c.l]-x)<28&&Math.abs(c.y-440)<30){score+=50;sfx('good');return false}return true});
  if(cars.some(c=>Math.abs(LX[c.l]-x)<30&&Math.abs(c.y-440)<62)){over(a,score+(dist/20|0))}a.best(score+(dist/20|0))},
 ()=>{const g=cv.g;g.fillStyle='#2e7d32';g.fillRect(0,0,360,540);rect(g,40,0,280,540,'#3a3d4a',0);
  g.fillStyle='#fff';for(let l=1;l<4;l++)for(let y=-60+off;y<540;y+=60)g.fillRect(40+l*70-2,y,4,30);rect(g,36,0,6,540,'#fff',0);rect(g,318,0,6,540,'#fff',0);
  coins.forEach(c=>{circ(g,LX[c.l],c.y,11,'#ffd54a');circ(g,LX[c.l],c.y,6,'#f9a825')});
  cars.forEach(c=>{rect(g,LX[c.l]-22,c.y-38,44,76,c.c,10);rect(g,LX[c.l]-16,c.y-22,32,16,'#1a237e',4);rect(g,LX[c.l]-16,c.y+10,32,12,'#1a237e',4)});
  rect(g,x-22,402,44,76,'#ffd54a',10);rect(g,x-16,418,32,16,'#263238',4);rect(g,x-16,448,32,12,'#263238',4);rect(g,x-3,402,6,76,'#e53935',0);
  hud(a,score+(dist/20|0))});
 intro(a,'rennen');
});

// ===== Schleuder =====
game('schleuder','🎯','Schleuderkugel',POP,'Ziehe die Kugel zurück und lass los. Triff alle Ziele mit 5 Kugeln.',a=>{
 const cv=a.canvas(640,360),GY=320,SX=110,SY=250;
 const walls=[{x:420,y:GY-60+rand(30),w:20,h:80},{x:520,y:GY-100,w:20,h:100}];walls[0].h=GY-walls[0].y;
 const tg=[0,1,2,3].map(i=>({x:440+i*50+rand(14),y:GY-20-rand(i%2?90:20),r:16}));const platforms=[];
 tg.forEach(t=>{if(t.y<GY-30)platforms.push({x:t.x-24,y:t.y+16,w:48,h:10})});
 let ball=null,balls=5,drag=null,score=0,fl=0;
 const solids=()=>[...walls,...platforms];
 cv.c.addEventListener('pointerdown',e=>{if(!a.live()||ball)return;const[x,y]=cv.pos(e);if(Math.hypot(x-SX,y-SY)<70){drag=[x,y];cv.c.setPointerCapture(e.pointerId)}});
 cv.c.addEventListener('pointermove',e=>{if(drag){const[x,y]=cv.pos(e);let dx=x-SX,dy=y-SY,l=Math.hypot(dx,dy);if(l>80){dx*=80/l;dy*=80/l}drag=[SX+dx,SY+dy]}});
 const release=()=>{if(!drag)return;const dx=SX-drag[0],dy=SY-drag[1];drag=null;if(Math.hypot(dx,dy)<10)return;ball={x:SX+dx*-1,y:SY+dy*-1,vx:dx*.2,vy:dy*.2,t:0};ball.x=SX-dx;ball.y=SY-dy;balls--;sfx('move')};
 cv.c.addEventListener('pointerup',release);cv.c.addEventListener('pointercancel',()=>drag=null);
 a.loop(()=>{if(!ball){if(!tg.length)return;return}
  for(let s=0;s<2;s++){ball.vy+=.18;ball.x+=ball.vx;ball.y+=ball.vy;ball.t++;
   if(ball.y>GY-8){ball.y=GY-8;ball.vy*=-.45;ball.vx*=.8;if(Math.abs(ball.vy)<1)ball.vy=0}
   for(const r of solids()){const cx=Math.max(r.x,Math.min(ball.x,r.x+r.w)),cy=Math.max(r.y,Math.min(ball.y,r.y+r.h)),dx=ball.x-cx,dy=ball.y-cy;
    if(dx*dx+dy*dy<64){if(Math.abs(dx)>Math.abs(dy)){ball.vx*=-.6;ball.x+=dx>0?3:-3}else{ball.vy*=-.6;ball.y+=dy>0?3:-3}sfx('bad')}}
   for(let i=tg.length-1;i>=0;i--){const t=tg[i];if(Math.hypot(t.x-ball.x,t.y-ball.y)<t.r+8){tg.splice(i,1);score+=100;sfx('good');a.best(score)}}}
  const stop=ball.x>660||ball.x<-20||ball.t>420||(ball.y>=GY-8&&Math.abs(ball.vx)<.3&&ball.vy==0);
  if(stop){ball=null;if(!tg.length){score+=balls*50;a.best(score);a.win(score+' Punkte')}else if(!balls){a.best(score);a.lose(tg.length+' Ziele übrig')}}},
 ()=>{const g=cv.g;g.fillStyle='#5aa9e6';g.fillRect(0,0,640,360);g.fillStyle='#fff8';for(const[x,y]of[[90,50],[300,80],[520,40]]){circ(g,x,y,18,'#fff8');circ(g,x+20,y+4,14,'#fff8');circ(g,x-18,y+6,12,'#fff8')}
  rect(g,0,GY,640,40,'#4caf50',0);rect(g,SX-6,SY,12,GY-SY,'#6d4c41',2);
  walls.forEach(w=>rect(g,w.x,w.y,w.w,w.h,'#8d6e63',3));platforms.forEach(p=>rect(g,p.x,p.y,p.w,p.h,'#a1887f',3));
  tg.forEach(t=>{circ(g,t.x,t.y,t.r,'#8e24aa');circ(g,t.x-5,t.y-3,3.5,'#fff');circ(g,t.x+5,t.y-3,3.5,'#fff');circ(g,t.x-5,t.y-3,1.5,'#000');circ(g,t.x+5,t.y-3,1.5,'#000')});
  if(drag){g.strokeStyle='#3e2723';g.lineWidth=4;g.beginPath();g.moveTo(SX-8,SY);g.lineTo(drag[0],drag[1]);g.lineTo(SX+8,SY);g.stroke();circ(g,drag[0],drag[1],8,'#ef5350');
   let px=drag[0],py=drag[1],vx=(SX-drag[0])*.2,vy=(SY-drag[1])*.2;g.fillStyle='#fff9';for(let i=0;i<22;i++){vy+=.18;px+=vx;py+=vy;if(i%2)g.fillRect(px-2,py-2,4,4)}}
  else if(!ball&&balls>0)circ(g,SX,SY,8,'#ef5350');
  if(ball)circ(g,ball.x,ball.y,8,'#ef5350');
  g.fillStyle='#fff';g.font='bold 16px system-ui';g.textAlign='left';g.fillText('Kugeln: '+'●'.repeat(Math.max(0,balls)),12,26);hud(a,score,[['Ziele',tg.length]])});
 intro(a,'schleuder');
});
