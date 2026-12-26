import {PERFUMES,FEED,match,goesWith} from './data.js'
import {wake,mute} from './sound.js'
const root=document.documentElement,$=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],house=$('.house'),label=$('#label'),line=$('#line'),KINDS=Object.keys(FEED)
const PIC=import.meta.glob('./pics/*.webp',{eager:true,query:'?url',import:'default'}),pic=k=>PIC[`./pics/${k}.webp`]||''
let live=null,picks=[],now=null,box=[]
const name=k=>FEED[k][0],low=k=>/^(Khus|Tulsi)$/.test(name(k))?name(k):name(k).toLowerCase(),list=a=>a.length<2?a[0]:a.slice(0,-1).join(', ')+' and '+a.at(-1),cap=s=>s[0].toUpperCase()+s.slice(1),is=s=>{house.dataset.is=s;inset()}
const IDLE=line.textContent

$('#feed').innerHTML=KINDS.map(k=>`<button type="button" data-k="${k}" aria-pressed="false"><img src="${pic(k)}" alt="" width="128" height="104"><span>${name(k)}</span></button>`).join('')
$('#all').innerHTML=PERFUMES.map(p=>`<li><a href="${p.href}" target="_blank" rel="noopener" style="--c:${p.c}"><b>${p.name}</b><span>${p.notes.map(n=>n[1]).join(', ')}</span></a></li>`).join('')

/* the printed label: notes as the shop lists them, with what you put in underlined */
const marked=s=>s.replace(new RegExp(picks.map(k=>FEED[k][1].source).join('|'),'gi'),'<mark>$&</mark>')
function show(p){now=p;const more=match(picks).filter(q=>q!==p).slice(0,3)
  label.innerHTML=`<p class="from">${cap(list(picks.map(low)))} came out as</p><h2>${p.name}</h2><dl>${p.notes.map(([a,b])=>`<div><dt>${a}</dt><dd>${marked(b)}</dd></div>`).join('')}</dl>
  <a class="shop" href="${p.href}" target="_blank" rel="noopener">See it at nasoprofumi.com</a>${p.attar?'<a class="oil" href="https://www.nasoprofumi.com/products/attar" target="_blank" rel="noopener">Also sold as a 10 ml attar</a>':''}
  ${more.length?`<p class="more"><span>${cap(list(picks.map(low)))} ${picks.length>1?'are':'is'} also in</span> ${more.map(q=>`<button type="button" data-p="${q.id}">${q.name}</button>`).join(' ')}</p>`:''}`
  label.hidden=false;label.classList.remove('in');void label.offsetWidth;label.classList.add('in');is('done');$('#feed').scrollLeft=0}
label.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){const p=PERFUMES.find(q=>q.id==b.dataset.p);live?.swap(p);show(p);label.querySelector('.shop').focus({preventScroll:true})}})

function tray(){const ok=goesWith(picks);for(const b of $$('#feed button')){const k=b.dataset.k,on=picks.includes(k);b.setAttribute('aria-pressed',on);b.classList.toggle('no',!!picks.length&&!ok.has(k))}
  const n=[...ok].filter(k=>!picks.includes(k)).length;$('#hint').textContent=!picks.length?'Put in the pot':n?'Add one more?':'Try another';history.replaceState(null,'',picks.length?'#'+picks.join('+'):location.pathname+location.search)}
function brew(){tray();label.hidden=true;if(!picks.length){now=null;line.textContent=IDLE;live?.empty();is('idle');return}
  const p=match(picks)[0];if(!live){show(p);return}live.brew(picks,p);is('feed')}
$('#feed').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;picks=picks.includes(k)?picks.filter(x=>x!=k):goesWith(picks).has(k)?[...picks,k]:[k];brew()})
$('#again').addEventListener('click',()=>{picks=[];brew();$('#feed button').focus({preventScroll:true})})
const light=()=>{wake();live?.light();if(house.dataset.is=='cold')is('idle')};$('#light').addEventListener('click',light)
$('#snd').addEventListener('click',e=>{const off=e.currentTarget.toggleAttribute('data-off');e.currentTarget.textContent=off?'Sound off':'Sound on';e.currentTarget.setAttribute('aria-pressed',!off);mute(off)})
for(const e of['pointerup','keydown'])addEventListener(e,()=>live&&wake(),{passive:true})

/* tell the camera which part of the picture is not covered */
function inset(){house.style.setProperty('--tray',$('.tray').offsetHeight+'px');if(!live)return;const h=house.getBoundingClientRect(),r=q=>{const e=$(q);return e.offsetParent===null?null:{l:e.offsetLeft,t:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight}},T=r('.tray'),S=r('.say'),B=label.hidden?null:r('#label'),wide=innerWidth>innerHeight||innerWidth>900
  if(wide)live.inset(14,h.width-Math.min(S?S.l:1e4,B?B.l:1e4)-(B?0:30),h.height-T.t+6,16);else live.inset(B?48:(S?S.t+S.h:60)-14,4,h.height-(B?B.t:T.t)+4,4)}
new ResizeObserver(inset).observe($('.tray'));new ResizeObserver(inset).observe(label);addEventListener('resize',inset);document.fonts.ready.then(inset)

const h=decodeURIComponent(location.hash.slice(1)).split('+').filter((k,i,a)=>FEED[k]&&a.indexOf(k)==i);if(h.length&&match(h).length)picks=h
const dead=()=>{live=null;root.classList.remove('live','go');if(picks.length)show(match(picks)[0]);else{label.hidden=true;is('idle')}}
tray()
if(root.classList.contains('live'))(async()=>{try{const m=await import('./scene.js')
  const LINES={feed:()=>cap(list(picks.map(low)))+' on the fire.',boil:()=>'The vapour goes down the bamboo.',drip:()=>'And drips out as oil.'}
  live=m.start($('#gl'),{phase(p){if(p=='done'){show(match(picks)[0])}else if(LINES[p]){line.textContent=LINES[p]();if(house.dataset.is!=p)is(p)}},light,dead});root.classList.add('go');if(picks.length&&now){live.light();live.swap(now)}inset()
  const b=$('#light'),put=()=>{if(house.dataset.is=='cold'&&live){let[x,y]=live.spot();x=Math.max(x,b.offsetWidth/2+10);b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;requestAnimationFrame(put)}};put()
  if(picks.length)setTimeout(()=>picks.length&&!now&&brew(),1500)
  if(import.meta.env.DEV||/[?&]dev/.test(location.search))window.__n={live,get is(){return house.dataset.is},get now(){return now?.id},get picks(){return picks}}
}catch(e){console.info('Showing the plain version:',e.message);dead()}})()
else dead()
if(import.meta.env.DEV)window.__thumb=async k=>(await import('./thumb.js')).thumb(k)
