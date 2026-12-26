/* what goes in the pot: flowers, roots, chips and clay, all built from scratch */
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const PI=Math.PI,GA=2.39996,V=(x,y,z)=>new T.Vector3(x,y,z)
let sd=1;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},rr=(a,b)=>a+(b-a)*rnd()
const paint=(g,f)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const p=g.attributes.position,c=new Float32Array(p.count*3),k=new T.Color();for(let i=0;i<p.count;i++){k.set(typeof f=='string'?f:f(p.getX(i),p.getY(i),p.getZ(i),i));c.set([k.r,k.g,k.b],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));return g}
const mixc=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),Math.min(1,Math.max(0,t)))
const bend=(g,f)=>{const p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);f(v);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
/* a petal or leaf from the origin along +y; w: half width, cup: how hollow, curl: how far the tip falls back */
const petal=(w,l,cup,curl,a,b,tip=.6,saw=0,n=6)=>paint(bend(new T.PlaneGeometry(2,1,4,n),v=>{const t=v.y+.5,x=v.x,p=Math.sin(PI*Math.pow(t*.94+.03,tip))*(1+saw*(Math.round(t*n)%2));v.set(x*w*p,t*l*Math.cos(curl*t),cup*w*x*x*p+t*t*l*Math.sin(curl)*.6)}),(x,y)=>mixc(a,b,y/l))
const at=(g,...ops)=>{for(const[k,...v]of ops)k=='s'?g.scale(...(v.length>1?v:[v[0],v[0],v[0]])):k=='t'?g.translate(...v):g['rotate'+k.toUpperCase()](v[0]);return g}
const lump=(g,k,f)=>bend(g,v=>{const n=1+k*(Math.sin(v.x*f+1.3)*Math.sin(v.y*f*1.1+2)*Math.sin(v.z*f*.9+.4));v.multiplyScalar(n)})
const ball=(r,c,k=0,f=9,d=2)=>{const g=new T.IcosahedronGeometry(r,d);if(k)lump(g,k,f/r*.3);else{const p=g.attributes.position;g.setAttribute('normal',new T.BufferAttribute(new Float32Array(p.array.map(x=>x/r)),3))}return paint(g,c)}
const tube=(pts,r,c,n=9,m=4)=>paint(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,m),c)
const chip=(a,b,c,c1,c2)=>paint(bend(new T.BoxGeometry(a,b,c,2,2,1),v=>{v.x+=rr(-.12,.12)*a;v.y+=rr(-.1,.1)*b;v.z+=rr(-.15,.15)*c}),()=>mixc(c1,c2,rnd()))
const M=l=>mergeGeometries(l)
const rose=(a,b)=>M(Array.from({length:17},(_,i)=>{const t=i/16;return at(petal(.075+.05*t,.13+.07*t,1.0,-.2-.9*t,a,b,.55,0,4),['t',0,0,.012+.028*t],['x',.12+t*.95],['t',0,.07-.07*t,0],['y',i*GA])}))
const MAKE={
 rose:()=>[[rose('#7d0a28','#e23a5e'),13],[petal(.08,.17,.9,-.5,'#a01636','#ee5a78',.55),26]],
 jasmine:()=>[[M([...Array.from({length:6},(_,i)=>at(petal(.036,.13,.4,.35,'#fff4cf','#fffdf5',.75,0,4),['x',1.1],['y',i*PI/3])),tube([[0,0,0],[.01,-.06,0],[.02,-.12,0]],.011,'#b8cf7a',3)]),44]],
 marigold:()=>[[M(Array.from({length:46},(_,i)=>{const t=i/45;return at(petal(.034,.085,.6,.3,'#d9650a',i%5?'#ffa51e':'#ffc93c',.5,.25,3),['x',.1+t*1.65],['t',0,.045*(1-t*1.3),0],['y',i*GA])})),17],[petal(.03,.1,.6,.2,'#e67a10','#ffb42a',.6),20]],
 rain:()=>[[M([chip(.24,.2,.045,'#b0582c','#d08050')]),20],[at(ball(.028,'#bfe3f4',0,9,1),['s',1,1.5,1]),34]],
 khus:()=>[[M(Array.from({length:9},(_,i)=>{const a=rr(-.05,.05),b=rr(-.05,.05);return tube([[a,-.24,b],[a+rr(-.04,.04),-.1,b],[a*.4,0,b*.4],[a+rr(-.05,.05),.12,b],[a+rr(-.09,.09),.26,b+rr(-.06,.06)]],.0075,i%3?'#a8854a':'#7c5a2c',8,3)})),24]],
 sandal:()=>[[chip(.3,.075,.05,'#dba868','#f0cf98'),26],[chip(.13,.1,.05,'#d49c5a','#ecc48a'),22]],
 oud:()=>[[chip(.3,.1,.075,'#1c100a','#6b4326'),24],[chip(.14,.1,.07,'#2a180e','#8a5a34'),18]],
 cedar:()=>[[M([paint(bend(new T.PlaneGeometry(1,.12,22,1),v=>{const a=(v.x+.5)*9,r=.035+.009*a;v.set(Math.cos(a)*r,v.y+a*.006,Math.sin(a)*r)}),(x,y)=>mixc('#b96c42','#efb98c',y*6+.5))]),30],[chip(.24,.06,.05,'#a8522c','#d28a5a'),14]],
 citrus:()=>[[paint(lump(new T.IcosahedronGeometry(.15,3),.012,60),'#f58a12'),6],[M([paint(new T.SphereGeometry(.14,18,8,0,PI*2,PI/2,PI/2),'#f2c21a'),paint(new T.CylinderGeometry(.14,.14,.004,30,3).translate(0,.002,0),(x,y,z)=>{const r=Math.hypot(x,z)/.14,a=Math.atan2(z,x)*9/PI/2;return r>.88?'#f6d13a':r>.75?'#fff6cf':Math.abs(a-Math.round(a))<.09||r<.12?'#fff3b8':'#ffe066'})]),9]],
 mint:()=>[[M(Array.from({length:6},(_,i)=>at(petal(.06,.17,.5,.35,i<2?'#5fae3c':'#2f7d2c','#7fce5a',.6,.13,8),['x',.35+(i>1?.6:0)],['y',i*PI/2+(i>1?.6:0)],['t',0,i>3?-.05:.02,0]))),20]],
 basil:()=>[[M([...Array.from({length:4},(_,i)=>at(petal(.055,.15,1.1,.7,'#37682a','#5d9440',.62,.06,6),['x',.75],['y',i*PI/2],['t',0,i%2*.04,0])),tube([[0,-.1,0],[0,.06,0],[.01,.2,0]],.008,'#5e3a5c',4),...Array.from({length:7},(_,i)=>at(ball(.013,'#8a5a94',0,9,0),['t',Math.cos(i*2)*.014,.08+i*.018,Math.sin(i*2)*.014]))]),22]],
 berries:()=>[[ball(.06,(x,y)=>mixc('#1c0a26','#4c2058',y*9+.4),0,9,2),34],[M(Array.from({length:26},(_,i)=>{const y=1-i/25*1.7,r=Math.sqrt(1-Math.min(1,y*y));return at(ball(.02,'#c2184a',0,9,1),['t',Math.cos(i*GA)*r*.05,y*.06,Math.sin(i*GA)*r*.05])})),15]],
 saffron:()=>[[M(Array.from({length:7},(_,i)=>{const a=rr(-.06,.06),b=rr(-.06,.06);return tube([[a,-.13,b],[a+rr(-.05,.05),0,b+rr(-.04,.04)],[a+rr(-.07,.07),.15,b+rr(-.05,.05)]],.0065,(x,y)=>mixc('#f08a14','#b3100c',(y+.13)*6),7,3)})),40]],
 pepper:()=>[[ball(.034,(x,y,z,i)=>i%5?'#2a2019':'#5a4636',.3,26,2),95],[ball(.033,'#c9b48c',.12,20,2),14]],
 tobacco:()=>[[paint(bend(new T.PlaneGeometry(2,1,6,12),v=>{const t=v.y+.5,p=Math.sin(PI*Math.pow(t*.95+.03,.7));const x=v.x*.12*p;v.set(x,(t-.5)*.52,.05*Math.sin(t*5)+Math.abs(v.x)*.05+.014*Math.sin(v.x*9+t*21))}),(x,y)=>Math.abs(x)<.012?'#d9a860':mixc('#6b3a14','#a8682a',.5+Math.sin(y*30+x*20)*.4)),24]],
 cocoa:()=>[[paint(lump(at(new T.IcosahedronGeometry(.085,2),['s',.62,1,.45]),.12,30),(x,y)=>mixc('#4a2212','#8a4a28',y*4+.5)),46]],
 tamarind:()=>[[M([paint(bend(new T.CylinderGeometry(.05,.05,.46,8,22),v=>{const t=v.y/.46+.5,k=Math.pow(Math.sin(PI*(t*.96+.02)),.35)*(1+.2*Math.abs(Math.sin(t*PI*4.5)));const x=v.x*k+.16*Math.sin(PI*t);v.x=x;v.z*=k*.75}),(x,y)=>mixc('#6e4220','#a06a3a',.5+Math.sin(y*60)*.4)),tube([[0,.22,0],[-.03,.28,0]],.01,'#5a381c',3)]),20]],
 salt:()=>[[paint(new T.BoxGeometry(.06,.055,.058),(x,y)=>y>0?'#ffffff':'#d7e6ea'),90],[paint(new T.BoxGeometry(.11,.1,.1),(x,y)=>y>0?'#ffffff':'#cfe2ea'),12]]}
