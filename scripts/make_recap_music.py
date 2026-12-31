"""Original music for the 45s recap, two styles, 120 BPM. Fully synthesised: no samples, no licence needed.
Bars run on a constant grid from 2.5s: drop 2.5s, breakdown under the quote 9-11.5s, lift 16.5s (WSA),
stop 36s (countdown), drop 38.5s, final hit 40.5s."""
import numpy as np, wave, os
SR=48000; B=.5; ST=B/4; LEN=45
D=os.path.join(os.path.dirname(__file__),'..','public','sfx')
T=lambda d:np.arange(int(d*SR))/SR
mf=lambda n:440*2**((n-69)/12)
rng=np.random.default_rng(11)
def filt(x,lo,hi):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4),len(x))
noise=lambda d,lo,hi:filt(rng.normal(size=int(d*SR)),lo,hi)
norm=lambda x:x/np.abs(x).max()
fade=lambda x,a=.004,r=.03:x*np.minimum(1,np.arange(len(x))/(a*SR))*np.minimum(1,np.arange(len(x))[::-1]/(r*SR))
def sweep(f0,f1,d,c=1.):
    t=T(d);f=f0*(f1/f0)**((t/d)**c);return np.sin(2*np.pi*np.cumsum(f)/SR)
# ---- instruments
kick=norm(sweep(190,48,.34,.35)*np.exp(-T(.34)*10)+.25*noise(.34,1500,8000)*np.exp(-T(.34)*160))
def clap_():
    x=np.zeros(int(.3*SR))
    for o in(0,.011,.023):
        s=int(o*SR);x[s:]+=(noise(.3,900,8000)*np.exp(-T(.3)*(26 if o>.02 else 130)))[:len(x)-s]
    return norm(x)
clap=clap_()
shaker=norm(noise(.07,5000,14000)*np.hanning(int(.07*SR)))
openh=norm(noise(.2,7000,15000)*np.exp(-T(.2)*18))
rim=norm(np.sin(2*np.pi*1750*T(.06))*np.exp(-T(.06)*90)+.5*noise(.06,1500,7000)*np.exp(-T(.06)*150))
conga=lambda f:norm(sweep(f*1.25,f,.22,.3)*np.exp(-T(.22)*17))
crash=norm(noise(2.2,3500,15000)*np.exp(-T(2.2)*2.2))
def string(n,d,bright=.5):
    """Karplus-Strong plucked string (guitar/ukulele)."""
    p=int(round(SR/mf(n)));N=int(d*SR);b=filt(rng.uniform(-1,1,p),60,2500+7000*bright)
    out=np.zeros(N);out[:p]=b[:N];k=p
    while k<N:
        m=min(p,N-k);prev=out[k-p:k-p+m];sh=np.concatenate([[out[k-p-1] if k>p else 0],prev[:-1]])
        out[k:k+m]=.996*(.5*prev+.5*sh);k+=m
    return fade(norm(out),.001,.05)
def marimba(n,d=.6):
    t=T(d);f=mf(n);return fade(np.sin(2*np.pi*f*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*3.93*f*t)*np.exp(-t*22)+.12*np.sin(2*np.pi*9.2*f*t)*np.exp(-t*50),.001)
def bell(n,d=.8):
    t=T(d);f=mf(n);return fade(np.sin(2*np.pi*f*t+1.6*np.exp(-t*9)*np.sin(2*np.pi*2*f*t))*np.exp(-t*6),.001)
def whistle(n,d):
    t=T(d);f=mf(n)*(1+.006*np.sin(2*np.pi*5.8*t)*np.minimum(1,t/.15))*(1-.05*np.exp(-t*45));ph=2*np.pi*np.cumsum(f)/SR
    return fade(np.sin(ph)+.10*np.sin(2*ph)+.03*filt(rng.normal(size=len(t)),1500,5000),.018,.05)
def voice(n,d,vow='oh',fall=0.):
    """Formant-shaped group vocal: six detuned voices."""
    F={'oh':((480,90,1),(850,110,.6),(2500,200,.18)),'hey':((520,100,1),(1850,160,.7),(2600,220,.35))}[vow]
    t=T(d);x=np.zeros(len(t))
    for _ in range(6):
        f=mf(n+rng.normal(0,.10))*2**(-fall*(t/d)**2/12)*(1+.004*np.sin(2*np.pi*rng.uniform(4.5,6)*t+rng.uniform(0,6)))
        ph=2*np.pi*np.cumsum(f)/SR+rng.uniform(0,6);x+=sum(np.sin(h*ph)/h for h in range(1,26))
    X=np.fft.rfft(x);fr=np.fft.rfftfreq(len(x),1/SR);g=sum(a*np.exp(-((fr-c)/(1.6*w))**2) for c,w,a in F)+.02
    return fade(norm(np.fft.irfft(X*g,len(x))),.012,.07)
