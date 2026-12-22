# Calm chiptune + in-key SFX, one 112.5 BPM grid counted from t=0 (one beat = 16 frames at 30 fps).
import numpy as np, wave
SR=48000; B=60/112.5; DUR=40*B; N=int(round(SR*DUR))
bus={k:np.zeros((N,2)) for k in('bass','lead','pad','drum','sfx')}
f=lambda m:440*2**((m-69)/12)
rng=np.random.default_rng(3)
def env(n,a=.006,d=.12,s=.55,r=.06):
    t=np.arange(n)/SR; e=np.where(t<a,t/a,np.where(t<a+d,1-(1-s)*(t-a)/d,s)); return e*np.clip((n/SR-t)/r,0,1)
def osc(kind,freq,n,duty=.5):
    ph=(np.arange(n)*freq/SR)%1
    return np.where(ph<duty,1.,-1.) if kind=='sq' else 4*np.abs(ph-.5)-1
def add(b,t,x,g,pan=0):
    i=int(round(t*SR)); x=x[:max(0,N-i)]; bus[b][i:i+len(x),0]+=x*g*(1-max(0,pan)); bus[b][i:i+len(x),1]+=x*g*(1+min(0,pan))
def note(b,t,m,dur,kind='sq',g=.1,duty=.5,pan=0,**e):
    n=int(dur*SR); add(b,t,osc(kind,f(m),n,duty)*env(n,**e),g,pan)
def lp(x,fc):
    a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); s=np.zeros(2)
    for i in range(len(x)): s=a*s+(1-a)*x[i]; y[i]=s
    return y
def kick(t,g=.42):
    n=int(.22*SR); tt=np.arange(n)/SR; fr=90*np.exp(-tt*30)+42; add('drum',t,np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-tt*13),g)
def brush(t,g=.05):
    n=int(.12*SR); x=rng.uniform(-1,1,n); x=np.convolve(x,np.ones(6)/6,'same'); add('drum',t,x*np.exp(-np.arange(n)/SR/.05),g)
def shaker(t,g=.012):
    n=int(.04*SR); x=np.diff(np.concatenate([[0],rng.uniform(-1,1,n)])); add('drum',t,x*np.exp(-np.arange(n)/SR/.01),g)
# hook (beats 0-5): soft pad on Am7, rain-like shaker, no drums
for m in(57,60,64,67): note('pad',0,m,5*B,'tri',.022,s=.9,a=.4,r=.3)
note('bass',0,45,5*B,'tri',.09,s=.8,a=.2,r=.3)
for i in range(20): shaker(i*B/4,.008)
# groove from beat 5: Cmaj7 Am7 Fmaj7 G6, one chord per bar
start=5*B; end=35*B
prog=[(48,[64,67,71]),(45,[60,64,67]),(41,[64,69,72]),(43,[62,67,71])]
mel=[[(0,76,1.5),(2,74,.5),(2.5,72,1.5)],[(0,72,1),(1,69,1),(2,67,2)],[(0,69,1),(1,72,1),(2,76,1.5),(3.5,74,.5)],[(0,74,2),(2,71,1),(3,74,1)]]
b=0
while start+b*4*B<end:
    t0=start+b*4*B; root,ch=prog[b%4]
    for k in range(4):
        t=t0+k*B
        if t>=end: break
        note('bass',t,root if k%2==0 else root+7,B*.9,'tri',.2,s=.7)
        if k in(0,2): kick(t)
        if k in(1,3) and b>=1: brush(t)
        for h in(0,.5): shaker(t+h*B)
        for j,m in enumerate(ch): note('pad',t+j*B/3,m,B/3*.9,'sq',.016,.25,pan=(j-1)*.3)   # rolling triplet arp
    if b>=1:
        for (o,m,d) in mel[b%4]:
            if t0+o*B<end: note('lead',t0+o*B,m,d*B*.92,'sq',.05,.5,pan=-.1,s=.5,r=.12)
    b+=1
# outro (beat 35): Cmaj9 held, a three-note sign-off
for m,g,k in[(36,.2,'tri'),(48,.12,'tri'),(64,.03,'sq'),(67,.03,'sq'),(71,.025,'sq'),(74,.02,'sq')]: note('pad' if k=='sq' else 'bass',end,m,DUR-end,k,g,.25,s=.6,a=.02,r=1.8)
for i,m in enumerate([79,76,72]): note('lead',end+(i+1)*B,m,B*.9,'sq',.045,.5,s=.5,r=.2)
kick(end,.38)
# SFX, in key, soft
for i in range(20): note('sfx',i*B/8,[81,84,88,86,91][i%5],.035,'sq',.012,.5,pan=.2)          # typing, one per letter
for i,m in enumerate([72,76,79,84]): note('sfx',4*B+i*B/4,m,B/4,'tri',.07)                    # level start into the reveal
note('sfx',15*B,79,.08,'tri',.08); note('sfx',15*B+B/4,84,.14,'tri',.07)                      # highlight on the card
for i,(a,c) in enumerate([(84,88),(81,84),(79,76),(72,69),(69,64)]):                           # verdict chimes, descending
    t=(19+2*i)*B; note('sfx',t,a,.09,'tri',.08); note('sfx',t+B/4,c,.18,'tri',.07)
for i,m in enumerate([72,74,76,79,81]): note('sfx',(30+i*.5)*B,m+12,.08,'tri',.06,pan=-.3+.15*i)  # riders appear
# mix
bus['lead']=lp(bus['lead'],2600); bus['pad']=lp(bus['pad'],2200); bus['sfx']=lp(bus['sfx'],5000)
mix=bus['bass']+bus['lead']+bus['pad']+bus['drum']*.9+bus['sfx']
d=int(3*B/4*SR); wet=np.zeros_like(mix); wet[d:]=mix[:-d]*.22; wet[2*d:]+=mix[:-2*d]*.08; mix=mix+lp(wet,1800)
mix=np.tanh(mix*1.1)/np.tanh(1.1); mix*=.89/np.max(np.abs(mix))
fade=int(.4*SR); mix[-fade:]*=np.linspace(1,0,fade)[:,None]
w=wave.open('music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes()); w.close(); print('ok',round(DUR,3))
