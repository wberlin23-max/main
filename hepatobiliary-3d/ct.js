/* Schematic CT slice, enhancement curve and the play-through-time lab */
{
const HB=window.HB,$=s=>document.querySelector(s),HU=HB.HU,BP=HB.BP,TAU=Math.PI*2;
const KT=[0,14,35,70,180,240];
// value at time t (s) from four keyframes: unenhanced, arterial 35 s, portal venous 70 s, delayed 180 s
const at=(a,t,hold)=>{const v=[a[0],a[0],a[1],a[2],a[3],hold?a[3]:a[3]-(a[3]-a[0])*0.2];if(t<=0)return v[0];for(let i=1;i<6;i++)if(t<=KT[i]){const k=(t-KT[i-1])/(KT[i]-KT[i-1]),s=k*k*(3-2*k);return v[i-1]+(v[i]-v[i-1])*s;}return v[5];};
const LV=[[-0.86,-0.05],[-0.82,-0.38],[-0.62,-0.6],[-0.3,-0.67],[0,-0.61],[0.22,-0.51],[0.42,-0.39],[0.44,-0.31],[0.2,-0.27],[0,-0.2],[-0.08,0],[-0.12,0.18],[-0.28,0.36],[-0.55,0.42],[-0.78,0.25]];
const DL=[[[-0.3,-0.05],[-0.5,-0.18],[-0.7,-0.3]],[[-0.3,-0.05],[-0.55,0.04],[-0.74,0.1]],[[-0.3,-0.05],[-0.43,0.19],[-0.56,0.3]],[[-0.3,-0.05],[-0.12,-0.24],[0.04,-0.42]],[[-0.12,-0.24],[0.12,-0.33],[0.3,-0.36]]];
const MOT=[[-0.78,-0.2,0.13],[-0.7,0.15,0.13],[-0.55,-0.52,0.12],[-0.25,-0.6,0.11],[0.05,-0.52,0.1],[0.3,-0.37,0.08],[-0.58,0.33,0.11],[-0.8,0.02,0.1],[-0.45,-0.36,0.08]];
const fit=(cv,w,h)=>{const d=Math.min(window.devicePixelRatio||1,2),pw=Math.round(w*d),ph=Math.round(h*d);if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph;cv.style.height=h+'px';}const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);return x;};

