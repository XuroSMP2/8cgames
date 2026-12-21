// ---------- Neue Spiele, Gruppe D: Arcade und Knobeln ----------
const mul4=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

// ===== Kugelbahn =====
game('kugelbahn','🔵','Kugelbahn','Action','Ziehe über das Spielfeld oder nutze die Pfeiltasten, um die Kugel zu neigen. Meide die Löcher und rolle ins Ziel (8 Level).',a=>{
 const CW=360,CH=480,cv=a.canvas(CW,CH);
 let level=1,lives=3,score=0,t=0,drag=null,L;
 const build=()=>{
  const cols=5+level,cell=CW/cols,rows=Math.floor(CH/cell),oy=(CH-rows*cell)/2,mk=v=>Array.from({length:rows},()=>Array(cols).fill(v));
  const rO=mk(false),dO=mk(false),seen=mk(false),st=[[0,0]];seen[0][0]=true;
  while(st.length){const[x,y]=st[st.length-1];const nb=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>{const nx=x+dx,ny=y+dy;return nx>=0&&ny>=0&&nx<cols&&ny<rows&&!seen[ny][nx]});
   if(!nb.length){st.pop();continue}const[dx,dy]=pick(nb),nx=x+dx,ny=y+dy;seen[ny][nx]=true;
   if(dx==1)rO[y][x]=true;else if(dx==-1)rO[ny][nx]=true;else if(dy==1)dO[y][x]=true;else dO[ny][nx]=true;st.push([nx,ny])}
  const T=3,walls=[{x:0,y:oy-T/2,w:CW,h:T},{x:-T/2,y:oy,w:T,h:rows*cell}];
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
   if(!rO[y][x])walls.push({x:(x+1)*cell-T/2,y:oy+y*cell,w:T,h:cell});
   if(y==rows-1||!dO[y][x])walls.push({x:x*cell,y:oy+(y+1)*cell-T/2,w:cell,h:T})}
  const dist=mk(-1),par={},q=[[0,0]];dist[0][0]=0;
  while(q.length){const[x,y]=q.shift();for(const[dx,dy,ok]of[[1,0,rO[y][x]],[-1,0,x>0&&rO[y][x-1]],[0,1,dO[y][x]],[0,-1,y>0&&dO[y-1][x]]])if(ok&&dist[y+dy][x+dx]<0){dist[y+dy][x+dx]=dist[y][x]+1;par[(y+dy)*cols+x+dx]=y*cols+x;q.push([x+dx,y+dy])}}
  let cur=(rows-1)*cols+cols-1;const onPath=new Set([cur]);while(cur!=0){cur=par[cur];onPath.add(cur)}
  const off=[];for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(!onPath.has(y*cols+x))off.push([x,y]);shuffle(off);
  const holes=off.slice(0,Math.min(Math.floor(off.length*.6),2+level*2)).map(([x,y])=>({x:(x+.5)*cell,y:oy+(y+.5)*cell}));
  L={cols,rows,cell,oy,walls,holes,goal:{x:(cols-.5)*cell,y:oy+(rows-.5)*cell},r:cell*.2,hr:cell*.3,x:cell/2,y:oy+cell/2,vx:0,vy:0,sx:cell/2,sy:oy+cell/2};t=0};
 build();
 cv.c.addEventListener('pointerdown',e=>{try{cv.c.setPointerCapture(e.pointerId)}catch(_){}});
 cv.tap((x,y)=>{drag={sx:x,sy:y,x,y}});cv.move((x,y)=>{if(drag){drag.x=x;drag.y=y}});
 cv.c.addEventListener('pointerup',()=>drag=null);cv.c.addEventListener('pointercancel',()=>drag=null);
 const fall=()=>{lives--;sfx('bad');if(lives<=0){over(a,score);return}L.x=L.sx;L.y=L.sy;L.vx=L.vy=0;drag=null};
 a.loop(()=>{t++;let ax=0,ay=0;const h=a.held;if(h.ArrowLeft||h.a)ax--;if(h.ArrowRight||h.d)ax++;if(h.ArrowUp||h.w)ay--;if(h.ArrowDown||h.s)ay++;
  if(drag){const dx=drag.x-drag.sx,dy=drag.y-drag.sy,m=Math.hypot(dx,dy);if(m>4){const k=Math.min(1,m/70);ax+=dx/m*k;ay+=dy/m*k}}
  const acc=L.cell*.0018,vmax=L.cell*.07;L.vx=(L.vx+ax*acc)*.985;L.vy=(L.vy+ay*acc)*.985;const sp=Math.hypot(L.vx,L.vy);if(sp>vmax){L.vx*=vmax/sp;L.vy*=vmax/sp}
  for(let s=0;s<2;s++){L.x+=L.vx/2;L.y+=L.vy/2;
   for(const w of L.walls){const cx=Math.max(w.x,Math.min(L.x,w.x+w.w)),cy=Math.max(w.y,Math.min(L.y,w.y+w.h)),dx=L.x-cx,dy=L.y-cy,d=Math.hypot(dx,dy);
    if(d<L.r&&d>.001){const nx=dx/d,ny=dy/d;L.x=cx+nx*L.r;L.y=cy+ny*L.r;const vn=L.vx*nx+L.vy*ny;if(vn<0){L.vx-=1.3*vn*nx;L.vy-=1.3*vn*ny}}}}
  for(const h of L.holes)if(Math.hypot(L.x-h.x,L.y-h.y)<L.hr*.75){fall();return}
  if(Math.hypot(L.x-L.goal.x,L.y-L.goal.y)<L.hr){score+=100+Math.max(0,150-Math.floor(t/60)*5);a.best(score);sfx('good');level++;if(level>8){a.win(score+' Punkte');return}build()}},
 ()=>{const g=cv.g;rect(g,0,0,CW,CH,'#14182c',0);
  g.fillStyle='#1d2342';g.fillRect(0,L.oy,CW,L.rows*L.cell);
  for(const h of L.holes){circ(g,h.x,h.y,L.hr,'#000');circ(g,h.x,h.y,L.hr*.7,'#0a0a14')}
  circ(g,L.goal.x,L.goal.y,L.hr,'#ffd54a');circ(g,L.goal.x,L.goal.y,L.hr*.55,'#fff3c0');
  g.fillStyle='#9fb1ff';for(const w of L.walls)g.fillRect(w.x,w.y,w.w,w.h);
  circ(g,L.x+1.5,L.y+2.5,L.r,'#0006');circ(g,L.x,L.y,L.r,'#3aa0ff');circ(g,L.x-L.r*.3,L.y-L.r*.3,L.r*.35,'#cfeaff');
  hud(a,score,[['Level',level+'/8'],['Leben','❤️'.repeat(Math.max(0,lives))]])});
 intro(a,'kugelbahn');
});

