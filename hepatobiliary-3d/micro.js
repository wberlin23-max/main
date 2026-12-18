/* Microscope view: animated tissue-level scenes on a 2D canvas (virtual 1000 x 545) */
{
const HB=window.HB,$=s=>document.querySelector(s),TAU=Math.PI*2;
const cv=$('#mc'),W=1000,H=545,FONT='600 20.5px Archivo,system-ui,sans-serif';
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const st=document.createElement('canvas');
let cur=null,parts=[],anims=[],labs=[],vis=false,raf=0,last=0,K=1,seed=1;
const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const R=(a,b)=>a+(b-a)*rnd();
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const css=(a,o)=>`rgba(${Math.round(a[0])},${Math.round(a[1])},${Math.round(a[2])},${o===undefined?1:o})`;
const BG='#0d1012',ACC='#c6d45c';

/* drawing helpers */
const circ=(g,x,y,r,f,s,lw)=>{g.beginPath();g.arc(x,y,Math.max(0.1,r),0,TAU);if(f){g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=lw||2;g.stroke();}};
const ell=(g,x,y,rx,ry,ro,f,s,lw)=>{g.beginPath();g.ellipse(x,y,rx,ry,ro||0,0,TAU);if(f){g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=lw||2;g.stroke();}};
const rr=(g,x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
const line=(g,q,w,c,dash)=>{g.beginPath();g.moveTo(q[0][0],q[0][1]);for(let i=1;i<q.length;i++)g.lineTo(q[i][0],q[i][1]);g.lineWidth=w;g.strokeStyle=c;g.lineCap='round';g.lineJoin='round';g.setLineDash(dash||[]);g.stroke();g.setLineDash([]);};
const area=(g,q,f,s,lw)=>{g.beginPath();g.moveTo(q[0][0],q[0][1]);for(let i=1;i<q.length;i++)g.lineTo(q[i][0],q[i][1]);g.closePath();if(f){g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=lw||2;g.lineJoin='round';g.stroke();}};
const smooth=(q,k=8)=>{const o=[],n=q.length-1;for(let i=0;i<n;i++){const a=q[Math.max(0,i-1)],b=q[i],c=q[i+1],d=q[Math.min(n,i+2)];for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t;o.push([0,1].map(m=>0.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t2+(3*b[m]-a[m]-3*c[m]+d[m])*t3)));}}o.push(q[n]);return o;};
const bez=(a,b,c,d,n)=>{const o=[];for(let i=0;i<n;i++){const t=i/n,u=1-t;o.push([0,1].map(m=>u*u*u*a[m]+3*u*u*t*b[m]+3*u*t*t*c[m]+t*t*t*d[m]));}return o;};
const ring=(x,y,r,n,j)=>{const o=[];for(let i=0;i<=n;i++){const a=i/n*TAU,f=1+(j?j*Math.sin(i*2.7+x):0);o.push([x+Math.cos(a)*r*f,y+Math.sin(a)*r*f]);}return o;};
const vessel=(g,q,wo,wi,cw,cl)=>{line(g,q,wo,cw);line(g,q,wi,cl);};
const text=(g,t,x,y,al,c)=>{g.font=FONT;g.textAlign=al||'center';g.textBaseline='middle';g.lineWidth=5;g.lineJoin='round';g.strokeStyle='rgba(8,9,10,.85)';g.strokeText(t,x,y);g.fillStyle=c||'#e6dfd8';g.fillText(t,x,y);};
const stone=(g,x,y,r)=>{const q=[];for(let i=0;i<8;i++){const a=i/8*TAU+x,f=0.86+0.2*((i*37+Math.round(x))%5)/5;q.push([x+Math.cos(a)*r*f,y+Math.sin(a)*r*f]);}area(g,q,'#e7c96d','#8a6d1f',2);area(g,q.map(p=>[x+(p[0]-x)*0.58,y+(p[1]-y)*0.58]),'#f3dea0');circ(g,x,y,r*0.16,'#b9973c');};

/* particles */
function addFlow(q,v,n,col,r,o){
 o=o||{};const L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));
 const f={q,L,len:L[L.length-1]||1,v,c0:hx(col),c1:o.to?hx(o.to):null,r,lane:o.lane||0,stag:o.stag,a:o.span?o.span[0]:0,b:o.span?o.span[1]:1,sh:o.sh};
 for(let i=0;i<n;i++)parts.push({f,d:(i+rnd())/n,off:R(-1,1),ph:R(0,TAU),k:0});
}
function addDots(list,col,r,o){o=o||{};const f={fix:1,c0:hx(col),r,sh:o.sh,jig:o.jig===undefined?1.5:o.jig};list.forEach(p=>parts.push({f,x:p[0],y:p[1],ph:R(0,TAU)}));}
function drawParts(x,t,dt){
 for(let i=0;i<parts.length;i++){
  const p=parts[i],f=p.f;let px,py,al=1,c=f.c0;
  if(f.fix){px=p.x+Math.sin(t*2.3+p.ph)*f.jig;py=p.y+Math.cos(t*1.9+p.ph*1.7)*f.jig;}
  else{
   if(!f.stag){p.d+=dt*f.v/(f.len*(f.b-f.a));if(p.d>1)p.d-=1;al=Math.min(1,p.d*12,(1-p.d)*12);}
   const fr=f.a+(f.b-f.a)*p.d,s=fr*f.len,L=f.L;let k=p.k;if(L[k]>s)k=0;while(k<L.length-2&&L[k+1]<s)k++;p.k=k;
   const A=f.q[k],B=f.q[k+1],sl=(L[k+1]-L[k])||1,w=(s-L[k])/sl,nx=-(B[1]-A[1])/sl,ny=(B[0]-A[0])/sl;
   const ln=(typeof f.lane==='function'?f.lane(fr):f.lane)*p.off+Math.sin(t*1.6+p.ph)*1.3;
   px=A[0]+(B[0]-A[0])*w+nx*ln;py=A[1]+(B[1]-A[1])*w+ny*ln;
   if(f.stag){px+=Math.sin(t*2.6+p.ph)*1.6;py+=Math.cos(t*2.1+p.ph*1.3)*1.6;}
   if(f.c1)c=mx(f.c0,f.c1,fr);
  }
  x.fillStyle=css(c,al);
  if(f.sh==='x'){x.save();x.translate(px,py);x.rotate(p.ph+t*0.4);x.fillRect(-f.r,-f.r,f.r*2,f.r*2);x.restore();}
  else{x.beginPath();x.arc(px,py,f.r,0,TAU);x.fill();}
 }
}

