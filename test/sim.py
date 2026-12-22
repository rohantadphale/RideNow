# Runs the finished Hornet.js in a browser with stand-ins for Scriptable's own parts.
# Needs: pip install playwright pillow && playwright install chromium. Run from the repo root.
# Pictures of every scene land in test/out.
import json,os,sys,time,base64
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
os.makedirs('test/out',exist_ok=True)
# a stand-in for someone's side-on bike cutout
q=Image.new('RGBA',(480,300),(0,0,0,0));d=ImageDraw.Draw(q)
for x in(20,330):d.ellipse((x,150,x+130,280),fill='#222');d.ellipse((x+35,185,x+95,245),fill='#999')
d.polygon([(60,120),(220,130),(300,80),(380,110),(400,210),(120,220)],fill='#a02020');d.rectangle((290,40,310,100),fill='#333');q.save('test/out/bike.png')
SH=r'''window.__fs=window.__fs||{};window.__log=[];window.__w=null;
class Size{constructor(w,h){this.width=w;this.height=h}}class Rect{constructor(x,y,w,h){Object.assign(this,{x,y,w,h})}}class Color{constructor(c,o=1){this.c=c;this.o=o}static white(){return new Color('#fff')}}
const mk=c=>({c,size:{width:c.width,height:c.height}});
class DrawContext{set size(s){this._s=s;this.c=document.createElement('canvas');this.c.width=s.width;this.c.height=s.height;this.x=this.c.getContext('2d')}get size(){return this._s}setFillColor(c){this.x.globalAlpha=c.o;this.x.fillStyle=c.c}fillRect(r){this.x.fillRect(r.x,r.y,r.w,r.h)}drawImageInRect(i,r){if(!i)throw new Error('missing image');this.x.globalAlpha=1;this.x.drawImage(i.c,r.x,r.y,r.w,r.h)}setFont(){this.x.font='500 22px sans-serif'}setTextAlignedCenter(){this.x.textAlign='center'}setTextColor(c){this.t=c.c}drawTextInRect(s,r){this.x.globalAlpha=1;this.x.fillStyle=this.t;this.x.fillText(s,r.x+r.w/2,r.y+21)}getImage(){return mk(this.c)}}
class WebView{async loadHTML(h){this.f=document.createElement('iframe');this.f.style.cssText='width:390px;height:800px;border:0';document.body.prepend(this.f);await new Promise(r=>{this.f.onload=r;this.f.srcdoc=h});this.up=false}
async evaluateJavaScript(js,cb){if(this.shown&&performance.now()-this.shown<1000)window.__log.push('TOO EARLY');const w=this.f.contentWindow;if(!cb)return w.eval(js);return new Promise(r=>{w.completion=r;w.eval(js)})}
present(){this.shown=performance.now();return new Promise(r=>{window.__closers=(window.__closers||[]);window.__closers.push(r)})}}
const FileManager={local:()=>({documentsDirectory:()=>'/d',joinPath:(a,b)=>a+'/'+b,fileExists:p=>p in __fs,createDirectory:p=>{__fs[p]=1},readString:p=>__fs[p],writeString:(p,v)=>{__fs[p]=v},writeImage:(p,i)=>{__fs[p]=i},readImage:p=>__fs[p],remove:p=>delete __fs[p]})};
const Data={fromBase64String:b=>b,fromPNG:i=>({toBase64String:()=>i.c.toDataURL().split(',')[1]})};
const Image0=window.Image;window.__ImageS={fromData:b=>{const c=document.createElement('canvas'),d=atob(b.slice(0,64)),n=i=>(d.charCodeAt(i)<<24|d.charCodeAt(i+1)<<16|d.charCodeAt(i+2)<<8|d.charCodeAt(i+3));c.width=n(16);c.height=n(20);const im=new Image0();im.onload=()=>c.getContext('2d').drawImage(im,0,0);im.src='data:image/png;base64,'+b;return mk(c)}};
const Location={setAccuracyToKilometer(){},current:async()=>{if(window.__noloc)throw new Error('Location denied');if(window.__hang)return new Promise(()=>{});return{latitude:41.87811,longitude:-87.62981}}};
class Request{constructor(u){this.u=u;__log.push(u)}async loadJSON(){if(window.__nonet)throw new Error('The Internet connection appears to be offline.');return window.__wx}}
class Alert{constructor(){this.a=[]}addAction(x){this.a.push(x)}addDestructiveAction(x){this.a.push(x)}addCancelAction(){}async presentAlert(){__log.push('ALERT '+this.title+': '+this.message);return 0}async presentSheet(){__log.push('MENU '+this.a.join(' | '));return window.__choice??-1}}
const node=()=>({kids:[],addText(t){const n={t};n.centerAlignText=()=>{};this.kids.push(n);return n},addImage(i){const n={img:i,applyFittingContentMode(){}};this.kids.push(n);return n},addSpacer(){},addStack(){const n=node();this.kids.push(n);return n},layoutVertically(){},addRefreshButton(t){this.kids.push({builtin:'BUILTIN'})},centerAlignContent(){},setPadding(){},...(window.__v17?{}:{setAction(t,o){this.action=o}})});
class ListWidget{constructor(){Object.assign(this,node())}async presentSmall(){__log.push('PREVIEW small')}async presentMedium(){__log.push('PREVIEW medium')}async presentLarge(){__log.push('PREVIEW large')}}
const Font=new Proxy({},{get:()=>()=>({})}),Pasteboard={copy(){}},Script={name:()=>'Hornet',setWidget(w){window.__w=w},complete(){window.__done=1}},Timer={schedule:(m,r,f)=>setTimeout(f,m)},Photos={fromLibrary:async()=>window.__photo};
class DateFormatter{useNoDateStyle(){}useShortTimeStyle(){}string(){return'3:00 PM'}}
window.__texts=()=>{const o=[],f=n=>{if(n.t)o.push(n.t);(n.kids||[]).forEach(f)};f(__w);return o};window.__pic=()=>{const i=__w.backgroundImage||(__w.kids.find(k=>k.img)||{}).img;return i?i.c.toDataURL():null};'''
src=open('Hornet.js').read().replace('Image.fromData','__ImageS.fromData')
def wx(shift=0,**o):
    t0=int(time.time())//3600*3600-6*3600-shift; n=18; base=dict(temperature_2m=18,apparent_temperature=18,precipitation=0,snowfall=0,snow_depth=0,weather_code=1,wind_gusts_10m=20,visibility=20000,is_day=1)
    h={k:[v]*n for k,v in base.items()}; h['time']=[t0+i*3600 for i in range(n)]
    for k,v in o.items():
        if isinstance(v,dict):
            for s,x in v.items(): h[k][6+s]=x
        else: h[k]=[v]*n
    return {'hourly':h}
