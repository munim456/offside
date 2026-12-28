import json,sys,glob
sys.argv=['x','1','1'];
from sprites import F
from PIL import Image
import os
O=os.path.expanduser('~/r/out/');D=os.path.expanduser('~/w/offside/art/');os.makedirs(D,exist_ok=True)
fr=[f[0] for f in F];C=12;W,H=150,176;R=-(-len(fr)//C);A=Image.new('RGBA',(C*W,R*H))
for i,n in enumerate(fr):A.paste(Image.open(O+f'sp_{n}.png'),((i%C)*W,(i//C)*H))
A.save(D+'men.webp',quality=82,alpha_quality=90,method=6)
B=Image.new('RGBA',(16*72,72))
for i in range(16):B.paste(Image.open(O+f'bl_{i:02d}.png'),(i*72,0))
B.save(D+'balls.webp',quality=82,method=6)
for p in glob.glob(O+'p_*.png'):
    n=os.path.basename(p)[2:-4]
    im=Image.open(p)
    if n.startswith('shirt'):im=im.crop(im.getbbox()).resize((132,int(132*im.crop(im.getbbox()).height/im.crop(im.getbbox()).width)))
    im.save(D+n+'.webp',quality=80,alpha_quality=88,method=6)
for n,w in(('full',1000),('attack',1000),('scene',1080),('wide',1500)):
    if os.path.exists(O+n+'.png'):
        im=Image.open(O+n+'.png').convert('RGB');im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS) if im.width>w else im;im.save(D+'pitch-'+n+'.webp',quality=74,method=6)
names={n:i for i,n in enumerate(fr)};print(json.dumps(fr))
