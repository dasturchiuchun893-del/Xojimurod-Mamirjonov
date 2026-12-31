"""GLB (Quaternius) -> siqilgan 'baked' animatsiya (idle + yurish kadrlari). Ishlatish: python3 tools/bake_glb.py out.js name=file.glb ..."""
import json, struct, sys, base64, zlib
import numpy as np

CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}

def load(path):
    d = open(path, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); off = 20 + n
    binlen = struct.unpack('<I', d[off:off + 4])[0]; b = d[off + 8:off + 8 + binlen]; return j, b

def acc(j, b, i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; dt = CT[a['componentType']]; nc = NC[a['type']]; cnt = a['count']
    start = bv.get('byteOffset', 0) + a.get('byteOffset', 0); stride = bv.get('byteStride') or nc * np.dtype(dt).itemsize
    if stride == nc * np.dtype(dt).itemsize:
        arr = np.frombuffer(b, dtype=dt, count=cnt * nc, offset=start).reshape(cnt, nc)
    else:
        arr = np.stack([np.frombuffer(b, dtype=dt, count=nc, offset=start + k * stride) for k in range(cnt)])
    arr = arr.astype(np.float64) if a.get('normalized') or dt == np.float32 else arr
    if a.get('normalized'):
        m = {np.uint8: 255., np.uint16: 65535., np.int8: 127., np.int16: 32767.}[dt]; arr = arr / m
    return arr

def qmat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])

def slerp(a, b, t):
    a = np.array(a); b = np.array(b); d = a @ b
    if d < 0: b = -b; d = -d
    if d > .9995: r = a + t * (b - a); return r / np.linalg.norm(r)
    th = np.arccos(d); return (np.sin((1 - t) * th) * a + np.sin(t * th) * b) / np.sin(th)

def sample(j, b, anim, t):
    out = {}
    for ch in anim['channels']:
        s = anim['samplers'][ch['sampler']]; times = acc(j, b, s['input']).ravel(); vals = acc(j, b, s['output'])
        tt = t % times[-1] if times[-1] > 0 else 0; k = int(np.searchsorted(times, tt, side='right')) - 1; k = max(0, min(k, len(times) - 1)); k2 = min(k + 1, len(times) - 1)
        f = 0 if k2 == k else (tt - times[k]) / (times[k2] - times[k]); path = ch['target']['path']
        if path == 'rotation': v = slerp(vals[k], vals[k2], f)
        else: v = vals[k] + (vals[k2] - vals[k]) * f
        out[(ch['target']['node'], path)] = v
    return out

