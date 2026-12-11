// ---------- Tempo und Glück ----------
const T='Tempo',L='Glück';
const panel=(a,css='')=>a.el('div','width:min(420px,92vw);min-height:220px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#1a1e36;border-radius:14px;padding:16px;'+css);

game('reaktion','⚡','Reaktionstest',T,'Warte auf Grün und klick dann so schnell du kannst. 5 Runden.',a=>{
 const p=panel(a,'cursor:pointer;font-size:24px;user-select:none;min-height:300px;touch-action:manipulation');let state,t0,id=0;const res=[];
 const wait=()=>{state='wait';p.style.background='#8b2635';p.textContent='Warte auf Grün …';const me=++id;a.later(()=>{if(me==id&&state=='wait'){state='go';t0=performance.now();p.style.background='#2e8b45';p.textContent='JETZT!'}},1000+rand(2500))};
 const tap=()=>{if(state=='wait'){id++;state='early';sfx('bad');p.textContent='Zu früh! Klick zum Wiederholen'}else if(state=='go'){const ms=Math.round(performance.now()-t0);res.push(ms);sfx('good');state='shown';p.style.background='#1a1e36';p.textContent=ms+' ms · weiter mit Klick';a.stat([['Runde',res.length+' / 5'],['Rekord',a.best()]]);
    if(res.length==5){const avg=Math.round(res.reduce((x,y)=>x+y)/5);a.best(avg);a.end('Fertig!','Schnitt: '+avg+' ms')}}else wait()};
 a.on(p,'pointerdown',tap);a.key(k=>{if(k==' ')tap()});a.stat([['Runde','0 / 5'],['Rekord',a.best()]]);wait();
},{low:true});

game('farbfolge','🎵','Farbfolge',T,'Merk dir die Reihenfolge der Farben und tippe sie nach.',a=>{
 const col=['#e53935','#43a047','#1e88e5','#fdd835'],seq=[];let at=0,showing=true;
 const c=a.grid(2,2,{size:130,gap:10,click:i=>{if(showing)return;flash(i);if(i!=seq[at]){a.best(seq.length-1);return a.lose(`Du hast ${seq.length-1} geschafft`)}if(++at==seq.length){a.best(seq.length);showing=true;a.later(next,800)}}});
 c.forEach((e,i)=>{e.style.background=col[i];e.style.opacity=.4});
 const flash=i=>{c[i].style.opacity=1;sfx(['move','good','hit','bad'][i]);a.later(()=>c[i].style.opacity=.4,300)};
 const next=()=>{seq.push(rand(4));at=0;showing=true;a.stat([['Runde',seq.length],['Rekord',a.best()]]);seq.forEach((v,k)=>a.later(()=>flash(v),k*550+300));a.later(()=>showing=false,seq.length*550+300)};next();
});

game('kopfrechnen','➗','Kopfrechnen',T,'So viele Aufgaben wie möglich in 60 Sekunden.',a=>{
 const p=panel(a,'font-size:34px;gap:14px');let t=60,score=0,res;
 const q=document.createElement('div'),opts=document.createElement('div');p.append(q,opts);
 const next=()=>{const op=pick(['+','−','×']),x=op=='×'?2+rand(11):10+rand(80),y=op=='×'?2+rand(11):1+rand(op=='−'?x:80);res=op=='+'?x+y:op=='−'?x-y:x*y;q.textContent=`${x} ${op} ${y} = ?`;
  const set=new Set([res]);while(set.size<4)set.add(res+pick([-10,-3,-2,-1,1,2,3,10]));opts.innerHTML='';shuffle([...set]).forEach((v,i)=>{const b=document.createElement('button');b.textContent=v;b.style.cssText='min-width:80px;font-size:22px';b.onclick=()=>answer(v);opts.appendChild(b)})};
 const hud=()=>a.stat([['Zeit',t],['Punkte',score],['Rekord',a.best()]]);
 const answer=v=>{if(!a.live())return;if(v==res){score++;sfx('good');a.best(score)}else{t=Math.max(0,t-3);sfx('bad')}next();hud()};
 a.key(k=>{if('1234'.includes(k))opts.children[k-1]?.click()});a.every(()=>{if(t>0)t--;hud();if(!t){a.best(score);a.end('Zeit um!',score+' Punkte',0)}},1000);next();hud();intro(a,'kopfrechnen');
});