def bass(n,d,log=False):
    t=T(d);f=mf(n)
    if log: ph=2*np.pi*np.cumsum(f*(1+.9*np.exp(-t*38)))/SR;return fade(np.tanh(2.2*np.sin(ph)*np.exp(-t*5)),.002,.04)
    return fade(np.tanh(1.6*(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)+.15*np.sin(6*np.pi*f*t))),.004,.03)
def pad(ns,d):
    t=T(d);x=np.zeros(len(t))
    for n in ns:
        for dt in(-.07,0,.07): x+=sum(np.sin(2*np.pi*mf(n+dt)*h*t+h*dt*50)/h**1.7 for h in range(1,7))
    return fade(norm(x),.08,.12)
def riser(d):
    t=T(d);return norm(noise(d,900,10000)*(t/d)**2.4+.3*sweep(220,1760,d)*(t/d)**2)
# ---- arrangement. Bm G D A; the hook is a 4-bar call, answered by "hey hey" in bar 4
CH=[((59,62,66),35),((59,62,67),31),((57,62,66),38),((57,61,64),33)]
HOOK=[[(0,78,2),(3,78,2),(6,81,3),(10,78,1),(12,76,3)],[(0,74,2),(3,74,2),(6,76,3),(10,74,1),(12,71,3)],
      [(0,78,2),(3,78,2),(6,81,3),(10,83,1),(12,81,3)],[(0,78,2),(3,76,2),(6,73,2),(8,76,3)]]
