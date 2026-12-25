import nibabel as nib,numpy as np,json,base64,sys
from scipy import ndimage as nd
from skimage import measure
import fast_simplification as fs
from PIL import Image
D='dl/x_nilearn/nilearn/datasets/data/';AB='dl/x_abagen/abagen/data/'
T=np.asarray(nib.load(D+'mni_icbm152_t1_tal_nlin_sym_09a_converted.nii.gz').dataobj).astype(np.float32)
O=np.array([-98,-134,-72])
d0=np.asarray(nib.load(AB+'atlas-desikankilliany.nii.gz').dataobj).astype(np.int16)
L=np.zeros(T.shape,np.int16); o=np.array([-73,-107,-72])-O
L[o[0]:o[0]+146,o[1]:o[1]+182,o[2]:o[2]+155]=d0
import csv
rows=list(csv.DictReader(open(AB+'atlas-desikankilliany.csv')))
name={int(r['id']):r['label'] for r in rows};hemi={int(r['id']):r['hemisphere'] for r in rows}
X,Y,Z=np.meshgrid(*[np.arange(n)+O[k] for k,n in enumerate(T.shape)],indexing='ij')
X=X.astype(np.float32);Y=Y.astype(np.float32);Z=Z.astype(np.float32)
brain=T>40
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def simp(v,f,n):
    if len(f)>n: v,f=fs.simplify(v.astype(np.float32),f.astype(np.int32),1-n/len(f))
    return v,f
def enc(v,f): return dict(v=b64(np.round(v*50).astype('<i2')),i=b64(f.astype('<u2')),n=len(v))
def mesh(m,s=1.0,n=3000,lv=.5):
    g=nd.gaussian_filter(np.pad(m.astype(np.float32),3),s)
    v,f,_,_=measure.marching_cubes(g,min(lv,g.max()*.5)); v=v-3+O
    return simp(v,f[:,::-1],n)
out={'mesh':{}}
# cortex
Af=np.array([[.9975,-.0073,.0176,-.0429],[.0146,1.0009,-.0024,1.5496],[-.0130,-.0093,.9971,1.1840]])
pial={}
for h in 'LR':
    g=nib.load(AB+f'fsaverage5-pial-{h.lower()}h.surf.gii.gz');v=g.darrays[0].data;f=g.darrays[1].data
    v=(Af[:,:3]@v.T).T+Af[:,3]; pial[h]=v
    out['mesh']['pial'+h]=enc(v,f)
# subcortex
nm={'thalamusproper':'thalamus','caudate':'caudate','putamen':'putamen','pallidum':'pallidum','hippocampus':'hippocampus','amygdala':'amygdala'}
for k,l in name.items():
    if l in nm: out['mesh'][nm[l]+hemi[k]]=enc(*mesh(L==k,1.0,900))
bsid=[k for k,l in name.items() if l=='brainstem'][0]
# cerebellum / brainstem
infra=(T>75)&(np.abs(X)<62)&(Y<-12)&(Z<18)
bs=(T>95)&(np.abs(X)<17)&(Z<-4)&(Z>-73)&(Y<-9)&(Y>-62)
def front(z): return np.interp(z,[-72,-66,-58,-50,-42,-36,-30,-24,-16,-10,-4],[-41,-38,-33,-29,-17,-14,-13,-13,-10,-12,-14])
def back(z): return np.interp(z,[-72,-66,-58,-50,-42,-36,-30,-24,-16,-10,-4],[-54,-51,-46.5,-46,-44.5,-41,-39,-38,-37,-38.5,-38])
def wid(z): return np.interp(z,[-72,-66,-58,-50,-42,-36,-30,-24,-16,-10,-4],[8,8.5,10,11,15,18,17,15,17,18,14])
bs=(T>95)&(Y<front(Z)+2)&(Y>back(Z))&(np.abs(X)<wid(Z))&(Z<-3)
bs=nd.binary_opening(bs)|((L==bsid)&(T>95)&(Z<-3)&(Y>back(Z)))
lab,_=nd.label(bs);bs=lab==np.argmax(np.bincount(lab.ravel())[1:])+1
out['mesh']['brainstem']=enc(*mesh(bs,1.0,3500))
cb=(T>85)&(Z<-6)&(Y<-32)&(np.abs(X)<58)&(L==0)&~nd.binary_dilation(bs,iterations=1)
tent=np.interp(np.abs(X),[0,12,25,40,56],[8,0,-13,-22,-30]) # tentorium height at y~-55
tent=tent-np.clip(-60-Y,0,60)*.62-np.clip(Y+45,0,30)*.6
cb=(T>85)&(Z<tent)&(Y<-32)&(Y>-100)&(np.abs(X)<58)&~bs&~((L>0)&(L!=bsid)&(Z>-12))
cb=nd.binary_opening(cb,iterations=2);lab,_=nd.label(cb);cb=lab==np.argmax(np.bincount(lab.ravel())[1:])+1
out['mesh']['cerebellum']=enc(*mesh(cb,1.1,9000))
# noise and nearest cortical label
rng=np.random.default_rng(3);N=nd.gaussian_filter(rng.standard_normal(T.shape).astype(np.float32),4);N/=N.std()
N2=nd.gaussian_filter(rng.standard_normal(T.shape).astype(np.float32),1.6);N2/=N2.std()
_,idx=nd.distance_transform_edt(L==0,return_indices=True);NL=L[tuple(idx)]
NAME=np.array([name.get(i,'') for i in range(84)]);NN=NAME[NL];
def lab_(s,side='L'):
    ks=[k for k,l in name.items() if l in s.split() and hemi[k]==side]
    return np.isin(NL,ks)
