"""Hayvon (skinned) va mashina/statik modellarni siqilgan formatga o'giradi -> assets/models2.js"""
import json, sys, base64, zlib, io, struct
import numpy as np
sys.path.insert(0, __import__('os').path.dirname(__file__))
import bake_glb as B
from PIL import Image
U = '/mnt/user-data/uploads/'

def pack(P, Nn, cols, idx, frames_extra=()):
    """P: [F,V,3] float; Nn:[V,3]; cols [V,3] uint8; idx uint16 -> dict"""
    allp = P; mn = allp.reshape(-1, 3).min(0); mx = allp.reshape(-1, 3).max(0); rng = np.maximum(mx - mn, 1e-6)
    q = np.round((allp - mn) / rng * 65535).astype(np.uint16); qn = np.round(Nn * 127).astype(np.int8)
    raw = idx.astype(np.uint16).tobytes() + cols.tobytes() + qn.tobytes() + q.tobytes()
    return dict(v=int(P.shape[1]), t=int(len(idx) // 3), f=int(P.shape[0]), mn=[float(x) for x in mn], rng=[float(x) for x in rng], b=base64.b64encode(zlib.compress(raw, 9)[2:-4]).decode())

def skinned(path, length, gallop=True, nf=8):
    j, b = B.load(path); nodes = j['nodes']; N = len(nodes); parent = [-1] * N
    for i, n in enumerate(nodes):
        for c in n.get('children', []): parent[c] = i
    def local(i, ov):
        n = nodes[i]
        if 'matrix' in n: return np.array(n['matrix']).reshape(4, 4).T
        T = ov.get((i, 'translation'), n.get('translation', [0, 0, 0])); R = ov.get((i, 'rotation'), n.get('rotation', [0, 0, 0, 1])); S = ov.get((i, 'scale'), n.get('scale', [1, 1, 1]))
        M = np.eye(4); M[:3, :3] = B.qmat(R) * np.array(S)[None, :]; M[:3, 3] = T; return M
    def glob(ov):
        G = [None] * N
        def g(i):
            if G[i] is None: G[i] = local(i, ov) if parent[i] < 0 else g(parent[i]) @ local(i, ov)
            return G[i]
        for i in range(N): g(i)
        return G
    anims = {a['name'].split('|')[-1]: a for a in j['animations']}
    idle = anims['Idle']; walk = anims['Walk']; gal = anims.get('Gallop')
    prims = []
    for ni, n in enumerate(nodes):
        if 'mesh' in n and 'skin' in n:
            sk = j['skins'][n['skin']]; ibm = B.acc(j, b, sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
            for p in j['meshes'][n['mesh']]['primitives']:
                at = p['attributes']; mat = j['materials'][p['material']]['pbrMetallicRoughness'].get('baseColorFactor', [.8, .8, .8, 1])
                prims.append(dict(node=ni, joints=sk['joints'], ibm=ibm, pos=B.acc(j, b, at['POSITION']), nor=B.acc(j, b, at['NORMAL']), jj=B.acc(j, b, at['JOINTS_0']).astype(int), ww=B.acc(j, b, at['WEIGHTS_0']), idx=B.acc(j, b, p['indices']).ravel().astype(int), col=np.clip(np.array(mat[:3]), 0, 1) ** (1 / 2.2)))
    def skin(anim, t):
        G = glob(B.sample(j, b, anim, t)); P = []; Nn = []
        for pr in prims:
            JM = np.stack([G[jn] @ pr['ibm'][k] for k, jn in enumerate(pr['joints'])]); ph = np.concatenate([pr['pos'], np.ones((len(pr['pos']), 1))], 1); pos = np.zeros((len(ph), 3)); nor = np.zeros((len(ph), 3))
            for k in range(4):
                M = JM[pr['jj'][:, k]]; w = pr['ww'][:, k:k + 1]; pos += w * np.einsum('nij,nj->ni', M[:, :3, :], ph); nor += w * np.einsum('nij,nj->ni', M[:, :3, :3], pr['nor'])
            P.append(pos); Nn.append(nor)
        return np.concatenate(P), np.concatenate(Nn)
    dur = lambda a: max(B.acc(j, b, s['input']).max() for s in a['samplers'])
    P0, N0 = skin(idle, 0.0); frames = [P0] + [skin(walk, dur(walk) * k / nf)[0] for k in range(nf)]
    if gallop and gal: frames += [skin(gal, dur(gal) * k / nf)[0] for k in range(nf)]
    # o'lchash: z uzunligi
    ext = P0[:, 2].max() - P0[:, 2].min(); sc = length / ext; y0 = P0[:, 1].min(); cz = (P0[:, 2].max() + P0[:, 2].min()) / 2
    frames = [(f - np.array([0, y0, cz])) * sc for f in frames]
    Nn = N0 / (np.linalg.norm(N0, axis=1, keepdims=True) + 1e-9)
    idx = []; off = 0; cols = []
    for pr in prims: idx.append(pr['idx'] + off); off += len(pr['pos']); cols.append(np.tile(pr['col'], (len(pr['pos']), 1)))
    d = pack(np.stack(frames), Nn, (np.concatenate(cols) * 255).round().astype(np.uint8), np.concatenate(idx)); d['walk'] = nf; d['gallop'] = nf if (gallop and gal) else 0; return d

def static(path, length, rot=0, classify=None, yscale=1.0, flip_x=False, tex_default=(1, 1, 1)):
    j, b = B.load(path); nodes = j['nodes']; N = len(nodes); parent = [-1] * N
    for i, n in enumerate(nodes):
        for c in n.get('children', []): parent[c] = i
    def local(i):
        n = nodes[i]
        if 'matrix' in n: return np.array(n['matrix']).reshape(4, 4).T
        M = np.eye(4); M[:3, :3] = B.qmat(n.get('rotation', [0, 0, 0, 1])) * np.array(n.get('scale', [1, 1, 1]))[None, :]; M[:3, 3] = n.get('translation', [0, 0, 0]); return M
    G = {}
    def g(i):
        if i not in G: G[i] = local(i) if parent[i] < 0 else g(parent[i]) @ local(i)
        return G[i]
    imgs = {}
    def image(mi):
        if mi in imgs: return imgs[mi]
        im = j['images'][mi]; bv = j['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0); imgs[mi] = np.asarray(Image.open(io.BytesIO(b[o:o + bv['byteLength']])).convert('RGB')).astype(float) / 255; return imgs[mi]
    parts = {}; allv = []
    a = np.radians(rot); Ry = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    for ni, n in enumerate(nodes):
        if 'mesh' not in n: continue
        M = g(ni)
        for p in j['meshes'][n['mesh']]['primitives']:
            at = p['attributes']; mt = j['materials'][p['material']]; pb = mt['pbrMetallicRoughness']; fac = np.array(pb.get('baseColorFactor', [1, 1, 1, 1])[:3])
            pos = B.acc(j, b, at['POSITION']); idx = B.acc(j, b, p['indices']).ravel().astype(int)
            if 'NORMAL' in at: nor = B.acc(j, b, at['NORMAL'])
            else:
                nor = np.zeros_like(pos); tr = idx.reshape(-1, 3); fn = np.cross(pos[tr[:, 1]] - pos[tr[:, 0]], pos[tr[:, 2]] - pos[tr[:, 0]])
                for k in range(3): np.add.at(nor, tr[:, k], fn)
            pos = (np.concatenate([pos, np.ones((len(pos), 1))], 1) @ M.T)[:, :3] @ Ry.T; nor = (nor @ M[:3, :3].T) @ Ry.T
            if 'baseColorTexture' in pb and 'TEXCOORD_0' in at:
                tex = image(j['textures'][pb['baseColorTexture']['index']]['source']); uv = B.acc(j, b, at['TEXCOORD_0']); h, w = tex.shape[:2]
                x = (uv[:, 0] % 1) * (w - 1); y = (uv[:, 1] % 1) * (h - 1); x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); x1 = np.minimum(x0 + 1, w - 1); y1 = np.minimum(y0 + 1, h - 1); fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
                col = (tex[y0, x0] * (1 - fx) + tex[y0, x1] * fx) * (1 - fy) + (tex[y1, x0] * (1 - fx) + tex[y1, x1] * fx) * fy; col = np.clip(col * fac, 0, 1)
            else: col = np.tile(np.clip(fac, 0, 1) ** (1 / 2.2), (len(pos), 1))
            name = classify(mt.get('name', ''), col.mean(0), ni, 'baseColorTexture' in pb) if classify else 'trim'
            if name is None: continue
            parts.setdefault(name, []).append((pos, nor, col, idx)); allv.append(pos)
    A = np.concatenate(allv); ext = A[:, 2].max() - A[:, 2].min(); sc = length / ext; cx = (A[:, 0].max() + A[:, 0].min()) / 2; cz = (A[:, 2].max() + A[:, 2].min()) / 2; y0 = A[:, 1].min()
    out = {}
    for name, L in parts.items():
        P = []; Nn = []; C = []; I = []; off = 0
        for pos, nor, col, idx in L: P.append((pos - np.array([cx, y0, cz])) * np.array([sc, sc * yscale, sc])); Nn.append(nor / (np.linalg.norm(nor, axis=1, keepdims=True) + 1e-9)); C.append(col if name != 'paint' else np.ones_like(col) * np.clip(col / (col.max() + 1e-6) * 0 + 1, 0, 1)); I.append(idx + off); off += len(pos)
        out[name] = pack(np.concatenate(P)[None], np.concatenate(Nn), (np.concatenate(C) * 255).round().astype(np.uint8), np.concatenate(I))
    Pall = np.concatenate([np.concatenate([x[0] for x in L]) for L in parts.values()]); Pall = (Pall - np.array([cx, y0, cz])) * np.array([sc, sc * yscale, sc])
    return dict(parts=out, h=float(Pall[:, 1].max()), w=float(Pall[:, 0].max() - Pall[:, 0].min()))

def cls_quat(police=False, bar=True):
    def f(name, col, ni, tex):
        if name == 'White': return 'paint'
        if name == 'Windows': return 'glass'
        if name in ('Headlights', 'TailLights'): return 'lights'
        if name == 'BlueLights': return 'blue' if police else None
        if name == 'WhiteLights': return 'red' if police else None
        return 'trim'
    return f
def cls_camaro(name, col, ni, tex):
    return {'mat8': 'paint', 'mat17': 'glass', 'mat21': 'lights', 'mat13': 'lights', 'mat12': 'lights'}.get(name, 'trim')
def cls_lambo(name, col, ni, tex):
    return 'glass' if 'Glass' in name else 'trim'

if __name__ == '__main__':
    out = {}
    animals = dict(stag=('fc0112bc-Stag_by_Quaternius_-_tQdzbZ1Cmw.glb', 2.3), bull=('3517ff21-Bull_by_Quaternius_-_a8PIIYwF7r.glb', 2.5), cow=('a75b4f93-Cow_by_Quaternius_-_26zM1outCr.glb', 2.4), shiba=('8b7720f0-Shiba_Inu_by_Quaternius_-_y4wdQpg767.glb', .95), husky=('97091b05-Husky_by_Quaternius_-_wcWiuEqwzq.glb', 1.05))
    for k, (f, L) in animals.items(): out[k] = skinned(U + f, L); print(k, out[k]['v'], out[k]['t'], out[k]['f'])
    cfg = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else {}
    st = {
      'horse': ('f213fb11-Horse_by_Poly_by_Google_-_f0_m8hH9BI9.glb', 2.4, cfg.get('horse', 0), None, 1),
      'pug': ('bab3ca85-Pug_by_Smirnoff_Alexander_-_3nFZQW8yojl.glb', .7, cfg.get('pug', 0), None, 1),
      'moto': ('15cc1407-Motorcycle_by_Poly_by_Google_-_dse64pqMKAR.glb', 2.1, cfg.get('moto', 0), None, 1),
      'treadmill': ('7c42d4e8-Treadmill_by_CreativeTrio_-_9hYy4Zmk67.glb', 1.9, 0, None, 1),
      'dumbbell': ('65a981cc-Dumbell_by_Zsky_-_hOBP8R1z1f.glb', .6, 90, None, 1),
      'desk': ('9f77d9f4-Desk_by_Niko_Hokkanen_-_c406LNgto0n.glb', 1.1, 0, None, 1),
      'suv': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 4.8, 0, cls_quat(), 1),
      'pickup': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 5.3, 0, cls_quat(), 1),
      'van': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 5.3, 0, cls_quat(), 1.25),
      'police': ('82a503d5-Police_Car_by_Quaternius_-_BwwnUrWGmV.glb', 4.5, 0, cls_quat(True), 1),
      'sedan': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 4.5, 0, cls_quat(), 0.8),
      'hatch': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 3.8, 0, cls_quat(), 0.85),
      'classic': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 5.0, 0, cls_quat(), 0.8),
      'damas': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 3.6, 0, cls_quat(), 1.18),
      'labo': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 3.7, 0, cls_quat(), 1.0),
      'nexia': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 4.3, 0, cls_quat(), 0.8),
      'spark': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 3.6, 0, cls_quat(), 0.92),
      'matiz': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 3.5, 0, cls_quat(), 1.0),
      'cobalt': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 4.45, 0, cls_quat(), 0.82),
      'gentra': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 4.5, 0, cls_quat(), 0.84),
      'malibu': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 4.9, 0, cls_quat(), 0.78),
      'tracker': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 4.3, 0, cls_quat(), 0.95),
      'onix': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 4.4, 0, cls_quat(), 0.82),
      'captiva': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 4.7, 0, cls_quat(), 1.0),
      'equinox': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 4.65, 0, cls_quat(), 0.98),
      'tahoe': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 5.3, 0, cls_quat(), 1.12),
      'traverse': ('2e7c2c9d-SUV_by_Quaternius_-_xsMtZhBkxL.glb', 5.2, 0, cls_quat(), 1.05),
      'muscle': ('314a6a0a-Camaro_ZL1_2017_by_Kris_Tong_-_7bF7UVAoYRG.glb', 4.9, cfg.get('camaro', 0), cls_camaro, 1),
      'sport': ('314a6a0a-Camaro_ZL1_2017_by_Kris_Tong_-_7bF7UVAoYRG.glb', 4.4, cfg.get('camaro', 0), cls_camaro, 1),
      'super': ('6e193e30-CAR_Model_by_Ignition_Labs_-_5zUWP5UsLg-.glb', 4.6, cfg.get('lambo', 0), cls_lambo, 1),
    }
    for k, (f, L, rot, cl, ys) in st.items():
        out[k] = static(U + f, L, rot, cl, ys); print(k, {p: (d['v'], d['t']) for p, d in out[k]['parts'].items()}, round(out[k]['h'], 2), round(out[k]['w'], 2))
    open(sys.argv[1], 'w').write('/* Quaternius / Poly by Google / boshqalar (CC0 / CC-BY) modellari — tools/bake2.py bilan siqilgan. */\nwindow.CC=window.CC||{};CC.MODELS2=' + json.dumps(out, separators=(',', ':')) + ';\n')
