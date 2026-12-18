/* 3D model: organs, vessels, per-condition changes, and moving blood and bile */
{
const HB=window.HB,$=s=>document.querySelector(s);
HB.scene={ok:false,state:{seg:true,lab:true,flow:true},build(){},fly(){},home(){},set(){}};
function init(){
 const T=THREE,view=$('#view'),cv=$('#gl'),st=HB.scene.state;
 const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;st.flow=!rm;
 const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
 R.setPixelRatio(Math.min(window.devicePixelRatio||1,2));R.setClearColor(0x000000,0);R.outputEncoding=T.sRGBEncoding;
 const S=new T.Scene(),C=new T.PerspectiveCamera(38,1,0.1,100);
 C.position.set(0.6,0.9,8.2);
 const O=new T.OrbitControls(C,cv);O.target.set(-0.2,0.1,0);O.enableDamping=true;O.dampingFactor=0.08;O.minDistance=2.5;O.maxDistance=16;
 S.add(new T.HemisphereLight(0xfff1e4,0x1a2126,0.72));
 const L1=new T.DirectionalLight(0xffffff,0.9);L1.position.set(-3,5,6);S.add(L1);
 const L2=new T.DirectionalLight(0x9db2ff,0.35);L2.position.set(5,-2,-5);S.add(L2);
 const L3=new T.DirectionalLight(0xffd9b8,0.4);L3.position.set(1,5,-6);S.add(L3);
 const dyn=new T.Group();S.add(dyn);
 const PVc='#6f63c9',HAc='#d2453c',HVc='#3f6fc0',BDc='#8fbf38';
 const V=a=>new T.Vector3(a[0],a[1],a[2]);
 const lin=c=>new T.Color(c).convertSRGBToLinear();
 const tr=o=>({transparent:true,opacity:o,depthWrite:false});
 const mat=(c,o)=>{const m=new T.MeshPhysicalMaterial({color:lin(c),roughness:0.42,metalness:0,clearcoat:0.55,clearcoatRoughness:0.3});if(o){o=Object.assign({},o);if(o.emissive)o.emissive=lin(o.emissive);m.setValues(o);}return m;};
 const tube=(q,r,c,o)=>{const cu=new T.CatmullRomCurve3(q.map(V));dyn.add(new T.Mesh(new T.TubeGeometry(cu,Math.max(20,q.length*16),r,10,false),mat(c,o)));return cu;};
 const ball=(p,r,c,o,s)=>{const m=new T.Mesh(new T.SphereGeometry(r,28,18),mat(c,o));m.position.set(p[0],p[1],p[2]);if(s)m.scale.set(s[0],s[1],s[2]);dyn.add(m);return m;};
 const off=(q,o)=>q.map(p=>[p[0]+o[0],p[1]+o[1],p[2]+o[2]]);
 const bend=b=>[b[0],[(b[0][0]+b[1][0])/2,(b[0][1]+b[1][1])/2+0.05,(b[0][2]+b[1][2])/2],b[1]];
 const squig=(a,b,n,amp,s)=>{const q=[];for(let i=0;i<=n;i++){const t=i/n,w=Math.sin(t*Math.PI);q.push([a[0]+(b[0]-a[0])*t+Math.sin(i*1.9+s)*amp*w,a[1]+(b[1]-a[1])*t+Math.cos(i*2.3+s)*amp*0.5*w,a[2]+(b[2]-a[2])*t+Math.cos(i*1.7+s*2)*amp*w]);}return q;};
 const jag=(p,r,c)=>{const ge=new T.IcosahedronGeometry(r,2),a=ge.attributes.position.array;for(let i=0;i<a.length;i+=3){const f=1+0.2*Math.sin(a[i]*23+a[i+1]*17+a[i+2]*11);a[i]*=f;a[i+1]*=f;a[i+2]*=f;}ge.computeVertexNormals();const m=new T.Mesh(ge,mat(c));m.position.set(p[0],p[1],p[2]);dyn.add(m);};
 let tags=[],tagEls=[],pulse=[],cur=null,opv=0.62;
 const tag=(t,p,k)=>tags.push({t,v:V(p),k:k||''});
 const glow=(m,b)=>{pulse.push([m.material,b]);return m;};
 const les=(p,r,c,label,o)=>{glow(ball(p,r,c,Object.assign({emissive:c,emissiveIntensity:0.22},o||{})),0.22);if(label)tag(label,[p[0],p[1]+r+0.18,p[2]],'pl');};

 /* moving beads that hug the outside of each tube */
 const FC={a:'#ff8f7d',p:'#b3a6ff',v:'#8fbaff',b:'#dff36a',s:'#f0e2c8'};
 const dot=document.createElement('canvas');dot.width=dot.height=64;{const g=dot.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.35,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);}
 const pm=new T.PointsMaterial({size:0.17,map:new T.CanvasTexture(dot),vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,sizeAttenuation:true});
 let flows=[],parts=[],pts=null,pos=null,colr=null;
 const flow=(cu,r,k,n,sp,o)=>{n=Math.round(n);if(!cu||n<1)return;o=o||{};flows.push({S:cu.getSpacedPoints(40),r,c:lin(FC[k]),n,sp:sp/cu.getLength(),rev:o.rev,stag:o.stag,a:o.span?o.span[0]:0,b:o.span?o.span[1]:1,beat:k==='a'});};
 const bmode=(m,n,sp)=>m==='none'?null:m==='stag'?[n*1.8,0,{stag:1}]:m==='slow'?[n,sp*0.3,{}]:[n,sp,{}];
 const bile=(cu,r,m,n,sp,o)=>{const q=bmode(m,n,sp);if(q)flow(cu,r,'b',q[0],q[1],Object.assign(q[2],o||{}));};
 const mkFlow=()=>{
  if(pts){S.remove(pts);pts.geometry.dispose();}
  parts=[];let s=7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};
  flows.forEach(f=>{for(let i=0;i<f.n;i++)parts.push({f,u:(i+rnd())/f.n,a:[rnd()-0.5,rnd()-0.5,rnd()-0.5],ph:rnd()*6.28});});
  pos=new Float32Array(parts.length*3);colr=new Float32Array(parts.length*3);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(colr,3));
  pts=new T.Points(g,pm);pts.frustumCulled=false;pts.renderOrder=5;pts.visible=st.flow;S.add(pts);stepFlow(0,0);
 };
 const stepFlow=(dt,t)=>{
  if(!pts)return;const beat=0.4+1.5*Math.pow(Math.max(0,Math.sin(t*6.6)),2);
  for(let i=0;i<parts.length;i++){
   const p=parts[i],f=p.f;let u=p.u,fd=1;
   if(f.stag)u=Math.min(1,Math.max(0,u+Math.sin(t*1.7+p.ph)*0.012));
   else{p.u+=dt*f.sp*(f.beat?beat:1);if(p.u>1)p.u-=1;u=p.u;fd=Math.min(1,u*9,(1-u)*9);}
   u=f.a+(f.b-f.a)*u;if(f.rev)u=1-u;
   const x=u*40,k=Math.min(39,Math.max(0,Math.floor(x))),w=x-k,A=f.S[k],B=f.S[k+1],tx=B.x-A.x,ty=B.y-A.y,tz=B.z-A.z;
   const cx=ty*p.a[2]-tz*p.a[1],cy=tz*p.a[0]-tx*p.a[2],cz=tx*p.a[1]-ty*p.a[0],sc=f.r*1.18/(Math.hypot(cx,cy,cz)||1);
   pos[i*3]=A.x+tx*w+cx*sc;pos[i*3+1]=A.y+ty*w+cy*sc;pos[i*3+2]=A.z+tz*w+cz*sc;
   colr[i*3]=f.c.r*fd;colr[i*3+1]=f.c.g*fd;colr[i*3+2]=f.c.b*fd;
  }
  pts.geometry.attributes.position.needsUpdate=true;pts.geometry.attributes.color.needsUpdate=true;
 };

 /* liver */
 const LG=new T.SphereGeometry(1,120,90),B0=LG.attributes.position.array.slice(),CEN=[-0.45,0.62,0];
 const lmap=(x,y,z)=>{const t=(x+1)/2,th=1.3-0.9*t;let Y=0.5+0.32*t+(y>0?y*th:y*th*0.62);if(y<0)Y-=0.2*z*Math.min(1,-y*2.2)*(1-0.4*t);return [x*2.05-0.45,Y,z*(1.15-0.5*t)];};
 const seg=(X,Y,Z)=>{if(Math.hypot(X+0.3,(Z+0.62)*1.3)<0.42&&Y<1.15&&Y>0.15)return 1;const cl=-0.35-0.24*(Z+0.85),sup=Y>0.62;if(X<cl){const a=Math.atan2(Z+0.85,-(X+0.35));return a<0.72?(sup?7:6):(sup?8:5);}if(X<0.15)return sup?4.1:4.2;return (Z-(Y-0.85)*0.6<0)?2:3;};
 const SC={1:'#d6a548',2:'#4f9e95',3:'#2f7896',4.1:'#b0688f',4.2:'#8a4a86',5:'#c97a45',6:'#a24b3c',7:'#6e9650',8:'#a6a84a'};
 const SN={1:'I',2:'II',3:'III',4.1:'IVa',4.2:'IVb',5:'V',6:'VI',7:'VII',8:'VIII'};
 const SL={};{const acc={};for(let i=0;i<B0.length;i+=3){const q=lmap(B0[i],B0[i+1],B0[i+2]),s=seg(q[0],q[1],q[2]),a=acc[s]||(acc[s]=[0,0,0,0]);a[0]+=q[0];a[1]+=q[1];a[2]+=q[2];a[3]++;}for(const s in acc){const a=acc[s];SL[s]=[a[0]/a[3],a[1]/a[3],a[2]/a[3]];}}
 const FAL=[18,48,88,122].map(d=>{const a=d*Math.PI/180,x=0.293,r=Math.sqrt(1-x*x),q=lmap(x,r*Math.cos(a),r*Math.sin(a));return [q[0],q[1],q[2]+0.015];});
 const RL=[FAL[3],[0.17,0.08,0.98],[0.18,-0.22,1.1]];
 let liverMesh=null;
 function liver(cf){
  const ge=LG.clone(),a=ge.attributes.position.array,n=a.length/3,col=new Float32Array(n*3),bc=lin(cf.lcol),c=new T.Color();
  for(let i=0;i<n;i++){
   let [X,Y,Z]=lmap(B0[i*3],B0[i*3+1],B0[i*3+2]);const s=seg(X,Y,Z);
   if(cf.rs!==1&&X<-0.7){const q=1-(1-cf.rs)*Math.min(1,(-0.7-X)/0.8);X=-0.7+(X+0.7)*q;Y=CEN[1]+(Y-CEN[1])*q;Z*=q;}
   if(cf.cau!==1){const w=Math.max(0,1-Math.hypot(X+0.3,(Y-0.6)*0.8,Z+0.6)/0.65),w2=w*w*(cf.cau-1);Z-=0.3*w2;X+=0.1*w2;Y-=0.1*w2;}
   if(cf.ll!==1&&X>0.15)X=0.15+(X-0.15)*cf.ll;
   if(cf.sc!==1){X=CEN[0]+(X-CEN[0])*cf.sc;Y=CEN[1]+(Y-CEN[1])*cf.sc;Z*=cf.sc;}
   if(cf.nod){const b=Math.sin(9*X+1)*Math.sin(9*Y+2)*Math.sin(9*Z)+0.55*Math.sin(17*X)*Math.sin(15*Y+1)*Math.sin(16*Z+2),dx=X-CEN[0],dy=Y-CEN[1],L=Math.hypot(dx,dy,Z)||1,f=cf.nod*b/L;X+=dx*f;Y+=dy*f;Z+=Z*f;}
   a[i*3]=X;a[i*3+1]=Y;a[i*3+2]=Z;
   if(st.seg)c.set(SC[s]).convertSRGBToLinear();else c.copy(bc);
   if(cf.mot){const m=0.5+0.5*Math.sin(13*X)*Math.sin(11*Y+2)*Math.sin(12*Z+1),per=Math.min(1,Math.hypot(X+0.35,Y-0.9,Z+0.6)/1.6);c.multiplyScalar(1-cf.mot*m*per);}
   col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;
  }
  ge.setAttribute('color',new T.BufferAttribute(col,3));ge.computeVertexNormals();
  const m=new T.Mesh(ge,new T.MeshPhysicalMaterial({vertexColors:true,roughness:0.5,metalness:0,clearcoat:0.7,clearcoatRoughness:0.28,transparent:true,opacity:opv,depthWrite:opv>0.97}));m.renderOrder=2;return m;
 }

 /* fixed paths */
 const HIL=[-0.47,0.33,0.02];
 const TR={r:[HIL,[-0.9,0.45,0.05],[-1.45,0.55,0.05]],l:[HIL,[0,0.5,0.18],[0.55,0.62,0.25]]};
 const BR=[[[-1.45,0.55,0.05],[-2,0.95,0.3]],[[-1.45,0.55,0.05],[-1.95,0.3,-0.35]],[[-0.9,0.45,0.05],[-1.15,0.95,0.45]],[[-0.9,0.45,0.05],[-1.1,0.3,0.5]],[[0.55,0.62,0.25],[1.15,0.85,0.05]],[[0.55,0.62,0.25],[0.95,0.72,0.35]],[[0,0.5,0.18],[-0.05,0.95,0.55]]];
 const HV=[[[-2.05,0.55,-0.25],[-1.3,0.95,-0.55],[-0.48,1.3,-0.82]],[[-0.85,0.25,0.55],[-0.6,0.85,-0.1],[-0.36,1.33,-0.78]],[[1,0.85,0.05],[0.35,1.05,-0.4],[-0.24,1.32,-0.8]]];
 const CBD=[[-0.6,-0.08,0.06],[-0.72,-0.55,-0.05],[-0.88,-1.05,-0.15],[-1.15,-1.45,-0.08]];
 const PAN=[[-0.85,-1.38,-0.05],[-0.15,-1.12,0.02],[0.6,-0.98,-0.3],[1.45,-0.62,-0.68],[1.9,-0.35,-0.85]];
 const PD=[[1.85,-0.37,-0.84],[1.45,-0.62,-0.68],[0.6,-0.98,-0.3],[-0.15,-1.12,0.02],[-0.85,-1.38,-0.05],[-1.15,-1.45,-0.08]];
 const DUO=[[-0.15,-0.7,0.45],[-0.8,-0.85,0.25],[-1.28,-1.0,0],[-1.32,-1.6,-0.05],[-1.05,-2.0,-0.15],[-0.2,-2.12,-0.3],[0.45,-1.85,-0.35],[0.55,-1.5,-0.3]];
 const PUV=[[0,0.5,0.2],[0.12,0.3,0.95],[0.16,-0.5,1.22],[0.06,-1.6,1.28]];
 const PVO=[0,-0.03,-0.11],HAO=[0.03,0.04,-0.05];
 const GBN=new T.Vector3(-0.68,0.05,0.28),GBF=new T.Vector3(-0.92,-0.33,1.02);
 let gN=GBN.clone(),gD=new T.Vector3(0,-1,0),gL=1;
 const gbAt=(u,dy,dx)=>{const v=gN.clone().addScaledVector(gD,gL*u);v.y+=dy||0;v.x+=dx||0;return v.toArray();};
 function gbBuild(cf){
  gN=GBN.clone();gD=GBF.clone().sub(GBN);gL=gD.length()*(0.8+0.2*cf.gbDist);gD.normalize();
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),gD);
  const prof=f=>{const a=[];for(let i=0;i<=30;i++){const u=i/30;a.push(new T.Vector2(0.22*cf.gbDist*f*Math.sqrt(Math.max(0,Math.sin(Math.PI*Math.pow(u,1.6)))),u*gL));}return a;};
  const mk=(f,c,o)=>{const m=new T.Mesh(new T.LatheGeometry(prof(f),40),mat(c,o));m.quaternion.copy(q);m.position.copy(gN);dyn.add(m);return m;};
  mk(1,'#5d8e36',cf.gbOp<1?tr(cf.gbOp):null);
  if(cf.gbWall)glow(mk(1.34,'#ead9a4',Object.assign({emissive:'#c9433a',emissiveIntensity:0.12},tr(0.3))),0.12);
  if(cf.gbFluid)mk(1.8,'#88c3e2',tr(0.15));
  if(cf.stones)[[0.62,0.07],[0.72,-0.06],[0.8,0.04],[0.68,0],[0.86,-0.02]].forEach(([u,o],i)=>{const v=gN.clone().addScaledVector(gD,gL*u);ball([v.x+o,v.y-0.08*cf.gbDist,v.z+o*0.5],0.06+0.012*(i%2),'#e3c56c');});
  if(cf.neckStone)ball(gbAt(0.13),0.075,'#e3c56c');
  const cy=tube([gN.toArray(),[-0.64,-0.03,0.18],[-0.6,-0.08,0.06]],0.025*cf.ductR,BDc);
  if(cf.cys!=='none')bile(cy,0.025*cf.ductR,cf.bEH==='none'?'stag':cf.bEH,3,0.16);
 }
 function ducts(cf){
  const I=cf.ihR,Rr=cf.ductR;
  const one=(q,r,m,n,o)=>{let cu;if(cf.bead){cu=tube(q,0.024,BDc);const k=Math.max(2,Math.floor(cu.getLength()/0.09));for(let i=0;i<=k;i+=2)ball(cu.getPointAt(i/k).toArray(),0.05,BDc);r=0.04;}else cu=tube(q,r,BDc);bile(cu,r,m,n,0.2,o);};
  one(TR.r,0.04*I,cf.bIH,4,{rev:1});one(TR.l,0.04*I,cf.bIH,4,{rev:1});
  BR.forEach(b=>one(bend(b),0.022*I,cf.bIH,2,{rev:1}));
  one([HIL,[-0.55,0.1,0.06],[-0.6,-0.08,0.06]],0.042*Rr,cf.bEH,3);
  if(cf.cbdSpan<1){const cu=new T.CatmullRomCurve3(CBD.map(V)),up=[],lo=[];for(let i=0;i<=10;i++){up.push(cu.getPoint(i/10*cf.cbdSpan).toArray());lo.push(cu.getPoint(cf.cbdSpan+(1-cf.cbdSpan)*i/10).toArray());}one(up,0.045*Rr,cf.bEH,7);tube(lo,0.04,BDc);}else one(CBD,0.045*Rr,cf.bEH,7);
  const pd=tube(PD,0.025*cf.pdR,BDc);const q=bmode(cf.bPD,6,0.22);if(q)flow(pd,0.025*cf.pdR,'s',q[0],q[1],q[2]);
 }
 const ascites=()=>{ball([-0.35,-0.35,0.2],1,'#7fb7d8',tr(0.1),[2.75,1.7,1.65]);tag('Ascites',[-2.3,-1.1,0.8],'pl');};
 const cirTags=()=>{tag('Nodular surface',[-2.05,1.35,0.6],'pl');tag('Enlarged caudate',[-0.15,0.5,-1.1],'pl');tag('Splenomegaly',[2.6,1.45,-0.9],'pl');};
 const FX={
  steatosis(){ball([-0.72,0.3,0.42],0.2,'#9b3a2f');tag('Pale, enlarged fatty liver',[-1.9,1.65,0.5],'pl');tag('Focal fat sparing',[-0.72,0.6,0.75],'pl');},
  hepatitis(){[TR.r,TR.l].forEach(q=>tube(off(q,PVO),0.13,'#e6eefa',tr(0.25)));BR.forEach(b=>tube(off(bend(b),PVO),0.09,'#e6eefa',tr(0.25)));tag('Periportal edema',[-1.5,0.8,0.35],'pl');tag('Thick gallbladder wall',gbAt(1.05,-0.25),'pl');tag('Swollen liver',[-1.95,1.7,0.5],'pl');},
  cirrhosis(){ascites();flow(tube(PUV,0.045,PVc),0.045,'p',9,0.35);flow(tube(squig([0.55,-0.95,-0.55],[0.7,1.05,-0.75],14,0.07,1),0.045,PVc),0.045,'p',9,0.35);cirTags();tag('Reopened paraumbilical vein',[0.25,-0.9,1.3],'pl');tag('Varices',[0.9,0.2,-0.7],'pl');},
  iron(){tag('Iron-dark liver',[-1.9,1.6,0.5],'pl');tag('Spleen spared: genetic type',[2.5,1.15,-0.9],'pl');},
  cyst(){les([-1.2,1.05,0.15],0.28,'#a8d8f0','Simple cyst · seg VIII');},
  hemangioma(){const c=[-1.85,0.45,-0.3],r=0.34;les(c,r,'#5a1838','Hemangioma · seg VI');for(let i=0;i<10;i++){const a=i/10*Math.PI*2;glow(ball([c[0]+Math.cos(a)*r*0.92,c[1]+Math.sin(a)*r*0.92,c[2]+(i%2?0.12:-0.12)],0.08,'#e0507e',{emissive:'#e0507e',emissiveIntensity:0.3}),0.3);}},
  fnh(){const c=[-0.15,0.82,0.42];les(c,0.3,'#e3926e','FNH · central scar',tr(0.55));for(let i=0;i<6;i++){const a=i/6*Math.PI*2,m=new T.Mesh(new T.CylinderGeometry(0.02,0.02,0.26,6),mat('#fff5e8'));m.position.set(c[0]+Math.cos(a)*0.13,c[1]+Math.sin(a)*0.13,c[2]);m.rotation.z=a-Math.PI/2;dyn.add(m);}ball(c,0.06,'#fff5e8');flow(tube([[0.03,0.54,0.13],[-0.06,0.7,0.3],c],0.02,HAc),0.02,'a',5,0.9);},
  adenoma(){const c=[-1.05,0.35,0.45];les(c,0.32,'#d9b675','Adenoma with bleed',tr(0.7));ball([c[0]+0.08,c[1]-0.05,c[2]+0.05],0.14,'#6e1410');},
  hcc(){const c=[-1.15,1.0,0];les(c,0.38,'#f08a3c','HCC · seg VIII');ball(c,0.43,'#ffd9a8',tr(0.3));[[[-0.87,0.49,0],[-0.9,0.68,0.1],[-0.98,0.82,0.1]],[[-0.87,0.49,0],[-1.05,0.6,-0.12],[-1.2,0.7,-0.1]]].forEach(q=>flow(tube(q,0.022,HAc),0.022,'a',5,1.1));cirTags();tag('Arterial feeders',[-1.3,0.16,0.4],'pl');},
  mets(){[[-1.6,0.9,0.2,0.22],[-0.9,0.62,0.5,0.16],[-2.0,0.4,-0.2,0.2],[0.6,0.75,0.2,0.14],[-0.3,1.05,-0.1,0.18],[-1.3,0.3,-0.4,0.13]].forEach(([a,b,c,r],i)=>les([a,b,c],r,'#efe6d2',i?null:'Metastases'));},
  abscess(){const c=[-1.6,0.55,-0.1];[[0,0,0,0.2],[0.2,0.1,0.05,0.15],[-0.12,0.18,0.1,0.14],[0.08,-0.18,0.1,0.13],[-0.15,-0.1,-0.12,0.12]].forEach(([a,b,z,r],i)=>les([c[0]+a,c[1]+b,c[2]+z],r,'#c9bf4e',i?null:'Abscess · cluster sign'));},
  pvt(){for(let i=0;i<6;i++){const a=i/6*Math.PI*2;flow(tube(squig([-0.05+Math.cos(a)*0.12,-0.95,-0.45+Math.sin(a)*0.12],[-0.45+Math.cos(a)*0.1,0.2,-0.12+Math.sin(a)*0.1],10,0.05,i),0.02,PVc),0.02,'p',3,0.22);}tag('Bland thrombus',[0.15,-0.75,-0.1],'pl');tag('Collateral veins bypass the clot',[-1.05,-0.3,0.1],'pl');},
  'budd-chiari'(){flow(tube([[-0.2,0.55,-0.62],[-0.28,0.66,-0.74],[-0.34,0.74,-0.86]],0.04,HVc),0.04,'v',4,0.4);tag('Clotted hepatic veins: no outflow',[-0.6,1.42,-0.5],'pl');tag('Caudate drains straight to the IVC',[-0.15,0.45,-1.1],'pl');tag('Mottled, congested liver',[-2.0,1.3,0.5],'pl');ascites();},
  stones(){tag('Gallstones',gbAt(0.75,-0.3),'pl');},
  cholecystitis(){tag('Stone stuck in neck',gbAt(0.1,0.3,0.45),'pl');tag('Thick wall',gbAt(0.62,0,-0.62),'pl');tag('Pericholecystic fluid',gbAt(1.05,-0.5,0.1),'pl');},
  'cbd-stone'(cf){glow(ball(new T.CatmullRomCurve3(CBD.map(V)).getPoint(cf.cbdSpan).toArray(),0.13,'#f2d679',{emissive:'#f2d679',emissiveIntensity:0.3}),0.3);tag('Stone in distal CBD',[-0.45,-1.2,0.15],'pl');tag('Bile backs up: dilated ducts',[-1.5,0.8,0.35],'pl');},
  klatskin(){jag(HIL,0.19,'#d6d0c2');tag('Tumor at the duct confluence',[-0.4,0.65,0.3],'pl');tag('Dilated intrahepatic ducts',[-1.6,0.85,0.4],'pl');tag('Normal-size CBD, no bile',[-0.4,-0.6,0.1],'pl');},
  psc(){tag('Beaded intrahepatic ducts',[-1.6,0.85,0.4],'pl');tag('Beaded CBD',[-0.45,-0.6,0.1],'pl');},
  'double-duct'(){ball([-0.84,-1.4,0.04],0.21,'#cfc9bd');tag('Pancreatic head mass',[-0.75,-1.75,0.35],'pl');tag('Dilated CBD',[-0.45,-0.55,0.15],'pl');tag('Dilated pancreatic duct',[0.75,-0.75,0],'pl');tag('Courvoisier gallbladder',gbAt(1.05,-0.3),'pl');}
 };
 const DEF={nod:0,rs:1,cau:1,ll:1,sc:1,lcol:'#9b3a2f',mot:0,spleen:1,scol:'#7a3b5c',gbDist:1,gbWall:0,gbFluid:0,gbOp:1,stones:0,neckStone:0,ductR:1,ihR:1,bead:0,pdR:1,pancOp:1,pvClot:0,asc:0,duoOp:1,pvF:1,haF:1,hvF:1,bIH:'run',bEH:'run',bPD:'run',cbdSpan:1,cys:'run'};
 const dispose=gr=>{gr.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});while(gr.children.length)gr.remove(gr.children[0]);};
 const build=(p,o)=>{
  if(p)cur=p;if(o){if(o.seg!==undefined)st.seg=o.seg;if(o.op)opv=o.op;}
  if(!cur)return;p=cur;dispose(dyn);tags=[];flows=[];pulse=[];
  const cf=Object.assign({},DEF,p.m||{}),nm=p.id==='normal',dim=nm?'':'dim',s=cf.spleen,pu=Math.min(1,cf.pvF*1.5);
  liverMesh=liver(cf);dyn.add(liverMesh);
  tube(FAL,0.012,'#d9c9ad');if(nm)tube(RL,0.014,'#d9c9ad');
  ball([2.45+0.15*(s-1),0.3-0.3*(s-1),-0.95],1,cf.scol,null,[0.42*s,0.75*s,0.32*s]).rotation.z=-0.35;
  if(nm||p.id==='steatosis'){ball([-1.62,-0.92,-1.05],1,'#8f4a3c',null,[0.4,0.62,0.34]).rotation.z=0.2;tag('Right kidney',[-2.15,-1.3,-1.05],dim);}
  flow(tube([[-0.35,-2.4,-0.92],[-0.36,0,-0.9],[-0.35,1.4,-0.86],[-0.33,2.3,-0.8]],0.16,HVc),0.16,'v',14,0.75);
  flow(tube([[0.28,2.3,-1.2],[0.26,0,-1.12],[0.25,-2.4,-1.05]],0.15,'#c43b33'),0.15,'a',14,1.5);
  HV.forEach(q=>flow(tube(q,0.075,cf.hvF?HVc:'#5b5b62'),0.075,'v',6*cf.hvF,0.55));
  flow(tube([[0.1,-2.5,-0.15],[0.05,-1.9,-0.3],[0,-1.15,-0.5]],0.1,PVc),0.1,'p',6,0.45*pu);
  flow(tube([[2.25,0.1,-0.9],[1.5,-0.55,-0.85],[0.7,-1.0,-0.62],[0,-1.15,-0.5]],0.085,PVc),0.085,'p',9,0.45*pu);
  const mpv=tube([[0,-1.15,-0.5],[-0.25,-0.5,-0.3],[-0.45,0.26,-0.12]],0.12,cf.pvClot?'#dcd3c4':PVc);if(!cf.pvClot)flow(mpv,0.12,'p',9,0.5*cf.pvF);
  [TR.r,TR.l].forEach(q=>flow(tube(off(q,PVO),0.075,PVc),0.075,'p',5,0.45*cf.pvF));BR.forEach(b=>flow(tube(off(bend(b),PVO),0.045,PVc),0.045,'p',3,0.4*cf.pvF));
  flow(tube([[0.25,-0.55,-1.05],[0.2,-0.6,-0.75],[-0.05,-0.6,-0.5],[-0.3,-0.45,-0.3],[-0.42,0,-0.06],[-0.44,0.37,0.02]],0.035,HAc),0.035,'a',9*Math.min(1.5,cf.haF),0.9*cf.haF);
  flow(tube([[0.2,-0.6,-0.75],[0.7,-0.75,-0.8],[1.2,-0.5,-0.9],[1.7,-0.4,-0.8],[2.2,0.05,-0.85]],0.03,HAc),0.03,'a',7,0.9);
  [TR.r,TR.l].forEach(q=>flow(tube(off(q,HAO),0.026,HAc),0.026,'a',4,0.8*cf.haF));BR.forEach(b=>flow(tube(off(bend(b),HAO),0.017,HAc),0.017,'a',2,0.7*cf.haF));
  const po=cf.pancOp<1?tr(cf.pancOp):null;
  tube(PAN,0.13,'#d8a467',po);ball([-0.88,-1.42,-0.1],1,'#d8a467',po,[0.27,0.3,0.25]);
  tube(DUO,0.13,'#c78a86',cf.duoOp<1?tr(cf.duoOp):null);
  ducts(cf);gbBuild(cf);
  [['Liver',[-1.95,1.6,0.45]],['Gallbladder',gbAt(1,0.05,-0.5)],['Common bile duct',[-1.1,-0.9,0]],['Portal vein',[-0.02,-0.82,-0.4]],['IVC',[-0.35,2.15,-0.82]],['Aorta',[0.28,-2.25,-1.05]],['Hepatic veins',[0.35,1.38,-0.5]],['Hepatic artery',[-0.02,-0.42,-0.3]],['Pancreas',[0.75,-1.08,-0.15]],['Duodenum',[-1.45,-1.85,0]],['Spleen',[2.5,1.0+0.6*(s-1),-0.9]]].forEach(([t,v])=>{if(t!=='Spleen'||s<1.15)tag(t,v,dim);});
  if(nm)tag('Falciform ligament',[0.66,0.22,0.9]);
  if(st.seg)for(const k in SL)tag(SN[k],SL[k],'seg');
  if(FX[p.id])FX[p.id](cf);
  mkFlow();
  const box=$('#tags');box.innerHTML=tags.map(t=>`<span class="tag ${t.k}">${t.t}</span>`).join('');tagEls=[...box.children];tagEls.forEach((e,i)=>{tags[i].hw=e.offsetWidth/2;});
 };

 const CAM={home:{p:[0.6,0.9,8.2],t:[-0.2,0.1,0]},wide:{p:[1.2,1.2,9.4],t:[0,-0.1,0]},liver:{p:[-0.9,1.4,6.4],t:[-0.6,0.6,0]},right:{p:[-5,1.4,5.2],t:[-1.0,0.5,0]},hilum:{p:[-0.9,-0.4,5.2],t:[-0.6,-0.3,0]},back:{p:[-1.4,2.6,-6.6],t:[-0.4,0.7,-0.4]},gb:{p:[-2.4,-1.1,5.4],t:[-0.85,-0.2,0.5]},panc:{p:[-0.3,-1.9,5.4],t:[-0.5,-1.0,-0.1]}};
 let F=null,sway=0;
 const fly=k=>{const c=CAM[k]||CAM.home,p1=V(c.p),t1=V(c.t);sway=0;if(rm){C.position.copy(p1);O.target.copy(t1);return;}F={p0:C.position.clone(),t0:O.target.clone(),p1,t1,s:performance.now()};};
 O.addEventListener('start',()=>{F=null;sway=0;});
 const roV=new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;R.setSize(w,h,false);C.aspect=w/h;C.fov=C.aspect<1.15?Math.min(62,38*Math.pow(1.15/C.aspect,0.85)):38;C.updateProjectionMatrix();});roV.observe(view);
 let vis=true,last=0;const ioV=new IntersectionObserver(es=>{vis=es[0].isIntersecting;});ioV.observe(view);
 const pv=new T.Vector3();
 const place=()=>{const w=view.clientWidth,h=view.clientHeight;for(let i=0;i<tags.length;i++){const e=tagEls[i];if(!e)continue;pv.copy(tags[i].v).project(C);if(!st.lab||pv.z>1){e.style.display='none';continue;}const hw=tags[i].hw||40,sx=(pv.x+1)/2*w,sy=(1-pv.y)/2*h;if(sx<-30||sx>w+30||sy<-10||sy>h+10){e.style.display='none';continue;}e.style.display='';e.style.left=Math.max(hw+6,Math.min(w-hw-6,sx)).toFixed(1)+'px';e.style.top=sy.toFixed(1)+'px';}};
 const loop=now=>{
  requestAnimationFrame(loop);if(!vis){last=now;return;}
  const dt=Math.min(0.05,(now-last)/1000||0),t=now/1000;last=now;
  if(F){const q=Math.min(1,(now-F.s)/900),e=q<0.5?2*q*q:1-((-2*q+2)**2)/2;C.position.lerpVectors(F.p0,F.p1,e);O.target.lerpVectors(F.t0,F.t1,e);if(q>=1){F=null;sway=now;}}
  O.autoRotate=!!sway&&!rm;if(O.autoRotate)O.autoRotateSpeed=0.55*Math.sin((now-sway)/1000*0.32)*dt*60;
  if(st.flow)stepFlow(dt,t);
  if(!rm)for(let i=0;i<pulse.length;i++)pulse[i][0].emissiveIntensity=pulse[i][1]*(0.7+0.6*(0.5+0.5*Math.sin(t*2.6)));
  O.update();R.render(S,C);place();
 };
 requestAnimationFrame(loop);
 Object.assign(HB.scene,{ok:true,build,fly,home:()=>fly(cur&&cur.cam),
  set(k,v){st[k]=v;if(k==='seg')build();else if(k==='flow'&&pts)pts.visible=v;else if(k==='op'){opv=v;if(liverMesh){liverMesh.material.opacity=v;liverMesh.material.depthWrite=v>0.97;liverMesh.material.needsUpdate=true;}}}});
}
try{if(!window.THREE||!THREE.OrbitControls)throw new Error('no lib');init();}
catch(e){$('#view').classList.add('no3d');$('#hint').textContent='The 3D view needs WebGL and could not start here. Everything below still works.';}
}
