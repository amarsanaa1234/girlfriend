// Гүйлгэлтээр явах өгүүлэмж: бүлэг, камер, зураг, асуулт, захидал
(()=>{
const{T,clamp,lerp,ss,rng,tex,reduced,mobile}=L,CFG=window.CFG,E=window.EARTH,$=(s,r=document)=>r.querySelector(s),el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e},esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const nf=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'\u202f');
let W=innerWidth,H=innerHeight,portrait=W<H*.9;
// ---------- зургууд
const PH=CFG.photos,found=new Map(),EXT=['.jpg','.jpeg','.png'];
function resolve(f){if(!found.has(f))found.set(f,new Promise(r=>{let i=0;const im=new Image(),go=()=>{im.src='photos/'+f+(/\.\w+$/.test(f)?'':EXT[i])};im.onload=()=>r({src:im.src,ar:im.naturalWidth/im.naturalHeight,wide:im.naturalWidth>im.naturalHeight*1.08});im.onerror=()=>{if(++i<EXT.length&&!/\.\w+$/.test(f))go();else r(null)};go()}));return found.get(f)}
const HUE=[['#ff9a76','#e2446f'],['#7cc6d8','#4b5fb8'],['#ffb870','#e0508a'],['#8bd0a8','#2f7f92'],['#f58fb0','#8b3a8f']];
const art=(f,i)=>{const[a,b]=HUE[i%HUE.length],id='g'+f.replace(/\W/g,'')+Math.random().toString(36).slice(2,6);return`<svg class="art" viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}" x2=".4" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="200" height="250" fill="url(#${id})"/><circle cx="${i%2?150:52}" cy="62" r="25" fill="#fff" opacity=".5"/><path d="M0 178q50-46 100-14t100-26v112H0z" fill="#fff" opacity=".16"/><path d="M52 250c0-52 12-72 34-72s34 20 34 72z" fill="#0d3a4a" opacity=".62"/><circle cx="86" cy="156" r="18" fill="#0d3a4a" opacity=".62"/><path d="M96 250c0-46 10-64 30-64s30 18 30 64z" fill="#5a1130" opacity=".72"/><path d="M109 168a17 17 0 0 1 34 0c0 14 4 24 2 34h-38c-2-10 2-20 2-34z" fill="#5a1130" opacity=".72"/><text x="100" y="30" text-anchor="middle">${esc(f)}.jpg</text></svg>`};
const queue=[];
function pic(p,i,cls=''){const f=el('figure','pic '+cls+(p.cap?'':' nocap'),`<span class="im">${art(p.f,i)}</span><figcaption>${esc(p.cap||'')}</figcaption>`);queue.push([f,p]);f.onclick=()=>zoom(f,p);return f}
function load(f,p){resolve(p.f).then(r=>{if(!r)return;const im=new Image();im.alt=p.cap||'';im.src=r.src;const put=()=>{$('.im',f).replaceChildren(im);if(f.classList.contains('pic')&&!f.classList.contains('mini')){f.style.setProperty('--ar',clamp(r.ar,.7,1.4).toFixed(3));if(r.wide)f.classList.add('wide')}f._src=r.src};im.decode?im.decode().then(put,put):put()})}
const box=$('#box');function zoom(f,p){if(!f._src)return;$('img',box).src=f._src;$('p',box).textContent=p.cap||'';box.showModal()}$('button',box).onclick=()=>box.close();box.onclick=e=>e.target===box&&box.close();
// ---------- бүлгүүд
const days=Math.round((Date.UTC(2026,6,18)-Date.UTC(2026,0,2))/864e5);
const V=(lat,lon,d,tilt=0,head=0)=>({lat,lon,d,tilt,head});
function K(t,ks){let i=0;while(i<ks.length-2&&t>ks[i+1][0])i++;const[a,A]=ks[i],[b,B]=ks[i+1],k=ss(a,b,t);return{lat:lerp(A.lat,B.lat,k),lon:lerp(A.lon,B.lon,k),d:Math.exp(lerp(Math.log(A.d),Math.log(B.d),k)),tilt:lerp(A.tilt,B.tilt,k),head:lerp(A.head,B.head,k),alt:0}}
const mix=(a,b,k)=>({lat:lerp(a.lat,b.lat,k),lon:lerp(a.lon,b.lon,k),d:Math.exp(lerp(Math.log(a.d),Math.log(b.d),k)),tilt:lerp(a.tilt,b.tilt,k),head:lerp(a.head,b.head,k),alt:lerp(a.alt||0,b.alt||0,k)});
const fly=(p)=>Math.min(ss(0,.05,p),ss(1,.95,p));
let G;const at=(arc,p,d,tilt,head=0)=>({...G.latlon(G.arcs[arc].fn(p)),d,tilt,head});
const CH=[
{id:'intro',n:'Эхлэл',len:130,scene:'globe',st:t=>({cam:K(t,[[0,V(18,62+time*1.2%360*.0+0,300,0,0)],[1,V(40,100,150,14)]]),spin:1-ss(.2,.9,t)})},
{id:'mongolia',n:'Улаанбаатар',len:170,scene:'globe',date:'2026 оны 1-р сар',place:'Улаанбаатар',st:t=>({cam:K(t,[[0,V(40,100,150,14)],[.5,V(46.5,104,52,34)],[1,V(47.85,106.9,9,30)]]),hl:{mn:ss(.1,.4,t)*ss(1,.86,t)},lb:{ub:ss(.2,.4,t)}})},
{id:'winter',n:'Гаргаж өгсөн өдөр',len:640,scene:'winter',night:.8,date:t=>t<.585?'Явахын өмнө':'1-р сарын 2',place:'Улаанбаатар',pics:'farewell',win:[.13,.92],pin:[-1.2,1.3,.6]},
{id:'flight1',n:'Австрали руу',len:290,scene:'globe',date:'1-р сарын 2',place:'Улаанбаатар – Сидней',km:['ub','syd'],st:t=>{const p=ss(.1,.88,t)*.55+clamp((t-.1)/.78)*.45;return{cam:mix(mix(V(47.9,106.9,14,28),at('a1',clamp(p+.04),62,40,-14),ss(0,.24,t)),V(-31,146,46,34,-8),ss(.72,.95,t)),arcs:{a1:[p,1]},planes:[[0,'a1',p,fly(p)]],hl:{mn:ss(.3,.1,t),au:ss(.6,.85,t)},lb:{ub:ss(.5,.3,t),syd:ss(.66,.8,t)},km:p}}},
{id:'apart',n:'Хоёр хот',len:360,scene:'globe',date:'1–7-р сар',place:'Улаанбаатар, Сидней',st:t=>({cam:K(t,[[0,V(-31,146,46,34,-8)],[.32,V(8,portrait?131:142,portrait?152:190,0)],[1,V(9,portrait?130:140,portrait?146:180,0)]]),arcs:{a1:[1,ss(.4,.2,t)],love:[1,ss(.25,.45,t),1]},hl:{mn:ss(.2,.4,t),au:1},lb:{ub:ss(.12,.24,t)*ss(.4,.3,t),syd:portrait?ss(.75,.6,t):1}})},
{id:'meet',n:'Хоёр тэнгэрээс',len:470,scene:'globe',date:t=>t<.36?'7-р сарын 14':'7-р сарын 18',place:t=>t<.36?'Улаанбаатар – Токио':t<.84?'Токио, Сидней – Бали':'Бали',st:t=>{const p=ss(.07,.3,t),q=ss(.44,.82,t),near=ss(.62,.84,t);return{cam:t<.36?mix(mix(V(9,128,166,0),at('b1',p,46,36),ss(0,.12,t)),V(36,138,52,30),ss(.28,.36,t)):K(t,[[.36,V(36,138,52,30)],[.47,V(3,131,portrait?142:172,0)],[.6,V(-9,129,portrait?125:145,4)],[.84,V(-8.5,115.2,17,26)],[.92,V(-8.55,115.18,11,30)],[1,V(-8.55,115.18,6,30)]]),
  arcs:{b1:[p,ss(0,.05,t)*(1-near)],a2:[q,ss(.4,.46,t)],b2:[q,ss(.4,.46,t)]},planes:[[1,t<.36?'b1':'b2',t<.36?p:q,t<.36?fly(p):fly(q)],[0,'a2',q,t<.36?0:fly(q)]],hl:{mn:ss(.16,.05,t),jp:ss(.18,.3,t)*ss(.7,.5,t),id:ss(.46,.6,t)*ss(.86,.7,t),au:ss(.4,.48,t)*ss(.75,.6,t),bali:ss(.68,.82,t)},hearts:ss(.8,.88,t)*ss(1,.95,t),lb:{ub:ss(.2,.12,t),tokyo:ss(.18,.26,t)*ss(.66,.56,t),syd:ss(.4,.48,t)*ss(.66,.56,t),bali:ss(.5,.6,t)}}}},
{id:'ubud',n:'Убуд',len:640,scene:'ubud',night:0,date:'7-р сар',place:'Убуд, Бали',pics:'ubud',win:[.11,.93],pin:[1.2,2.2,6.2],nights:[0,3]},
{id:'seminyak',n:'Семиньяк',len:640,scene:'seminyak',night:.08,date:'7-р сар',place:'Семиньяк, Бали',pics:'seminyak',win:[.11,.93],pin:[1.3,.8,1.1],nights:[3,6]},
{id:'penida',n:'Нуса Пенида',len:640,scene:'penida',night:0,date:'7-р сар',place:'Нуса Пенида',pics:'penida',win:[.11,.93],pin:[-3.3,5.2,-3.6],nights:[6,8]},
{id:'know',n:'Арван шөнө',len:640,scene:'seminyak',night:1,date:'7-р сар',place:'Бали',pics:'know',win:[.12,.94],pin:[1.3,.8,1.1],nights:[8,10.99]},
{id:'bye',n:'Буцах нислэг',len:400,scene:'globe',date:'7-р сарын 28',place:t=>t<.55?'Бали':'Сөүл – Улаанбаатар',st:t=>{const p=ss(.14,.56,t),r=ss(.58,.88,t);return{cam:K(t,[[0,V(-8.55,115.18,9,24)],[.18,V(-6,117,60,20)],[.46,V(4,130,portrait?140:170,0)],[.62,V(30,124,74,22)],[.86,V(44,113,62,28)],[1,V(30,118,130,6)]]),arcs:{a3:[p,1],b3:[p,1],b4:[r,ss(.55,.6,t)]},planes:[[0,'a3',p,fly(p)],[1,t<.57?'b3':'b4',t<.57?p:r,t<.57?fly(p):fly(r)]],hl:{bali:ss(.3,.1,t),au:ss(.4,.55,t)*ss(.75,.6,t),kr:ss(.45,.56,t)*ss(.85,.75,t),mn:ss(.7,.85,t)},lb:{bali:ss(.42,.25,t),syd:ss(.4,.5,t)*ss(.66,.58,t),seoul:ss(.42,.52,t)*ss(.86,.78,t),ub:ss(.72,.84,t)}}}},
{id:'call',n:'Видео дуудлага',len:520,scene:'call',night:1,date:'8-р сар',place:'Улаанбаатар, Сидней'},
...CFG.months.map((m,i)=>({id:m.k,n:m.name,len:270,scene:'love',mood:t=>i+t*.95,month:m,date:m.name,place:'2026'})),
{id:'heart',n:'Нэг жил',len:260,scene:'love',mood:t=>3.4+t*.5,date:'2026',place:''},
{id:'quiz',n:'Асуулт',live:1,scene:'love',mood:()=>1.25},
{id:'letter',n:'Захидал',live:1,scene:'love',mood:()=>.9},
{id:'fin',n:'2027',live:1,scene:'globe',fin:1,st:t=>({cam:K(t,[[0,V(24,105,170,0)],[.9,V(14,125,260,0)]]),spin:.5,arcs:{o1:[2,1,1],o2:[2,1,1]},orbit:1,hl:{mn:1,au:1,bali:1}})},
];
let time=0;
// ---------- DOM
const story=$('#story'),caps=$('#caps'),pics=$('#photos'),labels=$('#labels');
for(const c of CH){c.sec=el('section');c.sec.id=c.id;if(!c.live)c.sec.style.height=c.len+'vh';story.append(c.sec);c.caps=[];c.pic=[]}
const by=Object.fromEntries(CH.map(c=>[c.id,c]));
function cap(c,html,a,b,cls=''){const e=el('div','cap '+cls,html);caps.append(e);c.caps.push({e,a,b});return e}
const t2=([h,p])=>`<h2>${esc(h)}</h2><p>${esc(p)}</p>`;
const spread=(id,wins,cls)=>CFG.text[id].forEach((x,i)=>cap(by[id],t2(x),...wins[i],cls||(by[id].pics?'side':'')));
cap(by.intro,`<h1>${esc(CFG.title)}</h1><p>${esc(CFG.subtitle)}</p><div id="hint">Доош гүйлгээрэй</div>`,-1,.62,'hero');
spread('mongolia',[[.3,.86]]);spread('winter',[[.04,.55],[.6,.95]]);spread('flight1',[[.1,.9]]);
cap(by.apart,`<span class="big" id="days">0</span><h2>хоног</h2><p>1-р сарын 2-ноос 7-р сарын 18 хүртэл</p>`,.62,.96);spread('apart',[[.22,.56]]);
spread('meet',[[.04,.34],[.42,.76],[.83,.96]]);for(const k of['ubud','seminyak','penida'])spread(k,[[.05,.95]]);
cap(by.know,t2(CFG.text.know[0])+`<ul>${CFG.knew.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`,.03,.96,'know');
spread('bye',[[.03,.44],[.5,.94]]);spread('call',[[.05,.33],[.38,.64],[.69,.95]],'call');
CFG.months.forEach(m=>cap(by[m.k],`<span class="mn">${esc(m.n)}</span><h2>${esc(m.name)}</h2><p>${esc(m.t)}</p>`,.02,.33,'mid month'));
spread('heart',[[.55,.99]],'mid');
for(const c of CH)if(c.pics)c.pic=PH[c.pics].map((p,i)=>{const f=pic(p,i);pics.append(f);return f});
by.apart.pic=PH.apart.map((p,i)=>{const f=pic(p,i,i?'him':'her');pics.append(f);return f});
for(const m of CFG.months)by[m.k].pic=PH[m.k].map((p,i)=>{const f=pic(p,i+1);pics.append(f);return f});
const HP=['.XX.XX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'].flatMap((r,y)=>[...r].map((c,x)=>c==='X'?[x-3,y-2.4]:0).filter(Boolean));
{const all=CFG.heart||[];by.heart.pic=HP.map((_,i)=>{const f=pic({f:all[i%all.length]},i,'mini nocap');pics.append(f);return f})}
{const[a,b]=PH.call;const A=$('#phone .ph-a'),B=$('#phone .ph-b');[[A,a,4],[B,b,1]].forEach(([n,p,i])=>{n.innerHTML=`<span class="im">${art(p.f,i)}</span>`;by.call.pic.push(n);n._p=p;queue.push([n,p])})}
$('#nights').innerHTML='<i></i>'.repeat(10)+'<b></b>';
const lb={};for(const k in CFG.cities){const c=CFG.cities[k],e=el('div','lb'+(k==='syd'?' dn':''),`<i></i><div><b><img src="${E.flags[c.flag]}" alt="">${esc(c.name)}</b><span>${esc(c.country)}</span></div>`);labels.append(e);lb[k]=e}
const nav=$('#nav');CH.forEach(c=>{const b=el('button');b.type='button';b.title=c.n;b.setAttribute('aria-label',c.n);b.onclick=()=>{stop();scrollTo({top:c.top+(c.live?H*.1:c===CH[0]?0:c.h*.1-H*.5),behavior:'instant'})};nav.append(b);c.nb=b});
// ---------- захидал, төгсгөл нь бүх асуултад хариулсны дараа л нээгдэнэ
let locked=true;const lockd=[by.letter,by.fin];lockd.forEach(c=>{c.sec.hidden=true;c.nb.hidden=true});function unlock(){if(!locked)return;locked=false;lockd.forEach(c=>{c.sec.hidden=false;c.nb.hidden=false});measure()}
// ---------- асуулт
{const s=by.quiz.sec;s.className='live';s.innerHTML='<div id="q"></div>';const q=$('#q'),QS=CFG.questions,HS='M29 53C-10 26 2 0 16 0c8 0 13 6 13 11C29 6 34 0 42 0 56 0 68 26 29 53Z';let n=0;
 const pips=()=>`<p class="cnt">Асуулт ${n+1} / ${QS.length}. Бүгдэд нь хариулбал захидал нээгдэнэ.</p><div class="st" aria-hidden="true">${QS.map((_,i)=>`<i class="${i<=n?'on':''}"></i>`).join('')}</div>`;
 const answer=(txt)=>{const a=$('.an',q);if(a.childElementCount)return;const last=n===QS.length-1;if(last)unlock();a.innerHTML=`<p>${esc(txt)}</p><button class="nx" type="button">${last?'Захидлаа нээх':'Дараагийн асуулт'}</button>`;$('.nx',a).onclick=()=>{if(last)$('#env').scrollIntoView({behavior:reduced?'auto':'smooth',block:'center'});else{n++;show()}}};
 const burst=(x,y)=>{if(reduced)return;for(let i=0;i<16;i++){const h=el('i','',`<svg viewBox="-6 -2 70 58" width="${14+Math.random()*20}"><path d="${HS}" fill="${['#fff','#ffd0dd','#ff5f92','#35d6ea'][i%4]}"/></svg>`);h.style.cssText=`position:fixed;left:${x}px;top:${y}px;pointer-events:none;z-index:20`;document.body.append(h);const a=Math.random()*6.28,d=70+Math.random()*170;h.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-90}px) scale(1) rotate(${(Math.random()-.5)*80}deg)`,opacity:0}],{duration:900+Math.random()*700,easing:'cubic-bezier(.1,.7,.3,1)'}).onfinish=()=>h.remove()}};
 const mid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
 const kinds={
  always(Q){const o=$('.op',q);o.onclick=e=>{const b=e.target.closest('button');if(!b||o.dataset.x)return;o.dataset.x=1;const w=o.children[Q.win],fin=()=>{o.classList.add('done');w.classList.add('win');burst(...mid(w));answer(Q.a)};if(b===w)return fin();b.classList.add('oops');const f=$('#fly'),R=o.getBoundingClientRect(),p=x=>{const r=mid(x);return`translate(${r[0]-R.left-22}px,${r[1]-R.top-22}px)`};f.style.transition='none';f.style.transform=p(b);f.style.opacity=1;f.offsetWidth;f.style.transition='';setTimeout(()=>f.style.transform=p(w),260);setTimeout(()=>{f.style.opacity=0;fin()},1080)}},
  same(Q){const o=$('.op',q);o.onclick=e=>{const b=e.target.closest('button');if(!b||o.dataset.x)return;o.dataset.x=1;[...o.querySelectorAll('button')].forEach((x,i)=>setTimeout(()=>{x.textContent=Q.flip;x.style.background='#c4124a';x.style.color='#fff';burst(...mid(x))},i*230));setTimeout(()=>answer(Q.a),900)}},
  runaway(Q){const o=$('.op',q),[y,x]=o.querySelectorAll('button');let k=0;const run=e=>{if(o.dataset.x)return;e&&e.preventDefault();k++;x.textContent=Q.no[Math.min(k,Q.no.length-1)];const w=Math.min(o.clientWidth,W-40);x.style.transform=`translate(${(Math.random()*.7-.8)*w*.6}px,${(k%2?1:-1)*(90+Math.random()*60)}px) rotate(${(Math.random()-.5)*24}deg)`;y.style.transform=`scale(${Math.min(1.35,1+k*.07)})`};
   x.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&run(e));x.addEventListener('pointerdown',run);x.onclick=()=>{k>2?(x.textContent=Q.yes):run()};y.onclick=()=>{if(o.dataset.x)return;o.dataset.x=1;x.style.transform='';x.textContent=Q.yes;y.style.transform='';o.classList.add('done');y.classList.add('win');x.classList.add('win');burst(...mid(y));answer(Q.a)}},
  photos(Q){const o=$('.ph4',q);o.onclick=e=>{const b=e.target.closest('button');if(!b||o.dataset.x)return;o.dataset.x=1;const l=[...o.children];[b,...l.filter(x=>x!==b)].forEach((x,i)=>setTimeout(()=>{x.classList.add('on');burst(...mid(x))},i*330));setTimeout(()=>answer(Q.a),1500)}},
  near(Q){const r=$('input',q),o=$('output',q),K0=G?G.km('ub','syd'):9000;let d=0;const put=v=>{r.style.setProperty('--f',v+'%');o.textContent=nf(K0*(1-v/100))+' км'};put(0);r.oninput=()=>d||put(+r.value);r.onchange=()=>{if(d)return;d=1;r.disabled=true;const a=+r.value,t0=performance.now(),go=t=>{const k=clamp((t-t0)/1600),z=k*k*(3-2*k);r.value=lerp(a,100,z);put(+lerp(a,100,z));k<1?requestAnimationFrame(go):(burst(...mid(o)),answer(Q.a))};requestAnimationFrame(go)}},
  slider(Q){const r=$('input',q),o=$('output',q);let d=0;r.oninput=()=>{if(d)return;r.style.setProperty('--f',r.value+'%');o.textContent=r.value+'%'};r.onchange=()=>{if(d)return;d=1;r.disabled=true;const a=+r.value,t0=performance.now(),go=t=>{const k=clamp((t-t0)/1500),z=k*k*(3-2*k);r.value=lerp(a,100,clamp(z*2));r.style.setProperty('--f',r.value+'%');o.textContent=nf(lerp(a,1000,z))+'%';o.style.transform=`scale(${1+z*.25})`;k<1?requestAnimationFrame(go):(burst(...mid(o)),answer(Q.a))};requestAnimationFrame(go)}},
  hold(Q){const b=$('.hold',q),r=$('rect',b);let v=0,on=0,ok=0,last=0;const loop=t=>{if(ok)return;const dt=Math.min(.05,(t-last)/1000);last=t;v=clamp(v+(on?dt/2.2:-dt*.9));r.setAttribute('y',56-v*58);if(v>=1){ok=1;burst(...mid(b));setTimeout(()=>burst(...mid(b)),250);navigator.vibrate&&navigator.vibrate([40,60,90]);answer(Q.a);return}if(v>0||on)requestAnimationFrame(loop)};const dn=e=>{if(on||e.repeat)return;on=1;last=performance.now();requestAnimationFrame(loop)},up=()=>on=0;
   b.addEventListener('pointerdown',dn);for(const x of['pointerup','pointercancel','pointerleave','blur'])b.addEventListener(x,up);b.addEventListener('keydown',e=>/^( |Enter)$/.test(e.key)&&(e.preventDefault(),dn(e)));b.addEventListener('keyup',up);b.oncontextmenu=e=>e.preventDefault()}};
 const btns=(l,c='')=>`<div class="op ${c}">${l.map(x=>`<button type="button">${esc(x)}</button>`).join('')}<svg id="fly" viewBox="-4 -4 66 62" aria-hidden="true"><path d="${HS}" fill="#c4124a" stroke="#fff" stroke-width="4"/></svg></div>`;
 function show(){const Q=QS[n];q.innerHTML=pips()+`<h2>${esc(Q.q)}</h2>`+(Q.type==='photos'?`<div class="ph4">${Q.o.map((f,i)=>`<button type="button" aria-label="Зураг ${i+1}"><img src="photos/${esc(f)}.jpg" alt=""><svg viewBox="-4 -4 66 62" aria-hidden="true"><path d="${HS}" fill="#e8265c" stroke="#fff" stroke-width="4"/></svg></button>`).join('')}</div>`:Q.type==='slider'||Q.type==='near'?`<div class="sl"><output>0%</output><input id="hug" type="range" min="0" max="100" value="0" aria-label="${esc(Q.q)}"><div><span>${esc(Q.from)}</span><span>${esc(Q.to)}</span></div></div>`:Q.type==='hold'?`<button class="hold" type="button" aria-label="${esc(Q.hint)}"><svg viewBox="-4 -4 66 62"><defs><clipPath id="hc"><rect x="-6" y="56" width="72" height="70"/></clipPath></defs><path d="${HS}" fill="#ffffff30" stroke="#fff" stroke-width="2.4"/><path d="${HS}" fill="#fff" clip-path="url(#hc)"/></svg></button><p>${esc(Q.hint)}</p>`:btns(Q.type==='runaway'?[Q.yes,Q.no[0]]:Q.o,(Q.o||[]).length===3?'three':''))+'<div class="an" aria-live="polite"></div>';kinds[Q.type](Q)}
 show();
 // ---------- захидал
 const l=by.letter.sec;l.className='live';const LT=CFG.letter,w=s=>s.split(' ').map(x=>`<span class="w">${esc(x)}</span>`).join(' ');
 l.innerHTML=`<div id="env"><button class="seal" type="button"><svg viewBox="-2 -2 62 58" aria-hidden="true"><path d="${HS}" fill="#d01f4f"/></svg><span>Дарж нээгээрэй</span></button><article class="paper"><p>${w(LT.to)}</p>${LT.body.map(x=>`<p>${w(x)}</p>`).join('')}<p>${w(LT.from)}</p></article></div>`;
 $('.seal',l).onclick=()=>{$('#env').classList.add('open');[...l.querySelectorAll('.w')].forEach((x,i)=>setTimeout(()=>x.classList.add('on'),reduced?0:900+i*75));setTimeout(measure,60)};
 const F=CFG.final,f=by.fin.sec;f.className='fin';f.innerHTML=`<div><span class="y">${esc(F.year)}</span><h2>${esc(F.big)}</h2><p>${esc(F.small)}</p><button class="nx" type="button" style="background:#fff;color:#7c1239">Дахин аялах</button></div>`;$('.nx',f).onclick=()=>{stop();scrollTo({top:0,behavior:'instant'})}}
// ---------- 3D
const canvas=$('#gl');let R;try{R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){$('#load').innerHTML='<p style="padding:24px">Энэ төхөөрөмж 3D зураг харуулж чадсангүй. Chrome эсвэл Safari-гаар нээгээд үзээрэй.</p>';return}
R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
// график картын хүчийг хэмжиж зэрэг сонгоно: 2 хүчтэй, 1 дунд (Intel г.м.), 0 утас
L.tier=mobile?0:(()=>{const o=/[?&]q=(\d)/.exec(location.search);if(o)return +o[1];try{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('webgl2',{antialias:false,powerPreference:'high-performance'}),sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);return x},p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 v=vec2(gl_VertexID%2*4-1,gl_VertexID/2*4-1);gl_Position=vec4(v,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;uniform float k;out vec4 o;void main(){vec3 p=vec3(gl_FragCoord.xy*.013,k);float s=0.;for(int i=0;i<70;i++){p=fract(p*1.37+s*.11)*3.1;s+=length(sin(p.yzx*2.1+s))*.07;}o=vec4(vec3(fract(s)),1.);}'));g.linkProgram(p);g.useProgram(p);const u=g.getUniformLocation(p,'k'),b=new Uint8Array(4),run=i=>{g.uniform1f(u,i);g.drawArrays(g.TRIANGLES,0,3);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b)};for(let i=0;i<4;i++)run(i);const t=performance.now();for(let i=0;i<6;i++)run(i+9);const ms=(performance.now()-t)/6;window.__probe=ms;const e=g.getExtension('WEBGL_lose_context');e&&e.loseContext();return ms>3.2?1:2}catch(e){return 1}})();
const prMax=()=>Math.min(devicePixelRatio||1,L.tier===2?2:1.75,Math.sqrt([1.15e6,1.45e6,3.6e6][L.tier]/(innerWidth*innerHeight)));let prK=1,PR=Math.max(.6,prMax());
G=window.makeGlobe(R,CFG);const DI=window.makeDioramas(R),PO=window.makePost(R),dcam=new T.PerspectiveCamera(34,1,.5,220),lcam=new T.PerspectiveCamera(50,1,.1,120);
// үүлэн шилжилт
const cs=new T.Scene(),cc=new T.OrthographicCamera(-1,1,1,-1,-1,1),cl=[],full=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({transparent:true,depthTest:false,toneMapped:false}));cs.add(full);
{const r=rng(77);for(let i=0;i<20;i++){const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex.cloud,transparent:true,depthTest:false,toneMapped:false}));const a=i/20*6.283+r()*.4;m.userData={a,d:.35+r()*.8,s:1.5+r()*1.3,r:r()*6};m.renderOrder=2;cs.add(m);cl.push(m)}}
const cTint=new T.Color(),white=new T.Color(1,1,1);
function clouds(w,q,tint){if(w<=.004)return;cTint.copy(tint||white).lerp(white,.62);full.material.color.copy(cTint);full.material.opacity=ss(.45,.95,w);for(const m of cl){const u=m.userData,o=ss(0,.7,w),z=.7+q*1.15;m.position.set(Math.cos(u.a)*u.d*z,Math.sin(u.a)*u.d*z,0);const s=u.s*(.55+q*.75);m.scale.set(s*Math.max(1,H/W),s*Math.max(1,W/H*.8),1);m.rotation.z=u.r+q*.3;m.material.opacity=o;m.material.color.copy(cTint).lerp(white,.5)}R.clearDepth();R.render(cs,cc)}
// ---------- хэмжээ
let tops=[],total=1;
function measure(){W=innerWidth;H=innerHeight;portrait=W<H*.9;for(const c of CH){c.top=c.sec.offsetTop;c.h=c.sec.offsetHeight}total=document.documentElement.scrollHeight-H;const pw=portrait?Math.min(W*.62,H*.36):Math.min(W*.27,H*.47);document.documentElement.style.setProperty('--pw',pw+'px');document.documentElement.style.setProperty('--cell',Math.min(W*.125,H*.098)+'px');pw_=pw}
let pw_=300,rw=0,rh=0;function size(){const w=innerWidth,h=canvas.clientHeight||innerHeight;if(w!==rw||Math.abs(h-rh)>1){rw=w;rh=h;PR=Math.max(.6,prMax()*prK);R.setPixelRatio(PR);R.setSize(w,h,false)}measure()}
addEventListener('resize',size);new ResizeObserver(measure).observe(story);
// ---------- чирж эргүүлэх, өдөр шөнө, тоглуулах
let drag=0,dragV=0,dx=null;addEventListener('pointerdown',e=>{if(e.target.closest('button,input,a,.pic,dialog,.paper'))return;dx=e.clientX});addEventListener('pointermove',e=>{if(dx==null)return;dragV=(e.clientX-dx)*.006;drag+=dragV;dx=e.clientX});for(const x of['pointerup','pointercancel'])addEventListener(x,()=>dx=null);
const tod=$('#tod'),todr=$('#todr');let over=null;todr.oninput=()=>over=todr.value/100;
let playing=false,py=0;const pb=$('#play');function stop(){playing=false;pb.setAttribute('aria-pressed','false');pb.textContent='Тоглуулах'}pb.onclick=()=>{if(playing)return stop();if(scrollY>by.quiz.top-H*.2)scrollTo({top:0,behavior:'instant'});playing=true;py=scrollY;pb.setAttribute('aria-pressed','true');pb.textContent='Зогсоох'};
for(const x of['wheel','touchstart'])addEventListener(x,e=>{if(playing&&!(e.target.closest&&e.target.closest('#play')))stop()},{passive:true});addEventListener('keydown',e=>{if(playing&&/Arrow|Page|Home|End/.test(e.key))stop()});
// ---------- зургийн хөдөлгөөн
const show=(e,o)=>{const v=o>.01;e.style.opacity=o;e.style.visibility=v?'visible':'hidden';e.style.pointerEvents=o>.7?'auto':'none'};
const put=(e,x,y,s,r,o,z,extra='')=>{e.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%) ${extra} rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`;e.style.zIndex=z;show(e,o)};
function pops(c,t,pin,cover){const n=c.pic.length,[a,b]=c.win,w=(b-a)/n,kn=c.id==='know'&&portrait?.8:1,mx=portrait?W*.5:W*.7,my=portrait?H*(kn<1?.3:.33):H*.47,end=ss(b+.055,b+.005,t);
 c.pic.forEach((e,i)=>{const s0=a+i*w,q=(t-s0)/w,on=ss(0,.34,q),off=i<n-1?ss(.92,1.24,q):0,live=(1+.05*clamp((q-.3)/.7))*kn,gone=ss(3.6,2.9,q);const side=i%2?1:-1,fx=mx+side*(portrait?W*.27:Math.min(W*.19,pw_*.95)),fy=my+(i%3-1)*(portrait?H*.1:H*.17)-(portrait?H*.03:0);
  let x=lerp(lerp(pin.x,mx,on),fx,off),y=lerp(lerp(pin.y,my,on)-Math.sin(on*Math.PI)*H*.05,fy,off),s=lerp(lerp(.05,live,on),portrait?.42:.5,off),r=lerp(lerp(-14*side,1.8*side,on),7*side,off);x=lerp(pin.x,x,end);y=lerp(pin.y,y,end);s*=lerp(.08,1,end);
  put(e,x,y,s,r,ss(0,.1,q)*ss(0,.25,end)*(1-cover)*(n>4?gone:1),off>.5?10+i:30+i)})}
