"""uses the page like a shopper, on the real clock: python tools/play.py URL OUTDIR WxH   (SOFT=1 for a machine with no graphics card; PART=0, 1 or 2 tries a third of the ingredients)"""
import sys,os,time
from playwright.sync_api import sync_playwright
url,out,wh=sys.argv[1:];SOFT=os.environ.get('SOFT');w,h=map(int,wh.split('x'));m=min(w,h)<500
args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'] if SOFT else ['--use-angle=gl-egl','--ignore-gpu-blocklist']
env={**os.environ,**({} if SOFT else {'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})};E=[];res=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=args,env=env);c=b.new_context(viewport={'width':w,'height':h},has_touch=m,is_mobile=m,device_scale_factor=2 if m else 1);c.set_default_timeout(6000);g=c.new_page()
    g.on('console',lambda x:E.append(x.text[:300]) if x.type in('error','warning','info') else None);g.on('pageerror',lambda e:E.append(str(e)[:400]))
    J=g.evaluate;st=lambda:J('__n.is')
    def say(n,ok):res.append((n,bool(ok)));ok or print('  FAILED',n,flush=True)
    def until(f,s):
        t=time.time()
        while time.time()-t<s:
            if f():return time.time()-t+.01
            g.wait_for_timeout(50)
    tap=lambda q:g.locator(q).first.tap() if m else g.locator(q).first.click()
    inside=lambda q:J("q=>{const r=document.querySelector(q).getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1&&r.height>=43.5}",q)
    g.goto(url+'?dev&3d');g.wait_for_function('!!window.__n',timeout=15000);t=until(lambda:J('__n.live.info.born')>2.2,12);say('opening ends by itself',t)
    say('fire button in view',inside('#light'));say('all 18 in view',J("[...document.querySelectorAll('#feed button')].every(e=>{const r=e.getBoundingClientRect();return r.bottom<=innerHeight&&r.right<=innerWidth&&r.width>=43.5&&r.height>=43.5})"))
    tap('#light');say('fire lit',until(lambda:st()=='idle',2));t0=time.time();tap('[data-k=mint]');t=until(lambda:st()=='done',14);say(f'perfume {time.time()-t0:.1f}s after the tap',t);say('shop link in view',inside('.shop'));say('no side scroll',J('document.documentElement.scrollWidth<=innerWidth'))
    tap('[data-k=citrus]');g.wait_for_timeout(400);tap('[data-k=rose]');say('add two more while it runs',J('__n.picks.join()')=='mint,citrus,rose');say('still ends',until(lambda:st()=='done',14))
    if g.locator('[data-p]').count():
        a=J('__n.now');tap('[data-p]');say('other match swaps at once',J('__n.now')!=a and st()=='done')
    g.wait_for_timeout(700);g.screenshot(path=f'{out}/p-{wh}-mix.png');tap('#again');say('empty',st()=='idle' and g.locator('#label').is_hidden())
    bad=[];PART=os.environ.get('PART');K=J("[...document.querySelectorAll('#feed button')].map(b=>b.dataset.k)")
    for k in J("[...document.querySelectorAll('#feed button')].map(b=>b.dataset.k)"):
        if PART is None:break
        if K.index(k)%3!=int(PART):continue
        J("k=>{const e=document.querySelector(`[data-k=${k}]`);e.click()}",k);ok=until(lambda:st()=='done',8);x=J("()=>{const h=document.querySelector('.house').getBoundingClientRect(),l=document.querySelector('#label').getBoundingClientRect();return{t:l.top-h.top,m:document.querySelectorAll('#label mark').length,cut:document.querySelector('.shop').getBoundingClientRect().bottom<innerHeight}}")
        if not ok or x['t']<0 or not x['cut'] or(not x['m'] and k!='oud'):bad.append((k,x))
        J("document.querySelector('#again').click()")
    say(f'every ingredient gives a perfume {bad}',not bad)
    q=g.locator('#gl').bounding_box();q=[q['x']+q['width']*.4,q['y']+q['height']*.3];tr=lambda:J('__n.live.info.turn');a=tr()
    if m:
        cd=c.new_cdp_session(g);T=lambda t,x:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':q[1]}] if t!='touchEnd' else []});T('touchStart',q[0]);[(T('touchMove',q[0]+i*8),g.wait_for_timeout(12)) for i in range(1,14)];T('touchEnd',0)
    else:g.mouse.move(*q);g.mouse.down();[g.mouse.move(q[0]+i*14,q[1]) for i in range(14)];g.mouse.up()
    say('drag turns it',abs(tr()-a)>.1);g.focus('#gl');a=tr();g.keyboard.press('ArrowLeft');say('arrow keys turn it',abs(tr()-a)>.1)
    g.focus('[data-k=khus]');g.keyboard.press('Enter');say('keyboard picks',until(lambda:st()=='done',14) and J('__n.now')=='khus-noir');tap('#snd');say('mute',g.inner_text('#snd')=='Sound off')
    c.route('**/*nasoprofumi.com/**',lambda r:r.fulfill(body='shop'))
    with c.expect_page() as pg:tap('.shop')
    say('shop opens in a new tab',pg.value.url.endswith('/products/khus-noir'))
    print(wh,'soft' if SOFT else '',f'{sum(o for _,o in res)}/{len(res)}',[n for n,_ in res if 's after' in n],list(dict.fromkeys(E))[:3]);b.close()
