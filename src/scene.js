/* The attar house: clay furnace, copper deg, bamboo pipe, bhapka in its tank, and the bottle the oil drips into. */
import * as T from 'three'
import {surface,room,NOISE} from './mat.js'
import {stuff,stuffMat,dishGeo} from './feed.js'
import {PERFUMES,FEED} from './data.js'
import * as S from './sound.js'
const PI=Math.PI,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sm=t=>{t=cl(t);return t*t*(3-2*t)},P2=l=>l.map(p=>new T.Vector2(...p))
export const T_LABEL=3.75                                    // seconds from pick to perfume
const T_CLOSE=.95,T_VAP=1.2,T_DRIP=2.3,DROPS=6,GAP=.22

export function start(cv,ui){
const coarse=matchMedia('(pointer: coarse)').matches,gl=new T.WebGLRenderer({canvas:cv,antialias:false,depth:false,powerPreference:'high-performance'})
let dpr=Math.min(devicePixelRatio||1,coarse?2:1.5),w=1,h=1
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.05
const scene=new T.Scene(),FOV=24,TH=Math.tan(FOV/2*PI/180),cam=new T.PerspectiveCamera(FOV,1,1,60);scene.background=new T.Color('#20384f');scene.environment=room(gl);scene.environmentIntensity=.75
const add=(g,m,x=0,y=0,z=0,p=scene,sh=3)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!!(sh&1);o.receiveShadow=!!(sh&2);p.add(o);return o}
const heat={value:0},time={value:0},vap={value:-1},tint={value:new T.Color('#fff')}

/* ---- light through a jali ---- */
const jali=(()=>{const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,1024);x.filter='blur(5px)';x.fillStyle='#fff'
  const n=11,s=1024/n;for(let i=0;i<n;i++)for(let j=1;j<n-1;j++){const X=(i+.5)*s,Y=(j+.5)*s;x.beginPath();for(let k=0;k<16;k++){const a=k*PI/8,r=s*(k%2?.27:.43);x.lineTo(X+Math.cos(a)*r,Y+Math.sin(a)*r)}x.fill();x.save();x.translate(X+s/2,Y+s/2);x.rotate(PI/4);x.fillRect(-s*.1,-s*.1,s*.2,s*.2);x.restore()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})()
