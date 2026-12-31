"""small trains of the lessons, from the big one"""
import sys;sys.path.insert(0,sys.argv[1])
from wv import *
import numpy as np
O=W/'oldl';K=4.4136;BW=round(2400*K)
def rgb(p):return Image.open(p).convert('RGB')
def big():
    b=rgb(O/'train-u.webp').resize((BW,1024),Image.LANCZOS);b.paste(rgb(W/'f/train-u-big.png'),(0,0));return b
def tail(k):
    b=big()
    if k==2:b.paste(out('tail-1').crop((68,0,1536,1024)),(7768,0))
    x=7700 if k==1 else 9057
    return b.crop((x,0,x+1536,1024)),DONE%'the narrow strip at the left edge'
def arr(i):return np.asarray(i).astype(np.float32)
def soft(m,r):return arr(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)))[...,None]/255
def recolour(new,ou,os):
    """new: the U-Bahn in the new look; ou, os: the old U-Bahn and S-Bahn, same size"""
    n,u,s=arr(new),arr(ou),arr(os)
    yel=lambda a:(a[...,0]>120)&(a[...,1]>.5*a[...,0])&(a[...,2]<.45*a[...,0])
    red=yel(u)&(s[...,0]>60)&(s[...,1]<.35*s[...,0])
    red=np.asarray(Image.fromarray((red*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7)))>127
    h=len(red);yn=(n[...,0]>90)&(n[...,2]<.5*n[...,0])&(n[...,1]>.45*n[...,0])
    deep=red[int(h*.95):].any(0)&red[int(h*.8):int(h*.9)].any(0);top=int(h*.77);first=top+red[top:].argmax(0);red|=deep[None,:]&(np.arange(h)[:,None]>first[None,:])&yn
    diff=yel(u)&yel(s)&(np.abs(u[...,1]-s[...,1])>14)
    diff=np.asarray(Image.fromarray((diff*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(5)))>127
    med=np.median(n[red],0);old=np.median(s[red],0);print('body',med,'red',old)
    white=np.clip((n[...,2]-med[2]-25)/170,0,1)[...,None];light=(n[...,:2].mean(-1)/med[:2].mean())[...,None]
    R=np.array([168,24,20.]);r=R*np.clip(light,0,1.25)**2.1*(1-white)+np.array([255,232,222.])*white
    g=np.array([.985,.875,1.]);y=n*(g*(1-white)+white)
    yellowness=np.clip((n[...,0]-n[...,2]-60)/60,0,1)[...,None]
    a=n*(1-soft(diff,1.2))+y*soft(diff,1.2)
    m=soft(red,1)*np.maximum(yellowness,white*.999)
    a=a*(1-m)+r*m
    line=soft(red,1);edge=4*line*(1-line);a*=1-.35*edge*yellowness
    return Image.fromarray(np.clip(a,0,255).astype(np.uint8))
def save(im,alpha,name,**k):
    im=im.convert('RGBA');im.putalpha(alpha);im.save(k.pop('to',SC)/name,method=6,**k)
def build(to):
    b=big()
    for n,x,c in(('tail-1',7700,68),('tail-2',9057,150)):
        if (S/n/'out.png').exists():b.paste(out(n).crop((c,0,1536,1024)),(x+c,0),ramp(1536-c,1024,24))
    b.save(W/'l/u.png');u=b.resize((4800,464),Image.LANCZOS)
    A=Image.open(O/'train-u.webp').convert('RGBA').getchannel('A');save(u,A,'train-u.webp',quality=84,alpha_quality=60,to=to)
    s=recolour(b,rgb(O/'train-u.webp').resize(b.size,Image.LANCZOS),rgb(O/'train-s.webp').resize(b.size,Image.LANCZOS));s.save(W/'l/s.png')
    A=Image.open(O/'train-s.webp').convert('RGBA').getchannel('A');save(s.resize((4800,464),Image.LANCZOS),A,'train-s.webp',quality=84,alpha_quality=60,to=to)
    d=Image.open(SC/'train-u-doors-big.webp').convert('RGBA');du,ds=(Image.open(O/f'train-{t}-doors.webp').convert('RGBA') for t in'us')
    save(d.convert('RGB').resize((212,336),Image.LANCZOS),du.getchannel('A'),'train-u-doors.webp',quality=88,alpha_quality=80,to=to)
    q=recolour(d.convert('RGB'),du.convert('RGB').resize(d.size,Image.LANCZOS),ds.convert('RGB').resize(d.size,Image.LANCZOS))
    save(q.resize((212,336),Image.LANCZOS),ds.getchannel('A'),'train-s-doors.webp',quality=88,alpha_quality=80,to=to)
if __name__=='__main__':
    t=Path(sys.argv[2]);build(t)
    o=Image.new('RGB',(1900,1700),(90,140,200))
    for i,(n,a,z) in enumerate((('train-u',0,2400),('train-u',2400,4800),('train-s',0,2400),('train-s',2400,4800))):
        c=Image.open(t/f'{n}.webp').convert('RGBA').crop((a,0,z,464)).resize((1900,367));o.paste(c,(0,i*370),c)
    for i,n in enumerate(('train-u-doors','train-s-doors')):
        c=Image.open(t/f'{n}.webp').convert('RGBA');o.paste(c,(10+i*230,1480-120),c)
    c=Image.open(W/'l/s.png').crop((1500,150,3300,1024)).resize((700,340));o.paste(c,(1190,1360));o.save(W/'l/look.png')
