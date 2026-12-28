// Volumetric light, SSAO, motion blur, menu/photo depth of field, grade, handheld chase camera
const POST=(()=>{const T=THREE,V=()=>new T.Vector3(),M=()=>new T.Matrix4(),eight=f=>({value:Array.from({length:8},f)});
// grime: slow colour and roughness variation on every PBR surface, road dirt near the ground
T.ShaderChunk.lights_physical_fragment=`{vec3 wp=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz,wn=(vec4(normal,0.)*viewMatrix).xyz;
float n=sin(wp.x*.31+2.*sin(wp.z*.23))*sin(wp.z*.17+2.*sin(wp.x*.41+wp.y));diffuseColor.rgb*=1.+.08*n;roughnessFactor=clamp(roughnessFactor+.09*n,0.,1.);
diffuseColor.rgb*=mix(vec3(1.),vec3(.74,.68,.6),(1.-abs(wn.y))*(1.-smoothstep(0.,1.,wp.y+.25*n))*.55);}
`+T.ShaderChunk.lights_physical_fragment;
const LU={lp:eight(V),lc:eight(V),ld:eight(()=>new T.Vector4(0,0,0,-2))};
const beams=`uniform vec3 lp[8],lc[8];uniform vec4 ld[8];vec3 beams(vec3 p){vec3 c=vec3(0.);for(int i=0;i<8;i++){vec3 d=p-lp[i];float r=length(d);c+=lc[i]*smoothstep(ld[i].w,ld[i].w+.08,dot(d/max(r,.01),ld[i].xyz))*max(0.,1.-r/35.)/(1.+r*r*.04);}return c;}
`;
const G={ex:1.35,teal:.06,orange:.07,con:1.08,vig:.25,grain:.012};
let I,on=1,W=0;
const P={LU,beams,photo:false};
function init(){const half={type:T.HalfFloatType};
const h=new T.WebGLRenderTarget(1,1,half),vt=new T.WebGLRenderTarget(1,1,half),mix=new T.WebGLRenderTarget(1,1,half);
const vol=fx(beams+`uniform sampler2D z;uniform mat4 ivp;uniform vec3 eye;uniform float t,dens,pj,asp;
float hs(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5453);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);return mix(mix(mix(hs(i),hs(i+e.yxx),f.x),mix(hs(i+e.xyx),hs(i+e.yyx),f.x),f.y),mix(mix(hs(i+e.xxy),hs(i+e.yxy),f.x),mix(hs(i+e.xyy),hs(i+1.),f.x),f.y),f.z);}
vec3 wp(vec2 p){vec4 w=ivp*vec4(p*2.-1.,texture2D(z,p).x*2.-1.,1.);return w.xyz/w.w;}
void main(){vec3 p=wp(u),ray=p-eye,dir=normalize(ray),sum=vec3(0.);float D=length(ray),st=min(D,60.)/24.,j=hs(vec3(u*913.,fract(t)));
for(int i=0;i<24;i++){vec3 q=eye+dir*st*(float(i)+j);sum+=beams(q)*(.4+1.2*ns(q*.15+vec3(t*.12,0.,t*.07)));}
float occ=0.;if(D<60.){vec3 n=normalize(cross(dFdx(p),dFdy(p)));float r=.25*pj/D;
for(int i=0;i<10;i++){float a=float(i)*2.4+j*6.28;vec3 v=wp(u+vec2(cos(a)/asp,sin(a))*r*(float(i)+.5)/10.)-p;float l=dot(v,v);occ+=max(0.,dot(n,v)/sqrt(l+1e-4)-.12)*max(0.,1.-l/.25);}}
gl_FragColor=vec4(sum*st*dens,clamp(1.-occ*.18,.35,1.));}`,{...LU,z:{value:hdr.depthTexture},ivp:{value:M()},eye:{value:V()},t:{value:0},dens:{value:.025},pj:{value:1},asp:{value:1}});
vol.extensions.derivatives=true;
const U={s:{value:mix.texture},h:{value:h.texture},v:{value:vt.texture},z:{value:hdr.depthTexture},ivp:{value:M()},pvp:{value:M()},px:{value:new T.Vector2()},mb:{value:0},dof:{value:0},fd:{value:10},on:{value:1},t:{value:0}};
for(const k in G)U[k]={value:G[k]};
const fin=fx(`uniform sampler2D s,h,v,z;uniform mat4 ivp,pvp;uniform vec2 px;uniform float mb,dof,fd,on,t,ex,teal,orange,con,vig,grain;
void main(){float d=texture2D(z,u).x;vec4 m=texture2D(v,u);vec2 vel;
if(m.a>.5&&m.b<d+.0003)vel=m.rg;else{vec4 w=ivp*vec4(u*2.-1.,d*2.-1.,1.),q=pvp*(w/w.w);vel=(u*2.-1.-q.xy/q.w)*.5;}
vel*=mb;vel*=min(1.,.05/max(length(vel),1e-5));
vec3 c=texture2D(s,u).rgb;float n=1.;
for(int i=0;i<12;i++){vec2 q=u+vel*(float(i)/11.-.5);vec4 k=texture2D(v,q);if(m.a<1.5&&k.a>1.5&&k.b<texture2D(z,q).x+.0003)continue;c+=texture2D(s,q).rgb;n++;}
c/=n;
if(length(vel)<.002){vec3 a=texture2D(s,u+px*vec2(1.,0.)).rgb,b=texture2D(s,u-px*vec2(1.,0.)).rgb,e=texture2D(s,u+px*vec2(0.,1.)).rgb,f=texture2D(s,u-px*vec2(0.,1.)).rgb,hi=max(c,max(max(a,b),max(e,f))),lo=min(c,min(min(a,b),min(e,f)));c=mix(c,(a+b+e+f)*.25,clamp((dot(hi-lo,vec3(.333))-.08)*1.5,0.,.55));}
if(dof>0.){float l=4000./(2001.-(d*2.-1.)*1999.),r=min(1.,abs(l-fd)/fd)*2.;for(int i=0;i<12;i++){float a=float(i)*2.4,k=sqrt((float(i)+.5)/12.);c+=texture2D(s,u+vec2(cos(a),sin(a))*k*r*px).rgb;}c/=13.;}
vec4 g=(texture2D(h,u+px*vec2(1.5,.5))+texture2D(h,u-px*vec2(1.5,.5))+texture2D(h,u+px*vec2(-.5,1.5))+texture2D(h,u-px*vec2(-.5,1.5)))*.25;
c=c*(m.a>1.5?1.:g.a)+g.rgb;
if(on>.5){vec3 x=pow(max(c,0.),vec3(2.2))*ex;c=pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));
float l=dot(c,vec3(.299,.587,.114));c+=teal*(1.-smoothstep(0.,.5,l))*vec3(-.5,.2,.4)+orange*smoothstep(.45,1.,l)*vec3(.45,.15,-.4);
c=(c-.5)*con+.5;c*=1.-vig*smoothstep(.35,.85,length(u-.5));c+=(fract(sin(dot(u+fract(t),vec2(12.99,78.23)))*43758.5453)-.5)*grain;}
gl_FragColor=vec4(c,1.);}`,U);
const vm=new T.ShaderMaterial({uniforms:{pm:{value:M()},pv:{value:M()},f:{value:1}},side:2,vertexShader:'uniform mat4 pm,pv;varying vec4 a,b;void main(){a=projectionMatrix*modelViewMatrix*vec4(position,1.);b=pv*pm*vec4(position,1.);gl_Position=a;}',fragmentShader:'uniform float f;varying vec4 a,b;void main(){gl_FragColor=vec4((a.xy/a.w-b.xy/b.w)*.5,gl_FragCoord.z,f);}'});
ui();return{h,vt,mix,vol,fin,vm,vp:M(),pvp:M(),set:new WeakSet()}}
function ui(){const box=document.body.appendChild(document.createElement('div'));box.id='grade';box.hidden=true;box.style.cssText='position:fixed;left:12px;top:45%;z-index:30;background:#000c;color:#fff;padding:10px;font:13px sans-serif';
box.textContent='Grade (V on/off, B hide)';
for(const[k,a,b]of[['ex',.5,2.5],['teal',0,.25],['orange',0,.25],['con',.8,1.4],['vig',0,.8],['grain',0,.15]]){const l=box.appendChild(document.createElement('label'));l.style.display='block';l.textContent={ex:'exposure',con:'contrast',vig:'vignette'}[k]||k;const s=l.appendChild(document.createElement('input'));Object.assign(s,{type:'range',min:a,max:b,step:.005,value:G[k]});s.style.float='right';s.oninput=()=>{I.fin.uniforms[k].value=+s.value;s.blur()}}
document.head.insertAdjacentHTML('beforeend','<style>.photo #info,.photo #spd,.photo #map{display:none}</style>');
addEventListener('keydown',e=>{if(e.repeat)return;if(e.code=='KeyV')on^=1;if(e.code=='KeyB')box.hidden=!box.hidden;if(e.code=='KeyO'){P.photo=state!='menu'&&!P.photo;document.body.classList.toggle('photo',P.photo)}})}
// eight light slots: two headlights, then the six nearest lamps and signs
function lights(){const k=scene.userData.des?0:[.2,.25,1,1,1.3,.8][sel.wx],h=me.h,p=me.g.position,fx_=Math.sin(h),fz=Math.cos(h);
for(const[i,s]of[[0,-.7],[1,.7]]){LU.lp.value[i].set(p.x+fx_*2.3+fz*s,.7,p.z+fz*2.3-fx_*s);LU.ld.value[i].set(fx_,-.06,fz,.93);LU.lc.value[i].set(1,.93,.75).multiplyScalar(k*1.4)}
const d=a=>(a[0]-p.x)**2+(a[2]-p.z)**2,L=(window.LAMPS||[]).concat(signs.map(s=>[s.x,4,s.z,s.c])).sort((a,b)=>d(a)-d(b));
for(let i=2;i<8;i++){const a=L[i-2];if(!a){LU.lc.value[i].set(0,0,0);continue}LU.lp.value[i].set(a[0],a[1],a[2]);const c=a[3];LU.lc.value[i].set(c?c.r:1,c?c.g:.8,c?c.b:.5).multiplyScalar(k)}}
function velocity(){const{vm,set,vt,vp,pvp}=I;
cars.forEach(car=>{if(set.has(car.g))return;set.add(car.g);car.g.updateMatrixWorld(true);car.g.traverse(m=>{if(!m.isMesh||(m.material.isMeshBasicMaterial&&m.material.transparent))return;m.layers.enable(1);const u=m.userData;u.last=m.matrixWorld.clone();
for(const w of car.wheels){let a=m;while(a&&a!==w.w)a=a.parent;if(a){u.w=w.w;u.rel=w.w.matrixWorld.clone().invert().multiply(m.matrixWorld)}}
m.onBeforeRender=(r,s,c,g,mat)=>{if(mat!==vm)return;const own=car===me,x=vm.uniforms;if(!own)x.pm.value.copy(u.last);else if(u.w&&u.w.userData.prev)x.pm.value.multiplyMatrices(u.w.parent.matrixWorld,u.w.userData.prev).multiply(u.rel);else x.pm.value.copy(m.matrixWorld);
x.pv.value.copy(own?vp:pvp);x.f.value=own?2:1;vm.uniformsNeedUpdate=true;u.next=m.matrixWorld}})});
const bg=scene.background,c=ren.getClearColor(new T.Color()),a=ren.getClearAlpha();scene.background=null;scene.overrideMaterial=vm;cam.layers.set(1);ren.shadowMap.autoUpdate=false;ren.setClearColor(0,0);
ren.setRenderTarget(vt);ren.clear();ren.render(scene,cam);
ren.setClearColor(c,a);scene.background=bg;scene.overrideMaterial=null;cam.layers.set(0);ren.shadowMap.autoUpdate=true;
for(const car of cars){car.g.traverse(m=>{if(m.userData.next)m.userData.last.copy(m.userData.next)});for(const w of car.wheels)w.w.userData.prev=w.w.matrix.clone()}}
P.finish=()=>{I=I||init();const{h,vt,mix,vol,fin,vp,pvp}=I,w=hdr.width,ht=hdr.height;
if(W!==w+'x'+ht){W=w+'x'+ht;mix.setSize(w,ht);vt.setSize(w,ht);h.setSize(w>>1,ht>>1)}
pass(comp,mix);
vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
if(I.sc!==scene){I.sc=scene;pvp.copy(vp)}
lights();velocity();
const t=performance.now()/1000,a=vol.uniforms,b=fin.uniforms;
a.ivp.value.copy(vp).invert();a.eye.value.copy(cam.position);a.t.value=t;a.pj.value=cam.projectionMatrix.elements[5];a.asp.value=cam.aspect;pass(vol,h);
const still=state=='menu'||state=='pause'||P.photo;
b.ivp.value.copy(a.ivp.value);b.pvp.value.copy(pvp);b.px.value.set(1/w,1/ht);b.t.value=t;b.on.value=on;
b.mb.value=still?0:Math.min(1,Math.max(0,me.v.length()-15)/55)*.3;b.dof.value=P.photo?1:0;b.fd.value=cam.position.distanceTo(me.g.position);
pass(fin,null);pvp.copy(vp)};
// chase camera on a spring, about 1 m up
const off=V(),ov=V(),lv0=V();let ph=0,roll=0,fresh=0;
P.cam=(dt,pos)=>{const p=me.g.position,f=V().set(Math.sin(me.h),0,Math.cos(me.h)),want=f.clone().multiplyScalar(-7.2).setY(2.1),s=me.v.length(),top=CARS[sel.car][2];
if(fresh!==me){fresh=me;off.copy(want);ov.set(0,0,0);lv0.copy(me.v);ph=me.h}
dt=Math.max(dt,.001);const acc=me.v.clone().sub(lv0).divideScalar(dt).clampLength(0,30);lv0.copy(me.v);
ov.addScaledVector(want.sub(off).multiplyScalar(45).addScaledVector(ov,-11).addScaledVector(acc,-1.3),dt);off.addScaledVector(ov,dt);
pos.copy(p).add(off);pos.y=Math.max(.8,pos.y);
const yaw=Math.atan2(Math.sin(me.h-ph),Math.cos(me.h-ph))/dt;ph=me.h;roll+=(Math.max(-.05,Math.min(.05,yaw*.035))-roll)*Math.min(1,dt*5);
cam.position.copy(pos);const q=Math.max(0,s/top-.8)*.12;cam.position.x+=(Math.random()-.5)*q;cam.position.y+=(Math.random()-.5)*q;
cam.lookAt(p.x+f.x*6,1.1,p.z+f.z*6);cam.rotateZ(roll);cam.fov+=(60+20*Math.min(1,s/top)+(NOS.on()?10:0)-cam.fov)*Math.min(1,dt*5);cam.updateProjectionMatrix()};
return P})();