def E(x,y,z,a,b,c,rot=0,rough=.12):
    dx,dy,dz=X-x,Y-y,Z-z
    if rot:
        t=np.deg2rad(rot);dx,dy=dx*np.cos(t)+dy*np.sin(t),-dx*np.sin(t)+dy*np.cos(t)
    return (dx/a)**2+(dy/b)**2+(dz/c)**2<1+rough*N2
def bi(m): # mirror about x=0
    c=-2*O[0]; r=np.zeros_like(m); i=np.arange(m.shape[0]);j=c-i;ok=(j>=0)&(j<m.shape[0]);r[i[ok]]=m[j[ok]];return m|r
hem=brain&(X<-1)&~bs&~cb
tis=lambda m:m&(T>60)
n=N*2.5
def terr(s): return lab_(s)&hem
MCAs=terr('parsopercularis parsorbitalis parstriangularis precentral postcentral caudalmiddlefrontal rostralmiddlefrontal insula lateralorbitofrontal supramarginal')
sup=MCAs&(X<-24+n)&(Z<60+n*1.6)&(Y<44+n*2)&(Y>-34+n)&(Z>-8+n)&~(lab_('supramarginal')&(Y<-30))
inf_=terr('superiortemporal middletemporal bankssts inferiorparietal supramarginal transversetemporal inferiortemporal')&(X<-32+n)&(Y<-2+n)&(Z<48+n*2)&(Y>-76+n)&~(lab_('inferiortemporal')&(Z<-14))&~((Y>-28)&(Z>22+n))
full=terr('parsopercularis parsorbitalis parstriangularis precentral postcentral caudalmiddlefrontal rostralmiddlefrontal insula lateralorbitofrontal supramarginal superiortemporal middletemporal bankssts inferiorparietal transversetemporal temporalpole superiorparietal putamen pallidum caudate')
full=full&(X<-21+n)&(Z<62+n*1.6)&(Y<50+n*2)&(Y>-78+n)|(E(-22,-6,12,9,18,14)&~lab_('thalamusproper'))
aca=terr('superiorfrontal paracentral caudalanteriorcingulate rostralanteriorcingulate medialorbitofrontal posteriorcingulate precuneus frontalpole')&(X>-15+n)&(Y>-52+n*2)&(Z>-6+n)
cc=E(-4,22,14,5,14,12)&(T>150)
pca=terr('pericalcarine cuneus lingual fusiform parahippocampal isthmuscingulate')&(Y<-40+n)&(X>-32+n)&(Y>-94+n*.8)&(Z<26+n)
pcat=pca|(lab_('hippocampus parahippocampal')&hem&(Y<-26+n)&(X>-32))
def chain(P,r): 
    m=np.zeros(T.shape,bool);P=np.array(P,float)
    for a,b in zip(P[:-1],P[1:]):
        for t in np.linspace(0,1,7): m|=E(*(a+(b-a)*t),r,r,r,rough=.25)
    return m