game('tippen','⌨️','Schnelltippen',T,'Tippe die Wörter so schnell wie möglich. 60 Sekunden.',a=>{
 const p=panel(a,'font-size:34px;gap:14px'),w=document.createElement('div'),inp=document.createElement('input');inp.autocomplete='off';inp.spellcheck=false;inp.setAttribute('autocapitalize','off');
 inp.style.cssText='font:inherit;font-size:24px;text-align:center;width:90%;border-radius:8px;border:2px solid #2e355c;background:#0f1120;color:#fff;padding:8px';p.append(w,inp);
 let t=60,n=0,word,started=false;const hud=()=>a.stat([['Zeit',t],['Wörter',n],['Rekord',a.best()]]);
 const next=()=>{word=pick(WORDS.filter(x=>x!=word)).toLowerCase();w.textContent=word;inp.value=''};
 a.on(inp,'input',()=>{started=true;const v=inp.value.trim().toLowerCase();inp.style.borderColor=word.startsWith(v)?'#2e355c':'#e5484d';if(v==word){n++;sfx('good');a.best(n);next();hud()}});
 a.every(()=>{if(!started)return;t--;hud();if(t<=0){a.best(n);inp.disabled=true;a.end('Zeit um!',n+' Wörter pro Minute',0)}},1000);next();hud();inp.focus();
});

game('maulwurf','🕳️','Maulwurf-Alarm',T,'Klick die Maulwürfe, bevor sie verschwinden. Nicht die Bomben! 30 Sekunden.',a=>{
 let t=30,score=0,at=-1,bomb=false,id=0;
 const c=a.grid(3,3,{size:100,gap:8,click:i=>{if(i!=at)return;if(bomb){score=Math.max(0,score-3);sfx('bad')}else{score++;sfx('good')}c[i].textContent='✨';at=-1;a.best(score);hud()}});
 const hud=()=>a.stat([['Zeit',t],['Punkte',score],['Rekord',a.best()]]);
 const pop=()=>{if(!a.live()){a.later(pop,200);return}c.forEach(e=>e.textContent='');at=rand(9);bomb=Math.random()<.2;c[at].textContent=bomb?'💣':'🐹';a.later(pop,Math.max(450,950-score*15))};
 a.every(()=>{t--;hud();if(!t){a.best(score);a.end('Zeit um!',score+' Punkte',0)}},1000);hud();intro(a,'maulwurf');pop();
});

game('zielen','🎯','Zielschießen',T,'Triff die Kreise, bevor sie verschwinden. 3 Fehlschüsse und es ist vorbei.',a=>{
 const cv=a.canvas(600,420);let list=[],score=0,lives=3,t=0;
 cv.tap((x,y)=>{const i=list.findIndex(o=>Math.hypot(x-o.x,y-o.y)<o.r+6);if(i>=0){list.splice(i,1);score++;sfx('hit');a.best(score)}else miss()});
 const miss=()=>{sfx('bad');if(--lives<=0){a.best(score);a.end('Vorbei',score+' Treffer')}};
 a.loop(()=>{if(--t<=0){t=Math.max(25,60-score);list.push({x:40+rand(520),y:40+rand(340),r:32,life:1})}
  list.forEach(o=>{o.life-=.007+Math.min(.008,score*.00015);o.r=32*Math.sin(Math.max(0,o.life)*Math.PI/1.2)+4});const gone=list.filter(o=>o.life<=0).length;list=list.filter(o=>o.life>0);for(let i=0;i<gone&&lives>0;i++)miss()},
 ()=>{const g=cv.g;g.clearRect(0,0,600,420);list.forEach(o=>{for(const[f,c]of[[1,'#ff5d6c'],[.66,'#fff'],[.33,'#ff5d6c']]){g.fillStyle=c;g.beginPath();g.arc(o.x,o.y,o.r*f,0,7);g.fill()}});a.stat([['Treffer',score],['Leben',lives],['Rekord',a.best()]])});
 intro(a,'zielen');
});