def make(style):
    N=(LEN+4)*SR;bus={k:np.zeros((N,2)) for k in('drum','music','send')};side=np.ones(N)
    def add(x,at,g,pan=0,b='music',send=0):
        i=int(round(at*SR));x=x[:N-i];lr=np.array([1-max(pan,0),1+min(pan,0)])
        bus[b][i:i+len(x)]+=x[:,None]*lr*g
        if send: bus['send'][i:i+len(x)]+=x[:,None]*lr*g*send
    pop=style=='pop';cache={}
    def c(fn,*a):
        k=(fn.__name__,)+a
        if k not in cache: cache[k]=fn(*a)
        return cache[k]
    def lead(n,at,d,g=1,high=False):
        if pop:
            add(c(whistle,n+12 if high else n,d),at,(.12 if high else .17)*g,.08,send=.35);add(c(bell,n,.8),at,.15*g,-.15,send=.3)
            add(c(voice,n-12,d),at,.15*g,0,send=.3)
        else:
            add(c(marimba,n),at,.34*g,-.12,send=.25);add(c(marimba,n-12),at+.012,.20*g,.2,send=.25)
            if high: add(c(whistle,n,d),at,.15*g,.1,send=.4)
            else: add(c(voice,n-12,d),at,.13*g,.1,send=.35)
    def drums(at,step,full):
        q=step%16
        if pop:
            if q%4==0:
                add(kick,at,.62,b='drum');i=int(at*SR);n=int(.2*SR);side[i:i+n]=np.minimum(side[i:i+n],.4+.6*np.linspace(0,1,n))
            if q in(4,12): add(clap,at,.42,b='drum',send=.12)
            if q in(7,15) and full: add(clap,at,.12,.3,b='drum')
            if q%4==2: add(openh,at,.12,.25,b='drum')
        else:
            if q in(0,4,8,12) and (full or q%8==0):
                add(kick,at,.56,b='drum');i=int(at*SR);n=int(.16*SR);side[i:i+n]=np.minimum(side[i:i+n],.5+.5*np.linspace(0,1,n))
            if q in(3,6,11,14): add(rim,at,.26,.2,b='drum',send=.15)
            if q in(4,12): add(clap,at,.30,b='drum',send=.12)
            if q in(7,10,15): add(conga({7:310,10:230,15:260}[q]),at,.24,-.3,b='drum',send=.1)
        add(shaker,at+(.018 if q%2 else 0),(.13 if q%4==2 else .07),-.25,b='drum')
    # intro: hook teased on plucks, claps in, riser into the drop
    for s,n in((0,78),(3,78),(6,81),(10,78),(12,76),(14,78),(16,81),(18,83)): add(marimba(n) if not pop else bell(n),s*ST,.16,send=.4)
    for q in range(1,5): add(clap,q*B,.20,b='drum',send=.2)
    add(riser(2.4),.08,.16)
    quiet=lambda t:9-.01<=t<11.5-.01
    for bar in range(19):                           # 2.5s .. 40.5s
        t0=2.5+bar*2;ch,bs=CH[bar%4]
        if t0>=36.4 and t0<38.4: continue           # countdown breakdown
        big=16.4<t0<20.4 or t0>=28.4
        end=36.0
        for s in range(16):
            at=t0+s*ST
            if t0<36 and at>=end-.001: break
            if quiet(at): continue
            drums(at,s,big or bar%4>1)
            # 3-3-2 bass
            if pop:
                if s in(0,3,6,10,12,14): add(c(bass,bs+(12 if s in(6,14) else 0),.2),at,.21)
            elif s in(0,3,6,10,14): add(c(bass,bs+(12 if s==10 else 0),.34,True),at,.23)
            # strummed off-beat strings
            if s in((2,6,10,14) if pop else (3,6,10,13)):
                for k,n in enumerate(ch): add(c(string,n+12,.5),at+k*.009,.12,(-.35,0,.35)[k],send=.12)
        if quiet(t0) or quiet(t0+1.9) or quiet(t0+.6):   # soft chords under the quote
            add(pad([n+12 for n in ch],2),t0,.05,send=.3)
        else: add(pad(ch,min(2,end-t0) if t0<36 else 2),t0,.055 if not big else .075,send=.2)
        for s,n,l in HOOK[bar%4]:
            at=t0+s*ST
            if quiet(at) or (t0<36 and at>=end-.01): continue
            lead(n,at,l*ST+.05,1,high=big)
            if big: add(c(bell,n+12,.8),at,.05,.3,send=.4)
        if bar%4==3 or bar==18:
            for s in(12,14):
                at=t0+s*ST
                if not quiet(at) and at<end or t0>38: add(c(voice,66,.26,'hey',5.),at,.30,0,send=.35)
        if any(abs(t0-x)<.01 for x in(2.5,12.5,16.5,28.5,38.5)): add(crash,t0,.20,b='drum',send=.1)
    # fill back in after the quote, build under the countdown
    for i in range(8): add(clap,11.5+i*ST,.10+.035*i,(-.2,.2)[i%2],b='drum')
    add(pad([n+12 for n in CH[3][0]],2.4),36.05,.06,send=.4);add(riser(2.4),36.08,.20)
    for i in range(16): add(clap,37.5+i*ST/2,.05+.02*i,b='drum')
    # final hit and tail
    add(kick,40.5,.9,b='drum');add(crash,40.5,.30,b='drum',send=.3);add(sweep(150,38,1.4,.35)*np.exp(-T(1.4)*4),40.5,.45)
    add(pad((62,66,69,74),3.6)*np.exp(-T(3.6)*.8),40.5,.13,send=.5);add(voice(66,.35,'hey',5.),40.5,.22,send=.5)
    for i,n in enumerate((74,78,81,86)): add(bell(n) if pop else marimba(n),40.5+i*ST,.17,(-.3,.3)[i%2],send=.6)
    # reverb: convolution with a decaying stereo noise tail
    n=int(1.3*SR);M=N+n;wet=np.zeros((N,2))
    for k in(0,1):
        ir=noise(1.3,250,6500)*np.exp(-T(1.3)*4.8);ir/=np.sqrt((ir**2).sum())
        wet[:,k]=np.fft.irfft(np.fft.rfft(bus['send'][:,k],M)*np.fft.rfft(ir,M),M)[:N]
    x=(bus['drum']+(bus['music']+wet*.9)*side[:,None])[:LEN*SR]
    x=np.tanh(x*1.25);x[-SR//2:]*=np.linspace(1,0,SR//2)[:,None]
    return x/np.abs(x).max()*.85
for name in('pop','afro'):
    x=make(name)
    with wave.open(f'{D}/music-recap-{name}.wav','wb') as w:
        w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes())
    print(name,'ok')