function duo(c,t,cover){const D=3.5-2.45*ss(.14,.52,t)-.17*clamp((t-.52)/.3)-.62*ss(.82,1,t);c.pic.forEach((e,i)=>{const d=D+i*.1,o=ss(3.3,2.3,d)*ss(.34,.62,d)*(1-cover);if(o<=.01||d<=.28)return show(e,0);const sd=i%2?1:-1,k=1/d,fl=Math.sin(time*.8+i*2)*H*.006;put(e,W/2+sd*(portrait?W*.17:W*.158)*k,H*(portrait?.46:.47)+((portrait?sd*H*.145:sd*H*.028)+fl)*k,k*(portrait?.68:1.04),sd*2.4,o,40-i)})}
function tunnel(c,t,cover){if(c.pic.length===2)return duo(c,t,cover);const n=c.pic.length,gp=n>2?1.24:1.75,vv=(2.9+(n-1)*gp)/.93;c.pic.forEach((e,i)=>{const d=3.25+i*gp-t*vv,o=ss(3.1,2.1,d)*ss(.36,.58,d)*(1-cover);if(o<=.01||d<=.3)return show(e,0);const sd=i%2?1:-1,k=1/d,ox=sd*(portrait?W*.13:W*.17),oy=((i%3)-1)*H*.06;put(e,W/2+ox*k,H*.48+oy*k,k*(portrait?1.02:.98),sd*(2+i),o,Math.round(60-d*10),`perspective(900px) rotateY(${(-sd*clamp(d-.8,0,1.6)*16).toFixed(1)}deg)`)})}
const HR=HP.map((_,i)=>{const r=rng(i+3);return[r()*6.283,.8+r()*.6,(r()-.5)*120]});
function heart(c,t,cover){const cell=Math.min(W*.125,H*.098)*1.07,beat=1+.028*Math.pow(Math.max(0,Math.sin(time*3.2)),8)*ss(.5,.65,t);c.pic.forEach((e,i)=>{const k=ss(i*.012,i*.012+.3,t),[a,d,r]=HR[i],o=1-k;put(e,W/2+HP[i][0]*cell*beat+Math.cos(a)*d*W*o,H*.4+HP[i][1]*cell*beat+Math.sin(a)*d*H*o,(1+o*1.4)*beat,r*o,ss(0,.2,k)*(1-cover),20+i)})}
const hide=c=>{for(const e of c.pic)if(e.classList.contains('pic'))show(e,0);for(const k of c.caps)show(k.e,0)};
// ---------- дуудлага
const phone=$('#phone'),chat=$('#chat'),clk=$('#clocks');let shown=-1;const two=n=>String(n).padStart(2,'0');
function call(t,cover){const o=ss(.08,.16,t)*ss(.985,.94,t)*(1-cover);show(phone,o);phone.style.pointerEvents='none';phone.style.transform=`translate(-50%,-50%) translateY(${(1-ss(.08,.18,t))*70}px) rotate(${Math.sin(time*.5)*1.2}deg)`;clk.style.opacity=ss(.04,.1,t)*(1-cover);
 const m=Math.floor(20*60+40+t*235),f=x=>two(Math.floor(x/60)%24)+':'+two(x%60);$('#tub').textContent=f(m);$('#tsy').textContent=f(m+120);const s=Math.floor(t*235*60);$('#ctime').textContent=`${Math.floor(s/3600)}:${two(Math.floor(s/60)%60)}:${two(s%60)}`;
 const n=Math.floor(clamp((t-.17)/.74)*CFG.chat.length*1.001);if(n!==shown){shown=n;const have=chat.childElementCount?+chat.lastChild.dataset.i+1:0;if(n<have||n-have>3)chat.replaceChildren();const mc=portrait?2:3;for(let i=Math.max(chat.childElementCount?+chat.lastChild.dataset.i+1:0,n-mc);i<n;i++){const p=el('p',CFG.chat[i].w,esc(CFG.chat[i].t));p.dataset.i=i;chat.append(p)}while(chat.childElementCount>mc)chat.firstChild.remove()}}