const sun=new T.SpotLight('#ffe3b0',0,0,.27,.8,0);sun.position.set(-7.5,8.6,9.5);sun.target.position.set(-1.0,1.7,-.6);sun.map=jali;sun.castShadow=true;sun.shadow.mapSize.setScalar(coarse?1024:2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;sun.shadow.radius=3;sun.shadow.camera.near=5;sun.shadow.camera.far=24;scene.add(sun,sun.target)
const key=new T.DirectionalLight('#ffe9cf',.9);key.position.set(-3,5,8);scene.add(key)
const sky=new T.HemisphereLight('#a9c6ea','#a0623c',.75);scene.add(sky)
const fireL=new T.PointLight('#ff7a22',0,9,1.7);fireL.position.set(-1.45,.6,1.75);scene.add(fireL)

/* ---- the room ---- */
const wall=add(new T.PlaneGeometry(40,16),surface({roughness:.93},{high:'float a=fb(p.xy*1.3);return a*.05+vn(p.xy*vec2(9.,2.2))*.006+vn(p.xy*31.)*.003;',k:1.1,e:.02,look:`
  vec2 q=vW.xy;float a=fb(q*.55+3.),b=fb(q*2.3+a*3.),st=vn(q*vec2(14.,1.3));
  vec3 neel=mix(vec3(.035,.125,.30),vec3(.085,.235,.44),smoothstep(.25,.75,a*.6+b*.4));neel=mix(neel,vec3(.20,.38,.55),smoothstep(.62,.8,b)*.4);neel*=.93+.12*st;
  float chipd=smoothstep(.735,.75,fb(q*1.1+20.)+.11*smoothstep(1.7,1.0,q.y));neel=mix(neel,vec3(.34,.33,.32)*(.8+.3*b),chipd*.6);
  float line=1.12+.012*sin(q.x*3.)+.008*vn(q*8.);float d=smoothstep(line+.012,line-.012,q.y);
  vec3 gd=mix(vec3(.17,.022,.05),vec3(.27,.045,.075),b);C=mix(neel,gd,d);
  float ln=smoothstep(.028,.022,abs(q.y-line-.045));C=mix(C,vec3(.90,.52,.06),ln*(.75+.25*st));C*=mix(.62,1.,smoothstep(-.1,.7,q.y));`}),0,6,-2.3,scene,2)
add(new T.PlaneGeometry(40,70),surface({roughness:.95},{high:'vec2 c=floor(p.xy/1.15),f=fract(p.xy/1.15)-.5;float s=hs(c)*6.28;float r=length(f+vec2(cos(s),sin(s))*.75);return sin(r*30.+vn(p.xy*3.)*3.)*.004*smoothstep(.62,.1,length(f))*vn(p.xy*2.+5.)+fb(p.xy*3.)*.03;',k:1.2,e:.015,look:`
  vec2 q=vW.xz;float a=fb(q*.8),b=fb(q*5.);C=mix(vec3(.30,.165,.085),vec3(.47,.285,.155),a*.7+b*.4);C*=mix(.35,1.,smoothstep(.0,.9,length((q-vec2(-1.7,.1))*vec2(1.,1.1))-1.05));C*=mix(.45,1.,smoothstep(-2.3,-1.4,q.y));C=mix(C,vec3(.1,.07,.055),smoothstep(.55,.85,b)*smoothstep(1.7,.4,length(q-vec2(-1.5,2.)))*.6);`}),0,0,30,scene,2).rotation.x=-PI/2
/* the word for attar, painted by hand on the wall */
const sign=()=>{const c=document.createElement('canvas');c.width=768;c.height=512;const x=c.getContext('2d');x.font='380px Yatra';x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(20,30,60,.5)';x.fillText('इत्र',394,290);x.fillStyle='#fbe9c8';x.fillText('इत्र',384,280)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=surface({map:t,transparent:true,roughness:.9,depthWrite:false},{});m.onBeforeCompile=(o=>s=>{o(s);s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.a*=.94*smoothstep(.80,.55,fb(vW.xy*5.)+.12*vn(vW.xy*40.));')})(m.onBeforeCompile);add(new T.PlaneGeometry(2.1,1.4),m,.12,2.0,-2.28,scene,2)}
document.fonts.load('380px Yatra','इत्र').then(sign,sign)

/* ---- furnace ---- */
const MOUTH='float am(vec3 p){vec2 q=vec2(p.x-.16,p.y);return q.y<.42?abs(q.x)-.44:length(q-vec2(0.,.42))-.44;}'
const X0=-1.7,kiln=new T.Group();kiln.position.x=X0;scene.add(kiln)
const clayH='float a=atan(p.x,p.z);return f3(p*2.2)*.09+vn(vec2(a*9.,p.y*26.))*.012+f3(p*9.)*.02;'
add(new T.LatheGeometry(P2([[1.56,0],[1.5,.15],[1.43,.5],[1.36,.86],[1.32,.98],[1.24,1.05],[1.1,1.07],[1.0,1.04],[1.0,.8]]),96),surface({roughness:.96,side:T.DoubleSide},{head:MOUTH+'uniform float heat;',u:{heat},high:clayH,k:1.15,e:.02,look:`
  if(vO.z>0.&&am(vO)<0.)discard;float a=f3(vO*1.7),b=f3(vO*7.);C=mix(vec3(.42,.21,.115),vec3(.66,.40,.235),a*.8+b*.35);
  float so=smoothstep(.55,.0,am(vO)-.05*b)*step(0.,vO.z);so=max(so*smoothstep(-.1,.9,vO.y),smoothstep(.93,1.05,vO.y)*.6);C=mix(C,vec3(.045,.03,.026),so*(.5+.55*b));
  if(!gl_FrontFacing){C=vec3(.03,.018,.012);E=vec3(1.,.22,.03)*heat*.35;}`}),0,0,0,kiln)
{const pts=[];const rz=(x,y)=>Math.sqrt(Math.max(0,(1.5-.14*y)**2-x*x))+.01;for(let i=0;i<=6;i++)pts.push([-.47,i*.07]);for(let i=1;i<12;i++){const a=PI-i*PI/12;pts.push([Math.cos(a)*.47,.42+Math.sin(a)*.47])}for(let i=6;i>=0;i--)pts.push([.47,i*.07])
 add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x,y])=>V(x+.16,y,rz(x+.16,y)))),70,.085,10),surface({roughness:.95},{high:'return f3(p*6.)*.06;',look:'float b=f3(vO*6.);C=mix(vec3(.10,.055,.04),vec3(.45,.24,.14),smoothstep(.35,.75,b));'}),0,0,0,kiln)
 const back=add(new T.SphereGeometry(1.0,24,12,0,PI*2,0,PI/2),surface({side:T.BackSide,roughness:1},{head:'uniform float heat,time;',u:{heat,time},look:'float n=f3(vO*4.);C=vec3(.02,.013,.01);E=vec3(1.,.25,.035)*heat*(.12+.6*smoothstep(.75,.0,vO.y))*(.6+n);'}),0,.0,0,kiln,0);back.scale.y=.95
 const logM=surface({roughness:.95},{head:'uniform float heat,time;',u:{heat,time},high:'return vn(vec2(atan(p.x,p.z)*5.,p.y*2.))*.03+vn(vec2(atan(p.x,p.z)*16.,p.y*7.))*.01;',k:1.3,look:`float b=vn(vec2(atan(vO.x,vO.z)*6.,vO.y*3.)),g=vn(vO.xy*14.);C=mix(vec3(.14,.075,.045),vec3(.38,.24,.145),b);
  if(abs(normalize(vO).y)>.985||abs(vO.y)>.74){float r=length(vO.xz);C=mix(vec3(.62,.42,.24),vec3(.42,.25,.13),.5+.5*sin(r*150.));}
  float ch=smoothstep(1.75,1.25,vW.z)*step(-2.95,vW.x);C=mix(C,vec3(.018,.014,.013),ch);E=ch*heat*vec3(1.,.21,.025)*(.3+3.2*smoothstep(.45,.8,vn(vO.xy*11.+time*.35)))*smoothstep(1.75,1.0,vW.z);`})
 const log=(r,l,x,y,z,a,b,p=kiln)=>{const o=add(new T.CylinderGeometry(r*.9,r,l,18,6),logM,x,y,z,p);o.rotation.set(PI/2+b,0,a);return o}
 log(.12,1.5,.05,.13,1.35,.14,.02);log(.1,1.5,.36,.11,1.42,-.2,.02);log(.11,1.45,.2,.3,1.2,.05,.09)
 for(const[x,y,a]of[[-3.62,.13,.1],[-3.33,.12,-.04],[-3.05,.13,.05],[-3.48,.35,-.08],[-3.2,.35,.1],[-3.34,.57,0]])log(.13,1.5,x,y,.15,a,0,scene)}
