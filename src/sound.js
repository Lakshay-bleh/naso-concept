/* workshop sounds made on the spot. Nothing plays until the visitor has touched the page. */
let ax,out,on=true,nb,fire,boil,next=0
export const wake=()=>{if(!ax){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ax=new A;out=ax.createGain();out.gain.value=on?.55:0;const c=ax.createDynamicsCompressor();out.connect(c).connect(ax.destination)}if(ax.state=='suspended')ax.resume().catch(()=>{})}
export const mute=v=>{on=!v;if(out)out.gain.setTargetAtTime(on?.55:0,ax.currentTime,.02)}
export const rest=v=>{if(ax)v?ax.suspend():ax.resume().catch(()=>{})}
const ok=()=>on&&ax&&ax.state=='running'
const noise=()=>{if(!nb){nb=ax.createBuffer(1,ax.sampleRate*2,ax.sampleRate);const c=nb.getChannelData(0);let b=0;for(let i=0;i<c.length;i++){const w=Math.random()*2-1;b=b*.96+w*.04;c[i]=w*.5+b*2}}const s=ax.createBufferSource();s.buffer=nb;s.loop=true;return s}
const tone=(f,g,d,at=0,f2=f)=>{const t=ax.currentTime+at,o=ax.createOscillator(),a=ax.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);a.gain.setValueAtTime(1e-4,t);a.gain.exponentialRampToValueAtTime(g,t+.006);a.gain.exponentialRampToValueAtTime(1e-4,t+d);o.connect(a).connect(out);o.start(t);o.stop(t+d)}
const puff=(f,g,d,q=1.2,at=0)=>{const t=ax.currentTime+at,s=noise(),b=ax.createBiquadFilter(),a=ax.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(1e-4,t+d);s.connect(b).connect(a).connect(out);s.start(t,Math.random());s.stop(t+d)}
const bed=(f,q)=>{const s=noise(),b=ax.createBiquadFilter(),g=ax.createGain();b.type='lowpass';b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b).connect(g).connect(out);s.start();return g.gain}
/* fire (0-1) and boil (0-1), called every frame */
export function bedrock(heat,steam){if(!ok())return;fire??=bed(320,.6);boil??=bed(900,4);const t=ax.currentTime
  fire.setTargetAtTime(heat*.13,t,.2);boil.setTargetAtTime(steam*.05,t,.15)
  if(heat>.3&&t>next){next=t+.05+Math.random()*.42;puff(1500+Math.random()*3200,.05+Math.random()*.16,.02+Math.random()*.03,3)}
  if(steam>.3&&Math.random()<.1)tone(150+Math.random()*160,.05,.07,0,330+Math.random()*200)}
export const whoosh=()=>{if(!ok())return;puff(420,.5,.9,.5);puff(1800,.12,.5,.6,.06)}
export const strike=()=>{if(!ok())return;puff(5200,.3,.16,.9);puff(2600,.2,.3,.8,.08)}
/* copper on copper: a struck pot has these uneven partials */
export const clank=(v=1)=>{if(!ok())return;[412,1003,1630,2470].forEach((f,i)=>tone(f*(.99+Math.random()*.02),.12*v/(i+1),.5/(i*.6+1)));puff(700,.3*v,.05)}
export const pour=()=>{if(!ok())return;for(let i=0;i<9;i++)puff(900+Math.random()*2200,.13,.05,1.4,i*.045+Math.random()*.03)}
export const drip=i=>{if(!ok())return;const f=760+i*95;tone(f,.2,.13,0,f*1.7);tone(f*2.1,.05,.08,.012,f*3)}
export const done=()=>{if(!ok())return;[523,784,1046].forEach((f,i)=>tone(f,.07,1.3,i*.09))}