// ---------- гол давталт
let enter=0,ys=0,last=0,cur=null,night=0,mood=0,slow=0,frames=0,jump=null;const whenB=$('#when b'),whenS=$('#when span'),nights=$('#nights'),v3=new T.Vector3();
const val=(f,t)=>typeof f==='function'?f(t):f;
let ema=.012,bad=0;function frame(now){requestAnimationFrame(frame);if(now-last<(gate?14:7.4))return;const raw=(now-last)/1000||.016,dt=Math.min(.1,raw);last=now;if(document.hidden)return;time+=reduced?0:dt;
 // удаан төхөөрөмж дээр нягтралыг буулгана
 if(raw<.25){ema+=(raw-ema)*.06;bad=ema>.0215?bad+1:Math.max(0,bad-2);if(bad>45){bad=0;ema=.014;if(PO.level>0)PO.level--;else if(prK>.6){prK*=.86;rw=0;size()}}}
 if(gate){gateFrame(dt);return}
 if(playing){py+=H*.27*dt;if(py>=by.quiz.top+H*.12){py=by.quiz.top+H*.12;stop()}scrollTo({top:py,behavior:'instant'})}
 const sy=playing?py:scrollY,y=sy<H*.5?sy*2:sy+H*.5;ys=reduced||Math.abs(y-ys)>H*6?y:ys+(y-ys)*(1-Math.exp(-dt*11));
 let i=CH.findIndex(c=>ys<c.top+c.h);if(i<0)i=locked?CH.indexOf(by.quiz):CH.length-1;const c=CH[i],t=clamp((ys-c.top)/c.h);
 // үүл: хоёр өөр ертөнцийн заагт
 const zone=H*.55;let w=0,q=.5;const nx=CH[i+1],pv=CH[i-1];if(nx&&nx.scene!==c.scene){const d=c.top+c.h-ys;if(d<zone){w=1-d/zone;q=w*.5}}if(pv&&pv.scene!==c.scene){const d=ys-c.top;if(d<zone){w=1-d/zone;q=.5+(1-w)*.5}}const cover=ss(.35,.85,w);
 if(cur!==c){pics.style.zIndex='';if(cur){hide(cur);if(cur.id==='call'){show(phone,0);clk.style.opacity=0}cur.nb.classList.remove('on')}if(!cur||cur.scene!==c.scene||cur.night!==c.night){over=null;drag=0;enter=time;if(!cur||cur.scene!==c.scene)night=c.night||0}cur=c;c.nb.classList.add('on');for(const k in lb)show(lb[k],0);near(i)}
 R.clear();const px=canvas.height;
 let pin={x:W/2,y:H/2};
 if(c.scene==='globe'){const s=c.st(t);s.cam={...s.cam};if(s.spin&&!reduced)s.cam.lon+=c.fin?(time-enter)*3:Math.sin(time*.06)*26*s.spin;if(c.fin&&portrait)s.cam.d*=.8;if(s.orbit){const a=(time*.05)%1;s.planes=[[0,'o1',a,1.5],[1,'o2',(a+.02)%1,1.5]]}
  G.apply(s,time,W,H,px/H*1.0*H/H);R.render(G.scene,G.cam);
  for(const k in lb){const o=((s.lb||{})[k]||0)*(1-cover);if(o<.01){show(lb[k],0);continue}const p=G.project(k);lb[k].classList.toggle('dn',k==='syd'?p.y<.8:p.y<.17);lb[k].style.transform=`translate3d(${(p.x*W).toFixed(1)}px,${(p.y*H).toFixed(1)}px,0)`;show(lb[k],p.vis?o:0);lb[k].style.pointerEvents='none'}
  if(c.id==='apart'){$('#days').textContent=Math.round(days*ss(.6,.84,t));c.pic.forEach((_,j)=>{const p=G.project(j?'syd':'ub'),a=[.2,.26,.56][j]??.6,z=ss(a,a+.18,t)*ss(1,.94,t),tx=(portrait?[.3,.72,.4]:[.3,.84,.66])[j%3]*W,ty=(portrait?[.27,.46,.62]:[.34,.36,.62])[j%3]*H;put(c.pic[j],lerp(p.x*W,tx,z),lerp(p.y*H,ty,z),lerp(.04,portrait?[.68,.62,.52][j%3]:[.76,.7,.56][j%3],z)*(1+.05*t),[-4,4,-3][j%3]*z,ss(0,.15,z)*(1-cover),20+j)})}
 }else if(c.scene==='love'){const D=DI.get('love'),m=val(c.mood,t);mood+=(m-mood)*(1-Math.exp(-dt*(Math.abs(m-mood)>1.5?1.6:5)));lcam.aspect=W/H;lcam.position.set(Math.sin(time*.13)*.5+drag*1.5,Math.cos(time*.11)*.3,7);lcam.lookAt(drag*.4,0,-8);lcam.updateProjectionMatrix();lcam.updateMatrixWorld();D.tick(time,(ys-by.sep.top)/H*2.6+time*.35,px,mood,lcam);PO.render(D.scene,lcam,D.fx,time);pics.style.zIndex=c.month?1:'';if(c.month)tunnel(c,t,cover);if(c.id==='heart')heart(c,t,cover);
 }else{const D=DI.get(c.scene),tn=over??c.night;night+=(tn-night)*(1-Math.exp(-dt*4));D.setNight(night);if(over==null)todr.value=night*100;if(dx==null)drag*=Math.exp(-dt*.25);
  const a=W/H,isC=c.scene==='call',k=a<1?1+(1-a)*(isC?1.3:1.55):a<1.4?1.1:1,rr=D.rad*k*lerp(1.45,1,ss(0,.2,t))*lerp(1,.93,t)*(1+.35*ss(.94,1,t)*0),turn=(t-.5)*(isC?.35:.95)+drag+Math.sin(time*.16)*.035+(isC&&portrait?-1.02:.12),e=isC&&portrait?.5:D.el+(portrait?.1:0);
  dcam.aspect=a;dcam.position.set(D.look[0]+Math.sin(turn)*Math.cos(e)*rr,D.look[1]+Math.sin(e)*rr,D.look[2]+Math.cos(turn)*Math.cos(e)*rr);dcam.lookAt(...D.look);D.scene.fog.near=rr+4;D.scene.fog.far=rr+52;
  const has=c.pics?1:0;dcam.setViewOffset(W,H,portrait?0:W*.13*has,portrait?-H*(isC?.02:.15*(has?1:.3)):-H*.0,W,H);dcam.updateProjectionMatrix();dcam.updateMatrixWorld();
  dcam.matrixWorldInverse.copy(dcam.matrixWorld).invert();D.tick(time,t,px,dcam);if(!D.shadowed||(PO.level>1&&frames%2===0)){R.shadowMap.needsUpdate=true;D.shadowed=true}D.fx.focus=rr;PO.render(D.scene,dcam,D.fx,time);
  if(c.pics){v3.set(...c.pin).project(dcam);pin={x:(v3.x+1)/2*W,y:(1-v3.y)/2*H};pops(c,t,pin,cover)}if(isC)call(t,cover);if(c.id==='know')[...c.caps[0].e.querySelectorAll('li')].forEach((l,j,A)=>l.classList.toggle('on',t>.2+j*.6/A.length))}
 const T2=w>0&&(q<.5?nx:c);clouds(w,q,T2&&DI.has(T2.scene)?DI.get(T2.scene).tint:null);
 // бичвэр
 for(const k of c.caps){const o=(k.a<0?1:ss(k.a,k.a+.055,t))*ss(k.b+.045,k.b-.01,t)*(1-cover);show(k.e,o);k.e.style.pointerEvents='none';k.e.style.transform=`translateY(${((k.a<0?0:1-ss(k.a,k.a+.08,t))*34-ss(k.b-.02,k.b+.045,t)*26).toFixed(1)}px)`+(c.month?` scale(${(1+t*(portrait?.3:1.1)).toFixed(3)})`:'')}
 $('#scrim').style.opacity=c.live||c.id==='intro'||c.month?0:1-cover;
 const dl=val(c.date,t)||'',pl=c.km?`${val(c.place,t)}, ${nf(G.km(...c.km)*clamp(c.st(t).km))} км`:val(c.place,t)||'';if(whenB.textContent!==dl)whenB.textContent=dl;if(whenS.textContent!==pl)whenS.textContent=pl;$('#when').style.opacity=dl&&!c.live?1:0;
 const di=!['globe','love'].includes(c.scene);tod.style.opacity=di?1-cover:0;tod.style.visibility=di?'visible':'hidden';
 if(c.nights){const n=Math.max(1,Math.floor(lerp(...c.nights,ss(.05,.95,t))));nights.style.opacity=1-cover;if(nights._n!==n){nights._n=n;[...nights.querySelectorAll('i')].forEach((e,j)=>e.classList.toggle('on',j<n));$('b',nights).textContent=n+' шөнө'}}else nights.style.opacity=0;
 if(c.fin)$('.fin>div').style.opacity=ss(.24,.42,t);
 pb.style.visibility=c.live&&!c.fin?'hidden':'visible';frames++}
