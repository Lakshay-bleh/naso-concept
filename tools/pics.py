"""draws the tray pictures and the plain version's picture from the 3D: python tools/pics.py DEV_URL [thumbs|still]"""
import sys,os,base64
from playwright.sync_api import sync_playwright
out=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'src/pics');what=sys.argv[2:]or['thumbs','still']
KEEP="()=>{const s=document.createElement('style');s.textContent='.say,.tray,#light,#snd,#label{visibility:hidden}';document.head.append(s)}"
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=gl-egl','--ignore-gpu-blocklist'],env={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})
    g=b.new_page(viewport={'width':1366,'height':900});g.goto(sys.argv[1]);g.wait_for_function('!!(window.__n&&window.__thumb)')
    if 'thumbs' in what:
        L={k:g.evaluate(f"__thumb('{k}')") for k in g.evaluate("[...document.querySelectorAll('#feed button')].map(b=>b.dataset.k)")}
        for k,v in L.items():open(f'{out}/{k}.webp','wb').write(base64.b64decode(v.split(',')[1]))
    if 'still' in what:
        S={}
        for n,w,h in(('still',1600,900),('still-tall',390,844)):
            c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1 if w>900 else 2);t=c.new_page();t.goto(sys.argv[1]);t.wait_for_function('!!window.__n');t.evaluate("document.querySelector('#light').click()");t.evaluate("__n.live.fill('royal-quest')");t.evaluate(KEEP);t.wait_for_timeout(5000)
            u=base64.b64encode(t.screenshot(clip={'x':0,'y':26,'width':w,'height':h-26})).decode()
            o=t.evaluate("async u=>{const i=new Image;i.src='data:image/png;base64,'+u;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);return c.toDataURL('image/webp',.72)}",u);S[n]=o
        for n,o in S.items():open(f'{out}/{n}.webp','wb').write(base64.b64decode(o.split(',')[1]))
    b.close()
