# Génère les calques du chat (32x32), indices : 0 transparent, 1 contour, 2 ombre, 3 remplissage, 4 accent
import json, sys
W=H=32
def blank(): return [[0]*W for _ in range(H)]
def ell(cx,cy,rx,ry):
    return {(x,y) for y in range(H) for x in range(W) if ((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1}
def tri(a,b,c):
    def s(p,q,r): return (p[0]-r[0])*(q[1]-r[1])-(q[0]-r[0])*(p[1]-r[1])
    out=set()
    for y in range(H):
        for x in range(W):
            p=(x+.5,y+.5); d1,d2,d3=s(p,a,b),s(p,b,c),s(p,c,a)
            if not ((d1<0 or d2<0 or d3<0) and (d1>0 or d2>0 or d3>0)): out.add((x,y))
    return out
def mirror(S): return {(W-1-x,y) for x,y in S}
def outline_fill(shape, grid, fill=3):
    for x,y in shape:
        edge=any((x+dx,y+dy) not in shape for dx,dy in((1,0),(-1,0),(0,1),(0,-1)))
        grid[y][x]=1 if edge else fill

def draw(g, shape, fill=3):
    for x,y in shape:
        if not (0<=x<W and 0<=y<H): continue
        edge=any((x+dx,y+dy) not in shape for dx,dy in((1,0),(-1,0),(0,1),(0,-1)))
        g[y][x]=1 if edge else fill
def body(tail_up=False, paw=False):
    g=blank()
    if tail_up: tail=ell(25.5,22.5,2.3,6)|ell(25.2,16.8,2.4,2.4)
    else: tail=ell(24.5,28,4.5,2.4)|ell(28,25,2.2,3)
    draw(g, tail)
    for x,y in (ell(25.2,16.6,2.4,1.8) if tail_up else ell(28.2,23.6,2.2,1.8)):
        if g[y][x]==3: g[y][x]=2
    draw(g, ell(16,24.5,9,7.2))                         # corps
    for x,y in ell(16,25.5,4.5,4.5):                     # ventre
        if g[y][x]==3: g[y][x]=3
    head=ell(16,12.5,10.5,8)|tri((5.5,11),(7.5,1.5),(14,6))|mirror(tri((5.5,11),(7.5,1.5),(14,6)))
    draw(g, head)
    for x,y in tri((7.5,9),(8.3,4),(12,6.5))|mirror(tri((7.5,9),(8.3,4),(12,6.5))):
        if g[y][x]==3: g[y][x]=4
    for x,y in ell(21,8,3.2,2.6):
        if g[y][x]==3: g[y][x]=2
    draw(g, ell(12.5,30,2.8,1.8)); draw(g, ell(19.5,30,2.8,1.8))   # pattes avant
    if paw:
        draw(g, ell(25,18.5,2.6,3.2)); draw(g, ell(26.5,13.5,3,3.4))
        for x,y in ell(26.5,13,1.5,1.5):
            if g[y][x]==3: g[y][x]=4
    return g
def put(g, pts, v):
    for x,y in pts: g[y][x]=v
EYE_L,EYE_R=(11,13),(20,13)
def eyes(kind):
    pts={}
    for ex,ey in (EYE_L,EYE_R):
        if kind=='open':
            for dx in (0,1):
                for dy in (0,1,2): pts[(ex+dx,ey+dy)]=1
            pts[(ex,ey)]=3
        elif kind=='blink':
            for dx in (-1,0,1,2): pts[(ex+dx,ey+2)]=1
        elif kind=='happy':
            pts.update({(ex-1,ey+2):1,(ex,ey+1):1,(ex+1,ey+1):1,(ex+2,ey+2):1})
        elif kind=='sad':
            for dx in (0,1):
                for dy in (1,2): pts[(ex+dx,ey+dy)]=1
            # sourcils tombants
            if ex<16: pts.update({(ex-1,ey-1):1,(ex,ey-1):1,(ex+1,ey-2):1})
            else: pts.update({(ex+2,ey-1):1,(ex+1,ey-1):1,(ex,ey-2):1})
        elif kind=='sleep':
            pts.update({(ex-1,ey+1):1,(ex,ey+2):1,(ex+1,ey+2):1,(ex+2,ey+1):1})
    return pts
def mouth(kind):
    n={(15,16):4,(16,16):4}
    if kind=='smile': n.update({(14,17):1,(15,18):1,(16,18):1,(17,17):1})
    elif kind=='open': n.update({(15,17):1,(16,17):1,(14,18):1,(17,18):1,(15,19):1,(16,19):1,(15,18):4,(16,18):4})
    elif kind=='sad': n.update({(15,18):1,(16,18):1,(14,19):1,(17,19):1})
    else: n.update({(15,17):1,(16,17):1})
    return n
CHEEKS={(8,16):4,(9,16):4,(22,16):4,(23,16):4}
COLLAR={(x,20):4 for x in range(11,21)}
BELL={(15,21):2,(16,21):2,(15,22):1,(16,22):1,(14,21):1,(17,21):1}

layers = {
  'base': body(False,False), 'baseTail': body(True,False),
  'manekiBase': body(False,True), 'manekiTail': body(True,True),
}
over = {f'eyes_{k}':eyes(k) for k in ('open','blink','happy','sad','sleep')}
over.update({f'mouth_{k}':mouth(k) for k in ('neutral','smile','open','sad')})
over['cheeks']=CHEEKS; over['collar']=COLLAR; over['bell']=BELL
def enc(g): return [''.join('.123 4'[v] if v!=4 else '4' for v in row) for row in g]
out={'layers':{k:enc(v) for k,v in layers.items()}, 'overlays':{k:[[x,y,v] for (x,y),v in d.items()] for k,d in over.items()}}
json.dump(out, open(sys.argv[1],'w'))
# Aperçu
from PIL import Image
pal={0:(240,234,220),1:(38,54,77),2:(160,150,135),3:(255,253,248),4:(214,69,69)}
def compose(base,*ovs):
    g=[r[:] for r in layers[base]]
    for o in ovs:
        for (x,y),v in over[o].items(): g[y][x]=v
    return g
combos=[('base','eyes_open','mouth_neutral'),('baseTail','eyes_blink','mouth_neutral'),('base','eyes_happy','mouth_open','cheeks'),
        ('base','eyes_sad','mouth_sad'),('base','eyes_sleep','mouth_neutral'),('baseTail','eyes_open','mouth_smile','collar','bell'),
        ('manekiBase','eyes_happy','mouth_smile','collar','bell','cheeks'),('manekiTail','eyes_open','mouth_smile','collar','bell')]
S=8; im=Image.new('RGB',(len(combos)*(W*S+8),H*S),(255,255,255))
for i,c in enumerate(combos):
    g=compose(*c)
    for y in range(H):
        for x in range(W):
            for yy in range(S):
                for xx in range(S): im.putpixel((i*(W*S+8)+x*S+xx,y*S+yy),pal[g[y][x]])
im.save(sys.argv[2])
