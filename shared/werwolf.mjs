// Werwolf – reine Spiellogik (läuft auf dem Server, ohne Speicher und ohne Uhr: "now" wird übergeben).
// Alles Zufällige kommt aus einem Zufallsgenerator, der aus (seed, step) berechnet wird. So kommen zwei gleichzeitige Berechnungen zum gleichen Ergebnis.
export const ROLES={wolf:{n:'Werwolf',i:'🐺'},villager:{n:'Dorfbewohner',i:'🧑‍🌾'},seer:{n:'Seherin',i:'🔮'},witch:{n:'Hexe',i:'🧪'},hunter:{n:'Jäger',i:'🏹'}};
export const MIN=5,MAX=30;
export const TEMPO={slow:{wolves:40,seer:30,witch:30,day:150,vote:60,hunter:30},normal:{wolves:30,seer:20,witch:25,day:90,vote:40,hunter:25},fast:{wolves:20,seer:12,witch:15,day:45,vote:25,hunter:15}};
const NAMES=['Anton','Berta','Cem','Dora','Emil','Fiona','Gustav','Hanna','Ida','Jonas','Klara','Leo','Mara','Nils','Olga','Paul','Rosa','Sven','Tina','Uwe','Vera','Willi','Xenia','Yusuf','Zoe','Ben','Mia','Lukas','Emma','Finn'];
const GUT=3.2; // Bauchgefühl der Bot-Dorfbewohner: Werwölfe wirken etwas verdächtiger
const FAKE=4; // Sekunden, die ein Schritt ohne menschlichen Spieler dauert (verrät so nicht, wer noch lebt)
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=(room,salt=0)=>rng((room.seed^Math.imul(room.step+1,2654435761)^Math.imul(salt+7,40503))>>>0);
const shuf=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pickOne=(a,r)=>a[Math.floor(r()*a.length)];

export function newRoom(code,hostPid,hostName,plays,seed,now){
 return{code,created:now,seed,phase:'lobby',step:0,start:now,deadline:0,day:0,host:{pid:hostPid,name:hostName,plays},settings:{chat:false,tempo:'normal'},bots:0,players:[],log:[],chat:[],acc:{},seen:{},potions:{heal:true,poison:true},night:{},winner:null,back:null,pending:null,skip:-1}}
export const rolesFor=n=>{const w=Math.max(1,Math.floor((n+1)/4)),a=[];for(let i=0;i<w;i++)a.push('wolf');if(n>=5)a.push('seer');if(n>=7)a.push('witch');if(n>=8)a.push('hunter');while(a.length<n)a.push('villager');return a};
const alive=room=>room.players.filter(p=>p.alive);
const byId=(room,id)=>room.players.find(p=>p.id==id);
const say=(room,txt,kind='info')=>{room.log.push({d:room.day,k:kind,t:txt});if(room.log.length>120)room.log.splice(0,room.log.length-120)};

// Raum starten: Menschen (aus den Beitritts-Einträgen) plus Bots
export function start(room,humans,now){
 const bots=Math.max(0,room.bots|0),n=humans.length+bots;
 if(n<MIN)return'Es braucht mindestens '+MIN+' Mitspieler (mit Bots).';if(n>MAX)return'Höchstens '+MAX+' Mitspieler.';
 room.seed=(room.seed^now)>>>0;const r=rng(room.seed);
 const used=new Set(humans.map(h=>h.name.toLowerCase()));const bn=shuf(NAMES,r).filter(x=>!used.has(x.toLowerCase()+' (bot)'));
 let list=[...humans.map(h=>({name:h.name,bot:false,pid:h.pid})),...Array.from({length:bots},(_,i)=>({name:bn[i]+' (Bot)',bot:true}))];
 const roles=shuf(rolesFor(n),r);list=shuf(list,r);
 room.players=list.map((p,i)=>({id:'p'+(i+1),name:p.name,bot:p.bot,pid:p.pid||null,alive:true,role:roles[i],out:null}));
 room.log=[];room.acc={};room.seen={};room.potions={heal:true,poison:true};room.night={};room.winner=null;room.day=0;room.pending=null;room.skip=-1;room.step=0;
 say(room,'Das Spiel beginnt. Im Dorf leben '+n+' Menschen – darunter '+roles.filter(x=>x=='wolf').length+' Werwölfe.','sys');
 enter(room,'wolves',now);return null}
export function again(room){room.phase='lobby';room.players=[];room.log=[];room.winner=null;room.day=0;room.step++;room.skip=-1}

