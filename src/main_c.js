// ---------- hairs, rays and threads (ribbons), dust (points)
const line=prog(`layout(location=0) in vec3 p;layout(location=1) in vec2 a;uniform mat4 M;out vec2 A;void main(){A=a;gl_Position=M*vec4(p,1.);}`,`in vec2 A;out vec4 o;void main(){o=vec4(mix(vec3(1.),vec3(1.,.2,.08),A.y)*A.x,1.);}`);
const LM=30000,lineBuf=gl.createBuffer(),lineArr=new Float32Array(LM*5);gl.bindBuffer(gl.ARRAY_BUFFER,lineBuf);gl.bufferData(gl.ARRAY_BUFFER,lineArr.byteLength,gl.DYNAMIC_DRAW);const lineVao=layout(lineBuf,[3,2]);
const dust=prog(`layout(location=0) in vec3 p;layout(location=1) in vec3 v;layout(location=2) in vec2 b;uniform mat4 M;uniform vec3 eye;uniform float T,px;out float B;out float H;void main(){float a=max(T-b.x,0.),y=abs(b.y);vec3 q=p+v*(1.-exp(-a*.45)+a*.006)+.05*vec3(sin(a*.31+p.y*3.),sin(a*.27+p.z*3.),sin(a*.23+p.x*3.))*min(a,3.);float d=distance(eye,q);gl_Position=M*vec4(q,1.);gl_PointSize=clamp(px*(.012+.036*y)/d,2.2,44.);H=step(b.y,0.);B=(.24+.76*y)*(.5+.5*exp(-a*.4))*exp(-d*.022)*step(0.,T-b.x);}`,`in float B;in float H;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;o=vec4(mix(vec3(1.),vec3(1.,.2,.08),H)*B*smoothstep(1.,.1,r),1.);}`);
const DM=16000,dustBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,dustBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(DM*8).fill(1e6),gl.DYNAMIC_DRAW);const dustVao=layout(dustBuf,[3,3,2]);let dn=0;
const speck=(p,v,b)=>{if(!BODY.dust)return;b*=BODY.dust;gl.bindBuffer(gl.ARRAY_BUFFER,dustBuf);gl.bufferSubData(gl.ARRAY_BUFFER,(dn++%DM)*32,new Float32Array([...p,...v,now,b]))}; // b below zero: red dust
// ---------- the matrix: every letter that could come (60 directions) at every step (18 letters ahead), brighter when it is likely
const L=18,knots=prog(`layout(location=0) in vec3 p;layout(location=1) in vec2 a;uniform mat4 M;uniform vec3 eye;uniform float px,age,done,fade;out float B;void main(){gl_Position=M*vec4(p,1.);float d=distance(eye,p),s=sqrt(a.x);gl_PointSize=clamp(px*(.013+.046*s)/d,1.8,34.);B=(.22+.95*s)*smoothstep(0.,2.5,age*40.-a.y)*step(done,a.y)*fade*exp(-a.y*.075)*smoothstep(.5,1.6,d);}`,`in float B;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;o=vec4(vec3(B*smoothstep(1.,.15,r)),1.);}`);
const knotSet=[0,1].map(()=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,L*MIND.slots*20,gl.DYNAMIC_DRAW);return{b,v:layout(b,[3,2])}});
// ---------- light: the picture is drawn aside, smoothed, and what shines spreads a little
const pass=f=>prog(`out vec2 U;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);U=p*.5+.5;gl_Position=vec4(p,0.,1.);}`,'in vec2 U;out vec4 o;'+f),blank=gl.createVertexArray();
const sift=pass(`uniform sampler2D X;uniform vec2 d;uniform float t;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=texture(X,U+d*(vec2(i&1,i>>1)*2.-1.)).rgb;c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*(t>0.?smoothstep(t,.95,l):1.),1.);}`);
const blur=pass(`uniform sampler2D X;uniform vec2 d;void main(){vec3 c=texture(X,U).rgb*.227;float w[4]=float[](.1946,.1216,.0541,.0162);for(int i=1;i<5;i++)c+=(texture(X,U+d*float(i)).rgb+texture(X,U-d*float(i)).rgb)*w[i-1];o=vec4(c,1.);}`);
const join=pass(`uniform sampler2D X,Y,Z;uniform float k,T,day;uniform vec3 paper;void main(){vec3 c=texture(X,U).rgb;if(k>0.)c+=(texture(Y,U).rgb*.42+texture(Z,U).rgb*.62)*k;if(day>0.){c=min(c,vec3(1.));float q=max(c.r,max(c.g,c.b))+min(c.r,min(c.g,c.b));c=mix(c,(c+1.-q)*paper,day);}c+=(fract(sin(dot(gl_FragCoord.xy+fract(T)*17.,vec2(12.9898,78.233)))*43758.5453)-.5)*.008;o=vec4(c,1.);}`);
let room=null;function rooms(w,h){ // the places where the picture is worked on, made again when the window changes size
  if(room){for(const t of room.t){gl.deleteTexture(t.x);gl.deleteFramebuffer(t.f)}for(const r of room.r)gl.deleteRenderbuffer(r);gl.deleteFramebuffer(room.f)}
  const tex=(w,h)=>{const x=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,x);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);return{x,f,w,h}};
  const n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)),f=gl.createFramebuffer(),r=[[gl.RGBA8,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]].map(([k,a])=>{const b=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,b);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,k,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,b);return b});
  const q=Math.max(1,w>>2),s=Math.max(1,h>>2),u=Math.max(1,w>>4),v=Math.max(1,h>>4);room={f,r,w,h,t:[tex(w,h),tex(q,s),tex(q,s),tex(u,v),tex(u,v)]}}