game('zahlraten','❓','Zahlen raten',L,'Ich denke an eine Zahl von 1 bis 100. Du hast 7 Versuche.',a=>{
 const secret=1+rand(100);let n=0,val=50,lo=1,hi=100;const p=panel(a,'gap:12px;font-size:20px'),msg=document.createElement('div'),num=document.createElement('div'),range=document.createElement('input');
 range.type='range';range.min=1;range.max=100;range.value=50;range.style.width='90%';num.style.fontSize='48px';msg.textContent='Rate!';p.append(msg,num,range);
 const show=()=>{num.textContent=val;range.value=val;a.stat([['Versuche',n+' / 7'],['Bereich',lo+'–'+hi]])};
 const step=d=>{val=Math.min(100,Math.max(1,val+d));show()};a.on(range,'input',()=>{val=+range.value;show()});
 const guess=()=>{n++;if(val==secret){show();return a.win(`${secret} in ${n} Versuchen`)}if(val<secret){msg.textContent=val+' ist zu klein ⬆️';lo=Math.max(lo,val+1)}else{msg.textContent=val+' ist zu groß ⬇️';hi=Math.min(hi,val-1)}sfx('move');show();if(n==7)a.lose('Es war die '+secret)};
 a.btn('−1',()=>step(-1));a.btn('Raten ✓',guess);a.btn('+1',()=>step(1));a.key(k=>{if(k=='Enter')guess()});show();
});

game('ssp','✂️','Schere Stein Papier',L,'Wer zuerst 5 Runden gewinnt.',a=>{
 const h=['✊','✋','✌️'],p=panel(a,'font-size:60px');let me=0,cpu=0;p.textContent='❔  vs  ❔';
 const hud=()=>a.stat([['Du',me],['Computer',cpu]]);
 h.forEach((s,i)=>{const b=a.btn(s,()=>{const k=rand(3),r=(i-k+3)%3;if(r==1){me++;sfx('good')}else if(r==2){cpu++;sfx('bad')}else sfx('move');p.textContent=`${s}  vs  ${h[k]}`;hud();if(me==5)a.win(me+' : '+cpu);else if(cpu==5)a.lose(me+' : '+cpu)});b.style.fontSize='36px'});hud();
});

game('wuerfelglueck','🎲','Würfelglück',L,'13 Runden, je bis zu 3 Würfe. Würfel antippen zum Halten, dann ein Feld in der Tabelle wählen.',a=>{
 let d=[1,2,3,4,5],keep=[0,0,0,0,0],left=3,sheet={};
 const faces=['⚀','⚁','⚂','⚃','⚄','⚅'];
 const sum=()=>d.reduce((x,y)=>x+y),cnt=()=>[1,2,3,4,5,6].map(n=>d.filter(x=>x==n).length),run=n=>[...new Set(d)].sort().join('').match(n==4?/1234|2345|3456/:/12345|23456/);
 const rules=[...[1,2,3,4,5,6].map(n=>[n+'er',()=>d.filter(x=>x==n).length*n]),['Dreier',()=>cnt().some(c=>c>=3)?sum():0],['Vierer',()=>cnt().some(c=>c>=4)?sum():0],['Volles Haus',()=>cnt().includes(3)&&cnt().includes(2)?25:0],['Kleine Straße',()=>run(4)?30:0],['Große Straße',()=>run(5)?40:0],['Fünfling',()=>cnt().includes(5)?50:0],['Chance',sum]];
 const dice=a.el('div'),table=a.el('div','display:grid;grid-template-columns:1fr 1fr;gap:4px;width:min(420px,92vw)');
 const total=()=>{const up=[0,1,2,3,4,5].reduce((s,i)=>s+(sheet[i]||0),0);return Object.values(sheet).reduce((x,y)=>x+y,0)+(up>=63?35:0)};
 const roll=()=>{if(!left)return;d=d.map((v,i)=>keep[i]?v:1+rand(6));left--;sfx('move');draw()};
 const draw=()=>{dice.innerHTML='';d.forEach((v,i)=>{const b=document.createElement('button');b.textContent=left==3?'❔':faces[v-1];b.style.cssText='font-size:40px;padding:2px 10px';if(keep[i])b.className='on';b.onclick=()=>{if(a.live()&&left<3){keep[i]^=1;draw()}};dice.appendChild(b)});
  table.innerHTML='';rules.forEach(([name,f],i)=>{const b=document.createElement('button'),used=i in sheet;b.textContent=`${name}: ${used?sheet[i]:left<3?f():'–'}`;b.style.cssText='margin:0;'+(used?'opacity:.45':'');b.onclick=()=>{if(!a.live()||used||left==3)return;sheet[i]=f();sfx('good');keep=[0,0,0,0,0];left=3;draw();if(Object.keys(sheet).length==13){a.best(total());a.end('Fertig!',total()+' Punkte')}};table.appendChild(b)});
  a.stat([['Punkte',total()],['Würfe übrig',left],['Rekord',a.best()]])};
 a.btn('🎲 Würfeln',roll);a.key(k=>{if(k==' ')roll()});draw();
});