/* labels: pill with an optional leader line; o.hi = accent (the abnormal thing) */
const lab=(t,x,y,to,hi)=>labs.push({t,x,y,to,hi});
function drawLabs(x){
 x.font=FONT;x.textBaseline='middle';x.textAlign='center';
 labs.forEach(l=>{
  if(!l.w)l.w=x.measureText(l.t).width+26;
  const cx=Math.max(l.w/2+6,Math.min(W-l.w/2-6,l.x)),col=l.hi?ACC:'rgba(236,231,225,.75)';
  if(l.to){const ey=l.to[1]<l.y?l.y-15:l.y+15,ex=Math.max(cx-l.w/2+16,Math.min(cx+l.w/2-16,l.to[0]));x.beginPath();x.moveTo(ex,ey);x.lineTo(l.to[0],l.to[1]);x.strokeStyle='rgba(8,9,10,.7)';x.lineWidth=5;x.stroke();x.strokeStyle=col;x.lineWidth=2;x.stroke();circ(x,l.to[0],l.to[1],5,col,'rgba(8,9,10,.8)',2);}
  rr(x,cx-l.w/2,l.y-16,l.w,32,16);x.fillStyle=l.hi?ACC:'rgba(12,15,17,.9)';x.fill();if(!l.hi){x.strokeStyle='rgba(236,231,225,.28)';x.lineWidth=1.5;x.stroke();}
  x.font=FONT;x.textAlign='center';x.fillStyle=l.hi?'#1c200b':'#ece7e1';x.fillText(l.t,cx,l.y+1);
 });
}