function near(i){for(const c of CH.slice(i,i+3))for(const f of c.pic){const q=queue.find(x=>x[0]===f);if(q&&!q.d){q.d=1;load(...q)}}}
// ---------- эхлэл
size();G.onload=k=>$('#bar').style.width=4+k*20+'%';
const tick0=()=>new Promise(r=>setTimeout(r,16)),bar=k=>$('#bar').style.width=k*100+'%';
// бүх ертөнцийг эхлэхээс өмнө бэлдэнэ, ингэснээр үзэж байхад гацахгүй
let warmed=0;async function warm(on,gap=0){G.warm(W,H);clouds(.5,.5,null);await tick0();for(const n of ['winter','ubud','seminyak','penida','call','love']){if(!DI.has(n)||!DI.get(n).warm){const D=DI.get(n),lv=n==='love',c=lv?lcam:dcam;D.warm=true;await tick0();c.aspect=W/H;if(!lv){c.position.set(0,12,24);c.lookAt(0,0,0);D.setNight(n==='winter'?.8:.3)}else c.position.set(0,0,7);c.updateProjectionMatrix();c.updateMatrixWorld();lv?D.tick(0,0,canvas.height,1,c):D.tick(0,.2,canvas.height,c);R.setRenderTarget(PO.main);try{await R.compileAsync(D.scene,c)}catch(e){}R.setRenderTarget(null);await tick0();R.shadowMap.needsUpdate=true;D.shadowed=true;const run=()=>{PO.render(D.scene,c,{...D.fx,focus:26},0);const g=R.getContext();g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px4)};run();
  if(n==='ubud'){const ms=()=>{const t=performance.now();run();run();return(performance.now()-t)/2};let m=ms();if(m>13&&PO.level>1){PO.level=1;m=ms()}if(m>15&&PO.level>0){PO.level=0;m=ms()}if(m>15){prK=Math.max(.62,Math.sqrt(14/m));rw=0;size()}window.__ms=m}}
  warmed++;on&&on(warmed/6);await(gap?new Promise(r=>setTimeout(r,gap)):tick0())}}
