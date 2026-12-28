"""python fast.py IN.mp4 OUT.mp4 : puts the index first, so the film starts before it has fully downloaded"""
import sys,struct
b=open(sys.argv[1],'rb').read();A=[];i=0
while i<len(b):
    n,k=struct.unpack('>I4s',b[i:i+8]);h=8
    if n==1:n=struct.unpack('>Q',b[i+8:i+16])[0]
    if n==0:n=len(b)-i
    A.append((k,b[i:i+n]));i+=n
moov=bytearray(next(x for k,x in A if k==b'moov'));p=0
while (p:=moov.find(b'stco',p))>=0:
    c=struct.unpack('>I',moov[p+8:p+12])[0]
    for j in range(c):q=p+12+j*4;moov[q:q+4]=struct.pack('>I',struct.unpack('>I',moov[q:q+4])[0]+len(moov))
    p+=4
assert b'co64' not in moov
o=b''
for k,x in A:
    if k==b'moov':continue
    o+=x
    if k==b'ftyp':o+=bytes(moov)
assert len(o)==len(b);open(sys.argv[2],'wb').write(o)
