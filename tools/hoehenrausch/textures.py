import numpy as np, os
from PIL import Image
S='/tmp/claude-0/s/027703919348/scratchpad/npmx/aframe-enviropacks/package/asset/'
R='/home/user/pc-game-launcher-ultimate/web/public/'
O=R+'hoehenrausch/t/'; os.makedirs(O,exist_ok=True); N=1024
def save(n,c,nr): # colour; normal xy in RG, roughness in B
    c.convert('RGB').resize((N,N),Image.LANCZOS).save(O+n+'_c.webp',quality=84); nr.convert('RGB').save(O+n+'_n.webp',quality=90)
def pack(n,d,col,nor,rough=None,rv=.85,gain=1.0):
    c=Image.open(d+col); nn=np.asarray(Image.open(d+nor).convert('RGB').resize((N,N),Image.LANCZOS)).copy()
    if rough: nn[:,:,2]=np.asarray(Image.open(d+rough).convert('L').resize((N,N),Image.LANCZOS))
    else: nn[:,:,2]=int(rv*255)
    if gain!=1: c=Image.fromarray((np.clip(np.asarray(c.convert('RGB'))/255.*gain,0,1)*255).astype('uint8'))
    save(n,c,Image.fromarray(nn))
import glob
def find(d,*k):
    for k1 in k:
        for f in sorted(os.listdir(S+d)):
            if k1.lower() in f.lower(): return f
for n,d in dict(rock='rock_05_2k_jpg',mossrock='mossy_rock_2k_jpg',grassrock='aerial_grass_rock_2k_jpg',sandrock='sandstone_cracks_2k_jpg',bark='bark_brown_02_2k_jpg',planks='brown_planks_04_2k_jpg',forest='forrest_ground_03_2k_jpg',snow='Snow004_2K-JPG',metal='Metal035_2K-JPG',steel='Metal009_2K-JPG',wood='Wood027_2K-JPG',fabric='Fabric026_2K-JPG').items():
    pack(n,S+d+'/',find(d,'diff','color'),find(d,'nor_','normal'),find(d,'rough'))
for n,m,rv in (('sand','sand',.95),('concrete','concrete',.85),('grass','grass',.9),('gravel','gravel',.9),('brick','brick',.9)):
    pack(n,R+'nullpegel/',m+'_c.webp',m+'_n.webp',None,rv)
# --- own patterns, all tileable (periodic noise from spectra)
rng=np.random.default_rng(7)
fx=np.fft.fftfreq(N)*N; FX,FY=np.meshgrid(fx,fx); FR=np.hypot(FX,FY)+1e-6
def noise(b=2.0,lo=2,hi=400,ax=1,ay=1):
    f=np.hypot(FX*ax,FY*ay)+1e-6; a=np.where((f>=lo)&(f<=hi),f**(-b/1.0),0); z=np.fft.ifft2(np.fft.fft2(rng.normal(size=(N,N)))*a).real; z-=z.min(); return z/z.max()
def cells(k,j=.9): # periodic worley: F1,F2,id
    P=(np.stack(np.meshgrid(np.arange(k),np.arange(k)),-1).reshape(-1,2)+.5+(rng.random((k*k,2))-.5)*j)/k
    y,x=np.mgrid[0:N,0:N]/N; F1=np.full((N,N),9.);F2=F1.copy();I=np.zeros((N,N),int)
    for i,(a,b) in enumerate(P):
        dx=abs(x-a);dy=abs(y-b);d=np.hypot(np.minimum(dx,1-dx),np.minimum(dy,1-dy))*k
        m=d<F1; F2=np.where(m,F1,np.minimum(F2,d)); I=np.where(m,i,I); F1=np.where(m,d,F1)
    return F1,F2,I
def nor(h,s,r):
    dx=(np.roll(h,1,1)-np.roll(h,-1,1))*s; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*s; l=np.sqrt(dx*dx+dy*dy+1)
    return Image.fromarray((np.clip(np.stack([dx/l*.5+.5,dy/l*.5+.5,np.broadcast_to(r,h.shape)],-1),0,1)*255).astype('uint8'))
def ramp(t,cs): 
    cs=np.array(cs,float)/255; t=np.clip(t,0,1)*(len(cs)-1); i=np.minimum(t.astype(int),len(cs)-2); f=(t-i)[...,None]; return cs[i]*(1-f)+cs[i+1]*f
