"""python sign.py <cream.png> <grey.png> <assets/scenes>: cuts the two blank plates free. The cream one stays as it is; the grey
one becomes only its light and shade, so CSS can lay it over any line colour. theme.css stretches both as nine-part border images."""
import sys
import numpy as np
from PIL import Image, ImageFilter
def cut(path):
    a=np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    away=(a[...,0]-a[...,1]>38)&(a[...,2]-a[...,1]>38)
    m=Image.fromarray(np.where(away,0,255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
    b=m.point(lambda v:255*(v>120)).getbbox();return a,np.asarray(m).astype(np.float32)/255,b
def save(a,box,w,to,**k):
    i=Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA').crop(box);i.resize((w,round(w*i.height/i.width)),Image.LANCZOS).save(to,method=6,**k);print(to,Image.open(to).size)
a,m,b=cut(sys.argv[1]);save(np.dstack([a,m*255]),b,720,sys.argv[3]+'/plate.webp',quality=88)
a,m,b=cut(sys.argv[2]);y=a.mean(-1);base=np.median(y[300:800,300:1200])
light=np.clip((y-base-3)/(250-base),0,1);dark=np.clip((base-3-y)/base,0,1)*1.4
c=np.where((light>=dark)[...,None],255.,0.).repeat(3,-1);save(np.dstack([c,np.maximum(light,dark)*m*255]),b,720,sys.argv[3]+'/glaze.webp',quality=80,alpha_quality=70,exact=True)
