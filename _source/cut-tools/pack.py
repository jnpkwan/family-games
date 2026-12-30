# Packs Google's MediaPipe nets for gameshow/cut/: tflite -> one small file with a JSON list of steps, then the weights. Only needed again for a newer net.
# pip install tflite numpy. Put these next to it, from https://storage.googleapis.com/mediapipe-models/ :
#   face_detector/blaze_face_short_range/float16/latest/blaze_face_short_range.tflite
#   image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite
#   face_landmarker/face_landmarker/float16/latest/face_landmarker.task (a zip: unpack it into lm/)
# Then: python3 pack.py 30000 (layers with more numbers than that are rounded to 8 bits)
import tflite, numpy as np, json, struct, sys
from tflite import Model, BuiltinOperator as B
names={v:k for k,v in vars(B).items() if isinstance(v,int)}
LIM=int(sys.argv[1]) if len(sys.argv)>1 else 30000
ACT={0:0,1:1,3:6}
def opts(o,C):
    t=o.BuiltinOptions(); c=C(); c.Init(t.Bytes,t.Pos); return c
def load(path,q8):
    m=Model.GetRootAs(open(path,'rb').read(),0); g=m.Subgraphs(0); T=[g.Tensors(i) for i in range(g.TensorsLength())]
    shape=lambda i:[int(T[i].Shape(k)) for k in range(T[i].ShapeLength())]
    W={}
    def const(i):
        b=m.Buffers(T[i].Buffer()); 
        if b.DataLength()==0: return None
        dt={0:np.float32,1:np.float16,2:np.int32}[T[i].Type()]; return np.frombuffer(b.DataAsNumpy().tobytes(),dt).reshape(shape(i) or [1])
    blob=bytearray(); steps=[]; alias={}
    def w(i,axis=None,quant=False):
        i=alias.get(i,i); a=const(i); a=np.asarray(a,dtype=np.float32)
        if quant and q8 and a.size>LIM:
            # one scale for each output channel
            ax=tuple(k for k in range(a.ndim) if k!=axis); s=np.abs(a).max(axis=ax); s[s==0]=1; sh=[1]*a.ndim; sh[axis]=-1; q=np.round(a/s.reshape(sh)*127).astype(np.int8)
            while len(blob)%2: blob.append(0)
            at=len(blob); blob.extend((s/127).astype(np.float32).tobytes()); blob.extend(q.tobytes()); return [2,at,list(a.shape),axis]
        while len(blob)%2: blob.append(0)
        at=len(blob); blob.extend(a.astype(np.float16).tobytes()); return [1,at,list(a.shape)]
    R=lambda i:alias.get(i,i)
    for k in range(g.OperatorsLength()):
        o=g.Operators(k); code=m.OperatorCodes(o.OpcodeIndex()); bc=max(code.BuiltinCode(),code.DeprecatedBuiltinCode()); n=names[bc]; I=[o.Inputs(i) for i in range(o.InputsLength())]; O=[o.Outputs(i) for i in range(o.OutputsLength())]; s=None
        if n=='CUSTOM': n=code.CustomCode().decode()
        if n=='DEQUANTIZE': alias[O[0]]=I[0]; continue
        if n in('CONV_2D','DEPTHWISE_CONV_2D'):
            c=opts(o,tflite.Conv2DOptions if n=='CONV_2D' else tflite.DepthwiseConv2DOptions); assert c.DilationHFactor()==1,'dil'
            if n!='CONV_2D': assert shape(I[1])[3]==shape(I[0])[3],'mult'
            s=dict(o='c' if n=='CONV_2D' else 'd',w=w(I[1],0 if n=='CONV_2D' else 3,n=='CONV_2D'),b=w(I[2]),s=[c.StrideH(),c.StrideW()],p=c.Padding(),a=ACT[c.FusedActivationFunction()])
        elif n=='Convolution2DTransposeBias':
            raw=bytes(o.CustomOptionsAsNumpy()); pad,sw,sh_=struct.unpack('<3i',raw[:12]); print('tconv',pad,sw,sh_,shape(I[0]),shape(I[1]),shape(O[0])); s=dict(o='t',w=w(I[1],0,True),b=w(I[2]),s=[sh_,sw],p=pad-1 if pad else 0)
        elif n=='PRELU': s=dict(o='r',w=w(I[1]))
        elif n in('RELU','HARD_SWISH','LOGISTIC'): s=dict(o={'RELU':'l','HARD_SWISH':'h','LOGISTIC':'g'}[n])
        elif n in('ADD','MUL'):
            c=opts(o,tflite.AddOptions if n=='ADD' else tflite.MulOptions); s=dict(o='+' if n=='ADD' else '*',a=ACT[c.FusedActivationFunction()])
            for j in I: assert const(R(j)) is None,('const in',n)
        elif n in('MAX_POOL_2D','AVERAGE_POOL_2D'):
            c=opts(o,tflite.Pool2DOptions); s=dict(o='m' if n[0]=='M' else 'v',f=[c.FilterHeight(),c.FilterWidth()],s=[c.StrideH(),c.StrideW()],p=c.Padding())
        elif n=='PAD': s=dict(o='p',q=const(R(I[1])).tolist())
        elif n=='RESIZE_BILINEAR':
            c=opts(o,tflite.ResizeBilinearOptions); s=dict(o='z',k=[int(c.AlignCorners()),int(c.HalfPixelCenters())])
        elif n=='CONCATENATION': s=dict(o='k',x=opts(o,tflite.ConcatenationOptions).Axis())
        elif n=='RESHAPE': s=dict(o='e')
        else: raise Exception(n)
        two=n in('ADD','MUL','CONCATENATION'); s['i']=[R(i) for i in (I if two else I[:1])]; s['t']=O[0]; s['h']=shape(O[0]); steps.append(s)
    j=json.dumps(dict(i=g.Inputs(0),h=shape(g.Inputs(0)),out=[g.Outputs(k) for k in range(g.OutputsLength())],s=steps),separators=(',',':')).encode()
    j+=b' '*(-(len(j)+4)%4); return struct.pack('<I',len(j))+j+bytes(blob)
for src,dst,q in (('blaze_face_short_range.tflite','find',0),('lm/face_landmarks_detector.tflite','face',1),('selfie_segmenter.tflite','person',0)):
    d=load(src,q); open(f'{dst}.bin','wb').write(d); print(dst,len(d))
