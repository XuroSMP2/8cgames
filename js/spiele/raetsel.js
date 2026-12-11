// ---------- Rätsel ----------
const R='Rätsel';
const around=(i,w,h)=>[i%w>0&&i-1,i%w<w-1&&i+1,i>=w&&i-w,i<w*(h-1)&&i+w].filter(v=>v!==false);

game('paare','🃏','Paare finden',R,'Decke immer zwei Karten auf und finde alle Paare mit wenig Versuchen.',a=>{
 const f=['🍎','🚗','🐶','🌙','⚽','🎸','🌵','🍩','🚀','🐙'],v=shuffle([...f,...f]);let open=[],done=0,tries=0;
 const hud=()=>a.stat([['Versuche',tries],['Bestwert',a.best()]]);
 const c=a.grid(5,4,{size:72,gap:6,click:i=>{if(open.length>1||open.includes(i)||c[i].textContent)return;open.push(i);c[i].textContent=v[i];sfx('move');
  if(open.length==2){tries++;const[x,y]=open;if(v[x]==v[y]){open=[];done+=2;mark(c,[x,y]);sfx('good');if(done==20){a.best(tries);a.win(tries+' Versuche')}}else a.later(()=>{c[x].textContent=c[y].textContent='';open=[]},800);hud()}}});hud();
},{low:true});

game('schiebe','🧩','Schiebepuzzle',R,'Ordne die Zahlen von 1 bis 15. Klick auf ein Plättchen neben der Lücke oder nutze die Pfeiltasten.',a=>{
 let v=[...Array(15).keys()].map(i=>i+1).concat(0),n=0,prev=-1;
 const swap=i=>{const e=v.indexOf(0);[v[e],v[i]]=[v[i],v[e]];return e};
 for(let k=0;k<200;k++){const o=around(v.indexOf(0),4,4).filter(i=>i!=prev);prev=swap(pick(o))}
 const move=i=>{if(!around(v.indexOf(0),4,4).includes(i))return;swap(i);n++;sfx('move');draw();if(v.every((x,i)=>x==(i+1)%16)){a.best(n);a.win(n+' Züge')}};
 const c=a.grid(4,4,{size:78,gap:5,click:move});
 const draw=()=>{c.forEach((e,i)=>{e.textContent=v[i]||'';e.style.visibility=v[i]?'':'hidden'});a.stat([['Züge',n],['Bestwert',a.best()]])};
 a.key(k=>{const e=v.indexOf(0),t={ArrowLeft:e%4<3&&e+1,ArrowRight:e%4>0&&e-1,ArrowUp:e<12&&e+4,ArrowDown:e>3&&e-4}[k];if(t!==undefined&&t!==false)move(t)});draw();
},{low:true});

game('lichtaus','💡','Licht aus',R,'Ein Klick schaltet das Feld und seine Nachbarn um. Mach alle Lampen aus.',a=>{
 const v=Array(25).fill(0);let n=0;const flip=i=>[i,...around(i,5,5)].forEach(k=>v[k]^=1);
 do for(let i=0;i<25;i++)if(Math.random()<.4)flip(i);while(!v.some(x=>x));
 const c=a.grid(5,5,{size:68,gap:6,click:i=>{flip(i);n++;sfx('move');draw();if(!v.some(x=>x))a.win(n+' Züge')}});
 const draw=()=>{c.forEach((e,i)=>e.style.background=v[i]?'#ffd54a':'#252a4a');a.stat([['Züge',n],['An',v.filter(x=>x).length]])};draw();
});

