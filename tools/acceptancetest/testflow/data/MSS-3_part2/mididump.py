import sys, struct
def vlq(d,i):
    v=0
    while True:
        b=d[i]; i+=1; v=(v<<7)|(b&127)
        if b<128: return v,i
def dump(p):
    d=open(p,'rb').read(); i=14; out=[]; tn=0
    while i<len(d):
        ln=struct.unpack('>I',d[i+4:i+8])[0]; t=d[i+8:i+8+ln]; i+=8+ln; j=0; tick=0; rs=None; tn+=1
        while j<len(t):
            dt,j=vlq(t,j); tick+=dt; s=t[j]
            if s==0xFF:
                ty=t[j+1]; l,k=vlq(t,j+2); data=t[k:k+l]; j=k+l
                if ty in (1,3,4,0x51,0x58,0x59): out.append((tn,tick,'meta%02x'%ty,data.decode('latin1')))
            elif s in (0xF0,0xF7):
                l,k=vlq(t,j+1); j=k+l
            else:
                if s>=0x80: rs=s; j+=1
                n=2 if (rs&0xF0) not in (0xC0,0xD0) else 1
                ev=t[j:j+n]; j+=n
                if (rs&0xF0) in (0x90,0x80): out.append((tn,tick,'note%x'%(rs>>4),tuple(ev)))
    return out
a=dump(sys.argv[1]); b=dump(sys.argv[2])
na=[e for e in a if e[2].startswith('note')]; nb=[e for e in b if e[2].startswith('note')]
print('note events', len(na), len(nb), 'identical' if na==nb else 'DIFFER')
ma=[e for e in a if e[2].startswith('meta')]; mb=[e for e in b if e[2].startswith('meta')]
for x in ma:
    if x not in mb: print(' only 4.7.7:',x)
for x in mb:
    if x not in ma: print(' only main :',x)