const shelf={}
export const stuff=k=>shelf[k]??=(sd=k.length*977+k.charCodeAt(1),MAKE[k]().map(([g,n])=>{g.computeBoundingSphere();return[g,n]}))
const wet=new Set(['citrus','berries','salt','cocoa'])
export const stuffMat=k=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:wet.has(k)?.34:.78,metalness:0})
export const dishGeo=()=>new T.LatheGeometry([[0,0],[.5,0],[.56,.03],[.62,.13],[.67,.135],[.67,.115],[.63,.1],[.58,0],[.5,-.03],[0,-.03]].map(p=>new T.Vector2(...p)),56)
/* a heap on a dish: list of matrices per part */
export function heap(k){const o=new T.Object3D(),d=stuff(k);sd=k.length*31+7;return d.map(([g,n],j)=>{const m=new T.InstancedMesh(g,stuffMat(k),n),r0=g.boundingSphere.radius;for(let i=0;i<n;i++){const t=(i+.5)/n,r=Math.sqrt(t)*(.56-r0*.55),a=i*GA+j;o.position.set(Math.cos(a)*r,.03+r0*.35+(1-r*r/.33)*.27*rr(.75,1.05)+(j?.02:0),Math.sin(a)*r);o.rotation.set(rr(-.7,.7),rr(0,6.3),rr(-.7,.7));if(['rain','sandal','oud','khus','tobacco','tamarind','saffron','cocoa'].includes(k))o.rotation.set(PI/2+rr(-.35,.35),rr(-.3,.3),rr(0,6.3));o.updateMatrix();m.setMatrixAt(i,o.matrix)}return m})}