/* flames */
const fl=new T.ShaderMaterial({uniforms:{time,heat},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'varying vec2 q;varying float s;void main(){q=uv;s=position.z*7.+modelMatrix[3].x*3.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:NOISE+/*glsl*/`varying vec2 q;varying float s;uniform float time,heat;void main(){float t=time*1.5+s*7.;vec2 p=vec2((q.x-.5)*2.,q.y);
 float n=fb(vec2(p.x*2.2+s*5.,p.y*1.9-t))+.45*vn(vec2(p.x*6.,p.y*4.5-t*2.1+s));float top=mix(.12,1.,heat)*(1.-p.x*p.x*.85);
 float f=smoothstep(0.,.42,n*1.05-.12-p.y/max(top,.05)*.95+.22*(1.-p.y))*smoothstep(1.,.65,abs(p.x))*smoothstep(0.,.08,p.y+.05);
 vec3 c=mix(vec3(1.,.13,.015),vec3(1.,.52,.10),smoothstep(.15,.7,f));c=mix(c,vec3(1.,.86,.5),smoothstep(.65,1.,f)*(1.-p.y));gl_FragColor=vec4(c*f*1.15*smoothstep(0.,.25,heat),1.);}`})
for(const[x,z,a,b]of[[.0,.75,.95,.85],[.3,.95,.85,.78],[.14,1.2,.9,.92],[.18,1.42,.6,.62]]){const m=add(new T.PlaneGeometry(a,b),fl,x,b/2+.05,z,kiln,0);m.geometry.translate(0,0,0)}

/* ---- copper ---- */
const copper=(soot=0,seed=1,dim=1)=>surface({metalness:1,roughness:.3,color:'#fff'},{head:`float dm(vec2 p){vec2 i=floor(p),f=fract(p);float d=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 g=vec2(x,y),o=hs2(i+g)*.7+.15;d=min(d,length(g+o-f));}return d;}`,
 high:`float a=atan(p.x,p.z);float d=dm(vec2(a*${(8*dim).toFixed(1)},p.y*${(8.5*dim).toFixed(1)}+${seed}.));return d*d*.013/${dim.toFixed(1)}*smoothstep(.16,.5,length(p.xz))+f3(p*2.)*.008;`,k:.85,e:.01,look:`
 float a=f3(vO*1.9+${seed}.),b=f3(vO*6.+${seed}.),d=dm(vec2(atan(vO.x,vO.z)*${(8*dim).toFixed(1)},vO.y*${(8.5*dim).toFixed(1)}+${seed}.));
 C=mix(vec3(.93,.44,.245),vec3(.62,.235,.125),smoothstep(.3,.75,a));C=mix(C,vec3(.98,.60,.40),smoothstep(.55,.85,d)*.35);C=mix(C,vec3(.30,.13,.10),smoothstep(.58,.78,b)*.5);R=.2+.26*b+.12*a;
 float so=${soot.toFixed(2)}*smoothstep(1.62,1.02,vO.y+(b-.5)*.5);C=mix(C,vec3(.05,.032,.028),so);M=mix(1.,.25,so);R=mix(R,.85,so);`})
const cu=copper(1,1,1.35),cu2=copper(0,5,1.2),cu3=copper(0,9,1.5)
const clay=surface({roughness:.97},{high:'return f3(p*9.)*.05;',look:'float b=f3(vO*7.);C=mix(vec3(.50,.36,.235),vec3(.74,.60,.43),b);'})
add(new T.LatheGeometry(P2([[.3,.78],[.75,.86],[1.02,1.04],[1.14,1.3],[1.15,1.5],[1.07,1.72],[.92,1.9],[.76,2.0],[.7,2.05],[.7,2.12],[.77,2.16],[.77,2.2],[.7,2.21],[.66,2.17],[.64,2.05],[.8,1.85],[.2,1.8],[0,1.8]]),96),cu,0,0,0,kiln)
for(const s of[-1,1]){const r=add(new T.TorusGeometry(.17,.032,10,30),cu2,s*1.12,1.66,.32,kiln);r.rotation.set(.25,s*.55,0)}
/* lid and pipe swing up together about the mouth of the bhapka */
const HX=1.62,HY=1.86,lift=new T.Group();lift.position.set(HX,HY,0);scene.add(lift);const L=new T.Group();L.position.set(-HX,-HY,0);lift.add(L)
add(new T.LatheGeometry(P2([[.8,2.19],[.8,2.24],[.7,2.27],[.64,2.42],[.5,2.6],[.3,2.72],[.2,2.78],[.18,2.95],[.21,2.97],[.21,3.0],[.1,3.0]]),72),cu2,X0,0,0,L)
{const g=new T.TorusGeometry(.765,.052,12,80);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getY(i),p.getX(i));const k=1+.02*Math.sin(a*13)+.014*Math.sin(a*29+1);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*(1+.3*Math.sin(a*17)))}g.computeVertexNormals();const s=add(g,clay,X0,2.2,0,L);s.rotation.x=PI/2}
const E1=V(X0,3.16,0),E2=V(HX,2.66,0),bamboo=(a,b,r,s0,s1)=>{const g=new T.CylinderGeometry(r,r,1,22,60);const p=g.attributes.position,l=a.distanceTo(b);for(let i=0;i<p.count;i++){const y=(p.getY(i)+.5)*l,k=1+.13*Math.exp(-(((y%.62)-.31)**2)/.0007);p.setXYZ(i,p.getX(i)*k,y-l/2,p.getZ(i)*k)}g.computeVertexNormals()
  const m=surface({roughness:.45},{head:'uniform float vap;uniform vec3 tint;',u:{vap,tint},high:'return vn(vec2(atan(p.x,p.z)*22.,p.y*1.2))*.006;',look:`float y=vO.y+${(l/2).toFixed(3)},n=mod(y,.62)-.31,b=vn(vec2(atan(vO.x,vO.z)*14.,y*1.5));C=mix(vec3(.74,.50,.21),vec3(.88,.69,.36),b);C=mix(C,vec3(.42,.47,.16),.3*vn(vec2(y*1.3,3.)));C=mix(C,vec3(.25,.13,.05),smoothstep(.022,.0,abs(n+.012))*.8);C*=.85+.15*smoothstep(.0,.12,abs(n));
   float s=mix(${s0.toFixed(3)},${s1.toFixed(3)},y/${l.toFixed(3)}),d=vap-s;E=tint*(exp(-d*d*70.)*4.2+smoothstep(0.,.08,d)*smoothstep(.95,.4,d)*.9)*(.6+.4*b);`})
  const o=add(g,m,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,L);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o}
bamboo(V(X0,2.9,0),E1.clone().add(V(0,.1,0)),.1,0,.08);bamboo(E1.clone().add(V(-.16,.024,0)),E2.clone().add(V(.16,-.024,0)),.115,.08,.85);bamboo(V(HX,2.76,0),V(HX,1.72,0),.095,.85,1.1)
const twine=surface({roughness:1},{high:'return sin(p.y*175.+atan(p.x,p.z))*.008+vn(vec2(atan(p.x,p.z)*30.,p.y*60.))*.003;',k:1.4,e:.004,look:'float s=.5+.5*sin(vO.y*175.+atan(vO.x,vO.z));C=mix(vec3(.25,.15,.08),vec3(.78,.62,.40),s*.8+.2*vn(vec2(atan(vO.x,vO.z)*30.,vO.y*60.)));'})
const wrap=(r,l,x,y,rz=0,p=L)=>{const o=add(new T.LatheGeometry(P2([[r*.8,-l/2],[r,-l/2+.03],[r*1.04,0],[r,l/2-.03],[r*.8,l/2]]),24),twine,x,y,0,p);o.rotation.z=rz}
const sl=PI/2-Math.atan2(E1.y-E2.y,E2.x-E1.x);wrap(.155,.22,X0+.17,E1.y-.026,sl);wrap(.14,.2,X0,3.0);wrap(.155,.24,HX-.2,E2.y+.03,sl);wrap(.14,.26,HX,2.44)

/* ---- the bhapka in its tank ---- */
{const s=new T.Shape(),rr=(q,x,y,a,b,r)=>{q.moveTo(x+r,y);q.lineTo(x+a-r,y);q.quadraticCurveTo(x+a,y,x+a,y+r);q.lineTo(x+a,y+b-r);q.quadraticCurveTo(x+a,y+b,x+a-r,y+b);q.lineTo(x+r,y+b);q.quadraticCurveTo(x,y+b,x,y+b-r);q.lineTo(x,y+r);q.quadraticCurveTo(x,y,x+r,y)};rr(s,-1.12,-.86,2.24,1.72,.16);const hole=new T.Path();rr(hole,-.96,-.7,1.92,1.4,.1);s.holes.push(hole)
 const g=new T.ExtrudeGeometry(s,{depth:.78,bevelSize:.03,bevelThickness:.03,bevelSegments:3,curveSegments:8});g.rotateX(-PI/2)
 add(g,surface({roughness:.92},{high:'return f3(p*2.6)*.05+f3(p*12.)*.008;',k:1,look:`float a=f3(vO*1.5),b=f3(vO*6.);C=mix(vec3(.10,.125,.13),vec3(.23,.27,.27),a*.6+b*.5);C=mix(C,vec3(.10,.13,.07),smoothstep(.42,.05,vO.y+(b-.5)*.4)*.65);C=mix(C,vec3(.34,.36,.33),smoothstep(.55,.85,b)*.35);`}),HX,0,0)
 const wt=add(new T.PlaneGeometry(1.94,1.42),surface({roughness:.04,metalness:0},{head:'uniform float time;',u:{time},high:'float r=length(p.xy);return sin(r*34.-time*3.)*.0022*smoothstep(1.2,.5,r)+vn(p.xy*7.+time*.5)*.006;',k:1,e:.01,look:'C=mix(vec3(.02,.075,.085),vec3(.03,.12,.12),vn(vO.xy*3.));'}),HX,.68,0,scene,2);wt.rotation.x=-PI/2;wt.material.envMapIntensity=2.2}
add(new T.LatheGeometry(P2([[0,.2],[.35,.28],[.56,.5],[.63,.78],[.6,1.02],[.46,1.24],[.27,1.4],[.19,1.52],[.17,1.7],[.19,1.84],[.25,1.92],[.25,1.96],[.2,1.96],[.13,1.9]]),72),cu2,HX,0,0)
wrap(.22,.13,HX,1.99,0,scene)
const TIP=V(1.2,1.62,1.52);add(new T.TubeGeometry(new T.CatmullRomCurve3([V(HX-.1,1.13,.38),V(HX-.18,1.3,.68),V(HX-.27,1.62,1.02),V(1.25,1.78,1.34),V(1.205,1.75,1.5),TIP]),50,.036,12),cu3)
const collar=add(new T.TorusGeometry(.065,.02,8,20),cu2,HX-.115,1.16,.44);collar.rotation.x=-.8

/* ---- the bottle ---- */
const BX=1.2,BY=.5,BZ=1.52,BS=1.36
{const bm=surface({roughness:.94},{high:'return f3(p*7.)*.03;',look:'float b=f3(vO*5.+vW);C=mix(vec3(.36,.125,.075),vec3(.58,.25,.15),b+hs(floor(vW.yy*6.))*.2);'}),bx=(a,b,c)=>{const s=new T.Shape(P2([[-a/2,-b/2],[a/2,-b/2],[a/2,b/2],[-a/2,b/2]])),g=new T.ExtrudeGeometry(s,{depth:c-.04,bevelSize:.02,bevelOffset:-.02,bevelThickness:.02,bevelSegments:2});g.translate(0,0,-c/2+.02);return g}
 for(let i=0;i<3;i++)for(const s of[-1,1]){const o=add(bx(.4,.145,.62),bm,BX+(i%2?0:s*.205),.075+i*.155,BZ+(i%2?s*.205:0));if(i%2)o.rotation.y=PI/2;o.rotation.y+=s*.02}
 const cloth=add(new T.BoxGeometry(.78,.022,.7),surface({roughness:.9},{look:'vec2 a=abs(vO.xz)/vec2(.39,.35);C=max(a.x,a.y)>.86?vec3(.86,.48,.05):vec3(.50,.025,.09);C*=.85+.15*sin(vO.x*420.)*sin(vO.z*420.);'}),BX,.482,BZ)}
const glassy=a=>new T.ShaderMaterial({uniforms:{amt:{value:a}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec3 p;void main(){vec4 q=vec4(position,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nq=modelMatrix*q;p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
 fragmentShader:`varying vec3 p;uniform float amt;void main(){vec3 n=normalize(cross(dFdx(p),dFdy(p))),v=normalize(cameraPosition-p);if(dot(n,v)<0.)n=-n;vec3 r=reflect(-v,n);float f=pow(1.-abs(dot(n,v)),2.2);
 float win=smoothstep(.80,.93,dot(r,normalize(vec3(-.75,.42,.55))))*(.55+.45*step(.06,abs(fract(p.y*5.)-.5))),bar=smoothstep(.94,.985,dot(r,normalize(vec3(.62,.25,.75))));
 vec3 c=vec3(.62,.82,1.)*(f*.62+.012)+vec3(1.,.93,.8)*(win*.9+bar*.6);gl_FragColor=vec4(c*amt,1.);}`}),glass=glassy(1),glass2=glassy(.4)
const fac=(l,n=8)=>{const g=new T.LatheGeometry(P2(l),n).toNonIndexed();g.computeVertexNormals();return g}
const bottle=new T.Group();bottle.position.set(BX,BY,BZ);bottle.rotation.y=.3;bottle.scale.setScalar(BS);scene.add(bottle)
add(fac([[0,.0],[.27,.0],[.31,.05],[.31,.4],[.24,.5],[.1,.545],[.092,.66],[.13,.68],[.13,.71],[.085,.71]]),glass,0,0,0,bottle,1);add(fac([[0,.055],[.25,.055],[.262,.08],[.262,.4],[.2,.46],[.08,.51]]),glass,0,0,0,bottle,0)
const oilU={lv:{value:0},oc:{value:new T.Color('#d99a30')}},oil=add(fac([[0,.06],[.245,.06],[.256,.085],[.256,.4],[.2,.45],[0,.45]]),surface({roughness:.15,flatShading:true,side:T.DoubleSide,color:'#fff'},{head:'uniform float lv;uniform vec3 oc;',u:oilU,look:`if(vO.y>lv)discard;C=oc*.75;float k=smoothstep(.0,.45,vO.y);float ed=pow(abs(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))).z),1.4);E=oc*oc*(.10+.55*k)*ed+oc*.05;C*=.35+.65*ed;if(!gl_FrontFacing){C=oc;E=oc*.6;}`}),0,0,0,bottle,0)
const brass=new T.MeshStandardMaterial({color:'#e2ac4c',metalness:1,roughness:.22})
const plug=new T.Group();plug.scale.setScalar(1.2);plug.position.set(HX+.66,.86,.78);scene.add(plug);add(fac([[0,.36],[.07,.33],[.125,.24],[.14,.17],[.1,.09],[.06,.055],[.06,-.06],[0,-.06]],6),glass,0,0,0,plug,1);add(new T.CylinderGeometry(.115,.115,.05,24),brass,0,.035,0,plug)
/* drops */
const dropM=surface({roughness:.05,color:'#fff'},{head:'uniform vec3 oc;',u:oilU,look:'C=oc;E=oc*1.1;'}),drops=Array.from({length:DROPS+1},()=>add(new T.SphereGeometry(.036,14,10),dropM,0,0,0,scene,0))

/* ---- a shelf with one small bottle for each perfume ---- */
const SY=3.98,n=PERFUMES.length;{const wood=surface({roughness:.8},{high:'return vn(vec2(p.x*2.,p.y*40.+p.z*30.))*.006;',look:'float b=vn(vec2(vO.x*2.5,vO.y*46.+vO.z*34.));C=mix(vec3(.17,.085,.045),vec3(.34,.185,.10),b);'});add(new T.BoxGeometry(5.7,.09,.44),wood,-.05,SY,-2.05);for(const x of[-2.3,2.2]){add(new T.BoxGeometry(.1,.3,.34),wood,x,SY-.18,-2.1)}}
const sg=fac([[0,0],[.1,0],[.115,.02],[.115,.18],[.085,.23],[.036,.25],[.036,.3],[0,.3]]),so=fac([[0,.015],[.092,.015],[.1,.03],[.1,.15],[0,.15]]),D=new T.Object3D(),inst=(g,m)=>{const o=new T.InstancedMesh(g,m,n);PERFUMES.forEach((p,i)=>{D.position.set(-2.6+i*5.1/(n-1),SY+.046,-2.03);D.rotation.y=.4*(i%3);D.updateMatrix();o.setMatrixAt(i,D.matrix)});o.castShadow=m!==glass2;scene.add(o);return o}
const row=inst(so,new T.MeshStandardMaterial({roughness:.6,flatShading:true,envMapIntensity:.25}));inst(sg,glass2);inst(new T.CylinderGeometry(.045,.05,.075,12).translate(0,.33,0),brass);const base=PERFUMES.map(p=>new T.Color(p.c));base.forEach((c,i)=>row.setColorAt(i,c));let lit=-1,litK=0

/* ---- the dish that tips the pickings in ---- */
const dish=new T.Group();scene.add(dish);add(dishGeo(),brass,0,0,0,dish);dish.scale.setScalar(.72);let load=[];const O=new T.Object3D()
function fill(kinds){for(const l of load){scene.remove(l.m);l.m.dispose()}load=[];for(const k of kinds.slice(0,3))for(const[g,c]of stuff(k)){const q=Math.min(c,Math.ceil(c*1.0/kinds.length)),m=new T.InstancedMesh(g,stuffMat(k),q);m.frustumCulled=false;m.castShadow=true;scene.add(m);load.push({m,seed:Array.from({length:q},()=>[Math.random(),Math.random()*2-1,Math.random()*2-1,Math.random()*6,Math.random()*6])})}}

/* ---- vapour ---- */
const NP=coarse?110:170,pg=new T.InstancedBufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));pg.setIndex([0,1,2,0,2,3]);const pa=new T.InstancedBufferAttribute(new Float32Array(NP*4).fill(-99),4),pb=new T.InstancedBufferAttribute(new Float32Array(NP*4),4);pg.setAttribute('a',pa);pg.setAttribute('b',pb);pg.instanceCount=NP
const puffs=new T.Mesh(pg,new T.ShaderMaterial({uniforms:{t:time,tint},transparent:true,depthWrite:false,vertexShader:/*glsl*/`attribute vec4 a,b;uniform float t;varying vec2 q;varying float k,sd,am;void main(){float g=t-a.w,L=1.5+abs(b.x)*1.2;k=g/L;q=position.xy;sd=b.x*9.;am=b.w;if(k<0.||k>1.){gl_Position=vec4(2.);return;}
 vec3 p=a.xyz+vec3(b.y,.42,b.z)*g+vec3(sin(g*2.+sd)*.09,.05*g*g,0.)*g;float r=.05+.30*sqrt(k)*b.w,w=sd+g*.5;vec4 v=viewMatrix*vec4(p,1.);v.xy+=mat2(cos(w),-sin(w),sin(w),cos(w))*position.xy*r;gl_Position=projectionMatrix*v;}`,
 fragmentShader:NOISE+/*glsl*/`varying vec2 q;varying float k,sd,am;uniform vec3 tint;void main(){float d=dot(q,q);if(d>1.)discard;float n=vn(q*2.1+sd)*.6+vn(q*4.7+sd*2.)*.4;float a=smoothstep(1.,.05,d)*smoothstep(.18,.75,n+.18-d*.2)*smoothstep(0.,.1,k)*pow(1.-k,1.5)*.55;gl_FragColor=vec4(mix(vec3(.86),tint,.55)*.85,a);}`}));puffs.frustumCulled=false;puffs.renderOrder=5;scene.add(puffs)
let pi=0;const puff=(x,y,z,vx,vz,s=1)=>{pa.array.set([x,y,z,time.value],pi*4);pb.array.set([Math.random(),vx+(Math.random()-.5)*.1,vz+(Math.random()-.5)*.1,s],pi*4);pi=(pi+1)%NP;pa.needsUpdate=pb.needsUpdate=true}

/* ---- picture out: own HDR buffer, its small mip levels double as the glow ---- */
const buf=new T.WebGLRenderTarget(4,4,{samples:4,type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
const post=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{t:{value:buf.texture},dim:{value:0}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:/*glsl*/`uniform sampler2D t;uniform float dim;varying vec2 q;void main(){vec3 c=min(textureLod(t,q,0.).rgb,vec3(30.)),b=vec3(0.);
 for(int i=2;i<7;i++){float l=float(i);vec2 e=exp2(l)*.6/vec2(textureSize(t,0));b+=max((textureLod(t,q+e,l).rgb+textureLod(t,q-e,l).rgb+textureLod(t,q+vec2(e.x,-e.y),l).rgb+textureLod(t,q+vec2(-e.x,e.y),l).rgb)*.25-.75,0.)*.2;}
 vec2 v=q-.5;gl_FragColor=vec4((c+b*.55)*(1.-dot(v,v)*.5)*dim,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));post.frustumCulled=false;const pS=new T.Scene();pS.add(post)