function slice(cv,t,c){
 const w=cv.clientWidth||200,h=Math.round(w*0.74),x=fit(cv,w,h);
 const A=a=>at(a,t),k=Math.min(w/2.04,h/1.42),cx=w/2,cy=h/2+k*0.02,X=u=>cx+u*k,Y=v=>cy+v*k;
 const g=(hu,a=1)=>{const v=Math.round(Math.max(0,Math.min(1,(hu+150)/400))*255);return `rgba(${v},${v},${v},${a})`;};
 const E=(u,v,rx,ry,hu,r=0)=>{x.beginPath();x.ellipse(X(u),Y(v),Math.max(0.1,rx*k),Math.max(0.1,ry*k),r,0,TAU);x.fillStyle=g(hu);x.fill();};
 const D=(u,v,r,hu)=>E(u,v,r,r,hu);
 const soft=(u,v,r,hu,a)=>{const gr=x.createRadialGradient(X(u),Y(v),0,X(u),Y(v),r*k);gr.addColorStop(0,g(hu,a));gr.addColorStop(1,g(hu,0));x.fillStyle=gr;x.beginPath();x.arc(X(u),Y(v),r*k,0,TAU);x.fill();};
 const line=(q,wd,hu)=>{x.beginPath();x.moveTo(X(q[0][0]),Y(q[0][1]));for(let i=1;i<q.length;i++)x.lineTo(X(q[i][0]),Y(q[i][1]));x.lineWidth=wd*k;x.strokeStyle=g(hu);x.lineCap='round';x.lineJoin='round';x.stroke();};
 const lh=A(c.liver||HU.liver),sp=c.spleen||1,ao=A(HU.aorta);
 x.fillStyle='#000';x.fillRect(0,0,w,h);
 E(0,0.02,0.98,0.66,-100);E(0,0.02,0.92,0.6,55);E(0,0.02,0.88,0.56,-92);
 E(-0.2,0.5,0.15,0.09,55);E(0.2,0.5,0.15,0.09,55);
 D(0,0.4,0.12,650);D(0,0.4,0.095,230);
 x.beginPath();x.moveTo(X(-0.05),Y(0.5));x.lineTo(X(0.05),Y(0.5));x.lineTo(X(0.025),Y(0.62));x.lineTo(X(-0.025),Y(0.62));x.closePath();x.fillStyle=g(600);x.fill();
 let pts=LV.map(p=>p.slice());
 if(c.cir)pts=pts.map(([u,v])=>[u<-0.3?-0.3+(u+0.3)*0.86:u,v]);
 if(c.cau)pts=pts.map(([u,v])=>(u>-0.2&&u<0&&v>-0.1&&v<0.25)?[u+0.09,v]:[u,v]);
 if(c.cir){const q=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],nx=b[1]-a[1],ny=a[0]-b[0],L=Math.hypot(nx,ny)||1;for(let j=0;j<4;j++){const s=j/4,o=j%2?0.022:-0.004;q.push([a[0]+(b[0]-a[0])*s+nx/L*o,a[1]+(b[1]-a[1])*s+ny/L*o]);}}pts=q;}
 const path=sc=>{const q=pts.map(([u,v])=>[-0.35+(u+0.35)*sc,-0.12+(v+0.12)*sc]),P2=new Path2D(),n=q.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let s=m(q[n-1],q[0]);P2.moveTo(X(s[0]),Y(s[1]));for(let i=0;i<n;i++){const p=q[i],r=m(p,q[(i+1)%n]);P2.quadraticCurveTo(X(p[0]),Y(p[1]),X(r[0]),Y(r[1]));}P2.closePath();return P2;};
 const lp=path(1);
 if(c.asc){x.fillStyle=g(8);x.fill(path(1.1));E(0.64,0.2,0.16*sp+0.05,0.25*sp+0.05,8,0.5);}
 x.fillStyle=g(lh);x.fill(lp);
 x.save();x.clip(lp);
 if(c.mot){const dp=A([-6,-35,-28,12]),dc=A([0,10,8,-10]);MOT.forEach(([u,v,r])=>soft(u,v,r,lh+dp,0.95));soft(-0.22,0.05,0.3,lh+dc,0.9);}
 const gb=c.gb||{},bl=A([0,1,0.2,0]);
 if(gb.blush&&bl>0.03)soft(-0.38,-0.42,0.32,lh+40*bl,0.85);
 if(c.collar){DL.forEach(q=>line(q,0.06,22));E(-0.28,0.02,0.1,0.08,22);}
 const pv=A(c.pv||HU.pv);
 DL.forEach(q=>line(q.map(([u,v])=>[u+0.018,v+0.018]),0.022,pv));
 E(-0.28,0.02,0.07,0.05,pv);
 D(-0.2,-0.03,0.014,ao);
 if(c.duct==='dil'){DL.forEach(q=>line(q.map(([u,v])=>[u-0.02,v-0.02]),0.036,8));D(-0.33,-0.07,0.036,8);}
 else if(c.duct==='bead'){DL.forEach(q=>{let n=0;for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),s=Math.ceil(L/0.022);for(let j=0;j<s;j++,n++){const f=j/s;D(a[0]-0.02+(b[0]-a[0])*f,a[1]-0.02+(b[1]-a[1])*f,n%4<1?0.024:0.008,8);}}});}
 else D(-0.33,-0.07,0.014,8);
 (c.les||[]).forEach(L=>{const {u,v,r}=L;
  if(L.t==='solid'){if(L.irr){x.beginPath();for(let i=0;i<=16;i++){const a=i/16*TAU,rr=r*(1+0.18*Math.sin(i*2.7)),px=X(u+Math.cos(a)*rr),py=Y(v+Math.sin(a)*rr);if(i)x.lineTo(px,py);else x.moveTo(px,py);}x.fillStyle=g(A(L.hu));x.fill();}else D(u,v,r,A(L.hu));}
  else if(L.t==='cap'){D(u,v,r+0.014,A(L.cap));D(u,v,r,A(L.hu));}
  else if(L.t==='rim'){D(u,v,r,A(L.rim));D(u,v,r*0.66,A(L.hu));}
  else if(L.t==='scar'){D(u,v,r,A(L.hu));const sv=A(L.scar);x.strokeStyle=g(sv);x.lineWidth=k*0.014;x.lineCap='round';for(let i=0;i<6;i++){const a=i/6*TAU+0.3;x.beginPath();x.moveTo(X(u),Y(v));x.lineTo(X(u+Math.cos(a)*r*0.62),Y(v+Math.sin(a)*r*0.62));x.stroke();}D(u,v,r*0.2,sv);}
  else if(L.t==='hem'){const f=at([0,0.25,0.6,1],t,1),bp=A(BP);D(u,v,r,40);if(f>=0.98)D(u,v,r,bp);else if(f>0.01){x.save();x.beginPath();x.arc(X(u),Y(v),r*k,0,TAU);x.clip();for(let i=0;i<8;i++){const a=i/8*TAU+0.4,rr=r*(0.9-0.4*f);D(u+Math.cos(a)*rr,v+Math.sin(a)*rr,r*(0.13+0.34*f)*(i%2?0.8:1),bp);}x.restore();}}
  else if(L.t==='abs'){const O=[[0,0,1],[0.085,0.05,0.72],[-0.06,0.08,0.66],[0.04,-0.085,0.6]],e=A([50,58,85,80]),wl=A([40,110,125,115]),pu=A([15,15,18,18]);O.forEach(([a,b,s])=>D(u+a,v+b,r*s*1.35,e));O.forEach(([a,b,s])=>D(u+a,v+b,r*s,wl));O.forEach(([a,b,s])=>D(u+a,v+b,r*s*0.66,pu));}
 });
 x.restore();
 const gs=gb.s||1,gu=-0.38,gv=-0.42,rx=0.08*gs,ry=0.115*gs,ro=0.35,gw=A(HU.gbw);
 if(gb.fluid){E(gu,gv,rx+0.06,ry+0.06,10,ro);x.strokeStyle=g(-20);x.lineWidth=Math.max(1,k*0.006);for(let i=0;i<7;i++){const a=-2.6+i*0.35;x.beginPath();x.moveTo(X(gu+Math.cos(a)*(rx+0.06)),Y(gv+Math.sin(a)*(ry+0.06)));x.lineTo(X(gu+Math.cos(a)*(rx+0.14)),Y(gv+Math.sin(a)*(ry+0.13)));x.stroke();}}
 if(gb.wall==='thick')E(gu,gv,rx+0.032,ry+0.032,A([40,115,125,105]),ro);
 else if(gb.wall==='edema'){E(gu,gv,rx+0.04,ry+0.04,gw,ro);E(gu,gv,rx+0.026,ry+0.026,18,ro);E(gu,gv,rx+0.01,ry+0.01,gw,ro);}
 else E(gu,gv,rx+0.01,ry+0.01,gw,ro);
 E(gu,gv,rx,ry,8,ro);
 if(gb.stones)[[0.015,0.6],[-0.03,0.45],[0.04,0.36]].forEach(([a,b])=>D(gu+a,gv+ry*b,0.026,420));
 if(gb.neck)D(gu+0.03,gv+ry*0.68,0.03,320);
 E(-0.14,0.22,0.085,0.06,A(HU.ivc));D(0.1,0.27,0.062,ao);
 E(0.64,0.2,0.16*sp,0.25*sp,A(HU.spleen),0.5);
 E(0.5,-0.1,0.19,0.14,45,-0.3);E(0.5,-0.1,0.16,0.115,15,-0.3);E(0.5,-0.17,0.12,0.05,-1000,-0.3);
 x.fillStyle='#8a8a8a';x.font='600 13px Archivo,system-ui,sans-serif';x.textBaseline='top';x.textAlign='left';x.fillText('R',8,8);x.textAlign='right';x.fillText('L',w-8,8);x.textAlign='left';
}

