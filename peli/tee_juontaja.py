"""Uutistenlukija kuvapalvelun kuvista: tv/luk_<maa>.jpg (1280x960), tv/suu_<maa>.jpg (suun kuvasarja) ja tv/silm_<maa>.jpg (räpäytys).
  python3 tee_juontaja.py KANSIO us su
KANSIO: <maa>_0.png (peruskuva 2048x1536, suu kiinni) ja <maa>_1..8.png (sama kuva, vain suu tai silmät muutettu: 1 raollaan, 2 e, 3 a, 4 i, 5 u, 6 f, 7 silmät kiinni, 8 puoliksi).
Asentojen välit lasketaan optisesta virtauksesta, joten suu liikkuu liukuvasti eikä hyppää. Sarja: rivi 0 = avautuminen (kiinni → raollaan → e → a), rivi 1 = leveä (kiinni → i), rivi 2 = pyöreä (kiinni → u).
Tarvitsee: pip install opencv-python-headless. Tulostaa paikat tv.js:n taulukkoon JUO."""
import sys,json,numpy as np,cv2
K=sys.argv[1].rstrip('/')+'/';N=13;SK=1280/2048
# suun ja silmien keskikohta ja koko peruskuvassa (2048)
P={'us':dict(suu=(762,646),silm=(761,527),pää=(766,530,142,200)),'su':dict(suu=(728,562),silm=(727,432),pää=(727,445,162,205))}
SW,SH,EW,EH=300,250,300,110
lue=lambda n:cv2.imread(K+n+'.png').astype(np.float32)
def kohdista(b,v,cx,cy):
    # pieni siirto ja mittakaava: verrataan otsaa ja nenää, joissa mikään ei muutu
    g=lambda a:cv2.GaussianBlur(cv2.cvtColor(a.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY),(5,5),0);x0,y0,x1,y1=cx-230,cy-330,cx+230,cy+20
    M=np.eye(2,3,dtype=np.float32);mk=np.zeros((y1-y0,x1-x0),np.uint8);mk[:170]=255;mk[215:300,150:310]=255
    try:_,M=cv2.findTransformECC(g(b)[y0:y1,x0:x1],g(v)[y0:y1,x0:x1],M,cv2.MOTION_AFFINE,(3,80,1e-5),mk,5)
    except cv2.error as e:print('ei kohdistu',e)
    T=np.array([[1,0,x0],[0,1,y0],[0,0,1]],np.float32);A=T@np.vstack([M,[0,0,1]])@np.linalg.inv(T);return cv2.warpAffine(v,A[:2],(v.shape[1],v.shape[0]),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
def reuna(w,h,p):
    y,x=np.mgrid[0:h,0:w].astype(np.float32);r=np.maximum(abs(x-w/2+.5)/(w/2),abs(y-h/2+.5)/(h/2))**1;e=np.sqrt(((x-w/2)/(w/2))**2+((y-h/2)/(h/2))**2);return np.clip((1-np.maximum(r*.98,e*.9))/p,0,1)[...,None]**.8
def pala(b,v,c,w,h,p=.22):
    x,y=c[0]-w//2,c[1]-h//2;B=b[y:y+h,x:x+w];V=v[y:y+h,x:x+w];m=reuna(w,h,p)
    # sävy samaksi reunoilla: hidas väriero pois
    d=B-V;e=np.exp(-((1-m)-1)**2/.18);D=cv2.GaussianBlur(d*e,(0,0),34)/(cv2.GaussianBlur(np.repeat(e,3,2),(0,0),34)+1e-3);V=V+D;return B*(1-m)+V*m
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);dis.setFinestScale(0)
def virta(a,b):
    g=lambda q:cv2.cvtColor(q.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY);return cv2.GaussianBlur(dis.calc(g(a),g(b),None),(0,0),2.2)
def vaan(a,f,t):
    h,w=a.shape[:2];y,x=np.mgrid[0:h,0:w].astype(np.float32);return cv2.remap(a,x+f[...,0]*t,y+f[...,1]*t,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def vali(a,b,t):
    if t<=0:return a
    if t>=1:return b
    return vaan(a,virta(b,a),t)*(1-t)+vaan(b,virta(a,b),1-t)*t
def ketju(L,n):# n kuvaa tasaisin välein asentojen L läpi
    o=[]
    for i in range(n):q=i/(n-1)*(len(L)-1);k=min(int(q),len(L)-2);o.append(vali(L[k],L[k+1],q-k))
    return o
O={}
for m in sys.argv[2:]:
    p=P[m];b=lue(m+'_0');cx,cy=p['suu'];V={i:kohdista(b,lue(f'{m}_{i}'),cx,cy) for i in range(1,9)};B=lambda i:pala(b,V[i],p['suu'],SW,SH)
    x,y=cx-SW//2,cy-SH//2;k0=b[y:y+SH,x:x+SW];s1,s2,s3,s4,s5,s6=[B(i) for i in range(1,7)]
    R=[ketju([k0,s1,s2,s3],N),ketju([k0,s6,s4],N),ketju([k0,s5],N)]
    w,h=round(SW*SK),round(SH*SK);A=np.vstack([np.hstack([cv2.resize(q,(w,h),interpolation=cv2.INTER_AREA) for q in r]) for r in R]);cv2.imwrite(f'tv/suu_{m}.jpg',A.clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,90])
    ex,ey=p['silm'];e0=b[ey-EH//2:ey+EH//2,ex-EW//2:ex+EW//2];E=[e0]+[pala(b,V[i],p['silm'],EW,EH,.3) for i in(8,7)];E=ketju(E,5);ew,eh=round(EW*SK),round(EH*SK)
    cv2.imwrite(f'tv/silm_{m}.jpg',np.hstack([cv2.resize(q,(ew,eh),interpolation=cv2.INTER_AREA) for q in E]).clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,90])
    cv2.imwrite(f'tv/luk_{m}.jpg',cv2.resize(b,(1280,960),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,90])
    r=lambda v:round(v/2048*640,2);O[m]=dict(suu=[r(x),r(y),r(SW),r(SH)],silm=[r(ex-EW//2),r(ey-EH//2),r(EW),r(EH)],pää=[round(p['pää'][0]/2048,4),round(p['pää'][1]/1536,4),round(p['pää'][2]/2048,4),round(p['pää'][3]/1536,4)])
print(json.dumps(O,ensure_ascii=False))