// ===== Fangkorb =====
game('fangkorb','🧺','Fangkorb','Tempo','Bewege den Korb mit Maus, Finger oder Pfeiltasten. Fange das Obst, meide die Bomben. Fünf verpasste Früchte kosten ein Leben.',a=>{
 const cv=a.canvas(400,540);let bx=200,tx=200,items=[],t=0,score=0,lives=3,miss=0,pops=[];
 cv.move(x=>tx=x);cv.tap(x=>tx=x);
 const FR=['🍎','🍌','🍇','🍒','🍊','🍓','🍐'];
 a.loop(()=>{t++;const h=a.held;if(h.ArrowLeft||h.a)tx-=9;if(h.ArrowRight||h.d)tx+=9;tx=Math.max(40,Math.min(360,tx));
  const dx=tx-bx;bx+=Math.sign(dx)*Math.min(Math.abs(dx),10);
  const lv=1+score/120;if(t%Math.max(16,Math.floor(52-lv*4))==0){const r=Math.random();items.push({x:30+rand(340),y:-20,v:1.8+lv*.45+Math.random()*.8,k:r<.16+Math.min(.14,lv*.012)?'b':r<.24+Math.min(.14,lv*.012)?'s':'f',e:pick(FR)})}
  for(const it of items){it.y+=it.v;if(it.y>470&&it.y<520&&Math.abs(it.x-bx)<48&&!it.done){it.done=true;
    if(it.k=='b'){lives--;sfx('bad');pops.push({x:it.x,y:490,t:30,s:'💥'});if(lives<=0){over(a,score);return}}
    else{score+=it.k=='s'?5:1;a.best(score);sfx('good');pops.push({x:it.x,y:470,t:30,s:it.k=='s'?'+5':'+1'})}}
   if(it.y>570&&!it.done){it.done=true;if(it.k!='b'){miss++;if(miss>=5){miss=0;lives--;sfx('bad');if(lives<=0){over(a,score);return}}}}}
  items=items.filter(i=>!i.done&&i.y<580);pops.forEach(p=>{p.t--;p.y-=.6});pops=pops.filter(p=>p.t>0)},
 ()=>{const g=cv.g;rect(g,0,0,400,540,'#2a5d8f',0);rect(g,0,500,400,40,'#3b7a3a',0);
  for(const it of items)emoji(g,it.k=='b'?'💣':it.k=='s'?'⭐':it.e,it.x,it.y,34);
  emoji(g,'🧺',bx,495,72);for(const p of pops){g.globalAlpha=Math.min(1,p.t/15);emoji(g,p.s,p.x,p.y,26);g.globalAlpha=1}
  hud(a,score,[['Leben','❤️'.repeat(Math.max(0,lives))],['Verpasst',miss+'/5']])});
 intro(a,'fangkorb');
});

// ===== Wortregen =====
game('wortregen','🌧️','Wortregen','Tempo','Tippe die fallenden Wörter ab, bevor sie unten ankommen. Fünf Wörter am Boden und es ist vorbei.',a=>{
 const WORDS=['haus','baum','tisch','stuhl','fenster','wasser','apfel','banane','computer','tastatur','schule','freund','sommer','winter','wolke','regen','sonne','mond','stern','katze','hund','pferd','vogel','fisch','blume','wiese','berg','strand','insel','wald','feuer','schnee','brot','milch','butter','kuchen','zucker','salz','suppe','nudel','reis','tomate','gurke','zitrone','kirsche','birne','traube','auto','fahrrad','zug','schiff','flugzeug','ballon','drachen','spiel','puzzle','karte','musik','gitarre','klavier','trommel','lied','buch','heft','stift','papier','schere','kleber','lampe','sofa','bett','kissen','decke','teppich','spiegel','garten','zaun','brunnen','turm','burg','ritter','zauberer','schatz','pirat','insel','segel','anker','kapitaen'.replace('kapitaen','leuchtturm')];
 const cv=a.canvas(400,520),inp=a.el('input','display:block;margin:8px auto;width:min(92%,360px);padding:10px;font-size:18px;border-radius:10px;border:2px solid #7b8cff;background:#fff;color:#111;text-align:center');
 inp.placeholder='Hier tippen …';inp.autocomplete='off';inp.autocapitalize='none';inp.spellcheck=false;inp.setAttribute('autocorrect','off');
 inp.addEventListener('keydown',e=>e.stopPropagation());inp.addEventListener('keyup',e=>e.stopPropagation());
 a.stage.addEventListener('click',()=>setTimeout(()=>inp.focus(),0));cv.tap(()=>inp.focus());
 let ws=[],t=0,score=0,lives=5,buf='',pops=[];const g0=cv.g;
 inp.addEventListener('input',()=>{if(!a.live())return;buf=inp.value.toLowerCase().trim();
  const m=ws.filter(w=>w.t==buf).sort((x,y)=>y.y-x.y)[0];
  if(m){ws.splice(ws.indexOf(m),1);score+=m.t.length*10;a.best(score);sfx('good');pops.push({x:m.x+m.w/2,y:m.y,t:30,s:'+'+m.t.length*10});inp.value='';buf=''}});
 a.loop(()=>{t++;const lv=Math.floor(score/250);
  if(t%Math.max(55,150-lv*12)==0||t==1){const w=pick(WORDS);g0.font='bold 22px system-ui';const wd=g0.measureText(w).width+16;ws.push({t:w,x:6+rand(Math.max(1,388-wd)),y:-10,w:wd,v:.35+lv*.07+Math.random()*.15})}
  for(const w of ws)w.y+=w.v;
  const hit=ws.filter(w=>w.y>480);if(hit.length){ws=ws.filter(w=>w.y<=480);lives-=hit.length;sfx('bad');if(lives<=0){over(a,score);return}}
  pops.forEach(p=>{p.t--;p.y-=.8});pops=pops.filter(p=>p.t>0)},
 ()=>{const g=cv.g;const gr=g.createLinearGradient(0,0,0,520);gr.addColorStop(0,'#27344f');gr.addColorStop(1,'#16203a');g.fillStyle=gr;g.fillRect(0,0,400,520);
  g.fillStyle='#ffffff14';for(let i=0;i<30;i++)g.fillRect((i*53+t*3)%400,(i*97+t*4)%520,2,12);rect(g,0,486,400,34,'#3b7a3a55',0);
  g.font='bold 22px system-ui';g.textBaseline='middle';
  for(const w of ws){const ok=buf&&w.t.startsWith(buf);rect(g,w.x,w.y-15,w.w,30,ok?'#ffd54a':'#e8ecff',10);g.textAlign='left';
   g.fillStyle=ok?'#222':'#223';g.fillText(w.t,w.x+8,w.y);if(ok){g.fillStyle='#d32f2f';g.fillText(w.t.slice(0,buf.length),w.x+8,w.y)}}
  for(const p of pops){g.globalAlpha=Math.min(1,p.t/15);g.fillStyle='#ffd54a';g.textAlign='center';g.fillText(p.s,p.x,p.y);g.globalAlpha=1}
  hud(a,score,[['Leben','❤️'.repeat(Math.max(0,lives))]])});
 intro(a,'wortregen');
});