/* ---- camera: keeps the still inside the part of the page nothing covers ---- */
let pad=[0,0,0,0],see=null,turn=0,turnTo=0,tip=0,tipTo=0,focus=0
const fit=(x0,x1,y0,y1,x,y,W,H)=>{const s=Math.min(W/(x1-x0),H/(y1-y0));return[(x0+x1)/2,(y0+y1)/2,h/(2*TH*s),x+W/2,y+H/2]}
function aim(dt){const[t,r,b,l]=pad,W=Math.max(80,w-l-r),H=Math.max(80,h-t-b),tall=w<h,f=focus>.5
  const a=tall?(f?fit(-.75,2.85,-.1,3.0,l,t,W,H):fit(-3.05,2.75,-.1,H/W>1.25?5.6:4.55,l,t,W,H)):f?fit(-3.0,3.0,-.5,3.45,l,t,W,H):fit(-3.75,2.95,-.5,4.5,l,t,W,H)
  if(!see)see=a.slice();const k=1-Math.exp(-dt*3.2);for(let i=0;i<5;i++)see[i]=mix(see[i],a[i],k);turn=mix(turn,turnTo,1-Math.exp(-dt*7));tip=mix(tip,tipTo,1-Math.exp(-dt*7))
  const[x,y,d,sx,sy]=see,open=1-sm(born/2.2),ya=.13+turn+open*.22,pt=.12+tip;cam.position.set(x+Math.sin(ya)*Math.cos(pt)*d*(1+open*.12),y+Math.sin(pt)*d*(1+open*.12),Math.cos(ya)*Math.cos(pt)*d*(1+open*.12));cam.lookAt(x,y,0);cam.far=d+22;cam.setViewOffset(w,h,w/2-sx,h/2-sy,w,h)}