/* ---------- scene 1: one sinusoid, portal triad to central vein ---------- */
function acinus(g,m){
 const X0=240,X1=850,CY=270,NC=10,cw=(X1-X0)/NC,none=!(m.fat||m.infl||m.fib||m.iron||m.pvBlock||m.cvBlock||m.chol);
 const lumB=m.fib?17:m.fat?25:30,gap=m.fib?12:6;
 const lum=x=>m.cvBlock?lumB+26*Math.pow(Math.max(0,Math.min(1,(x-X0)/(X1-X0))),1.6):lumB;
 const edge=(sg,d)=>{const q=[];for(let x=X0-14;x<=X1+24;x+=12)q.push([x,CY+sg*(lum(x)+d)]);return q;};
 g.fillStyle=BG;g.fillRect(0,0,W,H);
 /* portal tract */
 rr(g,26,96,200,348,28);g.fillStyle='#3b303d';g.fill();
 for(let i=0;i<46;i++){const x=R(40,210),y=R(108,432),a=R(0,3.14);line(g,[[x,y],[x+Math.cos(a)*14,y+Math.sin(a)*14]],2,'#4b3e4d');}
 /* central vein */
 circ(g,915,CY,58,'#101c36','#3f6fc0',7);
 /* sinusoid with the space of Disse around it */
 area(g,edge(-1,gap).concat(edge(1,gap).reverse()),m.fib?'#274c57':'#4d3a35');
 area(g,edge(-1,0).concat(edge(1,0).reverse()),'#2a0f14');
 line(g,smooth([[160,345],[205,300],[X0+4,CY+4]]),26,'#2a0f14');line(g,smooth([[144,258],[200,262],[X0+4,CY-10]]),m.pvBlock?16:9,'#2a0f14');
 circ(g,915,CY,54,'#101c36');
 /* hepatocytes */
 const sp={};if(m.infl){sp['2,0']=sp['4,3']=sp['6,1']='b';sp['3,2']=sp['7,0']='a';}
 const cells=[];
 for(let c=0;c<NC;c++){const xc=X0+(c+0.5)*cw,l=lum(xc),ry=[[110,168],[174,CY-l-gap],[CY+l+gap,366],[372,430]];for(let r=0;r<4;r++)cells.push({x:X0+c*cw+2,y:ry[r][0],w:cw-4,h:ry[r][1]-ry[r][0],c,r,z:c/(NC-1)});}
 const nuc=(x,y,r,fl)=>{ell(g,x,y,r,fl?r*0.55:r,0,'#5d2f57','#3f1d3c',1.5);circ(g,x+r*0.25,y-r*0.2,r*0.28,'#2d1230');};
 cells.forEach(k=>{
  const dead=m.cvBlock&&k.c>=7,kind=sp[k.c+','+k.r];let f=mx(hx('#c98273'),hx('#b8705f'),rnd());
  if(m.chol&&k.z>0.3)f=mx(f,hx('#9aa040'),Math.min(0.6,0.5*k.z+R(0,0.12)));
  if(m.fat)f=mx(f,hx('#e0b98a'),0.3);if(m.iron)f=mx(f,hx('#a8674f'),0.3);
  const cx=k.x+k.w/2,cy=k.y+k.h/2;
  if(kind==='a'){circ(g,cx,cy,17,'#e0528a','#7a1d48',2);circ(g,cx+2,cy-1,6,'#2a0f25');circ(g,cx+22,cy+16,4,'#e0528a');circ(g,cx-20,cy-17,3,'#e0528a');return;}
  if(kind==='b'){rr(g,k.x-4,k.y-4,k.w+8,k.h+8,16);g.fillStyle='#f0cdbd';g.fill();g.strokeStyle='#a8675c';g.lineWidth=1.5;g.stroke();for(let i=0;i<7;i++)line(g,[[R(k.x+4,k.x+k.w-12),R(k.y+4,k.y+k.h-8)],[R(k.x+8,k.x+k.w-4),R(k.y+6,k.y+k.h-4)]],1.2,'rgba(200,150,140,.8)');nuc(cx,cy,8.5);return;}
  rr(g,k.x,k.y,k.w,k.h,9);g.globalAlpha=dead?0.55:1;g.fillStyle=dead?'#9a7a72':css(f);g.fill();g.strokeStyle=dead?'#b79a94':'#743a33';g.lineWidth=1.5;g.setLineDash(dead?[5,4]:[]);g.stroke();g.setLineDash([]);g.globalAlpha=1;
  if(dead){for(let i=0;i<4;i++)circ(g,cx+R(-9,9),cy+R(-7,7),R(1.5,2.6),'rgba(70,40,60,.55)');return;}
  if(m.fat){const s=Math.min(k.w,k.h)/2*Math.min(0.84,(0.2+0.62*k.z)*R(0.8,1.12));circ(g,cx-2,cy+1,s,'#f7efd6','#cdb98c',1.5);if(k.z<0.5)for(let i=0;i<3;i++)circ(g,R(k.x+8,k.x+k.w-8),R(k.y+8,k.y+k.h-8),R(2.5,4.5),'#f7efd6');nuc(k.x+k.w-11,k.y+10,6.5,1);return;}
  nuc(cx+R(-7,7),cy+R(-5,5),8.5);if(rnd()<0.12)nuc(cx-14,cy+8,7);
  if(m.iron){const n=Math.round(30*Math.pow(1-k.z,1.5)+2),up=k.r===1||k.r===3;for(let i=0;i<n;i++){const d=Math.abs(R(-1,1)*R(0,1))*k.h*0.8;circ(g,R(k.x+5,k.x+k.w-5),up?k.y+4+d:k.y+k.h-4-d,R(1.8,3),i%3?'#b5651d':'#7d3f10');}}
 });
 /* bile canaliculi */
 const bw=m.chol?7:3.5,bc=m.chol?'#8a9a26':'#b9d04a';
 const can1=[[X1,171],[X0,171],[176,171],[150,169],[128,168]],can2=[[X1,369],[X0,369],[222,381],[210,396]];
 line(g,can1.slice(0,4),bw,bc);line(g,can2,bw,bc);
 /* sinusoid wall: fenestrated normally, solid in fibrosis */
 [-1,1].forEach(s=>line(g,edge(s,0),m.fib?5.5:3,m.fib?'#d9b58f':'#f1cfa8',m.fib?null:[14,7]));
 if(m.fib){
  [-1,1].forEach(s=>{for(let j=0;j<3;j++){const q=[];for(let x=X0-8;x<=X1+12;x+=10)q.push([x,CY+s*(lumB+3.5+j*3.2)+Math.sin(x*0.09+j*2)*1.3]);line(g,q,2,'#74c6d8');}});
  const sep=smooth([[214,102],[400,97],[650,99],[810,112],[872,172],[897,218]]);for(let j=0;j<5;j++)line(g,sep.map(([x,y],i)=>[x+Math.sin(i*0.9+j)*1.5,y+j*4.2-8+Math.sin(i*0.7+j*2)*1.6]),2.6,'#74c6d8');
 }
 /* stellate and Kupffer cells */
 const stel=(x,s,act)=>{const y=CY+s*(lum(x)+gap/2);if(act){line(g,[[x-42,y+s*2],[x-16,y],[x+16,y],[x+44,y-s*2]],2.2,'#f39a2d');line(g,[[x-20,y],[x-30,y+s*9]],1.8,'#f39a2d');line(g,[[x+18,y],[x+30,y+s*8]],1.8,'#f39a2d');ell(g,x,y,19,5.5,0,'#f39a2d','#8a4c0c',1.5);circ(g,x,y,3,'#5a300a');}else{ell(g,x,y,10,4.6,0,'#e8b64c','#8a6414',1.2);circ(g,x-4,y,1.8,'#fff3c9');circ(g,x+3,y,1.8,'#fff3c9');}};
 if(m.fib)[[330,-1],[470,1],[610,-1],[750,1],[540,-1]].forEach(([x,s])=>stel(x,s,1));else{stel(400,1,0);stel(650,-1,0);}
 const kup=(x,s)=>{const y=CY+s*(lum(x)-10);area(g,ring(x,y,12,10,0.22),'#dcc57c','#7d6a2c',1.5);circ(g,x+1,y,4.2,'#6b5a2a');};
 kup(560,-1);kup(700,1);
 /* vessels of the triad */
 const BDx=126,BDy=168;
 if(m.onion){[56,48,40,32].forEach((r,i)=>{g.beginPath();g.arc(BDx,BDy,r,0,TAU);g.setLineDash([30,5]);g.lineDashOffset=i*11;g.lineWidth=4.5;g.strokeStyle='#9ec9d6';g.stroke();g.setLineDash([]);g.lineDashOffset=0;});circ(g,BDx,BDy,21,'#86b33a','#4f6d1e',2);circ(g,BDx,BDy,5,'#d6e86e');}
 else{const ro=m.chol?34:26,ri=m.chol?20:12;circ(g,BDx,BDy,ro,'#86b33a','#4f6d1e',2);for(let i=0;i<10;i++){const a=i/10*TAU;line(g,[[BDx+Math.cos(a)*ri,BDy+Math.sin(a)*ri],[BDx+Math.cos(a)*ro,BDy+Math.sin(a)*ro]],1.2,'#4f6d1e');circ(g,BDx+Math.cos(a+0.31)*(ri+ro)/2,BDy+Math.sin(a+0.31)*(ri+ro)/2,2.4,'#3d5516');}circ(g,BDx,BDy,ri,m.chol?'#9aa92e':'#d6e86e');}
 const duct=(x,y)=>{circ(g,x,y,10,'#86b33a','#4f6d1e',1.5);circ(g,x,y,3.6,'#d6e86e');};
 duct(210,396);if(m.chol)[[206,128],[213,206],[196,232],[208,316],[190,414],[60,212]].forEach(p=>duct(p[0],p[1]));
 const ar=m.pvBlock?29:20;circ(g,126,258,ar,'#c9433a','#7d1f19',2);circ(g,126,258,ar-(m.pvBlock?11:11),'#3d0f0d');
 circ(g,126,362,44,'#221c45','#7b6fd0',5);
 if(m.pvBlock){circ(g,126,362,40,'#6b3d3d');[14,24,33].forEach(r=>{g.beginPath();g.arc(126,362,r,0.4,2.6);g.strokeStyle='#a98a84';g.lineWidth=2.5;g.stroke();});}
 if(m.cvBlock){circ(g,915,CY,50,'#5e2b2b');[16,28,40].forEach(r=>{g.beginPath();g.arc(915,CY,r,2.2,5.2);g.strokeStyle='#9c7a74';g.lineWidth=2.5;g.stroke();});}
 text(g,'Portal triad',126,76);text(g,'Central vein',915,CY+84);
 if(!m.onion)text(g,'Bile duct',126,m.chol?222:214);text(g,'Arteriole',126,m.pvBlock?305:297);text(g,'Portal venule',126,425);
 /* zone bar */
 const zg=g.createLinearGradient(X0,0,X1,0);zg.addColorStop(0,'#c9433a');zg.addColorStop(0.55,'#8a5a9a');zg.addColorStop(1,'#3f6fc0');
 ['Zone 1','Zone 2','Zone 3'].forEach((t,i)=>{const w=(X1-X0)/3;rr(g,X0+i*w+2,484,w-4,34,8);g.fillStyle=zg;g.fill();g.font=FONT;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(t,X0+(i+0.5)*w,502);});
 text(g,'Oxygen-rich',X0-12,501,'right','#f1b9b2');text(g,'Oxygen-poor',X1+10,501,'left','#b9cdf3');
 /* inflammation */
 if(m.infl){
  const ly=(x,y)=>{circ(g,x,y,6.5,'#5565cf','#2a3377',1.5);circ(g,x+0.8,y-0.5,3.8,'#252d6b');};
  let n=0,tr=0;while(n<40&&tr++<900){const x=R(38,216),y=R(106,434);if(Math.hypot(x-126,y-168)<34||Math.hypot(x-126,y-258)<28||Math.hypot(x-126,y-362)<52||(Math.abs(x-126)<62&&[214,297,425].some(v=>Math.abs(y-v)<15)))continue;ly(x,y);n++;}
  for(let i=0;i<26;i++){const x=232+Math.pow(rnd(),1.8)*190,y=[171,369,CY-lumB-3,CY+lumB+3,110,430][i%6]+R(-5,5);ly(x,y);}
  addFlow([[200,300],[X0,CY+12],[420,CY+14]],9,5,'#6f7fe6',6,{lane:6});
 }
 /* cholestasis: plugs and stalled bile */
 if(m.chol){[[330,171],[452,171],[566,171],[688,171],[792,171],[300,369],[414,369],[528,369],[654,369],[772,369]].forEach(([x,y])=>ell(g,x,y,11,5.5,0,'#5a6714','#333b08',1.5));addFlow(can1,0,22,'#d7e86a',3,{stag:1,lane:1.5});addFlow(can2,0,20,'#d7e86a',3,{stag:1,lane:1.5});}
 else{addFlow(can1,24,13,'#e4f47a',3,{lane:0.6});addFlow(can2,24,12,'#e4f47a',3,{lane:0.6});}
 /* blood */
 const pin=smooth([[126,362],[168,340],[206,298],[X0,CY+6]]).concat([[X1,CY+5],[915,CY]]),ain=smooth([[126,258],[190,262],[X0,CY-9]]).concat([[X1,CY-6],[915,CY]]);
 const wide=f=>f<0.17?7:Math.max(6,lum(X0+(f-0.17)/0.75*(X1-X0))-8);
 if(m.cvBlock){
  addFlow(pin,5,26,'#a996ff',5,{lane:wide,span:[0,0.55]});addFlow(ain,7,8,'#ff7a6b',4.5,{lane:f=>f<0.17?3:14,span:[0,0.5]});
  addFlow([[X0,CY],[X1+20,CY]],0,64,'#c25a86',5,{stag:1,span:[0.3,1],lane:f=>lum(X0+f*(X1-X0))-6});
  addFlow([[X0,CY],[X1,CY]],0,16,'#c25a86',4.5,{stag:1,span:[0.72,1],lane:f=>lum(X0+f*(X1-X0))+gap+12});
 }else{
  const v=m.fib?0.32:1;
  if(m.pvBlock)addFlow(ain,105,30,'#ff7a6b',4.8,{lane:f=>f<0.17?6:lumB-8,to:'#7fa5ea'});
  else{addFlow(pin,62*v,m.fib?16:26,'#a996ff',5,{lane:wide,to:'#7fa5ea'});addFlow(ain,112*v,m.fib?6:9,'#ff7a6b',4.5,{lane:f=>f<0.17?3:9,to:'#7fa5ea'});}
  if(m.fib)addFlow(ring(126,362,20,24),0,30,'#a996ff',5,{stag:1,lane:17});
 }
 /* labels */
 if(none){lab('Hepatocytes',330,52,[330,128]);lab('Bile canaliculus: bile runs toward the triad',640,52,[640,171]);lab('Stellate cell',300,458,[400,CY+lumB+3]);lab('Sinusoid',452,458,[452,CY+10]);lab('Space of Disse',600,458,[580,CY+lumB+3]);lab('Kupffer cell',770,458,[704,CY+lumB-8]);}
 if(m.fat){lab('Fat droplets, largest in zone 3',690,52,[760,138],1);lab('Nucleus pushed to the edge',640,458,[X0+7*cw+cw-13,384],1);}
 if(m.infl){lab('Immune cells spill out of the portal tract',400,52,[262,112],1);lab('Ballooned hepatocyte',430,458,[X0+4.5*cw,404],1);lab('Dying cell',700,458,[X0+3.5*cw,330],1);}
 if(m.fib){lab('Scar bridge to the central vein',560,52,[600,100],1);lab('Activated stellate cell',320,458,[470,CY+lumB+6],1);lab('Collagen in Disse; pores lost',690,458,[690,CY+lumB+5],1);}
 if(m.iron){lab('Iron granules, heaviest in zone 1',420,52,[300,150],1);lab('Kupffer cell spared',720,458,[700,CY+lumB-8]);}
 if(m.pvBlock){lab('Arteriole opens up to compensate',420,52,[157,252],1);lab('Clot in the portal venule',340,458,[166,380],1);lab('All-arterial blood',640,458,[600,CY],0);}
 if(m.cvBlock){lab('Clot blocks the central vein',760,52,[900,232],1);lab('Zone 3 cells die first',760,458,[X0+8.5*cw,400],1);lab('Sinusoid packed with trapped blood',420,458,[560,CY+8],1);}
 if(m.chol){lab('Bile plug in a canaliculus',640,52,[688,170],1);lab('Bile-stained hepatocytes',700,458,[X0+8.5*cw,400],1);if(m.onion)lab('Onion-skin scar chokes the duct',226,38,[150,116],1);else lab('Duct swells; small ductules multiply',250,38,[206,120],1);}
}