function dur(room,ph){return TEMPO[room.settings.tempo]?.[ph==='vote'?'vote':ph]||30}
function actorsFor(room,ph){ // Menschen, auf die gewartet wird
 const a=alive(room).filter(p=>!p.bot);
 if(ph==='wolves')return a.filter(p=>p.role=='wolf');
 if(ph==='seer')return a.filter(p=>p.role=='seer');
 if(ph==='witch')return a.filter(p=>p.role=='witch');
 if(ph==='day'||ph==='vote')return a;
 if(ph==='hunter'){const h=byId(room,room.pending);return h&&!h.bot?[h]:[]}
 return[]}
export const needed=room=>room.phase=='lobby'||room.phase=='end'?[]:actorsFor(room,room.phase).map(p=>p.pid);
function enter(room,ph,now){
 room.phase=ph;room.step++;room.start=now;
 if(ph=='wolves'){room.day++;room.night={};say(room,'🌙 Nacht '+room.day+': Das Dorf schläft ein.','night')}
 if(ph=='day'){room.acc={};room.ready={}}
 if(ph=='vote')say(room,'🗳️ Abstimmung: Wer soll das Dorf verlassen?','vote');
 const humans=actorsFor(room,ph).length>0;
 room.deadline=now+1000*(humans||ph=='day'||ph=='vote'?dur(room,ph):FAKE);
 if(ph=='day'&&actorsFor(room,'day').length==0)room.deadline=now+1000*FAKE;
 // Bots verdächtigen sich am Tagesbeginn gegenseitig
 if(ph=='day'){const r=R(room,3),al=alive(room);for(const b of al.filter(p=>p.bot)){if(r()<.55){const t=pickOne(al.filter(p=>p.id!=b.id),r);if(t){room.acc[b.id]=t.id;say(room,b.name+' verdächtigt '+t.name+'.','acc')}}}}}
function kill(room,id,cause){const p=byId(room,id);if(!p||!p.alive)return;p.alive=false;p.out={d:room.day,c:cause};say(room,'☠️ '+p.name+' ist '+cause+'. '+ROLES[p.role].i+' Er oder sie war '+ROLES[p.role].n+'.','death');if(p.role=='hunter')room.pending=p.id}
function winner(room){const al=alive(room),w=al.filter(p=>p.role=='wolf').length,o=al.length-w;if(w==0)return'village';if(w>=o)return'wolves';return null}
function after(room,next,now){
 const win=winner(room);if(win){room.winner=win;room.phase='end';room.step++;say(room,win=='village'?'🎉 Das Dorf hat alle Werwölfe gefunden!':'🐺 Die Werwölfe haben das Dorf übernommen!','win');return}
 if(room.pending&&alive(room).length>0){const h=byId(room,room.pending);if(h&&!h.alive){room.back=next;enter(room,'hunter',now);return}}
 enter(room,next,now)}
const lastOf=(map,r)=>{const c={};for(const k in map)c[map[k]]=(c[map[k]]||0)+1;const top=Math.max(0,...Object.values(c));const ids=Object.keys(c).filter(k=>c[k]==top);return{c,top,ids}};