ws=chain([(-24,40,30),(-27,22,44),(-31,4,52),(-36,-16,56),(-36,-28,56),(-32,-46,52),(-30,-60,44)],7.5)|chain([(-25,20,28),(-26,0,32),(-27,-20,34),(-28,-40,32)],4)
bal=E(-27,-76,32,13,14,13,rough=.2)|E(-34,-70,22,9,10,9,rough=.2)
S={}
S['mca-left']=tis(full)
S['broca']=tis(sup)
S['wernicke']=tis(inf_|E(-39,-32,-2,7,14,7))
S['gerstmann']=tis(E(-47,-62,36,14,13,13,rough=.2)&hem)
S['aca']=tis(aca|cc)
S['watershed']=tis(bi(ws&brain))
S['acha']=tis(E(-20,-10,7,3.4,6.5,6,-28)|E(-23,-21,7,3.6,9,10,-25)|E(-23,-25,-5,3.5,3.5,3)|E(-19,-10,-2,3.5,5,4)|E(-23,-16,-17,5,7,4))
S['pca']=tis(pcat&~((X<-21)&(Z<3)&(Y<-40)&(Y>-78)))  # spares the lateral fusiform gyrus, unlike alexia
S['alexia']=tis(pcat|(E(-6,-41,13,9,6,7)&(T>140)))
S['anton']=tis(bi(pca))
S['balint']=tis(bi(bal&hem))
S['dejerine-roussy']=tis(E(-17,-23,6,5,5.5,6.5))
S['percheron']=tis(bi(E(-5,-17,5,3.6,8,7)|E(-3,-22,-5,2.6,5,5)))
S['hemiballismus']=tis(E(-10.5,-12.5,-6.5,3.6,3.6,2.8,-20))
S['pure-motor']=tis(E(-21.5,-12.5,9,3.8,9,7,-28))
S['pure-sensory']=tis(E(-17,-22,5,3.5,3.5,4))
S['sensorimotor']=tis(E(-20,-20,7,5.8,5.5,6.5,-25)|E(-20.5,-11,9,3.6,7,6,-28))
S['ataxic-hemiparesis']=tis(E(-6,-19,-27,4,5,4.5))
S['dysarthria-clumsy-hand']=tis(E(-18,-5,9,3.4,4,5))
S['top-of-basilar']=tis(bi(E(-4,-24,-9,4.5,8,5)|E(-5,-17,5,4,8,7)|(pca&(Y>-84+n))|(cb&(X<0)&(Z>-20+n)&(Y<-50)&(X>-22+n))))
S['weber']=tis(E(-10,-16,-13,7.5,4.2,5,35)|E(-4,-17,-12,2.4,4,3.2))&bs|False
S['benedikt']=tis(E(-6,-20,-10.5,4.6,5,4))
S['claude']=tis(E(-4.5,-24.5,-11,4,5.5,4))
S['parinaud']=tis(bi(E(0,-32,-4,6,5,5.5)))
S['locked-in']=tis(bi(E(-4,-19.5,-31.5,10.5,8,10.5)|E(-2,-36.5,-33.5,2.3,3.2,3.5)))&bs  # reaches both horizontal gaze centres
S['raymond']=tis(E(-6.2,-21,-37,2.6,7.5,4.2))
S['millard-gubler']=tis(E(-7.5,-25,-39,5.2,8.5,4.2,-12))
S['foville']=tis(E(-5,-31,-36,5,9.5,4.6))
S['one-and-a-half']=tis(E(-2.2,-36.5,-33.5,3,3.4,4.5))
S['marie-foix']=tis(E(-13.5,-31.5,-37,5.8,8.5,6)|E(-23,-40,-41,9,8,7,rough=.3))&(X<-7.2)
S['sca']=tis((cb&(X<-1.5+n*.4)&(Z>-29+n-(np.clip(-X-20,0,40))*.25)&(Y<-40))|E(-10.5,-32.5,-22,4,5.5,5.5))
S['wallenberg']=tis(E(-8,-40.5,-52.5,3.9,6,6.5))
S['dejerine']=tis(E(-2.6,-36.5,-53,2.9,9.5,5.5))&(X<.6)
for k in S:
    m=nd.binary_closing(S[k],iterations=1)&(T>60);S[k]=m;print(k,int(m.sum()),'mm3')
