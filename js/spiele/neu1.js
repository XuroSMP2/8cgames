// ---------- Neue Spiele, Gruppe A (Action und Tempo) ----------
{
const AC1='Action',TP='Tempo';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const T=(g,t,x,y,s=16,c='#fff',al='center')=>{g.font=`bold ${s}px system-ui`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y)};
// Ziehen und Loslassen wie bei einer Schleuder: der Schuss geht entgegengesetzt zum Zug
function dragAim(a,cv,max,onShot,canStart=()=>true){
 const st={on:false,sx:0,sy:0,cx:0,cy:0,vec(){let dx=st.sx-st.cx,dy=st.sy-st.cy,l=Math.hypot(dx,dy);if(l>max){dx*=max/l;dy*=max/l;l=max}return[dx,dy,l]}};
 cv.tap((x,y)=>{if(canStart(x,y)){st.on=true;st.sx=st.cx=x;st.sy=st.cy=y}});
 a.on(window,'pointermove',e=>{if(st.on){const p=cv.pos(e);st.cx=p[0];st.cy=p[1]}});
 a.on(window,'pointerup',()=>{if(!st.on)return;st.on=false;const[dx,dy,l]=st.vec();if(l>10)onShot(dx,dy,l)});
 a.on(window,'pointercancel',()=>st.on=false);
 return st}
// Kugel gegen Strecke (Flipper, Wände), wv liefert die Geschwindigkeit der Fläche
const segHit=(b,x1,y1,x2,y2,th,e,wv)=>{const dx=x2-x1,dy=y2-y1,l2=dx*dx+dy*dy,t=clamp(((b.x-x1)*dx+(b.y-y1)*dy)/l2,0,1),cx=x1+dx*t,cy=y1+dy*t;let nx=b.x-cx,ny=b.y-cy;const d=Math.hypot(nx,ny);
 if(d>=b.r+th||d==0)return false;nx/=d;ny/=d;b.x=cx+nx*(b.r+th);b.y=cy+ny*(b.r+th);
 const sv=wv?wv(cx,cy):[0,0],rx=b.vx-sv[0],ry=b.vy-sv[1],vn=rx*nx+ry*ny;if(vn<0){b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny}return true};
// Kugel gegen Rechteck
const rectHit=(b,x,y,w,h,e)=>{const cx=clamp(b.x,x,x+w),cy=clamp(b.y,y,y+h);let dx=b.x-cx,dy=b.y-cy;const d=Math.hypot(dx,dy);if(d>=b.r)return false;
 if(d==0){const l=b.x-x,r=x+w-b.x,t=b.y-y,bo=y+h-b.y,m=Math.min(l,r,t,bo);if(m==l){dx=-1;dy=0;b.x=x-b.r}else if(m==r){dx=1;dy=0;b.x=x+w+b.r}else if(m==t){dx=0;dy=-1;b.y=y-b.r}else{dx=0;dy=1;b.y=y+h+b.r}}
 else{dx/=d;dy/=d;b.x=cx+dx*b.r;b.y=cy+dy*b.r}
 const vn=b.vx*dx+b.vy*dy;if(vn<0){b.vx-=(1+e)*vn*dx;b.vy-=(1+e)*vn*dy}return true};
const dot=(g,x,y,r,c)=>circ(g,x,y,r,c);

// ===== Kugelflipper =====
game('flipper','🔮','Kugelflipper',AC1,'← → oder A D bewegen die Flipper. Am Handy links oder rechts tippen. Du hast 3 Kugeln.',a=>{
 const cv=a.canvas(360,560),g=cv.g;
 const BUMP=[[110,190],[250,190],[180,285]],SEG=[[16,110,100,16],[344,110,260,16],[16,440,96,492],[344,440,264,492]];
 const F=[{px:112,py:500,d:1,a:.5,w:0},{px:248,py:500,d:-1,a:.5,w:0}],LEN=64,REST=.5,UP=-.5;
 let b=null,score=0,balls=3,wait=40,flash=[0,0,0],tl=false,tr=false,slow=0;
 const spawn=()=>{b={x:180+rand(60)-30,y:50,vx:rand(5)-2,vy:1,r:9};slow=0};
 a.on(cv.c,'pointerdown',e=>{const[x]=cv.pos(e);if(x<180)tl=true;else tr=true});
 a.on(window,'pointerup',()=>{tl=tr=false});
 a.hold('◀','ArrowLeft');a.hold('▶','ArrowRight');
 a.loop(()=>{
  const l=a.held.ArrowLeft||a.held.a||a.held.A||tl,r=a.held.ArrowRight||a.held.d||a.held.D||tr;
  F.forEach((f,i)=>{const t=(i?r:l)?UP:REST,o=f.a;f.a+=clamp(t-f.a,-.3,.3);f.w=f.a-o});
  flash=flash.map(v=>Math.max(0,v-1));
  if(!b){if(--wait<=0)spawn();return}
  b.vy+=.2;let sp=Math.hypot(b.vx,b.vy);if(sp>14){b.vx*=14/sp;b.vy*=14/sp}
  b.x+=b.vx;b.y+=b.vy;
  if(b.x<25){b.x=25;b.vx=Math.abs(b.vx)*.6}if(b.x>335){b.x=335;b.vx=-Math.abs(b.vx)*.6}if(b.y<25){b.y=25;b.vy=Math.abs(b.vy)*.6}
  for(const s of SEG)segHit(b,s[0],s[1],s[2],s[3],2,.5);
  BUMP.forEach(([x,y],i)=>{const dx=b.x-x,dy=b.y-y,d=Math.hypot(dx,dy)||1;if(d<24+b.r){const nx=dx/d,ny=dy/d;b.x=x+nx*(24+b.r);b.y=y+ny*(24+b.r);const v=Math.max(Math.hypot(b.vx,b.vy)*.9,7);b.vx=nx*v;b.vy=ny*v;score+=100;flash[i]=10;sfx('hit');a.best(score)}});
  F.forEach(f=>{const tx=f.px+f.d*LEN*Math.cos(f.a),ty=f.py+LEN*Math.sin(f.a);
   segHit(b,f.px,f.py,tx,ty,6,.35,(cx,cy)=>[-(cy-f.py)*f.w*f.d,(cx-f.px)*f.w*f.d])});
  sp=Math.hypot(b.vx,b.vy);if(sp>16){b.vx*=16/sp;b.vy*=16/sp}
  if(sp<.6&&b.y<470){if(++slow>150){b.vx=rand(5)-2;b.vy=-4;slow=0}}else slow=0;
  if(b.y>585){balls--;sfx('bad');b=null;wait=60;if(balls<=0){over(a,score)}}},
 ()=>{rect(g,0,0,360,560,'#150f33',0);g.fillStyle='#241a55';g.beginPath();g.moveTo(16,16);g.lineTo(344,16);g.lineTo(344,560);g.lineTo(16,560);g.fill();
  g.strokeStyle='#8f7bff';g.lineWidth=4;g.beginPath();g.moveTo(16,560);g.lineTo(16,110);g.lineTo(100,16);g.lineTo(260,16);g.lineTo(344,110);g.lineTo(344,560);g.stroke();
  g.strokeStyle='#5ac8fa';g.lineWidth=5;g.lineCap='round';for(const s of SEG.slice(2)){g.beginPath();g.moveTo(s[0],s[1]);g.lineTo(s[2],s[3]);g.stroke()}
  BUMP.forEach(([x,y],i)=>{dot(g,x,y,24+flash[i]*.6,flash[i]?'#ffd54a':'#ff5d8f');dot(g,x,y,15,'#fff3');T(g,'★',x,y+1,18,'#fff')});
  g.lineCap='round';F.forEach(f=>{g.strokeStyle='#ffd54a';g.lineWidth=14;g.beginPath();g.moveTo(f.px,f.py);g.lineTo(f.px+f.d*LEN*Math.cos(f.a),f.py+LEN*Math.sin(f.a));g.stroke();dot(g,f.px,f.py,8,'#fff')});
  if(b){dot(g,b.x,b.y,b.r,'#fff');dot(g,b.x-3,b.y-3,3,'#bde')}
  T(g,'Kugeln: '+'●'.repeat(Math.max(0,balls)),24,34,14,'#cdd','left');hud(a,score,[['Kugeln',balls]])});
 intro(a,'flipper');
});

