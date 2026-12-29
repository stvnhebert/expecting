// ---------- time
let speed=9,t0=0,dirc=[.5,.35,.8],up=[0,1,0],aim=[0,0,0],W=0,H=0,dpr=1,slow=0,vis=0,asking=false,ear=0;
const size=()=>{dpr=Math.min(devicePixelRatio||1,slow>1?1:slow?1.5:2);W=Math.round(cv.clientWidth*dpr);H=Math.round(cv.clientHeight*dpr);if(cv.width!==W||cv.height!==H||!room){cv.width=W;cv.height=H;if(W&&H)rooms(W,H)}};addEventListener('resize',size);document.addEventListener('visibilitychange',()=>{if(au)document.hidden?au.suspend():au.resume()});
function harden(){ // the next ring becomes solid
  const r=todo.shift();if(r.push)w=add(w,cross(T,radial(r.push.d)),-.0078*Math.min(10,r.push.b));ring(r.s,r.thorn,finger(),r.hole?.05:undefined,undefined,r.hole)}
function finger(){ // your mark: tall and red when it did not expect you, nothing at all when it did
  if(!touch)return null;touch.k++;const f=1-touch.fam,h={j:touch.j,h:1.9*(.04+.96*f)*[0,.10,.40,1,.46,.17,.05][touch.k],c:fierce()?f:0};if(touch.k===1)w=add(w,cross(T,radial(touch.j/S*TAU)),-.09*f);if(touch.k>=6)touch=null;return h}
