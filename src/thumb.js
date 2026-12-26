/* development only: draws a dish of one ingredient for the tray */
import * as T from 'three'
import {heap,dishGeo} from './feed.js'
import {room} from './mat.js'
let gl,s,c,g
export function thumb(k){if(!gl){gl=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});gl.setSize(512,416);gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.35;gl.shadowMap.enabled=true;s=new T.Scene();s.environment=room(gl);s.environmentIntensity=.8;c=new T.PerspectiveCamera(17.6,512/416,.1,20);c.position.set(0,2.9,2.9);c.lookAt(0,.05,0)
  const l=new T.DirectionalLight('#fff0d6',3.2);l.position.set(-2.5,4,1.5);l.castShadow=true;l.shadow.mapSize.setScalar(2048);Object.assign(l.shadow.camera,{left:-1,right:1,top:1,bottom:-1});l.shadow.normalBias=.01;s.add(l);const d=new T.Mesh(dishGeo(),new T.MeshStandardMaterial({color:'#d99a34',metalness:.55,roughness:.42}));d.receiveShadow=true;s.add(d);g=new T.Group();s.add(g)}
  g.clear();for(const m of heap(k)){m.castShadow=m.receiveShadow=true;g.add(m)}gl.render(s,c);const o=document.createElement('canvas');o.width=160;o.height=130;const x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(gl.domElement,0,0,160,130);return o.toDataURL('image/webp',.82)}