// ===== Bogenschießen =====
game('bogen','🏹','Bogenschießen',AC1,'Maus oder Finger bestimmen den Winkel, gedrückt halten lädt die Kraft, loslassen schießt. Achte auf den Wind. 10 Pfeile. (Tastatur: ↑↓ Winkel, Leertaste halten und loslassen.)',a=>{
 const cv=a.canvas(600,360),g=cv.g,AX=70,AY=262,TX=520;
 let ang=.3,power=0,charge=false,arrow=null,stuck=[],left=10,score=0,wind=0,ty=200,wait=0,msg='',mt=0,pend=0;
 const newRound=()=>{wind=Math.round((Math.random()*4-2)*10)/10;ty=130+rand(150)};newRound();
 const aimAt=(x,y)=>{ang=clamp(Math.atan2(AY-y,x-AX),0,1.15)};
 cv.tap((x,y)=>{if(arrow||wait>0)return;aimAt(x,y);charge=true;power=0});cv.move((x,y)=>{if(!arrow&&wait<=0)aimAt(x,y)});
 const fire=()=>{if(!charge)return;charge=false;if(arrow||wait>0||power<.08)return;const v=7+power*9;arrow={x:AX+Math.cos(ang)*30,y:AY-Math.sin(ang)*30,vx:Math.cos(ang)*v,vy:-Math.sin(ang)*v};left--;sfx('move')};
 a.on(window,'pointerup',fire);a.on(window,'keyup',e=>{if(e.key==' ')fire()});
 a.key(k=>{if(k==' '&&!arrow&&wait<=0&&!charge){charge=true;power=0}});
 a.hold('▲','ArrowUp');a.hold('▼','ArrowDown');
 a.tapkey('🏹 Spannen/Schießen',()=>{if(charge)fire();else if(!arrow&&wait<=0){charge=true;power=0}});
 a.loop(()=>{
  if(a.held.ArrowUp)ang=clamp(ang+.016,0,1.15);if(a.held.ArrowDown)ang=clamp(ang-.016,0,1.15);
  if(charge)power=Math.min(1,power+.017);if(mt>0)mt--;
  if(arrow){const r=arrow;r.vy+=.1;r.vx+=wind*.004;r.x+=r.vx;r.y+=r.vy;
   if(r.x>=TX&&r.x-r.vx<TX){const d=Math.abs(r.y-ty);if(d<50){const pts=10-Math.floor(d/5);score+=pts;a.best(score);msg='+'+pts;mt=80;sfx(pts>=9?'win':'good');stuck.push({x:TX,y:r.y,ang:Math.atan2(r.vy,r.vx)});arrow=null;wait=55}}
   if(arrow&&(r.y>322||r.x>610)){stuck.push({x:Math.min(r.x,600),y:Math.min(r.y,322),ang:Math.atan2(r.vy,r.vx)});arrow=null;msg='Daneben';mt=60;sfx('bad');wait=55}}
  else if(wait>0&&--wait==0){if(left<=0){over(a,score);return}newRound();stuck=[]}},
 ()=>{rect(g,0,0,600,360,'#8ed1fc',0);rect(g,0,322,600,40,'#4f9d4a',0);dot(g,540,50,28,'#fff7b0');
  // Zielscheibe (von der Seite)
  rect(g,TX-3,ty,6,322-ty,'#7a5a2f',0);[50,40,30,20,10].forEach((r,i)=>{g.fillStyle=['#fff','#222','#2f7be0','#e03a3a','#ffd54a'][i];g.beginPath();g.ellipse(TX,ty,r*.3,r,0,0,7);g.fill()});
  stuck.forEach(s=>{g.save();g.translate(s.x,s.y);g.rotate(s.ang);g.fillStyle='#6d4c2a';g.fillRect(-38,-1,38,2);g.fillStyle='#e53935';g.fillRect(-42,-3,6,6);g.restore()});
  // Bogenschütze
  rect(g,AX-8,AY-6,16,40,'#3b4a7a',6);dot(g,AX,AY-18,12,'#ffcc99');g.strokeStyle='#8d5b2a';g.lineWidth=4;g.beginPath();g.arc(AX+14,AY,36,-Math.PI/2+.2-ang*.5,Math.PI/2-.2-ang*.5);g.stroke();
  if(!arrow&&wait<=0&&left>0){g.save();g.translate(AX+10,AY);g.rotate(-ang);g.fillStyle='#6d4c2a';g.fillRect(-power*14,-1.5,58,3);g.fillStyle='#ccc';g.fillRect(58-power*14,-3,8,6);g.restore();
   g.fillStyle='#ffffff77';for(let i=1;i<=7;i++){const t=i*5.5,v=7+Math.max(power,.5)*9;g.fillRect(AX+Math.cos(ang)*(30+t*v/4)-1.5,AY-Math.sin(ang)*(30+t*v/4)+.5*.1*t*t*.0+t*t*.012*0-1.5,3,3)}}
  if(arrow){g.save();g.translate(arrow.x,arrow.y);g.rotate(Math.atan2(arrow.vy,arrow.vx));g.fillStyle='#6d4c2a';g.fillRect(-38,-1.5,38,3);g.fillStyle='#ccc';g.beginPath();g.moveTo(6,0);g.lineTo(-2,-4);g.lineTo(-2,4);g.fill();g.fillStyle='#e53935';g.fillRect(-42,-3,6,6);g.restore()}
  // Kraftbalken und Wind
  rect(g,16,334,140,12,'#0006',6);rect(g,16,334,140*power,12,power>.8?'#ff5d6c':'#7bd88f',6);
  T(g,'Wind '+(wind>0?'→ ':wind<0?'← ':'')+Math.abs(wind).toFixed(1),300,26,18,'#123');if(wind){g.strokeStyle='#123';g.lineWidth=3;g.beginPath();g.moveTo(300,44);g.lineTo(300+wind*30,44);g.stroke()}
  if(mt>0)T(g,msg,TX-90,ty-64,24,'#fff');hud(a,score,[['Pfeile',left+(arrow?0:0)]])});
 intro(a,'bogen');
});