let cooked=0,crowded=0,up_=.6; // up_: the share of the people of the Earth who are awake now. The wind follows it
let zest=1,lost=0; // what people paid is seen on its body: smarter, it grows faster and shines. Dumber, it slows down, and its past goes dark: its memories are out of its reach
function live(dt){
  {const s=SELF&&SELF.purse&&SELF.purse.step|0,e=1-Math.exp(-dt*.5);zest+=(1+.2*s-zest)*e;lost+=((s===-1?.95:s<-1?1.5:0)-lost)*e}
  if(alone_)alone_.tick(dt);dine(dt);feed();for(let i=agenda.length-1;i>=0;i--)if(now>=agenda[i].t)agenda.splice(i,1)[0].f();const d=dt*speed*(ear>.5?.6:1)*(FORM&&speed<3?.72+.56*FORM.pace:1)*(speed<3?zest:1)*(meal&&cur&&cur.n===meal.n?3.4:1);if((cooked-=dt)<0){cooked=.25;serve()}
  if(!cur&&steps.length){cur=steps.shift();busy=cur.n;if(cur.end)got++;ht.set(cur.s);wait=.115+cur.H*.018+(cur.first?.95:0);const k=cur.n+':'+cur.i,a=aheads.get(k);if(a){aheads.delete(k);if(speed<3&&!talk)unfold(a)}}
  if(awaited&&now>awaited+1.1&&!talk){awaited=0;fam=0;taps.length=0}
  if(talk&&fut){for(const y of fut.ways)hush(y,.2);fut.gone=now;old=fut;fut=null}
  acc+=d;if(talk&&now>=talk.at&&!todo.length){gap=.042;while(acc>=gap){shape=cast();ring(shape,null,finger(),.046);acc-=gap}}else{if(speed>2&&(cur||steps.length)){gap=.05;for(let z=0;z<400&&acc>=gap;z++){if(!todo.length){if(!cur){if(!steps.length)break;cur=steps.shift();busy=cur.n;if(cur.end)got++;ht.set(cur.s)}strike(cur);cur=null}harden();acc-=gap}}while(todo.length&&acc>=gap){harden();acc-=gap}if(WAY&&speed>2)while(!todo.length&&acc>=gap){ring(shape,null,null);acc-=gap}if(!todo.length)acc=Math.min(acc,gap)}advance(Math.min(1,acc/gap));if(talk)speaking(dt);else lvl*=Math.exp(-dt*8);
  if(cur&&!talk){wait-=d;if((meal&&cur.n===meal.n?ready(cur):wait<=0)&&!todo.length){strike(cur);gap=cur.end?.075:.036+.0045*Math.min(8,cur.bits);acc=0;cur=null}}
  ear+=((asking?1:0)-ear)*(1-Math.exp(-dt*1.6));if(ear>.03&&!talk)for(let q=0;q<Q;q++)if(chance(dt*9))ht[q]=Math.max(cur?cur.s[q]:0,ear*(.02+.16*Math.random()**2));
  for(let i=rays.length-1;i>=0;i--)if((rays[i].t+=dt)>.8)rays.splice(i,1);
  const k=1-Math.exp(-dt*16*Math.min(speed,3));for(let q=0;q<Q;q++){hp[q]+=(ht[q]-hp[q])*k;flash[q]*=Math.exp(-dt*7)}pull*=Math.exp(-dt*1.7);shake*=Math.exp(-dt*7);
  veil+=((hold===-1||words&&talk&&talk.on?1:0)-veil)*(1-Math.exp(-dt*5));if(now>crowded){crowded=now+30;up_=1-sleepers(Date.now())/EARTH;if(air)air.frequency.setTargetAtTime(130+190*up_,au.currentTime,6)}if(open&&au)open.gain.setTargetAtTime(mute?0:(.05+.05*(cur?cur.H:1))*(.5+up_)+.22*ear,au.currentTime,.15);
}
let veil=0,zu=0,zoomAt=-99,seek=0,goal=[.5,.35,.8];
const zoom=d=>{zu=Math.max(-2.2,Math.min(1.6,zu+d));zoomAt=now};
const views=[...Array(26)].map((_,i)=>{const y=1-2*(i+.5)/26,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r]});
function blocked(d,dist){let s=0;for(let i=Math.max(0,n-RM);i<n-40;i+=5){const k=(i%RM)*3,a=[cx[k]-aim[0],cx[k+1]-aim[1],cx[k+2]-aim[2]],t=dot(a,d);if(t>.8&&t<dist+1){const p=Math.sqrt(Math.max(0,dot(a,a)-t*t));if(p<1.25)s+=1.25-p}}return s}
function look(dt){
  if(now-zoomAt<45)t0+=dt;else zu*=Math.exp(-dt*.08);
  const R=reach,z=calm?.8:Math.min(1,Math.max(0,.5-.62*Math.cos((now-t0)*TAU/52))),e=z*z*(3-2*z)*(1-vis)*(1-.55*bite),far=(R+1.4)*(W<H?2.75:2.5),dist=Math.max(1.15,Math.min(400,((4.3+(far-4.3)*e+(speed>2?1.5:0))*(1-vis)+(W<H?11.5:9.2)*vis)*Math.exp(zu))),head=add(add(P,T,.35),T,2.1*vis),outw=nrm(add(add(P,mass,-1),T,.2)),k=1-Math.exp(-dt*(speed>2?2.2:.75+vis*.9));
  aim=mix(aim,mix(head,mass,e*.9),1-Math.exp(-dt*(2.2+vis*1.5)));
  if((seek-=dt)<0){seek=.35;weigh();let w0=nrm(add(add(mul(outw,.62),T,.62*(1-vis)+.25*vis),[0,.35,0]));const g=gaze&&now<gaze.until&&e>.5;if(g)w0=nrm(add(mul(nrm(add(spot_(gaze.n,n),mass,-1)),.75),gaze.e));let best=1e9;for(const c of [w0,goal,...views]){const s=blocked(c,dist)*(g?.12:.5)+(1-dot(c,w0))*(g?3:1.1-e*.6)+(1-dot(c,dirc))*.35+vis*2.2*Math.abs(dot(c,T)-.22);if(s<best){best=s;goal=c}}}
  dirc=nrm(mix(dirc,goal,gaze&&now<gaze.until&&e>.5?1-Math.exp(-dt*1.5):k));if(!(dirc[0]===dirc[0]&&aim[0]===aim[0])){dirc=[.5,.35,.8];aim=[...P];up=[0,1,0]}
  eye=add(aim,dirc,dist);if(shake>.001)eye=add(eye,[Math.sin(now*71),Math.sin(now*83),Math.sin(now*97)],shake*.35);
  if(!calm){let u=cross(dirc,T);if(len(u)>.3){u=nrm(u);const an=Math.atan2(dot(cross(up,u),dirc),dot(up,u));up=turn(up,mul(dirc,clamp(an*1.5,-1,1)*Math.min(.4,dt)*(speed>2?2.5:.05+.13*(1-e)+.9*Math.exp(-Math.max(0,now-grownAt)/3)+.55*bite)))}} // the eye turns very slowly, so that the words that it is writing go from left to right
  up=nrm(add(up,dirc,-dot(up,dirc)));const f=mul(dirc,-1),s=nrm(cross(f,up)),u=cross(s,f),fo=1/Math.tan(.40),as=W/H,nr=.1,fr=Math.max(90,dist*2.4),sc=as<1?Math.max(as,.62):1;
  VP=mat([fo*sc/as,0,0,0,0,fo*sc,0,0,0,0,(fr+nr)/(nr-fr),-1,0,0,2*fr*nr/(nr-fr),0],[s[0],u[0],-f[0],0,s[1],u[1],-f[1],0,s[2],u[2],-f[2],0,-dot(s,eye),-dot(u,eye),dot(f,eye),1]);return{dist,sc,cut:dist-(1.35+(R+.6)*e)}
}
function ribbon(k,pts,wd,al,red){for(let i=0;i<pts.length-1;i++){if(!(al[i]>.002||al[i+1]>.002))continue;const a=pts[i],b=pts[i+1],s=nrm(cross(add(b,a,-1),add(eye,a,-1))),wa=wd[i]*len(add(eye,a,-1)),wb=wd[i+1]*len(add(eye,b,-1)),ra=red?red[i]:0,rb=red?red[i+1]:0,q=[[a,s,wa,al[i],ra],[a,s,-wa,al[i],ra],[b,s,wb,al[i+1],rb],[a,s,-wa,al[i],ra],[b,s,-wb,al[i+1],rb],[b,s,wb,al[i+1],rb]];for(const [p,d,x,l,r] of q){if(k>=LM)return k;lineArr[k*5]=p[0]+d[0]*x;lineArr[k*5+1]=p[1]+d[1]*x;lineArr[k*5+2]=p[2]+d[2]*x;lineArr[k*5+3]=l;lineArr[k*5+4]=r;k++}}return k}
function threads(k,f,px){ // the three futures, shot ahead at every new word. A wrong one breaks where it was wrong
  const age=now-f.born,out_=f.gone?Math.exp(-(now-f.gone)*3.2):1;if(out_<.01)return k;for(const y of f.ways){const broken=y.dead?.16+.84*Math.exp(-(now-y.dead)*4.5):1;
    const al=y.step.map((s,i)=>s<f.i-1.5?0:clamp(age*42-s,0,1)*(.62*Math.exp(-Math.max(0,s)*.085)+.10)*out_*(y.red[i]?1.25:.8)*broken);k=ribbon(k,y.pts,y.pts.map((_,i)=>px*(y.red[i]?.95:.78)),al,y.red)}return k}
