// Cascaded soft shadows, clearcoat flakes, road parallax occlusion, leaf translucency (three.js r128)
const GX=(()=>{const T=THREE,C=T.ShaderChunk;let far=[];
const SH=i=>`getShadow(directionalShadowMap[${i}],directionalLightShadows[${i}].shadowMapSize,directionalLightShadows[${i}].shadowBias,directionalLightShadows[${i}].shadowRadius,vDirectionalShadowCoord[${i}])`;
const ED=i=>`smoothstep(.4,.48,max(abs(vDirectionalShadowCoord[${i}].x/vDirectionalShadowCoord[${i}].w-.5),abs(vDirectionalShadowCoord[${i}].y/vDirectionalShadowCoord[${i}].w-.5)))`;
C.lights_fragment_begin=C.lights_fragment_begin.replace(/[^\n]*getShadow\( directionalShadowMap\[ i \][^\n]*/,line=>`
#if NUM_DIR_LIGHT_SHADOWS == 3
#if UNROLLED_LOOP_INDEX == 0
if(receiveShadow){float ka=${ED(0)},kb=${ED(1)},sv=1.;
if(ka>0.){sv=kb<1.?${SH(1)}:1.;if(kb>0.)sv=mix(sv,${SH(2)},kb);}
if(ka<1.)sv=mix(${SH(0)},sv,ka);directLight.color*=sv;}
#endif
#else
${line}
#endif`);
function hook(m,key,fn){if(m.userData[key])return;m.userData[key]=1;const prev=m.onBeforeCompile,ck=m.customProgramCacheKey();
m.onBeforeCompile=(s,r)=>{prev.call(m,s,r);fn(s)};m.customProgramCacheKey=()=>key+ck;m.needsUpdate=true}
function shadows(scene,sun){sun.userData.h=0;far=[[70,2.5,.12,.4],[220,6,.4,.15]].map(([h,k,nb,rad])=>{const l=new T.DirectionalLight(0xffffff,0),s=l.shadow;l.castShadow=true;l.visible=false;
s.mapSize.set(1024,1024);s.bias=-.0005;s.normalBias=nb;s.radius=rad;Object.assign(s.camera,{left:-h,right:h,top:h,bottom:-h,far:k*120});s.camera.updateProjectionMatrix();l.userData.k=k;scene.add(l,l.target);return l})}
function follow(sun,P,y,q){const on=q>=2048&&sun.castShadow,h=on?24:50,c=sun.shadow.camera;
if(sun.userData.h!=h){sun.userData.h=h;sun.shadow.radius=on?1.8:1;Object.assign(c,{left:-h,right:h,top:h,bottom:-h});c.updateProjectionMatrix()}
for(const l of far){const k=l.userData.k;l.visible=on;l.position.set(P.x+40*k,y*k,P.z+30*k);l.target.position.copy(P)}}
// parallax occlusion: the road is flat, so world XZ is its tangent frame; height sits in roughnessMap.b
function road(m){hook(m,'pom',s=>{s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvP=(modelMatrix*vec4(transformed,1.)).xyz;');
let f='varying vec3 vP;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec2 pUv=vUv;{vec3 E=normalize(cameraPosition-vP);float fade=1.-smoothstep(16.,36.,distance(cameraPosition,vP));
if(fade>0.){float n=floor(mix(28.,8.,clamp(E.y,0.,1.))),st=1./n,l=0.;vec2 d=-E.xz/max(E.y,.2)*(.07*fade/6.)/n;float h=1.-texture2D(roughnessMap,pUv).b,p=h;
for(int i=0;i<28;i++){if(l>=h)break;pUv+=d;p=h;h=1.-texture2D(roughnessMap,pUv).b;l+=st;}
float a=h-l,b=p-l+st;pUv-=d*clamp(a/min(a-b,-1e-4),0.,1.);}}
#include <map_fragment>`);
for(const c of['map_fragment','roughnessmap_fragment','normal_fragment_maps'])f=f.replace('#include <'+c+'>',C[c].replace(/texture2D\(\s*(\w+),\s*vUv\s*\)/g,'texture2D($1,pUv)'));
s.fragmentShader=f})}
// light passing through foliage cards when you look toward the sun
function leaves(scene,sun,str){scene.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.isMeshLambertMaterial&&m.alphaTest&&m.map)hook(m,'ltr',s=>{s.uniforms.ltD=sun;s.uniforms.ltK=str;
s.vertexShader='uniform vec3 ltD;varying float ltV;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nltV=pow(max(dot(normalize(mvPosition.xyz),normalize((viewMatrix*vec4(ltD,0.)).xyz)),0.),4.);');
s.fragmentShader='uniform float ltK;varying float ltV;\n'+s.fragmentShader.replace('#include <fog_fragment>','gl_FragColor.rgb+=diffuseColor.rgb*vec3(1.1,1.3,.4)*(.12+1.6*ltV)*ltK*mix(.35,1.,getShadowMask());\n#include <fog_fragment>')})})}
return{shadows,follow,road,leaves}})();