// ===== Angelspaß =====
game('angeln','🎣','Angelspaß',TP,'Halte gedrückt (Maus, Finger oder Leertaste/↓), dann sinkt der Haken. Steuere ihn mit Maus, Finger oder ← →. In 60 Sekunden so viele Fische wie möglich.',a=>{
 const cv=a.canvas(480,540),g=cv.g,WY=130;
 const KINDS=[{e:'🐟',pts:10,s:28,y:[170,330],v:1.2},{e:'🐠',pts:25,s:32,y:[260,430],v:1.6},{e:'🐡',pts:40,s:36,y:[380,510],v:1},{e:'🥾',pts:0,s:30,y:[160,510],v:.6}];
 let hx=240,hy=104,tx=240,down=false,caught=null,fish=[],score=0,time=3600,msg='',mt=0;
 const spawn=()=>{const k=Math.random()<.12?KINDS[3]:pick(KINDS.slice(0,3)),dir=Math.random()<.5?1:-1;fish.push({k,x:dir>0?-30:510,y:k.y[0]+rand(k.y[1]-k.y[0]),v:(k.v+Math.random()*.8)*dir,ph:rand(6)})};
 for(let i=0;i<9;i++){spawn();fish[i].x=rand(480)}
 a.on(cv.c,'pointerdown',e=>{tx=cv.pos(e)[0];down=true});a.on(cv.c,'pointermove',e=>{tx=cv.pos(e)[0]});a.on(window,'pointerup',()=>down=false);
 a.hold('◀','ArrowLeft');a.hold('▶','ArrowRight');a.hold('⬇','ArrowDown');
 a.loop(()=>{time--;if(time<=0){over(a,score);return}
  const kd=a.held.ArrowDown||a.held[' ']||a.held.s;if(a.held.ArrowLeft||a.held.a)tx-=6;if(a.held.ArrowRight||a.held.d)tx+=6;tx=clamp(tx,20,460);
  hx+=clamp(tx-hx,-6,6);const want=(down||kd)&&!caught;
  if(caught){hy-=5}else if(want){hy=Math.min(520,hy+3.2)}else hy=Math.max(104,hy-4);
  fish.forEach(f=>{f.x+=f.v;f.ph+=.08});fish=fish.filter(f=>f.x>-50&&f.x<530||f.k===undefined);while(fish.length<9)spawn();
  if(!caught&&hy>WY){const i=fish.findIndex(f=>Math.hypot(f.x-hx,f.y-hy)<f.k.s*.6);if(i>=0){caught=fish.splice(i,1)[0];sfx('hit')}}
  if(caught&&hy<=108){score+=caught.k.pts;a.best(score);msg=caught.k.pts?'+'+caught.k.pts:'Nur ein Stiefel!';mt=60;sfx(caught.k.pts?'good':'bad');caught=null;hy=104}
  if(mt>0)mt--},
 ()=>{const gr=g.createLinearGradient(0,0,0,540);gr.addColorStop(0,'#bfe6ff');gr.addColorStop(.24,'#bfe6ff');gr.addColorStop(.25,'#3d9be0');gr.addColorStop(1,'#0b2d5c');g.fillStyle=gr;g.fillRect(0,0,480,540);
  g.fillStyle='#ffffff30';for(let i=0;i<6;i++){g.fillRect((i*97+performance.now()/40)%480,WY+4+i*3,40,2)}
  fish.forEach(f=>{g.save();g.translate(f.x,f.y+Math.sin(f.ph)*4);g.scale(f.v>0?-1:1,1);g.font=f.k.s+'px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(f.k.e,0,0);g.restore()});
  g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.moveTo(hx,96);g.lineTo(hx,hy);g.stroke();dot(g,hx,hy,5,'#ccc');g.strokeStyle='#ccc';g.lineWidth=2;g.beginPath();g.arc(hx,hy+3,5,0,3);g.stroke();
  if(caught){g.save();g.translate(hx,hy+10);g.font=caught.k.s+'px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(caught.k.e,0,0);g.restore()}
  emoji(g,'⛵',hx,86,44);if(mt>0)T(g,msg,hx,60-(60-mt)*.5,22,'#123');
  hud(a,score,[['Zeit',Math.ceil(time/60)]])});
 intro(a,'angeln');
});

// ===== Korbwurf =====
game('korbwurf','🏀','Korbwurf',AC1,'Ziehe den Finger oder die Maus nach hinten und lass los. Je weiter du ziehst, desto kräftiger der Wurf. Sauber durch den Korb gibt 3 Punkte, mit Rand 2. 60 Sekunden.',a=>{
 const cv=a.canvas(600,400),g=cv.g,BX=90,BY=330;
 let b=null,score=0,time=3600,hx=420,hy=170,touched=false,wait=0,msg='',mt=0,idle=true,still=0;
 const reset=()=>{b={x:BX,y:BY,vx:0,vy:0,r:12};idle=true;touched=false;still=0};reset();
 const sim=(vx,vy)=>{const pts=[];let x=BX,y=BY,ax=vx,ay=vy;for(let i=0;i<26;i++){ay+=.25;x+=ax;y+=ay;if(i%2)pts.push([x,y])}return pts};
 const st=dragAim(a,cv,100,(dx,dy)=>{if(!idle)return;b.vx=dx*.16;b.vy=dy*.16;idle=false;sfx('move')},()=>idle&&wait<=0);
 a.loop(()=>{time--;if(time<=0){over(a,score);return}if(mt>0)mt--;
  if(wait>0){if(--wait==0)reset();return}if(idle)return;
  const o={x:b.x,y:b.y};b.vy+=.25;b.x+=b.vx;b.y+=b.vy;
  for(const[rx,ry]of[[hx,hy],[hx+60,hy]]){const dx=b.x-rx,dy=b.y-ry,d=Math.hypot(dx,dy)||1;if(d<b.r+5){const nx=dx/d,ny=dy/d;b.x=rx+nx*(b.r+5);b.y=ry+ny*(b.r+5);const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.7*vn*nx;b.vy-=1.7*vn*ny}touched=true;sfx('hit')}}
  rectHit(b,hx+62,hy-72,8,86,.6)&&(touched=true,sfx('hit'));
  if(o.y<hy&&b.y>=hy&&b.x>hx+6&&b.x<hx+54&&b.vy>0){const pts=touched?2:3;score+=pts;a.best(score);msg=touched?'+2':'Swish! +3';mt=70;sfx('win');wait=45;hx=380+rand(150);hy=120+rand(120);return}
  if(b.y>372){b.y=372;b.vy*=-.5;b.vx*=.85;if(Math.abs(b.vy)<1)b.vy=0}
  if(b.x<12){b.x=12;b.vx=Math.abs(b.vx)*.6}
  if(b.y>=371&&Math.abs(b.vx)<.4)still++;if(still>20||b.x>650||b.y>420){wait=15}},
 ()=>{rect(g,0,0,600,400,'#2b1f4d',0);rect(g,0,380,600,20,'#b9783a',0);g.strokeStyle='#ffffff18';g.lineWidth=2;for(let i=0;i<8;i++){g.beginPath();g.moveTo(i*80,0);g.lineTo(i*80,380);g.stroke()}
  // Brett, Ring, Netz
  rect(g,hx+62,hy-72,8,86,'#f2f2f7',3);rect(g,hx+62,hy-30,8,2,'#e53935',0);g.strokeStyle='#ffffffaa';g.lineWidth=1;for(let i=0;i<=5;i++){g.beginPath();g.moveTo(hx+i*12,hy);g.lineTo(hx+10+i*8,hy+36);g.stroke()}
  g.strokeStyle='#ff7043';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(hx,hy);g.lineTo(hx+60,hy);g.stroke();
  if(idle&&st.on){const[dx,dy]=st.vec();sim(dx*.16,dy*.16).forEach(p=>dot(g,p[0],p[1],3,'#ffffffaa'))}
  emoji(g,'🏀',b.x,b.y,b.r*2.2);
  if(mt>0)T(g,msg,hx+30,hy-90,24,'#ffd54a');hud(a,score,[['Zeit',Math.ceil(time/60)]])});
 intro(a,'korbwurf');
});

// ===== Minigolf =====
const HOLES=[
 {s:[90,200],h:[510,200],w:[],sand:[],water:[],par:2},
 {s:[80,340],h:[520,70],w:[[280,100,24,280]],sand:[],water:[],par:3},
 {s:[80,200],h:[520,200],w:[[250,20,24,150],[250,230,24,150]],sand:[],water:[],par:3},
 {s:[80,80],h:[520,330],w:[[150,140,300,24]],sand:[[300,230,120,100]],water:[],par:3},
 {s:[80,340],h:[520,60],w:[[180,20,24,260],[380,120,24,260]],sand:[],water:[],par:4},
 {s:[60,200],h:[540,200],w:[],sand:[],water:[[260,20,80,150],[260,230,80,150]],par:3}];
game('minigolf','⛳','Minigolf',AC1,'Ziehe nach hinten und lass los, die Kugel rollt in die Gegenrichtung. 6 Bahnen, möglichst wenige Schläge. Sand bremst, Wasser kostet einen Schlag.',a=>{
 const cv=a.canvas(600,400),g=cv.g;
 let hole=0,b,strokes=0,total=0,moving=false,last=[0,0],sunk=0,msg='',mt=0,done=false;
 const H=()=>HOLES[hole];
 const setup=()=>{const h=H();b={x:h.s[0],y:h.s[1],vx:0,vy:0,r:7};strokes=0;moving=false;sunk=0;last=[b.x,b.y]};setup();
 const st=dragAim(a,cv,110,(dx,dy)=>{if(moving||sunk)return;b.vx=dx*.12;b.vy=dy*.12;moving=true;strokes++;last=[b.x,b.y];sfx('move')},()=>!moving&&!sunk);
 const next=()=>{total+=strokes;hole++;if(hole>=HOLES.length){const sc=Math.max(0,1000-total*25);a.best(sc);a.win(total+' Schläge, '+sc+' Punkte');done=true;return}setup()};
 a.loop(()=>{if(mt>0)mt--;
  if(sunk){if(++sunk>55)next();return}
  if(!moving)return;const h=H();
  b.x+=b.vx;b.y+=b.vy;
  const fr=h.sand.some(s=>b.x>s[0]&&b.x<s[0]+s[2]&&b.y>s[1]&&b.y<s[1]+s[3])?.94:.988;b.vx*=fr;b.vy*=fr;
  if(b.x<27){b.x=27;b.vx=Math.abs(b.vx)*.8}if(b.x>573){b.x=573;b.vx=-Math.abs(b.vx)*.8}if(b.y<27){b.y=27;b.vy=Math.abs(b.vy)*.8}if(b.y>373){b.y=373;b.vy=-Math.abs(b.vy)*.8}
  h.w.forEach(w=>rectHit(b,w[0],w[1],w[2],w[3],.8));
  if(h.water.some(w=>b.x>w[0]&&b.x<w[0]+w[2]&&b.y>w[1]&&b.y<w[1]+w[3])){b.x=last[0];b.y=last[1];b.vx=b.vy=0;moving=false;strokes++;msg='Ins Wasser! +1';mt=70;sfx('bad')}
  const sp=Math.hypot(b.vx,b.vy),dh=Math.hypot(b.x-h.h[0],b.y-h.h[1]);
  if(dh<11&&sp<6.5){b.x=h.h[0];b.y=h.h[1];b.vx=b.vy=0;moving=false;sunk=1;msg=strokes==1?'Hole in One!':strokes+' Schläge (Par '+h.par+')';mt=100;sfx('win');return}
  if(sp<.08){b.vx=b.vy=0;moving=false;if(strokes>=9){strokes=9;msg='Maximal 9 Schläge';mt=70;sunk=1}}},
 ()=>{rect(g,0,0,600,400,'#1d3b24',0);rect(g,20,20,560,360,'#3f9b4a',8);const h=H();
  g.fillStyle='#e6c874';h.sand.forEach(s=>g.fillRect(...s));g.fillStyle='#2f7be0';h.water.forEach(w=>g.fillRect(...w));
  g.fillStyle='#7a5a2f';h.w.forEach(w=>{g.fillRect(...w)});
  dot(g,h.h[0],h.h[1],11,'#111');g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(h.h[0]+2,h.h[1]);g.lineTo(h.h[0]+2,h.h[1]-34);g.stroke();g.fillStyle='#e53935';g.beginPath();g.moveTo(h.h[0]+2,h.h[1]-34);g.lineTo(h.h[0]+20,h.h[1]-28);g.lineTo(h.h[0]+2,h.h[1]-22);g.fill();
  if(!moving&&!sunk&&st.on){const[dx,dy]=st.vec();g.strokeStyle='#fff';g.setLineDash([5,5]);g.lineWidth=2;g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x+dx*2,b.y+dy*2);g.stroke();g.setLineDash([])}
  if(sunk<30)dot(g,b.x,b.y,b.r*(sunk?1-sunk/60:1),'#fff');
  T(g,'Bahn '+(hole+1)+'/6 · Par '+h.par,30,38,15,'#fff','left');if(mt>0)T(g,msg,300,200,26,'#ffd54a');
  a.stat([['Bahn',(hole+1)+'/6'],['Schläge',strokes],['Gesamt',total+strokes],['Rekord',a.best()]])});
 intro(a,'minigolf');
});

// ===== Panzerduell =====
game('panzer','💥','Panzerduell',AC1,'Ziehe nach hinten und lass los: Richtung und Kraft. Oder ←→ Winkel, ↑↓ Kraft, Leertaste Feuer. Der Wind schiebt die Granate. Besiege den Bot.',a=>{
 const cv=a.canvas(640,380),g=cv.g,Wd=640,ph=Math.random()*6,h=[];
 for(let x=0;x<Wd;x++)h.push(clamp(270+40*Math.sin(x/75+ph)+22*Math.sin(x/29+ph*2),190,335));
 const P={x:70,hp:100,ang:50,pow:60},E={x:570,hp:100};
 let wind=0,state='aim',sh=null,boom=null,wt=0,turns=1,who='p';
 const gy=x=>h[clamp(Math.round(x),0,Wd-1)],tk=t=>({x:t.x,y:gy(t.x)-8});
 const newWind=()=>{wind=Math.round((Math.random()*2-1)*10)/10};newWind();
 const vel=(ang,pow)=>{const r=ang*Math.PI/180,s=3+pow/100*11;return[Math.cos(r)*s,-Math.sin(r)*s]};
 const shoot=(t,ang,pow)=>{const c=tk(t),r=ang*Math.PI/180,v=vel(ang,pow);sh={x:c.x+Math.cos(r)*16,y:c.y-6-Math.sin(r)*16,vx:v[0],vy:v[1]};state='fly';sfx('move')};
 const sim=(t,ang,pow)=>{const c=tk(t),r=ang*Math.PI/180,v=vel(ang,pow);let x=c.x+Math.cos(r)*16,y=c.y-6-Math.sin(r)*16,vx=v[0],vy=v[1];for(let i=0;i<500;i++){vy+=.14;vx+=wind*.012;x+=vx;y+=vy;if(x<0||x>Wd)return[x,y];if(y>=gy(x))return[x,y]}return[x,y]};
 const crater=(x,y,r)=>{for(let i=Math.floor(x-r);i<=x+r;i++){if(i<0||i>=Wd)continue;const dy=Math.sqrt(r*r-(i-x)*(i-x));if(y-dy<h[i]&&y+dy>h[i])h[i]=Math.min(375,y+dy)}};
 const explode=(x,y)=>{crater(x,y,30);[P,E].forEach(t=>{const c=tk(t),d=Math.hypot(x-c.x,y-c.y);if(d<45)t.hp=Math.max(0,t.hp-Math.round((45-d)*2.2))});boom={x,y,t:0};sh=null;state='boom';sfx('bad')};
 const fireP=()=>{if(state=='aim')shoot(P,P.ang,P.pow)};
 const st=dragAim(a,cv,110,(dx,dy,l)=>{if(state!='aim')return;P.ang=clamp(Math.atan2(-dy,dx)*180/Math.PI,5,175);P.pow=Math.round(l/110*100);fireP()},()=>state=='aim');
 a.key(k=>{if(state!='aim')return;if(k=='ArrowLeft')P.ang=Math.min(175,P.ang+1.5);if(k=='ArrowRight')P.ang=Math.max(5,P.ang-1.5);if(k=='ArrowUp')P.pow=Math.min(100,P.pow+2);if(k=='ArrowDown')P.pow=Math.max(10,P.pow-2);if(k==' ')fireP()});
 a.tapkey('◀',()=>P.ang=Math.min(175,P.ang+2));a.tapkey('▶',()=>P.ang=Math.max(5,P.ang-2));a.tapkey('Kraft +',()=>P.pow=Math.min(100,P.pow+4));a.tapkey('Kraft −',()=>P.pow=Math.max(10,P.pow-4));a.tapkey('🔥 Feuer',fireP);
 const botTurn=()=>{let best=null,bd=1e9;for(let i=0;i<90;i++){const an=100+Math.random()*70,pw=35+Math.random()*65,r=sim(E,an,pw),d=Math.abs(r[0]-P.x);if(d<bd){bd=d;best=[an,pw]}}shoot(E,best[0]+(Math.random()*6-3),clamp(best[1]+(Math.random()*8-4),10,100))};
 a.loop(()=>{
  if(state=='fly'){const s=sh;s.vy+=.14;s.vx+=wind*.012;s.x+=s.vx;s.y+=s.vy;
   for(const t of[P,E]){const c=tk(t);if(Math.hypot(s.x-c.x,s.y-c.y)<14&&!(t===(who=='p'?P:E)&&Math.hypot(s.x-c.x,s.y-c.y)<14&&s.vy<0)){explode(s.x,s.y);return}}
   if(s.x<-20||s.x>Wd+20||s.y>420){sh=null;boom={x:-99,y:-99,t:25};state='boom';return}
   if(s.y>=gy(s.x)){explode(s.x,s.y)}}
  else if(state=='boom'){if(boom)boom.t++;if(boom&&boom.t>30){if(E.hp<=0){const sc=Math.max(50,500+P.hp*5-turns*15);a.best(sc);a.win(sc+' Punkte');state='end';return}if(P.hp<=0){a.best(0);a.lose('Der Bot hat dich erwischt');state='end';return}
    if(who=='p'){who='b';state='wait';wt=40}else{who='p';turns++;newWind();state='aim'}}}
  else if(state=='wait'){if(--wt<=0)botTurn()}},
 ()=>{const gr=g.createLinearGradient(0,0,0,380);gr.addColorStop(0,'#6fb8f0');gr.addColorStop(1,'#cfe9ff');g.fillStyle=gr;g.fillRect(0,0,640,380);
  g.fillStyle='#6b4c2a';g.beginPath();g.moveTo(0,380);for(let x=0;x<Wd;x++)g.lineTo(x,h[x]);g.lineTo(Wd,380);g.fill();g.fillStyle='#4f9d4a';g.beginPath();g.moveTo(0,h[0]+6);for(let x=0;x<Wd;x++)g.lineTo(x,h[x]);for(let x=Wd-1;x>=0;x--)g.lineTo(x,h[x]+6);g.fill();
  [[P,'#2f7be0',1],[E,'#e0553a',-1]].forEach(([t,c,d])=>{if(t.hp<=0&&boom&&boom.t>20)return;const p=tk(t),an=(t===P?P.ang:150)*Math.PI/180;rect(g,p.x-15,p.y-5,30,13,c,4);dot(g,p.x,p.y-4,8,c);g.strokeStyle=c;g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(p.x,p.y-6);g.lineTo(p.x+Math.cos(an)*20,p.y-6-Math.sin(an)*20);g.stroke();
   rect(g,p.x-18,p.y-26,36,5,'#0006',2);rect(g,p.x-18,p.y-26,36*t.hp/100,5,t.hp>35?'#7bd88f':'#ff5d6c',2)});
  if(state=='aim'){const r=P.ang*Math.PI/180,v=vel(P.ang,P.pow),c=tk(P);let x=c.x+Math.cos(r)*16,y=c.y-6-Math.sin(r)*16,vx=v[0],vy=v[1];g.fillStyle='#ffffffaa';for(let i=0;i<30;i++){vy+=.14;vx+=wind*.012;x+=vx;y+=vy;if(i%3==0)g.fillRect(x-1.5,y-1.5,3,3)}}
  if(sh)dot(g,sh.x,sh.y,4,'#222');if(boom&&boom.x>0){const r=30*Math.min(1,boom.t/8),al=Math.max(0,1-boom.t/30);g.fillStyle=`rgba(255,160,40,${al})`;g.beginPath();g.arc(boom.x,boom.y,r+6,0,7);g.fill();g.fillStyle=`rgba(255,240,150,${al})`;g.beginPath();g.arc(boom.x,boom.y,r*.6,0,7);g.fill()}
  T(g,'Wind '+(wind>0?'→ ':wind<0?'← ':'')+Math.abs(wind).toFixed(1),320,22,16,'#123');
  a.stat([['Winkel',Math.round(P.ang)+'°'],['Kraft',P.pow],['Du',P.hp],['Bot',E.hp]])});
 intro(a,'panzer');
});

// ===== Tauchgang =====
game('tauchgang','🤿','Tauchgang',AC1,'↑ ↓ oder Finger ziehen steuern das U-Boot. Sammle Perlen und Luftblasen, weiche den Minen aus.',a=>{
 const cv=a.canvas(600,360),g=cv.g;
 let y=180,ty=180,items=[],deco=[],sp=3,dist=0,pearls=0,lives=3,air=100,inv=0,t=0,spawnT=30,msg='',mt=0;
 for(let i=0;i<14;i++)deco.push({x:rand(600),y:rand(360),r:2+rand(4),v:.4+Math.random()});
 a.on(cv.c,'pointerdown',e=>ty=cv.pos(e)[1]);a.on(cv.c,'pointermove',e=>{if(e.buttons||e.pointerType=='touch')ty=cv.pos(e)[1]});
 a.on(cv.c,'pointermove',e=>{if(e.pointerType=='mouse')ty=cv.pos(e)[1]});
 a.hold('▲','ArrowUp');a.hold('▼','ArrowDown');
 const score=()=>pearls*10+Math.floor(dist/60);
 a.loop(()=>{t++;dist+=sp;sp=Math.min(7,3+dist/6000);air-=.04+sp*.003;if(inv>0)inv--;if(mt>0)mt--;
  const up=a.held.ArrowUp||a.held.w,dn=a.held.ArrowDown||a.held.s;if(up||dn){y+=(dn?4:0)-(up?4:0);ty=y}else y+=clamp(ty-y,-4,4);y=clamp(y,30,330);ty=clamp(ty,30,330);
  if(--spawnT<=0){spawnT=34-Math.min(14,dist/1200)+rand(18);const r=Math.random(),yy=40+rand(280);
   if(r<.45)for(let i=0;i<1+rand(3);i++)items.push({k:'p',x:640+i*34,y:yy+Math.sin(i)*14});
   else if(r<.82)items.push({k:'m',x:640,y:yy,ph:rand(6)});else items.push({k:'a',x:640,y:yy})}
  items.forEach(o=>{o.x-=sp;if(o.k=='m'){o.ph+=.04;o.y+=Math.sin(o.ph)*.8}
   const d=Math.hypot(o.x-110,o.y-y);
   if(o.k=='p'&&d<24){o.x=-99;pearls++;sfx('good');a.best(score())}
   else if(o.k=='a'&&d<26){o.x=-99;air=Math.min(100,air+30);sfx('good')}
   else if(o.k=='m'&&d<24&&inv<=0){o.x=-99;lives--;inv=90;sfx('bad');msg='Treffer!';mt=50;if(lives<=0)over(a,score())}});
  items=items.filter(o=>o.x>-40);deco.forEach(d=>{d.x-=sp*d.v*.6;d.y-=d.v*.3;if(d.x<-10||d.y<-10){d.x=610;d.y=rand(360)}});
  a.best(score());if(air<=0){air=0;over(a,score())}},
 ()=>{const gr=g.createLinearGradient(0,0,0,360);gr.addColorStop(0,'#2f9be0');gr.addColorStop(1,'#07243f');g.fillStyle=gr;g.fillRect(0,0,600,360);
  deco.forEach(d=>{g.strokeStyle='#ffffff55';g.lineWidth=1;g.beginPath();g.arc(d.x,d.y,d.r,0,7);g.stroke()});
  g.fillStyle='#0d5a3a';for(let i=0;i<12;i++){const x=((i*70-dist*.5)%840+840)%840-60;g.beginPath();g.moveTo(x,360);g.quadraticCurveTo(x+10+Math.sin(t/30+i)*8,320,x+4,290+i%3*10);g.lineTo(x+12,360);g.fill()}
  items.forEach(o=>{if(o.k=='p'){dot(g,o.x,o.y,9,'#fff');dot(g,o.x-3,o.y-3,3,'#cde')}else if(o.k=='a'){g.strokeStyle='#bff';g.lineWidth=2;g.beginPath();g.arc(o.x,o.y,11,0,7);g.stroke();T(g,'O₂',o.x,o.y+1,9,'#bff')}
   else{g.strokeStyle='#444';g.lineWidth=3;for(let i=0;i<8;i++){const an=i*Math.PI/4;g.beginPath();g.moveTo(o.x+Math.cos(an)*12,o.y+Math.sin(an)*12);g.lineTo(o.x+Math.cos(an)*19,o.y+Math.sin(an)*19);g.stroke()}dot(g,o.x,o.y,13,'#6b1f1f');dot(g,o.x-4,o.y-4,4,'#ff5d6c')}});
  if(inv%10<5){rect(g,78,y-12,64,26,'#ffd54a',12);rect(g,100,y-22,8,12,'#d9a21f',2);dot(g,112,y,8,'#9fe3ff');rect(g,70,y-3,10,6,'#888',2);g.fillStyle='#ffffff66';g.fillRect(142,y-2,8+(t%6),4)}
  rect(g,16,334,120,10,'#0006',5);rect(g,16,334,120*air/100,10,air>30?'#7bd88f':'#ff5d6c',5);
  if(mt>0)T(g,msg,110,y-34,18,'#fff');a.stat([['Perlen',pearls],['Punkte',score()],['Leben',lives],['Luft',Math.round(air)+'%'],['Rekord',a.best()]])});
 intro(a,'tauchgang');
});

// ===== Turmverteidigung =====
game('turmwacht','🏰','Turmverteidigung',AC1,'Tippe auf ein freies Feld, um einen Turm zu bauen. Wähle unten den Turmtyp und starte die Wellen. Halte 8 Wellen durch. (Taste N startet eine Welle.)',a=>{
 const cv=a.canvas(600,400),g=cv.g,S=50;
 const WP=[[0,1],[5,1],[5,5],[2,5],[2,3],[8,3],[8,6],[11,6]];
 const pts=[[-25,75],...WP.map(([c,r])=>[c*S+25,r*S+25]),[625,325]];
 const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const LEN=cum[cum.length-1];
 const posAt=d=>{let i=1;while(i<pts.length-1&&cum[i]<d)i++;const t=(d-cum[i-1])/(cum[i]-cum[i-1]);return[pts[i-1][0]+(pts[i][0]-pts[i-1][0])*t,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*t]};
 const blocked=new Set();for(let i=1;i<WP.length;i++){const[c1,r1]=WP[i-1],[c2,r2]=WP[i];for(let c=Math.min(c1,c2);c<=Math.max(c1,c2);c++)for(let r=Math.min(r1,r2);r<=Math.max(r1,r2);r++)blocked.add(c+','+r)}
 const TY=[{n:'Schütze',e:'🔫',cost:30,range:95,dmg:7,rate:22,col:'#4fc3f7'},{n:'Kanone',e:'💣',cost:70,range:125,dmg:38,rate:85,col:'#ffb74d',splash:40},{n:'Eisturm',e:'❄️',cost:50,range:85,dmg:2,rate:28,col:'#b3e5fc',slow:1}];
 let sel=0,money=100,lives=10,wave=0,running=false,queue=0,spawnT=0,towers=[],en=[],shots=[],hover=null,kills=0;
 const btns=TY.map((t,i)=>a.btn(t.e+' '+t.n+' '+t.cost,()=>{sel=i;mark()}));
 const mark=()=>btns.forEach((b,i)=>b.style.outline=i==sel?'3px solid #ffd54a':'none');mark();
 const go=()=>{if(running||wave>=8)return;wave++;queue=5+wave*3;running=true;spawnT=0;sfx('good')};
 a.btn('▶ Welle starten',go);a.key(k=>{if(k=='n'||k=='Enter')go()});
 cv.tap((x,y)=>{const c=x/S|0,r=y/S|0;if(c<0||r<0||c>=12||r>=8||blocked.has(c+','+r)||towers.some(t=>t.c==c&&t.r==r))return;const ty=TY[sel];if(money<ty.cost){sfx('bad');return}money-=ty.cost;towers.push({c,r,ty,cd:0,ang:0});sfx('hit')});
 a.on(cv.c,'pointermove',e=>{const[x,y]=cv.pos(e);hover=[x/S|0,y/S|0]});
 a.loop(()=>{
  if(running&&queue>0&&--spawnT<=0){spawnT=Math.max(14,36-wave*2);queue--;const boss=wave==8&&queue==0;en.push({d:0,hp:(22+wave*14)*(boss?4:1),mx:(22+wave*14)*(boss?4:1),sp:(1+wave*.06)*(boss?.7:1),slow:0,boss})}
  en.forEach(e=>{e.d+=e.sp*(e.slow>0?.5:1);if(e.slow>0)e.slow--;if(e.d>=LEN){e.hp=-999;lives--;sfx('bad')}});
  towers.forEach(t=>{t.cd--;const tc=[t.c*S+25,t.r*S+25];if(t.cd>0)return;let tg=null;for(const e of en){if(e.hp<=0)continue;const p=posAt(e.d);if(Math.hypot(p[0]-tc[0],p[1]-tc[1])<=t.ty.range&&(!tg||e.d>tg.d))tg=e}
   if(!tg)return;t.cd=t.ty.rate;const p=posAt(tg.d);t.ang=Math.atan2(p[1]-tc[1],p[0]-tc[0]);shots.push({x1:tc[0],y1:tc[1],x2:p[0],y2:p[1],t:6,col:t.ty.col,r:t.ty.splash||0});
   if(t.ty.splash)en.forEach(e=>{const q=posAt(e.d);if(Math.hypot(q[0]-p[0],q[1]-p[1])<t.ty.splash)e.hp-=t.ty.dmg});else tg.hp-=t.ty.dmg;if(t.ty.slow)tg.slow=90;sfx('hit')});
  const before=en.length;en.forEach(e=>{if(e.hp<=0&&e.hp>-900){money+=6+wave;kills++}});en=en.filter(e=>e.hp>0);
  shots.forEach(s=>s.t--);shots=shots.filter(s=>s.t>0);
  if(lives<=0){a.best(kills*5+wave*20);over(a,kills*5+wave*20);return}
  if(running&&queue==0&&en.length==0){running=false;money+=20+wave*3;if(wave>=8){const sc=lives*100+money+kills;a.best(sc);a.win(sc+' Punkte');}}},
 ()=>{rect(g,0,0,600,400,'#3c7a3a',0);g.strokeStyle='#ffffff14';g.lineWidth=1;for(let i=0;i<=12;i++){g.beginPath();g.moveTo(i*S,0);g.lineTo(i*S,400);g.stroke()}for(let i=0;i<=8;i++){g.beginPath();g.moveTo(0,i*S);g.lineTo(600,i*S);g.stroke()}
  g.strokeStyle='#d9bd77';g.lineWidth=30;g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();
  if(hover&&hover[0]>=0&&hover[0]<12&&hover[1]>=0&&hover[1]<8&&!blocked.has(hover.join(','))){const ty=TY[sel];g.fillStyle='#ffffff22';g.beginPath();g.arc(hover[0]*S+25,hover[1]*S+25,ty.range,0,7);g.fill();rect(g,hover[0]*S+4,hover[1]*S+4,S-8,S-8,'#ffffff44',6)}
  towers.forEach(t=>{const x=t.c*S+25,y=t.r*S+25;rect(g,x-18,y-18,36,36,'#2b3350',8);dot(g,x,y,13,t.ty.col);g.strokeStyle='#222';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(t.ang)*18,y+Math.sin(t.ang)*18);g.stroke()});
  shots.forEach(s=>{g.strokeStyle=s.col;g.lineWidth=3;g.beginPath();g.moveTo(s.x1,s.y1);g.lineTo(s.x2,s.y2);g.stroke();if(s.r){g.fillStyle='#ffb74d88';g.beginPath();g.arc(s.x2,s.y2,s.r*(1-s.t/8),0,7);g.fill()}});
  en.forEach(e=>{const p=posAt(e.d);dot(g,p[0],p[1],e.boss?16:10,e.slow>0?'#7fd0ff':e.boss?'#7b1fa2':'#e0553a');dot(g,p[0]-3,p[1]-2,2,'#fff');dot(g,p[0]+3,p[1]-2,2,'#fff');rect(g,p[0]-12,p[1]-19,24,4,'#0007',2);rect(g,p[0]-12,p[1]-19,24*e.hp/e.mx,4,'#7bd88f',2)});
  a.stat([['Gold',money],['Leben',lives],['Welle',wave+'/8'+(running?' ⚔️':'')],['Rekord',a.best()]])});
 intro(a,'turmwacht');
});

