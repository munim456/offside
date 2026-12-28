import sys,json
sys.argv=['x','1','1']
from sprites import F
from PIL import Image
import os
O=os.path.expanduser('~/r/out/');D=os.path.expanduser('~/w/offside/art/')
fr=[f[0] for f in F];C=12;W,H=210,246;R=-(-len(fr)//C);A=Image.new('RGBA',(C*W,R*H))
for i,n in enumerate(fr):A.paste(Image.open(O+f'm/sp_{n}.png'),((i%C)*W,(i//C)*H))
A.save(D+'men.webp',quality=78,alpha_quality=85,method=6);print(A.size,os.path.getsize(D+'men.webp'))
B=Image.new('RGBA',(16*108,108))
for i in range(16):B.paste(Image.open(O+f'm/bl_{i:02d}.png'),(i*108,0))
B.save(D+'balls.webp',quality=82,method=6)
for n in('kit','chain'):Image.open(O+f'm/big_{n}.png').save(D+f'big-{n}.webp',quality=82,alpha_quality=88,method=4)
print(json.dumps(fr))