function shine(k){ // from the drawing to the screen
  const [a,b,c,d,e]=room.t;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,room.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,a.f);gl.blitFramebuffer(0,0,room.w,room.h,0,0,room.w,room.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(blank);const run=(p,from,to,dx,dy,t)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.f:null);gl.viewport(0,0,to?to.w:room.w,to?to.h:room.h);gl.useProgram(p.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,from.x);gl.uniform1i(p.u.X,0);if(p.u.d)gl.uniform2f(p.u.d,dx,dy);if(p.u.t)gl.uniform1f(p.u.t,t||0);if(!to){gl.uniform1i(p.u.Y,1);gl.uniform1i(p.u.Z,2);gl.uniform1f(p.u.k,k);gl.uniform1f(p.u.T,now);gl.uniform1f(p.u.day,dawn);gl.uniform3fv(p.u.paper,paper);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,b.x);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,d.x)}gl.drawArrays(gl.TRIANGLES,0,3)};
  if(k>0){run(sift,a,b,1/a.w,1/a.h,.24+Math.max(...airs)*1.1);run(blur,b,c,1.3/b.w,0);run(blur,c,b,0,1.3/b.h);run(sift,b,d,1/b.w,1/b.h);run(blur,d,e,1.4/d.w,0);run(blur,e,d,0,1.4/d.h);run(blur,d,e,2.2/d.w,0);run(blur,e,d,0,2.2/d.h)}
  run(join,a,null)}