// ===== Ballonplatzen =====
game('ballons','🎈','Ballonplatzen',TP,'Tippe die Ballons an, bevor sie oben entkommen. Schnelle Treffer geben Kombos. Gold zählt extra, Bomben nicht platzen lassen! 5 Leben.',a=>{
 const cv=a.canvas(480,540),g=cv.g;
 let bl=[],parts=[],score=0,lives=5,lvl=1,pops=0,t=0,combo=0,lastPop=-999,spawnT=20,msg='',mt=0;
 const spawn=()=>{const r=Math.random(),k=r<.07?'g':r<.2?'b':'n';bl.push({x:40+rand(400),y:580,r:k=='g'?22:26+rand(12),vy:-(1.1+lvl*.13+Math.random()*.8)*(k=='g'?1.5:1),k,hue:rand(360),ph:rand(6)})};
 const popAt=(x,y)=>{for(let i=bl.length-1;i>=0;i--){const b=bl[i];if(Math.hypot(b.x-x,b.y-y)<b.r*1.1){bl.splice(i,1);
   for(let j=0;j<10;j++)parts.push({x:b.x,y:b.y,vx:(Math.random()-.5)*7,vy:(Math.random()-.5)*7,l:25,c:b.k=='b'?'#555':b.k=='g'?'#ffd54a':`hsl(${b.hue},80%,60%)`});
   if(b.k=='b'){lives--;combo=0;sfx('bad');msg='Bombe! −1 Leben';mt=60;if(lives<=0)over(a,score);return}
   combo=t-lastPop<55?combo+1:1;lastPop=t;const mul=1+Math.floor((combo-1)/3),pts=(b.k=='g'?50:10)*mul;score+=pts;pops++;if(pops%12==0)lvl++;a.best(score);sfx(b.k=='g'?'win':'hit');if(mul>1){msg='Kombo x'+mul;mt=40}return}}combo=0};
 cv.tap(popAt);
 a.loop(()=>{t++;if(mt>0)mt--;if(--spawnT<=0){spawnT=Math.max(12,46-lvl*3)+rand(14);spawn()}
  bl.forEach(b=>{b.y+=b.vy;b.ph+=.05;b.x+=Math.sin(b.ph)*.5});
  for(let i=bl.length-1;i>=0;i--)if(bl[i].y<-bl[i].r*2){const b=bl[i];bl.splice(i,1);if(b.k!='b'){lives--;combo=0;sfx('bad');if(lives<=0){over(a,score);return}}}
  parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.3;p.l--});parts=parts.filter(p=>p.l>0)},
 ()=>{const gr=g.createLinearGradient(0,0,0,540);gr.addColorStop(0,'#7fc8ff');gr.addColorStop(1,'#d6f0ff');g.fillStyle=gr;g.fillRect(0,0,480,540);
  bl.forEach(b=>{g.strokeStyle='#ffffff99';g.lineWidth=1.5;g.beginPath();g.moveTo(b.x,b.y+b.r*1.2);g.quadraticCurveTo(b.x+6,b.y+b.r*1.9,b.x-4,b.y+b.r*2.6);g.stroke();
   g.fillStyle=b.k=='b'?'#2b2b33':b.k=='g'?'#ffc928':`hsl(${b.hue},78%,58%)`;g.beginPath();g.ellipse(b.x,b.y,b.r*.88,b.r*1.1,0,0,7);g.fill();g.fillStyle='#ffffff55';g.beginPath();g.ellipse(b.x-b.r*.3,b.y-b.r*.4,b.r*.18,b.r*.3,.5,0,7);g.fill();
   if(b.k=='b')T(g,'💣',b.x,b.y,b.r*.9);if(b.k=='g')T(g,'★',b.x,b.y,b.r*.9,'#fff')});
  parts.forEach(p=>{g.globalAlpha=p.l/25;dot(g,p.x,p.y,4,p.c);g.globalAlpha=1});
  if(mt>0)T(g,msg,240,60,26,'#d33');hud(a,score,[['Leben','❤️'.repeat(Math.max(0,lives))],['Stufe',lvl]])});
 intro(a,'ballons');
});

