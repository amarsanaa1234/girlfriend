// Хиймэл дагуулын бөмбөрцөг, улсын гэрэлт хил, онгоцны нислэг
window.makeGlobe=function(renderer,CFG){
const{T,clamp,lerp,ss,rng,canvasTex,tex,mobile}=L,E=window.EARTH,R=100,D=Math.PI/180;
const scene=new T.Scene();scene.background=new T.Color(0x03060f);
const U={res:{value:new T.Vector2(1,1)},px:{value:1},time:{value:0}};
const ll=(lat,lon,r=R)=>new T.Vector3(r*Math.cos(lat*D)*Math.cos(lon*D),r*Math.sin(lat*D),-r*Math.cos(lat*D)*Math.sin(lon*D));
// --- гадаргуу
const maxA=Math.min(8,renderer.capabilities.getMaxAnisotropy());
let pending=0,done=0;const waits=[];
function img(src){const t=new T.Texture();t.anisotropy=maxA;const i=new Image();pending++;waits.push(new Promise(r=>{i.onload=()=>{t.image=i;t.needsUpdate=true;done++;api.onload&&api.onload(done/pending);r()};i.onerror=r}));i.src=src;return t}
const vs='varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(position);vec4 w=modelMatrix*vec4(position,1.);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}';
const fs=f=>`uniform sampler2D map;uniform float o;varying vec2 u;varying vec3 n,v;void main(){vec3 c=texture2D(map,u).rgb;float sea=smoothstep(.02,.14,c.b-max(c.r,c.g)*.92);
 c=pow(c,vec3(.8))*1.22;float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.18);c=mix(c,c*vec3(.82,1.12,1.22)+vec3(0.,.035,.07),sea);
 float d=max(dot(n,v),0.);c*=.78+.3*d;c+=vec3(.28,.55,1.)*pow(1.-d,3.2)*.75;
 float a=o;${f?'vec2 e=min(u,1.-u);a*=smoothstep(0.,.14,e.x)*smoothstep(0.,.14,e.y);':''}gl_FragColor=vec4(c,a);}`;
const surf=(src,feather)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs(feather),uniforms:{map:{value:img(src)},o:{value:1}},transparent:feather,depthWrite:!feather});
const patchGeo=(b,r,a=64)=>new T.SphereGeometry(r,a,a,(b[0]+180)*D,(b[2]-b[0])*D,(90-b[3])*D,(b[3]-b[1])*D);
scene.add(new T.Mesh(new T.SphereGeometry(R,160,96),surf(E.world,false)));
Object.keys(E.box).forEach((k,i)=>{const m=new T.Mesh(patchGeo(E.box[k],R+.04+(k==='asia'?0:.02),k==='asia'?96:32),surf(E.tex[k],true));m.renderOrder=k==='asia'?1:2;scene.add(m)});
// --- агаар мандал, од
scene.add(new T.Mesh(new T.SphereGeometry(R*1.045,96,64),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:vs,
 fragmentShader:'varying vec3 n,v;void main(){float d=clamp(-dot(n,v)*3.1,0.,1.);gl_FragColor=vec4(vec3(.3,.6,1.)*pow(d,1.7),1.);}'})));
{const r=rng(9),p=[],c=[];for(let i=0;i<1800;i++){const a=r()*6.283,z=r()*2-1,q=Math.sqrt(1-z*z),b=.35+r()*.65;p.push(900*q*Math.cos(a),900*z,900*q*Math.sin(a));c.push(b,b*(.88+r()*.12),b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));scene.add(new T.Points(g,new T.PointsMaterial({size:mobile?2.4:1.9,sizeAttenuation:false,vertexColors:true})))}
// --- улсын хил
{const p=[];for(const b of E.borders)for(let i=0;i+3<b.length;i+=2){const a=ll(b[i+1]/100,b[i]/100,R+.09),c=ll(b[i+3]/100,b[i+2]/100,R+.09);p.push(a.x,a.y,a.z,c.x,c.y,c.z)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const l=new T.LineSegments(g,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.3,depthWrite:false}));l.renderOrder=3;scene.add(l)}
// --- тодруулсан улс
const hl={};
function highlight(k,sc,pad){const rs=E.hl[k];let b=[999,999,-999,-999];for(const r of rs)for(let i=0;i<r.length;i+=2){const x=r[i]/sc,y=r[i+1]/sc;b=[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)]}
 b=[b[0]-pad,b[1]-pad,b[2]+pad,b[3]+pad];const W=k==='bali'?512:mobile?1024:2048,q=W/(b[2]-b[0]),H=Math.round(q*(b[3]-b[1]));
 const t=canvasTex(W,H,g=>{g.lineJoin='round';const path=()=>{g.beginPath();for(const r of rs){for(let i=0;i<r.length;i+=2)g[i?'lineTo':'moveTo']((r[i]/sc-b[0])*q,(b[3]-r[i+1]/sc)*q);g.closePath()}};
  path();g.fillStyle='rgba(170,215,255,.2)';g.fill();const w=k==='bali'?1.1:W/2048;g.shadowColor='#3aa0ff';g.shadowBlur=16*w;g.strokeStyle='#a8d8ff';g.lineWidth=5*w;path();g.stroke();g.stroke();g.shadowBlur=0;g.strokeStyle='#f2faff';g.lineWidth=2.6*w;g.stroke()});
 t.colorSpace=T.NoColorSpace;const m=new T.Mesh(patchGeo(b,R+.1,48),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:t},o:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D map;uniform float o;varying vec2 u;void main(){vec4 c=texture2D(map,u);gl_FragColor=vec4(c.rgb,c.a*o);}'}));
 m.renderOrder=4;m.visible=false;scene.add(m);hl[k]=m}
