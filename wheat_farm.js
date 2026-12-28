// Wheat farm asset (three.js r128). const farm=createWheatFarm(THREE,{fields:[{x,z,rot}],heightAt});
// scene.add(farm.group); each frame farm.update(camera,seconds); farm.dispose() when done.
function createWheatFarm(T,{fields=[{x:0,z:0,rot:0}],heightAt=()=>0,seed=7}={}){
const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,R=(a,b)=>a+rnd()*(b-a),group=new T.Group(),U={value:0},own=[],keep=o=>(own.push(o),o),cells=[];
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return keep(new T.CanvasTexture(c))};
const hs=(x,y)=>{const n=Math.sin((x&63)*12.99+(y&63)*78.23)*43758.5;return n-Math.floor(n)};
// albedo, normal and roughness maps from one height pattern
const maps=(rgb,H,rep)=>{const make=f=>{const t=canvas(64,64,g=>{const im=g.createImageData(64,64);for(let i=0;i<4096;i++)im.data.set([...f(i%64,i>>6),255],i*4);g.putImageData(im,0,0)});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);return t};
return{map:make((x,y)=>rgb.map(v=>v*(.72+.4*H(x,y)))),normalMap:make((x,y)=>{const a=H(x-1,y)-H(x+1,y),b=H(x,y-1)-H(x,y+1),l=Math.hypot(a,b,1);return[128+127*a/l,128+127*b/l,128+127/l]}),roughnessMap:make((x,y)=>{const v=240-60*H(x,y);return[v,v,v]})}};
const straw=keep(new T.MeshStandardMaterial({...maps([255,236,190],(x,y)=>.3+.3*Math.sin(x*Math.PI/4)+.4*hs(x,y),2),vertexColors:true,side:T.DoubleSide,metalness:0}));
straw.onBeforeCompile=s=>{s.uniforms.uT=U;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*.21+instanceMatrix[3].z*.13,w=position.y*position.y*.07;transformed.x+=(sin(uT*1.8-ph)+.3*sin(uT*4.3-ph*3.))*w;transformed.z+=cos(uT*1.3-ph)*w*.4;');
s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')};
const soil=keep(new T.MeshStandardMaterial({...maps([170,132,62],(x,y)=>.5*hs(x>>2,y>>2)+.5*hs(x,y),12),metalness:0,polygonOffset:true,polygonOffsetFactor:-2}));
// kind 0: detailed stalks, 1: simple stalks, 2: green grass
const clump=kind=>{const P=[],N=[],C=[],UV=[];
const tri=(a,b,c,col)=>{const u=[0,1,2].map(i=>b[i]-a[i]),v=[0,1,2].map(i=>c[i]-a[i]);let x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0];const l=(Math.hypot(x,y,z)||1)*(y<0?-1:1);x/=l;y=y/l+1.2;z/=l;const m=Math.hypot(x,y,z);for(const p of[a,b,c]){P.push(...p);N.push(x/m,y/m,z/m);C.push(...col);UV.push((p[0]+p[2])*4,p[1]*2)}};
const rib=(a,b,w,col)=>{tri([a[0]-w,a[1],a[2]],[a[0]+w,a[1],a[2]],[b[0]+w,b[1],b[2]],col);tri([a[0]-w,a[1],a[2]],[b[0]+w,b[1],b[2]],[b[0]-w,b[1],b[2]],col)};
if(kind==2)for(let i=0;i<14;i++){const x=R(-.3,.3),z=R(-.3,.3);tri([x-.02,0,z],[x+.02,0,z],[x+R(-.1,.1),R(.12,.3),z+R(-.1,.1)],[.28,R(.55,.75),.16])}
else for(let s=0;s<5;s++){const bx=R(-.4,.4),bz=R(-.4,.4),h=R(.72,1.12),lx=R(.06,.24),lz=R(-.09,.09),k=R(.85,1.1),at=t=>[bx+lx*t*t,h*t,bz+lz*t*t],stem=[.66*k,.54*k,.2],gold=[k,.74*k,.25],tip=at(1),end=[tip[0]+lx*.35,h+.17,tip[2]+lz*.35],on=t=>tip.map((v,i)=>v+(end[i]-v)*t);
if(kind){rib(tip,[bx,0,bz],.028,stem);for(const[x,z]of[[.07,0],[0,.07]]){const m=on(.45);tri(tip,[m[0]+x,m[1],m[2]+z],end,gold);tri(tip,end,[m[0]-x,m[1],m[2]-z],gold)}continue}
rib(at(0),at(.55),.018,stem);rib(at(.55),tip,.013,stem);const q=at(.38);tri(q,[q[0]+.03,q[1]+.02,q[2]],[q[0]+R(-.2,.2),q[1]+R(.03,.15),q[2]+R(-.2,.2)],[.55,.56,.2]);
for(let i=0;i<8;i++){const c=on(i/8),x=i%2?.034:-.034,z=i%4<2?.01:-.01,g=[c[0]+x*1.5,c[1]+.052,c[2]+z],l=[c[0]+x,c[1]+.02,c[2]+.028],r=[c[0]+x,c[1]+.02,c[2]-.028];tri(c,l,g,gold);tri(c,g,r,gold);tri(l,r,g,gold);tri(c,r,l,gold)}
for(let i=0;i<4;i++){const c=on(i/4);tri(c,[c[0]+.004,c[1],c[2]],[end[0]+R(-.08,.08),end[1]+R(.05,.12),end[2]+R(-.08,.08)],[1,.86,.46])}}
const g=keep(new T.BufferGeometry());for(const[n,a,s]of[['position',P,3],['normal',N,3],['color',C,3],['uv',UV,2]])g.setAttribute(n,new T.Float32BufferAttribute(a,s));return g};
const fine=[clump(0),clump(0),clump(0)],simple=clump(1),grass=clump(2);
// camera-facing impostor for the far distance
const bill=keep(new T.PlaneGeometry(1,1).translate(0,.5,0));for(let i=0;i<4;i++)bill.attributes.normal.setXYZ(i,0,1,0);
const pic=canvas(256,128,g=>{for(let i=0;i<170;i++){const x=R(6,250),y=R(20,90);g.strokeStyle='#a98a36';g.lineWidth=2;g.beginPath();g.moveTo(x-R(0,9),128);g.lineTo(x,y);g.stroke();g.fillStyle=`hsl(${R(40,48)},65%,${R(42,62)}%)`;g.beginPath();g.ellipse(x+1,y-9,3,12,.15,0,7);g.fill()}});
const far=keep(new T.MeshLambertMaterial({map:pic,alphaTest:.45}));
far.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);mvPosition.xy+=position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));gl_Position=projectionMatrix*mvPosition;')};
const inst=(geo,mat,list,ball,src)=>{const g=keep(new T.BufferGeometry());for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);g.setIndex(geo.index);g.boundingSphere=ball;const m=new T.InstancedMesh(g,mat,list.length),o=new T.Object3D(),c=new T.Color();
if(src){m.instanceMatrix=src.instanceMatrix;m.instanceColor=src.instanceColor}else list.forEach(([x,z,w,h,r],i)=>{o.position.set(x,heightAt(x,z),z);o.rotation.y=r;o.scale.set(w,h,w);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.setRGB(R(.9,1.15),R(.85,1.05),R(.65,1)))});m.castShadow=false;m.receiveShadow=true;group.add(m);return m};
for(const f of fields){const co=Math.cos(f.rot),si=Math.sin(f.rot),at=(u,v)=>[f.x+u*co+v*si,f.z-u*si+v*co];
const gg=keep(new T.PlaneGeometry(32,32,16,16).rotateX(-Math.PI/2).rotateY(f.rot).translate(f.x,0,f.z)),p=gg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,heightAt(p.getX(i),p.getZ(i))+.04);gg.computeVertexNormals();const ground=new T.Mesh(gg,soil);ground.receiveShadow=true;group.add(ground);
for(const a of[-16])for(const b of[-16]){const W=[],G=[],B=[];
for(let u=a+.6;u<a+32;u+=1.4)for(let v=b+.4;v<b+32;v+=1.1){const[x,z]=at(u+R(-.14,.14),v+R(-.3,.3)),swell=1+.14*Math.sin(x*.21)*Math.cos(z*.17);if(rnd()>.07)W.push([x,z,R(1.5,1.8),R(.85,1.12)*swell,R(-.4,.4)]);if(rnd()<.09)G.push([...at(u+.6,v),R(.7,1.4),R(.7,1.3),R(0,6)])}
for(let u=a+1.33;u<a+32;u+=4)for(let v=b+1.33;v<b+32;v+=4)B.push([...at(u+R(-.5,.5),v+R(-.5,.5)),4.4,R(.95,1.2),0]);
const near=inst(fine[cells.length%3],straw,W,null);const[x,z]=at(a+16,b+16),ball=new T.Sphere(new T.Vector3(x,heightAt(x,z),z),26);near.geometry.boundingSphere=ball;
cells.push({x,z,l:2,m:[near,inst(simple,straw,W,ball,near),inst(bill,far,B,ball)],g:inst(grass,straw,G,ball)})}}
const show=c=>{c.m.forEach((m,i)=>m.visible=i==c.l);c.g.visible=c.l<2};cells.forEach(show);
return{group,update(camera,t,k=1){U.value=t;for(const c of cells){const d=Math.hypot(c.x-camera.position.x,c.z-camera.position.z)-18,n=14*k+(c.l==0?3:0),m=60*k+(c.l<2?5:0),l=d<n?0:d<m?1:2;if(l!=c.l){c.l=l;show(c)}}},
dispose(){own.forEach(o=>o.dispose());group.parent&&group.parent.remove(group)}}}