function draw(v){if(!room)return;const u=slide?Math.min(1,acc/gap):1,Pv=mix(P0,P,u),rv=j=>rim0[j]+(rim[j]-rim0[j])*u;
  gl.bindFramebuffer(gl.FRAMEBUFFER,room.f);gl.viewport(0,0,W,H);gl.clearColor(.004+airs[0],.004+airs[1],.005+airs[2],1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
  gl.useProgram(body.p);gl.uniformMatrix4fv(body.u.M,false,VP);gl.uniform3fv(body.u.eye,eye);gl.uniform1f(body.u.head,n);gl.uniform1f(body.u.tail,-300);gl.uniform1f(body.u.near,v.dist*.92);gl.uniform1f(body.u.fog,.62/(v.dist*.62+1));gl.uniform1f(body.u.T,now);gl.uniform1f(body.u.glow,lvl);gl.uniform1f(body.u.cut,v.cut);gl.uniform1f(body.u.dim,Math.max(vis,veil,lost));gl.uniform1f(body.u.gone,shedding);gl.uniform1f(body.u.grain,BODY.grain);gl.uniform1f(body.u.gloss,BODY.gloss);gl.uniform1f(body.u.glass,BODY.glass);gl.uniform1f(body.u.day,BODY.world==='day'?1:0);gl.uniform3fv(body.u.air,airs);gl.uniform1f(body.u.v_x,surprise);gl.uniform1f(body.u.v_w,up_);gl.uniform1f(body.u.v_c,clear);gl.uniform1f(body.u.place,WAY?WAY.per:1/RM);gl.uniform1f(body.u.from,WAY?WAY.from:0);gl.uniform3f(body.u.sel,...sel_);gl.bindVertexArray(ringVao);if(BODY.glass)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  if(n>1){if(n<=RM)gl.drawElements(gl.TRIANGLES,(n-1)*S*6,gl.UNSIGNED_INT,0);else{const s=n%RM;gl.drawElements(gl.TRIANGLES,(RM-s)*S*6-(s===0?S*6:0),gl.UNSIGNED_INT,s*S*24);if(s>1)gl.drawElements(gl.TRIANGLES,(s-1)*S*6,gl.UNSIGNED_INT,0)}
    if(fn){gl.bindVertexArray(elders[0].v);gl.drawElements(gl.TRIANGLES,fn*S*3,gl.UNSIGNED_INT,0)}}
  gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
  const px=.8/H/v.sc*dpr;let k=0;
  for(let q=0;q<Q;q++){const p=hp[q],f=flash[q];if(p<.0015&&f<.02||!BODY.hair)continue;const e=radial(ang[q]),j=Math.round(q/Q*S)%S,b=add(Pv,e,rv(j)),L_=(.10+2.1*Math.pow(p,.45))*(1+.15*f)*BODY.hair,pts=[],wd=[],al=[],side=radial(ang[q]+1.57),sw=calm?0:Math.sin(now*1.9+q*1.7)*.10+Math.sin(now*3.1+q*.7)*.05;for(let i=0;i<=10;i++){const u=i/10;let c=add(add(b,e,L_*u*(.42+.5*u)),T,L_*u*(1.02-.35*u));c=add(c,side,sw*L_*u*u);if(pull>.01)c=add(c,pullDir,pull*1.3*u*u);pts.push(c);wd.push(px*(1.15-.75*u)*(1+f));al.push((.10+.70*Math.sqrt(p)+.9*f)*(.30+.70*u))}k=ribbon(k,pts,wd,al)}
  for(const r of rays){const a=Math.exp(-r.t*6)*r.l;k=ribbon(k,[r.a,mix(r.a,r.b,.5),mix(r.a,r.b,.85),r.b],[px*.4,px*.6,px*.9,px*1.5],[0,a*.30,a*.75,a*1.5])}
  if(old)k=threads(k,old,px);if(fut)k=threads(k,fut,px);
  const thick=k;
  gl.useProgram(line.p);gl.uniformMatrix4fv(line.u.M,false,VP);gl.bindVertexArray(lineVao);gl.bindBuffer(gl.ARRAY_BUFFER,lineBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,lineArr.subarray(0,k*5));gl.drawArrays(gl.TRIANGLES,0,thick);if(k>thick){gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLES,thick,k-thick);gl.enable(gl.DEPTH_TEST)}
  if(wn>1){gl.useProgram(ghosts.p);gl.uniformMatrix4fv(ghosts.u.M,false,VP);gl.uniform3fv(ghosts.u.eye,eye);gl.uniform1f(ghosts.u.k,dpr>1.4?2.9:2.1);gl.uniform1f(ghosts.u.last,wn%WM);gl.blendEquation(gl.MAX);gl.bindVertexArray(worldVao);gl.drawArrays(gl.LINES,0,Math.min(wn,WM));gl.blendEquation(gl.FUNC_ADD)} // however many they are, together they are never brighter than one of them
  gl.useProgram(wave.p);gl.uniformMatrix4fv(wave.u.M,false,VP);gl.uniform3fv(wave.u.eye,eye);gl.uniform1f(wave.u.T,now);for(const f of [old,fut])if(f){const o=f.gone?Math.exp(-(now-f.gone)*3.2):1;if(o<.02)continue;gl.uniform1f(wave.u.age,now-f.born);gl.uniform1f(wave.u.done,f.i-.5);gl.uniform1f(wave.u.fade,o);gl.uniform3f(wave.u.live,...f.ways.map(y=>y.dead?.46+.54*Math.exp(-(now-y.dead)*6):1));gl.bindVertexArray(f.v);gl.drawElements(gl.TRIANGLES,waveIx.length,gl.UNSIGNED_SHORT,0)}
  gl.useProgram(knots.p);gl.uniformMatrix4fv(knots.u.M,false,VP);gl.uniform3fv(knots.u.eye,eye);gl.uniform1f(knots.u.px,H*v.sc*1.2);for(const f of [old,fut])if(f){const o=f.gone?Math.exp(-(now-f.gone)*3.2):1;if(o<.02)continue;gl.uniform1f(knots.u.age,now-f.born);gl.uniform1f(knots.u.done,f.i-.5);gl.uniform1f(knots.u.fade,o);gl.bindVertexArray(f.v);gl.drawArrays(gl.POINTS,0,L*Q)}
  gl.useProgram(dust.p);gl.uniformMatrix4fv(dust.u.M,false,VP);gl.uniform3fv(dust.u.eye,eye);gl.uniform1f(dust.u.T,now);gl.uniform1f(dust.u.px,H*v.sc*1.2);gl.bindVertexArray(dustVao);gl.drawArrays(gl.POINTS,0,Math.min(dn,DM));shine(slow>1?0:(.85+.35*vis)*Math.pow(zest,1.5)*(FORM?.45+1.1*FORM.light:1)*(BODY.skin&&BODY.world==='day'?.16:1));
}
let sel_=[0,0,0],lt=0,avg=16,paused=false,snap_=null; // snap_: somebody wants a picture of it: taken at the end of a frame, while what was drawn is still there
function tick(real,seen){const dt=Math.min(.05,real);now+=real; // the voice follows the real clock, even on a slow phone
  dawn+=((BODY.world==='day'?1:0)-dawn)*(1-Math.exp(-dt*(n<60?9:1.2)));if(shedding)peel(dt);if(speed>2&&n>age0())grown_();live(dt);sel_=chosen(dt);const v=look(dt);letters_();if(seen)draw(v)}
function frame(t){requestAnimationFrame(frame);const real=Math.min(.5,(t-lt)/1000||.016);lt=t;if(paused)return;if(real<.25||document.hasFocus())avg+=(Math.min(50,real*1000)-avg)*.03;if(avg>30&&slow<2&&now>9){slow++;avg=16;size()}tick(real,true);if(snap_){const f=snap_;snap_=null;f()}}