# ---- arteries / tracts
exec(open('geom.py').read())
# SDF of closed brain for draping
hull=nd.binary_closing(np.pad(nd.binary_fill_holes(T>60),12),iterations=9)[12:-12,12:-12,12:-12]
sdf=nd.gaussian_filter((nd.distance_transform_edt(~hull)-nd.distance_transform_edt(hull)).astype(np.float32),1.2)
G=np.gradient(sdf)
def samp(a,P): return nd.map_coordinates(a,(np.array(P)-O).T,order=1,mode='nearest')
def spline(P,k=8):
    P=np.array(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(len(P)-1):
        p0,p1,p2,p3=Q[i:i+4]
        for t in np.arange(k)/k:o.append(.5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    o.append(P[-1]);return np.array(o)
def drape(P):
    P=P.copy()
    for _ in range(30):
        s=samp(sdf,P)-.8;g=np.stack([samp(q,P) for q in G],1);g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-6
        P-=g*np.clip(s,-2,2)[:,None]
    return nd.gaussian_filter1d(P,1.0,axis=0,mode='nearest')
mir=lambda P:np.array(P)*[-1,1,1]
art=[]
for a in ART:
    P=spline(a['p'],7)
    if a.get('drape'):
        k=a['drape'] if a['drape']>1 else 0; P=np.vstack([P[:k],drape(P[k:])])
    for s in (['L','R'] if not a.get('mid') else ['M']):
        q=P if s!='R' else mir(P); q=np.round(q,1)
        par=a.get('par');art.append(dict(id=a['id'],s=s,par=par,r=a['r'],p=q.ravel().tolist()))
out['art']=art; out['artName']={a['id']:a['n'] for a in ART}
tr={}
for k,t in TR.items(): tr[k]=dict(n=t['n'],c=t['c'],f=t['f'],p=np.round(spline(t['p'],8),1))
out['tract']={k:dict(t,p=t['p'].ravel().tolist()) for k,t in tr.items()}
out['cut']={};bad=0
for s,c in CUT.items():
    out['cut'][s]={}
    m=nd.binary_dilation(S[s],iterations=1) if s in S else None
    for e in c.split():
        side,k=e.split(':');P=tr[k]['p'];P=mir(P) if side=='R' else P
        if m is None: h=CORD(k,side,P)
        else: h=np.where(samp(m.astype(np.float32),P)>.4)[0]
        if len(h)==0:
            mm=np.argwhere(m)+O;dd=np.linalg.norm(mm[None]-P[:,None],axis=2).min(1);print('MISS',s,e,'d=%.1f at'%dd.min(),P[dd.argmin()]);bad+=1;h=[int(dd.argmin())]
        out['cut'][s][e]=[int(h[0]),int(h[-1])]
print('misses',bad)
# reverse check: tracts hit but not listed
for s in S:
    listed=set(CUT.get(s,'').split());m=S[s]
    if m.sum()>9000: continue
    x=[]
    for k in tr:
        for side in 'LR':
            P=tr[k]['p'];P=mir(P) if side=='R' else P
            if (samp(m.astype(np.float32),P)>.6).any() and f'{side}:{k}' not in listed:x.append(f'{side}:{k}')
    if x:print('UNLISTED',s,x)
out['les']={}
for k,m in S.items():
    big=m.sum()>9000
    v,f=mesh(m,1.0 if big else .7,7000 if big else 1200,.45)
    ii=np.argwhere(m);a=ii.min(0);b=ii.max(0)+1;sub=m[a[0]:b[0],a[1]:b[1],a[2]:b[2]].transpose(2,1,0).ravel()
    ch=np.flatnonzero(np.diff(np.r_[0,sub.astype(int),0]));runs=np.diff(np.r_[0,ch]).astype('<u2') if ch.size else []
    p={}
    if big or k in('gerstmann','balint','watershed'):
        md=nd.binary_dilation(m,iterations=2).astype(np.float32)
        for h in 'LR': p[h]=b64(np.packbits(samp(md,pial[h])>.5))
    out['les'][k]=dict(m=enc(v,f),box=(np.r_[a,b]+np.r_[O,O]).tolist(),rle=b64(np.asarray(runs)),p=p,c=np.round(ii.mean(0)+O,1).tolist(),ml=round(float(m.sum())/1000,1))
json.dump(out,open('../site/brain.json','w'),separators=(',',':'))
# MRI montage: x -80..79, y -112..79, z -72..79  (row0 = anterior)
x0,y0=-80-O[0],-112-O[1]
def mont(V,st,cols):
    s=V[x0:x0+160:st,y0:y0+192:st,0:152:st];w,h,nz=s.shape;r=-(-nz//cols);M=np.zeros((r*h,cols*w),np.uint8)
    for z in range(nz): M[(z//cols)*h:(z//cols)*h+h,(z%cols)*w:(z%cols)*w+w]=s[:,::-1,z].T
    return M
Image.fromarray(mont(np.clip(T,0,255).astype(np.uint8),1,13)).save('../site/mri.jpg',quality=84)
LL=np.where(L>0,L,0).astype(np.uint8);LL[cb]=90;LL[bs]=83
Image.fromarray(mont(LL,2,13)).save('../site/labels.png')
np.savez_compressed('masks.npz',T=T.astype(np.uint8),cb=cb,bs=bs,**{k.replace('-','_'):v for k,v in S.items()})