game('sudoku','9️⃣','Sudoku',R,'Feld anklicken, dann Zahl wählen (oder tippen). Jede Zahl einmal pro Zeile, Spalte und 3×3-Block.',a=>{
 const perm=()=>shuffle([0,1,2]).flatMap(g=>shuffle([0,1,2]).map(x=>g*3+x));const R9=perm(),C=perm(),D=shuffle([1,2,3,4,5,6,7,8,9]);
 const full=R9.flatMap(r=>C.map(c=>D[(r*3+(r/3|0)+c)%9])),v=[...full];
 const ok=(g,i,d)=>{const r=i/9|0,c=i%9;for(let k=0;k<9;k++)if(g[r*9+k]==d||g[k*9+c]==d||g[((r/3|0)*3+(k/3|0))*9+(c/3|0)*3+k%3]==d)return false;return true};
 const solutions=g=>{let bi=-1,bo=null;for(let i=0;i<81;i++)if(!g[i]){const o=[1,2,3,4,5,6,7,8,9].filter(d=>ok(g,i,d));if(!bo||o.length<bo.length){bi=i;bo=o;if(o.length<2)break}}if(bi<0)return 1;let n=0;for(const d of bo){g[bi]=d;n+=solutions(g);g[bi]=0;if(n>1)break}return n};
 let holes=0;for(const i of shuffle([...v.keys()])){if(holes>=45)break;const d=v[i];v[i]=0;if(solutions([...v])!=1)v[i]=d;else holes++}
 const given=v.map(x=>!!x);let sel=-1,err=0;
 const c=a.grid(9,9,{size:42,gap:1,click:i=>{sel=i;draw()}});
 const set=d=>{if(sel<0||given[sel])return;if(d&&d!=full[sel]){err++;sfx('bad')}else sfx('move');v[sel]=d;draw();if(v.every((x,i)=>x==full[i]))a.win(err+' Fehler')};
 const draw=()=>{c.forEach((e,i)=>{e.textContent=v[i]||'';e.style.background=i==sel?'#5560a0':((i%9/3|0)+(i/27|0))%2?'#2c3360':'#1d2140';e.style.color=given[i]?'#fff':v[i]==full[i]?'#7cf0a0':'#ff7b8a';e.style.borderRadius='3px'});a.stat([['Offen',v.filter((x,i)=>x!=full[i]).length],['Fehler',err]])};
 for(let d=1;d<=9;d++)a.btn(d,()=>set(d));a.btn('⌫',()=>set(0));
 a.key(k=>{if(k>='1'&&k<='9')set(+k);if(k=='Backspace')set(0)});draw();
});

game('hanoi','🗼','Turmbau von Hanoi',R,'Bring alle Scheiben auf den rechten Stab. Nie eine große auf eine kleine. Klick: erst Start, dann Ziel.',a=>{
 const t=[[5,4,3,2,1],[],[]];let sel=null,n=0;const cv=a.canvas(600,280);
 const draw=()=>{const g=cv.g;g.clearRect(0,0,600,280);t.forEach((s,x)=>{g.fillStyle=sel===x?'#ffd54a':'#4a5280';g.fillRect(x*200+95,60,10,190);g.fillRect(x*200+20,250,160,10);s.forEach((d,y)=>{g.fillStyle=`hsl(${d*60},70%,60%)`;g.beginPath();g.roundRect(x*200+100-d*16,220-y*32,d*32,28,8);g.fill()})});a.stat([['Züge',n],['Minimum',31]])};
 const click=x=>{if(sel===null){if(t[x].length)sel=x}else{const d=t[sel].at(-1),top=t[x].at(-1);if(x!=sel&&(!top||top>d)){t[x].push(t[sel].pop());n++;sfx('move')}else if(x!=sel)sfx('bad');sel=null}draw();if(t[2].length==5)a.win(n+' Züge')};
 cv.tap(x=>click(Math.min(2,Math.max(0,x/200|0))));a.key(k=>{if('123'.includes(k))click(k-1)});draw();
});

