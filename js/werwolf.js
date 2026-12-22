// Werwolf – Oberfläche. Der Server entscheidet alles; hier wird nur angezeigt und angetippt.
const root=$('ww'),AV=['🦊','🐻','🐼','🐸','🦁','🐯','🐵','🐰','🦄','🐙','🦉','🐧','🐢','🦋','🐞','🐳','🦒','🐘','🦔','🐨','🦜','🐝','🦖','🐬','🦩','🐹','🐮','🐷','🦆','🐴'];
const ROL={wolf:['🐺','Werwolf','Du gehörst zum Rudel. Wählt jede Nacht gemeinsam ein Opfer – und gebt euch tagsüber als Dorfbewohner aus.'],villager:['🧑‍🌾','Dorfbewohner','Du hast keine Spezialkraft. Finde tagsüber mit den anderen die Werwölfe und stimme gegen sie.'],seer:['🔮','Seherin','Jede Nacht darfst du einen Spieler prüfen und erfährst, ob er ein Werwolf ist.'],witch:['🧪','Hexe','Du hast einen Heiltrank und einen Gifttrank – jeden nur einmal im ganzen Spiel.'],hunter:['🏹','Jäger','Wenn du stirbst, darfst du noch einen letzten Schuss auf jemanden abgeben.']};
const PH={lobby:['🏠','Warteraum'],wolves:['🌙','Nacht – die Werwölfe erwachen'],seer:['🔮','Nacht – die Seherin erwacht'],witch:['🧪','Nacht – die Hexe erwacht'],day:['☀️','Tag – Beratung'],vote:['🗳️','Abstimmung'],hunter:['🏹','Der Jäger schießt'],end:['🏁','Spielende']};
let S=store.get('wwsession',null),V=null,seq='',fetched=0,busy=false,peek=0,menu=null,sel=null,lastPhase='',err='',joinErr='';
const h=(t,a,...k)=>{const e=document.createElement(t);for(const x in a||{}){if(x=='on')for(const y in a.on)e.addEventListener(y,a.on[y]);else if(x=='cls')e.className=a[x];else if(x=='style')e.style.cssText=a[x];else if(x in e&&x!='list')e[x]=a[x];else e.setAttribute(x,a[x])}for(const c of k.flat())if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c));return e};
const av=(id,name)=>AV[[...(name||id)].reduce((a,c)=>a+c.charCodeAt(0),0)%AV.length];
async function api(m,path,body){const r=await fetch('/api/ww/'+path,{method:m,headers:{'content-type':'application/json'},body:body?JSON.stringify(body):undefined});let d={};try{d=await r.json()}catch{}if(!r.ok)throw new Error(d.error||'Verbindungsproblem');return d}
const act=async(a,t,x={})=>{try{err='';V=await api('POST','room/'+S.code+'/act',{pid:S.pid,a,t,step:V?.step,...x});fetched=Date.now();narrate(V);draw(true)}catch(e){err=e.message;draw(true)}};
async function poll(){if(!S||busy)return;busy=true;try{const v=await api('GET','room/'+S.code+'?pid='+S.pid);V=v;fetched=Date.now();err='';narrate(v)}catch(e){if(/nicht gefunden/.test(e.message)){store.set('wwsession',null);S=null;V=null}err=e.message}busy=false;draw()}
setInterval(poll,1500);
// Bildschirm wach halten (wichtig für iPads im Unterricht)
let wl=null;const keepAwake=async()=>{try{if(S&&navigator.wakeLock&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>wl=null)}}catch{}};document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')keepAwake()});
function timer(){if(!V||!$('tbar'))return;const left=Math.max(0,V.left-(Date.now()-fetched)),p=Math.max(0,Math.min(1,left/V.total));$('tbar').style.width=p*100+'%';$('tnum').textContent=['lobby','end'].includes(V.phase)?'':Math.ceil(left/1000)+' s'}
setInterval(timer,250);
// ---------- Erzähler (liest nur auf dem Gerät der Spielleitung vor) ----------
const TTS='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;let narr=false,spk={code:'',sig:null,step:-1};
const clean=t=>t.replace(/\s*\(Bot\)/g,'').replace(/^\W*Wunder:\s*/u,'').replace(/Er oder sie war ([^.]*)\./,'Die Rolle war: $1.').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu,'').replace(/\s*·\s*/g,', ').replace(/\s+/g,' ').trim();
function voice(){const vs=speechSynthesis.getVoices().filter(v=>/^de/i.test(v.lang));return vs.find(v=>/anna|markus|petra|yannick|stefan|google deutsch/i.test(v.name))||vs[0]||null}
function speak(texts){if(!TTS||!narr)return;for(const t of texts){const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';const v=voice();if(v)u.voice=v;u.rate=.92;u.pitch=.85;speechSynthesis.speak(u)}}
const lsig=v=>v.log.length?(e=>e.d+'|'+e.k+'|'+e.t)(v.log[v.log.length-1]):null;
function narrate(v){if(!v)return;
 if(spk.code!=v.code||!narr||!v.isHost){spk={code:v.code,sig:lsig(v),step:v.step};return} // Beim Betreten oder Einschalten nichts Altes nachholen
 const sg=e=>e.d+'|'+e.k+'|'+e.t;let at=-1;if(spk.sig)for(let i=v.log.length-1;i>=0;i--)if(sg(v.log[i])==spk.sig){at=i;break}
 const fresh=v.log.slice(at+1).slice(-6),total=v.players.length,out=[],first=[];
 for(const e of fresh){const t=clean(e.t);
  if(e.k=='sys')out.push('Das Spiel beginnt. Im Dorf leben '+total+' Menschen. Unter ihnen verstecken sich Werwölfe.');
  else if(e.k=='night')out.push((v.day<=1?'Die erste Nacht bricht an.':'Die Nacht bricht an.')+' Alle schließen die Augen. Das Dorf schläft ein.');
  else if(e.k=='day')first.push('Der Tag bricht an. Das Dorf erwacht. Alle öffnen die Augen.');
  else if(e.k=='vote')out.push(t.startsWith('Stimmen:')?'Die Stimmen: '+t.slice(8).trim():/^Abstimmung/.test(t)?'Es ist Zeit für die Abstimmung. Wer soll das Dorf verlassen?':t);
  else if(e.k=='death'||e.k=='win'||e.k=='info')out.push(t)}
 if(v.step!=spk.step){const ph=v.phase;
  if(ph=='wolves')out.push('Die Werwölfe erwachen und suchen sich ein Opfer.');
  else if(ph=='seer')out.push('Die Werwölfe schlafen wieder ein. Die Seherin erwacht und zeigt auf einen Spieler.');
  else if(ph=='witch'&&total>=7)out.push('Die Seherin schläft wieder ein. Die Hexe erwacht und entscheidet über ihre Tränke.');
  else if(ph=='day')out.push('Ihr habt nun Zeit zu beraten. Wen verdächtigt ihr?');
  else if(ph=='hunter')out.push('Der Jäger darf einen letzten Schuss abgeben.')}
 spk={code:v.code,sig:lsig(v),step:v.step};speak([...first,...out])}
function narrToggle(){if(!TTS){alert('Dieses Gerät kann nicht vorlesen.');return}narr=!narr;speechSynthesis.cancel();if(narr)speak(['Der Erzähler ist bereit. Ich lese die Ereignisse laut vor.']);spk.sig=V?lsig(V):null;spk.step=V?V.step:-1;draw(true)}
const narrBtn=()=>V?.isHost&&TTS?h('button',{on:{click:narrToggle}},narr?'🔊 Erzähler: an':'🔇 Erzähler einschalten'):null;
// ---------- Startseite ----------
function home(){const nm=store.get('wwname','');let nameIn,codeIn,nameIn2,plays=true;
 root.className='ww';root.replaceChildren(h('div',{cls:'wwhome'},
  h('div',{cls:'wwhero'},h('div',{style:'font-size:4rem'},'🐺🌕'),h('h2',null,'Werwolf'),h('p',null,'Das Dorfspiel für die ganze Klasse. Die Spielleitung erstellt einen Raum, alle anderen treten mit dem Code bei. Ohne Konto.')),
  h('div',{cls:'wwcard'},h('h3',null,'🎓 Beitreten'),h('label',null,'Raumcode',codeIn=h('input',{maxLength:4,placeholder:'ABCD',autocapitalize:'characters',autocomplete:'off',style:'text-transform:uppercase;letter-spacing:.3em;font-size:1.6rem;text-align:center'})),h('label',null,'Dein Spitzname',nameIn=h('input',{maxLength:14,value:nm,placeholder:'z. B. Mia',autocomplete:'off'})),
   h('button',{cls:'primary big',on:{click:async()=>{try{joinErr='';const code=codeIn.value.trim().toUpperCase(),n=nameIn.value.trim();store.set('wwname',n);const r=await api('POST','join',{code,name:n});S={code:r.code,pid:r.pid};store.set('wwsession',S);poll()}catch(e){joinErr=e.message;home()}}}},'Beitreten'),joinErr&&h('p',{cls:'wwerr'},joinErr)),
  h('div',{cls:'wwcard'},h('h3',null,'🧑‍🏫 Spiel leiten'),h('label',null,'Dein Name',nameIn2=h('input',{maxLength:14,value:nm,placeholder:'z. B. Frau Meier',autocomplete:'off'})),
   h('label',{cls:'row'},h('input',{type:'checkbox',checked:true,on:{change:e=>plays=e.target.checked}}),h('span',null,'Ich spiele selbst mit (sonst bist du nur Spielleitung und siehst alle Rollen)')),
   h('button',{cls:'primary big',on:{click:async()=>{try{joinErr='';const n=nameIn2.value.trim();store.set('wwname',n);const r=await api('POST','create',{name:n,plays});S={code:r.code,pid:r.pid};store.set('wwsession',S);poll()}catch(e){joinErr=e.message;home()}}}},'Neuen Raum öffnen')),
  S?h('button',{on:{click:()=>poll()}},'↻ Zurück zu Raum '+S.code):null,
  h('details',{cls:'wwcard'},h('summary',null,'Wie geht Werwolf?'),h('p',null,'Das Dorf besteht aus Dorfbewohnern und ein paar heimlichen Werwölfen. Nachts wählen die Werwölfe ein Opfer. Tagsüber beraten alle und stimmen ab, wer das Dorf verlassen muss. Die Dorfbewohner gewinnen, wenn alle Werwölfe weg sind. Die Werwölfe gewinnen, wenn sie mindestens so viele sind wie alle anderen.'),h('p',null,'Sonderrollen: 🔮 Seherin prüft jede Nacht einen Spieler, 🧪 Hexe hat einen Heil- und einen Gifttrank, 🏹 Jäger schießt beim Sterben noch einmal. Fehlen Mitspieler, füllt die Spielleitung mit Bots auf. Für Schulen: Der freie Chat ist standardmäßig aus, man verständigt sich mündlich und mit „Verdächtigen"-Knöpfen.'))))}
// ---------- Bausteine ----------
const phaseCls=p=>['wolves','seer','witch'].includes(p)?'night':p=='vote'?'dusk':p=='hunter'?'dusk':p=='day'?'day':p=='end'?'dusk':'lobby';
const nameOf=id=>V.players.find(p=>p.id==id)?.name||'?';
function pick(prompt,act1,label,cur){return h('div',{cls:'wwgrid'},prompt.targets.map(id=>{const p=V.players.find(x=>x.id==id);return h('button',{cls:'wwp'+(cur==id?' on':''),on:{click:()=>act1(id)}},h('span',{cls:'av'},av(id,p.name)),h('b',null,p.name),p.bot?h('small',null,'🤖'):null,V.me?.role=='wolf'&&p.role=='wolf'?h('small',null,'🐺'):null)}))}
function roleCard(){const r=V.me?.role;if(!r)return null;const R=ROL[r],open=Date.now()<peek;
 return h('div',{cls:'wwrole'+(open?' open':'')},h('button',{on:{click:()=>{peek=open?0:Date.now()+5000;draw(true);setTimeout(()=>draw(true),5100)}}},open?h('span',null,h('b',{style:'font-size:2rem'},R[0]+' '+R[1]),h('br'),h('small',null,R[2])):'🂠 Meine Rolle ansehen (tippen)'),open&&r=='wolf'?h('div',{cls:'wwmates'},'Rudel: '+V.players.filter(p=>p.role=='wolf').map(p=>p.name+(p.alive?'':' ☠️')).join(', ')):null)}
function logBox(){return h('div',{cls:'wwlog'},[...V.log].reverse().slice(0,14).map(l=>h('p',{cls:'l-'+l.k},l.t)))}
function players(){return h('div',{cls:'wwplayers'},V.players.map(p=>h('div',{cls:'wwpl'+(p.alive?'':' dead')+(p.me?' me':'')},h('span',{cls:'av'},p.alive?av(p.id,p.name):'☠️'),h('b',null,p.name+(p.me?' (du)':'')),h('small',null,p.bot?'🤖 Bot':''),p.role&&(!p.alive||V.phase=='end'||V.mod||p.me||V.me?.role=='wolf')?h('small',{cls:'rl'},ROL[p.role][0]+' '+ROL[p.role][1]):null)))}
function hostBar(){if(!V.isHost)return null;return h('div',{cls:'wwhostbar'},narrBtn(),h('button',{on:{click:()=>act('skip')}},'⏭️ Phase überspringen'),h('button',{on:{click:()=>confirm('Spiel beenden und zurück in den Warteraum?')&&act('end')}},'⏹️ Spiel beenden'))}
// ---------- Warteraum ----------
function lobby(){const n=V.players.length,ok=n>=5;
 root.className='ww lobby';root.replaceChildren(h('div',{cls:'wwlobby'},
  h('div',{cls:'wwcode'},h('small',null,'Raumcode – gib ihn der Klasse'),h('div',{cls:'code'},V.code),h('small',null,'Auf 8cgames → Werwolf → „Beitreten"')),
  h('h3',null,'Im Dorf: '+n+' '+(n==1?'Person':'Personen')),
  h('div',{cls:'wwplayers'},V.players.map(p=>h('div',{cls:'wwpl'+(p.me?' me':'')},h('span',{cls:'av'},av(p.id,p.name)),h('b',null,p.name+(p.me?' (du)':'')),h('small',null,p.bot?'🤖 Bot':p.host?'👑 Spielleitung':''),V.isHost&&!p.bot&&!p.me?h('button',{cls:'x',title:'Entfernen',on:{click:()=>act('kick',p.name)}},'✕'):null))),
  V.isHost?h('div',{cls:'wwcard'},
   h('div',{cls:'row'},h('b',null,'🤖 Bots: '+V.bots),h('button',{on:{click:()=>act('addbot',null,{n:1})}},'+1'),h('button',{on:{click:()=>act('addbot',null,{n:5})}},'+5'),h('button',{on:{click:()=>act('delbot',null,{n:1})}},'−1')),
   h('label',{cls:'row'},'Tempo',h('select',{on:{change:e=>act('settings',null,{tempo:e.target.value})}},[['slow','Langsam'],['normal','Normal'],['fast','Schnell']].map(([v,t])=>h('option',{value:v,selected:V.settings.tempo==v},t)))),
   h('label',{cls:'row'},h('input',{type:'checkbox',checked:V.settings.chat,on:{change:e=>act('settings',null,{chat:e.target.checked})}}),h('span',null,'Freien Chat erlauben (für Schulen besser aus)')),
   TTS?h('div',{cls:'row'},narrBtn(),h('small',null,'Liest auf diesem Gerät vor – am besten an Lautsprecher oder Beamer anschließen.')):null,
   h('button',{cls:'primary big',disabled:!ok,on:{click:()=>act('start')}},ok?'🎬 Spiel starten':'Noch '+(5-n)+' fehlen (Bots hinzufügen)'))
  :h('p',{cls:'wwwait'},'⏳ Warte, bis die Spielleitung das Spiel startet …'),
  h('button',{on:{click:()=>{if(confirm('Raum verlassen?')){store.set('wwsession',null);S=null;V=null;home()}}}},'Raum verlassen'),err&&h('p',{cls:'wwerr'},err)))}
// ---------- Spiel ----------
function game(){const ph=V.phase,pr=V.prompt,m=V.me,mod=V.mod;
 root.className='ww '+phaseCls(ph);const[ic,tt]=PH[ph];
 const main=[];
 if(ph=='end'){const win=V.winner=='village';const mine=m&&((m.role=='wolf')==!win);
  main.push(h('div',{cls:'wwend'},h('div',{style:'font-size:4rem'},win?'🏡🎉':'🐺🌕'),h('h2',null,win?'Das Dorf hat gewonnen!':'Die Werwölfe haben gewonnen!'),m?h('p',null,mine?'🏆 Du hast gewonnen!':'Diesmal leider nicht.'):null,V.isHost?h('button',{cls:'primary big',on:{click:()=>act('again')}},'🔁 Nochmal spielen (gleicher Raum)'):h('p',{cls:'wwwait'},'Die Spielleitung kann eine neue Runde starten.')))}
 else if(mod){main.push(h('div',{cls:'wwcard'},h('b',null,'🧑‍🏫 Spielleitung: Du siehst alle Rollen.'),V.victim?h('p',null,'Opfer der Werwölfe in dieser Nacht: '+nameOf(V.victim)):null,V.potions?h('p',null,'Tränke: Heilung '+(V.potions.heal?'✔':'✘')+' · Gift '+(V.potions.poison?'✔':'✘')):null))}
 else if(!m)main.push(h('p',{cls:'wwwait'},'Du siehst nur zu.'));
 else if(!m.alive&&!pr)main.push(h('div',{cls:'wwcard'},h('div',{style:'font-size:3rem;text-align:center'},'👻'),h('p',{style:'text-align:center'},'Du bist ausgeschieden. Schau zu und halte dicht – verrate nichts!')));
 else if(pr){
  main.push(h('div',{cls:'wwprompt'},h('h3',null,pr.text)));
  if(pr.a=='wolf'||pr.a=='seer'||pr.a=='vote'||pr.a=='shoot'){const cur=sel&&sel.step==V.step?sel.id:null;main.push(pick(pr,id=>{sel={step:V.step,id};act(pr.a,id)},'',cur),cur?h('p',{cls:'wwok'},'✔ Gewählt: '+nameOf(cur)+' – du kannst noch ändern.'):null)}
  if(pr.a=='witch'){const cur=sel&&sel.step==V.step?sel:null;main.push(h('div',{cls:'wwrow'},pr.heal?h('button',{cls:'primary big'+(cur?.k=='heal'?' on':''),on:{click:()=>{sel={step:V.step,k:'heal'};act('heal')}}},'💚 '+nameOf(pr.victim)+' heilen'):null,
    pr.poison?h('button',{cls:'big'+(cur?.k=='poison'?' on':''),on:{click:()=>{menu=menu=='poison'?null:'poison';draw(true)}}},'☠️ Gifttrank einsetzen'):null,h('button',{cls:'big',on:{click:()=>{sel={step:V.step,k:'pass'};act('pass')}}},'Nichts tun')),
    menu=='poison'?pick(pr,id=>{sel={step:V.step,k:'poison'};menu=null;act('poison',id)},'',null):null,cur?h('p',{cls:'wwok'},'✔ Entscheidung gespeichert'+(cur.k=='heal'?': Heilen':cur.k=='poison'?': Gift':': nichts tun')):null)}
  if(pr.a=='day'){const my=V.myAcc;main.push(h('p',{cls:'wwsmall'},'Du kannst jemanden verdächtigen – alle sehen es:'),pick(pr,id=>act('accuse',id),'',my),h('button',{cls:'primary big',on:{click:()=>act('ready')}},'✅ Ich bin bereit zur Abstimmung'))}}
 else if(['wolves','seer','witch'].includes(ph))main.push(h('div',{cls:'wwsleep'},h('div',{style:'font-size:3rem'},'😴'),h('p',null,'Du schläfst. Augen zu! Die Nacht läuft …')));
 else if(ph=='vote')main.push(h('p',{cls:'wwwait'},'Deine Stimme ist abgegeben. Warte auf die anderen …'));
 else if(ph=='hunter')main.push(h('p',{cls:'wwwait'},'🏹 Der Jäger zielt …'));
 else main.push(h('p',{cls:'wwwait'},'Warte …'));
 if(V.me?.role=='seer'&&V.seen?.length)main.push(h('div',{cls:'wwcard'},h('b',null,'🔮 Deine Erkenntnisse'),V.seen.map(s=>h('p',null,'Nacht '+s.d+': '+nameOf(s.id)+' ist '+(s.wolf?'🐺 ein Werwolf!':'🙂 kein Werwolf.')))));
 const chat=V.settings.chat?h('div',{cls:'wwchat'},h('div',{cls:'msgs'},[...V.chat].reverse().slice(0,12).map(c=>h('p',null,h('b',null,c.n+': '),c.t))),(m?.alive&&(ph=='day'||ph=='vote'))?h('form',{on:{submit:e=>{e.preventDefault();const i=e.target.elements.t;if(i.value.trim()){act('say',null,{txt:i.value});i.value=''}}}},h('input',{name:'t',maxLength:120,placeholder:'Nachricht …',autocomplete:'off'}),h('button',null,'Senden')):null):null;
 root.replaceChildren(h('div',{cls:'wwgame'},
  h('div',{cls:'wwhead'},h('div',{cls:'ph'},ic+' '+tt+(V.day&&ph!='end'?'  ·  Tag '+V.day:'')),h('div',{cls:'wwtime'},h('div',{id:'tbar'}),h('span',{id:'tnum'}))),
  roleCard(),...main,chat,hostBar(),h('h4',null,'Dorfbewohner'),players(),h('h4',null,'Was passiert ist'),logBox(),err&&h('p',{cls:'wwerr'},err)));timer()}
// ---------- Steuerung ----------
function draw(force){if(!S){home();return}
 if(!V){root.className='ww';root.replaceChildren(h('p',{cls:'wwwait'},err||'Verbinde …'),err?h('button',{on:{click:()=>{store.set('wwsession',null);S=null;home()}}},'Zurück'):null);return}
 keepAwake();const key=JSON.stringify([V.step,V.phase,narr,V.players,V.log.length,V.prompt,V.chat.length,V.seen,V.potions,V.bots,V.settings,V.victim,V.myAcc,V.winner,err,peek>Date.now(),menu,sel]);
 if(!force&&key==seq){timer();return}seq=key;
 if(V.phase!=lastPhase){if(lastPhase)sfx(V.phase=='end'?'win':'good');lastPhase=V.phase;menu=null}
 const ae=document.activeElement;if(ae&&ae.tagName=='INPUT'&&root.contains(ae)&&V.phase!='lobby')return; // beim Tippen nicht neu zeichnen
 V.phase=='lobby'?lobby():game()}
S?poll():home();