game('siebzehnvier','🂡','Siebzehn und Vier',L,'Komm näher an 21 als der Computer, ohne drüber zu kommen. Wer zuerst 5 Runden gewinnt.',a=>{
 const p=panel(a,'gap:10px;font-size:26px');let me=0,cpu=0,deck,hand,bank,over;
 const draw1=()=>deck.pop(),val=h=>{let s=h.reduce((x,c)=>x+c[1],0),aces=h.filter(c=>c[1]==11).length;while(s>21&&aces--)s-=10;return s};
 const show=(msg='')=>{const f=h=>h.map(c=>c[0]).join('  ');p.innerHTML=`<div>Computer (${over?val(bank):'?'})</div><div>${over?f(bank):bank[0][0]+'  🂠'}</div><div style="margin-top:16px">Du (${val(hand)})</div><div>${f(hand)}</div><div style="color:#ffd54a">${msg}</div>`;a.stat([['Du',me],['Computer',cpu]])};
 const deal=()=>{deck=shuffle(['♠','♥','♦','♣'].flatMap(s=>['2','3','4','5','6','7','8','9','10','B','D','K','A'].map(r=>[r+s,r=='A'?11:'BDK'.includes(r)?10:+r])));hand=[draw1(),draw1()];bank=[draw1(),draw1()];over=false;show()};
 const finish=()=>{over=true;while(val(hand)<=21&&val(bank)<17)bank.push(draw1());const x=val(hand),y=val(bank);let m;if(x>21){cpu++;m='Überkauft!';sfx('bad')}else if(y>21||x>y){me++;m='Runde an dich';sfx('good')}else if(x<y){cpu++;m='Runde an den Computer';sfx('bad')}else m='Gleichstand';show(m);if(me==5)a.win(me+' : '+cpu,900);else if(cpu==5)a.lose(me+' : '+cpu,900)};
 a.btn('Karte',()=>{if(over)return;hand.push(draw1());sfx('move');val(hand)>21?finish():show()});a.btn('Halten',()=>{if(!over)finish()});a.btn('Nächste Runde',()=>{if(over)deal()});deal();
});

game('boeseeins','🐷','Böse Eins',L,'Würfle und sammle Punkte. Bei einer 1 ist die Runde verloren. Sichern nicht vergessen! Ziel: 100.',a=>{
 const p=panel(a,'font-size:80px');let s=[0,0],round=0,turn=0;p.textContent='🎲';
 const hud=()=>a.stat([['Du',s[0]],['Computer',s[1]],['Runde',round],['Am Zug',turn?'Computer':'Du']]);
 const next=()=>{round=0;turn=1-turn;hud();if(turn)a.later(ai,700)};
 const roll=()=>{const n=1+rand(6);p.textContent='⚀⚁⚂⚃⚄⚅'[n-1];if(n==1){sfx('bad');round=0;hud();turn?next():(turn=1,hud(),a.later(ai,900))}else{sfx('move');round+=n;hud();if(turn)a.later(ai,700)}};
 const bank=()=>{s[turn]+=round;sfx('good');if(s[turn]>=100){round=0;hud();return turn?a.lose():a.win()}next()};
 const ai=()=>{if(round>=20||s[1]+round>=100)bank();else roll()};
 a.btn('🎲 Würfeln',()=>{if(!turn)roll()});a.btn('💰 Sichern',()=>{if(!turn&&round)bank()});hud();
});
