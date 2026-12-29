// ---------- the body: rings of 96 points, added one after the other, never moved again
const S=96,RM=3000,FL=9,ringBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ringBuf);gl.bufferData(gl.ARRAY_BUFFER,RM*S*FL*4,gl.DYNAMIC_DRAW);
const ringVao=layout(ringBuf,[3,3,3]),ix=new Uint32Array(RM*S*6);for(let r=0,k=0;r<RM;r++)for(let j=0;j<S;j++){const a=r*S+j,b=r*S+(j+1)%S,c=((r+1)%RM)*S+j,d=((r+1)%RM)*S+(j+1)%S;ix[k++]=a;ix[k++]=b;ix[k++]=c;ix[k++]=b;ix[k++]=d;ix[k++]=c}
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
// nothing of it is ever erased. What leaves the fine part of the body goes into an older part, that keeps one ring in four, then one in eight, and so on: always from the very first to the last
const FM=matchMedia('(pointer:coarse)').matches?3600:9000,RB=S*FL*4,fpos=new Float32Array(FM*3+3),fnum=new Float32Array(FM+1);let fn=0,every=4,base=0;const first_=()=>Math.max(base,n-RM); /* base: the first ring of the fine part, when the body has grown again all at once (part_whole.js) */const peaks=new Set(); // peaks: the rings that carry what it was told. They are never left out
const oldIx=(()=>{const x=new Uint32Array(FM*S*3);let k=0;for(let r=0;r<FM;r++)for(let j=0;j<S;j+=2){const a=r*S+j,b=r*S+(j+2)%S,c=a+S,d=b+S;x[k++]=a;x[k++]=b;x[k++]=c;x[k++]=b;x[k++]=d;x[k++]=c}const e=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,x,gl.STATIC_DRAW);return e})();
const elder=()=>{const f=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,f);gl.bufferData(gl.ARRAY_BUFFER,(FM+1)*RB,gl.DYNAMIC_COPY);const v=layout(f,[3,3,3]);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,oldIx);gl.bindVertexArray(null);return{f,v}};let elders=[elder(),elder()];
const carry=(from,i,to,k)=>{gl.bindBuffer(gl.COPY_READ_BUFFER,from);gl.bindBuffer(gl.COPY_WRITE_BUFFER,to);gl.copyBufferSubData(gl.COPY_READ_BUFFER,gl.COPY_WRITE_BUFFER,i*RB,k*RB,RB)};
const jut=new Float32Array(RM),fjut=new Float32Array(FM+1);let kept=-1; // jut: how far a ring sticks out. Among several rings, the one that sticks out the most is kept, so that no thorn is lost
function age_(n){ // a ring is kept before it is written over. No part of the body ever goes: when there are too many old rings, those that say the least are left out, and the shape stays whole
  const i=n-RM;if(i<base)return;if(!i)kept=-1;if(i%every)return;
  let best=i;const l=[];for(let r=i;r<i+every;r++){if(jut[r%RM]>jut[best%RM])best=r;if(peaks.has(r))l.push(r)}if(!l.includes(best))l.push(best);l.sort((a,b)=>a-b);
  for(const r of l){if(r<=kept)continue;const k=r%RM;carry(ringBuf,k,elders[0].f,fn);for(let q=0;q<3;q++)fpos[fn*3+q]=cx[k*3+q];fjut[fn]=jut[k];fnum[fn++]=kept=r;if(fn>=FM)halve()}}
function halve(){let m=0;every=Math.min(256,every*2);const full=peaks.size>FM/2;for(let r=0;r<fn;r+=2){const two=r+1<fn,a=!full&&peaks.has(fnum[r]),b=two&&!full&&peaks.has(fnum[r+1]),l=a&&b?[r,r+1]:a?[r]:b?[r+1]:r===0||!two||fjut[r]>=fjut[r+1]?[r]:[r+1];
  for(const x of l){carry(elders[0].f,x,elders[1].f,m);for(let q=0;q<3;q++)fpos[m*3+q]=fpos[x*3+q];fjut[m]=fjut[x];fnum[m++]=fnum[x]}}elders.reverse();fn=m}