game('farbflut','🎨','Farbflut',R,'Wähle Farben, um die Fläche oben links zu vergrößern, bis alles eine Farbe hat. 25 Züge.',a=>{
 const N=12,col=['#ef5350','#ffca28','#66bb6a','#42a5f5','#ab47bc','#ff8a65'],v=Array.from({length:N*N},()=>rand(6));let n=0;
 const c=a.grid(N,N,{size:34,gap:1});
 const draw=()=>{c.forEach((e,i)=>{e.style.background=col[v[i]];e.style.borderRadius='2px'});a.stat([['Züge',n+' / 25']])};
 const flood=k=>{const old=v[0];if(k==old)return;const st=[0];v[0]=k;while(st.length){for(const j of around(st.pop(),N,N))if(v[j]==old){v[j]=k;st.push(j)}}n++;sfx('move');draw();if(v.every(x=>x==v[0]))a.win(n+' Züge');else if(n>=25)a.lose('Keine Züge mehr')};
 col.forEach((f,k)=>{const b=a.btn('',()=>flood(k));b.style.cssText=`background:${f};width:46px;height:46px`});draw();
});

game('farbcode','🔐','Geheimcode',R,'Errate die 4 Farben in 10 Versuchen. ● richtige Farbe am richtigen Platz, ○ richtige Farbe, falscher Platz.',a=>{
 const f=['🔴','🟡','🟢','🔵','🟣','🟠'],code=Array.from({length:4},()=>rand(6));let cur=[],n=0;
 const box=a.el('div','background:#1a1e36;border-radius:12px;padding:10px;width:min(340px,92vw);min-height:300px;font-size:24px;line-height:1.7');const now=document.createElement('div');box.appendChild(now);
 const draw=()=>{now.textContent=[0,1,2,3].map(i=>cur[i]!==undefined?f[cur[i]]:'⚫').join(' ');a.stat([['Versuch',Math.min(10,n+1)+' / 10']])};
 const add=k=>{if(cur.length>3)return;cur.push(k);sfx('move');draw();if(cur.length==4){const black=cur.filter((x,i)=>x==code[i]).length,all=f.reduce((s,_,k)=>s+Math.min(cur.filter(x=>x==k).length,code.filter(x=>x==k).length),0);
  const row=document.createElement('div');row.textContent=cur.map(x=>f[x]).join(' ')+'   '+'●'.repeat(black)+'○'.repeat(all-black);box.insertBefore(row,now);n++;cur=[];draw();
  if(black==4)a.win(n+' Versuche');else if(n==10)a.lose('Der Code war '+code.map(x=>f[x]).join(' '),1200)}};
 f.forEach((e,k)=>a.btn(e,()=>add(k)));a.btn('⌫',()=>{cur.pop();draw()});a.key(k=>{if(k>='1'&&k<='6')add(k-1);if(k=='Backspace'){cur.pop();draw()}});draw();
});

const WORDS='APFEL BAUM BLUME BRIEF BRUDER DRACHE FENSTER FEUER FISCH GARTEN GITARRE HAMMER HIMMEL INSEL KAMERA KATZE KERZE KIRCHE KOFFER LAMPE LEITER LOEFFEL MAUER MOND PFERD PIZZA RAKETE REGEN SCHIFF SCHLOSS SCHULE SOMMER SONNE SPIEGEL STERN STUHL TASCHE TELLER TIGER TREPPE VOGEL WINTER WOLKE ZEBRA ZIRKUS'.split(' ');
const FIVE='ABEND ADLER ANKER APFEL BIRNE BLATT BLITZ BLUME BODEN BRIEF DACHS DAMPF DECKE EIMER ENGEL ERNTE FARBE FEDER FELSEN FISCH FLUSS FROST FUCHS GABEL GEIGE GLANZ HAFEN HONIG INSEL JACKE KABEL KANNE KATZE KERZE KISTE KRONE LAMPE LEBEN LICHT MAUER METER MILCH NACHT NEBEL PALME PFERD PILOT PUNKT REGEN RIESE SAFTE SEGEL SONNE SPIEL STEIN STERN STUHL TAFEL TIGER TISCH TRAUM VOGEL WAGEN WIESE WOLKE ZANGE ZEBRA'.split(' ').filter(w=>w.length==5);
const keyboard=(a,fn)=>{for(const row of['QWERTZUIOP','ASDFGHJKL','YXCVBNM']){const d=document.createElement('div');d.style.width='100%';$('bar').appendChild(d);for(const ch of row){const b=a.btn(ch,()=>fn(ch),d);b.dataset.c=ch;b.style.cssText='padding:8px 0;width:min(7.8vw,38px);margin:1px'}}
 a.key(k=>{if(/^[a-zA-Z]$/.test(k))fn(k.toUpperCase());else fn(k)})};

