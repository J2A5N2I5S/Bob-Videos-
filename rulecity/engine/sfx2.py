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
def ice():
    n=int(.6*SR); o=rng.standard_normal(n)*env(n,.001,.05)*.4
    for f in (2400,3150,4200,5300): o+=tone(f,.6)[:n]*env(n,.001,.12)*.18
    return o
def zap(): n=int(.35*SR); t=np.arange(n)/SR; return (rng.standard_normal(n)*.5+np.sign(np.sin(2*np.pi*80*t))*.4)*env(n,.002,.12)*(.6+.4*np.sign(np.sin(2*np.pi*30*t)))
def honk(): d=.32; t=np.arange(int(d*SR))/SR; return (tone(400,d,'sq')+tone(505,d,'sq'))*.5*np.minimum(1,t/.01)*np.minimum(1,(d-t)/.03)
def crash(): n=int(.9*SR); return rng.standard_normal(n)*env(n,.001,.2)*.8+np.sin(2*np.pi*np.cumsum(np.linspace(110,40,n))/SR)*env(n,.002,.15)
def charge(): d=.8; n=int(d*SR); t=np.arange(n)/SR; ph=np.cumsum(np.linspace(180,1300,n))/SR; return (2*(ph%1)-1)*.35*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.05)
def powerdown(): d=1.3; n=int(d*SR); t=np.arange(n)/SR; ph=np.cumsum(np.geomspace(700,50,n))/SR; return ((2*(ph%1)-1)*.3+np.sin(2*np.pi*ph*.5)*.4)*np.minimum(1,(d-t)/.1)
def heart(): n=int(.5*SR); o=np.zeros(n); m=int(.15*SR); b=np.sin(2*np.pi*np.cumsum(np.linspace(80,40,m))/SR)*env(m,.003,.05); o[:m]+=b; o[int(.2*SR):int(.2*SR)+m]+=b*.8; return o*1.2
F=dict(whoosh=whoosh,beep=beep,boing=boing,thud=thud,hit=hit,pop=pop,popup=popup,popdown=popdown,grow=grow,ding=ding)
F.update(ice=ice,zap=zap,honk=honk,crash=crash,charge=charge,powerdown=powerdown,heart=heart)
def whistle(): d=.7; n=int(d*SR); t=np.arange(n)/SR; f=np.where(t<.3,1700+t*2600,2480-(t-.3)*1800)+40*np.sin(2*np.pi*7*t); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.08)*.7
def rocket(): d=1.4; n=int(d*SR); x=rng.standard_normal(n); y=np.convolve(x,np.ones(12)/12,'same'); return y*2.2*np.minimum(1,np.arange(n)/SR/.05)*np.exp(-np.arange(n)/SR*1.2)
F.update(whistle=whistle,rocket=rocket)
def roar():
    d=1.3; n=int(d*SR); t=np.arange(n)/SR; x=rng.standard_normal(n); y=np.convolve(x,np.ones(40)/40,'same')*6
    f=np.where(t<.25,70+t*200,120-(t-.25)*40); g=np.sin(2*np.pi*np.cumsum(f)/SR)
    return (y*(.6+.4*np.sign(np.sin(2*np.pi*28*t)))*.7+g*.6)*np.minimum(1,t/.06)*np.minimum(1,(d-t)/.3)
F.update(roar=roar)
def hic():
    d=.22; n=int(d*SR); t=np.arange(n)/SR; f=np.where(t<.05,500+t*9000,950-(t-.05)*2500); return (np.sin(2*np.pi*np.cumsum(f)/SR)*.8+rng.standard_normal(n)*.15)*np.minimum(1,t/.004)*np.exp(-t*14)
def splashs(): n=int(.9*SR); x=rng.standard_normal(n); y=x-np.concatenate([[0],x[:-1]])*.6; return y*env(n,.003,.25)*.7
F.update(hic=hic,splash=splashs)
def clapS():
    n=int(.14*SR); o=np.zeros(n)
    for k,d in enumerate((0,.009,.018)):
        i=int(d*SR); m=n-i; x=rng.standard_normal(m); y=x-np.concatenate([[0],x[:-1]])*.9; o[i:]+=y*env(m,.0005,.012 if k<2 else .05)*(1 if k==2 else .6)
    return o*1.1
F.update(clap=clapS)
def bark(f0=520):
    d=.2; n=int(d*SR); t=np.arange(n)/SR; ph=np.cumsum(np.linspace(f0,f0*.5,n))/SR
    x=(2*(ph%1)-1)*.7+rng.standard_normal(n)*.25; x=np.convolve(x,np.ones(5)/5,'same')
    return x*np.minimum(1,t/.006)*np.exp(-t*12)*1.3
def barks(d):
    n=int(d*SR); o=np.zeros(n+int(.3*SR)); k=int(d*9)
    for i in range(k):
        s=bark(300+rng.random()*700); j=int(rng.random()*d*SR); o[j:j+len(s)]+=s*(.4+rng.random()*.6)
    return o[:n]*np.minimum(1,np.arange(n)/SR/.1)
F.update(bark=bark)
for c in C['cuts']: add(mix,c-.18,whoosh(),.18)
for e in C['events']:
    k,t,g=e[0],e[1],e[2]
    if k=='siren': add(mix,t,siren(e[3]),g)
    elif k=='grind': add(mix,t,grind(e[3]),g)
    elif k=='cheer': add(mix,t,cheer(e[3]),g)
    elif k=='flap': add(mix,t,flap(e[3]),g)
    elif k=='barks': add(mix,t,barks(e[3]),g)
    else: add(mix,t,F[k](),g)
w=np.stack([mus*.2+mix]*2,1); w=np.clip(w,-1,1)
with wave.open(f'{V}/sfx.wav','wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((w*32000).astype('<i2').tobytes())
print('ok')
