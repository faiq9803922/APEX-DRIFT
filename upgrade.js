// Graphics upgrade for the four maps (three.js r128)
const UPG=(()=>{const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=(a,b)=>a+Math.random()*(b-a);
let pq='';try{pq=localStorage.getItem('gfx')||''}catch(e){}
// PCSS soft shadows: blocker search, then penumbra-sized filter (skipped if saved preset is Low/Medium)
if(!/Low|Medium/.test(pq))T.ShaderChunk.shadowmap_pars_fragment=T.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow(',`float pcss(sampler2D m,vec4 c,float k){float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.283,b=0.,n=0.,s=0.;
for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.),g=float(i)*2.4+a,d=unpackRGBAToDepth(texture2D(m,c.xy+vec2(cos(g),sin(g))*r*.006*k));if(d<c.z){b+=d;n++;}}
if(n<.5)return 1.;float w=clamp((c.z-b/n)*.12*k,.0008,.006*k);
for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.),g=float(i)*2.4+a;s+=step(c.z,unpackRGBAToDepth(texture2D(m,c.xy+vec2(cos(g),sin(g))*r*w)));}return s/12.;}
float getShadow(`).replace('if ( frustumTest ) {','if ( frustumTest ) { return pcss(shadowMap,shadowCoord,shadowRadius);');
const hs=(x,y,z)=>{const n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n)},mix=(a,b,t)=>a+(b-a)*t;
const noise=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=x-i,v=y-j,c=d=>mix(mix(hs(i,j,k+d),hs(i+1,j,k+d),u),mix(hs(i,j+1,k+d),hs(i+1,j+1,k+d),u),v);return mix(c(0),c(1),z-k)};
const canvas=draw=>{const c=document.createElement('canvas');c.width=c.height=128;draw(c.getContext('2d'));return new T.CanvasTexture(c)};
const shade=canvas(g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(0,0,0,.45)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const rockN=canvas(g=>{const im=g.createImageData(128,128),H=(x,y)=>noise(x%128/8,y%128/8,0)+.5*noise(x%128/3,y%128/3,5);for(let i=0;i<16384;i++){const x=i%128,y=i>>7,a=H(x+127,y)-H(x+1,y),b=H(x,y+1)-H(x,y+127),l=Math.hypot(a,b,1);im.data.set([128+127*a/l,128+127*b/l,128+127/l,255],i*4)}g.putImageData(im,0,0)});
rockN.wrapS=rockN.wrapT=T.RepeatWrapping;
const card=(draw,o)=>new T.MeshLambertMaterial({map:canvas(draw),alphaTest:.4,side:2,...o});
const oval=(g,x,y,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,8,4,R(0,6),0,7);g.fill()};
const broadM=card(g=>{for(let i=0;i<110;i++){const a=R(0,6.3),d=R(0,54);oval(g,64+Math.cos(a)*d,64+Math.sin(a)*d,`hsl(${R(75,110)},55%,${R(24,44)}%)`)}},{emissive:0x0c160a});
const needle=snow=>card(g=>{g.lineWidth=3;for(let i=0;i<280;i++){const y=R(8,120),w=(1-Math.abs(y-64)/70)*52,x=64+R(-w,w);g.strokeStyle=snow&&Math.random()<.4?`hsl(205,40%,${R(85,98)}%)`:`hsl(${R(130,160)},40%,${R(18,32)}%)`;g.beginPath();g.moveTo(x,y);g.lineTo(x+R(-10,10),y+R(-10,10));g.stroke()}});
const pineM=needle(false),snowM=needle(true);
const barkM=PBR.apply(new T.MeshStandardMaterial({color:0x6e5240,roughness:1,metalness:0}),'bark');
const merge=L=>{const g=new T.BufferGeometry();for(const[k,c]of[['position',3],['normal',3],['uv',2]]){const a=[];for(const q of L)for(const v of(q.index?q.toNonIndexed():q).attributes[k].array)a.push(v);g.setAttribute(k,new T.Float32BufferAttribute(a,c))}return g};
const seg=(a,b,r0,r1)=>{const d=b.clone().sub(a),g=new T.CylinderGeometry(r1,r0,d.length(),5,1,true);g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())));return g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)};
const leaf=(p,s,t)=>new T.PlaneGeometry(s,s).rotateX(-1.57+R(-t,t)).rotateY(R(0,6.3)).translate(p.x,p.y,p.z);
const done=(w,l,mat)=>{const a=merge(w),b=merge(l);a.setAttribute('uv2',a.attributes.uv);b.computeBoundingBox();const x=b.boundingBox;return{r:Math.max(x.max.x,-x.min.x,x.max.z,-x.min.z),parts:[[a,barkM],[b,mat]]}};
// fractal broadleaf: every branch splits into thinner, shorter ones
function broad(H){const w=[],l=[],grow=(a,dir,len,r,d)=>{const b=a.clone().addScaledVector(dir,len);w.push(seg(a,b,r,r*.65));if(!d){for(let i=0;i<3;i++)l.push(leaf(b.clone().add(V(R(-.5,.5),R(-.4,.4),R(-.5,.5)).multiplyScalar(H*.09)),H*.24,1.4));return}
for(let i=0;i<(d>1?3:2);i++)grow(b,dir.clone().add(V(R(-1,1),R(-.2,.7),R(-1,1)).normalize().multiplyScalar(.9)).normalize(),len*.75,r*.6,d-1)};grow(V(),V(0,1,0),H*.33,H*.05,3);return done(w,l,broadM)}
// fractal pine: trunk, drooping whorls, side twigs
function pine(H,mat){const w=[seg(V(),V(0,H,0),H*.035,H*.005)],l=[leaf(V(0,H,0),H*.1,1.5)];for(let i=0;i<8;i++){const a0=V(0,H*(.22+.095*i),0),len=H*.27*(1-i/9.5);for(let j=0;j<5;j++){const a=j*1.256+i*.7,d=V(Math.cos(a),-.25,Math.sin(a)),b=a0.clone().addScaledVector(d,len),m=a0.clone().addScaledVector(d,len*.55),t=m.clone().add(V(Math.cos(a+.9),0,Math.sin(a+.9)).multiplyScalar(len*.4));w.push(seg(a0,b,H*.008,H*.002),seg(m,t,H*.004,H*.001));l.push(leaf(m,len*.8,.35),leaf(b,len*.55,.35),leaf(t,len*.4,.35))}}return done(w,l,mat)}
// displaced, cracked rock: subdivide, then push vertices by position noise (stays watertight)
function rough(p){return{r:p.r,parts:p.parts.map(([g,m])=>{const s=g.attributes.position.array;let tri=[];for(let i=0;i<s.length;i+=9)tri.push([0,3,6].map(o=>V(s[i+o],s[i+o+1],s[i+o+2])));
for(let n=0;n<(s.length<2000?2:1);n++)tri=tri.flatMap(([a,b,c])=>{const x=a.clone().lerp(b,.5),y=b.clone().lerp(c,.5),z=c.clone().lerp(a,.5);return[[a,x,z],[x,b,y],[z,y,c],[x,y,z]]});
const pos=[],uv=[],k=4/p.r,amp=p.r*.11;for(const t of tri)for(const v of t){const q=[0,1,2].map(j=>noise(v.x*k+j*9,v.y*k,v.z*k)-.5+.5*(noise(v.x*k*3,v.y*k*3+j*7,v.z*k*3)-.5));pos.push(v.x+q[0]*amp,v.y+q[1]*amp*.6,v.z+q[2]*amp);uv.push((v.x+v.z)*.35,v.y*.35)}
const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(pos,3));o.setAttribute('uv',new T.Float32BufferAttribute(uv,2));o.computeVertexNormals();
const glossy=m.color.b>m.color.r*1.05;o.setAttribute('uv2',o.attributes.uv);const rm=new T.MeshStandardMaterial({color:m.color,map:m.map,normalMap:rockN,roughness:glossy?.3:.9,metalness:0,side:2});PBR.apply(rm,glossy?'ice':'rock');if(glossy)rm.roughness=1;return[o,rm]})}}
const cache={};
const asset=(n,base)=>cache[n]||(cache[n]={Tall_Snowy_Pine:()=>pine(11,snowM),Short_Snowy_Pine:()=>pine(3.8,snowM),Mountain_Pine:()=>pine(14,snowM),Small_Decorative_Tree:()=>broad(2.8)}[n]?.()||(/Rock|Boulder|Stone|Mountain|Cliff|Hill/.test(n)?rough(base(n)):base(n)));
const carve=(f,x,z)=>f*(1-.3*Math.max(0,1-Math.abs(noise(x*.06,z*.06,1)-.5)*7));
// contact ambient occlusion under scenery
function contact(Q,proto,scene){window.LAMPS=[];for(const n in Q)if(/Light/.test(n))for(const a of Q[n])window.LAMPS.push([a[0],a[1]+4.5,a[2]]);const L=[];for(const n in Q)if(!/Cloud|Light|Gantry|Marker|Flag|Sign/.test(n))for(const a of Q[n])L.push([a,proto(n).r*Math.min(a[4],2)]);
const m=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-1.5708),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),L.length),o=new T.Object3D();L.forEach(([a,r],i)=>{o.position.set(a[0],a[1]+.07,a[2]);o.scale.setScalar(r*.9);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.frustumCulled=false;scene.add(m)}
let tufts=[],air,trail,age,next=0,time=0;
const points=(n,u,vs)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:n*3},Math.random),3));const p=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:vs,fragmentShader:'uniform vec3 col;uniform float op;varying float f;void main(){gl_FragColor=vec4(col,op*f*smoothstep(.5,.1,length(gl_PointCoord-.5)));}'}));p.frustumCulled=false;return p};
function land(ty,pts,W,hgt,scene,BLD){tufts=[];
// [grass hue,sat,light], wind, height, size, particle colour, opacity, spray colour
const C={snow:[[200,15,75],[9,-1,3],4,45,0xffffff,.7,0xf4f8ff],desert:[[42,45,48],[14,0,5],3,30,0xd9b27a,.6,0xd2a86c],rain:[[105,35,26],[2,.1,1],2.5,500,0xaab6c4,.045,0x9fb2c8],farm:[[90,55,36],[.8,.15,.4],5,11,0xffe08a,.85,0x9a8258]}[ty];if(!C){air=trail=null;return}
const[h,s,l]=C[0],grass=card(g=>{for(let i=0;i<70;i++){const x=R(10,118);g.strokeStyle=`hsl(${h+R(-8,8)},${s}%,${l+R(-10,14)}%)`;g.lineWidth=R(2,4);g.beginPath();g.moveTo(x,128);g.quadraticCurveTo(x,70,x+R(-30,30),R(8,75));g.stroke()}});
const blade=merge([0,1,2].map(i=>new T.PlaneGeometry(1,1).translate(0,.5,0).rotateY(i*1.047)));
const up=blade.attributes.normal;for(let i=0;i<up.count;i++)up.setXYZ(i,0,1,0);
const step=Math.ceil(pts.length/36),o=new T.Object3D();for(let c=0;c<pts.length;c+=step){const list=[];for(let i=0;i<(ty=='desert'||ty=='snow'?50:140);i++){const p=pts[(c+(Math.random()*step|0))%pts.length],d=(Math.random()<.5?-1:1)*(W+1.5+Math.random()**2*22),x=p.x+p.nx*d,z=p.z+p.nz*d,y=hgt(x,z);if(y>-.35&&!BLD.some(b=>Math.hypot(b[0]-x,b[1]-z)<b[2]*.8)&&pts.every((q,j)=>j%6||Math.hypot(q.x-x,q.z-z)>W+1.2))list.push([x,y,z])}
if(!list.length)continue;const mid=pts[(c+(step>>1))%pts.length],g=new T.BufferGeometry();for(const k in blade.attributes)g.setAttribute(k,blade.attributes[k]);g.boundingSphere=new T.Sphere(V(mid.x,0,mid.z),170);
const m=new T.InstancedMesh(g,grass,list.length);list.forEach((a,i)=>{o.position.set(...a);o.scale.setScalar(R(.5,1.2));o.rotation.y=R(0,6);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.receiveShadow=true;scene.add(m);tufts.push([m,mid])}
if(ty=='desert'){air=trail=null;return}
air=points(1200,{tm:{value:0},wind:{value:V(...C[1])},hh:{value:C[2]},size:{value:C[3]},col:{value:new T.Color(C[4])},op:{value:C[5]}},'uniform float tm,hh,size;uniform vec3 wind;varying float f;void main(){vec3 p=position*vec3(80.,hh,80.)+wind*tm*(.6+position.x*.8);p.xz=mod(p.xz-cameraPosition.xz,80.)-40.+cameraPosition.xz;p.y=mod(p.y+sin(tm+position.z*20.)*.3,hh)+.2;vec4 m=viewMatrix*vec4(p,1.);f=smoothstep(1.,6.,-m.z);gl_PointSize=min(160.,size*4./-m.z);gl_Position=projectionMatrix*m;}');scene.add(air);
// pooled wheel spray: dust, snow or road splash
trail=points(300,{col:{value:new T.Color(C[6])},op:{value:.4}},'attribute float age;varying float f;void main(){f=1.-age;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(120.,(250.+age*900.)/-m.z);gl_Position=projectionMatrix*m;}');
age=new T.Float32BufferAttribute(new Float32Array(300).fill(1),1);trail.geometry.setAttribute('age',age);scene.add(trail)}
function update(dt,cam,cars,lod){for(const[m,p]of tufts)m.visible=Math.hypot(p.x-cam.position.x,p.z-cam.position.z)<lod+60;
if(!air)return;air.material.uniforms.tm.value=time+=dt;air.geometry.setDrawRange(0,Math.min(1200,lod*3));trail.visible=lod>100;
const p=trail.geometry.attributes.position;for(let i=0;i<300;i++){age.array[i]=Math.min(1,age.array[i]+dt*1.6);p.array[i*3+1]+=dt*.8}
for(const c of cars)if(c.v.length()>8){const i=next++%300,q=c.g.position;p.setXYZ(i,q.x-Math.sin(c.h)*2.4+R(-.9,.9),.3,q.z-Math.cos(c.h)*2.4+R(-.9,.9));age.array[i]=0}p.needsUpdate=age.needsUpdate=true}
return{asset,broad,carve,contact,land,update}})();
