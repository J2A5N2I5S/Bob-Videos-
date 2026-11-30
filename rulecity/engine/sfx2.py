# usage: python3 sfx2.py <vid>   reads <vid>/sfx.json, writes <vid>/sfx.wav
# sfx.json: {"dur":67.6,"music":[[t0,t1,gain],...],"cuts":[...],"events":[["boing",t,gain],...]}
import numpy as np, wave, json, sys
V=sys.argv[1]; C=json.load(open(f'{V}/sfx.json'))
SR=44100; N=int(SR*C['dur']); mix=np.zeros(N); mus=np.zeros(N); rng=np.random.default_rng(3)
def add(buf,t,sig,g=1.0):
    i=int(t*SR); j=min(N,i+len(sig))
    if j>i and i>=0: buf[i:j]+=sig[:j-i]*g
def env(n,a=.005,r=.1): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/r)
def tone(f,d,typ='sin'):
    t=np.arange(int(d*SR))/SR; ph=2*np.pi*np.cumsum(np.broadcast_to(f,t.shape))/SR
    return np.sin(ph) if typ=='sin' else np.sign(np.sin(ph))*.5
bpm=C.get('bpm',128); beat=60/bpm
kick=lambda: np.sin(2*np.pi*np.cumsum(np.linspace(150,45,int(.25*SR)))/SR)*env(int(.25*SR),.002,.08)
hat=lambda: rng.standard_normal(int(.05*SR))*env(int(.05*SR),.001,.012)
bass=C.get('bass',[43.65,43.65,55,49]); lead=C.get('lead',[349.2,440,523.3,440,392,440,349.2,293.7])
def music(t0,t1,g=1):
    t=t0;k=0
    while t<t1:
        add(mus,t,kick(),.9*g); add(mus,t+beat/2,hat(),.25*g)
        if k%2==1: add(mus,t,rng.standard_normal(int(.12*SR))*env(int(.12*SR),.001,.04),.35*g)
        add(mus,t,tone(bass[(k//4)%4]*2,beat*.9,'sq')*env(int(beat*.9*SR),.005,.25),.22*g)
        add(mus,t+beat/2,tone(lead[k%8],beat*.45)*env(int(beat*.45*SR),.005,.12),.10*g)
        t+=beat;k+=1
for a,b,g in C['music']: music(a,b,g)
def whoosh(d=.35,up=True):
    n=int(d*SR); x=rng.standard_normal(n); out=np.zeros(n); y=0
    for i in range(n): a=.02+.25*(i/n if up else 1-i/n); y+=a*(x[i]-y); out[i]=y
    return out*np.sin(np.linspace(0,np.pi,n))*3
def beep(f=1800,d=.12): return tone(f,d,'sq')*env(int(d*SR),.002,.2)
def boing(): t=np.arange(int(.4*SR))/SR; return np.sin(2*np.pi*np.cumsum(220+400*t*np.exp(-t*3)+30*np.sin(t*60))/SR)*np.exp(-t*6)
def thud(): n=int(.3*SR); return np.sin(2*np.pi*np.cumsum(np.linspace(90,35,n))/SR)*env(n,.002,.1)*1.5+rng.standard_normal(n)*env(n,.001,.03)*.5
def hit(): n=int(.8*SR); return np.sin(2*np.pi*np.cumsum(np.linspace(120,40,n))/SR)*env(n,.003,.35)*1.4+rng.standard_normal(n)*env(n,.002,.08)*.6
def pop(): n=int(.15*SR); return rng.standard_normal(n)*env(n,.001,.03)
def popup(): n=int(.18*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(np.linspace(300,1400,n))/SR)*env(n,.002,.06)
def popdown(): n=int(.25*SR); return np.sin(2*np.pi*np.cumsum(np.linspace(1200,250,n))/SR)*env(n,.002,.08)
def grow(): n=int(.5*SR); return np.sin(2*np.pi*np.cumsum(np.linspace(150,900,n))/SR)*np.sin(np.linspace(0,np.pi,n))*.8
def siren(d): t=np.arange(int(d*SR))/SR; f=750+200*np.sign(np.sin(2*np.pi*t*1.6)); return tone(f,d)*.5*np.minimum(1,t/.3)
def grind(d): n=int(d*SR); return rng.standard_normal(n)*.5*(1+.5*np.sin(np.arange(n)/SR*80))
def ding(): n=int(1.0*SR); return (tone(1320,1.0)+.5*tone(1980,1.0))*env(n,.002,.3)
def cheer(d): n=int(d*SR); x=rng.standard_normal(n); y=np.convolve(x,np.ones(30)/30,'same'); return y*np.minimum(1,np.arange(n)/SR/.3)*3
def flap(d): n=int(d*SR); t=np.arange(n)/SR; return rng.standard_normal(n)*(np.sin(t*2*np.pi*11)>0)*.4
F=dict(whoosh=whoosh,beep=beep,boing=boing,thud=thud,hit=hit,pop=pop,popup=popup,popdown=popdown,grow=grow,ding=ding)
for c in C['cuts']: add(mix,c-.18,whoosh(),.18)
for e in C['events']:
    k,t,g=e[0],e[1],e[2]
    if k=='siren': add(mix,t,siren(e[3]),g)
    elif k=='grind': add(mix,t,grind(e[3]),g)
    elif k=='cheer': add(mix,t,cheer(e[3]),g)
    elif k=='flap': add(mix,t,flap(e[3]),g)
    else: add(mix,t,F[k](),g)
w=np.stack([mus*.2+mix]*2,1); w=np.clip(w,-1,1)
with wave.open(f'{V}/sfx.wav','wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((w*32000).astype('<i2').tobytes())
print('ok')
