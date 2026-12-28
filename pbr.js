// Seamless procedural PBR sets. orm texture: R = ambient occlusion, G = roughness, B = metalness
const PBR=(()=>{const T=THREE;let pq='';try{pq=localStorage.getItem('gfx')||''}catch(e){}
const hs=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)};
const vn=(u,v,fx,fy=fx)=>{const x=u*fx,y=v*fy,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,s=a*a*(3-2*a),t=b*b*(3-2*b),h=(p,q)=>hs((p+fx)%fx,(q+fy)%fy),l=h(i,j)+(h(i+1,j)-h(i,j))*s,m=h(i,j+1)+(h(i+1,j+1)-h(i,j+1))*s;return l+(m-l)*t};
const fbm=(u,v,f,g=f)=>vn(u,v,f,g)*.55+vn(u,v,f*2,g*2)*.3+vn(u,v,f*4,g*4)*.15;
// name: [size, bump strength, (u,v) => [height, albedo, roughness, metalness, warm tint]]
const K={
asphalt:[512,2,(u,v)=>{const s=vn(u,v,128),c=false;return[c?0:.35+.5*s,c?.45:.68+.2*fbm(u,v,8)+(s>.72?.3:0),.98-.2*s]}],
concrete:[256,1.5,(u,v)=>{const p=vn(u,v,96)>.8?1:0;return[.7+.3*fbm(u,v,32)-.35*p,.75+.3*fbm(u,v,6)-.15*p,.9]}],
rock:[512,5,(u,v)=>{const r=1-Math.abs(2*fbm(u,v,5)-1),h=.45*fbm(u,v,12)+.55*r*r;return[h,.6+.5*h,.98-.15*h,0,vn(u,v,3)*.08]}],
wood:[256,2.5,(u,v)=>{const p=Math.floor(u*4),r=.5+.5*Math.sin(fbm(u,v,24,2)*45);return u*4-p<.04?[0,.45,.95]:[.55+.25*r,.72+.25*r+.15*hs(p,1),.82-.15*r,0,.04]}],
bark:[512,6,(u,v)=>{const h=Math.min(1,Math.abs(fbm(u,v,12,3)-.5)*5)*.8+.2*vn(u,v,64);return[h,.5+.65*h,.95]}],
leaf:[256,2,(u,v)=>{const h=fbm(u,v,24);return[h,.6+.75*h,.8]}],
snow:[256,1.5,(u,v)=>{const h=.75*fbm(u,v,5)+.25*vn(u,v,96);return[h,.94+.08*h,vn(u,v,128)>.88?.3:.7]}],
ice:[256,.7,(u,v)=>{const n=fbm(u,v,6);return[n,.88+.2*n,.08+.25*n]}],
sand:[512,3,(u,v)=>{const h=.45+.3*Math.sin((v*12+fbm(u,v,4)*2)*6.2832)+.25*vn(u,v,128);return[h,.86+.2*h,.96]}],
soil:[512,3,(u,v)=>{const h=.6*fbm(u,v,32)+.4*vn(u,v,96);return[h,.6+.62*fbm(u,v,8)+.2*(h-.5),.95]}],
roof:[256,4,(u,v)=>{const y=v*8,r=Math.floor(y),x=u*6+(r&1)*.5,g=x%1<.05||y-r<.08;return[g?0:1-.6*(y-r),g?.55:.8+.3*hs(Math.floor(x)%6,r),.75]}],
metal:[256,1,(u,v)=>{const s=vn(u,v,4,192)>.8?1:0,d=Math.max(0,fbm(u,v,5)-.6)*3;return[.5-.1*s,1-.45*d,Math.min(1,.38+.5*d-.15*s),1-Math.min(.6,d),.25*d]}],
rubber:[256,1,(u,v)=>{const h=vn(u,v,96);return[h,.85+.3*h,.92]}],
hay:[256,3,(u,v)=>{const h=fbm(u,v,6,64);return[h,.6+.75*h,.95]}]};
const make=(s,d)=>{const c=document.createElement('canvas');c.width=c.height=s;c.getContext('2d').putImageData(new ImageData(d,s,s),0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const C={};
function get(k){if(C[k])return C[k];const[size,bump,f]=K[k],s=/Low/.test(pq)?size/2:size,N=s*s,w=s-1,H=new Float32Array(N),a=new Uint8ClampedArray(N*4),n=new Uint8ClampedArray(N*4),o=new Uint8ClampedArray(N*4);
for(let i=0;i<N;i++){const[h,c,r,m=0,tn=0]=f((i&w)/s,Math.floor(i/s)/s),g=c*235;H[i]=h;a.set([g*(1+tn),g,g*(1-tn),255],i*4);o.set([255,r*255,(k=='asphalt'?h:m)*255,255],i*4)}
const at=(x,y)=>H[(y&w)*s+(x&w)];
for(let y=0;y<s;y++)for(let x=0;x<s;x++){const i=(y*s+x)*4,dx=(at(x-1,y)-at(x+1,y))*bump,dy=(at(x,y+1)-at(x,y-1))*bump,l=Math.hypot(dx,dy,1);n.set([128+127*dx/l,128+127*dy/l,128+127/l,255],i);o[i]=255*Math.max(.45,1-Math.max(0,(at(x-4,y)+at(x+4,y)+at(x,y-4)+at(x,y+4))/4-at(x,y))*1.6)}
return C[k]={map:make(s,a),normalMap:make(s,n),orm:make(s,o)}}
function apply(m,k){const t=get(k);m.map=t.map;m.normalMap=t.normalMap;m.aoMap=m.roughnessMap=m.metalnessMap=t.orm;m.aoMapIntensity=.8;m.needsUpdate=true;return m}
const kind=n=>({bark:'bark',wood:'wood',redwood:'wood',white:'wood',roof:'roof',slate:'roof',pine:'leaf',cactus:'leaf',snow:'snow',rock:'rock',ice:'ice',hay:'hay',concrete:'concrete',steel:'metal',dark:'metal',red:'metal',yellow:'metal',blue:'metal',orange:'metal',rubber:'rubber'})[n];
return{get,apply,kind}})();
