// Nitro pickups in all three lanes, boost button, and the layered sound engine
const NOS=(()=>{const T=THREE;let items=[],n=0,left=0,sc=null,t=0,flame,fm,bm,host,snd,btn;
// exhaust tips per model: [y, z, radius, x positions]
const EX=[[.5,-2.25,.1,[-.13,.13]],[.62,-2.25,.12,[-.18,.18]],[.33,-2.35,.09,[-.55,.55]],[.34,-1.95,.09,[0]],[.28,-2.05,.055,[-.3,.3]],[.26,-2.45,.07,[-.35,.35]],[.32,-2.4,.09,[-.72,-.5,.5,.72]]];
function mk(c,m){const[y,z,r,xs]=EX[c.c[7]],g=new T.ConeGeometry(r,1.6,12,1,true).rotateX(-Math.PI/2).translate(0,0,-.8),F=new T.Group();for(const x of xs){const f=new T.Mesh(g,m);f.position.set(x,y,z);F.add(f)}F.userData.own=1;c.sus.add(F);return F}
function mount(){flame&&flame.parent&&flame.parent.remove(flame);host=me;if(me.fl)me.fl.visible=false;flame=mk(me,fm)}
let mode=0,age=0,el;
const on=()=>mode>0,power=()=>[[0,1],[40,1.22],[60,1.38],[95,1.58]][mode];
function use(){if(state!='race'||count>.5||n<=.05||mode>=3)return;mode++;if(mode==1)age=0}
addEventListener('keydown',e=>{if(!e.repeat&&/^(KeyN|Shift)/.test(e.code))use()});
function pickup(){const G=new T.Group(),B=new T.Group(),std=(color,e)=>new T.MeshStandardMaterial({color,metalness:.8,roughness:.25,emissive:color,emissiveIntensity:e}),blue=std(0x1565ff,.5);
const add=(geo,m,y,to=B)=>{const o=new T.Mesh(geo,m);o.position.y=y;to.add(o);return o},tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return new T.CanvasTexture(c)};
add(new T.CylinderGeometry(.42,.42,1.2,24,1,true),blue,0);for(const s of[-1,1])add(new T.SphereGeometry(.42,24,12),blue,s*.6).scale.y=.55;
add(new T.CylinderGeometry(.13,.17,.24,16),std(0xdfe8f2,.15),.9);add(new T.CylinderGeometry(.23,.23,.13,8),std(0xff2a3c,.6),1.06);
add(new T.CylinderGeometry(.435,.435,.6,32,1,true),new T.MeshBasicMaterial({map:tex(512,128,x=>{x.fillStyle='#ffd21f';x.fillRect(0,0,512,128);x.fillStyle='#07101f';x.font='italic 900 66px sans-serif';
for(const u of[0,256]){x.fillText('NOS',u+92,88);x.beginPath();[[50,12],[18,72],[42,72],[30,116],[76,52],[52,52],[68,12]].forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](u+a,b));x.fill()}})}),0);
B.rotation.z=.35;G.add(B);const glow={color:0x19d3ff,transparent:true,blending:T.AdditiveBlending,depthWrite:false};
add(new T.TorusGeometry(1.15,.08,8,48),new T.MeshBasicMaterial(glow),-.85,G).rotation.x=Math.PI/2;
const halo=new T.Sprite(new T.SpriteMaterial({...glow,opacity:.5,map:tex(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,64,64)})}));halo.scale.set(3.6,3.6,1);G.add(halo);G.scale.setScalar(1.15);return G}
function build(){sc=scene;items=[];n=1;mode=0;
const tpl=pickup();
for(let i=270,k=0;i<N-60;i+=540,k++){const o=[0,-W*2/3,W*2/3][k%3],p=pts[i],q=tpl.clone();q.position.set(p.x+p.nx*o,1.2,p.z+p.nz*o);q.visible=false;scene.add(q);items.push({q,wait:6})}
flame=host=null;fm=new T.MeshBasicMaterial({color:0x35aaff,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false});bm=fm.clone()}
function tick(dt){if(sc!==scene)build();if(host!==me)mount();for(const c of cars){if(c===me)continue;if(!c.fl)c.fl=mk(c,bm);c.fl.visible=c.nb>0}if(!btn)btn=$('tb');
const racing=state=='race'&&count<=.5,p=me.g.position;t+=dt;
for(const it of items){if(it.wait>0){if(racing)it.wait-=dt;it.q.visible=false;continue}it.q.visible=state!='menu';it.q.rotation.y=t*2.5;it.q.position.y=1.2+Math.sin(t*3)*.2;
if(racing&&Math.hypot(it.q.position.x-p.x,it.q.position.z-p.z)<2.8){n=Math.min(3,n+1);it.wait=10;if(AC){beep(880);beep(1320)}}}
if(state=='menu'){mode=0}
if(mode){age+=dt;n-=dt*[0,.35,.75,1.6][mode];if(n<=0||K.KeyS||K.ArrowDown)mode=0}
n=Math.max(0,Math.min(3,n));
const col=['#ffd21f','#ffd21f','#19d3ff','#c04dff'][mode],name=['NITRO','NORMAL','MEDIUM','FAST'][mode];
flame.visible=on();for(const f of flame.children)f.scale.set(1+mode*.15,1+mode*.15,(.6+mode*.35)*(.85+Math.random()*.3));flame.children[0].material.color.set(col);
if(!el){el=document.createElement('div');el.id='nos';el.className='h';el.innerHTML='<b></b><div><i></i><u></u></div>';document.body.append(el)}
el.querySelector('b').textContent=name;const bar=el.querySelector('i').style;bar.width=n/3*100+'%';bar.background=col;
if(btn.textContent!==name)btn.textContent=name;btn.classList.toggle('ready',n>.05)}
function init(){const c=AC,bus=c.createDynamicsCompressor();bus.connect(master);
const gain=(v,to=bus)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g};
const filt=(type,f,to,q)=>{const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b};
const eg=gain(0),lp=filt('lowpass',800,eg,4),ws=c.createWaveShaper();ws.curve=Float32Array.from({length:256},(_,i)=>Math.tanh((i/128-1)*2.5));ws.connect(lp);
const o=[['sawtooth',.5],['square',.35],['sawtooth',.2]].map(([type,v])=>{const q=c.createOscillator();q.type=type;q.connect(gain(v,ws));q.start();return q});
const noise=(type,f,q)=>{const s=c.createBufferSource(),g=gain(0),b=filt(type,f,g,q);s.buffer=nbuf;s.loop=true;s.connect(b);s.start();return{g:g.gain,f:b.frequency}};
snd={eg:eg.gain,lp:lp.frequency,o,skid:noise('bandpass',1900,9),wind:noise('lowpass',500,1),rain:noise('highpass',3500,.5),nos:noise('bandpass',900,1.5)}}
function sound(slip){if(!snd)return;const s=me.v.length(),top=CARS[sel.car][2],x=Math.min(5.99,s/top*6),g=x|0,rpm=.3+.7*(x-g),f=45+rpm*110+g*9,gas=K.KeyW||K.ArrowUp;
const set=(p,v)=>p.setTargetAtTime(v,AC.currentTime,.05);
set(snd.o[0].frequency,f);set(snd.o[1].frequency,f/2);set(snd.o[2].frequency,f*2.01);set(snd.eg,gas?.13:.07);set(snd.lp,400+rpm*(gas?2200:900));
set(snd.skid.g,slip>5?Math.min(.4,slip*.02):0);set(snd.skid.f,1500+slip*25+Math.random()*250);set(snd.wind.g,Math.min(.25,(s/top)**2*.22));set(snd.rain.g,sel.wx==2?.07:0);set(snd.nos.g,on()?.45:0);set(snd.nos.f,on()?700+Math.min(age,2.5)*600:700)}
return{tick,use,on,power,init,sound}})();