def bake(path, nwalk=8):
    j, b = load(path); nodes = j['nodes']; N = len(nodes); parent = [-1] * N
    for i, n in enumerate(nodes):
        for c in n.get('children', []): parent[c] = i
    def local(i, ov):
        n = nodes[i]
        if 'matrix' in n and not any((i, p) in ov for p in ('translation', 'rotation', 'scale')): return np.array(n['matrix']).reshape(4, 4).T
        T = ov.get((i, 'translation'), n.get('translation', [0, 0, 0])); R = ov.get((i, 'rotation'), n.get('rotation', [0, 0, 0, 1])); S = ov.get((i, 'scale'), n.get('scale', [1, 1, 1]))
        M = np.eye(4); M[:3, :3] = qmat(R) * np.array(S)[None, :]; M[:3, 3] = T; return M
    def glob(ov):
        G = [None] * N
        def g(i):
            if G[i] is None: G[i] = local(i, ov) if parent[i] < 0 else g(parent[i]) @ local(i, ov)
            return G[i]
        for i in range(N): g(i)
        return G
    anims = {a['name'].split('|')[-1]: a for a in j['animations']}
    idle = next(a for k, a in anims.items() if k in ('Idle_Neutral', 'Man_Idle', 'Idle')); walk = next(a for k, a in anims.items() if k in ('Walk', 'Man_Walk'))
    prims = []
    for ni, n in enumerate(nodes):
        if 'mesh' in n and 'skin' in n:
            sk = j['skins'][n['skin']]; ibm = acc(j, b, sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
            for p in j['meshes'][n['mesh']]['primitives']:
                at = p['attributes']; mat = j['materials'][p['material']]['pbrMetallicRoughness'].get('baseColorFactor', [.8, .8, .8, 1])
                col = np.clip(np.array(mat[:3]), 0, 1) ** (1 / 2.2)
                prims.append(dict(node=ni, joints=sk['joints'], ibm=ibm, pos=acc(j, b, at['POSITION']), nor=acc(j, b, at['NORMAL']), jj=acc(j, b, at['JOINTS_0']).astype(int), ww=acc(j, b, at['WEIGHTS_0']), idx=acc(j, b, p['indices']).ravel().astype(int), col=col))
    def skin(ov):
        G = glob(ov); P = []; Nn = []
        for pr in prims:
            inv = np.linalg.inv(G[pr['node']]); JM = np.stack([G[jn] @ pr['ibm'][k] for k, jn in enumerate(pr['joints'])])
            ph = np.concatenate([pr['pos'], np.ones((len(pr['pos']), 1))], 1); pos = np.zeros((len(ph), 3)); nor = np.zeros((len(ph), 3))
            for k in range(4):
                M = JM[pr['jj'][:, k]]; w = pr['ww'][:, k:k + 1]
                pos += w * np.einsum('nij,nj->ni', M[:, :3, :], ph); nor += w * np.einsum('nij,nj->ni', M[:, :3, :3], pr['nor'])
            P.append(pos); Nn.append(nor)
        return np.concatenate(P), np.concatenate(Nn)
    def fr(anim, t): return skin(sample(j, b, anim, t))
    P0, N0 = fr(idle, 0.0); dur = max(s['input'] for s in [None] ) if False else None
    wd = max(acc(j, b, s['input']).max() for s in walk['samplers']); frames = [P0] + [fr(walk, wd * k / nwalk)[0] for k in range(nwalk)]
    y0 = min(f[:, 1].min() for f in frames[:1]); h = P0[:, 1].max() - y0; sc = 1.78 / h
    frames = [(f - np.array([0, y0, 0])) * sc for f in frames]
    Nn = N0 / (np.linalg.norm(N0, axis=1, keepdims=True) + 1e-9)
    idx = []; off = 0; cols = []
    for pr in prims: idx.append(pr['idx'] + off); off += len(pr['pos']); cols.append(np.tile(pr['col'], (len(pr['pos']), 1)))
    idx = np.concatenate(idx).astype(np.uint16); cols = (np.concatenate(cols) * 255).round().astype(np.uint8)
    allp = np.stack(frames); mn = allp.reshape(-1, 3).min(0); mx = allp.reshape(-1, 3).max(0); rng = np.maximum(mx - mn, 1e-6)
    q = np.round((allp - mn) / rng * 65535).astype(np.uint16)  # [F,V,3]
    qn = np.round(Nn * 127).astype(np.int8)
    raw = idx.tobytes() + cols.tobytes() + qn.tobytes() + q.tobytes()
    return dict(v=int(len(P0)), t=int(len(idx) // 3), f=len(frames), mn=[float(x) for x in mn], rng=[float(x) for x in rng], b=base64.b64encode(zlib.compress(raw, 9)[2:-4]).decode())

if __name__ == '__main__':
    out = sys.argv[1]; res = {}
    for a in sys.argv[2:]:
        name, f = a.split('='); res[name] = bake(f); print(name, res[name]['v'], 'verts', res[name]['t'], 'tris', len(res[name]['b']) // 1024, 'KB b64')
    open(out, 'w').write('/* Quaternius (CC0) qahramonlari, baked animatsiya. tools/bake_glb.py bilan yaratilgan. */\nwindow.CC=window.CC||{};CC.MODELS=' + json.dumps(res, separators=(',', ':')) + ';\n')