// ===== Eisrutsche =====
game('eisrutsche','🧊','Eisrutsche','Rätsel','Du rutschst, bis du an einen Felsen oder den Rand stößt. Nur der Stern hält dich an. Pfeiltasten oder Wischen. 15 Level.',a=>{
 const DIR=[[0,-1],[0,1],[-1,0],[1,0]],CS=432,cv=a.canvas(CS,CS);
 const slide=(rocks,n,p,d,goal)=>{let x=p%n,y=p/n|0;for(;;){const nx=x+DIR[d][0],ny=y+DIR[d][1];if(nx<0||ny<0||nx>=n||ny>=n||rocks[ny*n+nx])break;x=nx;y=ny;if(y*n+x==goal)break}return y*n+x};
 const solve=(rocks,n,s,goal)=>{const dist=new Array(n*n).fill(-1);dist[s]=0;const q=[s];while(q.length){const p=q.shift();for(let d=0;d<4;d++){const r=slide(rocks,n,p,d,goal);if(dist[r]<0){dist[r]=dist[p]+1;q.push(r)}}}return dist[goal]};
 const gen=lv=>{const n=6+Math.floor((lv-1)/4),want=3+Math.floor(lv/2);let best=null;
  for(let at=0;at<3000;at++){const r=mul4(lv*7919+at*31+5),rocks=Array.from({length:n*n},()=>r()<.2+lv*.004?1:0);
   const s=Math.floor(r()*n*n),goal=Math.floor(r()*n*n);if(s==goal||rocks[s]||rocks[goal])continue;
   const d=solve(rocks,n,s,goal);if(d<0)continue;if(!best||d>best.par)best={n,rocks,s,goal,par:d};if(d>=want)break}
  return best};
 let level=1,score=0,P,pos,moves=0,hist=[],anim=null,msg='';
 const load=()=>{P=gen(level);pos=P.s;moves=0;hist=[];anim=null;msg=''};load();
 const go=d=>{if(anim||msg)return;const to=slide(P.rocks,P.n,pos,d,P.goal);if(to==pos){sfx('bad');return}hist.push(pos);anim={from:pos,to,f:0,len:Math.max(Math.abs(to%P.n-pos%P.n),Math.abs((to/P.n|0)-(pos/P.n|0)))*3};moves++;sfx('move')};
 a.key(k=>{const m={arrowup:0,w:0,arrowdown:1,s:1,arrowleft:2,a:2,arrowright:3,d:3}[k.toLowerCase()];if(m!==undefined)go(m)});
 a.swipe(cv.c,d=>go({U:0,D:1,L:2,R:3}[d]));[['⬆️',0],['⬅️',2],['⬇️',1],['➡️',3]].forEach(([l,d])=>a.tapkey(l,()=>go(d)));
 a.btn('↶ Zurück',()=>{if(anim||msg||!hist.length)return;pos=hist.pop();moves--});a.btn('↺ Neu starten',()=>{if(anim||msg)return;pos=P.s;moves=0;hist=[]});
 a.loop(()=>{if(anim){anim.f++;if(anim.f>=anim.len){pos=anim.to;anim=null;
   if(pos==P.goal){const pts=100-Math.min(60,Math.max(0,moves-P.par)*10);score+=pts;a.best(score);sfx('good');msg='Geschafft! +'+pts;
    a.later(()=>{level++;if(level>15){a.win(score+' Punkte');return}load()},900)}}}},
 ()=>{const g=cv.g,n=P.n,c=CS/n;const gr=g.createLinearGradient(0,0,CS,CS);gr.addColorStop(0,'#cfeeff');gr.addColorStop(1,'#9fd3f2');g.fillStyle=gr;g.fillRect(0,0,CS,CS);
  g.strokeStyle='#ffffff99';g.lineWidth=1;for(let i=1;i<n;i++){g.beginPath();g.moveTo(i*c,0);g.lineTo(i*c,CS);g.moveTo(0,i*c);g.lineTo(CS,i*c);g.stroke()}
  for(let i=0;i<n*n;i++){const x=i%n*c,y=(i/n|0)*c;if(P.rocks[i]){rect(g,x+3,y+3,c-6,c-6,'#56677a',c*.22);rect(g,x+c*.18,y+c*.14,c*.4,c*.2,'#8397ab',6)}}
  circ(g,P.s%n*c+c/2,(P.s/n|0)*c+c/2,c*.14,'#ffffff88');emoji(g,'⭐',P.goal%n*c+c/2,(P.goal/n|0)*c+c/2,c*.62);
  let px=pos%n,py=pos/n|0;if(anim){const f=Math.min(1,anim.f/anim.len),fx=anim.from%n,fy=anim.from/n|0,tx=anim.to%n,ty=anim.to/n|0;px=fx+(tx-fx)*f;py=fy+(ty-fy)*f}
  emoji(g,'🐧',px*c+c/2,py*c+c/2,c*.66);if(msg){g.fillStyle='#000a';g.fillRect(0,CS/2-34,CS,68);g.fillStyle='#fff';g.font='bold 30px system-ui';g.textAlign='center';g.fillText(msg,CS/2,CS/2)}
  a.stat([['Level',level+'/15'],['Züge',moves],['Bestwert',P.par],['Punkte',score],['Rekord',a.best()]])});
});

