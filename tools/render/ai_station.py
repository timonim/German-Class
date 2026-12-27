"""Puts an edited station back on its render and splits it into the two pictures the site mixes: the wall in white, and only its shine."""
import cv2,numpy as np,sys
F=sys.argv[1]; Q=[]
for n in sys.argv[2:]:
    W=cv2.imread(f"{F}/{n}-white.png").astype(np.float32); B=cv2.imread(f"{F}/{n}-black.png").astype(np.float32)
    a=cv2.imread(f"c-st-{n}.png"); h,w=a.shape[:2]; asp=(w/h)/(W.shape[1]/W.shape[0]); print(n,a.shape,"aspect off",round(asp,3))
    k=1.0 if w>1500 else 1.0; r=lambda i:cv2.resize(i,(w,h),interpolation=cv2.INTER_AREA)
    Wr,Br=r(W),r(B)
    def e(i):
        g=cv2.GaussianBlur(cv2.cvtColor(np.clip(i,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY),(0,0),2.5).astype(np.float32); m=cv2.magnitude(cv2.Sobel(g,5,1,0),cv2.Sobel(g,5,0,1)); return cv2.GaussianBlur(np.minimum(m,60),(0,0),4)
    M=np.eye(2,3,dtype=np.float32)
    cc,M=cv2.findTransformECC(e(Wr),e(a),M,cv2.MOTION_AFFINE,(3,300,1e-6),None,5); print("  fit",round(cc,3),M.round(3).tolist())
    a=cv2.warpAffine(a,M,(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    # the wall is where the two renders differ most
    s=max(8,w//120); d=(Wr-Br).mean(2)/(Wr.mean(2)+6); m=((d>.55)&(Wr.mean(2)>40)).astype(np.uint8)
    m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((s,s))),cv2.MORPH_OPEN,np.ones((s,s)))
    if 1:                                # every bay of the wall is a plain rectangle
        k,_,st,_=cv2.connectedComponentsWithStats(m); m[:]=0
        low=n=="sbahn-tall"; big=[t for t in st[1:] if t[3]>h*(.08 if low else .3) and t[2]>w*.15]
        y=(min if low else max)(t[1] for t in big); z=max(t[1]+t[3] for t in big)      # they share one top and one bottom
        for x,_,ww,_,_ in big: m[y:z,x:x+ww]=1
        print("  bays",[t[:4].tolist() for t in big])
    hsv=cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_BGR2HSV); tile=((hsv[...,2]>105)&(hsv[...,1]<115)).astype(np.uint8)
    tile=cv2.morphologyEx(cv2.morphologyEx(tile,cv2.MORPH_CLOSE,np.ones((s,s))),cv2.MORPH_OPEN,np.ones((s,s)))
    core=cv2.erode(m,np.ones((s,s)))
    if n.startswith('sbahn'):            # arched windows and their stone are cut out: they are the only warm things on the wall
        warm=cv2.GaussianBlur(hsv[...,1].astype(np.float32),(0,0),1.2)>88; warm=cv2.morphologyEx(warm.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3))); k,lab,st,_=cv2.connectedComponentsWithStats(warm)
        holes=np.zeros_like(warm)
        for t in range(1,k):
            x,y0,ww,hh,ar=st[t]
            if ar>w*.12: holes[lab==t]=1
        e=np.where(holes[:,-30:].any(1)&(np.arange(h)<h*.32))[0]
        if len(e): holes[e.min():e.max(),-1]=1      # a window cut off by the edge of the picture
        col=np.median(hsv[int(h*.4):int(h*.8),:,2],0)<115;
        ff=np.pad(holes,1); cv2.floodFill(ff,None,(0,0),2); holes=(ff[1:-1,1:-1]!=2).astype(np.uint8); holes[int(h*.2):,cv2.dilate(col.astype(np.uint8)[None],np.ones((1,3)))[0]>0]=1; core=core&(1-holes); tile=tile&(1-holes)
    m=((cv2.dilate(m,np.ones((5,5)))&tile)|core).astype(np.float32); m=cv2.GaussianBlur(m,(0,0),.9)
    wall=m>.95
    # neutral light: the glaze gives the colour, not the lamp
    med=np.median(a[wall],0); want=np.median(W[cv2.resize(m,(W.shape[1],W.shape[0]))>.95],0); g=(want/want.mean())/(med/med.mean()); a*=g**.85
    y=a.mean(2); L=y.copy(); num=cv2.GaussianBlur(y*wall,(0,0),w/40); den=cv2.GaussianBlur(wall.astype(np.float32),(0,0),w/40)+1e-3; base=num/den
    for _ in range(3):   # the light on the tiles without the reflections
        cl=np.minimum(y,base*1.04); base=cv2.GaussianBlur(cl*wall,(0,0),w/40)/den
    shine=np.clip(y-base*1.09,0,None)*1.6
    ratio=cv2.GaussianBlur((Br+4)/(Wr+4),(0,0),w/90); ratio=.45+.55*np.clip(ratio,.55,1)
    black=(a*ratio)*(1-m[...,None])+(np.dstack([shine]*3)+a*.045)*m[...,None]
    for t,i in (("white",a),("black",black)): cv2.imwrite(f"ai-{n}-{t}.png",np.clip(i,0,255).astype(np.uint8))
    out=[a]
    for hexc in ("3e6ea8","7a3d7d","d9a02b","2f7d5b"):
        c=np.minimum(1,np.array([int(hexc[i:i+2],16) for i in (4,2,0)])*1.12/255); out.append(a*c+black*(1-c))
    q=np.vstack([cv2.resize(np.clip(x,0,255).astype(np.uint8),(1200 if w>h else 420,420 if w>h else int(420*h/w)),interpolation=cv2.INTER_AREA) for x in out]) if w>h else np.hstack([cv2.resize(np.clip(x,0,255).astype(np.uint8),(330,443),interpolation=cv2.INTER_AREA) for x in out])
    cv2.imwrite(f"q-{n}.png",q)