function size(){const r=cv.getBoundingClientRect();w=Math.max(2,r.width|0);h=Math.max(2,r.height|0);gl.setPixelRatio(dpr);gl.setSize(w,h,false);buf.setSize(w*dpr|0,h*dpr|0);cam.aspect=w/h;cam.updateProjectionMatrix();see=null}
new ResizeObserver(size).observe(cv);size()

/* ---- what is happening ---- */
let born=0,t0=0,tries=0,fireOn=false,run=null,lid=0,shut=true,last=performance.now(),phase='cold',said=-1,lv=0,slow=0,late=0,ft=[],alive=true
const set=p=>{if(p!=phase){phase=p;ui.phase(p)}}
function step(now){
  if(!t0)t0=last=now;const real=Math.max(0,(now-last)/1000),dt=Math.min(1,real);last=now;born=(now-t0)/1000;time.value=now/1000%600
  if(tries<8&&born>1.2){slow+=real;ft.push(real);if(slow>1){const a=ft.sort((x,y)=>x-y)[ft.length>>1];ft=[];slow=0;tries++;late=a>.026?late+1:0;if(late>1&&dpr>.5){late=0;dpr=Math.max(.5,dpr*(a>.1?.5:.7));size()}}}
  const day=sm(born/1.8);sun.intensity=5.6*day;post.material.uniforms.dim.value=.25+.75*day
  heat.value=mix(heat.value,fireOn?1:0,1-Math.exp(-dt*(fireOn?3:4)));const fk=.82+.12*Math.sin(now*.011)+.1*Math.sin(now*.023+2)+.08*Math.sin(now*.041);fireL.intensity=heat.value*13*fk;fireL.position.x=-1.45+.05*Math.sin(now*.017)
  if(fireOn&&Math.random()<dt*2)puff(X0+.16,.95,1.55,0,.05,.5)
  const t=run?(now-run.t0)/1000:-1;lid=mix(lid,run&&t<T_CLOSE?1:0,1-Math.exp(-dt*(run&&t<T_CLOSE?11:9)));lift.rotation.z=-lid*.27
  if(t>T_CLOSE+.2&&!shut){shut=true;S.clank()}
  /* dish and falling pickings */
  dish.visible=!!run&&t<1.15;if(dish.visible){const i=sm(t/.22),o=sm((t-.85)/.3);dish.position.set(-3.0-(1-i)*1.4-o*1.6,3.12+(1-i)*.5+o*.5,.95);dish.rotation.set(.25,0,-.25-.95*sm((t-.12)/.3))}
  for(const l of load){const on=run&&t<1.35;l.m.visible=!!on;if(on)l.seed.forEach((s,i)=>{const a=.2+s[0]*.55,k=(t-a)/.42;if(k<0){O.position.set(dish.position.x+s[1]*.3,dish.position.y+.13+s[2]*.05,dish.position.z+s[2]*.3)}else{const q=Math.min(k,1.25);O.position.set(mix(-2.72+s[1]*.1,X0+s[1]*.42,Math.min(q,1)),3.1+q*.35-q*q*1.55,mix(.95+s[2]*.2,.1+s[2]*.4,Math.min(q,1)))}O.rotation.set(s[3]+Math.max(0,k)*4,s[4]+Math.max(0,k)*3,s[3]);O.scale.setScalar(k>1.1?0:1.15);O.updateMatrix();l.m.setMatrixAt(i,O.matrix)}),l.m.instanceMatrix.needsUpdate=true}
  /* vapour */
  vap.value=run&&t>T_VAP?(t-T_VAP)/1.05*1.1:-1;if(run&&t>.35&&t<T_CLOSE+.3&&Math.random()<dt*26)puff(X0+(Math.random()-.5)*.7,2.2,(Math.random()-.5)*.6,0,0,1.2)
  if(run&&t>T_VAP&&t<T_DRIP+1.2){const s=vap.value;if(s<.12&&Math.random()<dt*30)puff(X0+.1,3.2,.1,.05,.05,.8);else if(s<1.15&&Math.random()<dt*46){const q=cl((s-.08)/.77);puff(mix(E1.x,E2.x,q),mix(E1.y,E2.y,q)+.1,.08,.12,.03,.75)}if(Math.random()<dt*12)puff(HX+.1,2.02,.15,.06,.08,.6);if(t>T_DRIP-.2&&Math.random()<dt*8)puff(TIP.x,TIP.y+.02,TIP.z,-.05,.05,.35)}
  else if(phase=='done'&&Math.random()<dt*1.6)puff(X0+.75,2.2,.35,.05,.02,.5)
  /* drops */
  let lvTo=run?0:lv;drops.forEach((d,i)=>{if(!run){d.visible=false;return}const a=t-T_DRIP-i*GAP,hang=.16;d.visible=a>0&&a<hang+.21;if(d.visible){const f=Math.max(0,a-hang),k=cl(a/hang);d.position.set(TIP.x,TIP.y-.04-f*f*17,TIP.z);d.scale.set(k,k*(1+f*3.5),k)}if(a>hang+.19){lvTo=.06+.345*(i+1)/(DROPS+1);if(said<i){said=i;S.drip(i)}}})
  if(run){lv=t<.4?mix(lv,0,1-Math.exp(-dt*14)):mix(lv,lvTo,1-Math.exp(-dt*9))}oilU.lv.value=lv;oil.visible=lv>.062
  if(run&&t>.4&&!run.c){run.c=1;oilU.oc.value.copy(base[run.i])}
  const lk=phase=='done'?1:0;if(run&&t>T_LABEL-.1&&lit!=run.i){if(lit>=0)row.setColorAt(lit,base[lit]);lit=run.i;litK=0}if(lit>=0){litK=mix(litK,lk,1-Math.exp(-dt*5));row.setColorAt(lit,D.c=(D.c||new T.Color()).copy(base[lit]).multiplyScalar(1+litK*3.5));row.instanceColor.needsUpdate=true}
  if(run){if(t<T_CLOSE)set('feed');else if(t<T_DRIP)set('boil');else if(t<T_LABEL)set('drip');else{run=null;set('done');S.done();focus=1}if(t>T_DRIP-.35)focus=1}
  S.bedrock(heat.value,run&&t>.9?1:phase=='done'?.25:0);aim(dt)
  gl.setRenderTarget(buf);gl.render(scene,cam);gl.setRenderTarget(null);gl.render(pS,cam)}