// ===== Farbröhrchen =====
game('farbroehrchen','🧪','Farbröhrchen','Rätsel','Tippe eine Röhre und dann eine andere, um oben liegende Farben umzugießen. Gleiche Farben auf gleiche Farbe oder in leere Röhren. 10 Level.',a=>{
 const COL=['#e53935','#1e88e5','#43a047','#fdd835','#8e24aa','#fb8c00','#00acc1','#ec407a','#6d4c41','#b0bec5'],CAP=4;
 const top=tb=>tb[tb.length-1];
 const can=(T,i,j)=>i!=j&&T[i].length>0&&T[j].length<CAP&&(!T[j].length||top(T[j])==top(T[i]))&&!(!T[j].length&&T[i].every(c=>c==T[i][0]));
 const pour=(T,i,j)=>{let k=0;const c=top(T[i]);while(k<T[i].length&&T[i][T[i].length-1-k]==c)k++;const m=Math.min(k,CAP-T[j].length);for(let z=0;z<m;z++)T[j].push(T[i].pop());return m};
 const solved=T=>T.every(t=>!t.length||(t.length==CAP&&t.every(c=>c==t[0])));
 const keyOf=T=>T.map(t=>t.join('')).sort().join('|');
 const solvable=T0=>{const seen=new Set(),st=[T0.map(t=>t.slice())];let nodes=0;while(st.length&&nodes<60000){const T=st.pop(),k=keyOf(T);if(seen.has(k))continue;seen.add(k);nodes++;if(solved(T))return true;
   for(let i=0;i<T.length;i++)for(let j=0;j<T.length;j++)if(can(T,i,j)){const N=T.map(t=>t.slice());pour(N,i,j);st.push(N)}}return false};
 const make=lv=>{const nc=Math.min(10,2+lv);for(let tr=0;tr<80;tr++){const u=[];for(let c=0;c<nc;c++)for(let k=0;k<CAP;k++)u.push(c);shuffle(u);const T=[];for(let i=0;i<nc;i++)T.push(u.slice(i*CAP,i*CAP+CAP));T.push([],[]);if(!solved(T)&&solvable(T))return T}
  const T=[];for(let c=0;c<nc;c++)T.push(Array(CAP).fill(c));T.push([],[]);T[0].push(...T[1].splice(0,2));T[1].push(...T[0].splice(0,2));return T};
 let level=1,score=0,T,T0,sel=-1,moves=0,hist=[],locked=false;
 const box=a.el('div','display:flex;flex-wrap:wrap;gap:14px 12px;justify-content:center;max-width:560px;margin:10px auto;padding:6px');
 const draw=()=>{box.innerHTML='';T.forEach((tb,i)=>{const d=document.createElement('div');d.style.cssText=`width:42px;height:${CAP*34+10}px;border:3px solid #ffffffbb;border-top:none;border-radius:0 0 22px 22px;display:flex;flex-direction:column-reverse;padding:3px;gap:2px;cursor:pointer;background:#ffffff14;transition:transform .12s;transform:translateY(${sel==i?-14:0}px);box-shadow:${sel==i?'0 0 14px #ffd54a':'none'}`;
   tb.forEach(c=>{const s=document.createElement('div');s.style.cssText=`height:32px;border-radius:6px;background:${COL[c]};box-shadow:inset 0 -4px 0 #0003,inset 0 3px 0 #fff4`;d.appendChild(s)});d.onclick=()=>tap(i);box.appendChild(d)});
  a.stat([['Level',level+'/10'],['Züge',moves],['Punkte',score],['Rekord',a.best()]])};
 const load=()=>{T=make(level);T0=T.map(t=>t.slice());sel=-1;moves=0;hist=[];locked=false;draw()};
 const tap=i=>{if(!a.live()||locked)return;if(sel<0){if(T[i].length)sel=i;draw();return}
  if(sel==i){sel=-1;draw();return}
  if(can(T,sel,i)){hist.push(T.map(t=>t.slice()));pour(T,sel,i);moves++;sel=-1;sfx('move');draw();
   if(solved(T)){locked=true;const pts=Math.max(40,250-moves*3);score+=pts;a.best(score);sfx('good');a.stat([['Geschafft!','+'+pts]]);a.later(()=>{level++;if(level>10){a.win(score+' Punkte');return}load()},900)}}
  else{sel=T[i].length?i:-1;sfx('bad');draw()}};
 a.btn('↶ Zurück',()=>{if(locked||!hist.length)return;T=hist.pop();moves--;sel=-1;draw()});a.btn('↺ Neu starten',()=>{if(locked)return;T=T0.map(t=>t.slice());hist=[];moves=0;sel=-1;draw()});
 load();
 window.__farb={solvable,make,can,pour,solved};
});