for(const k of['mn','au','id','jp','kr'])highlight(k,100,1);highlight('bali',1000,.15);
// --- нислэгийн зам
const arcs={};
function line(name,fn,color,n=200){const p=[],d=[],s=[],k=[],ix=[];for(let i=0;i<=n;i++){const a=fn(i/n),b=fn((i+.01)/n).sub(a).normalize();for(const q of[-1,1]){p.push(a.x,a.y,a.z);d.push(b.x,b.y,b.z);s.push(q);k.push(i/n)}if(i<n){const j=i*2;ix.push(j,j+1,j+2,j+2,j+1,j+3)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('dir',new T.Float32BufferAttribute(d,3));g.setAttribute('side',new T.Float32BufferAttribute(s,1));g.setAttribute('k',new T.Float32BufferAttribute(k,1));g.setIndex(ix);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{res:U.res,time:U.time,w:{value:mobile?11:13},c:{value:new T.Color(color)},c2:{value:new T.Color(color)},p:{value:0},o:{value:0},pulse:{value:0},cut:{value:0}},
 vertexShader:'uniform vec2 res;uniform float w;attribute vec3 dir;attribute float side,k;varying float s,q;void main(){s=side;q=k;mat4 M=projectionMatrix*modelViewMatrix;vec4 a=M*vec4(position,1.),b=M*vec4(position+dir*.4,1.);vec2 d=(b.xy/b.w-a.xy/a.w)*res;d=length(d)>1e-5?normalize(d):vec2(1.,0.);a.xy+=vec2(-d.y,d.x)*side*w*2./res*a.w;gl_Position=a;}',
 fragmentShader:`uniform vec3 c,c2;uniform float p,o,time,pulse,cut;varying float s,q;void main(){float d=abs(s),core=smoothstep(.24,.14,d),glow=pow(1.-d,2.2)*.6;vec3 k=mix(c,c2,q);float f=step(q,p);if(cut>0.)f*=smoothstep(p-cut,p,q);
 float tail=smoothstep(p-.22,p,q)*f;float dash=step(.5,fract(q*70.))*core*.3*(1.-f)*step(cut,0.);float pl=pulse*pow(max(0.,1.-abs(fract(q-time*.22)-.5)*16.),1.);float pr=pulse*pow(max(0.,1.-abs(fract(q+time*.17)-.5)*16.),1.);
 vec3 col=mix(k,vec3(1.),core*(.35+.6*tail)+pl+pr);gl_FragColor=vec4(col,o*(f*(core+glow*(.7+tail+2.*(pl+pr)))+dash));
 #include <colorspace_fragment>
 }`});
 const me=new T.Mesh(g,m);me.frustumCulled=false;me.renderOrder=6;me.visible=false;scene.add(me);arcs[name]={fn,m:m.uniforms,me,name};return arcs[name]}