/* ---------- scene 2: a focal lesion and its blood supply ---------- */
function lesion(g,m){
 const k=m.k,LX=600,LY=285,LR=175,inP=k==='hcc'||k==='met'||k==='abs';
 g.fillStyle=BG;g.fillRect(0,0,W,H);
 const tex=(cs,c0,c1,nc,nr)=>{for(let y=-6;y<H+6;y+=cs)for(let x=-6-(Math.round(y/cs)%2)*cs/2;x<W+6;x+=cs){rr(g,x+1.5,y+1.5,cs-3,cs-3,cs*0.22);g.fillStyle=css(mx(hx(c0),hx(c1),rnd()));g.fill();circ(g,x+cs/2+R(-3,3),y+cs/2+R(-3,3),nr,nc);}};
 tex(34,'#84534c','#96605a','#47253f',4.5);
 if(k==='hcc')[[[0,92],[180,122],[330,62],[420,0]],[[0,476],[160,428],[300,470],[380,545]],[[820,0],[862,150],[1000,214]],[[790,545],[850,440],[1000,402]]].forEach(q=>{const s=smooth(q);line(g,s,15,'#40707c');line(g,s.map(([x,y],i)=>[x+Math.sin(i)*2,y+Math.cos(i*1.3)*2]),2,'#79c2d2');});
 /* vessels */
 let A,PV,HVp=null;
 if(k==='cyst'){A=smooth([[0,150],[180,128],[380,78],[600,68],[820,92],[1000,128]]);PV=smooth([[0,400],[200,432],[400,490],[600,506],[820,482],[1000,442]]);}
 else{A=smooth([[0,150],[140,170],[280,215],[432,256]]);PV=inP?smooth([[0,400],[150,386],[300,352],[434,320]]):smooth([[0,392],[130,404],[250,452],[322,545]]);}
 if(k==='fnh'||k==='hcc'){HVp=smooth([[745,290],[790,256],[840,214],[910,152],[1000,90]]);vessel(g,HVp,26,17,'#3f6fc0','#101c36');}
 vessel(g,PV,32,23,'#7b6fd0','#221c45');vessel(g,A,15,8,'#c9433a','#3d0f0d');
 text(g,'Hepatic artery',12,192,'left');text(g,'Portal vein',12,inP||k==='cyst'?362:354,'left');if(HVp)text(g,'Hepatic vein',990,236,'right');
 addFlow(PV,k==='hcc'?22:48,k==='hcc'?8:12,'#a996ff',5,{lane:7,span:k==='hcc'?[0,0.82]:[0,1]});
 addFlow(A,k==='cyst'?120:130,k==='cyst'?16:8,'#ff7a6b',3.4,{lane:1.5});
 const clip=f=>{g.save();g.beginPath();g.arc(LX,LY,LR,0,TAU);g.clip();f();g.restore();};
 const pol=(a,r)=>[LX+Math.cos(a)*r,LY+Math.sin(a)*r];
 const pack=(n,r0,r1,ra,rb,pad)=>{const o=[];let t=0;while(o.length<n&&t++<4000){const a=R(0,TAU),d=Math.sqrt(R(r0*r0,r1*r1)),r=R(ra,rb),p=pol(a,d);if(d+r>LR-4)continue;if(o.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>q[2]+r+pad))o.push([p[0],p[1],r,d]);}return o;};
 if(k==='cyst'){
  circ(g,LX,LY,LR+7,'rgba(0,0,0,.35)');const gr=g.createRadialGradient(LX-50,LY-60,10,LX,LY,LR);gr.addColorStop(0,'#d3eef8');gr.addColorStop(1,'#62a9cb');circ(g,LX,LY,LR,gr,'#eef8fb',3.5);
  for(let i=0;i<56;i++){const p=pol(i/56*TAU,LR+0.5);circ(g,p[0],p[1],2.6,'#56689a');}
  g.beginPath();g.arc(LX,LY,LR-26,3.6,4.6);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=7;g.lineCap='round';g.stroke();
  addDots(pack(14,0,LR-30,2,2,30),'#f2fbff',2.2,{jig:5});
  lab('Watery fluid: no cells, no vessels',LX,LY,null,1);lab('Wall one cell thick',880,330,pol(0.3,LR),1);lab('Vessels bend around it',250,40,[330,92]);
 }
 if(k==='hem'){
  circ(g,LX,LY,LR,'#dfb0b6','#f0d5d8',3);const lakes=pack(90,0,LR-8,11,30,3.5);
  anims.push((x,t)=>{const ph=(t%11)/11;lakes.forEach(q=>{const f=Math.max(0,Math.min(1,(ph*1.55-(1-q[3]/LR)*0.95)/0.22));x.beginPath();x.arc(q[0],q[1],q[2],0,TAU);x.fillStyle=css(mx(hx('#4a0c1c'),hx('#ff5f52'),f));x.fill();x.strokeStyle='#8c2a3a';x.lineWidth=1.5;x.stroke();});});
  const e=pol(Math.PI,LR-4);addFlow(smooth([e].concat([0.82,0.6,0.38,0.16,-0.06].map(a=>pol(Math.PI*(1+a),LR-20)))),26,9,'#ffb3a6',3.6,{lane:5});addFlow(smooth([e].concat([0.82,0.6,0.38,0.16,-0.06].map(a=>pol(Math.PI*(1-a),LR-20)))),26,9,'#ffb3a6',3.6,{lane:5});addFlow([e,pol(Math.PI,40),[LX,LY]],9,7,'#ffb3a6',3.6,{lane:8});
  lab('Fast artery feeds the edge',210,96,[350,236],1);lab('Blood lakes fill from edge to center',600,40,[600,128],1);lab('Walls one cell thick',880,410,pol(0.62,LR),1);
 }
 if(k==='fnh'){
  clip(()=>{g.fillStyle='#3a2320';g.fillRect(LX-LR,LY-LR,LR*2,LR*2);tex(30,'#c98a6e','#dba27f','#5d2f57',4.2);});circ(g,LX,LY,LR,null,'#6e3a32',3);
  const arms=[0.2,1.05,1.95,2.85,3.75,4.6,5.5];arms.forEach(a=>{const q=smooth([[LX,LY],pol(a+0.1,LR*0.5),pol(a,LR-6)]);line(g,q,7,'#f4eadb');line(g,q,2,'#d2453c');addFlow(q,44,4,'#ff8a7a',3.4,{lane:1,to:'#b79ad8'});});
  const sc=[];for(let i=0;i<14;i++)sc.push(pol(i/14*TAU+0.2,i%2?17:52));area(g,sc,'#f6eee0','#cfc0aa',1.5);
  const fa=smooth([[432,256],[500,264],[560,276],[LX,LY]]);vessel(g,fa,11,5,'#c9433a','#3d0f0d');addFlow(fa,130,5,'#ff7a6b',3.2,{lane:1});circ(g,LX,LY,8,'#c9433a','#7d1f19',2);
  pack(16,60,LR-16,5,5,26).forEach(q=>{area(g,ring(q[0],q[1],6.5,8,0.25),'#ecc85a','#7d6a2c',1.2);});
  [[0.62,96],[1.5,118],[2.4,100],[3.3,122],[4.15,104],[5.05,120]].forEach(([a,d])=>{const p=pol(a,d);circ(g,p[0],p[1],8,'#86b33a','#3d5516',1.5);circ(g,p[0],p[1],2.8,'#d6e86e');});
  addFlow(HVp,70,8,'#b79ad8',4,{lane:5,to:'#7fa5ea'});
  lab('Feeding artery sits in the central scar',640,40,[LX+6,LY-34],1);lab('Ductules lead nowhere',215,62,pol(3.3,122),1);lab('Blood flows from center to edge',760,470,pol(0.2,LR*0.72),1);lab('Normal hepatocytes and Kupffer cells',350,515,pol(1.95,LR*0.8));
 }
 if(k==='ade'){
  clip(()=>{g.fillStyle='#d3a077';g.fillRect(LX-LR,LY-LR,LR*2,LR*2);for(let i=0;i<150;i++){const p=pol(R(0,TAU),Math.sqrt(rnd())*LR);circ(g,p[0],p[1],R(5,11),'#f7efd6','#c9b385',1.2);}for(let i=0;i<120;i++){const p=pol(R(0,TAU),Math.sqrt(rnd())*LR);circ(g,p[0],p[1],3.4,'#5d2f57');}});circ(g,LX,LY,LR,null,'#6e3a32',3);
  const bl=ring(668,338,58,14,0.16);area(g,bl,'#6e1410','#3f0a08',2);area(g,ring(668,338,34,12,0.2),'#4a0c0a');
  [[[432,256],[500,220],[560,180],[640,168],[705,200]],[[432,256],[510,286],[580,300],[640,330]],[[500,220],[520,300],[500,370],[540,420]],[[560,180],[600,230],[590,262]]].forEach(q=>{const s=smooth(q);vessel(g,s,6.5,2.5,'#d2453c','#4a1210');addFlow(s,84,5,'#ff8a7a',3,{lane:0.8});});
  addDots(pack(46,0,56,3,3,2).map(q=>[q[0]+68,q[1]+53]),'#d24a3c',3.6,{jig:1.6});
  lab('Sheets of fat-filled hepatocytes',640,40,[590,140],1);lab('Naked arteries, no portal tracts',225,62,[480,232],1);lab('A fragile vessel has bled',850,470,[700,360],1);
 }
 if(k==='hcc'){
  clip(()=>{g.fillStyle='#2c1630';g.fillRect(LX-LR,LY-LR,LR*2,LR*2);tex(21,'#8a4f78','#a5638c','#2e1238',4.6);});circ(g,LX,LY,LR-6,null,'#d9cdb8',12);circ(g,LX,LY,LR,null,'#5a4a44',2);
  [[[432,256],[480,200],[560,170],[650,190],[696,250]],[[432,256],[500,270],[580,262],[648,300]],[[432,256],[480,320],[540,380],[620,402],[690,362]],[[480,200],[524,240],[592,222]]].forEach(q=>{const s=smooth(q);line(g,s,9,'rgba(255,90,79,.28)');vessel(g,s,6,2.5,'#ff5a4f','#5a1512');addFlow(s,150,7,'#ffb3a6',3.2,{lane:0.8});});
  const pe=PV[PV.length-1];circ(g,pe[0]-3,pe[1],13,'#221c45');addFlow(PV,0,12,'#a996ff',5,{stag:1,lane:8,span:[0.74,0.99]});
  addFlow(smooth([[690,300],[745,290]]).concat(HVp),125,14,'#ffb3a6',4,{lane:4,to:'#7fa5ea'});
  lab('New arteries pour in',200,92,[462,222],1);lab('Portal supply is lost',200,470,[418,326],1);lab('Fibrous capsule',880,436,pol(0.62,LR-6),1);lab('Fast drainage: washout',850,40,[866,190],1);
 }
 if(k==='met'){
  circ(g,LX,LY,LR+6,'rgba(0,0,0,.4)');circ(g,LX,LY,LR,'#a8739a','#5a3550',3);
  area(g,ring(LX,LY,LR*0.56,22,0.07),'#6b5b59');for(let i=0;i<170;i++){const p=pol(R(0,TAU),Math.sqrt(rnd())*LR*0.52);circ(g,p[0],p[1],R(1.2,2.8),i%3?'#3a2c2e':'#9c8c88');}
  pack(30,LR*0.66,LR-12,11,15,3).forEach(q=>{circ(g,q[0],q[1],q[2],'#4a2a45','#e9bddb',5);for(let i=0;i<7;i++){const a=i/7*TAU;circ(g,q[0]+Math.cos(a)*q[2],q[1]+Math.sin(a)*q[2],2,'#5d2f57');}});
  [[2.5,3.5],[4.3,5.3],[0.2,1.1]].forEach(([a,b])=>{const q=[];for(let i=0;i<=10;i++)q.push(pol(a+(b-a)*i/10,LR-5));vessel(g,q,5,2,'#d2453c','#4a1210');addFlow(q,55,4,'#ff8a7a',3,{lane:0.6});});
  addFlow(PV,30,5,'#e9bddb',7,{lane:4});
  lab('Living rim: tumor glands with a blood supply',600,40,[600,132],1);lab('Dead center outgrew its supply',640,515,[610,330],1);lab('Tumor cells arrive by the portal vein',215,470,[300,353],1);
 }
 if(k==='abs'){
  const pk=[[600,285,105],[505,215,62],[690,205,58],[680,375,60],[520,365,52]];
  pk.forEach(p=>circ(g,p[0],p[1],p[2]+46,'rgba(150,195,225,.2)'));pk.forEach(p=>circ(g,p[0],p[1],p[2]+17,'#d9606a'));
  pk.forEach(p=>{for(let i=0;i<p[2]/2.2;i++){const a=i/(p[2]/2.2)*TAU,x=p[0]+Math.cos(a)*(p[2]+9),y=p[1]+Math.sin(a)*(p[2]+9);if(pk.every(q=>q===p||Math.hypot(x-q[0],y-q[1])>q[2]+6))circ(g,x,y,3,'#8f1f2a');}});
  pk.forEach(p=>circ(g,p[0],p[1],p[2],'#cfc76e'));
  const pus=[];pk.forEach(p=>{for(let i=0;i<p[2]*0.36;i++){const a=R(0,TAU),d=Math.sqrt(rnd())*(p[2]-8);pus.push([p[0]+Math.cos(a)*d,p[1]+Math.sin(a)*d]);}});
  pus.forEach((p,i)=>{if(i%3===0)circ(g,p[0]+R(-9,9),p[1]+R(-9,9),R(1.5,3),'#8d8a3c');});
  addDots(pus.filter((p,i)=>i%2),'#f6f3d2',4.2,{jig:1.8});addDots(pus.filter((p,i)=>i%2===0),'#8f93d8',2.2,{jig:1.8});
  addFlow(A,95,6,'#dfe2ff',4.2,{lane:1});
  lab('Pus: dead neutrophils and bacteria',600,40,[600,236],1);lab('Vascular wall of healing tissue',850,484,[742,409],1);lab('Swollen liver around it',200,470,[452,398],1);lab('Pockets merge',880,150,[742,236]);
 }
}