// ===== Schatzsuche =====
game('schatzsuche','🗺️','Schatzsuche','Rätsel','Tippe ein Feld: Die Zahl zeigt, wie viele Schritte der Schatz entfernt ist (waagrecht plus senkrecht). Findest du ihn mit wenigen Versuchen? Vorsicht vor Fallen!',a=>{
 let level=1,score=0,n,tr,tries,traps,cells,done,boxEl;
 const col=(d,max)=>`hsl(${Math.round(200-190*(1-d/max))},70%,${d<2?55:42}%)`;
 const setup=()=>{n=Math.min(9,4+level);tr=[rand(n),rand(n)];tries=4+Math.ceil(n/3);done=false;traps=new Set();
  const nt=Math.max(0,Math.floor((level-2)/2));while(traps.size<nt){const c=rand(n*n);if(c!=tr[1]*n+tr[0])traps.add(c)}
  if(boxEl)boxEl.remove();cells=a.grid(n,n,{size:52,click});boxEl=cells[0].parentNode;
  const upd=()=>a.stat([['Level',level+'/10'],['Versuche',tries],['Fallen',traps.size],['Punkte',score],['Rekord',a.best()]]);setup.upd=upd;upd()};
 function click(i){if(done)return;const b=cells[i];if(b.dataset.o)return;b.dataset.o=1;const x=i%n,y=i/n|0;
  if(traps.has(i)){b.textContent='💥';b.style.background='#7b1f1f';tries-=2;sfx('bad')}
  else if(x==tr[0]&&y==tr[1]){b.textContent='💎';b.style.background='#1b7d4f';done=true;const pts=100+Math.max(0,tries-1)*20+level*10;score+=pts;a.best(score);sfx('good');setup.upd();
   a.later(()=>{level++;if(level>10){a.win(score+' Punkte');return}setup()},900);return}
  else{const d=Math.abs(x-tr[0])+Math.abs(y-tr[1]);b.textContent=d;b.style.background=col(d,2*(n-1));b.style.color='#fff';b.style.fontWeight='800';tries--;sfx('move')}
  setup.upd();
  if(tries<=0){done=true;cells[tr[1]*n+tr[0]].textContent='💎';over(a,score)}}
 setup();
});

// ===== Kettenreaktion =====
game('kettenreaktion','💣','Kettenreaktion','Action','Tippe einmal pro Level, um eine Explosion zu zünden. Berührte Kugeln explodieren mit und lösen eine Kettenreaktion aus. Erreiche das Ziel! 10 Level.',a=>{
 const LV=[[8,1],[12,3],[16,5],[22,9],[28,14],[34,20],[40,27],[46,34],[52,42],[60,52]],R=52,cv=a.canvas(400,540);
 let level=0,score=0,balls=[],booms=[],placed=false,popped=0,msg='';
 const COLS=['#ff5252','#ffd740','#69f0ae','#40c4ff','#e040fb','#ff9100'];
 const setup=()=>{balls=[];for(let i=0;i<LV[level][0];i++){const an=Math.random()*6.28,s=1.1+Math.random()*1.3;balls.push({x:20+rand(360),y:20+rand(500),vx:Math.cos(an)*s,vy:Math.sin(an)*s,c:pick(COLS)})}booms=[];placed=false;popped=0;msg=''};setup();
 cv.tap((x,y)=>{if(placed||msg)return;placed=true;booms.push({x,y,r:2,s:0,t:0,c:'#fff'});sfx('hit')});
 a.loop(()=>{for(const b of balls){b.x+=b.vx;b.y+=b.vy;if(b.x<8||b.x>392)b.vx*=-1;if(b.y<8||b.y>532)b.vy*=-1;b.x=Math.max(8,Math.min(392,b.x));b.y=Math.max(8,Math.min(532,b.y))}
  for(const e of booms){if(e.s==0){e.r+=1.3;if(e.r>=R){e.s=1;e.t=0}}else if(e.s==1){if(++e.t>70)e.s=2}else e.r-=1.8}
  booms=booms.filter(e=>e.r>0);
  for(let i=balls.length-1;i>=0;i--){const b=balls[i];if(booms.some(e=>Math.hypot(e.x-b.x,e.y-b.y)<e.r+8)){balls.splice(i,1);popped++;score+=10*popped;a.best(score);sfx('good');booms.push({x:b.x,y:b.y,r:2,s:0,t:0,c:b.c})}}
  if(placed&&!booms.length&&!msg){if(popped>=LV[level][1]){msg='Level geschafft!';score+=50;a.best(score);a.later(()=>{level++;if(level>=LV.length){a.win(score+' Punkte');return}setup()},1000)}else{msg='Zu wenige!';over(a,score)}}},
 ()=>{const g=cv.g;rect(g,0,0,400,540,'#101830',0);
  for(const b of balls){circ(g,b.x,b.y,8,b.c);circ(g,b.x-2.5,b.y-2.5,2.5,'#fff9')}
  for(const e of booms){g.globalAlpha=e.s==2?.5:.8;circ(g,e.x,e.y,e.r,e.c=='#fff'?'#ffffff':e.c);g.globalAlpha=1;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(e.x,e.y,e.r,0,7);g.stroke()}
  if(!placed){g.fillStyle='#fff';g.font='bold 18px system-ui';g.textAlign='center';g.fillText('Tippe, um zu zünden',200,40)}
  if(msg){g.fillStyle='#fff';g.font='bold 30px system-ui';g.textAlign='center';g.fillText(msg,200,270)}
  hud(a,score,[['Level',level+1+'/10'],['Ziel',popped+'/'+LV[Math.min(level,9)][1]]])});
 intro(a,'kettenreaktion');
});