// ===== Wellenreiter =====
game('wellenreiter','🏄','Wellenreiter',AC1,'Tippen oder ↑/Leertaste springt. In der Luft ↓ halten (oder nochmal tippen und halten) macht einen Salto. ↓ am Boden ducken, damit du unter den Möwen durchkommst. Haie und Felsen überspringen.',a=>{
 const cv=a.canvas(600,320),g=cv.g,SX=120;
 let sx=0,sp=3.2,y,vy=0,air=false,rot=0,obs=[],gap=120,lives=3,inv=0,dist=0,tr=0,msg='',mt=0,jumpReq=false,spin=false,duck=false;
 const surf=x=>210+14*Math.sin((x+sx)/70)+6*Math.sin((x+sx)/23);y=surf(SX);
 const score=()=>Math.floor(dist/10)+tr;
 a.on(cv.c,'pointerdown',()=>{if(!air)jumpReq=true;else spin=true});a.on(window,'pointerup',()=>spin=false);
 a.hold('⬆','ArrowUp');a.hold('⬇','ArrowDown');
 const hit=()=>{if(inv>0)return;lives--;inv=90;sfx('bad');msg='Autsch!';mt=50;if(lives<=0)over(a,score())};
 a.loop(()=>{sx+=sp;dist+=sp;sp=Math.min(8,3.2+dist/4000);if(inv>0)inv--;if(mt>0)mt--;
  const ku=a.held.ArrowUp||a.held.w||a.held[' '],kd=a.held.ArrowDown||a.held.s,ws=surf(SX);
  if(!air){y=ws;duck=!!kd;if(ku||jumpReq){vy=-9.5;air=true;rot=0;duck=false;sfx('move')}jumpReq=false}
  else{vy+=.42;y+=vy;if(kd||spin)rot+=.24;
   if(y>=ws&&vy>0){const n=Math.round(rot/(2*Math.PI)),err=Math.abs(rot-n*2*Math.PI);
    if(rot>1.5){if(n>=1&&err<.9){const p=n*30;tr+=p;msg='Trick! +'+p;mt=70;sfx('good');a.best(score())}else hit()}
    rot=0;air=false;vy=0;y=ws}}
  if(--gap<=0){const r=Math.random();obs.push({k:r<.35?'rock':r<.7?'fin':'bird',x:660});gap=Math.max(70,150+rand(180)-sp*12)}
  obs.forEach(o=>{o.x-=o.k=='bird'?sp*.5:0;const top=y-(duck?24:46),dx=Math.abs(o.x-SX),sy=surf(o.x);
   if(o.k=='bird'){const by=surf(o.x)-38;if(dx<22&&top<by+9&&y>by-9)hit()}
   else if(dx<20&&y>sy-22)hit()});
  obs=obs.filter(o=>o.x>-40);a.best(score())},
 ()=>{const gr=g.createLinearGradient(0,0,0,320);gr.addColorStop(0,'#ffd180');gr.addColorStop(.55,'#ff8a65');gr.addColorStop(1,'#5c3b8a');g.fillStyle=gr;g.fillRect(0,0,600,320);dot(g,470,90,34,'#fff3b0');
  g.fillStyle='#2a4a9c';g.beginPath();g.moveTo(0,320);for(let x=0;x<=600;x+=6)g.lineTo(x,surf(x+80)-10);g.lineTo(600,320);g.fill();
  g.fillStyle='#2f86d6';g.beginPath();g.moveTo(0,320);for(let x=0;x<=600;x+=4)g.lineTo(x,surf(x));g.lineTo(600,320);g.fill();
  g.fillStyle='#ffffffcc';for(let x=0;x<600;x+=24){dot(g,x,surf(x)+2,2.5,'#ffffffbb')}
  obs.forEach(o=>{const sy=surf(o.x);if(o.k=='rock'){g.fillStyle='#4a4a58';g.beginPath();g.moveTo(o.x-14,sy+4);g.lineTo(o.x-6,sy-22);g.lineTo(o.x+8,sy-18);g.lineTo(o.x+15,sy+4);g.fill()}
   else if(o.k=='fin'){g.fillStyle='#5d6e80';g.beginPath();g.moveTo(o.x-14,sy+2);g.quadraticCurveTo(o.x-4,sy-14,o.x+2,sy-30);g.quadraticCurveTo(o.x+8,sy-12,o.x+16,sy+2);g.fill()}
   else{const by=sy-38,w=Math.sin(performance.now()/90)*5;g.strokeStyle='#fff';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(o.x-16,by+w);g.quadraticCurveTo(o.x,by-8,o.x+16,by+w);g.stroke()}});
  if(inv%10<5){const slope=air?0:Math.atan2(surf(SX+8)-surf(SX-8),16);g.save();g.translate(SX,y);g.rotate(rot+slope);rect(g,-26,-4,52,7,'#ffcc66',3);
   rect(g,-6,duck?-22:-40,12,duck?18:36,'#e0553a',4);dot(g,0,duck?-28:-46,8,'#ffcc99');g.strokeStyle='#ffcc99';g.lineWidth=4;g.beginPath();g.moveTo(-6,duck?-16:-32);g.lineTo(-18,duck?-10:-22);g.moveTo(6,duck?-16:-32);g.lineTo(18,duck?-10:-22);g.stroke();g.restore()}
  if(mt>0)T(g,msg,SX+60,y-70,22,'#fff');a.stat([['Punkte',score()],['Leben','❤️'.repeat(Math.max(0,lives))],['Rekord',a.best()]])});
 intro(a,'wellenreiter');
});
}
