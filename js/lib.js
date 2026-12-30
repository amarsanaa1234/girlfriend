// Хамтын жижиг хэрэгслүүд
window.L=(()=>{
const T=THREE,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,
ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
  return lerp(lerp(h2(i,j),h2(i+1,j),u),lerp(h2(i,j+1),h2(i+1,j+1),u),v)};
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;return t}
function heartPath(g,x,y,s){g.beginPath();g.moveTo(x,y+s*.42);g.bezierCurveTo(x-s*.75,y-s*.05,x-s*.5,y-s*.55,x-s*.22,y-s*.45);g.bezierCurveTo(x-s*.08,y-s*.4,x,y-s*.3,x,y-s*.2);
  g.bezierCurveTo(x,y-s*.3,x+s*.08,y-s*.4,x+s*.22,y-s*.45);g.bezierCurveTo(x+s*.5,y-s*.55,x+s*.75,y-s*.05,x,y+s*.42);g.closePath()}
const tex={
  get glow(){return this._g||(this._g=canvasTex(64,64,(g)=>{const r=g.createRadialGradient(32,32,0,32,32,32);for(const[a,o]of[[0,1],[.12,.72],[.3,.34],[.5,.13],[.7,.04],[.86,.008],[1,0]])r.addColorStop(a,`rgba(255,255,255,${o})`);g.fillStyle=r;g.fillRect(0,0,64,64)}))},
  get heart(){return this._h||(this._h=canvasTex(96,96,g=>{g.fillStyle='#fff';heartPath(g,48,50,88);g.fill()}))},
  get petal(){return this._p||(this._p=canvasTex(64,64,g=>{g.translate(32,32);g.rotate(.7);g.fillStyle='#fff';g.beginPath();g.ellipse(0,0,26,13,0,0,7);g.fill()}))},
  get cloud(){return this._c||(this._c=canvasTex(256,256,g=>{const r=rng(5);for(let i=0;i<46;i++){const a=r()*6.28,d=r()*70,x=128+Math.cos(a)*d*1.1,y=128+Math.sin(a)*d*.7,q=24+r()*42,k=g.createRadialGradient(x,y,0,x,y,q);k.addColorStop(0,'rgba(255,255,255,.34)');k.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=k;g.fillRect(0,0,256,256)}}))}};
// Унах/хөөрөх бөөмс: цас, дэлбээ, зүрх, дэнлүү
function particles(n,{box=[24,14,24],size=.2,speed=.6,sway=.6,color=[0xffffff],map=tex.glow,add=false,opacity=.9,seed=1,y0=0}={}){
  const r=rng(seed),p=[],c=[],k=[],col=new T.Color();for(let i=0;i<n;i++){p.push((r()-.5)*box[0],r()*box[1],(r()-.5)*box[2]);col.set(color[i%color.length]);c.push(col.r,col.g,col.b);k.push(r(),.6+r()*.8)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('k',new T.Float32BufferAttribute(k,2));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{t:{value:0},px:{value:1},map:{value:map},o:{value:opacity},s:{value:size}},
  vertexShader:`uniform float t,px,s;attribute vec2 k;attribute vec3 color;varying vec3 c;varying float a,r;void main(){vec3 p=position;float H=${box[1].toFixed(2)};float y=mod(p.y-t*${speed.toFixed(3)}*k.y,H);p.y=y+${y0.toFixed(2)};
  p.x+=sin(t*.7*k.y+k.x*40.)*${sway.toFixed(2)};p.z+=cos(t*.5*k.y+k.x*70.)*${sway.toFixed(2)};a=smoothstep(0.,1.5,y)*smoothstep(H,H-2.,y);r=k.x*6.28+t*(k.x-.5)*1.6;c=color;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=s*k.y*px/-m.z;}`,
  fragmentShader:`uniform sampler2D map;uniform float o;varying vec3 c;varying float a,r;void main(){vec2 u=gl_PointCoord-.5;float q=${map===tex.heart?'sin(r)*.5':'r'};u=mat2(cos(q),-sin(q),sin(q),cos(q))*u;vec4 x=texture2D(map,vec2(u.x,-u.y)+.5);gl_FragColor=vec4(c,x.a*a*o);if(gl_FragColor.a<.01)discard;
  #include <colorspace_fragment>
  }`});
  const o=new T.Points(g,m);o.frustumCulled=false;return o}
return{T,clamp,lerp,ss,rng,noise,h2,canvasTex,heartPath,tex,particles,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,mobile:Math.min(innerWidth,innerHeight)<620,tier:0,get hi(){return this.tier===2}}
})();
