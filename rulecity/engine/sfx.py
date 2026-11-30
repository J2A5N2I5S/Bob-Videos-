import numpy as np, wave, subprocess
import json,sys
EN=len(sys.argv)>1
A=json.load(open('warp_en.json')) if EN else [(0,0),(60.6,60.6)]
def W(t):
    for i in range(1,len(A)):
        (e0,d0),(e1,d1)=A[i-1],A[i]
        if t<=d1 or i==len(A)-1: return e0+(t-d0)*(e1-e0)/(d1-d0)
SR=44100; DUR=W(60.6); N=int(SR*DUR)
mix=np.zeros(N); mus=np.zeros(N)
rng=np.random.default_rng(3)
def add(buf,t,sig,g=1.0,raw=False):
    if not raw: t=W(t)
    i=int(t*SR); j=min(N,i+len(sig))
    if j>i: buf[i:j]+=sig[:j-i]*g
def env(n,a=.005,r=.1):
    t=np.arange(n)/SR; e=np.minimum(1,t/a)*np.exp(-t/r); return e
def tone(f,d,typ='sin'):
    t=np.arange(int(d*SR))/SR; ph=2*np.pi*np.cumsum(np.broadcast_to(f,t.shape))/SR
    return np.sin(ph) if typ=='sin' else np.sign(np.sin(ph))*.5
# --- music: 128 bpm bouncy loop
bpm=128; beat=60/bpm
kick=lambda: np.sin(2*np.pi*np.cumsum(np.linspace(150,45,int(.25*SR)))/SR)*env(int(.25*SR),.002,.08)
hat=lambda: rng.standard_normal(int(.05*SR))*env(int(.05*SR),.001,.012)
bass_notes=[43.65,43.65,55,49]  # F1 F1 A1 G1-ish
lead=[349.2,440,523.3,440,392,440,349.2,293.7]
def music(t0,t1,g=1):
    t=W(t0); t1=W(t1); k=0
    while t<t1:
        add(mus,t,kick(),.9*g,raw=True)
        add(mus,t+beat/2,hat(),.25*g,raw=True)
        if k%2==1: add(mus,t,rng.standard_normal(int(.12*SR))*env(int(.12*SR),.001,.04),.35*g,raw=True)
        bn=bass_notes[(k//4)%4]
        add(mus,t,tone(bn*2,beat*.9,'sq')*env(int(beat*.9*SR),.005,.25),.22*g,raw=True)
        n=lead[k%8]; add(mus,t+beat/2,tone(n,beat*.45)*env(int(beat*.45*SR),.005,.12),.10*g,raw=True)
        t+=beat; k+=1
music(0,17.5,1); music(17.5,19.7,.35); music(19.7,40.7,1.1); music(52.72,60.6,1)
# --- sfx
def whoosh(d=.35,up=True):
    n=int(d*SR); x=rng.standard_normal(n); 
    # simple moving lowpass sweep
    out=np.zeros(n); y=0
    for i in range(n):
        a=.02+.25*(i/n if up else 1-i/n); y+=a*(x[i]-y); out[i]=y
    return out*np.sin(np.linspace(0,np.pi,n))*3
def beep(f=1800,d=.12): return tone(f,d,'sq')*env(int(d*SR),.002,.2)
def boing(): t=np.arange(int(.4*SR))/SR; return np.sin(2*np.pi*np.cumsum(220+400*t*np.exp(-t*3)+30*np.sin(t*60))/SR)*np.exp(-t*6)
def thud(): return np.sin(2*np.pi*np.cumsum(np.linspace(90,35,int(.3*SR)))/SR)*env(int(.3*SR),.002,.1)*1.5 + rng.standard_normal(int(.3*SR))*env(int(.3*SR),.001,.03)*.5
def hit(): return np.sin(2*np.pi*np.cumsum(np.linspace(120,40,int(.8*SR)))/SR)*env(int(.8*SR),.003,.35)*1.4 + rng.standard_normal(int(.8*SR))*env(int(.8*SR),.002,.08)*.6
def pop(): return rng.standard_normal(int(.15*SR))*env(int(.15*SR),.001,.03)
def siren(d):
    t=np.arange(int(d*SR))/SR; f=750+200*np.sign(np.sin(2*np.pi*t*1.6)); return tone(f,d)*.5*np.minimum(1,t/.3)
cuts=[6.84,9.84,13.68,19.76,22.51,28.88,33.96,35.44,36.92]
for c in cuts: add(mix,c-.18,whoosh(),.18)
for s,d in [(26.56,.0),(26.76,.0),(26.96,.0),(47.84,0),(48.04,0),(51.12,0),(51.32,0)]: add(mix,s,beep(),.22)
add(mix,23.55,thud(),.5); add(mix,27.2,hit(),.6); add(mix,51.84,hit(),.6)
for b in [34.15,34.6,39.84]: add(mix,b,boing(),.35)
add(mix,36.06,pop(),.5); add(mix,36.1,whoosh(.5,False),.3); 
add(mix,40.9,thud(),.6); add(mix,32.7,siren(7.9)*np.linspace(.6,1,int(7.9*SR)),.06)
for r in np.arange(20.0,22.4,.48): add(mix,r,boing(),.12)
w=np.stack([mus*.22+mix]*2,1); w=np.clip(w,-1,1)
with wave.open('sfx_en.wav' if EN else 'sfx.wav','wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((w*32000).astype('<i2').tobytes())
print('ok')
