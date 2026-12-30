import json,struct,glob,numpy as np,sys
def load(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+n]),b[20+n+8:]
CT={5126:('<f4',4),5123:('<u2',2),5121:('u1',1),5122:('<i2',2),5120:('i1',1),5125:('<u4',4)};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(j,b,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t,s=CT[a['componentType']];c=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);r=np.frombuffer(b,t,a['count']*c,o).reshape(-1,c).astype(float)
    if a.get('normalized'):r=r/{5122:32767,5120:127,5123:65535,5121:255}[a['componentType']]
    return r
if __name__=='__main__':
    for f in sorted(glob.glob('a/*.glb')):
        try:j,b=load(f)
        except Exception as e:print(f,'BAD',open(f,'rb').read(40));continue
        for a in j['animations']:print(f[2:-4],a['name'],len(a['channels']),round(max(j['accessors'][s['input']]['max'][0] for s in a['samplers']),2),{s.get('interpolation') for s in a['samplers']})
    j,b=load('a/rest-pose.glb')
    def pr(i,d):
        n=j['nodes'][i];print(' '*d+n.get('name','?'),np.round(n.get('translation',[0,0,0]),3).tolist(),np.round(n.get('rotation',[0,0,0,1]),2).tolist(),n.get('scale',''));[pr(c,d+1) for c in n.get('children',[])]
    for r in j['scenes'][0]['nodes']:pr(r,0)
