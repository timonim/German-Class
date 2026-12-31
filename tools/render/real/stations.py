"""stations of the lessons: input sections, joining, and the white and black picture the site mixes"""
import sys;sys.path.insert(0,sys.argv[1])
from wv import *
import numpy as np
from join import level
O=W/'oldl';PAD=(150,150,150)
BASE="""Use your built-in image tool to EDIT the first attached picture and save the result as out.png in the current folder (same proportions). Make no other files.
At the moment it looks like smooth computer graphics. Turn it into a REAL PHOTOGRAPH of a real, hand-built scale model of an EMPTY Berlin station, made by a skilled potter and model maker and photographed straight on in a bright studio.
What must be visible, as in a real photo of real, newly made, CLEAN craftsmanship: every wall tile a real small glazed ceramic tile laid by hand, each very slightly different in height, tilt and tone, soft irregular glaze reflections, real grout; thick enamel or glaze on pillars and beams that is thinner and lighter on the edges, slightly wobbly edges, real little rivets; softly uneven hand-modelled plaster; real little lamps with opal glass; floor of real polished stone chips. True soft contact shadows. No glow haze, no airbrush, no plastic look, no outlines.
%s
NOT dirty: no rust, no stains, no grime. The second attached picture is a finished photograph from the same model maker: match its handmade material and bright clean studio light, but do NOT copy any of its things, people or colours.
KEEP framing, scale, straight-on camera and the position and size of every pillar, beam, lamp, window, tile row, skirting and platform edge: all lines must lie exactly over the original. No people, no train, nothing added. %s
"""
WHITE="The wall tiles are plain NEUTRAL WHITE, evenly lit, with no colour cast, because they are tinted later."
KIND={'hall':"Dark green riveted steel pillars and beams, cream plaster ceiling, round milky globe lamps with small brass caps, small square white tiles. "+WHITE,
'modern':"Rounded polished aluminium pillars, white ceiling fins with rows of light between them, big rounded white ceramic wall bricks with dark joints. "+WHITE,
'sbahn':"Blue-grey riveted steel trusses, real thin wooden boards on the roof, sandstone arches around small warm windows, small white glazed bricks. "+WHITE,
'lesen':"Dark green riveted pillars, cream ceiling, round globe lamps, small square glazed tiles in deep blue as in the original. The big raised white letters on the wall are thick hand-made cream-white glazed ceramic letters; their exact shapes, dots and places must not change."}
NOTEXT="No text, no signs."
def old(n):return Image.open(O/f'{n}.webp').convert('RGB')
def size(n):return old(n).size
# name: picture, left edge, width of the section in that picture
SECT={}
for k in('hall','modern','sbahn'):SECT[f'{k}-wide-L']=(f'{k}-wide-white',0,1113);SECT[f'{k}-wide-R']=(f'{k}-wide-white',1007,1113);SECT[f'{k}-tall']=(f'{k}-tall-white',0,1082)
SECT['lesen-wide-C']=('lesen-wide',540,1720);SECT['lesen-wide-L']=('lesen-wide',0,1720);SECT['lesen-wide-R']=('lesen-wide',1080,1720);SECT['lesen-tall']=('lesen-tall',0,1280)
def back(n):
    f,x,w=SECT[n];h=size(f)[1];o=out(n)
    if w<h:
        s=o.width/1024;o=o.crop((0,0,o.width,round(1024*h/w*s)))
    return o.resize((w,h),Image.LANCZOS),x
def inp(n):
    f,x,w=SECT[n];b=old(f);h=b.height;extra=''
    if n.endswith('-wide-R') and n!='lesen-wide-R':
        o,_=back(n[:-1]+'L');b.paste(o.crop((0,0,1105,h)),(0,0));extra=DONE%'the narrow strip at the left edge'
    if n in('lesen-wide-L','lesen-wide-R'):
        o,cx=back('lesen-wide-C');b.paste(o.crop((8,0,1712,h)),(cx+8,0));extra=DONE%('the right two thirds' if n[-1]=='L' else 'the left two thirds')
    c=b.crop((x,0,x+w,h))
    if w<h:
        q=Image.new('RGB',(1024,1536),PAD);q.paste(c.resize((1024,round(1024*h/w)),Image.LANCZOS),(0,0));extra+='\nThe plain grey strip at the very bottom is only a margin and stays plain grey.'
        c=q
    else:c=c.resize((1536,1024),Image.LANCZOS)
    k=n.split('-')[0]
    return c,BASE%(KIND[k],'' if k=='lesen' else NOTEXT)+extra
def arr(i):return np.asarray(i.convert('RGB')).astype(np.float32).copy()
def img(a):return Image.fromarray(np.clip(a,0,255).astype(np.uint8))
def F(a,f):return np.asarray(Image.fromarray(np.clip(a*255,0,255).astype(np.uint8)).filter(f)).astype(np.float32)/255
def fit(a,o):
    """shift by a few pixels onto the old picture"""
    g=lambda z:np.abs(np.diff(z.mean(-1),axis=0))[:,:-1]+np.abs(np.diff(z.mean(-1),axis=1))[:-1]
    A,B=np.minimum(g(a),40),np.minimum(g(o),40);best=max(((A[8+y:-8+y or None][:B.shape[0]-16,8+x:A.shape[1]-8+x]*B[8:-8,8:-8]).sum(),x,y) for y in range(-7,8) for x in range(-7,8))
    print('   moved',best[1:]);h,w=a.shape[:2];return a[np.clip(np.arange(h)+best[2],0,h-1)][:,np.clip(np.arange(w)+best[1],0,w-1)]