// Eine Phase abschließen. acts: {pid:{a,t}}  – wird nur aufgerufen, wenn alle geantwortet haben oder die Zeit um ist.
export function advance(room,acts,now){
 const ph=room.phase,r=R(room,1);if(ph=='lobby'||ph=='end')return false;const al=alive(room);
 if(ph=='wolves'){const wolves=al.filter(p=>p.role=='wolf'),targets=al.filter(p=>p.role!='wolf'),votes={};
  for(const w of wolves){const t=w.bot?pickOne(targets,r):acts[w.pid]?.t;if(t&&targets.some(x=>x.id==t))votes[w.id]=t}
  const{ids}=lastOf(votes,r);room.night.victim=ids.length?pickOne(ids,r):(targets.length?pickOne(targets,r).id:null);enter(room,'seer',now);return true}
 if(ph=='seer'){for(const s of al.filter(p=>p.role=='seer')){let t=s.bot?pickOne(al.filter(p=>p.id!=s.id),r)?.id:acts[s.pid]?.t;const tp=t&&al.find(p=>p.id==t&&p.id!=s.id);if(tp&&!s.bot)(room.seen[s.id]=room.seen[s.id]||[]).push({id:tp.id,wolf:tp.role=='wolf',d:room.day})}
  enter(room,'witch',now);return true}
 if(ph=='witch'){let healed=false,poison=null;const w=al.find(p=>p.role=='witch');
  if(w){let a=w.bot?null:acts[w.pid];if(w.bot){const rr=R(room,5);if(room.potions.heal&&room.night.victim&&rr()<.5)a={a:'heal'};else if(room.potions.poison&&room.day>=2&&rr()<.25)a={a:'poison',t:pickOne(al.filter(p=>p.id!=w.id),rr)?.id}}
   if(a?.a=='heal'&&room.potions.heal&&room.night.victim){healed=true;room.potions.heal=false}
   else if(a?.a=='poison'&&room.potions.poison&&al.some(p=>p.id==a.t&&p.id!=w.id)){poison=a.t;room.potions.poison=false}}
  const v=room.night.victim;let any=false;
  if(v&&!healed){kill(room,v,'in der Nacht von den Werwölfen getötet worden');any=true}
  if(poison){kill(room,poison,'vergiftet worden');any=true}
  if(!any)say(room,'☀️ Wunder: In der Nacht ist niemand gestorben.','info');
  say(room,'☀️ Tag '+room.day+': Das Dorf erwacht.','day');after(room,'day',now);return true}
 if(ph=='day'){enter(room,'vote',now);return true}
 if(ph=='vote'){const votes={},rr=R(room,9);
  for(const p of al){let t;if(p.bot){const cand=al.filter(x=>x.id!=p.id&&!(p.role=='wolf'&&x.role=='wolf'));const w=cand.map(x=>(1+3*Object.values(room.acc).filter(v=>v==x.id).length)*(p.role!='wolf'&&x.role=='wolf'?GUT:1));let s=w.reduce((a,b)=>a+b,0)*rr(),i=0;while(i<cand.length-1&&s>=w[i]){s-=w[i];i++}t=cand[i]?.id}
   else{t=acts[p.pid]?.t;if(t==p.id||!al.some(x=>x.id==t))t=null}
   if(t)votes[p.id]=t}
  const{c,top,ids}=lastOf(votes,rr);const tally=Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([id,n])=>byId(room,id).name+' '+n).join(' · ');
  if(tally)say(room,'Stimmen: '+tally,'vote');
  if(!top)say(room,'Niemand hat abgestimmt – keiner muss gehen.','vote');
  else if(ids.length>1)say(room,'Stimmengleichheit – niemand wird gerichtet.','vote');
  else kill(room,ids[0],'vom Dorf gerichtet worden');
  after(room,'wolves',now);return true}
 if(ph=='hunter'){const h=byId(room,room.pending);room.pending=null;
  if(h){let t=h.bot?pickOne(al,r)?.id:acts[h.pid]?.t;const tp=t&&al.find(p=>p.id==t);if(tp){say(room,'🏹 '+h.name+' schießt im Fallen auf '+tp.name+'.','death');kill(room,tp.id,'vom Jäger erschossen worden')}else say(room,'🏹 '+h.name+' schießt daneben.','death')}
  after(room,room.back||'wolves',now);return true}
 return false}

// Eine Aktion eines Menschen prüfen. Gibt null (ok) oder eine Fehlermeldung zurück.
export function check(room,p,a,t){
 const ph=room.phase,tp=t?byId(room,t):null,okT=tp&&tp.alive;
 if(!p.alive&&a!='say')return'Du bist ausgeschieden.';
 switch(a){
  case'wolf':return ph=='wolves'&&p.role=='wolf'?(okT&&tp.role!='wolf'?null:'Wähle ein Opfer außerhalb des Rudels.'):'Jetzt nicht möglich.';
  case'seer':return ph=='seer'&&p.role=='seer'?(okT&&tp.id!=p.id?null:'Wähle einen anderen Spieler.'):'Jetzt nicht möglich.';
  case'heal':return ph=='witch'&&p.role=='witch'&&room.potions.heal&&room.night.victim?null:'Jetzt nicht möglich.';
  case'poison':return ph=='witch'&&p.role=='witch'&&room.potions.poison?(okT&&tp.id!=p.id?null:'Wähle einen anderen Spieler.'):'Jetzt nicht möglich.';
  case'pass':return ph=='witch'&&p.role=='witch'?null:'Jetzt nicht möglich.';
  case'vote':return ph=='vote'?(okT&&tp.id!=p.id?null:'Wähle einen anderen lebenden Spieler.'):'Jetzt nicht möglich.';
  case'shoot':return ph=='hunter'&&room.pending==p.id?(okT?null:'Wähle einen lebenden Spieler.'):'Jetzt nicht möglich.';
  case'ready':return ph=='day'?null:'Jetzt nicht möglich.';
  case'accuse':return ph=='day'?(okT&&tp.id!=p.id?null:'Wähle einen anderen lebenden Spieler.'):'Jetzt nicht möglich.';
  case'say':return room.settings.chat&&(ph=='day'||ph=='vote')&&p.alive?null:room.settings.chat?'Zum Reden musst du leben, und es muss Tag sein.':'Der Chat ist ausgeschaltet.';
 }return'Unbekannte Aktion.'}