// ===== Seilspringen =====
game('seilspringen','🪢','Seilspringen','Tempo','Springe mit Klick, Tippen oder Leertaste genau dann, wenn das Seil unten ankommt. Es wird immer schneller.',a=>{
 const cv=a.canvas(400,320);let th=0,jt=-1,score=0,t=0,go=false,dust=[];
 const jump=()=>{if(jt<0){jt=0;go=true;sfx('move')}};cv.tap(jump);a.key(k=>{if(k==' '||k=='ArrowUp'||k=='w')jump()});a.tapkey('⤒ Springen',jump);
 const height=()=>{if(jt<0)return 0;const u=jt/36;return 240*u*(1-u)};
 let prev=0;
 a.loop(()=>{t++;if(jt>=0){jt++;if(jt>=36){jt=-1;for(let i=0;i<5;i++)dust.push({x:200+rand(40)-20,y:250,vx:(Math.random()-.5)*2,vy:-Math.random()*1.5,t:20})}}
  dust.forEach(d=>{d.x+=d.vx;d.y+=d.vy;d.t--});dust=dust.filter(d=>d.t>0);
  if(!go)return;const period=Math.max(46,110-score*1.8),w=2*Math.PI/period;prev=th;th+=w;
  const c=Math.cos(th);if(c<-.9&&height()<20){a.best(score);over(a,score);return}
  if(prev%(2*Math.PI)<Math.PI&&th%(2*Math.PI)>=Math.PI){score++;a.best(score);sfx('good')}},
 ()=>{const g=cv.g;const gr=g.createLinearGradient(0,0,0,320);gr.addColorStop(0,'#8fd3ff');gr.addColorStop(1,'#d6f0ff');g.fillStyle=gr;g.fillRect(0,0,400,320);rect(g,0,250,400,70,'#4caf50',0);
  const ang=th,yc=250-((1+Math.cos(ang))/2)*190;g.strokeStyle='#e65100';g.lineWidth=5;g.lineCap='round';g.beginPath();
  for(let x=-150;x<=150;x+=5){const y=200+(yc-200)*(1-(x/150)**2);x==-150?g.moveTo(200+x,y):g.lineTo(200+x,y)}g.stroke();
  circ(g,50,200,9,'#6d4c41');circ(g,350,200,9,'#6d4c41');
  const h=height();g.font='64px serif';g.textAlign='center';g.textBaseline='bottom';g.fillText('🧍',200,258-h);
  g.fillStyle='#ffffffaa';dust.forEach(d=>g.fillRect(d.x,d.y,3,3));
  if(!go){g.fillStyle='#223';g.font='bold 20px system-ui';g.textBaseline='middle';g.fillText('Tippen zum Springen',200,60)}
  hud(a,score)});
 intro(a,'seilspringen');
});

// ===== Schneeballwurf =====
game('schneeball','⛄','Schneeballwurf','Action','Zielen per Ziehen oder Tippen, Loslassen wirft. Der Schneeball landet am Zielpunkt und trifft alle in der Nähe. Halte die Gegner vom Fuß des Hangs fern.',a=>{
 const cv=a.canvas(400,540),BASE=[200,505];
 let en=[],shots=[],splash=[],aim=null,cool=0,score=0,lives=5,wave=1,toSpawn=0,t=0,pause=0,kills=0;
 const KINDS=[{e:'⛄',hp:1,sp:.45,s:36},{e:'🐧',hp:2,sp:.55,s:34},{e:'🐻',hp:5,sp:.32,s:48}];
 const startWave=()=>{toSpawn=3+2*wave};startWave();
 const set=(x,y)=>{if(aim){aim.x=Math.max(10,Math.min(390,x));aim.y=Math.max(20,Math.min(470,y))}};
 cv.c.addEventListener('pointerdown',e=>{try{cv.c.setPointerCapture(e.pointerId)}catch(_){}});
 cv.tap((x,y)=>{aim={x:200,y:300};set(x,y)});cv.move(set);
 const fire=()=>{if(!aim||!a.live()){aim=null;return}if(cool<=0){const dx=aim.x-BASE[0],dy=aim.y-BASE[1],d=Math.hypot(dx,dy)||1;shots.push({x:BASE[0],y:BASE[1],vx:dx/d*8,vy:dy/d*8,tx:aim.x,ty:aim.y,left:d});cool=28;sfx('hit')}aim=null};
 cv.c.addEventListener('pointerup',fire);cv.c.addEventListener('pointercancel',()=>aim=null);
 a.loop(()=>{t++;cool--;
  if(pause>0){pause--;return}
  if(toSpawn>0&&t%Math.max(34,80-wave*3)==0){const r=Math.random();const k=wave>=4&&r<.15?KINDS[2]:wave>=2&&r<.45?KINDS[1]:KINDS[0];en.push({...k,x:30+rand(340),y:-20,ph:Math.random()*6,mhp:k.hp});toSpawn--}
  for(const e of en){e.y+=e.sp*(1+wave*.04);e.x+=Math.sin(t/40+e.ph)*.5;e.x=Math.max(20,Math.min(380,e.x))}
  for(const s of shots){s.x+=s.vx;s.y+=s.vy;s.left-=8;if(s.left<=0){s.done=true;splash.push({x:s.tx,y:s.ty,t:16});sfx('good');
    for(const e of en)if(Math.hypot(e.x-s.tx,e.y-s.ty)<34+e.s/3){e.hp--;if(e.hp<=0){e.dead=true;kills++;score+=10*(e.mhp);a.best(score)}}}}
  shots=shots.filter(s=>!s.done);en=en.filter(e=>!e.dead);splash.forEach(p=>p.t--);splash=splash.filter(p=>p.t>0);
  const low=en.filter(e=>e.y>470);if(low.length){en=en.filter(e=>e.y<=470);lives-=low.length;sfx('bad');if(lives<=0){over(a,score);return}}
  if(!toSpawn&&!en.length){wave++;score+=50;a.best(score);startWave();pause=100;sfx('win')}},
 ()=>{const g=cv.g;const gr=g.createLinearGradient(0,0,0,540);gr.addColorStop(0,'#cfe8ff');gr.addColorStop(1,'#ffffff');g.fillStyle=gr;g.fillRect(0,0,400,540);
  g.fillStyle='#e6f2ff';for(let i=0;i<14;i++)circ(g,(i*71)%400,(i*113+t*.4)%540,3,'#fff');rect(g,0,470,400,6,'#ff5252aa',0);
  for(const e of en){emoji(g,e.e,e.x,e.y,e.s);if(e.mhp>1){rect(g,e.x-16,e.y-e.s/2-8,32,4,'#0004',2);rect(g,e.x-16,e.y-e.s/2-8,32*e.hp/e.mhp,4,'#e53935',2)}}
  for(const p of splash){g.globalAlpha=p.t/16;circ(g,p.x,p.y,40-p.t,'#8fc7ff');g.globalAlpha=1}
  for(const s of shots)circ(g,s.x,s.y,6,'#fff'),circ(g,s.x,s.y,6,'#0000');
  if(aim){g.setLineDash([6,6]);g.strokeStyle='#d32f2f';g.lineWidth=2;g.beginPath();g.moveTo(BASE[0],BASE[1]);g.lineTo(aim.x,aim.y);g.stroke();g.setLineDash([]);g.beginPath();g.arc(aim.x,aim.y,38,0,7);g.stroke()}
  emoji(g,'🧒',BASE[0],BASE[1]+6,44);if(pause>0){g.fillStyle='#223';g.font='bold 28px system-ui';g.textAlign='center';g.fillText('Welle '+wave,200,260)}
  hud(a,score,[['Welle',wave],['Leben','❤️'.repeat(Math.max(0,lives))]])});
 intro(a,'schneeball');
});

