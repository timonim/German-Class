import subprocess,sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageFilter,ImageDraw
W=Path(__file__).parent; S=W/'s'; M=W/'master'; SC=Path('assets/scenes')
REF=S/'practice-L/out.png'
STYLE=(W/'style.txt').read_text()
REFT="\nThe second attached picture is a FINISHED photograph from the same set. Match its material, light, brightness and colours exactly (do not copy its content).\n"
DONE="\nIn the first picture %s is ALREADY the finished photograph: leave that part exactly as it is and carry its material, light, colours and every line on seamlessly through the rest, so no border can be seen.\n"
def out(n,size=None):
    i=Image.open(S/n/'out.png').convert('RGB'); return i.resize(size,Image.LANCZOS) if size else i
def ramp(w,h,left=0,right=0):
    m=Image.new('L',(w,h),255);p=ImageDraw.Draw(m)
    for x in range(left): p.line((x,0,x,h),fill=int(255*x/left))
    for x in range(right): p.line((w-1-x,0,w-1-x,h),fill=int(255*x/right))
    return m
def floorL(n): return Image.open(M/f'{n}.png').crop((0,580,1731,1734)).resize((1536,1024),Image.LANCZOS),''
def floorR(n):
    f=Image.open(M/f'{n}.png').convert('RGB'); f.paste(out(f'{n}-L',(1731,1154)).crop((0,0,1701,1154)),(0,580))
    return f.crop((869,580,2600,1734)).resize((1536,1024),Image.LANCZOS),DONE%'the left half'
def streetbase():
    a=Image.open(SC/'street-wide.webp').convert('RGBA');g=Image.new('RGBA',a.size,(196,221,235,255));g.alpha_composite(a);return g.convert('RGB')
def streetL(): return streetbase().crop((0,360,2340,1920)).resize((1536,1024),Image.LANCZOS),''
def streetR():
    f=streetbase(); f.paste(out('street-L',(2340,1560)).crop((0,0,2300,1560)),(0,360)); return f.crop((540,360,2880,1920)).resize((1536,1024),Image.LANCZOS),DONE%'the left three quarters'
def tall():
    a=Image.open(SC/'street-tall.webp').convert('RGBA');g=Image.new('RGBA',a.size,(196,221,235,255));g.alpha_composite(a);return g.convert('RGB').resize((1024,1536),Image.LANCZOS),''
def strip(x): return Image.open(M/'strip1.png').crop((x,0,x+1536,1024)),''
def fill(x,l,r):
    f=Image.open(M/'strip1.png').convert('RGB'); f.paste(out(f'strip-{l}').crop((0,0,1526,1024)),(l,0)); f.paste(out(f'strip-{r}').crop((10,0,1536,1024)),(r+10,0))
    return f.crop((x,0,x+1536,1024)),DONE%'the part at the left edge and the part at the right edge'
def doors():
    a=Image.open(SC/'train-u-doors.webp').convert('RGBA');g=Image.new('RGBA',a.size,(208,208,208,255));g.alpha_composite(a);g=g.convert('RGB').resize((969,1536),Image.LANCZOS)
    c=Image.new('RGB',(1024,1536),(208,208,208));c.paste(g,(27,0));return c,''
def props():
    c=Image.new('RGB',(1536,1024),(150,150,150))
    for n,x,y,w,h in PROPS:
        a=Image.open(SC/f'{n}.webp').convert('RGBA').resize((w,h),Image.LANCZOS);c.paste(a,(x,y),a)
    return c,"\nThe picture shows blank ceramic signs, speech bubbles and buttons lying on a plain grey table. They stay blank, plain and evenly lit in the middle, because text will be printed there. Every outline stays exactly the same.\n"
PROPS=[('bubble-ticket',12,20,822,257),('bubble-return',862,20,644,257),('bubble-order',12,310,563,257),('bubble-tea',612,310,517,257),('button',1200,310,250,257),('sign',12,620,1200,296),('button-blue',1240,640,250,256)]
J={'sounds-L':lambda:floorL('sounds'),'lessons-L':lambda:floorL('lessons'),'street-L':streetL,'street-tall':tall,'props':props,'doors':doors,
 **{f'strip-{x}':(lambda x=x:strip(x)) for x in(0,2200,4400,6232)},
 **{f'{n}-R':(lambda n=n:floorR(n)) for n in('sounds','lessons','practice')},'street-R':streetR,
 'strip-1100':lambda:fill(1100,0,2200),'strip-3300':lambda:fill(3300,2200,4400),'strip-5316':lambda:fill(5316,4400,6232)}
def run(k):
    d=S/k;d.mkdir(exist_ok=True);im,extra=J[k]();im.save(d/'in.png');(d/'out.png').unlink(missing_ok=True)
    r=subprocess.run(['codex','exec','--skip-git-repo-check','-s','workspace-write','-i','in.png','-i',str(REF),'--',STYLE+REFT+extra],cwd=d,stdin=subprocess.DEVNULL,capture_output=True,text=True,timeout=570)
    (d/'log.txt').write_text(r.stdout+r.stderr);ok=(d/'out.png').exists();return k,ok and Image.open(d/'out.png').size
if __name__=='__main__':
    with ThreadPoolExecutor(8) as p:
        for r in p.map(run,sys.argv[1:]):print(*r,flush=True)