export const CORE=new Set(['wolf','seer','heal','poison','pass','vote','shoot','ready']);

// Sicht für einen Betrachter (pid) oder die Spielleitung
export function view(room,pid,now,humansInLobby=[]){
 const isHost=room.host.pid==pid,me=room.players.find(p=>p.pid&&p.pid==pid)||null,mod=isHost&&!room.host.plays&&room.phase!='lobby';
 const reveal=room.phase=='end'||mod;
 const wolfMate=p=>me&&me.role=='wolf'&&p.role=='wolf';
 const players=room.phase=='lobby'?[...humansInLobby.map((h,i)=>({id:'h'+i,name:h.name,bot:false,alive:true,me:h.pid==pid,host:h.pid==room.host.pid})),...Array.from({length:room.bots},(_,i)=>({id:'b'+i,name:'Bot '+(i+1),bot:true,alive:true}))]
  :room.players.map(p=>({id:p.id,name:p.name,bot:p.bot,alive:p.alive,me:!!me&&p.id==me.id,out:p.out,host:p.pid&&p.pid==room.host.pid,role:(!p.alive||reveal||p.id==me?.id||wolfMate(p))?p.role:undefined}));
 const v={code:room.code,phase:room.phase,step:room.step,day:room.day,left:Math.max(0,room.deadline-now),total:Math.max(1,room.deadline-room.start),settings:room.settings,isHost,mod,hostPlays:room.host.plays,players,winner:room.winner,
  log:room.log.slice(-60),chat:room.settings.chat?room.chat.slice(-40):[],me:me?{id:me.id,role:me.role,alive:me.alive}:null,now};
 if(room.phase=='lobby')v.bots=room.bots;
 if(me&&me.alive||mod){const ph=room.phase,pr=[];
  if(me){if(ph=='wolves'&&me.role=='wolf')v.prompt={a:'wolf',text:'Wählt gemeinsam euer Opfer.',targets:room.players.filter(p=>p.alive&&p.role!='wolf').map(p=>p.id)};
   if(ph=='seer'&&me.role=='seer')v.prompt={a:'seer',text:'Wen willst du heute Nacht prüfen?',targets:room.players.filter(p=>p.alive&&p.id!=me.id).map(p=>p.id)};
   if(ph=='witch'&&me.role=='witch'){const vi=room.night.victim&&byId(room,room.night.victim);v.prompt={a:'witch',text:vi?'Die Werwölfe haben '+vi.name+' angegriffen.':'Heute Nacht ist niemand angegriffen worden.',victim:vi?.id,heal:room.potions.heal&&!!vi,poison:room.potions.poison,targets:room.players.filter(p=>p.alive&&p.id!=me.id).map(p=>p.id)}}
   if(ph=='day')v.prompt={a:'day',text:'Besprecht, wer ein Werwolf sein könnte.',targets:room.players.filter(p=>p.alive&&p.id!=me.id).map(p=>p.id)};
   if(ph=='vote')v.prompt={a:'vote',text:'Wähle, wer das Dorf verlassen soll.',targets:room.players.filter(p=>p.alive&&p.id!=me.id).map(p=>p.id)};}
  if(me&&ph=='hunter'&&room.pending==me.id)v.prompt={a:'shoot',text:'Du bist gestorben, aber dein letzter Schuss wartet!',targets:room.players.filter(p=>p.alive).map(p=>p.id)};
  if(me&&room.phase=='hunter'&&!me.alive&&room.pending==me.id)v.prompt={a:'shoot',text:'Du bist gestorben, aber dein letzter Schuss wartet!',targets:room.players.filter(p=>p.alive).map(p=>p.id)};
  if(me?.role=='seer')v.seen=(room.seen[me.id]||[]);
 }else if(me&&!me.alive&&room.phase=='hunter'&&room.pending==me.id)v.prompt={a:'shoot',text:'Du bist gestorben, aber dein letzter Schuss wartet!',targets:room.players.filter(p=>p.alive).map(p=>p.id)};
 if(me?.role=='seer')v.seen=room.seen[me.id]||[];
 if(room.phase=='day'&&me)v.myAcc=room.acc[me.id]||null;
 if(mod){v.potions=room.potions;v.victim=room.night.victim||null}
 return v}