/* enhancement over time */
const series=c=>{const s=[['Aorta',HU.aorta,'#ee6f63',2],['Portal vein',c.pv||HU.pv,'#a79df5',2],['Liver',c.liver||HU.liver,'#ece7e1',3]];(c.roi||[]).forEach((r,i)=>s.push([r[0],r[1],i?'#74d3c2':'#c6d45c',3]));return s;};
function chart(cv,t,c){
 const w=cv.clientWidth||300,h=Math.max(210,Math.min(290,Math.round(w*0.52))),x=fit(cv,w,h);x.clearRect(0,0,w,h);
 const L=36,Rr=Math.min(150,w*0.34),Tp=12,B=26,pw=w-L-Rr,ph=h-Tp-B,X=s=>L+s/240*pw,Y=v=>Tp+(1-(Math.max(-20,Math.min(300,v))+20)/320)*ph;
 x.font='13px Archivo,system-ui,sans-serif';x.textBaseline='middle';x.lineWidth=1;
 [0,100,200,300].forEach(v=>{x.strokeStyle='#22282b';x.beginPath();x.moveTo(L,Y(v));x.lineTo(L+pw,Y(v));x.stroke();x.fillStyle='#a49c94';x.textAlign='right';x.fillText(v,L-6,Y(v));});
 x.textAlign='center';[[35,'35 s'],[70,'70 s'],[180,'3 min']].forEach(([s,n])=>{x.strokeStyle='#3d4549';x.setLineDash([4,4]);x.beginPath();x.moveTo(X(s),Tp);x.lineTo(X(s),Tp+ph);x.stroke();x.setLineDash([]);x.fillStyle='#a49c94';x.fillText(n,X(s),h-10);});
 const S=series(c);
 S.forEach(([n,a,col,lw])=>{x.beginPath();for(let s=0;s<=240;s+=2){const px=X(s),py=Y(at(a,s));if(s)x.lineTo(px,py);else x.moveTo(px,py);}x.strokeStyle=col;x.lineWidth=lw;x.lineJoin='round';x.stroke();});
 const px=X(t);x.strokeStyle='rgba(236,231,225,.9)';x.lineWidth=1.5;x.beginPath();x.moveTo(px,Tp);x.lineTo(px,Tp+ph);x.stroke();
 const lab=S.map(([n,a,col])=>{const v=at(a,t);x.beginPath();x.arc(px,Y(v),4.5,0,TAU);x.fillStyle=col;x.fill();return {n,v,col,y:Y(at(a,240))};}).sort((a,b)=>a.y-b.y);
 for(let i=1;i<lab.length;i++)if(lab[i].y-lab[i-1].y<17)lab[i].y=lab[i-1].y+17;
 const over=lab.length?lab[lab.length-1].y-(Tp+ph):0;if(over>0)lab.forEach(l=>{l.y-=over;});
 x.font='600 13px Archivo,system-ui,sans-serif';x.textAlign='left';lab.forEach(l=>{x.fillStyle=l.col;x.fillText(l.n+' '+Math.round(l.v),L+pw+8,l.y);});
}

