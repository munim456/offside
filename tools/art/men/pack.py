import json,base64
O='/root/m/out/';h=json.load(open(O+'men.json'));m=json.load(open(O+'moves.json'));r=open(O+'men.raw','rb').read();q=open(O+'moves.raw','rb').read()
for l in h['looks'].values():l.pop('back')
h['moves']={k:{a:b for a,b in v.items() if a!='gap'} for k,v in m.items()};h['cut']=len(r)
open('/root/w/offside/art/men-data.js','w').write('/* The footballers: body shapes made from MakeHuman (CC0) and movement from mocap.cs.cmu.edu. Made by tools/art/men. */\nconst MEN='+json.dumps(h,separators=(',',':'))+';\nMEN.raw="'+base64.b64encode(r+q).decode()+'";\n')
import shutil
for f in('man-a','man-b','man-c','cloth'):shutil.copy(O+f+'.webp','/root/w/offside/art/')
