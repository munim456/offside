# turns pic/*.png into the app's .webp files
from PIL import Image
import os
A='/root/w/offside/art/'
def sv(n,size=None,q=80,**k):
    i=Image.open(f'pic/{n}.png')
    i=i.convert('RGB') if n.startswith('pitch') else i.convert('RGBA')
    if size:i=i.resize(size,Image.LANCZOS)
    o=os.path.getsize(A+n+'.webp');i.save(A+n+'.webp',quality=q,alpha_quality=88,method=6);print(n,i.size,o,os.path.getsize(A+n+'.webp'))
for n in('full','wide','attack','scene'):sv('pitch-'+n,q=62)
sv('men',q=74);sv('balls');sv('ballp',(420,420));sv('big-kit',(720,980));sv('big-chain',(720,980))
for n in'freekick goalkick kickoff offside penalty tackle throwin waiting keeper players inout corner goalp redcard'.split():
    s=Image.open(A+n+'.webp').size;sv(n,s)
