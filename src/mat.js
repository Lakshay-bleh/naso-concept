/* one helper for every surface: a standard material with its own colour and height functions written in GLSL */
import * as T from 'three'
export const NOISE=/*glsl*/`
float hs(vec2 i){vec3 p=fract(vec3(i.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
vec2 hs2(vec2 i){return vec2(hs(i),hs(i+37.7));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float fb(vec2 p){return vn(p)*.53+vn(p*2.03+7.1)*.27+vn(p*4.1+3.7)*.13+vn(p*8.3+1.3)*.07;}
float f3(vec3 p){return (fb(p.xy+p.z*.7)+fb(p.zy*1.03+p.x*.6+9.))*.5;}`
let id=0
/* look: statements that may change C (colour), R (roughness), M (metal), E (glow). high: body of float hgt(vec3 p). k: how deep */
export function surface(o,{look='',high='',k=1,e=.012,head='',u={}}={}){
  const m=new T.MeshStandardMaterial(o),key='s'+id++
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u)
    s.vertexShader='varying vec3 vO,vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvO=position;vW=(modelMatrix*wq).xyz;')
    s.fragmentShader=`varying vec3 vO,vW;uniform mat3 normalMatrix;\n${NOISE}${head}\n${high?`float hgt(vec3 p){${high}}`:''}\n`+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>\nvec3 C=diffuseColor.rgb,E=vec3(0.);float R=roughness,M=metalness;{${look}}diffuseColor.rgb=C;`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=R;').replace('#include <metalnessmap_fragment>','float metalnessFactor=M;')
      .replace('#include <normal_fragment_maps>',high?`{float h0=hgt(vO);vec3 g=vec3(hgt(vO+vec3(${e},0,0)),hgt(vO+vec3(0,${e},0)),hgt(vO+vec3(0,0,${e})))-h0;g=normalMatrix*g*${(k/e).toFixed(4)};normal=normalize(normal-(g-dot(g,normal)*normal));}`:'')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=E;')}
  m.customProgramCacheKey=()=>key;return m}
/* a room for the copper to reflect */
export function room(gl){const s=new T.Scene(),q=(c,i,x,y,z,a,b)=>{const m=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
  s.background=new T.Color('#3b4a5e');q('#fff2d8',11,-6.5,4.6,4.4,2.6,4.2);q('#fff2d8',5,-7,2.2,-1,1.1,4);q('#ffd9ae',1.5,7.5,2.5,4,4,7);q('#274c78',1.3,0,3,-8,18,11);q('#7a4a30',.8,0,-6,0,18,18);q('#ffffff',3.2,3.2,7,8,5,1);q('#1a1520',1,2.6,.5,10,3,6)
  const p=new T.PMREMGenerator(gl),t=p.fromScene(s,.03).texture;p.dispose();return t}
