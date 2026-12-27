# mksheet.py out a b c d : 2x2 sheet of originals, white gaps
import sys
from PIL import Image
o=Image.new('RGB',(1864,1398),'white')
for i,n in enumerate(sys.argv[2:6]): o.paste(Image.open(f'in/{n}.png').resize((920,687),Image.LANCZOS),(i%2*944,i//2*711))
o.save(sys.argv[1])
