"""Strand groom -> game hair: fit to a head, gather strands into wide locks, bake each lock into its own piece of texture.
python bake.py <strands.npz> <figure.glb> <out prefix> [key=value ...]"""
import sys,json,struct,numpy as np
from scipy.spatial import cKDTree
from scipy.cluster.vq import kmeans2
from scipy.ndimage import gaussian_filter,map_coordinates
from PIL import Image
opt=dict(cards=512,W=64,H=128,seg=10,kids=3,rad=.00016,seed=3,minlen=.018,scale='1,1,1',by='kmeans',mirror=0,trim=1.,wide=1.,lift=0.,jit=.0011,style='',n=11000,ear=1.)
src,glb,out=sys.argv[1:4]
for a in sys.argv[4:]:
    k,v=a.split('=');opt[k]=type(opt[k])(v) if not isinstance(opt[k],str) else v
O=type('O',(),opt);rng=np.random.default_rng(O.seed);nrm=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def load(p):
    b=open(p,'rb').read();jl=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+jl]);B=b[28+jl:];T={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];d=np.dtype(T[a['componentType']]);n=C[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0) or d.itemsize*n
        r=np.ndarray((a['count'],n),d,B,o,(st,d.itemsize)).copy();return r/ (255. if d==np.uint8 else 65535.) if a.get('normalized') else r
    global BEARD,MOUTH;BEARD=MOUTH=None;S=j['skins'][0];names=[j['nodes'][n]['name'] for n in S['joints']];ib=acc(S['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);P=[];N=[];F=[];Wt=[];o=0;skin=None
    for m in j['meshes']:
        for q in m['primitives']:
            nm=j['materials'][q['material']]['name']
            if 'eard' in nm and BEARD is None:BEARD=acc(q['attributes']['POSITION'])[np.unique(acc(q['indices']))]
            if nm=='Mouth':MOUTH=acc(q['attributes']['POSITION'])[np.unique(acc(q['indices']))]
            if 'air' in nm or 'eard' in nm or 'JOINTS_0' not in q['attributes']:continue
            a=q['attributes'];p=acc(a['POSITION']);J=acc(a['JOINTS_0']).astype(int);w=acc(a['WEIGHTS_0']);h=(w*np.isin(J,[names.index('Head')]+([names.index('Jaw')] if 'Jaw' in names else []))).sum(1)
            if nm=='Skin':skin=(o,o+len(p))
            P.append(p);N.append(acc(a['NORMAL']));F.append(acc(q['indices']).astype(int).reshape(-1,3)+o);Wt.append(h);o+=len(p)
    return np.vstack(P),np.vstack(N),np.vstack(F).astype(int),np.concatenate(Wt),skin,ib[names.index('Head')]
V,VN,F,HW,sk,IB=load(glb)
def surf(F,n):
    a=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1);f=F[rng.choice(len(F),n,p=a/a.sum())];u=rng.random((n,2));u[u.sum(1)>1]=1-u[u.sum(1)>1];w=np.c_[1-u.sum(1),u][:,:,None]
    return (V[f]*w).sum(1),nrm((VN[f]*w).sum(1))
top=V[sk[0]:sk[1]][HW[sk[0]:sk[1]]>.5];ymax=top[:,1].max();near=F[(V[F][:,:,1].min(1)>ymax-.62)];isskin=(near[:,0]>=sk[0])&(near[:,0]<sk[1]);headF=near[isskin&(HW[near].min(1)>.5)]
_x=np.abs(top[:,0]-(top[:,0].min()+top[:,0].max())/2);_m=(top[:,0].min()+top[:,0].max())/2;_e=top[_x>_x.max()-.006].mean(0);_c=V[headF].mean(1);earF=(np.abs(_c[:,0]-_m)>_x.max()-.021)&(np.abs(_c[:,1]-_e[1])<.04)&(np.abs(_c[:,2]-_e[2])<.026)
if O.style:headF=headF[~earF]
dp,dn=surf(np.vstack([near[~isskin],headF]) if O.style else near,120000);hp,hn=surf(headF,60000);Dt=cKDTree(dp);Ht=cKDTree(hp)
c0=(top.min(0)+top.max(0))/2
D=np.load(src);P=D['P'].astype(float)
if 'hv' in D:   # other head: affine fit, then keep every point at its old distance from the skin
    hv,hN=D['hv'].astype(float),D['hn'].astype(float);t=hv[:,1].max();sel=hv[:,1]>t-2.35;s=(top[:,1].max()-top[:,1].min())/2.55
    X=hv[sel][::2];H_=hp[::20];A=np.eye(3)*s;b=np.array([c0[0],ymax,hp[:,2].max()])-np.array([0,t*s,X[:,2].max()*s])
    for it in range(25):
        Y=X@A.T+b;d,i=cKDTree(Y).query(H_);k=d<np.quantile(d,.8);M=np.c_[X[i[k]],np.ones(k.sum())];R=np.linalg.lstsq(M,H_[k],rcond=None)[0].T;A=R[:,:3];b=R[:,3]
    print('fit err mm',round(float(np.median(d))*1000,2),'scale',np.round(np.diag(A),4))
    P=P@A.T+b;sv=hv@A.T+b;sn=nrm(hN@np.linalg.inv(A));St=cKDTree(sv);q=P.reshape(-1,3);sc=np.array([float(x) for x in O.scale.split(',')])
    d,i=St.query(q);ds=((q-sv[i])*sn[i]).sum(1)
    e,j=Ht.query(q);dd=((q-hp[j])*hn[j]).sum(1);fall=np.exp(-np.maximum(ds,0)/.035)[:,None];q=q+hn[j]*(np.maximum(ds,.0005)-dd)[:,None]*fall
    P=q.reshape(P.shape)
    if (sc!=1).any(): r=P[:,:1];P=r+(P-r)*sc
G=D['G']
if O.style: # own groom: roots on the skin, combed along a field, gathered in tufts
    if O.style=='beard':
        q,nq=surf(headF,160000);m=cKDTree(BEARD).query(q,k=12)[0].mean(1)<.0085;ml=MOUTH.mean(0);m&=((q[:,0]-ml[0])/.03)**2+((q[:,1]-ml[1]-.001)/.0105)**2>1;R=q[m];R=R[rng.permutation(len(R))[:O.n]]
    else: R=P[rng.permutation(len(P)),0];R=np.vstack([R]*3)[:O.n]+rng.normal(0,.0012,(O.n,3));R=hp[Ht.query(R)[1]]
    lo_,hi_=np.quantile(P[:,0],[.01,.99],axis=0) if O.style!='beard' else (R.min(0),R.max(0));md=(lo_+hi_)/2;hs=(hi_-lo_)/2;K=32;n=len(R);r0=(R-md)/hs
    w=lambda f,a:np.sin(R@rng.normal(0,f,3)+a);sway=w(60,0)+w(95,2)+rng.normal(0,.25,n);top=np.clip((r0[:,1]+.1)/.6,0,1)
    if O.style=='beard':ln=np.where(r0[:,1]>0,.014,.014+.034*np.clip(-r0[:,1],0,1)*np.clip(r0[:,2]+.6,0,1))*rng.uniform(.75,1.15,n);lift=.0018+.0034*rng.random(n)
    else:ln=(.095+.06*top)*rng.uniform(.85,1.08,n);lift=(.004+.017*top*np.clip(1.2-np.abs(r0[:,0]),.2,1))*rng.uniform(.5,1.05,n)
    p=R.copy();o_=[];nn_=hn[Ht.query(R)[1]].copy()
    for k in range(K):
        f=k/(K-1);d,j=Ht.query(p);off=((p-hp[j])*hn[j]).sum(1);nn_=nrm(nn_*.5+hn[j]*.5);e=(p-md)/hs
        o_.append(p+nn_*(lift*np.sin(np.minimum(1,.05+f*1.7)*np.pi/2)*(1-.45*f*f))[:,None])
        if O.style=='beard':dr=np.c_[e[:,0]*.25,-np.ones(n),.22+e[:,2]*.25];free=np.zeros(n,bool)
        else:
            dr=np.c_[e[:,0]*.12,.75*np.clip(e[:,2]-.1,0,1)-.55*np.clip(.35-e[:,1],0,1.2)-1.1*np.clip(-e[:,2],0,1.4),-np.ones(n)+.5*np.clip(-e[:,2]-.5,0,1)];free=(off>.004)&(e[:,1]<-.6);dr[free]=[0,-1,-.12]
        dr=np.where(free[:,None],dr,dr-hn[j]*(dr*hn[j]).sum(1)[:,None]);dr=nrm(dr);sd=np.cross(hn[j],dr);dr=nrm(dr+sd*(sway*.10*np.sin(f*5+sway*2))[:,None]*(1.6 if O.style!='beard' else 2.2));p=p+dr*(ln/(K-1))[:,None]
        d,j=Ht.query(p);off=((p-hp[j])*hn[j]).sum(1);fix=~free|(off<.001);p[fix]-=hn[j[fix]]*(off[fix]-.0003)[:,None]
    P=np.stack(o_,1)
    for ng,st in ((n//40,.16),(n//12,.12)) if O.style=='beard' else ((n//60,.5),(n//16,.4)): # large, then small tufts
        c=rng.choice(n,ng,False);g=cKDTree(P[c][:,0]).query(P[:,0])[1];t=np.linspace(0,1,K)[None,:,None];P=P+(P[c][g]-P+(P[:,:1]-P[c][g][:,:1])*.25)*st*t**1.3
    G=np.arange(n)
if O.mirror:P[:,:,0]=2*c0[0]-P[:,:,0]
K=P.shape[1]
if O.trim<1: # shorter, uneven
    t=np.linspace(0,1,K);f=O.trim*rng.uniform(.88,1.05,len(P));P=np.stack([[np.interp(t*g,t,p[:,k]) for k in range(3)] for p,g in zip(P,f)]).transpose(0,2,1)
# stay outside of skin and clothes
for _ in range(2):
    q=P.reshape(-1,3);d,j=Dt.query(q);dd=((q-dp[j])*dn[j]).sum(1);tt=np.tile(np.linspace(0,1,K),len(P));want=.0004+.004*np.minimum(1,tt*4);k=(d<.03)&(dd<want);q[k]+=dn[j[k]]*(want[k]-dd[k])[:,None];P=q.reshape(P.shape)
if O.ear and O.style!='beard':
    xm=np.abs(top[:,0]-c0[0]).max() if isinstance(top,np.ndarray) and top.ndim==2 else .09
    er=V[sk[0]:sk[1]][HW[sk[0]:sk[1]]>.5];xm=np.abs(er[:,0]-c0[0]).max();ec=er[np.abs(er[:,0]-c0[0])>xm-.006].mean(0);r_=P[:,0];bad=(np.abs(r_[:,0]-c0[0])>xm-.022)&(np.abs(r_[:,1]-ec[1])<.034*O.ear)&(np.abs(r_[:,2]-ec[2])<.021*O.ear);P=P[~bad];G=G[~bad];print('ear',bad.sum())
ln=np.linalg.norm(np.diff(P,axis=1),axis=2).sum(1);roots=P[rng.permutation(len(P))[:6000],0];keep=ln>O.minlen;P=P[keep];G=G[keep];ln=ln[keep];print('strands',len(P),'median cm',round(float(np.median(ln))*100,1))
# locks
if O.by=='guide':
    f=np.concatenate([P[:,int(q*(K-1))-3:int(q*(K-1))+4].mean(1) for q in (.12,.3,.5,.7,.88)],1).astype('f4');i0=rng.choice(len(f),6000,False);cen,_=kmeans2(f[i0],O.cards,iter=25,minit='++',seed=O.seed);lab=cKDTree(cen).query(f)[1]
else:
    st_=np.linspace(0,K-1,5).astype(int);f=np.concatenate([P[:,k]*w for k,w in zip(st_,[1.3,1.1,1,.9,.8])]+[ln[:,None]*.6],1)
    i0=rng.choice(len(f),min(len(f),9000),False);cen,_=kmeans2(f[i0].astype('f4'),O.cards,iter=9,minit='++',seed=O.seed);lab=cKDTree(cen).query(f)[1]
L=[np.flatnonzero(lab==k) for k in range(lab.max()+1)];L=[l for l in L if len(l)>=2];views=[0.]
if O.by=='guide':views=[0.,np.pi/2]
# density for shading: how much hair lies between a point and the light sky
vs=.005;lo=P.min((0,1))-.03;hi=P.max((0,1))+.03;gr=np.zeros(np.ceil((hi-lo)/vs).astype(int));np.add.at(gr,tuple(((P.reshape(-1,3)-lo)/vs).astype(int).T),np.repeat(ln/K,K));gr=gaussian_filter(gr/np.quantile(gr[gr>0],.9),1.)
ax=np.array([c0[0],0,c0[2]-.01]);hc=np.array([c0[0],ymax-.115,c0[2]-.012])
def vol(p):
    v=p-hc;v=v.copy();v[...,1]=np.where(v[...,1]<0,v[...,1]*.25,v[...,1]);return nrm(v)
def occ(p,n):
    s=0
    for dr in [n,nrm(n+[0,1.,0]),nrm(n+[.8,.3,0]),nrm(n+[-.8,.3,0])]:
        for r in np.linspace(.007,.045,6): s=s+map_coordinates(gr,((p+dr*r-lo)/vs).T,order=1,mode='constant')
    return np.exp(-s/24*2.6)
cols=2048//O.W;nt=len(L)*len(views);rows=int(np.ceil(nt/cols));TH=max(512,int(2**np.ceil(np.log2(rows*O.H))));tex=np.zeros((TH,2048));al=np.zeros((TH,2048));print('locks',len(L),'tiles',nt,'texture',2048,TH,'per lock',np.median([len(l) for l in L]))
S=O.seg+1;tt=np.linspace(0,1,K);VP=[];VNo=[];VT=[];VU=[];VD=[];IX=[];tile=0
for l in L:
    C=P[l].mean(0);C=np.array([gaussian_filter(C[:,k],K/24.,mode='nearest') for k in range(3)]).T if O.by=='guide' else C;C[-1]+=(C[-1]-C[-2])*1.;
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];u=np.linspace(0,s[-1],S);C=np.stack([np.interp(u,s,C[:,k]) for k in range(3)],1);T=nrm(np.gradient(C,axis=0))
    d,j=Ht.query(C);nh=nrm(hn[j]*np.exp(-d/.02)[:,None]*1.+vol(C)*(1-np.exp(-d/.02))[:,None]+1e-6)
    for view in views:
        N=nrm(nh-(nh*T).sum(1,keepdims=True)*T);B=np.cross(N,T);B=nrm(np.array([gaussian_filter(B[:,k],1.2,mode='nearest') for k in range(3)]).T);N=nrm(np.cross(T,B))
        if view:B,N=N,-B
        M=O.seg*12+1;fa=np.linspace(0,O.seg,M);ci=np.arange(S);lin=lambda Z:np.stack([np.interp(fa,ci,Z[:,k]) for k in range(3)],1);sm=lambda Z:np.array([gaussian_filter(Z[:,k],5,mode='nearest') for k in range(3)]).T
        cf=lin(C);bf=nrm(sm(lin(B)));nf=nrm(sm(lin(N)));tf=nrm(sm(lin(T)))
        Q=P[l].reshape(-1,3);k=cKDTree(cf).query(Q)[1];fr=np.clip(((Q-cf[k])*tf[k]).sum(1)/(s[-1]/(M-1)+1e-9),-.5,.5);v=((k+fr)/(M-1)).reshape(-1,K);v=np.maximum.accumulate(v,1);v=np.clip(np.array([gaussian_filter(q,.8,mode='nearest') for q in v]),0,1).ravel();x=((Q-cf[k])*bf[k]).sum(1);z=((Q-cf[k])*nf[k]).sum(1)
        hw=np.array([max([.0022]+[np.quantile(np.abs(x[np.abs(v*O.seg-a)<=1.01]),.95)] if (np.abs(v*O.seg-a)<=1.01).any() else [.0022]) for a in range(S)])*O.wide+.001;hw=np.maximum(gaussian_filter(hw,1.4,mode='nearest'),.0025)
        # picture of the lock
        X0=(tile%cols)*O.W;Y0=(tile//cols)*O.H;ti=np.zeros((O.H,O.W));zb=np.full((O.H,O.W),-9.);ta=np.zeros((O.H,O.W));v=v.reshape(-1,K);x=x.reshape(-1,K);z=z.reshape(-1,K);n=len(l);sam=np.linspace(0,1,O.H*2)
        kids=max(O.kids,int(np.ceil(26/n)));order=np.argsort(np.repeat(z.mean(1),kids)+rng.normal(0,.0004,n*kids));zz=np.repeat(z.mean(1),kids);zr=(zz-zz.min())/max(1e-5,np.ptp(zz))
        for o in order:
            i=o//kids;kk=rng.normal(0,O.jit,2) if o%kids else (0,0);end=rng.uniform(.86,1.) ;vv=np.interp(sam,tt,v[i]);xx=np.interp(sam,tt,x[i])+kk[0]+(kk[1]-kk[0])*sam;h=np.interp(vv*O.seg,np.arange(S),hw);px=(xx/h*.5+.5)*(O.W-3)+1;py=np.clip(vv*(O.H-3)+1,1,O.H-2)
            rp=O.rad/h*.5*O.W*(1-sam**3*.75)*rng.uniform(.8,1.5);rp=np.maximum(rp,.42);idc=rng.uniform(.62,1.)*(.62+.38*zr[o]);yi=py.astype(int);x0=np.floor(px).astype(int);beg=rng.random()**2*.07 if O.by!='guide' else 0;fade=np.clip((end-sam)*14,0,1)*np.clip((sam-beg)*30,0,1);zs=np.interp(sam,tt,z[i])
            for e in (-1,0,1,2):
                xi=x0+e;cv=np.clip(rp+.5-np.abs(xi-px),0,1)*fade;ok=(xi>0)&(xi<O.W-1)&(cv>.02);a=cv[ok];yy=yi[ok];xq=xi[ok]
                if O.by=='guide':
                    zq=zs[ok];hh=h[ok];up=zq>zb[yy,xq];a=a[up];yy=yy[up];xq=xq[up];zq=zq[up];zb[yy,xq]=zq;q_=np.clip(.5+zq/hh[up]*.75,0,1)*(.75+.25*idc);ti[yy,xq]=ti[yy,xq]*(1-a)+q_*a;ta[yy,xq]=np.maximum(ta[yy,xq],a);continue
                ti[yy,xq]=ti[yy,xq]*(1-a)+idc*a;ta[yy,xq]=1-(1-ta[yy,xq])*(1-a*.8)
        ta=np.clip(ta,0,1);w=gaussian_filter(ta,3)+1e-4;fill=gaussian_filter(ti,3)/w;ti=np.where(ta>.02,ti/np.maximum(ta,.02),fill);ti=ti*np.minimum(1,ta*3)+fill*(1-np.minimum(1,ta*3));tex[Y0:Y0+O.H,X0:X0+O.W]=np.clip(ti,0,1);al[Y0:Y0+O.H,X0:X0+O.W]=ta
        base=len(VP)*3
        for a in range(S):
            m=np.abs(v*O.seg-a)<=1.01;zl=[np.mean(z[m&(x*sg>hw[a]*.3)]) if (m&(x*sg>hw[a]*.3)).any() else 0 for sg in (-1,1)];zm=np.mean(z[m&(np.abs(x)<hw[a]*.4)]) if (m&(np.abs(x)<hw[a]*.4)).any() else 0
            for c,(sg,zo) in enumerate(((-1,zl[0]),(0,zm),(1,zl[1]))):
                p=C[a]+B[a]*sg*hw[a]+N[a]*np.clip(zo,-.004,.004);nn=nrm(vol(p)*.55+N[a]*np.sign((N[a]*vol(p)).sum()+1e-9)*.45+B[a]*sg*.38);VP.append(p) if 0 else None
                VNo.append(nn);VT.append(T[a]);VU.append(((X0+1+(sg*.5+.5)*(O.W-2))/2048,(Y0+1+a/O.seg*(O.H-2))/TH));VD.append((p,a/O.seg))
            VP.append(0)
            if a<O.seg:
                r=base+a*3
                for c in (0,1): IX+=[r+c,r+c+3,r+c+1,r+c+1,r+c+3,r+c+4]
        tile+=1
pp=np.array([d[0] for d in VD]);nn=np.array(VNo);ro=np.array([d[1] for d in VD]);d,j=Dt.query(pp);dd=((pp-dp[j])*dn[j]).sum(1);k=(d<.03)&(dd<.0012);pp[k]+=dn[j[k]]*(.0012-dd[k])[:,None]
ao=occ(pp,nn);d,_=Ht.query(pp);free=np.clip((d-.012)/.14,0,1)*ro
toH=lambda p:p@IB[:3,:3].T+IB[:3,3];rt=lambda n:nrm(n@IB[:3,:3].T)
h=toH(pp).astype('<f4');q8=lambda a:(np.clip(a,0,1)*255).astype('u1');s8=lambda a:np.c_[(np.clip(a,-1,1)*127).astype('i1'),np.zeros(len(a),'i1')].astype('i1')
# outer locks last, so that soft edges blend over what lies below
ix=np.array(IX,dtype='<u4').reshape(tile,-1);dist=[np.linalg.norm(pp[np.unique(t)]-hc,axis=1).mean() for t in ix];ix=ix[np.argsort(dist)].ravel()
rr=toH(roots).astype('<f4')
open(out+'.bin','wb').write(struct.pack('<4I',len(h),len(ix),len(rr),1)+h.tobytes()+s8(rt(nn)).tobytes()+s8(rt(np.array(VT))).tobytes()+(np.clip(np.array(VU),0,1)*65535).astype('<u2').tobytes()+np.c_[q8(ao),q8(free),q8(ro),q8(rng.random(tile).repeat(S*3))].tobytes()+ix.tobytes()+rr.tobytes())
g=(tex*255).astype('u1');Image.fromarray(np.dstack([g,g,g,(al*255).astype('u1')]),'RGBA').save(out+'.webp',quality=62,alpha_quality=80,exact=True,method=4)
import os;print('verts',len(h),'tris',len(ix)//3,'KB',os.path.getsize(out+'.bin')//1024,os.path.getsize(out+'.webp')//1024,'ao',np.round(np.quantile(ao,[.1,.5,.9]),2))