// ---------- before a letter falls, the future is a wave: three packets that spread and interfere. When one is ruled out its fringes go, as they do when you learn which way a photon went
const wave=prog(`layout(location=0) in vec3 p;layout(location=1) in vec2 a;layout(location=2) in vec3 w;uniform mat4 M;out vec3 P,G;out vec2 C,K;void main(){float h=float(gl_VertexID%${MIND.slots})*${(Math.PI*2/MIND.slots).toFixed(8)};C=vec2(cos(h),sin(h));G=w;K=a;P=p;gl_Position=M*vec4(p,1.);}`,
`in vec3 P,G;in vec2 C,K;uniform vec3 live,eye;uniform float T,age,done,fade;out vec4 o;void main(){float h=atan(C.y,C.x),t=K.y,k=mix(22.,1.5,smoothstep(0.,15.,t));vec3 A=(exp(k*(cos(vec3(h)-G)-1.))*pow(k/22.,.18)+.10*sqrt(K.x))*live;
vec3 f=vec3(5.*h+1.15*t-2.1*T,-7.*h+.85*t+1.7*T,9.*h-1.35*t-1.3*T);vec2 s=vec2(dot(A,cos(f)),dot(A,sin(f)));float I=dot(s,s),r=A.z*A.z/(dot(A,A)+1e-4);
float b=I*.62*smoothstep(0.,3.,age*36.-t)*smoothstep(done-.5,done+.5,t)*fade*exp(-t*.035)*smoothstep(.7,2.4,distance(eye,P));o=vec4(mix(vec3(1.),vec3(1.,.2,.08),r)*b,1.);}`);
const waveIx=(()=>{const Q=MIND.slots,a=[];for(let t=0;t<L-1;t++)for(let q=0;q<Q;q++){const r=(q+1)%Q,i=t*Q+q,j=t*Q+r;a.push(i,j,i+Q,j,j+Q,i+Q)}return new Uint16Array(a)})();
for(const k of knotSet){k.w=gl.createBuffer();gl.bindVertexArray(k.v);gl.bindBuffer(gl.ARRAY_BUFFER,k.w);gl.bufferData(gl.ARRAY_BUFFER,L*MIND.slots*12,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,waveIx,gl.STATIC_DRAW);gl.bindVertexArray(null)}
// ---------- the other worlds: a future that did not happen is not erased. It stays there, very pale, and paler with every minute
const WM=200000,ghosts=prog(`layout(location=0) in vec3 p;layout(location=1) in float a;uniform mat4 M;uniform vec3 eye;uniform float k,last;out float B,R;void main(){float d=distance(eye,p),old=mod(last-float(gl_VertexID)+${WM}.,${WM}.);R=step(a,0.);B=k*exp(-old/52000.)*abs(a)*smoothstep(1.4,6.,d)*exp(-d*.010)*(1.+1.1*smoothstep(8.,24.,d));gl_Position=M*vec4(p,1.);}`,`in float B,R;out vec4 o;void main(){o=vec4(mix(vec3(1.),vec3(1.,.2,.08),R)*B,1.);}`);
const worldBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,worldBuf);gl.bufferData(gl.ARRAY_BUFFER,WM*16,gl.DYNAMIC_DRAW);const worldVao=layout(worldBuf,[3,1]);let wn=0;
function depart(y,from){const v=[];let p=null;y.pts.forEach((q,i)=>{if(y.step[i]<from-.6||i%2)return;const a=(y.red[i]?-.16:.105)*Math.exp(-Math.max(0,y.step[i]-from)*.05);if(p)v.push(...p,...q,a);p=[...q,a]});const m=v.length/4;if(m<2)return;if(wn%WM+m>WM)wn+=WM-wn%WM;gl.bindBuffer(gl.ARRAY_BUFFER,worldBuf);gl.bufferSubData(gl.ARRAY_BUFFER,(wn%WM)*16,new Float32Array(v));wn+=m}
// ---------- real chance: numbers drawn from measurements on entangled photons (quantum.json). Used where nothing may be foreseen
let photonBits='',photonAt=0;const photons=n=>{let x=0;for(let i=0;i<n;i++){const N=photonBits.length;let b=Math.random()<.5?1:0;if(N){const k=photonAt++,turn=k/N|0;b=+photonBits[k%N];if(turn)b^=+photonBits[(k*7+turn*977)%N]}x=x*2+b}if(photonBits&&!(photonAt%64))keep.set('expecting-photons',photonAt);return x};
fetch('quantum.json').then(r=>r.json()).then(j=>{photonBits=Object.values(j.rounds).map(h=>[...h].map(c=>parseInt(c,16).toString(2).padStart(4,'0')).join('')).join('');photonAt=+keep.get('expecting-photons')||0}).catch(()=>{});
// ---------- state
const Q=MIND.slots,ang=[...Array(Q)].map((_,q)=>q/Q*TAU),bump=ang.map(a=>Float32Array.from({length:S},(_,j)=>{let d=Math.abs(j/S*TAU-a);d=Math.min(d,TAU-d);return Math.exp(-d*d/.034)}));
let P=[0,0,0],T=[0,0,1],A=[1,0,0],B=[0,1,0],w=[0,0,0],n=0,now=0,shape=new Float32Array(S).fill(.05),last=null,mid=null,rim=new Float32Array(S).fill(.05);
let P0=P,rim0=rim,slide=null,acc=0,gap=.06;const tmp=new Float32Array(S*FL),cx=new Float32Array(RM*3),todo=[],hp=new Float32Array(Q),ht=new Float32Array(Q),flash=new Float32Array(Q),rays=[],steps=[];let cur=null,wait=0,shake=0,touch=null,pull=0,pullDir=[0,1,0],said='',open=0;
const radial=t=>add(mul(A,Math.cos(t)),B,Math.sin(t));
const wide=()=>{const t=n<RM?n/RM:.72+.28*Math.cos((n-RM)/RM*2.6);return 1.7+7.8*t};
let mass=[0,0,0],reach=2; // where the body really is, and how big
function weigh(){let m=[0,0,0],k=0,r=0;const a=Math.max(0,n-RM+120);for(let i=a;i<n;i+=6){const q=(i%RM)*3;m=[m[0]+cx[q],m[1]+cx[q+1],m[2]+cx[q+2]];k++}if(!k)return;m=mul(m,1/k);for(let i=a;i<n;i+=6){const q=(i%RM)*3;r=Math.max(r,Math.hypot(cx[q]-m[0],cx[q+1]-m[1],cx[q+2]-m[2]))}mass=m;reach=r}
function ring(s,thorn,heat,ds=.072,red,hole){if(WAY)WAY.go(ds);if(!hole)s=fray(mold(s));P0=P;rim0=rim; // s: radius for each direction, thorn: {j,h}, heat: red thorn, red: how red each direction is
  // the past pulls back, a surprise pushes away, and the body avoids itself
  if(WAY)follow();else{
  const R=wide(),C=nrm([Math.sin(n*.0039),Math.cos(n*.0028)+.4,Math.sin(n*.0021+1)]),r=len(P)||1e-3;let D=add(mul(nrm(cross(C,P[0]||P[1]||P[2]?P:[1,0,0])),1),P,(R-r)*.42/r);
  for(let i=Math.max(0,n-RM);i<n-36;i+=2){const k=(i%RM)*3,d=[P[0]-cx[k],P[1]-cx[k+1],P[2]-cx[k+2]],l=len(d);if(l<1.75)D=add(D,d,(1.75-l)*1.5/(l||1))}
  w=add(mul(w,.75),cross(T,nrm(D)),.022);const t2=nrm(turn(T,w));A=turn(A,w);T=t2;A=nrm(add(A,T,-dot(A,T)));B=cross(T,A);P=add(P,T,ds)}
  const k=(n%RM)*3;cx[k]=P[0];cx[k+1]=P[1];cx[k+2]=P[2];
  let lo=9,hi=0;for(let j=0;j<S;j++){lo=Math.min(lo,s[j]);hi=Math.max(hi,s[j])}
  const wd_=hole?null:wounds(s),secS=WAY?WAY.s:Math.min(1,n/2000),v=new Float32Array(S*FL);for(let j=0;j<S;j++){const a=j/S*TAU;let h=0,ht=red?red[j]:0,lit=0;if((seam>.03||glow>.03)&&!hole){let d=Math.abs(j-n*.36%S);d=Math.min(d,S-d);if(d<2.2){const k=1-d*.34;ht=Math.max(ht,Math.min(1,seam*1.5)*k);lit=glow*k;h=.16*Math.max(seam,glow)*k}}if(wd_){h+=wd_.h[j];ht=Math.max(ht,wd_.r[j]);lit=Math.max(lit,wd_.b[j])}if(thorn){let d=Math.abs(j-thorn.j);d=Math.min(d,S-d);h=d===0?thorn.h:d===1?thorn.h*.26:d===2?thorn.h*.05:0}if(heat){let d=Math.abs(j-heat.j);d=Math.min(d,S-d);h+=d===0?heat.h:d===1?heat.h*.42:d===2?heat.h*.15:0;ht=Math.max(ht,d<4?(1-d*.2)*heat.c:0)}
    const q=s[j]+h,o=j*FL;let c,e;if(SECTION){const vv={a,s:secS,n,x:.4,w:.6,c:1,t:0,e:0,l:0};c=SECTION[0](vv);e=SECTION[1](vv)}else{c=Math.cos(a);e=Math.sin(a)}for(let i=0;i<3;i++)v[o+i]=P[i]+(A[i]*c+B[i]*e)*q-T[i]*h*.42;v[o+6]=Math.min(1,.18+.82*(s[j]-lo)/(hi-lo+.06)+h);if(lit>.02)v[o+6]=Math.max(v[o+6],1)+lit;v[o+7]=hole?-1:ht;v[o+8]=n}
  const normals=(a,m,b)=>{for(let j=0;j<S;j++){const u=((j+1)%S)*FL,d=((j+S-1)%S)*FL,o=j*FL,x=[m[u]-m[d],m[u+1]-m[d+1],m[u+2]-m[d+2]],y=[b[o]-a[o],b[o+1]-a[o+1],b[o+2]-a[o+2]],z=nrm(cross(x,y));m[o+3]=z[0];m[o+4]=z[1];m[o+5]=z[2]}};
  gl.bindBuffer(gl.ARRAY_BUFFER,ringBuf);if(mid){normals(last||mid,mid,v);gl.bufferSubData(gl.ARRAY_BUFFER,((n-1)%RM)*S*FL*4,mid);normals(mid,v,v.map((x,i)=>i%FL<3?x+T[i%FL]*.07:x))}
  if(mid&&(n-1)%10===0)vault.set((n-1)%RM,{i:n-1,v:mid.slice()});
  slide={a:mid||v,b:v,k:n%RM};last=mid;mid=v;rim=s;n++;advance(0);
}
const vault=new Map();
function advance(u){if(!slide)return;const {a,b,k}=slide;for(let i=0;i<tmp.length;i++)tmp[i]=a[i]+(b[i]-a[i])*u;for(let j=0;j<S;j++)tmp[j*FL+8]=b[j*FL+8];gl.bindBuffer(gl.ARRAY_BUFFER,ringBuf);gl.bufferSubData(gl.ARRAY_BUFFER,k*S*FL*4,tmp)}
function lean(st){const s=new Float32Array(S),r=(st.own?.20:.26)+.105*st.H;for(let j=0;j<S;j++)s[j]=r;for(let q=0;q<Q;q++){const p=st.s[q];if(p>.004){const h=.62*Math.sqrt(p)*(st.own?.7:1);for(let j=0;j<S;j++)s[j]+=h*bump[q][j]}}return s}
let sum=0,cnt=0,own=false,mood=.3,letters=0,wrongs=0,worst=null; // mood: 0 = the world is as expected, 1 = it keeps surprising. The voice gets less human with it
function strike(st){
  const t=ang[st.slot],e=radial(t),to=lean(st),from=shape,h=st.own?0:Math.max(0,st.bits-2.1)*.135,j=Math.round(t/TAU*S)%S;
  for(let k=1;k<=3;k++){const u=k/3,f=u*u*(3-2*u),s=new Float32Array(S);for(let i=0;i<S;i++)s[i]=(from[i]+(to[i]-from[i])*f)*(1+.05*Math.sin(u*Math.PI));todo.push({s,thorn:h>.02?{j,h:h*[0,.34,1,.3][k]}:null,push:k===1?{d:t,b:st.bits}:null})}
  shape=to;const rj=rim[j],root=add(P,e,rj),far=add(root,nrm(add(mul(e,.9),T,.55)),7);rays.push({a:far,b:root,l:Math.min(1,.10+.085*st.bits),t:0});flash[st.slot]=1;
  for(let q=0;q<Q;q++)if(ht[q]>.02&&q!==st.slot){const p=ht[q],m=2+Math.floor(p*9);for(let i=0;i<m;i++){const d=nrm(add(mul(radial(ang[q]+(Math.random()-.5)*.12),.75),T,.8)),L=.12+2*Math.pow(p,.45);speck(add(add(P,radial(ang[q]),rim[Math.round(q/Q*S)%S]),d,L*(.75+.35*Math.random())),mul(add(d,[Math.random()-.5,Math.random()-.5,Math.random()-.5],.9),.3+3*Math.random()*Math.random()),Math.min(1,p*1.2*Math.random()+.05))}}
  if(st.bits>5&&!calm)shake=Math.min(.12,shake+(st.bits-5)*.016);knock(st.slot,st.bits,st.own);
  if(st.first){said='';own=st.own;sum=cnt=0}sum+=st.bits;cnt++;mood+=(clamp((st.bits-.8)/5,0,1)-mood)*.03;
  if(!st.own&&/[a-z]/i.test(st.c)){letters++;if(st.bits>5){wrongs++;if(!worst||st.bits>worst.b)worst={c:st.c.toUpperCase(),b:st.bits}}}
  surprise+=(clamp(st.bits/8,0,1)-surprise)*.35;seam+=((st.rise||0)*(1-sure)+Math.max(0,st.feel||0)-seam)*.4;glow+=(Math.max(0,-(st.feel||0))-glow)*.4;if(st.raw){inner.push(st.raw);if(inner.length>40)inner.shift()}arrive(st);said+=st.c;moment(st);if(!st.own&&st.c===' '&&!talk)scar();if(holesLeft>0&&!st.own&&st.c===' '&&now-lastHole>24&&!talk&&speed<3)gape();
  if(st.end){const e2=new Float32Array(S).fill(.10);for(let k=1;k<=7;k++){const f=k/7,s=new Float32Array(S);for(let i=0;i<S;i++)s[i]=to[i]+(e2[i]-to[i])*f*f*(3-2*f);todo.push({s})}shape=e2}
}
// ---------- entangled: a mark made here is made somewhere else too, at the same instant, on the other side
let twin=null;
function echo(j){const c=[...vault.values()].filter(r=>r.i>n-RM+200&&r.i<n-150);if(!c.length)return;const r=c[photons(9)%c.length],k=(r.i%RM)*3;twin={r,j:(j+S/2)%S,c:[cx[k],cx[k+1],cx[k+2]],t:now,tip:null,done:false,red:fierce()?1:0}}
function rise(){const {r,j,c}=twin,u=Math.min(1,(now-twin.t)*3.4),e=1-(1-u)**3,v=r.v.slice();for(let d=-3;d<=3;d++){const o=((j+d+S)%S)*FL,to=nrm([v[o]-c[0],v[o+1]-c[1],v[o+2]-c[2]]),h=1.8*e*[1,.42,.15,.03][Math.abs(d)];for(let i=0;i<3;i++)v[o+i]+=to[i]*h;v[o+6]=Math.min(1,v[o+6]+h);v[o+7]=Math.max(v[o+7],twin.red*e*(1-Math.abs(d)*.2));if(!d)twin.tip=[v[o],v[o+1],v[o+2]]}
  if(!twin.done){gl.bindBuffer(gl.ARRAY_BUFFER,ringBuf);gl.bufferSubData(gl.ARRAY_BUFFER,(r.i%RM)*S*FL*4,v)}if(u>=1&&!twin.done){r.v=v;twin.done=true}if(now-twin.t>1.3)twin=null}
