# cut.py ids… -> cut/name.png (920x673), using the white gaps between the four
import sys,json,os,numpy as np
from PIL import Image,ImageEnhance as E,ImageFilter as F
os.makedirs('cut',exist_ok=True);plan=json.load(open('plan.json'))
def spans(w):
  s=[];a=None
  for i,x in enumerate(list(w)+[True]):
    if not x and a is None:a=i
    if x and a is not None:
      if i-a>120:s.append((a,i))
      a=None
  return s
for k in sys.argv[1:]:
  m=Image.open(f'sheets/{k}.jpg').convert('RGB');g=np.asarray(m).min(2)
  X=spans((g>225).mean(0)>.9);Y=spans((g>225).mean(1)>.9)
  if len(X)!=2 or len(Y)!=2: print('CHECK',k,X,Y);continue
  for i,n in enumerate(plan[k]):
    x,y=X[i%2],Y[i//2];c=m.crop((x[0]+1,y[0]+1,x[1]-1,y[1]-1)).resize((920,673),Image.LANCZOS).filter(F.UnsharpMask(1.6,70,2))
    E.Contrast(E.Color(c).enhance(1.18)).enhance(1.06).save(f'cut/{n}.png')
  print(k,X,Y)