/* lab wiring */
const TH=[[0,'Unenhanced','No contrast'],[35,'Arterial','About 35 s'],[70,'Portal venous','About 70 s'],[180,'Delayed','3–5 min']];
$('#phases').innerHTML=TH.map(([s,a,b],i)=>`<button class="th" data-t="${s}" aria-pressed="false"><canvas id="ct${i}" role="img" aria-label="${a} phase, schematic CT slice"></canvas><b>${a}</b><span>${b}</span><span class="roi" id="roi${i}"></span></button>`).join('');
const big=$('#ctb'),cur=$('#curve'),tm=$('#tm'),play=$('#play'),tl=$('#tl');
let c={},t=70,on=false,last=0,vis=false,mid=false;
const phase=s=>s<14?'before contrast arrives':s<50?'arterial phase':s<120?'portal venous phase':'delayed phase';
const paint=()=>{slice(big,t,c);chart(cur,t,c);tm.value=Math.round(t);tl.textContent=Math.round(t)+' s · '+phase(t);document.querySelectorAll('.th').forEach(b=>b.setAttribute('aria-pressed',String(Math.abs(+b.dataset.t-t)<1)));};
const thumbs=()=>{const r=[['Liver',c.liver||HU.liver],...(c.roi||[])];TH.forEach(([s],i)=>{slice($('#ct'+i),s,c);$('#roi'+i).textContent=r.map(([n,a])=>n+' '+a[i]).join(' · ')+' HU';});};
const stop=()=>{on=false;play.textContent=t>=239?'Replay injection':'Play injection';};
const tick=now=>{if(!on)return;const dt=Math.min(0.05,(now-last)/1000);last=now;t=Math.min(240,t+dt*20);paint();if(t>=240||!vis)stop();else requestAnimationFrame(tick);};
play.addEventListener('click',()=>{if(on){stop();mid=true;return;}if(!mid||t>=239)t=0;mid=false;on=true;play.textContent='Pause';last=performance.now();requestAnimationFrame(tick);});
tm.addEventListener('input',()=>{t=+tm.value;mid=true;if(on)stop();else play.textContent='Play injection';paint();});
$('#phases').addEventListener('click',e=>{const b=e.target.closest('.th');if(!b)return;t=+b.dataset.t;mid=true;if(on)stop();else play.textContent='Play injection';paint();});
const roL=new ResizeObserver(()=>{paint();thumbs();});roL.observe($('#labgrid'));
const ioL=new IntersectionObserver(es=>{vis=es[0].isIntersecting;});ioL.observe(big);
HB.at=at;
HB.lab={set(p){c=p.c||{};if(on)stop();mid=false;t=70;play.textContent='Play injection';paint();thumbs();}};
}