def seam(A,ax,B,bx,xs):
    """A to the left, B to the right; B moves a few pixels until the tile lines run on, and the cut follows the best match"""
    best=None
    for dx in range(-14,15):
        for x in xs:
            if x-bx-dx-12<0:continue
            p=A[:,x-12:x+12];q=B[:,x-bx-dx-12:x-bx-dx+12]
            if p.shape!=q.shape:continue
            e=np.abs((p-p.mean((0,1)))-(q-q.mean((0,1)))).mean()+abs(dx)*.1
            if best is None or e<best[0]:best=(e,x,dx)
    e,x,dx=best;print('   seam',x,'shift',dx,'error',round(float(e),1))
    end=2800 if bx==1080 else bx+B.shape[1];out=np.zeros((A.shape[0],end,3),np.float32);out[:,:x]=A[:,:x]
    xx=np.clip(np.arange(x-4,end)-bx-dx,0,B.shape[1]-1);n=B[:,xx];k=np.clip(np.arange(len(xx))/8,0,1)[None,:,None]
    out[:,x-4:x+4]=A[:,x-4:x+4]*(1-k[:,:8])+n[:,:8]*k[:,:8];out[:,x+4:]=n[:,8:]
    level(out,x,1,400);return out
def join(f):
    if f.startswith('lesen-wide'):
        c,x=back('lesen-wide-C');l,_=back('lesen-wide-L');r,_=back('lesen-wide-R');return seam(seam(arr(l),0,arr(c),x,range(600,860)),0,arr(r),1080,range(1980,2200))
    if 'wide' in f:
        k=f[:-len('-white')];a=arr(old(f));l,_=back(k+'-L');r,_=back(k+'-R');a[:,:1105]=arr(l)[:,:1105];a[:,1105:]=arr(r)[:,1105-1007:];level(a,1105,1,500);return a
    return arr(back(f[:-len('-white')] if f.endswith('-white') else f)[0])
def box(z,s):
    s=max(1,int(s));z=z.astype(np.float64)
    for ax in(0,1):
        q=[(0,0),(0,0)];q[ax]=(s+1,s);c=np.cumsum(np.pad(z,q,mode='edge'),axis=ax);n=c.shape[ax]
        z=(np.take(c,range(2*s+1,n),ax)-np.take(c,range(0,n-2*s-1),ax))/(2*s+1)
    return z.astype(np.float32)
def split(a,Wo,Bo,kind=''):
    """a: the new white picture. Returns white and black"""
    r=((Bo+4)/(Wo+4)).mean(-1);dark=F(F(np.clip(r,0,1),ImageFilter.MinFilter(9)),ImageFilter.MaxFilter(9))
    m=np.clip((.62-dark)/.25,0,1);m=F(m,ImageFilter.MedianFilter(5))
    if kind=='hall':
        green=(a[...,1]-a[...,0]>12)|((a.mean(-1)<70)&(a[...,1]>=a[...,0]));green=F(green.astype(np.float32),ImageFilter.MedianFilter(5))>.5
        rows=(m>.5).mean(1)>.6;g=np.maximum.reduce([np.roll(m,k,1) for k in range(-9,10)]);m=np.where(rows[:,None],np.where(green,0,g),m)
    top={'modern2120':250,'sbahn2120':217}.get(kind+str(m.shape[1]))
    if top:m=m.copy();m[:top]=0;m[top:top+18]=np.maximum(m[top:top+18],m[top+18])
    m=F(m,ImageFilter.GaussianBlur(1))[...,None];wall=m[...,0]>.95
    med=np.median(a[wall],0);want=np.median(Wo[wall],0);gain=want/med;print('   wall',med,'->',want)
    a=a*(gain*m+(1-m)*np.clip(gain.mean(),.9,1.12))
    y=a.mean(-1);R=a.shape[1]/40
    blur=box
    w=wall.astype(np.float32);avg=blur(blur(y*w,R),R)/(blur(blur(w,R),R)+1e-3)
    face=w*(y>avg*.97);base=blur(blur(np.minimum(y,avg*1.25)*face,R),R)/(blur(blur(face,R),R)+1e-3)
    shine=np.clip(y-base*1.08,0,None)*1.5
    out_r=np.clip(blur(blur(np.where(wall,1,r),R/3),R/3),.6,1)[...,None]
    black=a*out_r*(1-m)+(shine[...,None]+a*.045)*m
    return a,black
def build(names,to):
    for f in names:
        print(f);o=arr(old(f));a=fit(join(f),o)
        if f.startswith('lesen'):img(a).save(to/f'{f}.webp',quality=80,method=6);continue
        k=f[:-6];w,b=split(a,o,arr(old(k+'-black')),k.split('-')[0]);img(w).save(to/f'{k}-white.webp',quality=80,method=6);img(b).save(to/f'{k}-black.webp',quality=80,method=6)