// ===== Rhythmustasten =====
game('rhythmus','🥁','Rhythmustasten','Tempo','Tippe die Spuren oder drücke D, F, J, K, wenn die Noten die Linie erreichen. Wähle unten ein Lied.',a=>{
 const CW=360,CH=540,LY=460,FALL=90,KEYS=['d','f','j','k'],LC=['#ff5252','#ffd740','#69f0ae','#40c4ff'],FQ=[262,330,392,523];
 const SONGS=[['Gemütlich',100,11],['Mittel',120,22],['Schnell',140,33]],cv=a.canvas(CW,CH);
 let song=store.get('rh_song',0),notes,t,score,combo,cnt,nextBeat,flash,judge,last;
 let ac=null;const tone=(f,d=.12,ty='sine',v=.12)=>{if(typeof muted!='undefined'&&muted)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),gn=ac.createGain();o.type=ty;o.frequency.value=f;gn.gain.setValueAtTime(v,ac.currentTime);gn.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(gn);gn.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(_){}};
 const gen=()=>{const[,bpm,seed]=SONGS[song],r=mul4(seed),bf=3600/bpm,ev=bf/2;notes=[];let ll=-1;
  for(let b=8;b<192;b++){const bar=Math.floor(b/8),dens=Math.min(.8,.22+bar*.035)*(1+song*.12),beat=b%2==0;
   if(r()<(beat?dens:dens*.55)){let l=Math.floor(r()*4);if(l==ll&&r()<.65)l=(l+1+Math.floor(r()*3))%4;ll=l;const tm=Math.round(b*ev)+60;notes.push({t:tm,l});
    if(bar>=5&&r()<.1){const l2=(l+1+Math.floor(r()*3))%4;notes.push({t:tm,l:l2})}}}
  notes.sort((x,y)=>x.t-y.t);cnt={p:0,g:0,o:0,m:0}};
 const reset=()=>{gen();t=-40;score=0;combo=0;nextBeat=0;flash=[0,0,0,0];judge={s:'',t:0};last=notes[notes.length-1].t+90;a.stat([['Lied',SONGS[song][0]]])};reset();
 const press=l=>{if(!a.live())return;tone(FQ[l]/2,.06,'triangle',.05);flash[l]=10;
  let best=null;for(const n of notes)if(!n.h&&!n.x&&n.l==l&&Math.abs(n.t-t)<=11&&(!best||Math.abs(n.t-t)<Math.abs(best.t-t)))best=n;
  if(!best)return;best.h=true;const e=Math.abs(best.t-t);combo++;let pts,s;
  if(e<=4){pts=300;s='Perfekt!';cnt.p++}else if(e<=8){pts=150;s='Gut';cnt.g++}else{pts=50;s='Okay';cnt.o++}
  score+=Math.round(pts*(1+Math.min(combo,50)/25));a.best(score);judge={s,t:30};tone(FQ[l],.14,'square',.08)};
 a.key(k=>{const i=KEYS.indexOf(k.toLowerCase());if(i>=0)press(i)});
 cv.tap(x=>press(Math.max(0,Math.min(3,Math.floor(x/(CW/4))))));
 SONGS.forEach((s,i)=>a.btn('🎵 '+s[0],()=>{song=i;store.set('rh_song',i);reset()}));
 a.loop(()=>{t++;const bf=3600/SONGS[song][1];if(t>=nextBeat){if(t>=0){tone(70,.12,'sine',.25);if(Math.round(nextBeat/bf)%2==1)tone(180,.05,'square',.04)}nextBeat+=bf}
  flash=flash.map(f=>Math.max(0,f-1));judge.t--;
  for(const n of notes)if(!n.h&&!n.x&&t-n.t>11){n.x=true;combo=0;cnt.m++;judge={s:'Verpasst',t:30}}
  if(t>last){const tot=notes.length,acc=Math.round((cnt.p+cnt.g*.6+cnt.o*.3)/tot*100);a.best(score);a.win(score+' Punkte · Treffer '+acc+'% · Perfekt '+cnt.p+', Gut '+cnt.g+', Verpasst '+cnt.m)}},
 ()=>{const g=cv.g;rect(g,0,0,CW,CH,'#0d1024',0);const w=CW/4;
  for(let l=0;l<4;l++){const gr=g.createLinearGradient(0,0,0,CH);gr.addColorStop(0,LC[l]+'10');gr.addColorStop(1,LC[l]+(flash[l]?'55':'22'));g.fillStyle=gr;g.fillRect(l*w+2,0,w-4,CH);
   g.fillStyle=LC[l];g.font='bold 20px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(KEYS[l].toUpperCase(),l*w+w/2,505)}
  g.fillStyle='#fff';g.fillRect(0,LY-2,CW,4);
  for(const n of notes){if(n.h||n.x&&t-n.t>30)continue;const y=LY-(n.t-t)*(LY/FALL);if(y<-20||y>CH)continue;g.globalAlpha=n.x?.35:1;rect(g,n.l*w+8,y-12,w-16,24,LC[n.l],8);g.globalAlpha=1}
  if(judge.t>0){g.globalAlpha=Math.min(1,judge.t/12);g.fillStyle='#fff';g.font='bold 28px system-ui';g.textAlign='center';g.fillText(judge.s,CW/2,230);g.globalAlpha=1}
  if(combo>=5){g.fillStyle='#ffd54a';g.font='bold 20px system-ui';g.fillText(combo+' Combo',CW/2,270)}
  hud(a,score,[['Combo',combo],['Lied',SONGS[song][0]]])});
 intro(a,'rhythmus');
});