def mk(n,c,h,s,r): save(n,Image.fromarray((np.clip(c,0,1)*255).astype('uint8')),nor(h,s,r))
st=lambda x,a,b: np.clip((x-a)/(b-a),0,1)
a,b,i=cells(7); n1=noise(1.7); n2=noise(1.2,8); e=st(b-a,0,.09)
mk('ice',ramp(n1*.7+.3*e*n2,[(70,130,165),(120,180,205),(175,218,232),(225,242,248)])*(.75+.25*e)[...,None]+.12*(1-e)[...,None],n1*.7+e*.25+n2*.1,7,.12+.25*n2)
a,b,i=cells(9); e=st(b-a,.02,.16); n1=noise(1.5);n2=noise(1.0,16)
mk('basalt',ramp(n1*.6+n2*.4,[(26,24,26),(48,45,47),(74,69,68)])*(.35+.65*e)[...,None],e*.6+n1*.6+n2*.25,9,.7+.25*n2)
a,b,i=cells(5,1); w=noise(1.4,3)*.35; e=st(b-a+w-.17,0,.2); n2=noise(1.1,10)
g=(1-e)**2.2; mk('lava',ramp(n2,[(20,15,14),(52,40,36)])*e[...,None]+ramp(g,[(20,4,0),(190,35,0),(255,130,10),(255,225,120)])*(1-e)[...,None]*1.2,e+n2*.3,8,.55+.35*e)
n1=noise(1.9);n2=noise(1.0,20);p=noise(.4,30,220);pit=st(p,.70,.85)
mk('cake',ramp(n1*.5+n2*.5,[(168,96,44),(205,138,74),(228,176,112)])*(1-.45*pit)[...,None],n2*.4-pit*.6,6,np.full((N,N),.85))
mk('pancake',ramp(np.clip(n1*1.4-.2,0,1)*.8+n2*.2,[(236,196,122),(214,150,70),(158,88,34),(120,62,24)]),n1*.5+n2*.2,4,.6+.2*n2)
mk('cream',ramp(n1,[(248,236,222),(255,250,242)]),n1*.6+noise(2.2,2,30)*.8,7,.38+.1*n2)
mk('choco',ramp(n1*.7+n2*.3,[(48,24,14),(74,38,22),(98,54,32)]),n1*.5+n2*.12,5,.32+.2*n2)
y,x=np.mgrid[0:N,0:N]/N; gr=np.minimum(st(abs((x*4)%1-.5),.36,.44)*-1+1,st(abs((y*4)%1-.5),.36,.44)*-1+1)
mk('waffle',ramp(1-(gr*.55+n1*.25+n2*.2),[(222,164,88),(196,128,56),(140,78,30)])[:, :]*(1-.25*gr)[...,None],-gr*2.5+n2*.3,6,.6+.2*n2)
a,b,i=cells(6,1); f=(i*0.618)%1; e=st(b-a,0,.05)
mk('crystal',ramp(f*.6+n1*.4,[(70,40,150),(110,70,210),(120,150,240),(190,225,255)])*(.7+.3*e)[...,None],f*1.2+e*.2,3,.08+.12*n2)
a,b,i=cells(5,1);a2,b2,i=cells(13,1);cr=lambda a,r:np.where(a<r,-(1-(a/r)**2)*.8,np.exp(-((a-r)/.07)**2)*.35)
h=cr(a,.34)+.45*cr(a2,.3)+noise(1.6)*.8; h=(h-h.min())/(h.max()-h.min()); mk('moon',ramp(h*.7+.3*n2,[(74,72,74),(128,124,122),(176,171,166)]),h,14,np.full((N,N),.95))
v=noise(1.6,2,300); mk('rust',ramp(np.clip(v*1.5-.25,0,1),[(92,40,20),(142,68,32),(120,62,38),(66,42,34)])*(.75+.4*n2)[...,None],v*.3+n2*.35,6,.65+.3*n2)
cor=np.sin(x*2*np.pi*16)*.5+.5; mk('corrugated',(np.array([.86,.86,.86])*(.62+.38*cor)[...,None])*(1-.55*st(noise(1.5),.62,.8)[...,None]*np.array([.35,.75,.95])),cor*3,4,.45+.35*n2)
mk('paint',ramp(n1,[(225,225,225),(250,250,250)])*(1-.5*st(noise(1.3,4),.7,.8)[...,None]*np.array([.3,.6,.8])),n1*.2+n2*.05,3,.4+.2*n2)
mk('moss',ramp(noise(1.2,4)*.6+n2*.4,[(28,40,12),(62,84,24),(104,124,44)]),noise(1.0,20)*.8+noise(1.8)*.8,10,np.full((N,N),.95))
mk('ash',ramp(noise(1.3,3),[(38,35,36),(70,66,66),(98,92,90)]),n2*.4+noise(1.4)*.5,5,np.full((N,N),.95))
