"""Tank, divan va mebel modellari -> assets/models3.js"""
import json, sys
sys.path.insert(0, __import__('os').path.dirname(__file__))
import bake2 as K
U = '/mnt/user-data/uploads/'; Z = '/tmp/bog/'
cfg = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else {}
T = lambda n, c, ni, t: 'trim'
items = {
 'tank': (U + '941a4ff6-Tank_by_Zayn_-_YWSyTmvGI2.glb', 6.8, cfg.get('tank', 0)),
 'couch': (U + 'd1c4f52e-Couch_by_CMHT_Oculus_-_aFwNuRNmcO5.glb', 1.0, cfg.get('couch', 0)),
 'dtable': (Z + 'Dining Table.glb', 1.0, 0), 'dchair': (Z + 'Dining Chair.glb', .45, 0),
 'bed': (Z + 'Wooden Bed.glb', 2.1, 0), 'bedside': (Z + 'Bedside Table.glb', .5, 0),
 'tallcab': (Z + 'Tall Cabinet.glb', .5, 0), 'shelves': (Z + 'Cabinet Shelves.glb', .9, 0),
 'oven': (Z + 'Kitchen Oven.glb', .65, 0), 'counter': (Z + 'Countertop.glb', 1.0, 0), 'sink': (Z + 'Countertop Sink.glb', .85, 0),
 'plate': (Z + 'Simple Plate.glb', .25, 0), 'bowl': (Z + 'Blue Bowl.glb', .2, 0), 'pot': (Z + 'Round Pot.glb', .3, 0), 'beer': (Z + 'Beer Bottle.glb', .115, 0),
}
out = {}
for k, (f, L, rot) in items.items():
    out[k] = K.static(f, L, rot, T, 1); print(k, round(out[k]['h'], 2), round(out[k]['w'], 2))
open(sys.argv[1], 'w').write('/* Tank (Zayn), divan (CMHT Oculus), mebel (Bouggles) — tools/bake3.py */\nwindow.CC=window.CC||{};CC.MODELS3=' + json.dumps(out, separators=(',', ':')) + ';\n')