const C=CFG.cities,HIM=0x35d6ea,HER=0xff5f92;
function route(a,b,h){const A=ll(C[a].lat,C[a].lon,1),B=ll(C[b].lat,C[b].lon,1),w=A.angleTo(B),s=Math.sin(w);h=h||w*R*.13;return t=>A.clone().multiplyScalar(Math.sin((1-t)*w)/s).addScaledVector(B,Math.sin(t*w)/s).normalize().multiplyScalar(R+.25+h*Math.sin(Math.PI*clamp(t,0,1)))}
line('a1',route('ub','syd'),HIM);line('b1',route('ub','tokyo'),HER);line('a2',route('syd','bali'),HIM);line('b2',route('tokyo','bali'),HER);
line('a3',route('bali','syd',9),HIM);line('b3',route('bali','seoul',9),HER);line('b4',route('seoul','ub'),HER);
line('love',route('ub','syd',24),HER).m.c2.value.set(HIM);
const orb=(inc,ph)=>{const q=new T.Quaternion().setFromEuler(new T.Euler(inc,0,inc*.6));return t=>new T.Vector3(Math.cos(t*6.2832+ph),0,Math.sin(t*6.2832+ph)).multiplyScalar(R*1.22).applyQuaternion(q)};
line('o1',orb(.5,0),HIM,300);line('o2',orb(-.42,.35),HER,300);
// хоёр хотын хооронд нисэх мессежүүд (зөвхөн тоологч дээр хэрэгтэй)
let mail=null;function mailbox(){if(mail)return;mail=[];const tx=c=>{const t=canvasTex(160,120,g=>{const R=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};g.shadowColor=c;g.shadowBlur=16;g.fillStyle='#fff';R(18,20,124,80,12);g.fill();g.shadowBlur=0;g.strokeStyle=c;g.lineWidth=6;g.lineJoin='round';R(18,20,124,80,12);g.stroke();g.beginPath();g.moveTo(22,28);g.lineTo(80,68);g.lineTo(138,28);g.stroke();g.fillStyle=c;L.heartPath(g,80,70,34);g.fill()});t.colorSpace=T.SRGBColorSpace;return new T.SpriteMaterial({map:t,transparent:true,depthWrite:false})},ma=tx('#ff5f92'),mb=tx('#19b9d4');
 for(let i=0;i<8;i++){const her=i%2===0,a=her?'ub':'syd',b=her?'syd':'ub',A=ll(C[a].lat,C[a].lon,1),B=ll(C[b].lat,C[b].lon,1),w=A.angleTo(B),s=Math.sin(w),side=A.clone().cross(B).normalize(),bend=[-.34,-.3,.12,.16,-.12,-.08,.3,.34][i]*(her?1:-1),h=16+((i*5)%4)*5;
  const l=line('m'+i,t=>A.clone().multiplyScalar(Math.sin((1-t)*w)/s).addScaledVector(B,Math.sin(t*w)/s).addScaledVector(side,bend*Math.sin(Math.PI*t)).normalize().multiplyScalar(R+.3+h*Math.sin(Math.PI*clamp(t,0,1))),her?HER:HIM,140);l.m.cut.value=.42;const sp=new T.Sprite(her?ma:mb);sp.visible=false;sp.renderOrder=9;scene.add(sp);mail.push({l,sp})}}
