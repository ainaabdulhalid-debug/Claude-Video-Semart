"""Synthesises the original music bed (120 BPM) and SFX. No third-party samples."""
import numpy as np, wave, os
SR=48000; rng=np.random.default_rng(7)
D=os.path.join(os.path.dirname(__file__),'..','public','sfx'); os.makedirs(D,exist_ok=True)
T=lambda d:np.arange(int(d*SR))/SR
def save(n,x,peak=.9):
    x=np.asarray(x); x=x if x.ndim==2 else np.stack([x,x],1)
    x=x/np.abs(x).max()*peak; k=int(.004*SR); x[-k:]*=np.linspace(1,0,k)[:,None]
    with wave.open(f'{D}/{n}.wav','wb') as w:
        w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes())
def filt(x,lo,hi):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);g=1/(1+(lo/np.maximum(f,1))**6)/(1+(f/hi)**6)
    return np.fft.irfft(X*g,len(x))
noise=lambda d,lo,hi:filt(rng.normal(size=int(d*SR)),lo,hi)
def sweep(f0,f1,d,c=1.):
    t=T(d);f=f0*(f1/f0)**((t/d)**c);return np.sin(2*np.pi*np.cumsum(f)/SR)
# ---- SFX
t=T(.5);e=np.exp(-((t-.24)/.11)**2);a=noise(.5,300,2500);b=noise(.5,1800,9000);m=np.clip(t/.5,0,1)
w=(a*(1-m)*3+b*m)*e;save('whoosh',np.stack([w*(1-.6*m),w*(.4+.6*m)],1))
t=T(.12);save('pop',sweep(380,1100,.12)*np.exp(-t*38))
t=T(.05);save('click',noise(.05,1500,9000)*np.exp(-t*140)+.4*np.sin(2*np.pi*1900*t)*np.exp(-t*120))
t=T(1.2);save('ding',sum(g*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,g,k in[(1318.5,1,4),(1976,.6,5),(2637,.4,7),(3951,.15,10)]))
t=T(1.4);save('impact',sweep(150,38,1.4,.35)*np.exp(-t*4)*1.6+noise(1.4,60,5000)*np.exp(-t*14)*.7)
def riser(d):
    t=T(d);return (noise(d,700,9000)*(t/d)**2.5+.35*sweep(180,1400,d)*(t/d)**2)
save('riser',riser(1.2))
# receipt printer: short motor bursts
p=np.zeros(int(.9*SR))
for i in range(11):
    s=int(i*.075*SR);n=noise(.055,900,6000)*np.hanning(int(.055*SR))+.5*np.sign(np.sin(2*np.pi*230*T(.055)))*np.hanning(int(.055*SR));p[s:s+len(n)]+=n
save('printer',filt(p,300,7000))
t=T(1.5);k=np.zeros(len(t))
for o,f in((0,2093),(.08,2794)):
    s=int(o*SR);u=t[:len(t)-s];k[s:]+=(np.sin(2*np.pi*f*u)+.5*np.sin(2*np.pi*f*2.76*u))*np.exp(-u*5)
k[:int(.05*SR)]+=1.2*noise(.05,2000,9000)*np.exp(-T(.05)*60);save('kaching',k)
t=T(.04);save('tick',np.sin(2*np.pi*1500*t)*np.exp(-t*130))
# ---- MUSIC
def bed(n):
    global N,L,R,side
    N=int(n*SR);L=np.zeros(N+SR*3);R=L.copy();side=np.ones(len(L))
def add(x,at,g=1,pan=0):
    i=int(round(at*SR));j=min(len(L),i+len(x));x=x[:j-i];L[i:j]+=x*g*(1-max(pan,0));R[i:j]+=x*g*(1+min(pan,0))
kick=sweep(170,46,.32,.4)*np.exp(-T(.32)*11)
clap=noise(.22,900,7000)*np.exp(-T(.22)*22);clap[:int(.012*SR)]*=.4
hat=noise(.05,6500,15000)*np.exp(-T(.05)*75);oh=noise(.16,6000,14000)*np.exp(-T(.16)*20)
mf=lambda n:440*2**((n-69)/12)
def pluck(n,d=.45,k=8):
    t=T(d);f=mf(n);return sum(np.sin(2*np.pi*f*h*t)/h**1.3*np.exp(-t*k*(1+.5*h)) for h in range(1,7))
def bass(n,d):
    t=T(d);f=mf(n);x=np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)+.2*np.sin(6*np.pi*f*t);return x*np.minimum(1,t/.005)*np.minimum(1,(d-t)/.03)
def pad(ns,d):
    t=T(d);x=np.zeros(len(t))
    for n in ns:
        for dt in(-.06,.06):
            f=mf(n+dt);x+=sum(np.sin(2*np.pi*f*h*t+h)/h**1.6 for h in range(1,8))
    return x*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.08)
# D major: D A Bm G
CH=[((62,66,69),38),((61,64,69),33),((62,66,71),35),((62,67,71),31)]
B=.5
def music(name,length,drops):
    """drops: [(drop, end)]; each drop follows a 2.5s riser build, the last end is the final hit."""
    bed(length);bar=0
    for S,E_ in drops:
        a0=S-2.5
        add(riser(2.4),a0+.1,.10)
        for i in range(5): add(hat,a0+i*B,.25); add(pluck(74),a0+i*B,.10)
        tt=S
        while tt<E_-.01:
            (ch,bs)=CH[bar%4];bl=min(2.0,E_-tt)
            add(pad(ch,bl),tt,.030)
            for q in range(int(bl/B)):
                a=tt+q*B
                add(kick,a,.85);i=int(a*SR);n=int(.22*SR);side[i:i+n]=np.minimum(side[i:i+n],.35+.65*np.linspace(0,1,n))
                if q%2: add(clap,a,.30)
                add(hat,a,.16,-.2);add(oh,a+B/2,.14,.2)
                add(hat,a+B/4,.07,.3);add(hat,a+3*B/4,.07,-.3)
                add(bass(bs,.2),a+B/2,.30);add(bass(bs+(12 if q%2 else 0),.1),a+3*B/4,.22)
            pat=[0,None,1,2,None,1,2,None,0,None,2,1,None,2,1,None]
            for s,p in enumerate(pat):
                if p is not None and s*B/4<bl-.01: add(pluck(ch[p]+12),tt+s*B/4,.13,.35 if s%2 else -.35)
            if bar%2==1:
                for s,n in((0,81),(3,78),(6,76),(10,78),(12,74)):
                    if s*B/4<bl-.01: add(pluck(n,.7,4),tt+s*B/4,.12)
            tt+=2;bar+=1
    add(kick,E_,.9);add(sweep(150,38,1.4,.35)*np.exp(-T(1.4)*4),E_,.5);add(noise(2.5,3000,13000)*np.exp(-T(2.5)*2),E_,.12)
    add(pad((62,66,69,74),3.4)*np.exp(-T(3.4)*.9),E_,.06)
    for i,n in enumerate((74,78,81,86,90)): add(pluck(n,1.6,2.5),E_+i*.125,.15,(-.3,.3)[i%2])
    x=np.stack([L,R],1)[:N]*side[:N,None]**.6
    x=np.tanh(x*1.3);x[-SR//2:]*=np.linspace(1,0,SR//2)[:,None];save(name,x,.85)
music('music',30,[(2.5,26.5)])                 # Reel (30s)
music('music-recap',45,[(2.5,36),(38.5,40.5)]) # Recap (45s), breakdown under the countdown
