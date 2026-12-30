"""ai_train.py at 1.5 times the size, U-Bahn only, for the close-up on the welcome page: writes hi.png and hi-doors.png for ai_hero.py. See README.md."""
import cv2,numpy as np,sys
from ai_warp import fix,body
F=sys.argv[1]
def line(i):   # middle row of the dark line low on the body
    v=cv2.cvtColor(i,cv2.COLOR_BGR2HSV)[...,2].astype(float); b=body(i)[330:420].mean(0)>240; p=np.median(v[:,b],1)[425:464]; k=np.where(p<p.min()+30)[0]
    return 425+k.mean()
gain=lambda ref,p: float(ref[1:].sum()/p[1:].sum())      # light only; changing single channels shifts greys
K=1.5
for l in "u":
    out=None; ref=None
    for n,x0,cut,bl in (("a",0,0,0),("b",1136,12,8),("c",2272,104,4),("d",3408,204,10)):
        r=cv2.imread(f"{l}a{n}.png"); h,w=r.shape[:2]; big=cv2.imread(f"c-{l}a{n}.png"); a=cv2.resize(big,(w,h),interpolation=cv2.INTER_AREA)
        mx,my,_=fix(a,r)
        L=line(a); target=452.5; top=float(np.median(my[418])); y=np.arange(h,dtype=np.float32); print(l,n,"line",L)
        low=np.where(y<=target,top+(y-418)*(L-top)/(target-418),L+(y-target)); my=np.where((y>418)[:,None],low[:,None],my).astype(np.float32)
        k=big.shape[1]/w; up=lambda q:cv2.resize(q.astype(np.float32),(int(w*K),int(h*K)),interpolation=cv2.INTER_LINEAR); o=cv2.remap(big,up(mx)*k,up(my)*big.shape[0]/h,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        # same paint in every piece
        m=body(o.astype(np.uint8))>250; m&=(o[...,1]>110)&(o[...,0]<50); m[:180]=0; m[630:]=0; p=np.median(o[m],0); ref=p if ref is None else ref; g=gain(ref,p); o*=g; Y=cv2.cvtColor(np.clip(o,0,255).astype(np.uint8),cv2.COLOR_BGR2HSV); Y=cv2.GaussianBlur(((Y[...,0]>12)&(Y[...,0]<34)&(Y[...,1]>150)).astype(np.float32),(0,0),1.2)[...,None]; o*=1+Y*(np.array([1,ref[1]/p[1]/g,ref[2]/p[2]/g],np.float32)-1); print("  paint",p.round())
        if out is None: out=np.zeros((696,7200,3),np.float32)
        t=np.clip((np.arange(int(w*K))/K-cut)/max(1,bl),0,1)[None,:,None].repeat(696,0)
        if n in 'bc':      # a wide, invisible join on the paint; a narrow one where the windows and people are
            soft=np.clip((np.arange(int(w*K))/K-cut)/90.,0,1)[None,:,None]; t[:216]=soft; t[522:]=soft
        t=t if x0 else np.ones_like(t)
        x0=int(x0*K); e=min(7200,x0+int(w*K))-x0; out[:,x0:x0+e]=out[:,x0:x0+e]*(1-t[:,:e])+o[:,:e]*t[:,:e]
    cv2.imwrite("hi.png",np.clip(out,0,255).astype(np.uint8))
    r=cv2.imread(f"{l}doors.png"); b=cv2.imread(f"c-{l}doors.png"); b=cv2.resize(b,(r.shape[1],r.shape[0]),interpolation=cv2.INTER_AREA)
    mx,my,log=fix(b,r,40); o=cv2.remap(b,mx,my,1,borderMode=cv2.BORDER_REPLICATE).astype(np.float32); print("doors",log)
    m=(body(o.astype(np.uint8))>250)&(o[...,1]>120); m[int(r.shape[0]*.6) :]=0; p=np.median(o[m],0); q=ref/p; o*=np.array([q[1],q[1],q[2]],np.float32)
    o=cv2.resize(o,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)[66:-66,66:-66]
    cv2.imwrite(f"hi-doors.png",np.dstack([np.clip(o,0,255),cv2.resize(cv2.imread(f"{F}/train-{l}-doors.png",-1)[...,3],(o.shape[1],o.shape[0]))]).astype(np.uint8))