// ---------- the matrix grows ahead of the head at every new word: three futures of the sentence, two careful, one not
let fut=null,old=null,flip=0,farBusy=false;const aheads=new Map(),far=[];
const cone=(dz,bend)=>{let p=P,t=T,a=A,b=B,v=mul(w,bend);const o=[{p,t,a,b}];for(let i=0;i<L;i++){for(let k=0;k<3;k++){t=nrm(turn(t,v));a=turn(a,v);a=nrm(add(a,t,-dot(a,t)));b=cross(t,a);p=add(p,t,dz/3);v=mul(v,.86)}o.push({p,t,a,b})}return o};
const flare=t=>.44+.055*t+.0022*t*t;
function unfold(a){
  const c=cone(.216,1),at=(i,g,r)=>add(add(c[i].p,c[i].a,Math.cos(g)*r),c[i].b,Math.sin(g)*r),pt=(t,g)=>{const i=Math.min(L-1,t|0),u=t-i,r=flare(t);return u>.001?mix(at(i,g,r),at(i+1,g,r),u):at(i,g,r)};
  if(fut){for(const y of fut.ways){if(!y.dead)depart(y,fut.i);hush(y,.22)}fut.gone=now;old=fut}flip^=1;const G=new Float32Array(L*Q*3);const K=new Float32Array(L*Q*5);for(let t=0;t<L;t++)for(let q=0;q<Q;q++){const p=pt(t+1,ang[q]),o=(t*Q+q)*5;K[o]=p[0];K[o+1]=p[1];K[o+2]=p[2];K[o+3]=a.grid[t*Q+q];K[o+4]=t}
  gl.bindBuffer(gl.ARRAY_BUFFER,knotSet[flip].b);gl.bufferSubData(gl.ARRAY_BUFFER,0,K);
  const same=(x,y)=>{let i=0;while(i<L&&x[i]===y[i]&&x[i]!==255)i++;return i},split=Math.max(same(a.way[2],a.way[0]),same(a.way[2],a.way[1])); // where the third one stops agreeing
  const ways=a.way.map((q,k)=>{const pts=[],step=[];let g=ang[q[0]===255?0:q[0]];pts.push(mix(P,pt(0,g),.75));step.push(-1);
    for(let t=0;t<L&&q[t]!==255;t++){let d=ang[q[t]]-g;d-=Math.round(d/TAU)*TAU;const m=t?Math.max(3,Math.ceil(Math.abs(d)*9)):1;for(let i=1;i<=m;i++){const u=i/m;pts.push(pt(t+u,g+d*u*u*(3-2*u)));step.push(t-1+u)}g=ang[q[t]]}
    let h=ang[q[0]===255?0:q[0]];for(let t=0;t<L;t++){if(t&&q[t]!==255){const d=ang[q[t]]-h;h+=d-Math.round(d/TAU)*TAU}for(let i=0;i<Q;i++)G[(t*Q+i)*3+k]=h}
    return{q,pts,step,dead:0,at:0,red:step.map(s=>k===2&&s>split-1.2?1:0),alone:0}});
  gl.bindBuffer(gl.ARRAY_BUFFER,knotSet[flip].w);gl.bufferSubData(gl.ARRAY_BUFFER,0,G);hum(ways);fut={ways,v:knotSet[flip].v,i:0,born:now,gone:0}}