/* ---------- scene 3: the gallbladder in long section ---------- */
function gall(g,m){
 const ch=m.k==='chole',wt=ch?24:10;
 g.fillStyle=BG;g.fillRect(0,0,W,H);
 const S1=bez([300,128],[380,88],[560,92],[690,118],40),S2=bez([690,118],[850,150],[885,320],[805,405],40),S3=bez([805,405],[735,478],[530,468],[440,398],40),S4=bez([440,398],[385,352],[350,232],[300,180],40).concat([[300,180]]);
 const out=S1.concat(S2,S3,S4),cys=smooth([[304,154],[262,150],[232,176],[204,160],[176,190],[148,222],[122,262]]),com=[[120,-10],[120,555]];
 const span=x=>{let a=1e9,b=-1e9;out.forEach(p=>{if(Math.abs(p[0]-x)<9){a=Math.min(a,p[1]);b=Math.max(b,p[1]);}});return [a,b];};
 const lp=new Path2D();out.forEach((p,i)=>i?lp.lineTo(p[0],p[1]):lp.moveTo(p[0],p[1]));lp.closePath();
 const inside=(x,y)=>g.isPointInPath(lp,x*K,y*K);
 if(ch)line(g,S2.slice(14).concat(S3,S4.slice(0,12)),2*(wt+18),'#4f86a8');
 line(g,com,34,'#7fa83a');line(g,cys,26,'#7fa83a');
 if(ch){line(g,out,2*wt,'#b9584c');line(g,out,2*(wt-7),'#f2d7bd');line(g,out,14,'#c96a5c');line(g,S2.slice(13,34),2*wt,'#51465c');}
 else line(g,out,2*wt,'#d39b86');
 line(g,com,20,'#c9de5a');line(g,cys,13,ch?'#4d5a1e':'#c9de5a');
 const bg=g.createLinearGradient(0,110,0,470);bg.addColorStop(0,ch?'#8c9c2c':'#c8d857');bg.addColorStop(1,ch?'#5c6a1b':'#93a730');g.fillStyle=bg;g.fill(lp);
 line(g,out,2.5,ch?'#8a3a30':'#f3cdb9');
 for(let i=0;i<6;i++){const p=cys[8+i*7];if(p)line(g,[[p[0]-3,p[1]-7],[p[0]+3,p[1]+7]],2.5,'#5f7f2a');}
 text(g,'From the liver',146,24,'left');text(g,'Cystic duct',196,236,'left');text(g,'Fundus',ch?908:886,286,'left');
 addFlow(com,42,11,'#eef98a',3.6,{lane:5});
 if(!ch){
  g.save();g.clip(lp);g.fillStyle='rgba(96,92,30,.6)';g.fillRect(380,430,480,60);for(let i=0;i<120;i++)circ(g,R(470,800),R(430,470),R(1.2,2.6),i%2?'#d9cf8a':'#6f6a26');g.restore();
  [[560,22],[612,17],[668,25],[722,18],[768,14],[640,13]].forEach(([x,r],i)=>stone(g,x,i===5?span(x)[1]-44:span(x)[1]-r-3,r));
  [470,540,610,680,750,810].forEach(x=>{const s=span(x);addFlow([[x,s[0]+28],[x+R(-14,14),s[1]-46]],13,5,'#fbf6d8',3.4,{sh:'x',lane:26});});
  addFlow(cys.slice().reverse().concat([[360,168],[450,196]]),24,6,'#eef98a',3.4,{lane:3});
  text(g,'To the duodenum',146,520,'left');
  lab('Oversaturated bile',560,170);lab('Cholesterol crystals settle',800,48,[700,262],1);lab('Stones grow at the lowest point',690,516,[668,448],1);
 }else{
  const wl=[];out.forEach((p,i)=>{if(i%3)return;const q=out[Math.min(out.length-1,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy)||1,o=R(5,wt-4);wl.push([p[0]+dy/L*o,p[1]-dx/L*o]);});
  addDots(wl,'#ece6ff',2.8,{jig:1.2});
  const tb=[];let t=0;while(tb.length<48&&t++<2000){const x=R(330,850),y=R(110,460);if(inside(x,y)&&Math.hypot(x-590,y-285)>20)tb.push([x,y]);}
  addDots(tb,'#c9d95a',3.6,{jig:2.2});
  stone(g,308,154,28);
  anims.push((x,t)=>{const p=3+5*(0.5+0.5*Math.sin(t*2.4));[[0,168,216],[1.05,62,104],[2.09,62,104],[-1.05,62,104],[-2.09,62,104]].forEach(([a,r1,r2])=>{const c=Math.cos(a),s=Math.sin(a),x1=590+c*(r1+p),y1=285+s*(r1+p),x2=590+c*(r2+p),y2=285+s*(r2+p);x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=3.5;x.lineCap='round';x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.moveTo(x2-c*12+s*8,y2-s*12-c*8);x.lineTo(x2,y2);x.lineTo(x2-c*12-s*8,y2-s*12+c*8);x.stroke();});});
  text(g,'Bile still reaches the gut',146,520,'left');
  lab('Stone plugs the neck',372,50,[312,128],1);lab('Trapped bile, rising pressure',590,285,null,1);lab('Swollen, layered wall',800,50,[776,150],1);lab('Fluid around the gallbladder',560,516,[600,482],1);lab('Wall losing its blood supply',880,476,[872,330],1);
 }
}

/* ---------- engine ---------- */
const SCN={acinus,lesion,gb:gall};
function fit(){const w=cv.clientWidth||640,d=Math.min(window.devicePixelRatio||1,2);cv.width=st.width=Math.round(w*d);cv.height=st.height=Math.round(w*H/W*d);K=cv.width/W;}
function draw(t,dt){const x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.drawImage(st,0,0);x.setTransform(K,0,0,K,0,0);for(let i=0;i<anims.length;i++)anims[i](x,t);drawParts(x,t,dt);drawLabs(x);}
function frame(now){raf=0;const dt=Math.min(0.05,(now-last)/1000||0);last=now;draw(now/1000,dt);if(vis&&!rm)raf=requestAnimationFrame(frame);}
function rebuild(){
 if(!cur)return;fit();seed=20261218;parts=[];anims=[];labs=[];
 const g=st.getContext('2d');g.setTransform(K,0,0,K,0,0);g.clearRect(0,0,W,H);
 const mi=cur.mi||{s:'acinus'};SCN[mi.s](g,mi);
 if(rm||!vis)draw(3.6,0);if(vis&&!rm&&!raf){last=performance.now();raf=requestAnimationFrame(frame);}
}
let lw=0;const ro=new ResizeObserver(()=>{const w=cv.clientWidth;if(w&&w!==lw){lw=w;rebuild();}});ro.observe(cv);
const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!rm&&!raf){last=performance.now();raf=requestAnimationFrame(frame);}});io.observe(cv);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(rebuild);
HB.micro={set(p){cur=p;cv.setAttribute('aria-label',p.cap);rebuild();}};
}
