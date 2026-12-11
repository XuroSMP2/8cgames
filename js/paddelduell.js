const c=document.getElementById('c'),g=c.getContext('2d'),info=document.getElementById('info');
let me=160,ai=160,x,y,vx,vy,a=0,z=0;
function serve(d){x=300;y=200;vx=d*5;vy=Math.random()*6-3}serve(1);
c.onpointermove=e=>{const r=c.getBoundingClientRect();me=Math.max(0,Math.min(320,(e.clientY-r.top)*400/r.height-40))};
c.onclick=()=>{if(a>=7||z>=7){a=z=0;serve(1)}};
function bounce(py){vx=-vx*1.05;vx=Math.max(-11,Math.min(11,vx));vy=(y-py-40)/8}
function loop(){if(a<7&&z<7){x+=vx;y+=vy;if(y<6||y>394){vy=-vy;y=Math.max(6,Math.min(394,y))}
 ai+=Math.max(-4,Math.min(4,y-40-ai));ai=Math.max(0,Math.min(320,ai));
 if(vx<0&&x<26&&x>10&&y>me-6&&y<me+86){x=26;bounce(me)}if(vx>0&&x>574&&x<590&&y>ai-6&&y<ai+86){x=574;bounce(ai)}
 if(x<0){z++;serve(1)}if(x>600){a++;serve(-1)}}
 g.clearRect(0,0,600,400);g.fillStyle='#fff';g.fillRect(10,me,10,80);g.fillRect(580,ai,10,80);g.fillRect(x-6,y-6,12,12);
 for(let i=0;i<400;i+=24)g.fillRect(299,i,2,12);
 info.textContent=a+' : '+z+(a>=7?' — Gewonnen!':z>=7?' — Verloren':'');requestAnimationFrame(loop)}loop();
