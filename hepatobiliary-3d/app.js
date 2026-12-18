/* Page wiring: picker, text panels, routing */
{
const HB=window.HB,$=s=>document.querySelector(s),P=HB.P,sc=HB.scene;
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const G=[...new Set(P.map(p=>p.g))];
$('#pick').innerHTML=G.map(g=>`<div class="grp"><b>${esc(g)}</b>${P.filter(p=>p.g===g).map(p=>`<button class="chip" id="c-${p.id}" data-id="${p.id}" aria-pressed="false">${esc(p.n)}</button>`).join('')}</div>`).join('');
$('#six').innerHTML=HB.NUMS.map(([b,s,m])=>`<div class="num"><b>${esc(b)}</b><span>${esc(s)}</span><small>${esc(m)}</small></div>`).join('');
const MOD=[['Ultrasound','us'],['CT','ct'],['MRI · nuclear medicine','mr']];
let cur=P[0];
const T=(id,t)=>{$(id).textContent=t;};
function card(p){
 const nm=p.id==='normal',i=P.indexOf(p),a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length];
 T('#gn',nm?'Start here':p.g);T('#nm',p.t);T('#sm',p.s);T('#an',p.a);
 T('#wl',p.wl||'Who gets it');T('#who',p.who);T('#cl',p.cl||'Clues');T('#clu',p.clu);
 T('#mh',nm?'How it works, up close':'What goes wrong, up close');T('#mcap',p.cap);
 $('#chain').innerHTML=p.chain.map(([h,t])=>`<li><b>${esc(h)}</b><span>${esc(t)}</span></li>`).join('');
 T('#nl',p.nl||'What it can lead to');$('#next').innerHTML=p.next.map(t=>`<li>${esc(t)}</li>`).join('');
 $('#mod').innerHTML=MOD.map(([n,f])=>`<div><h3>${n}</h3><p class="find">${esc(p[f][0])}</p><p class="why"><b>Why</b> ${esc(p[f][1])}</p></div>`).join('');
 T('#sign',p.sign);T('#pearl',p.pearl);T('#labnote',p.lab);
 T('#pvn',a.n);T('#nxn',b.n);$('#bPrev').dataset.id=a.id;$('#bNext').dataset.id=b.id;
 document.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.id===p.id)));
}
const sync=()=>{[['#bSeg','seg'],['#bLab','lab'],['#bFlow','flow']].forEach(([b,k])=>$(b).setAttribute('aria-pressed',String(!!sc.state[k])));};
function select(id){
 const p=P.find(q=>q.id===id)||P[0];cur=p;
 card(p);HB.micro.set(p);HB.lab.set(p);$('#side').scrollTop=0;
 if(sc.ok){const op=(p.m&&p.m.op)||0.62;$('#op').value=op;sc.build(p,{seg:p.id==='normal',op});sc.fly(p.cam);}
 sync();
}
const go=id=>{if(location.hash.slice(1)===id)select(id);else location.hash=id;};
$('#pick').addEventListener('click',e=>{const b=e.target.closest('.chip');if(b)go(b.dataset.id);});
addEventListener('hashchange',()=>select(location.hash.slice(1)));
[['#bSeg','seg'],['#bLab','lab'],['#bFlow','flow']].forEach(([b,k])=>$(b).addEventListener('click',()=>{sc.set(k,!sc.state[k]);sync();}));
$('#op').addEventListener('input',e=>sc.set('op',+e.target.value));
$('#bHome').addEventListener('click',()=>sc.home());
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
['#bPrev','#bNext'].forEach(b=>$(b).addEventListener('click',e=>{go(e.currentTarget.dataset.id);$('main').scrollIntoView({behavior:rm?'auto':'smooth',block:'start'});}));
select(location.hash.slice(1));
}
