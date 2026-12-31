"""python street.py <work folder> <assets/scenes>: puts the greeting people into the street, joins the evening pictures and cuts out clouds and moon.
The sky stays cut out as in the older street picture (street_cut.cjs), because no roof has moved."""
import sys
import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import uniform_filter1d
sys.path.insert(0,sys.argv[1])
from join import level
W,OUT=sys.argv[1],sys.argv[2]
rgb=lambda p:np.asarray(Image.open(p).convert('RGB')).astype(np.float32).copy()
def save(a,alpha,name,q):
    i=Image.fromarray(np.clip(a,0,255).astype(np.uint8)).convert('RGBA');i.putalpha(alpha);i.save(f'{OUT}/{name}.webp',quality=q,method=6);print(name,i.size)
BOX={'wide':(1192,945,1660,1406),'tall':(232,1190,498,1468)}
for n in('wide','tall'):
    old=Image.open(f'{W}/orig-street/street-{n}.webp').convert('RGBA');alpha=old.getchannel('A');day=np.asarray(old.convert('RGB')).astype(np.float32).copy()
    l,t,r,b=BOX[n];day[t:b,l:r]=rgb(f'{W}/f/street-{n}-people.png')[t:b,l:r];save(day,alpha,f'street-{n}',82)
    ref=rgb(f'{W}/f/street-{n}-people.png');eve=ref.copy();H=len(eve);yy=np.arange(H)[:,None,None]
    if n=='wide':
        eve[500:1524,:1536]=rgb(f'{W}/s/eve-L/out.png');eve[500:1524,1536:]=rgb(f'{W}/s/eve-R/out.png')[:,192:]
        part=eve[500:1524].copy();level(part,1536,1,520);eve[500:1524]=part
        # the middle was relit once more with the final couple; it joins in the dark gaps beside the green and the yellow house
        part=eve[500:1524].copy();l,r=1138,2110;part[:,l:r]=rgb(f'{W}/s/hello2-eve/out.png')[:,l-640:r-640]
        level(part,l,-1,1000)
        # to the right only paving and ground need evening out; the houses are parted by a dark gap anyway
        d=np.median(part[868:,r+4:r+110],1)-np.median(part[868:,r-110:r-4],1);d=uniform_filter1d(np.clip(d,-60,60),25,axis=0,mode='nearest')
        part[868:,r:r+600]-=d[:,None]*(.5+.5*np.cos(np.linspace(0,np.pi,600)))[None,:,None]*np.clip(np.arange(len(d))/12,0,1)[:,None,None]
        band=np.linspace(0,1,8)[None,:,None];part[:,r-4:r+4]=part[:,r-5:r-4]*(1-band)+part[:,r+4:r+5]*band;eve[500:1524]=part
        # above and below the redrawn part: the day picture, as dark and as blue as the nearest finished rows
        k=uniform_filter1d(eve[1476:1520].mean(0),321,axis=0)/uniform_filter1d(ref[1476:1520].mean(0),321,axis=0)
        down=ref*k[None];t=np.clip((yy-1490)/30,0,1);eve=eve*(1-t)+down*t
        eve[:506]=ref[:506]*np.array([.42,.46,.66]);fade=(1545,1735)
    else:
        e=Image.open(f'{W}/s/eve-tall/out.png').convert('RGB').crop((0,264,1024,1536)).resize((1240,1540),Image.LANCZOS);eve[320:]=np.asarray(e).astype(np.float32);fade=(1500,1690)
    t=np.clip((yy-fade[0])/(fade[1]-fade[0]),0,1);t=t*t*(3-2*t);save(eve*(1-t)+ref*t,alpha,f'street-{n}-evening',80)
a=rgb(f'{W}/s/sky/out.png');away=(a[...,0]-a[...,1]>30)&(a[...,2]-a[...,1]>30)
m=Image.fromarray(np.where(away,0,255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.1))
for name,box,w in(('cloud',(40,130,1000,480),720),('cloud-small',(180,590,780,890),440),('moon',(1010,120,1500,900),300)):
    p=Image.fromarray(a.astype(np.uint8)).convert('RGBA');p.putalpha(m);p=p.crop(box);p=p.crop(p.getchannel('A').getbbox());p.resize((w,round(w*p.height/p.width)),Image.LANCZOS).save(f'{OUT}/{name}.webp',quality=84,method=6);print(name,w,round(w*p.height/p.width))