// ===== Drachenflug =====
game('drachenflug','🪁','Drachenflug','Action','Steuere den Drachen mit Finger, Maus oder Pfeiltasten. Sammle Sterne, weiche Vögeln und Gewitterwolken aus und lass dich nicht von Böen wegblasen.',a=>{
 const cv=a.canvas(400,540);
 let x=200,vx=0,tx=null,obj=[],dist=0,stars=0,lives=3,inv=0,t=0,gust={f:0,t:0,next:300},tail=[],deco=[];
 cv.tap(px=>tx=px);cv.move(px=>{if(tx!==null)tx=px});cv.c.addEventListener('pointerup',()=>tx=null);cv.c.addEventListener('pointercancel',()=>tx=null);
 cv.c.addEventListener('pointerdown',e=>{try{cv.c.setPointerCapture(e.pointerId)}catch(_){}});
 for(let i=0;i<7;i++)deco.push({x:rand(400),y:rand(540),s:30+rand(40)});
 const score=()=>Math.floor(dist/12)+stars*10;
 a.loop(()=>{t++;const h=a.held;let ax=0;if(h.ArrowLeft||h.a)ax-=.55;if(h.ArrowRight||h.d)ax+=.55;if(tx!==null)ax+=Math.max(-.7,Math.min(.7,(tx-x)*.02));
  if(gust.t>0){gust.t--;ax+=gust.f}else if(t>=gust.next){gust={f:(Math.random()<.5?-1:1)*(.18+Math.random()*.12),t:170,next:t+400+rand(300)}}
  vx=(vx+ax)*.93;x+=vx;if(x<22){x=22;vx=Math.abs(vx)*.4}if(x>378){x=378;vx=-Math.abs(vx)*.4}
  const sp=2.4+Math.min(2.6,dist/3500);dist+=sp;inv=Math.max(0,inv-1);
  if(t%3==0){tail.unshift({x,y:430});if(tail.length>14)tail.pop()}tail.forEach(p=>p.y+=sp*1.5);
  if(t%Math.max(26,48-Math.floor(dist/900))==0){const r=Math.random();obj.push(r<.3?{k:'s',x:30+rand(340),y:-30,r:16}:r<.65?{k:'b',x:Math.random()<.5?-20:420,y:-30,r:16,v:1.2+Math.random()*1.2}:{k:'w',x:30+rand(340),y:-40,r:26})}
  for(const o of obj){o.y+=sp;if(o.k=='b'){if(!o.v2)o.v2=o.x<0?o.v:-o.v;o.x+=o.v2}}
  for(const o of obj){if(Math.hypot(o.x-x,o.y-420)<o.r+14){if(o.k=='s'){o.done=true;stars++;a.best(score());sfx('good')}else if(!inv){o.done=true;inv=90;lives--;sfx('bad');if(lives<=0){over(a,score());return}}}}
  obj=obj.filter(o=>!o.done&&o.y<580&&o.x>-60&&o.x<460);
  deco.forEach(d=>{d.y+=sp*.4;if(d.y>580){d.y=-40;d.x=rand(400)}});a.best(score())},
 ()=>{const g=cv.g;const gr=g.createLinearGradient(0,0,0,540);gr.addColorStop(0,'#4aa8ff');gr.addColorStop(1,'#bfe6ff');g.fillStyle=gr;g.fillRect(0,0,400,540);
  deco.forEach(d=>{g.globalAlpha=.7;emoji(g,'☁️',d.x,d.y,d.s);g.globalAlpha=1});
  if(gust.t>0){g.strokeStyle='#fff9';g.lineWidth=2;for(let i=0;i<8;i++){const y=(i*71+t*2)%540,x0=((t*7*Math.sign(gust.f))+i*97)%400;g.beginPath();g.moveTo(x0,y);g.lineTo(x0+30*Math.sign(gust.f),y);g.stroke()}
   g.fillStyle='#fff';g.font='bold 20px system-ui';g.textAlign='center';g.fillText(gust.f>0?'Böe →':'← Böe',200,40)}
  for(const o of obj)emoji(g,o.k=='s'?'⭐':o.k=='b'?'🐦':'⛈️',o.x,o.y,o.k=='w'?56:34);
  g.strokeStyle='#5a3a1a';g.lineWidth=2;g.beginPath();g.moveTo(200,540);g.quadraticCurveTo(200+(x-200)*.4,490,x,448);g.stroke();
  tail.forEach((p,i)=>{rect(g,p.x-4-i*.1,p.y+10+i*2,8,5,i%2?'#ff5252':'#ffd740',2)});
  if(!(inv>0&&Math.floor(inv/6)%2)){g.save();g.translate(x,420);g.rotate(vx*.07);g.fillStyle='#ff5252';g.beginPath();g.moveTo(0,-26);g.lineTo(18,-2);g.lineTo(0,28);g.lineTo(-18,-2);g.closePath();g.fill();
   g.fillStyle='#ffd740';g.beginPath();g.moveTo(0,-26);g.lineTo(18,-2);g.lineTo(0,-2);g.closePath();g.fill();g.beginPath();g.moveTo(0,28);g.lineTo(-18,-2);g.lineTo(0,-2);g.closePath();g.fill();g.restore()}
  hud(a,score(),[['Sterne',stars],['Leben','❤️'.repeat(Math.max(0,lives))]])});
 intro(a,'drachenflug');
});
