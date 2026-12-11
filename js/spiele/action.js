// ---------- Action ----------
const AC='Action';
const rect=(g,x,y,w,h,c,r=4)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const circ=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const emoji=(g,e,x,y,s)=>{g.font=s+'px serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(e,x,y)};
const intro=(a,t)=>overlay(GAMES[t].name,'Bereit?','Start');
const over=(a,score)=>{a.best(score);sfx('bad');a.end('Game Over',score+' Punkte')};
const hud=(a,score,extra=[])=>a.stat([['Punkte',score],...extra,['Rekord',a.best()]]);

game('flatter','🐤','Flatterflug',AC,'Klick, Tippen oder Leertaste zum Flattern. Flieg durch die Lücken.',a=>{
 const cv=a.canvas(400,540);let y=270,vy=0,pipes=[],t=0,score=0,go=false;
 const flap=()=>{go=true;vy=-6;sfx('move')};cv.tap(flap);a.key(k=>{if(k==' '||k=='ArrowUp')flap()});
 a.loop(()=>{if(!go)return;vy+=.32;y+=vy;if(t++%100==0)pipes.push({x:420,h:60+rand(270)});
  pipes.forEach(p=>{p.x-=2.6;if(!p.done&&p.x+60<90){p.done=true;score++;a.best(score);sfx('good')}});pipes=pipes.filter(p=>p.x>-70);
  if(y>528||y<0||pipes.some(p=>p.x<104&&p.x+60>76&&(y-11<p.h||y+11>p.h+160)))over(a,score)},
 ()=>{const g=cv.g;rect(g,0,0,400,540,'#1b3358',0);pipes.forEach(p=>{rect(g,p.x,-5,60,p.h+5,'#46a35a');rect(g,p.x,p.h+160,60,540,'#46a35a')});emoji(g,'🐤',90,y,30);if(!go)emoji(g,'Tippen zum Start',200,200,22);hud(a,score)});
});

game('huerden','🏃','Hürdenlauf',AC,'Spring mit Leertaste, Pfeil hoch oder Tippen über die Kakteen.',a=>{
 const cv=a.canvas(600,300);let y=0,vy=0,obs=[],gap=60,sp=6,score=0;
 const jump=()=>{if(y==0){vy=12;sfx('move')}};cv.tap(jump);a.key(k=>{if(k==' '||k=='ArrowUp')jump()});
 a.loop(()=>{vy-=.65;y=Math.max(0,y+vy);if(!y)vy=0;sp+=.002;if(--gap<=0){obs.push({x:620,w:18+rand(2)*18,h:28+rand(25)});gap=45+rand(50)}
  obs.forEach(o=>o.x-=sp);obs=obs.filter(o=>o.x>-40);score++;if(score%10==0)a.best(score/10|0);
  if(obs.some(o=>o.x<96&&o.x+o.w>68&&y<o.h-4))over(a,score/10|0)},
 ()=>{const g=cv.g;g.clearRect(0,0,600,300);rect(g,0,250,600,4,'#9aa2c7',0);obs.forEach(o=>rect(g,o.x,250-o.h,o.w,o.h,'#43a047'));rect(g,64,210-y,36,40,'#ffb74d',8);rect(g,86,218-y,6,6,'#111',2);hud(a,score/10|0)});
 intro(a,'huerden');
});

game('sternwacht','🛸','Sternenabwehr',AC,'← → bewegen, Leertaste oder Tippen schießt (Dauerfeuer). Lass die Eindringlinge nicht landen.',a=>{
 const cv=a.canvas(480,540);let x=240,shots=[],bombs=[],foes=[],dir=1,cool=0,score=0,lives=3,wave=0;
 const spawn=()=>{wave++;for(let r=0;r<4;r++)for(let c=0;c<8;c++)foes.push({x:50+c*48,y:40+r*40,r})};spawn();
 cv.move(mx=>x=Math.max(20,Math.min(460,mx)));cv.tap(mx=>x=mx);a.hold('◀','ArrowLeft');a.hold('▶','ArrowRight');
 a.loop(()=>{x=Math.max(20,Math.min(460,x+((a.held.ArrowRight?1:0)-(a.held.ArrowLeft?1:0))*6));if(--cool<=0){shots.push({x,y:490});cool=22}
  const v=(.5+wave*.2+(32-foes.length)*.03)*dir;foes.forEach(f=>f.x+=v);if(foes.some(f=>f.x>455||f.x<25)){dir=-dir;foes.forEach(f=>{f.x-=v;f.y+=14})}
  if(foes.length&&Math.random()<.012+wave*.004){const f=pick(foes);bombs.push({x:f.x,y:f.y})}
  shots.forEach(s=>{s.y-=9;const i=foes.findIndex(f=>Math.abs(f.x-s.x)<18&&Math.abs(f.y-s.y)<15);if(i>=0){foes.splice(i,1);s.y=-99;score+=10;sfx('hit');a.best(score)}});shots=shots.filter(s=>s.y>0);
  bombs.forEach(b=>{b.y+=4+wave*.3;if(b.y>488&&b.y<520&&Math.abs(b.x-x)<22){b.y=999;lives--;sfx('bad')}});bombs=bombs.filter(b=>b.y<540);
  if(lives<=0||foes.some(f=>f.y>465))return over(a,score);if(!foes.length)spawn()},
 ()=>{const g=cv.g;g.clearRect(0,0,480,540);foes.forEach(f=>{const c=`hsl(${280+f.r*35},80%,65%)`;rect(g,f.x-15,f.y-6,30,13,c,7);circ(g,f.x,f.y-6,7,c);rect(g,f.x-11,f.y+7,4,6,c,1);rect(g,f.x+7,f.y+7,4,6,c,1)});
  shots.forEach(s=>rect(g,s.x-2,s.y,4,12,'#ffd54a'));bombs.forEach(b=>circ(g,b.x,b.y,5,'#ff5d6c'));rect(g,x-20,500,40,14,'#5ac8fa');rect(g,x-4,488,8,14,'#5ac8fa');hud(a,score,[['Leben',lives],['Welle',wave]])});
 intro(a,'sternwacht');
});

game('gestein','☄️','Gesteinsflug',AC,'← → drehen, ↑ Schub, Leertaste schießt. Zerlege die Felsen.',a=>{
 const cv=a.canvas(600,450);let s={x:300,y:225,vx:0,vy:0,a:-1.57,safe:120},rocks=[],shots=[],cool=0,score=0,lives=3,wave=0;
 const rock=(x,y,r)=>({x,y,r,vx:Math.random()*3-1.5,vy:Math.random()*3-1.5,p:Array.from({length:9},()=>.75+Math.random()*.4)});
 const spawn=()=>{wave++;for(let i=0;i<2+wave;i++)rocks.push(rock(rand(2)?0:600,rand(450),40))};spawn();
 const wrap=o=>{o.x=(o.x+600)%600;o.y=(o.y+450)%450};
 a.hold('⟲','ArrowLeft');a.hold('▲','ArrowUp');a.hold('⟳','ArrowRight');a.hold('●',' ');
 a.loop(()=>{const k=a.held;s.a+=((k.ArrowRight?1:0)-(k.ArrowLeft?1:0))*.07;if(k.ArrowUp){s.vx+=Math.cos(s.a)*.13;s.vy+=Math.sin(s.a)*.13}s.vx*=.99;s.vy*=.99;s.x+=s.vx;s.y+=s.vy;wrap(s);if(s.safe)s.safe--;
  if(cool)cool--;if(k[' ']&&!cool){cool=14;sfx('move');shots.push({x:s.x,y:s.y,vx:Math.cos(s.a)*8,vy:Math.sin(s.a)*8,t:55})}
  shots.forEach(b=>{b.x+=b.vx;b.y+=b.vy;b.t--;wrap(b)});rocks.forEach(r=>{r.x+=r.vx;r.y+=r.vy;wrap(r)});
  for(const b of shots){const i=rocks.findIndex(r=>Math.hypot(r.x-b.x,r.y-b.y)<r.r);if(i>=0&&b.t>0){const r=rocks.splice(i,1)[0];b.t=0;score+=r.r>30?20:r.r>15?50:100;sfx('hit');a.best(score);if(r.r>12)rocks.push(rock(r.x,r.y,r.r/2),rock(r.x,r.y,r.r/2))}}
  shots=shots.filter(b=>b.t>0);if(!s.safe&&rocks.some(r=>Math.hypot(r.x-s.x,r.y-s.y)<r.r+8)){sfx('bad');if(--lives<=0)return over(a,score);Object.assign(s,{x:300,y:225,vx:0,vy:0,safe:150})}
  if(!rocks.length){spawn();s.safe=90}},
 ()=>{const g=cv.g;g.clearRect(0,0,600,450);g.strokeStyle='#c9cfee';g.lineWidth=2;rocks.forEach(r=>{g.beginPath();r.p.forEach((m,i)=>{const an=i*.698;g[i?'lineTo':'moveTo'](r.x+Math.cos(an)*r.r*m,r.y+Math.sin(an)*r.r*m)});g.closePath();g.stroke()});
  shots.forEach(b=>circ(g,b.x,b.y,3,'#ffd54a'));if(!s.safe||s.safe%12<6){g.strokeStyle='#5ac8fa';g.beginPath();[[0,16],[2.5,12],[-2.5,12]].forEach(([d,l],i)=>g[i?'lineTo':'moveTo'](s.x+Math.cos(s.a+d)*l,s.y+Math.sin(s.a+d)*l));g.closePath();g.stroke()}hud(a,score,[['Leben',lives]])});
 intro(a,'gestein');
});

game('strasse','🐸','Straßenhüpfer',AC,'Bring den Frosch über die Straße. Pfeiltasten, WASD oder wischen.',a=>{
 const S=45,cv=a.canvas(9*S,11*S);let x,y,score=0,lives=3,lanes;
 const reset=()=>{x=4;y=10};const make=()=>{lanes=[1,2,3,4,6,7,8,9].map(r=>{const v=(1+Math.random()*1.5+score*.12)*(rand(2)?1:-1),n=2+(Math.random()<.4);return{r,v,cars:Array.from({length:n},(_,i)=>({x:i*(500/n)+rand(40),w:50+rand(30),e:`hsl(${rand(360)},70%,55%)`}))}})};make();reset();
 const move=d=>{if(!a.live())return;if(d=='L')x=Math.max(0,x-1);if(d=='R')x=Math.min(8,x+1);if(d=='U')y--;if(d=='D')y=Math.min(10,y+1);sfx('move');if(y<=0){score++;a.best(score);sfx('win');make();reset()}};
 a.key(k=>{const d={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D',a:'L',d:'R',w:'U',s:'D'}[k];if(d)move(d)});a.swipe(cv.c,move);cv.tap(()=>{});
 for(const[l,d]of[['◀','L'],['▲','U'],['▼','D'],['▶','R']])a.tapkey(l,()=>move(d));
 a.loop(()=>{lanes.forEach(l=>l.cars.forEach(c=>{c.x+=l.v;if(c.x>480)c.x=-90;if(c.x<-90)c.x=480}));const l=lanes.find(l=>l.r==y);if(l&&l.cars.some(c=>c.x<x*S+36&&c.x+c.w>x*S+9)){sfx('bad');reset();if(--lives<=0)over(a,score)}},
 ()=>{const g=cv.g;for(let r=0;r<11;r++)rect(g,0,r*S,9*S,S,r==0||r==5||r==10?'#2f6b3a':'#262a3d',0);lanes.forEach(l=>l.cars.forEach(c=>rect(g,c.x,l.r*S+7,c.w,31,c.e,8)));emoji(g,'🐸',x*S+22,y*S+23,32);hud(a,score,[['Leben',lives]])});
 intro(a,'strasse');
});

game('hochhinaus','🪂','Hoch hinaus',AC,'← → oder Maus/Finger steuern. Spring von Plattform zu Plattform.',a=>{
 const cv=a.canvas(400,560);let p={x:200,y:480,vy:-11},plats=[{x:165,y:520}],score=0,target=null;
 for(let y=440;y>-20;y-=75)plats.push({x:rand(330),y});
 cv.move(x=>target=x);cv.tap(x=>target=x);a.on(window,'pointerup',e=>{if(e.pointerType=='touch')target=null});a.key(()=>target=null);a.hold('◀','ArrowLeft');a.hold('▶','ArrowRight');
 a.loop(()=>{const k=(a.held.ArrowRight?1:0)-(a.held.ArrowLeft?1:0);if(k)p.x+=k*6;else if(target!==null)p.x+=Math.max(-6,Math.min(6,target-p.x));p.x=(p.x+400)%400;
  p.vy+=.3;const old=p.y;p.y+=p.vy;if(p.vy>0)for(const q of plats)if(old+14<=q.y&&p.y+14>=q.y&&p.x>q.x-10&&p.x<q.x+80){p.vy=-11;sfx('move')}
  if(p.y<250){const d=250-p.y;p.y=250;score+=d/10;plats.forEach(q=>q.y+=d);a.best(score|0)}
  plats=plats.filter(q=>q.y<570);let top=Math.min(...plats.map(q=>q.y));while(top>0){top-=60+rand(Math.min(60,20+score/30|0));plats.push({x:rand(330),y:top})}
  if(p.y>580)over(a,score|0)},
 ()=>{const g=cv.g;g.clearRect(0,0,400,560);plats.forEach(q=>rect(g,q.x,q.y,70,11,'#66bb6a',6));rect(g,p.x-14,p.y-14,28,28,'#ffca28',10);rect(g,p.x-8,p.y-6,5,7,'#111',2);rect(g,p.x+3,p.y-6,5,7,'#111',2);hud(a,score|0)});
 intro(a,'hochhinaus');
});

game('stapel','🏗️','Turmstapler',AC,'Tippen, Klick oder Leertaste setzt den Block. Was übersteht, fällt ab.',a=>{
 const cv=a.canvas(400,520);let st=[{x:100,w:200}],cur={x:0,w:200},v=3,score=0;
 const drop=()=>{const t=st.at(-1),l=Math.max(cur.x,t.x),r=Math.min(cur.x+cur.w,t.x+t.w);if(r<=l)return over(a,score);const perfect=Math.abs(cur.x-t.x)<5;st.push(perfect?{x:t.x,w:t.w}:{x:l,w:r-l});score++;a.best(score);sfx(perfect?'good':'hit');cur={x:v>0?0:400-st.at(-1).w,w:st.at(-1).w};v=Math.sign(v)*Math.min(8,3+score*.12)};
 cv.tap(drop);a.key(k=>{if(k==' ')drop()});
 a.loop(()=>{cur.x+=v;if(cur.x<0){cur.x=0;v=Math.abs(v)}if(cur.x+cur.w>400){cur.x=400-cur.w;v=-Math.abs(v)}},
 ()=>{const g=cv.g;g.clearRect(0,0,400,520);const off=Math.max(0,st.length-12)*30;st.forEach((b,i)=>rect(g,b.x,490-i*30+off,b.w,28,`hsl(${i*14},70%,60%)`));rect(g,cur.x,490-st.length*30+off,cur.w,28,`hsl(${st.length*14},70%,60%)`);hud(a,score)});
 intro(a,'stapel');
});

game('mondlandung','🌕','Mondlandung',AC,'↑ Schub, ← → seitlich. Lande langsam und gerade auf der grünen Fläche.',a=>{
 const cv=a.canvas(600,450);const pad=60+rand(400);let x=rand(2)?60:540,y=50,vx=(x<300?1:-1),vy=0,fuel=100,score=0;
 a.hold('◀','ArrowLeft');a.hold('▲','ArrowUp');a.hold('▶','ArrowRight');
 a.loop(()=>{const k=a.held;vy+=.025;if(fuel>0){if(k.ArrowUp){vy-=.07;fuel-=.25}if(k.ArrowLeft){vx-=.03;fuel-=.08}if(k.ArrowRight){vx+=.03;fuel-=.08}}x=(x+vx+600)%600;y+=vy;if(y<0){y=0;vy=0}
  if(y>=408){y=408;if(x>pad&&x<pad+100&&vy<1.4&&Math.abs(vx)<.8){score=Math.round(100+fuel*5+(1.4-vy)*100);a.best(score);a.win(score+' Punkte',300)}else{sfx('bad');a.end('Absturz!',vy>=1.4?'Zu schnell':Math.abs(vx)>=.8?'Zu schräg':'Daneben gelandet',300)}}},
 ()=>{const g=cv.g;g.clearRect(0,0,600,450);for(let i=0;i<40;i++)circ(g,(i*97)%600,(i*53)%380,1,'#fff8');rect(g,0,420,600,30,'#6d7188',0);rect(g,pad,418,100,8,'#43d17a',2);
  if(fuel>0&&a.held.ArrowUp&&a.live())emoji(g,'🔥',x,y+20,18);rect(g,x-12,y-10,24,18,'#e8eaf6',7);rect(g,x-14,y+6,4,8,'#e8eaf6',1);rect(g,x+10,y+6,4,8,'#e8eaf6',1);
  a.stat([['Sprit',Math.max(0,fuel|0)],['Fall',vy.toFixed(1)+(vy<1.4?' ✅':' ⚠️')],['Seitlich',Math.abs(vx).toFixed(1)+(Math.abs(vx)<.8?' ✅':' ⚠️')],['Rekord',a.best()]])});
 intro(a,'mondlandung');
});