const px4=new Uint8Array(4);
// ---------- тоологч хаалга
const GT=CFG.gate||{},hash=location.hash.slice(1);let gate=null;const nowT=()=>Date.now();
function openGate(at){document.documentElement.classList.add('gated');const e=el('div','');e.id='gate';e.innerHTML=`<div class="gc her"><i></i><div><b>Улаанбаатар</b><span></span></div></div><div class="gc him"><i></i><div><b>Сидней</b><span></span></div></div><div id="gm"></div><div class="gt"><h1>${esc(GT.title||'')}</h1><p>${esc(GT.sub||'')}</p><div class="cd" role="timer">${['өдөр','цаг','минут','секунд'].map(x=>`<span><b>00</b><i>${x}</i></span>`).join('')}</div></div><div class="ny"><b>2027</b><h2>${esc(GT.done||'')}</h2></div>`;document.body.append(e);G.mailbox();
 gate={at,e,t:0,next:.6,n:0,live:[],cd:[...e.querySelectorAll('.cd b')],city:[...e.querySelectorAll('.gc')],gm:$('#gm',e),box:e.querySelector('.cd'),warming:0,done:0}}
const cityClock=z=>new Intl.DateTimeFormat('en-GB',{timeZone:z,hour:'2-digit',minute:'2-digit'}).format(nowT());
function hearts(n){if(reduced)return;for(let i=0;i<n;i++){const h=el('i','',`<svg viewBox="-6 -2 70 58" width="${16+Math.random()*34}"><path d="M29 53C-10 26 2 0 16 0c8 0 13 6 13 11C29 6 34 0 42 0 56 0 68 26 29 53Z" fill="${['#fff','#ff9dbb','#ff3f78','#35d6ea','#ffd36b'][i%5]}"/></svg>`);h.className='hb';document.body.append(h);const a=Math.random()*6.283,r=(.25+Math.random()*.75)*Math.max(W,H)*.6;h.animate([{transform:'translate(-50%,-50%) scale(.1)',opacity:1},{opacity:1,offset:.7},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r}px)) scale(1) rotate(${(Math.random()-.5)*120}deg)`,opacity:0}],{duration:2200+Math.random()*1800,easing:'cubic-bezier(.08,.7,.25,1)'}).onfinish=()=>h.remove()}}
function gateFrame(dt){const g=gate;g.t+=dt;const left=Math.max(0,g.at-nowT()),s=Math.ceil(left/1000);
 if(s!==g.s){g.s=s;[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].forEach((v,i)=>{const x=String(v).padStart(2,'0');if(g.cd[i].textContent!==x)g.cd[i].textContent=x});g.city[0].querySelector('span').textContent=cityClock('Asia/Ulaanbaatar');g.city[1].querySelector('span').textContent=cityClock('Australia/Sydney');g.e.classList.toggle('last',s<=10);if(s<=10&&s>0&&!reduced)g.box.animate([{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:700,easing:'ease-out'})}
 if(left<9e4&&!g.warming){g.warming=1;warm(null,left>4e4?1500:60).then(()=>g.ready=1)}
 if(!left&&!g.done){g.done=1;g.e.classList.add('open');hearts(90);setTimeout(()=>hearts(60),900);setTimeout(()=>hearts(40),2100);const go=async()=>{const t0=performance.now();while(!g.ready)await tick0();await new Promise(r=>setTimeout(r,Math.max(0,5200-(performance.now()-t0))));document.documentElement.classList.remove('gated');measure();scrollTo(0,0);ys=0;cur=null;gate=null;g.e.classList.add('bye');setTimeout(()=>g.e.remove(),1500)};go()}
 // мессеж: бөмбөлөг гарч ирээд дугтуй болж нисээд нөгөө талд зүрх болно
 if(g.t>g.next&&!g.done){const i=g.n%8,her=i%2===0,tx=(her?GT.chi:GT.bi)||[''],m={i,t:g.t,her,el:el('div','gb '+(her?'chi':'bi'),esc(tx[Math.floor(g.n/2)%tx.length])),ht:el('div','gh','<svg viewBox="-4 -4 66 62"><path d="M29 53C-10 26 2 0 16 0c8 0 13 6 13 11C29 6 34 0 42 0 56 0 68 26 29 53Z" fill="'+(her?'#ff5f92':'#35d6ea')+'"/></svg>')};g.gm.append(m.el,m.ht);g.live.push(m);g.n++;g.next=g.t+(left<12e3?.7:1.75)}
 const arcs={},mail=[];for(const m of g.live){const q=g.t-m.t,p=ss(1.25,4.05,q)*.75+clamp((q-1.25)/2.8)*.25;m.p=p;if(q>1.2)arcs['m'+m.i]=[p,ss(4.9,4.1,q)];if(q>1.2&&q<4.15)mail.push([m.i,p,Math.min(ss(1.2,1.5,q),ss(4.15,3.9,q))])}
 const st={cam:portrait?{lat:9,lon:129+Math.sin(time*.12)*5,d:196,tilt:0}:{lat:7,lon:130+Math.sin(time*.12)*7,d:236,tilt:0},shift:portrait?.135:0,sx:portrait?0:-.21,arcs,mail,hl:{mn:1,au:1}};G.apply(st,time,W,H,canvas.height);R.setRenderTarget(null);R.clear();R.render(G.scene,G.cam);
 const P=['ub','syd'].map(k=>{const p=G.project(k);return[p.x*W,p.y*H]});P.forEach(([x,y],i)=>g.city[i].style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`);
 g.live=g.live.filter(m=>{const q=g.t-m.t,o=m.her?0:1,sd=(portrait?1:-1)*(m.her?1:-1),A=P[o],B=P[1-o],k=ss(0,.28,q)*ss(1.45,1.15,q);m.el.style.opacity=k;m.el.style.transform=`translate3d(${(A[0]+sd*lerp(8,24,k)).toFixed(1)}px,${A[1].toFixed(1)}px,0) translate(${sd>0?'0':'-100%'},-50%) scale(${lerp(.3,1,k).toFixed(3)})`;m.el.style.transformOrigin=(sd>0?'0':'100%')+' 50%';const h=ss(3.95,4.25,q)*ss(5.1,4.5,q);m.ht.style.opacity=h;m.ht.style.transform=`translate3d(${B[0].toFixed(1)}px,${(B[1]-ss(3.95,5.1,q)*46).toFixed(1)}px,0) translate(-50%,-50%) scale(${(.5+h*.7).toFixed(3)})`;if(q>5.2){m.el.remove();m.ht.remove();return false}return true})}
const minWait=new Promise(r=>setTimeout(r,400));
canvas.addEventListener('webglcontextrestored',()=>location.reload());
Promise.all([G.ready(),minWait,document.fonts?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2500))]):0]).then(async()=>{const at=hash==='tooloh'?nowT()+20000:Date.parse(CFG.open||0)||0;size();
 if(hash!=='uzeh'&&nowT()<at)openGate(at);else{bar(.25);await warm(k=>bar(.25+k*.75))}
 bar(1);measure();requestAnimationFrame(frame);setTimeout(()=>$('#load').classList.add('off'),120)});
history.scrollRestoration='manual';
window.AYLAL={go(id,t=.5){stop();measure();const c=by[id];let y=c.top+c.h*t;y=y<H?y/2:y-H*.5;scrollTo({top:y,behavior:'instant'});ys=y<H*.5?y*2:y+H*.5;return[id,t]},info:()=>({fps:frames/(performance.now()/1000),tri:R.info.render.triangles,calls:R.info.render.calls,h:document.documentElement.scrollHeight/H,ch:cur&&cur.id,PR,lv:PO.level}),PO,R,DI,unlock};
})();
