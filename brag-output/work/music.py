# Chiptune score + in-key SFX on one 150 BPM grid. Everything is counted from t=0.
import numpy as np, wave
SR=48000; BPM=150; B=60/BPM; DUR=20.8; N=int(SR*DUR)
L=np.zeros(N); R=np.zeros(N)
f=lambda m:440*2**((m-69)/12)
def env(n,a=.004,d=.08,s=.6,r=.05,hold=None):
    t=np.arange(n)/SR; hold=n/SR-r if hold is None else hold
    e=np.where(t<a,t/a,np.where(t<a+d,1-(1-s)*(t-a)/d,s)); e=e*np.clip((n/SR-t)/r,0,1); return e
def sq(freq,n,duty=.25): ph=(np.arange(n)*freq/SR)%1; return np.where(ph<duty,1.,-1.)
def tri(freq,n): ph=(np.arange(n)*freq/SR)%1; return 4*np.abs(ph-.5)-1
def add(t,sig,g=1,pan=0):
    i=int(round(t*SR)); sig=sig[:max(0,N-i)]; L[i:i+len(sig)]+=sig*g*(1-max(0,pan)); R[i:i+len(sig)]+=sig*g*(1+min(0,pan))
def note(t,m,dur,kind='sq',g=.1,duty=.25,pan=0,s=.6,r=.04):
    n=int(dur*SR); x=sq(f(m),n,duty) if kind=='sq' else tri(f(m),n); add(t,x*env(n,s=s,r=r),g,pan)
rng=np.random.default_rng(7)
def noise(t,dur,g,decay,hp=True):
    n=int(dur*SR); x=rng.uniform(-1,1,n)
    if hp: x=np.diff(np.concatenate([[0],x]))*.6
    add(t,x*np.exp(-np.arange(n)/SR/decay),g)
def kick(t,g=.5):
    n=int(.18*SR); tt=np.arange(n)/SR; fr=120*np.exp(-tt*28)+45; ph=2*np.pi*np.cumsum(fr)/SR; add(t,np.sin(ph)*np.exp(-tt*16),g)
def snare(t,g=.16): noise(t,.16,g,.045,hp=False); note(t,50,.06,'tri',g*.6)
def hat(t,g=.04): noise(t,.05,g,.012)
# --- hook (beats 0-4): A minor pulse, hats; tension
for i in range(10): note(i*B/2,45,B/2*.9,'tri',.22)
for i in range(20): hat(i*B/4,.018 if i%2 else .03)
kick(0,.45); kick(2*B,.35)
# --- groove from beat 5 (t=2.0): C G Am F, one chord per bar
start=5*B; prog=[(48,[60,64,67]),(43,[59,62,67]),(45,[60,64,69]),(41,[60,65,69])]
lead=[[72,None,76,79,None,76,72,None],[74,None,79,83,None,79,74,None],[76,None,72,69,None,72,76,79],[77,None,76,72,None,69,72,None]]
end=44*B  # outro starts
bars=int((end-start)/(4*B))+1
for b in range(bars):
    t0=start+b*4*B; root,ch=prog[b%4]
    for k in range(8):
        t=t0+k*B/2
        if t>=end: break
        note(t,root if k%2==0 else root+12,B/2*.85,'tri',.24)       # bass
        hat(t,.035 if k%2 else .05)
        if k%2==0: kick(t,.5) if k in(0,4) else snare(t)
        m=lead[b%4][k]
        if m and b>=1: note(t,m,B/2*.8,'sq',.055,.25,pan=-.15)          # lead enters bar 2
        note(t+B/4,ch[k%3]+12,B/4*.7,'sq',.022,.125,pan=.25)            # arp shimmer
# --- outro (beat 44 = 17.6s): big C chord, tag, fade
for m,g in [(48,.26),(60,.05),(64,.05),(67,.05),(72,.04)]:
    note(end,m,DUR-end,'tri' if m<55 else 'sq',g,.25,s=.55,r=1.6)
for i,m in enumerate([72,76,79,84]): note(end+i*B/2,m,B/2*.85,'sq',.05,.25,pan=-.1)
kick(end,.55); noise(end,.6,.05,.2)
# --- SFX, in key, under the music
for i in range(20):                                    # typing: one blip per letter, 32nd notes
    m=[69,72,76,74,81][i%5]; note(i*B/8,m+12,.03,'sq',.018,.5,pan=.2)
for i,m in enumerate([60,64,67,72,76,79,84,88]): note(start-B+i*B/8,m,B/8*.9,'sq',.03,.5)   # power-up into the reveal
noise(start,.35,.06,.12)                               # flash
note(15*B,79,.06,'sq',.03,.5); note(15*B+B/4,84,.08,'sq',.03,.5)   # card slides in
note(19*B,76,.05,"sq",.025,.5); note(19*B+.05,81,.07,'sq',.025,.5)   # highlight on the card (t~7.4)
coins=[(79,84),(76,81),(72,76),(64,60),(60,57)]
for i,(a,b2) in enumerate(coins): t=25*B+i*2*B; note(t,a,.06,'sq',.035,.5,pan=.1); note(t+.06,b2,.12,'sq',.035,.5,pan=.1)
for i,m in enumerate([84,86,88,91,93]): note(35*B+B+i*B/2,m,.07,'sq',.025,.5,pan=-.2+.1*i)  # skin pops
# --- mix: echo, gentle glue, normalise
d=int(3*B/4*SR)
for ch in (L,R): ch[d:]+=ch[:-d]*.18
mix=np.stack([L,R],1); mix=np.tanh(mix*1.2)/np.tanh(1.2); mix*=.89/np.max(np.abs(mix))
fade=int(.25*SR); mix[-fade:]*=np.linspace(1,0,fade)[:,None]
w=wave.open('music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes()); w.close(); print('ok',DUR)