const km=(a,b)=>Math.round(ll(C[a].lat,C[a].lon,1).angleTo(ll(C[b].lat,C[b].lon,1))*6371);
// --- онгоц
function planeModel(tail){const g=new T.Group(),W=new T.MeshLambertMaterial({color:0xffffff}),K=new T.MeshLambertMaterial({color:tail}),G=new T.MeshLambertMaterial({color:0xaeb9c6}),B=new T.MeshLambertMaterial({color:0x25507d});
 const add=(ge,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(ge,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o};
 add(new T.CylinderGeometry(.115,.115,1.05,18),W,0,0,.05,Math.PI/2);const n=add(new T.SphereGeometry(.115,18,12),W,0,0,.575);n.scale.z=1.7;add(new T.CylinderGeometry(.115,.03,.5,18),W,0,.028,-.72,Math.PI/2+.06);
 add(new T.BoxGeometry(.14,.045,.05),B,0,.06,.66,.5);
 const wing=(l,c0,c1,sw,t)=>{const s=new T.Shape();s.moveTo(0,c0);s.lineTo(l,c1-sw);s.lineTo(l,-sw);s.lineTo(0,0);const e=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false});e.rotateX(Math.PI/2);return e};
 const w=wing(.86,.34,.1,.4,.022),h=wing(.3,.17,.07,.13,.016);
 for(const q of[1,-1]){const a=add(w,W,q*.07,-.035,-.02,0,0,q*.09);a.scale.x=q;const b=add(h,W,q*.02,.05,-.86,0,0,q*.05);b.scale.x=q;W.side=T.DoubleSide;add(new T.CylinderGeometry(.045,.038,.2,12),G,q*.32,-.085,.1,Math.PI/2);add(new T.BoxGeometry(.012,.09,.09),K,q*.925,.08,-.36,-.4,0,q*-.25)}
 const s=new T.Shape();s.moveTo(-.62,0);s.lineTo(-.98,.36);s.lineTo(-1.08,.36);s.lineTo(-.95,0);const e=new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false});e.rotateY(-Math.PI/2);add(e,K,.01,.07,.02);
 add(new T.BoxGeometry(.236,.018,.95),K,0,-.02,.05);return g}
const shTex=canvasTex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(0,8,20,.55)');r.addColorStop(1,'rgba(0,8,20,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
const planes=[HIM,HER].map(c=>{const m=planeModel(c);m.visible=false;scene.add(m);const s=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false}));s.renderOrder=5;s.visible=false;scene.add(s);return{m,s}});
const key=new T.DirectionalLight(0xffffff,2.4);scene.add(new T.HemisphereLight(0xdcecff,0x31506e,1.9),key,key.target);
function putPlane(i,a,t,k,size){const P=planes[i];P.m.visible=P.s.visible=k>.01;if(!P.m.visible)return;const p=a.fn(t),q=a.fn(t+.004).sub(p).normalize(),n=p.clone().normalize();P.m.up.copy(n);P.m.position.copy(p);P.m.lookAt(p.clone().add(q));const s=size*k;P.m.scale.setScalar(s);
 P.s.position.copy(n).multiplyScalar(R+.13);P.s.lookAt(n.clone().multiplyScalar(R*2));P.s.scale.setScalar(s*.75)}