game('galgen','🔤','Wort retten',R,'Errate das Wort Buchstabe für Buchstabe. Umlaute sind als AE, OE, UE geschrieben. 7 Fehler erlaubt.',a=>{
 const w=pick(WORDS),got=new Set();let miss=0;const out=a.el('div','font-size:30px;letter-spacing:6px;padding:20px;min-height:140px');
 const draw=()=>{out.innerHTML=`<div>${'❤️'.repeat(7-miss)}${'🖤'.repeat(miss)}</div><div style="margin-top:16px">${[...w].map(c=>got.has(c)?c:'_').join('')}</div>`;a.stat([['Fehler',miss+' / 7']])};
 keyboard(a,c=>{if(!/^[A-Z]$/.test(c)||got.has(c))return;got.add(c);document.querySelector(`[data-c="${c}"]`).style.opacity=.3;if(w.includes(c))sfx('good');else{miss++;sfx('bad')}draw();
  if([...w].every(c=>got.has(c)))a.win('Das Wort war '+w);else if(miss==7)a.lose('Das Wort war '+w)});draw();
});

game('fuenfwort','🟩','Fünf Buchstaben',R,'Errate das Wort mit 5 Buchstaben in 6 Versuchen. Grün: richtig. Gelb: falsche Stelle. Enter bestätigt.',a=>{
 const w=pick(FIVE);let row=0,cur='';const c=a.grid(5,6,{size:52,gap:5});
 const type=k=>{if(k=='Enter'){if(cur.length<5)return;const rest=[...w].map((x,i)=>cur[i]==x?null:x),res=[...cur].map((x,i)=>{if(x==w[i])return'#3f9d55';const j=rest.indexOf(x);if(j>=0){rest[j]=null;return'#c9a227'}return'#3a3f55'});
    res.forEach((f,i)=>{c[row*5+i].style.background=f;const b=document.querySelector(`[data-c="${cur[i]}"]`);if(b&&b.dataset.f!='#3f9d55'){b.style.background=b.dataset.f=f}});sfx('move');
    if(cur==w)return a.win(`In ${row+1} Versuchen`,900);row++;cur='';if(row==6)a.lose('Das Wort war '+w,900)}
   else if(k=='Backspace'){cur=cur.slice(0,-1);c[row*5+cur.length].textContent=''}else if(/^[A-Z]$/.test(k)&&cur.length<5){c[row*5+cur.length].textContent=k;cur+=k}};
 keyboard(a,type);a.btn('⌫',()=>type('Backspace'));a.btn('Enter ✓',()=>type('Enter'));
});