const loop=()=>gl.setAnimationLoop(alive&&!document.hidden?step:null);document.addEventListener('visibilitychange',()=>{const n=performance.now();if(!document.hidden){if(run)run.t0+=n-last;if(t0)t0+=n-last;last=n;ft=[];slow=0}S.rest(document.hidden);loop()})
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();alive=false;loop();ui.dead()});gl.compile(scene,cam);last=performance.now();loop()

/* ---- turning it by hand ---- */
let grab=null,moved=0;cv.addEventListener('pointerdown',e=>{grab=[e.clientX,e.clientY,turnTo,tipTo];moved=0;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!grab)return;moved=Math.max(moved,Math.hypot(e.clientX-grab[0],e.clientY-grab[1]));turnTo=cl(grab[2]-(e.clientX-grab[0])*.004,-.75,.6);if(e.pointerType=='mouse')tipTo=cl(grab[3]+(e.clientY-grab[1])*.002,-.09,.4)})
const ray=new T.Raycaster();cv.addEventListener('pointerup',e=>{grab=null;if(moved>7)return;const r=cv.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/w*2-1,1-(e.clientY-r.top)/h*2),cam);if(ray.intersectObject(kiln,true).length&&!fireOn)ui.light()});cv.addEventListener('pointercancel',()=>grab=null)
cv.addEventListener('keydown',e=>{const k={ArrowLeft:[.14,0],ArrowRight:[-.14,0],ArrowUp:[0,.07],ArrowDown:[0,-.07]}[e.key];if(k){turnTo=cl(turnTo+k[0],-.75,.6);tipTo=cl(tipTo+k[1],-.09,.4);e.preventDefault()}})
const api={light(){if(!fireOn){fireOn=true;S.strike();S.whoosh()}},
  brew(kinds,p){api.light();fill(kinds);tint.value.set(FEED[kinds[kinds.length-1]][2]);run={t0:performance.now(),i:PERFUMES.indexOf(p)};said=-1;shut=false;focus=0;S.pour();set('feed')},
  empty(){run=null;focus=0;lv=0;if(lit>=0){row.setColorAt(lit,base[lit]);row.instanceColor.needsUpdate=true;lit=-1}set('idle')},
  fill(id){const p=PERFUMES.find(q=>q.id==id);oilU.oc.value.copy(base[PERFUMES.indexOf(p)]);lv=.405},
  swap(p){run=null;for(const l of load)l.m.visible=false;if(lit>=0)row.setColorAt(lit,base[lit]);lit=PERFUMES.indexOf(p);litK=0;oilU.oc.value.copy(base[lit]);lv=.405;phase='done';focus=1},
  inset(...p){pad=p},spot(){const v=V(X0+.16,.42,1.5).project(cam);return[(v.x+1)/2*w,(1-v.y)/2*h]},get info(){return{phase,dpr,born,turn:turnTo,calls:gl.info.render.calls,lv}}}
return api}
