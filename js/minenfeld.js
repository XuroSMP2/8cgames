const box=$('b'),L=[[9,10],[12,24],[16,45]];let n,mines,cells,over,first,flagMode=false,time=0,timer,lv=0;
const near=i=>{const x=i%n,y=i/n|0,r=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const X=x+a,Y=y+b;if((a||b)&&X>=0&&X<n&&Y>=0&&Y<n)r.push(Y*n+X)}return r};
const hud=()=>stat([['💣',mines-cells.filter(c=>c.flag).length],['⏱',time+' s'],['Bestzeit',best('mine'+lv,undefined,true)]]);
const NUM=['','#7cb8ff','#6ee79a','#ff8a8a','#c79bff','#ffb86b','#6ee7e0','#fff','#bbb'];
function reset(){lv=+$('level').value;[n,mines]=L[lv];clearInterval(timer);time=0;over=false;first=true;box.innerHTML='';
 const size=Math.max(26,Math.min(n>12?30:n>9?34:38,Math.floor((innerWidth-48)/n)-3));box.style.gridTemplateColumns=`repeat(${n},${size}px)`;
 cells=Array.from({length:n*n},(_,i)=>{const el=document.createElement('button');el.style.cssText=`width:${size}px;height:${size}px;margin:0;padding:0;font-weight:700;border-radius:6px`;box.appendChild(el);
  el.onclick=()=>click(i);el.oncontextmenu=e=>{e.preventDefault();toggle(i)};return{el,mine:false,open:false,flag:false}});hud()}
function toggle(i){const c=cells[i];if(over||c.open)return;c.flag=!c.flag;c.el.textContent=c.flag?'🚩':'';sfx('move');hud()}
function end(won){over=true;clearInterval(timer);cells.forEach(c=>{if(c.mine)c.el.textContent=won?'🚩':'💣'});sfx(won?'win':'bad');if(won)best('mine'+lv,time,true);hud();
 setTimeout(()=>{if(over)overlay(won?'Gewonnen!':'Boom!',won?'Zeit: '+time+' s':'Da war eine Mine','Neues Spiel',reset)},700)}
function open(i){const c=cells[i];if(over||c.open||c.flag)return;
 if(first){first=false;const safe=[i,...near(i)];let k=0;while(k<mines){const j=Math.random()*n*n|0;if(!cells[j].mine&&!safe.includes(j)){cells[j].mine=true;k++}}timer=setInterval(()=>{time++;hud()},1000)}
 c.open=true;c.el.style.background='#0d1022';
 if(c.mine){c.el.style.background='#b3263a';end(false);return}
 const k=near(i).filter(j=>cells[j].mine).length;c.el.textContent=k||'';c.el.style.color=NUM[k];if(!k)near(i).forEach(open)}
function click(i){const c=cells[i];if(over)return;
 if(c.open){const nb=near(i);if(+c.el.textContent&&nb.filter(j=>cells[j].flag).length==+c.el.textContent)nb.forEach(open)}
 else if(flagMode){toggle(i);return}else{open(i);if(!over)sfx('move')}
 if(!over&&cells.filter(q=>q.open).length==n*n-mines)end(true);hud()}
$('flag').onclick=()=>{flagMode=!flagMode;$('flag').classList.toggle('on',flagMode)};
$('new').onclick=()=>{hide();reset()};$('level').onchange=e=>{e.target.blur();hide();reset()};
reset();