// --- Балигийн зүрхнүүд
const hearts=L.particles(46,{box:[8,9,8],size:.52,speed:-1.3,sway:.4,color:[0xff5f92,0xff9ab9,0xffffff,0x35d6ea],map:tex.heart,seed:4});hearts.visible=false;hearts.renderOrder=8;scene.add(hearts);
{const n=ll(C.bali.lat,C.bali.lon,1);hearts.position.copy(n).multiplyScalar(R);hearts.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),n)}
// --- камер
const cam=new T.PerspectiveCamera(42,1,.5,2400);let dist=300;
function setCam({lat,lon,d,tilt=0,head=0,alt=0}){const n=ll(lat,lon,1),e=new T.Vector3(-Math.sin(lon*D),0,-Math.cos(lon*D)),no=n.clone().cross(e).normalize();const dir=no.multiplyScalar(Math.cos(head*D)).addScaledVector(e,Math.sin(head*D));
 const asp=cam.aspect,k=asp<1?1+(1-asp)*1.05:1;dist=d*k;const a=tilt*D,tg=n.clone().multiplyScalar(R+alt);cam.position.copy(tg).addScaledVector(n,dist*Math.cos(a)).addScaledVector(dir,-dist*Math.sin(a));cam.up.copy(n.clone().multiplyScalar(Math.sin(a)).addScaledVector(dir,Math.cos(a)));cam.lookAt(tg);
 key.position.copy(cam.position).addScaledVector(cam.up,dist*.5).addScaledVector(e,-dist*.4);key.target.position.copy(tg)}
const v=new T.Vector3();
function project(key){const c=C[key],p=ll(c.lat,c.lon,R+.2);v.copy(cam.position).sub(p);const vis=v.dot(p)>0;v.copy(p).project(cam);return{x:(v.x+1)/2,y:(1-v.y)/2,vis:vis&&v.z<1&&Math.abs(v.x)<1.15&&Math.abs(v.y)<1.15}}
const latlon=p=>{const n=p.clone().normalize();return{lat:Math.asin(n.y)/D,lon:Math.atan2(-n.z,n.x)/D,alt:p.length()-R}};
const api={scene,cam,arcs,km,mailbox,warm(w,h){const l=[];scene.traverse(o=>{if(!o.visible){l.push(o);o.visible=true}o.isMesh&&o.frustumCulled&&(o.userData.fc=1,o.frustumCulled=false)});cam.aspect=w/h;cam.updateProjectionMatrix();setCam({lat:8,lon:130,d:200});renderer.render(scene,cam);l.forEach(o=>o.visible=false);scene.traverse(o=>{if(o.userData.fc){o.frustumCulled=true;delete o.userData.fc}})},project,latlon,setCam,ready:()=>Promise.all(waits),
 // st:{cam,arcs:{a1:[явц,тод]},hl:{mn:1},hearts,planes:[[0,'a1',t,k]]}
 apply(st,time,w,h,px){U.res.value.set(w,h);U.time.value=time;cam.aspect=w/h;if(st.shift||st.sx)cam.setViewOffset(w,h,w*(st.sx||0),h*(st.shift||0),w,h);else if(cam.view)cam.clearViewOffset();cam.updateProjectionMatrix();setCam(st.cam);if(mail){mail.forEach(m=>m.sp.visible=false);for(const[i,p,k]of st.mail||[]){const m=mail[i];m.sp.visible=k>.01;m.sp.position.copy(m.l.fn(p));const z=dist*.062*k;m.sp.scale.set(z*1.33,z,1);m.sp.material.rotation=0}}
  for(const k in arcs){const a=(st.arcs||{})[k],A=arcs[k];A.me.visible=!!a&&a[1]>.01;if(a){A.m.p.value=a[0];A.m.o.value=a[1];A.m.pulse.value=a[2]||0}}
  for(const k in hl){const o=(st.hl||{})[k]||0;hl[k].visible=o>.01;hl[k].material.uniforms.o.value=o}
  planes.forEach(p=>p.m.visible=p.s.visible=false);for(const[i,a,t,k]of st.planes||[])putPlane(i,arcs[a],t,k,dist*(mobile?.06:.07));
  hearts.visible=(st.hearts||0)>.01;hearts.material.uniforms.o.value=st.hearts||0;hearts.material.uniforms.t.value=time;hearts.material.uniforms.px.value=px*h}};
return api};