// Eigene Level: # Wand, . Ziel, $ Kiste, @ Spieler, * Kiste auf Ziel
const LEVELS=[
['#######','#     #','# @$. #','#     #','#######'],
['#######','#.    #','# $$  #','# .@  #','#     #','#######'],
['########','#   #  #','# $    #','#.##$# #','#  @  .#','########'],
['########','#  .   #','# $##$ #','#  @   #','#   .  #','########'],
['########','#. . . #','#      #','# $$$  #','#  @   #','########'],
];
game('kisten','📦','Kistenschieber',R,'Schiebe alle Kisten auf die Ziele. Pfeiltasten oder wischen, Z nimmt einen Zug zurück.',a=>{
 let lv=Math.min(store.get('kistenlv',0),LEVELS.length-1),w,g,pos,hist,n;
 const box=a.el('div','touch-action:none');let c;
 const load=()=>{const L=LEVELS[lv];w=L[0].length;g=L.join('').split('');pos=g.indexOf('@');g[pos]=' ';hist=[];n=0;box.innerHTML='';
  c=a.grid(w,L.length,{size:46,gap:1});box.appendChild(c[0].parentNode);draw()};
 const draw=()=>{c.forEach((e,i)=>{e.textContent=i==pos?'🙂':g[i]=='$'?'📦':g[i]=='*'?'✅':g[i]=='.'?'🎯':'';e.style.background=g[i]=='#'?'#6b5340':'#1d2140'});a.stat([['Level',(lv+1)+' / '+LEVELS.length],['Züge',n]])};
 const move=d=>{const s={L:-1,R:1,U:-w,D:w}[d],t=pos+s,u=t+s;if(g[t]=='#')return;const before=[pos,[...g]];
  if(g[t]=='$'||g[t]=='*'){if(g[u]!=' '&&g[u]!='.')return;g[u]=g[u]=='.'?'*':'$';g[t]=g[t]=='*'?'.':' '}hist.push(before);pos=t;n++;sfx('move');draw();
  if(!g.includes('$')){sfx('win');if(lv==LEVELS.length-1){store.set('kistenlv',0);a.win('Alle Level geschafft')}else{store.set('kistenlv',++lv);overlay('Geschafft!','Weiter zum nächsten Level','Weiter',load)}}};
 const undo=()=>{const h=hist.pop();if(h){[pos,g]=h;n--;draw()}};
 a.key(k=>{const d={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D'}[k];if(d)move(d);if(k=='z')undo()});a.swipe(box,move);
 for(const[l,d]of[['◀','L'],['▲','U'],['▼','D'],['▶','R']])a.tapkey(l,()=>move(d));
 a.btn('↶ Zurück',undo);a.btn('Level von vorn',load);load();
});

game('labyrinth','🌀','Labyrinth',R,'Finde den Weg zur Flagge. Pfeiltasten, WASD oder wischen.',a=>{
 const N=21,g=Array(N*N).fill(1),st=[N+1];g[N+1]=0;
 while(st.length){const i=st.at(-1),o=[-2,2,-2*N,2*N].filter(d=>{const j=i+d;return j>0&&j<N*N&&g[j]&&j%N>0&&j%N<N-1&&(Math.abs(d)>2||(j/N|0)==(i/N|0))});if(!o.length){st.pop();continue}const d=pick(o);g[i+d/2]=g[i+d]=0;st.push(i+d)}
 let p=N+1,t=0;const end=N*N-N-2,S=22,cv=a.canvas(N*S,N*S);
 const draw=()=>{const x=cv.g;g.forEach((v,i)=>{x.fillStyle=v?'#39406e':'#0f1124';x.fillRect(i%N*S,(i/N|0)*S,S,S)});x.font='18px serif';x.fillText('🏁',end%N*S,(end/N|0)*S+18);x.fillText('🐭',p%N*S,(p/N|0)*S+18);a.stat([['Zeit',t+' s'],['Bestzeit',a.best()]])};
 const move=d=>{const s={L:-1,R:1,U:-N,D:N}[d];if(!g[p+s]){p+=s;draw();if(p==end){const sec=Math.max(1,t);a.best(sec);a.win(sec+' Sekunden')}}};
 a.key(k=>{const d={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D',a:'L',d:'R',w:'U',s:'D'}[k];if(d)move(d)});a.swipe(cv.c,move);
 for(const[l,d]of[['◀','L'],['▲','U'],['▼','D'],['▶','R']])a.tapkey(l,()=>move(d));a.every(()=>{t++;draw()},1000);draw();
},{low:true});

game('juwelen','💎','Juwelentausch',R,'Tausche zwei Nachbarn, um mindestens drei gleiche in eine Reihe zu bringen. 25 Züge.',a=>{
 const N=8,f=['💎','🍋','🍇','🍀','🔶','❤️'],v=[];let sel=null,n=25,score=0,busy=false;
 const matches=()=>{const m=new Set();for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if(v[i]===null)continue;if(x<N-2&&v[i]==v[i+1]&&v[i]==v[i+2])[i,i+1,i+2].forEach(k=>m.add(k));if(y<N-2&&v[i]==v[i+N]&&v[i]==v[i+2*N])[i,i+N,i+2*N].forEach(k=>m.add(k))}return m};
 do{v.length=0;for(let i=0;i<N*N;i++)v.push(rand(6))}while(matches().size);
 const swap=(i,j)=>{[v[i],v[j]]=[v[j],v[i]]};
 const draw=()=>{c.forEach((e,i)=>{e.textContent=v[i]===null?'':f[v[i]];e.style.outline=i===sel?'3px solid #ffd54a':''});a.stat([['Punkte',score],['Züge',n],['Rekord',a.best()]])};
 const resolve=chain=>{const m=matches();if(!m.size){busy=false;if(n<=0){a.best(score);a.end('Fertig!',score+' Punkte')}return draw()}
  score+=m.size*10*chain;a.best(score);sfx('good');m.forEach(i=>v[i]=null);draw();
  a.later(()=>{for(let x=0;x<N;x++){const col=[];for(let y=N-1;y>=0;y--)if(v[y*N+x]!==null)col.push(v[y*N+x]);for(let y=N-1,k=0;y>=0;y--,k++)v[y*N+x]=k<col.length?col[k]:rand(6)}draw();a.later(()=>resolve(chain+1),200)},200)};
 const c=a.grid(N,N,{size:46,click:i=>{if(busy||n<=0)return;if(sel===null||!around(sel,N,N).includes(i)){sel=i;return draw()}const j=sel;sel=null;swap(i,j);if(!matches().size){swap(i,j);sfx('bad');return draw()}n--;busy=true;draw();resolve(1)}});draw();
});

game('blasen','🫧','Blasenfeld',R,'Klick auf Gruppen gleicher Farbe (ab 2). Große Gruppen bringen viel mehr Punkte.',a=>{
 const W=10,H=10,col=['#ef5350','#ffca28','#66bb6a','#42a5f5','#ab47bc'];let v=Array.from({length:W*H},()=>rand(5)),score=0;
 const group=i=>{if(v[i]===null)return[];const s=new Set([i]);for(const k of s)for(const j of around(k,W,H))if(v[j]===v[i])s.add(j);return[...s]};
 const draw=()=>{c.forEach((e,i)=>{e.style.background=v[i]===null?'transparent':col[v[i]];e.style.borderRadius='50%'});a.stat([['Punkte',score],['Rekord',a.best()]])};
 const c=a.grid(W,H,{size:38,gap:2,click:i=>{const g=group(i);if(g.length<2)return;g.forEach(k=>v[k]=null);score+=g.length*(g.length-1);sfx('good');
  const cols=[];for(let x=0;x<W;x++){const s=[];for(let y=H-1;y>=0;y--)if(v[y*W+x]!==null)s.push(v[y*W+x]);if(s.length)cols.push(s)}
  v=Array(W*H).fill(null);cols.forEach((s,x)=>s.forEach((q,k)=>v[(H-1-k)*W+x]=q));draw();
  if(!v.some((_,i)=>group(i).length>1)){const left=v.filter(q=>q!==null).length;if(!left)score+=500;a.best(score);draw();a.end(left?'Keine Gruppen mehr':'Alles abgeräumt!',score+' Punkte')}}});draw();
});

game('nonogramm','🖼️','Zahlenbild',R,'Die Zahlen sagen, wie viele Felder je Zeile/Spalte am Stück gefüllt sind. Klick füllt, Rechtsklick oder ✕-Modus markiert leer.',a=>{
 const N=8,sol=Array.from({length:64},()=>Math.random()<.6?1:0),v=Array(64).fill(0);let cross=false;
 const clue=l=>l.join('').split('0').filter(x=>x).map(x=>x.length).join(' ')||'0';
 const row=(g,y)=>g.slice(y*N,y*N+N).map(x=>x==1?1:0),col=(g,x)=>Array.from({length:N},(_,y)=>g[y*N+x]==1?1:0);
 const s=Math.min(36,Math.floor((Math.min(innerWidth,600)-130)/N));
 const box=a.el('div',`display:grid;grid-template-columns:80px repeat(${N},${s}px);gap:2px;justify-content:center;align-items:center`);const cells=[],hints=[];
 const label=(css,t)=>{const d=document.createElement('div');d.style.cssText=css;d.textContent=t;box.appendChild(d);return d};
 label('','');for(let x=0;x<N;x++)hints.push([label('align-self:end;font-size:13px;white-space:pre-line',clue(col(sol,x)).replace(/ /g,'\n')),()=>clue(col(v,x))==clue(col(sol,x))]);
 const set=(i,m)=>{v[i]=v[i]==m?0:m;sfx('move');draw();if([...Array(N).keys()].every(k=>clue(row(v,k))==clue(row(sol,k))&&clue(col(v,k))==clue(col(sol,k))))a.win('Alle Zahlen passen')};
 for(let y=0;y<N;y++){hints.push([label('text-align:right;padding-right:6px;font-size:14px',clue(row(sol,y))),()=>clue(row(v,y))==clue(row(sol,y))]);for(let x=0;x<N;x++){const i=y*N+x,b=document.createElement('button');b.className='cell';b.style.cssText=`width:${s}px;height:${s}px;border-radius:3px`;b.onclick=()=>{if(a.live())set(i,cross?2:1)};b.oncontextmenu=e=>{e.preventDefault();if(a.live())set(i,2)};box.appendChild(b);cells.push(b)}}
 const draw=()=>{cells.forEach((e,i)=>{e.style.background=v[i]==1?'#7c8cff':'';e.textContent=v[i]==2?'✕':''});hints.forEach(([e,ok])=>e.style.color=ok()?'#6ee79a':'#fff')};
 a.btn('✕-Modus',(e,b)=>{cross=!cross;b.classList.toggle('on',cross)});draw();
});

game('steckspiel','📍','Steckspiel',R,'Springe mit einem Stein über einen Nachbarn in ein leeres Loch. Ziel: nur ein Stein bleibt übrig.',a=>{
 const on=i=>{const x=i%7,y=i/7|0;return(x>1&&x<5)||(y>1&&y<5)},v=Array.from({length:49},(_,i)=>on(i)&&i!=24?1:0);let sel=null;
 const jump=(i,j)=>{const dx=j%7-i%7,dy=(j/7|0)-(i/7|0);return on(j)&&!v[j]&&v[i]&&((Math.abs(dx)==2&&!dy)||(Math.abs(dy)==2&&!dx))&&v[(i+j)/2]};
 const c=a.grid(7,7,{size:50,gap:4,click:i=>{if(!on(i))return;if(sel!==null&&jump(sel,i)){v[(sel+i)/2]=0;v[sel]=0;v[i]=1;sel=null;sfx('move');draw();
    if(![...v.keys()].some(p=>[...v.keys()].some(q=>jump(p,q)))){const n=v.filter(x=>x).length;n==1?a.win('Perfekt!'):a.end('Kein Zug mehr',n+' Steine übrig')}}else{sel=v[i]?i:null;draw()}}});
 const draw=()=>{c.forEach((e,i)=>{e.style.visibility=on(i)?'':'hidden';e.textContent=v[i]?'🔵':'';e.style.outline=i===sel?'3px solid #ffd54a':''});a.stat([['Steine',v.filter(x=>x).length]])};draw();
});