let minor=false;
function arrive(st){ // the letter has come: which of the three had seen it?
  if(!fut)return;const i=fut.i++;let left=0;for(const y of fut.ways){if(y.dead)continue;if(y.q[i]!==st.slot){y.dead=now;y.at=i;depart(y,i);hush(y,.07);y.pts.forEach((p,m)=>{if(y.step[m]>=i-1&&chance(.55))speck(p,mul([Math.random()-.5,Math.random()-.5,Math.random()-.5],1.1),(.10+.3*Math.random())*(y.red[m]?-1:1))})}else left++}
  const r=fut.ways[2];if(!r.dead&&left===1&&r.red[r.red.length-1]&&++r.alone>2)minor=true; // only the red one was right
  if(fut.i>=L){for(const y of fut.ways)hush(y,.2);fut.gone=now;old=fut;fut=null}}
// ---------- the mind
let mind;const reads=new Map(),seen={};let order=[],fresh=0,busy=-1,readAt=-1;
let awake=false;const feed=()=>{if(!awake)return;if(steps.length<56&&asked-got<2){const k=ni++;if(!order.length&&readAt!==WORLD.at){order=[...WORLD.items];readAt=WORLD.at}const r={t:'',b:0,m:0,known:0,w:null,it:null,own:!order.length||k%4===3&&!order[0].told};reads.set(k,r);reads.delete(k-14); // each thing is read once, in the order in which it chose them. When it has read everything, it dreams, until it wakes again
  if(r.own)mind.postMessage({read:{own:true,n:k}});else{r.it=order.shift();mind.postMessage({read:{n:k,text:r.it.t}})}asked++}
  if(!farBusy&&far.length){let g;while((g=far.shift())&&g.n<busy);if(g){farBusy=true;mind.postMessage({far:{start:g.start,max:L,id:g.n+':'+g.i,seed:photons(16)*65537+1}})}}};