ok=0
def check(name,c):
    global ok; print(('PASS ' if c else 'FAIL ')+name); ok+=not c
sheet=Image.new('RGB',(1480,2300),'white')
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':420,'height':850}); errs=[]; g.on('pageerror',lambda e:errs.append(str(e))); g.set_content('<body></body>'); g.evaluate('window.__fs={}')
    def run(cfg='{}',q='{}',w=None,flags='',act=None,param='null'):
        g.evaluate('()=>{document.body.innerHTML="";window.__done=0;window.__closers=[];window.__noloc=window.__nonet=window.__hang=0;window.__choice=undefined}'); g.evaluate('w=>{window.__wx=w}',w or wx()); 
        if flags: g.evaluate('()=>{'+flags+'}')
        g.evaluate('s=>{(0,eval)(s)}','(()=>{'+SH+f'const config={cfg},args={{queryParameters:{q},widgetParameter:{param}}};(async()=>{{{src}\n}})().catch(e=>{{window.__done="THROW "+e}})}})()')
        if act: act()
        g.wait_for_function('window.__done',timeout=40000); return g.evaluate('window.__done')
    W=lambda f:'{runsInWidget:true,widgetFamily:"%s"}'%f
    def pic(x,y):
        d=g.evaluate('__pic()'); open('test/out/p.png','wb').write(base64.b64decode(d.split(',')[1])); im=Image.open('test/out/p.png').convert('RGB'); sheet.paste(im,(x,y)); return im.size
    clear=lambda:g.evaluate('()=>{delete __fs["/d/hornet/weather.json"]}')
    run(W('medium')); check('widget before first open gives words, not a blank',any('Open Hornet once' in t for t in g.evaluate('__texts()')))
    def close(): g.wait_for_function('window.__closers.length>0'); g.wait_for_timeout(1600); g.evaluate('__closers.forEach(f=>f())')
    def save():
        f=g.frame_locator('iframe >> nth=0'); f.locator('#save:not([disabled])').wait_for(timeout=15000); g.screenshot(path='test/out/live.png'); f.locator('#bd button').nth(1).click(); f.locator('#skins button').nth(1).click(); f.locator('#save').click(); g.wait_for_timeout(300)
        f.locator('#bd button').nth(0).click(); f.locator('#skins button').nth(0).click(); f.locator('#save:not([disabled])').wait_for(timeout=5000); f.locator('#save').click(); g.wait_for_timeout(300); g.evaluate('__closers.forEach(f=>f())')
    clear(); r=run(q='{view:"1"}',w=wx(precipitation={4:1.2},wind_gusts_10m=52),act=save); check('open, save twice, close',r==1); check('page not touched before it is shown','TOO EARLY' not in g.evaluate('__log')); check('last save wins',json.loads(g.evaluate('__fs["/d/hornet/rider.json"]'))['sel']['body']==0)
    u=[x for x in g.evaluate('__log') if x.startswith('http')][0]; check('location rounded to 2 decimals','latitude=41.88&longitude=-87.63&' in u)
    check('18 pictures saved',g.evaluate('Object.keys(__fs).filter(k=>k.endsWith(".png")).length')==18)
    cases=[('prime',wx()),('good',wx(apparent_temperature=12,wind_gusts_10m=61)),('easy',wx(apparent_temperature=8,temperature_2m=9)),('night',wx(apparent_temperature=16,is_day=0)),('hold',wx(weather_code={-1:61,0:61},precipitation={0:1,1:1})),('snow',wx(weather_code=73,apparent_temperature=-6,temperature_2m=-1)),('rain',wx(weather_code=63,precipitation=2)),('dry no-go',wx(wind_gusts_10m=82))]
    for n,(name,w) in enumerate(cases):
        clear(); run(W('medium'),w=w); z=pic(n%2*740,n//2*355); check(f'medium {name} {z} within limit',z[0]*z[1]<=266256)
    for n,i in enumerate((1,4)): clear(); run(W('small'),w=cases[i][1]); z=pic(n*526,1425); check(f'small within limit {z}',z[0]*z[1]<=266256)
    for f in('large','accessoryRectangular','accessoryInline','accessoryCircular'): run(W(f)); print('    ',f,g.evaluate('__texts()'))
    run(W('medium'),param='"text"'); check('text-only fallback',g.evaluate('__pic()') is None and len(g.evaluate('__texts()'))==2)
    clear(); run(W('medium'),flags='__nonet=1'); check('offline with nothing saved says so',any('offline' in t for t in g.evaluate('__texts()')))
    clear(); run(W('small'),flags='__hang=1',w=wx()); check('location hangs: uses last place',g.evaluate('!!__pic()'))
    run(W('medium')); g.evaluate('()=>{const k="/d/hornet/weather.json",w=JSON.parse(__fs[k]);w.at-=2*3600000;__fs[k]=JSON.stringify(w)}'); run(W('large'),flags='__nonet=1'); t=g.evaluate('__texts()'); check('2 h old data still used, age shown',any('2.0 h ago' in x for x in t))
    g.evaluate('()=>{const k="/d/hornet/weather.json",w=JSON.parse(__fs[k]);w.at-=2*3600000;__fs[k]=JSON.stringify(w)}'); run(W('medium'),flags='__nonet=1'); check('4 h old data gives no verdict',g.evaluate('__texts()')[0]=='No ride verdict')
    clear(); run(flags='__choice=5'); clear(); run(W('accessoryInline')); check('Fahrenheit',any('64°F' in t for t in g.evaluate('__texts()'))); run(flags='__choice=5')
    B='()=>{const o=[],f=n=>{if(n.action||(n.url&&n!==__w&&n.size))o.push([n.action?n.action.id:n.url,n.size.width,!!n.backgroundColor,n.kids.map(k=>k.t||"").join("")]);(n.kids||[]).forEach(f)};f(__w);return o}'
    B='()=>{const o=[],f=n=>{if((n.action||(n.url&&n!==__w))&&n.size&&n.size.width===42)o.push([n.action?n.action.id:n.url,n.size.width,!!n.backgroundColor,n.kids.map(k=>k.t||"").join("")]);(n.kids||[]).forEach(f)};f(__w);return o}'
    for f in('small','medium','large'):
        run(W(f)); check(f'{f}: no link on the whole widget',not g.evaluate('__w.url')); b0=g.evaluate(B); check(f'{f} has one sized, filled refresh button {b0}',len(b0)==1 and b0[0][0]=='refresh' and b0[0][2])
    old='()=>{const k="/d/hornet/weather.json",w=JSON.parse(__fs[k]);w.at-=5*60000;__fs[k]=JSON.stringify(w)}'
    g.evaluate(old); run(W('medium'),w=wx(weather_code=63,precipitation=2)); check('tap after 5 min fetches a new forecast',len([x for x in g.evaluate('__log') if x.startswith('http')])==1)
    run(W('medium')); check('within 10 s no extra download',not [x for x in g.evaluate('__log') if x.startswith('http')])
    g.evaluate(old); t0=g.evaluate('__texts()'); run(W('medium'),flags='__nonet=1'); check('offline tap keeps the old time '+str(g.evaluate('__texts()')),bool(g.evaluate('!!__pic()')))
    run(W('medium'),param='"nobutton"'); check('nobutton removes it',g.evaluate(B)==[])
    run(W('medium'),param='"button2"'); check('button2 uses the built-in button',g.evaluate('JSON.stringify(__w.kids).includes("BUILTIN")')); g.evaluate('()=>{const k="/d/hornet/weather.json",w=JSON.parse(__fs[k]);w.at-=11000;__fs[k]=JSON.stringify(w)}'); run(W('medium'),flags='__hang=1'); u=g.evaluate('__log'); check('tap after 11 s fetches, using the recent place',len(u)==1)
    run(W('accessoryInline')); check('Lock Screen keeps its link',bool(g.evaluate('__w.url'))); check('no button on the Lock Screen',g.evaluate(B)==[])
    g.evaluate('window.__v17=1'); run(W('medium')); check('older Scriptable: opens the app',g.evaluate(B)[0][0].startswith('scriptable:')); g.evaluate('window.__v17=0')
    clear(); g.evaluate('()=>{delete __fs["/d/hornet/place.json"]}'); run(W('medium'),flags='__noloc=1'); check('location denied still offers a refresh',len(g.evaluate(B))==1); clear(); run(W('medium'))
    # approximate Home Screen view: picture, then the button at 6pt from the top right
    g.evaluate('''()=>{window.__comp=(fam)=>{const W=fam==='small'?164:349,H=164,k=3,L=W-48,c=document.createElement('canvas');c.width=W*k;c.height=H*k;const x=c.getContext('2d');x.scale(k,k);x.drawImage(__w.backgroundImage.c,0,0,W,H);const b=__w.kids[0].kids[0];x.globalAlpha=.88;x.fillStyle='#12151c';x.beginPath();x.roundRect(L,6,42,42,10);x.fill();x.globalAlpha=1;x.drawImage(b.kids[0].img.c,L+13.5,11,15,15);x.fillStyle='#fff';x.font='500 9px sans-serif';x.textAlign='center';x.fillText(b.kids[1].t,L+21,41);return c.toDataURL()}}''')
    comp=Image.new('RGB',(2130,1010),'white')
    for n,(f,i) in enumerate((('medium',0),('medium',1),('medium',7),('small',1),('small',4))):
        clear(); run(W(f),w=cases[i][1]); d=g.evaluate('f=>__comp(f)',f); open('test/out/p.png','wb').write(base64.b64decode(d.split(',')[1])); q=Image.open('test/out/p.png').convert('RGB'); comp.paste(q,[(0,0),(1060,0),(0,505),(1060,505),(1570,505)][n])
    comp.save('test/out/comp.png')
    im=base64.b64encode(open('test/out/bike.png','rb').read()).decode()
    g.evaluate('async b=>{const i=new Image();i.src="data:image/png;base64,"+b;await i.decode();const c=document.createElement("canvas");c.width=i.width;c.height=i.height;c.getContext("2d").drawImage(i,0,0);window.__photo={c,size:{width:c.width,height:c.height}}}',im)
    r=run(flags='__choice=4'); print('    ',r,g.evaluate('__log.filter(x=>!x.startsWith("http"))')); clear(); run(W('small'),w=cases[0][1]); pic(1052,1425); run(W('medium'),w=cases[0][1]); pic(0,1950); clear(); run(W('medium'),w=wx(snow_depth=.05,apparent_temperature=9)); pic(740,1950); check('own bike photo saved',g.evaluate('"/d/hornet/bike.json" in __fs'))
    check('no page errors '+str(errs[:2]),not errs)
sheet.save('test/out/sheet.png'); print('FAILED:',ok); sys.exit(bool(ok))