const spot_=(i,n)=>{if(i>=first_()){const k=(i%RM)*3;return[cx[k],cx[k+1],cx[k+2]]}let a=0,b=fn-1;while(a<b){const m=a+b>>1;if(fnum[m]<i)a=m+1;else b=m}return[fpos[a*3],fpos[a*3+1],fpos[a*3+2]]}; // where a ring is, however old
const join_=n=>{if(fn)carry(ringBuf,Math.max(base,n-RM)%RM,elders[0].f,fn)}; // the seam between the two parts
const flesh=skin=>prog(`layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 m;uniform mat4 M;out vec3 P,N,X;out vec2 C;void main(){P=p;N=n;X=m;float h=float(gl_VertexID%${S})*${(Math.PI*2/S).toFixed(8)};C=vec2(cos(h),sin(h));gl_Position=M*vec4(p,1.);}`,
`in vec3 P,N,X;in vec2 C;uniform vec3 eye,air,sel;uniform float head,tail,near,T,fog,glow,cut,dim,gone,grain,gloss,glass,day,v_x,v_w,v_c,place,from;out vec4 o;
${skin?FORGE:''}
float h2(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
float vn(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);float a=dot(i,vec3(1.,57.,113.));vec4 k=fract(sin(vec4(a,a+1.,a+57.,a+58.))*43758.5),l=fract(sin(vec4(a+113.,a+114.,a+170.,a+171.))*43758.5);vec4 m=mix(k,l,f.z);vec2 r=mix(m.xz,m.yw,f.x);return mix(r.x,r.y,f.y);}
void main(){float br=min(X.x,1.),kd=clamp(X.x-1.,0.,1.);vec3 v=normalize(eye-P);vec3 n=normalize(N);float dd=distance(eye,P),fine=smoothstep(9.,3.,dd);
if(gone>0.&&vn(P*2.4)*.72+h2(floor(gl_FragCoord.xy))*.28<gone)discard;
if(head-X.z>30.&&h2(floor(gl_FragCoord.xy))>smoothstep(cut-.55,cut+.25,dd))discard;
float hgt=0.;if(fine>.01)hgt=(cos(X.z*6.28318)*.0032+(vn(P*17.)*.011+vn(P*46.)*.0045)*grain*3.)*fine;vec3 px=dFdx(P),py=dFdy(P),r1=cross(py,n),r2=cross(n,px);float dt=dot(px,r1);n=normalize(abs(dt)*n-sign(dt)*(dFdx(hgt)*r1+dFdy(hgt)*r2));
bool inside=dot(n,v)<0.;float nv=abs(dot(n,v)),d=distance(eye,P),age=head-X.z;
float edge=pow(1.-nv,2.2),key=max(dot(inside?-n:n,normalize(vec3(.45,.8,.4))),0.);
float l=.04+.27*(.25+.75*key)*br*br+1.05*edge*(.28+.72*br);
float ln=.5+.5*cos(X.z*6.28318/3.);l*=mix(1.,.74+.26*ln,smoothstep(13.,4.,d));
l+=exp(-age*.10)*(.40+.9*glow)+exp(-age*.012)*.10*edge;l+=.075*nv*(.4+.6*br);if(inside)l*=.45;
float mark=clamp(max(abs(X.y),kd),0.,1.);float solid=glass>0.?1.-glass*.96*pow(nv,1.3)*(1.-mark)+(h2(floor(gl_FragCoord.xy)*1.37+3.1)-.5)*.24*step(.02,glass):1.;
float deep=mix(.58,1.,exp(-max(d-near,0.)*fog))*mix(1.,.40+.42*exp(-age*.02),dim),spot=inside?0.:gloss*1.25*pow(max(dot(n,normalize(v+normalize(vec3(.45,.8,.4)))),0.),40.);
${skin?`float v_a=mod(atan(C.y,C.x)+6.2831853,6.2831853),v_n=X.z,v_s=1.-abs(1.-mod((X.z-from)*place,2.)),v_e=1.-nv,v_l=clamp(l,0.,1.),v_t=T;vec3 c=vec3(${skin.join(',')})+spot;c.r=min(c.r,max(c.g,c.b)+.10);c.b=max(c.b,min(c.r,c.g)-.10);c=min(c,vec3(1.));if(day>.5){float q=max(c.r,max(c.g,c.b))+min(c.r,min(c.g,c.b));c+=1.-q;}c=mix(air,c,deep);`:`vec3 c=vec3(pow(l*deep,.92))+spot*deep+air*(1.-deep);`}float me=step(sel.x,X.z)*step(X.z,sel.y)*sel.z;vec3 lit=vec3(.10+.72*edge+.46*key+.40*nv*nv*(.5+.5*br))*vec3(1.,.985,.95)+spot;if(day>.5)lit=vec3(.80+.14*edge-.34*key*key);c=mix(day>.5?mix(c,air,.34*(sel.z-me)):c*(1.-.35*(sel.z-me)),mix(air,lit,mix(deep,1.,day>.5?.93:.3)),me*.88);vec3 hot=vec3(1.,.13,.05)*(.42+.9*edge+.7*key)+vec3(1.,.5,.3)*exp(-age*.05)*.5;c=mix(c,hot*max(.6,exp(-max(d-near,0.)*fog*.4)),max(X.y,0.));vec3 warm=vec3(1.,.76,.46)*(.34+.75*edge+.62*key)+vec3(1.,.9,.72)*exp(-age*.05)*.25;c=mix(c,warm*max(.6,exp(-max(d-near,0.)*fog*.4)),kd);c=mix(c,air,.985*clamp(-X.y,0.,1.));
c+=(h2(gl_FragCoord.xy+fract(T)*61.)-.5)*.035;o=vec4(c,solid);}`);
let body=flesh();