const letter=[];MIND.vocab.forEach((c,i)=>{if(/^[a-z]$/.test(c)&&!letter[MIND.slot[i]])letter[MIND.slot[i]]=c.toUpperCase()});MIND.vocab.forEach((c,i)=>{if(/^[A-Z]$/.test(c)&&!letter[MIND.slot[i]])letter[MIND.slot[i]]=c});
const hear=m=>{
  if(m.step){const st=m.step,r=reads.get(st.n);if(st.n<fresh&&st.n!==busy){if(st.end)got++;return} // the world has changed since
    if(r){if(st.first)far.push({n:st.n,i:0,start:''});r.t+=st.c;if(st.c===' ')far.push({n:st.n,i:st.i+1,start:r.t});
      st.rise=!SELF||r.it&&r.it.told?climb(st,r):0;r.z=st.rise;st.feel=sense(st,r);r.f=st.feel;if(/[a-z]/i.test(st.c)){r.m++;r.b+=st.bits;if(st.bits<1)r.known++;if(st.bits>7.2&&(!r.w||st.bits>r.w.b)){let q=0;for(let k=1;k<Q;k++)if(st.s[k]>st.s[q])q=k;r.w={c:st.c.toUpperCase(),b:st.bits,i:st.i,e:letter[q]}}}
      if(st.end)plan(st.n,r)}
    steps.push(st)}
  if(m.ahead){farBusy=false;aheads.set(m.ahead.id,m.ahead);if(aheads.size>40)aheads.delete(aheads.keys().next().value)}
  if(m.guess)wish(m.id,m.guess);if(m.votes)foreseen(m.id,m.votes);
};
let ni=0,asked=0,got=0,heard=false;
const inside=()=>{if(heard)return;mindWorker(hear,f=>{mind={postMessage:f}});ni=asked=got=0;farBusy=false;far.length=0;mind.postMessage({init:MIND});if(brainBuf)mind.postMessage({brain:brainBuf});if(awake)foresee()};
try{mind=new Worker(URL.createObjectURL(new Blob(['('+mindWorker+')((m,t)=>postMessage(m,t),f=>{onmessage=e=>f(e.data)})'],{type:'text/javascript'})));mind.onmessage=e=>{heard=true;hear(e.data)};mind.onerror=inside;mind.postMessage({init:MIND});setTimeout(inside,3500)}catch(e){setTimeout(inside,0)}
