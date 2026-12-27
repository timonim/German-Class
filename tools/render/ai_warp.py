"""Puts an edited picture back on the geometry of its render: finds how far each column (and row) of the painted body has moved and undoes it."""
import cv2,numpy as np
def body(i):
    h=cv2.cvtColor(i,cv2.COLOR_BGR2HSV); H,S,V=cv2.split(h)
    m=((S>110)&(V>80)&((H<34)|(H>170))).astype(np.uint8)*255
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    return cv2.GaussianBlur(m.astype(np.float32),(0,0),1.6)
def shifts(a,r,win,step,R,axis):
    if axis==1: a,r=a.T,r.T
    a=np.ascontiguousarray(a); r=np.ascontiguousarray(r); n=r.shape[1]; xs=[];ds=[]
    for c in range(win//2,n-win//2+1,step):
        t=r[:,c-win//2:c+win//2]
        if t.std()<25: continue
        x0=max(0,c-win//2-R); x1=min(n,c+win//2+R); p=cv2.matchTemplate(a[:,x0:x1],t,cv2.TM_CCOEFF_NORMED)[0]
        k=int(p.argmax()); 
        if p[k]<.6: continue
        if k<4 or k>len(p)-5 or p[k]-max(p[k-4],p[k+4])<.012: continue      # no clear match here
        d=x0+k-(c-win//2)
        if 0<k<len(p)-1:
            q=p[k-1]-2*p[k]+p[k+1]; d+=(.5*(p[k-1]-p[k+1])/q if q else 0)
        xs.append(c); ds.append(d)
    return np.array(xs,float),np.array(ds)
def fix(a,r,R=26):
    h,w=r.shape[:2]; mx,my=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); log=[]
    for win in (260,120,56):
        cur=cv2.remap(a,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        ys,dy=shifts(body(cur),body(r),{260:200,120:110,56:70}[win],10,24,1)
        if len(ys)>4: dy=np.array([np.median(dy[max(0,i-2):i+3]) for i in range(len(dy))])
        if len(ys): sy=np.interp(np.arange(h),ys,dy); sy=cv2.GaussianBlur(sy.astype(np.float32)[None],(0,0),12)[0]
        else: sy=np.zeros(h,np.float32)
        my=my+sy[:,None]
        cur=cv2.remap(a,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        xs,dx=shifts(body(cur),body(r),win,win//8,R if win==260 else 14,0)
        if len(xs)>4: dx=np.array([np.median(dx[max(0,i-2):i+3]) for i in range(len(dx))])
        sx=np.interp(np.arange(w),xs,dx).astype(np.float32); sx=cv2.GaussianBlur(sx[None],(0,0),win/10)[0]
        # resample both maps so the earlier corrections stay in place
        nx=np.arange(w,dtype=np.float32)+sx; gx=np.tile(nx,(h,1)); gy=np.tile(np.arange(h,dtype=np.float32)[:,None],(1,w))
        mx=cv2.remap(mx,gx,gy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); my=cv2.remap(my,gx,gy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        log.append((round(float(np.abs(dx).max()),1),round(float(np.abs(sy).max()),1)))
    k=a.shape[1]/w
    return mx,my,log
if __name__=="__main__":
    import sys
    for n in sys.argv[1:]:
        r=cv2.imread(n+".png"); h,w=r.shape[:2]; a=cv2.resize(cv2.imread("c-"+n+".png"),(w,h),interpolation=cv2.INTER_AREA)
        mx,my,log=fix(a,r); o=cv2.remap(a,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); cv2.imwrite("f-"+n+".png",o); print(n,log, "body differs %.1f%%"%(np.mean(np.abs(body(o)-body(r))>128)*100))
        cv2.imwrite("w-"+n+".png",cv2.addWeighted(r,.5,o,.5,0))
