import numpy as np
from PIL import Image,ImageFilter
from pathlib import Path
from wv import S,M,W,SC,out
F=W/'f'
def smooth(v,n):
    k=np.hanning(2*n+3)[1:-1];k/=k.sum();return np.stack([np.convolve(np.pad(v[:,c],n,mode='edge'),k,'valid') for c in range(3)],1)
def level(a,b,side,reach=420):
    """evens out the step at column b; side=1 corrects to the right of it, -1 to the left"""
    l=np.median(a[:,b-16:b-3],1);r=np.median(a[:,b+3:b+16],1);d=(r-l) if side==1 else (l-r)
    d[np.abs(d).max(1)>26]=np.nan
    for c in range(3):
        g=~np.isnan(d[:,c]);d[:,c]=np.interp(np.arange(len(d)),np.where(g)[0],d[g,c])
    d=np.stack([np.median(np.lib.stride_tricks.sliding_window_view(np.pad(d[:,c],60,mode="edge"),121),1) for c in range(3)],1);d=smooth(d,45)
    n=min(reach,a.shape[1]-b if side==1 else b);t=(1+np.cos(np.linspace(0,np.pi,n)))/2
    if side==1:a[:,b:b+n]-=d[:,None]*t[None,:,None]
    else:a[:,b-n:b]-=d[:,None]*t[::-1][None,:,None]
    # hide the hairline
    band=a[:,b-6:b+6].copy()
    w=np.linspace(0,1,12)[None,:,None];a[:,b-3:b+3]=(a[:,b-4:b-3]*(1-np.linspace(0,1,6)[None,:,None])+a[:,b+3:b+4]*np.linspace(0,1,6)[None,:,None])
def meet(a,b,reach=110,R=11,lam=9.):
    """bends the last pixels before column b up or down, so that edges meet the ones after it"""
    L=a[:,b-7:b-2].mean(1);Q=a[:,b+3:b+8].mean(1);H=len(L);ds=np.arange(-R,R+1);y=np.arange(H)
    cost=np.stack([np.abs(L[np.clip(y+d,0,H-1)]-Q).mean(1) for d in ds],1);cost=np.minimum(cost,60)+np.abs(ds)*.25
    acc=cost.copy();back=np.zeros_like(acc,int);P=lam*np.abs(ds[:,None]-ds[None,:])
    for i in range(1,H):
        m=acc[i-1][None,:]+P;back[i]=m.argmin(1);acc[i]+=m.min(1)
    k=int(acc[-1].argmin());path=np.zeros(H)
    for i in range(H-1,-1,-1):path[i]=ds[k];k=back[i][k]
    path=smooth(np.repeat(path[:,None],3,1),6)[:,0]
    for x in range(b-reach,b+3):
        u=min(1,(x-b+reach)/reach);s=u*u*(3-2*u);p=np.clip(y+path*s,0,H-1);lo=np.floor(p).astype(int);hi=np.minimum(lo+1,H-1);f=(p-lo)[:,None]
        a[:,x]=src[lo,x]*(1-f)+src[hi,x]*f if False else a[lo,x]*(1-f)+a[hi,x]*f
    print('bent at',b,'by up to',np.abs(path).max())
def arr(i):return np.asarray(i.convert('RGB')).astype(np.float32).copy()
def img(a):return Image.fromarray(np.clip(a,0,255).astype(np.uint8))
def strip():
    a=arr(Image.open(M/'strip1.png'))
    for x in(0,2200,4400,6232):a[:,x:x+1536]=arr(out(f'strip-{x}'))
    for x,l,r in((1100,1526,2210),(3300,3726,4410),(5316,5926,6242)):
        o=arr(out(f'strip-{x}'));a[:,l:r]=o[:,l-x:r-x]
        half=(r-l)//2;[meet(a,v) for v in (l,r) if v in (1526,2210,5926)];level(a,l,1,half);level(a,r,-1,half)
    img(a).save(F/'strip1.png')
def floors():
    for n in('sounds','lessons','practice'):
        old=arr(Image.open(M/f'{n}.png'));a=old.copy()
        a[580:,:1731]=arr(out(f'{n}-L',(1731,1154)));r=arr(out(f'{n}-R',(1731,1154)));a[580:,1701:]=r[:,1701-869:]
        sub=a[580:];level(sub,1701,1);a[580:]=sub
        wall=np.median(old[300:500].reshape(-1,3),0)
        col=np.median(a[583:600],0);col=smooth(col,120)  # colour of the new wall along the top
        w=a[580:]-col[None];lum=w.mean(-1,keepdims=True);far=np.abs(w-lum).max(-1)
        t=np.clip(1-far/14,0,1)[...,None]*np.clip(1-np.abs(lum)/70,0,1)
        a[580:]+=(wall-col)[None]*t
        a[:580]=wall;k=np.linspace(0,1,40)[:,None,None];a[580:620]=np.where(np.abs(a[580:620]-wall).max(-1,keepdims=True)<30,wall*(1-k)+a[580:620]*k,a[580:620])
        print(n,'wall',wall,'new',col.mean(0));img(a).save(F/f'{n}.png')
def street():
    from wv import streetbase
    a=arr(streetbase());a[360:,:2340]=arr(out('street-L',(2340,1560)));r=arr(out('street-R',(2340,1560)));a[360:,2300:]=r[:,2300-540:]
    s=a[360:];level(s,2300,1);a[360:]=s
    sky=np.median(a[365:380,100:1500].reshape(-1,3),0);a[:360]=sky;img(a).save(F/'street-wide.png')
    out('street-tall').resize((1240,1860),Image.LANCZOS).save(F/'street-tall.png')
    q=np.asarray(Image.open(SC/'street-wide.webp').getchannel('A'));print('street top',np.where(q.max(1)>99)[0][0])
if __name__=='__main__':strip();floors();street()
