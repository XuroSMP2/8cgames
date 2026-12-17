// Schach-Bot: Negamax mit Alpha-Beta, Ruhesuche und Zugsortierung. Läuft in einem Web Worker.
import*as R from '../shared/rules.mjs';
const V={p:100,n:320,b:335,r:510,q:950,k:0};
const LEVEL={1:{d:1,rand:.4,ms:200},2:{d:2,rand:.12,ms:600,top:25},3:{d:4,ms:1800},4:{d:7,ms:3000}};
let deadline=0,nodes=0;
function ev(s){let sc=0,wb=0,bb=0,pcs=0;
 for(let i=0;i<64;i++){const p=s.b[i];if(!p)continue;const w=p===p.toUpperCase(),lp=p.toLowerCase(),r=i>>3,c=i&7,rr=w?7-r:r,cd=Math.abs(c-3.5)+Math.abs(rr-3.5)*.0+Math.abs(r-3.5);
  let v=V[lp];if(lp!='k')pcs++;
  if(lp=='p'){v+=rr*7+(rr>=5?rr*6:0)-Math.abs(c-3.5)*(rr<4?4:0)}
  else if(lp=='n')v+=24-cd*7;else if(lp=='b')v+=16-cd*4;
  else if(lp=='r')v+=rr==6?18:0;else if(lp=='q')v+=6-cd;
  else if(lp=='k'){v+=pcs>999?0:0}
  sc+=w?v:-v}
 // König: früh sicher (Grundreihe/Rochade), spät aktiv
 const eg=(()=>{let m=0;for(const p of s.b)if(p&&'qrbn'.includes(p.toLowerCase()))m+=V[p.toLowerCase()];return m<1500})();
 for(const w of[true,false]){const k=s.b.indexOf(w?'K':'k'),r=k>>3,c=k&7,rr=w?7-r:r;let v=eg?-(Math.abs(c-3.5)+Math.abs(r-3.5))*8:-rr*14-(c>=2&&c<=5?18:0);sc+=w?v:-v}
 return s.t=='w'?sc:-sc}
const order=(s,ms)=>ms.map(m=>{let o=0;const t=s.b[m.to];if(t)o=10*V[t.toLowerCase()]-V[s.b[m.from].toLowerCase()]/10+1000;if(m.promo)o+=900;return[o+(m.to==27||m.to==28||m.to==35||m.to==36?4:0),m]}).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
const STOP={};
function q(s,a,b,d){nodes++;if((nodes&1023)==0&&Date.now()>deadline)throw STOP;
 const st=ev(s);if(d==0)return st;if(st>=b)return st;if(st>a)a=st;
 for(const m of order(s,R.legal(s).filter(m=>s.b[m.to]||m.promo))){const n=R.apply(s,m);const v=-q(n,-b,-a,d-1);if(v>=b)return v;if(v>a)a=v}return a}
function nm(s,d,a,b,ply){nodes++;if((nodes&1023)==0&&Date.now()>deadline)throw STOP;
 if(s.h>=100)return 0;const chk=R.inCheck(s);if(chk)d++;if(d<=0)return q(s,a,b,4);
 const ms=R.legal(s);if(!ms.length)return chk?-30000+ply:0;
 let best=-Infinity;for(const m of order(s,ms)){const v=-nm(R.apply(s,m),d-1,-b,-a,ply+1);if(v>best)best=v;if(v>a)a=v;if(a>=b)break}return best}
function search(fen,lv,seen){const cfg=LEVEL[lv]||LEVEL[2],s=R.parse(fen),ms=R.legal(s);if(!ms.length)return null;if(ms.length==1)return ms[0];
 if(Math.random()<(cfg.rand||0))return ms[Math.random()*ms.length|0];
 deadline=Date.now()+cfg.ms;nodes=0;let best=null,bestMs=order(s,ms),scores=null;
 const rep=m=>seen.filter(k=>k==R.key(R.apply(s,m))).length;
 for(let d=1;d<=cfg.d;d++){try{const sc=[];let bs=-Infinity,bm=null,a=-Infinity;
   for(const m of bestMs){const v=-nm(R.apply(s,m),d-1,-Infinity,cfg.top?Infinity:-a,1)-(rep(m)?40:0);sc.push([v,m]);if(v>bs){bs=v;bm=m}if(!cfg.top&&v>a)a=v}
   best=bm;scores=sc;bestMs=sc.slice().sort((x,y)=>y[0]-x[0]).map(x=>x[1]);if(bs>29000)break}catch(e){if(e!==STOP)throw e;break}}
 if(cfg.top&&scores){const top=Math.max(...scores.map(x=>x[0])),good=scores.filter(x=>x[0]>=top-cfg.top);return good[Math.random()*good.length|0][1]}
 return best||ms[0]}
self.onmessage=e=>{const{fen,level,seen,id}=e.data;const m=search(fen,level,seen||[]);self.postMessage({id,move:m})};
