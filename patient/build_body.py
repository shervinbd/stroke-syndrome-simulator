"""Build the patient's body from the MakeHuman base mesh (CC0) and a hospital gown grown around it.

Writes site/body.json. Units are decimetres, +x is the patient's left, +y the head, +z the front.
"""
import json
import re
import numpy as np
import trimesh
from scipy.ndimage import distance_transform_edt, gaussian_filter
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
import fast_simplification
from common import b64, fbm, normals, occlusion, read_obj, tris

R = 'dl/mh/makehuman/data/'
OLD = .45
v, _, F, groups = read_obj(R + '3dobjs/base.obj')


def target(name):
    d = np.zeros_like(v)
    for line in open(R + 'targets/macrodetails/' + name + '.target'):
        if line.strip() and line[0] != '#':
            a = line.split()
            d[int(a[0])] = [float(x) for x in a[1:]]
    return d


for age, w in (('young', 1 - OLD), ('old', OLD)):
    v = v + w * (target('caucasian-male-' + age) + target(f'universal-male-{age}-averagemuscle-averageweight'))

# ---- skeleton: 163 bones folded into the few that a bedside examination needs ----
rig = json.load(open(R + 'rigs/default.mhskel'))
joint = {k: v[i].mean(0) for k, i in rig['joints'].items()}
head = lambda b: joint[rig['bones'][b]['head']]
tail = lambda b: joint[rig['bones'][b]['tail']]
BONES = [('root', None, 'root'), ('spine1', 'root', 'spine05'), ('spine2', 'spine1', 'spine03'), ('chest', 'spine2', 'spine01'), ('neck', 'chest', 'neck01'), ('head', 'neck', 'head')]
for s in 'LR':
    BONES += [(f'clav{s}', 'chest', f'clavicle.{s}'), (f'arm{s}', f'clav{s}', f'upperarm01.{s}'), (f'fore{s}', f'arm{s}', f'lowerarm01.{s}'), (f'twist{s}', f'fore{s}', f'lowerarm02.{s}'), (f'hand{s}', f'twist{s}', f'wrist.{s}'),
              (f'ind1{s}', f'hand{s}', f'finger2-1.{s}'), (f'ind2{s}', f'ind1{s}', f'finger2-2.{s}'), (f'fin1{s}', f'hand{s}', f'finger4-1.{s}'), (f'fin2{s}', f'fin1{s}', f'finger4-2.{s}'),
              (f'thumb1{s}', f'hand{s}', f'finger1-1.{s}'), (f'thumb2{s}', f'thumb1{s}', f'finger1-2.{s}'), (f'leg{s}', 'root', f'upperleg01.{s}'), (f'shin{s}', f'leg{s}', f'lowerleg01.{s}'), (f'foot{s}', f'shin{s}', f'foot.{s}')]
NAMES = [b[0] for b in BONES]


def fold(b):
    """Name of our bone that carries MakeHuman bone b."""
    s = b[-1] if b[-2:] in ('.L', '.R') else ''
    n = b.split('.')[0]
    m = re.match(r'finger(\d)-(\d)', n)
    if m:
        k, j = int(m[1]), int(m[2])
        return {1: 'thumb', 2: 'ind'}.get(k, 'fin') + ('1' if j == 1 else '2') + s
    for a, c in (('metacarpal', 'hand'), ('wrist', 'hand'), ('lowerarm01', 'fore'), ('lowerarm02', 'twist'), ('upperarm', 'arm'), ('shoulder', 'clav'), ('clavicle', 'clav'), ('upperleg', 'leg'), ('lowerleg', 'shin'), ('foot', 'foot'), ('toe', 'foot')):
        if n.startswith(a):
            return c + s
    if n in ('root', 'pelvis'):
        return 'root'
    if n in ('spine05', 'spine04'):
        return 'spine1'
    if n in ('spine03', 'spine02'):
        return 'spine2'
    if n in ('spine01', 'breast'):
        return 'chest'
    if n.startswith('neck'):
        return 'neck'
    return 'head'


W = np.zeros((len(v), len(BONES)))
for b, items in json.load(open(R + 'rigs/default_weights.mhw'))['weights'].items():
    a = np.array(items, float)
    W[a[:, 0].astype(int), NAMES.index(fold(b))] += a[:, 1]
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
J = np.array([head(b[2]) for b in BONES])

# ---- body surface below the head ----
quads = [f for f, g in zip(F, groups) if g == 'body']
T = tris(quads)[:, :, 0]
solid = trimesh.Trimesh(v[:13380], T, process=False)
Nb = normals(v[:13380], T)
wh = W[:, NAMES.index('head')]
keep = (v[T].mean(1)[:, 1] < 7.05) & (wh[T].max(1) < .6)
used = np.unique(T[keep])
index = np.full(len(v), -1)
index[used] = np.arange(len(used))
Tb = index[T[keep]]
P, NB, WB = v[used], Nb[used], W[used]

# the neck is drawn in to meet the neck of the face model
fv, _, fF, _ = read_obj('dl/ict/FaceXModel/generic_neutral_mesh.obj')
fv = fv[:9409] * .1 + [0, joint[rig['bones']['eye.L']['head']][1] - .374, joint[rig['bones']['eye.L']['head']][2] - .773]
HEAD = [0, float(joint[rig['bones']['eye.L']['head']][1] - .374), float(joint[rig['bones']['eye.L']['head']][2] - .773)]

# ---- colour: base skin, redder where blood lies near the surface, paler soles and palms ----
dist = lambda q, r: np.exp(-(np.linalg.norm(P - q, axis=1) / r) ** 2)
base = np.array([.80, .60, .50])
red = np.zeros(len(P))
pale = np.zeros(len(P))
for s in 'LR':
    red += .8 * dist(head(f'lowerarm01.{s}') + [0, 0, -.35], .45) + .7 * dist(head(f'lowerleg01.{s}') + [0, 0, .45], .6)
    for k in range(2, 6):
        for j in (1, 2, 3):
            red += .55 * dist(head(f'finger{k}-{j}.{s}'), .13)
        red += .8 * dist(tail(f'finger{k}-3.{s}'), .12)
    red += .5 * dist(tail(f'foot.{s}') + [0, 0, .7], .7)
    palm = np.cross(head(f'finger2-1.{s}') - head(f'wrist.{s}'), head(f'finger5-1.{s}') - head(f'wrist.{s}'))
    palm /= np.linalg.norm(palm)
    if s == 'L':
        palm = -palm
    hand = WB[:, [NAMES.index(b + s) for b in ('hand', 'ind1', 'ind2', 'fin1', 'fin2', 'thumb1', 'thumb2')]].sum(1)
    pale += hand * np.clip(NB @ palm * 1.6, 0, 1)
    pale += WB[:, NAMES.index('foot' + s)] * np.clip(-NB[:, 1] * 1.6, 0, 1)
    print('palm normal', s, palm.round(2))
mott = fbm(P, 1.6, 5) * .5 + fbm(P, 5, 9) * .3
C = base * (1 + .07 * mott[:, None])
C = C * (1 - np.clip(red, 0, 1)[:, None] * [.02, .17, .20]) * (1 - np.clip(pale, 0, 1)[:, None] * [-.05, .02, .02])

# nails: the outer half of the back of each finger end
for s in 'LR':
    for k in range(1, 6):
        a, b = head(f'finger{k}-3.{s}'), tail(f'finger{k}-3.{s}')
        ax = (b - a) / np.linalg.norm(b - a)
        t = (P - a) @ ax / np.linalg.norm(b - a)
        near = np.linalg.norm(P - a - np.outer((P - a) @ ax, ax), axis=1) < .16
        palm = np.cross(head(f'finger2-1.{s}') - head(f'wrist.{s}'), head(f'finger5-1.{s}') - head(f'wrist.{s}')) * (-1 if s == 'L' else 1)
        palm /= np.linalg.norm(palm)
        nail = near & (t > .45) & (t < 1.15) & (NB @ palm < -.55) & (k > 1)
        C[nail] = [.90, .68, .62]

# ---- gown: a loose shell around trunk, upper arms and thighs, closed over the gap between the legs ----
H = .055
lo, hi = np.array([-5.2, -3.6, -2.0]), np.array([5.2, 7.2, 2.6])
dim = np.ceil((hi - lo) / H).astype(int)
grid = np.stack(np.meshgrid(*[lo[i] + H * np.arange(dim[i]) for i in range(3)], indexing='ij'), -1)
vox = solid.voxelized(H * .8).fill()
inside = vox.is_filled(grid.reshape(-1, 3)).reshape(dim)
sd = (distance_transform_edt(~inside) - distance_transform_edt(inside)) * H
# cloth hangs straight across hollows: close the shape with a large ball, most of all below the hips
R1 = .55
closed = -(distance_transform_edt(distance_transform_edt(~inside) * H < R1) * H - R1)
low = np.clip((1.4 - grid[..., 1]) / 1.5, 0, 1)
R2 = 1.0
closed2 = -(distance_transform_edt(distance_transform_edt(~inside) * H < R2) * H - R2)
body = np.minimum(sd, np.where(np.abs(grid[..., 0]) < 2.9, closed * (1 - low) + closed2 * low, sd))
f = gaussian_filter(body, 1.6)
ease = .11 + .10 * np.clip((3.5 - grid[..., 1]) / 3, 0, 1) + .22 * np.clip((1.9 - grid[..., 1]) / 3, 0, 1)
for s, m in (('L', 1), ('R', -1)):
    a, b = head(f'upperarm01.{s}'), head(f'lowerarm01.{s}')
    t = np.clip(((grid - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1.2)
    off = np.linalg.norm(grid - a - t[..., None] * (b - a), axis=-1)
    ease = ease + .17 * t * np.clip((1.15 - off) / .3, 0, 1) * (grid[..., 0] * m > 1.9)
g = fbm(grid * [2.0, .55, 2.0], 1, 21).reshape(dim)
f = f - ease - .05 * g
gv, gt, _, _ = marching_cubes(f, 0)
gv = gv * H + lo
gt = gt[:, ::-1]
if trimesh.Trimesh(gv, gt, process=False).volume < 0:
    gt = gt[:, ::-1]


def sleeve(p):
    """How far along the upper arm a point lies; 1 is the elbow."""
    out = np.full(len(p), -1.)
    for s, m in (('L', 1), ('R', -1)):
        a, b = head(f'upperarm01.{s}'), head(f'lowerarm01.{s}')
        t = ((p - a) @ (b - a)) / ((b - a) @ (b - a))
        off = np.linalg.norm(p - a - t[:, None] * (b - a), axis=1)
        out = np.where((p[:, 0] * m > 1.75) & ((off < 1.0) | (p[:, 0] * m > 2.6)), t, out)
    return out


gv, gt = fast_simplification.simplify(gv.astype('f4'), gt.astype('i4'), target_count=15000)
gv = gv.astype(float)


def clip(V, T, val):
    """Keep the part where val < 0, cutting triangles along the zero line."""
    V, val = list(V), list(val)
    edge, out = {}, []

    def cut(i, j):
        k = (min(i, j), max(i, j))
        if k not in edge:
            t = val[i] / (val[i] - val[j])
            edge[k] = len(V)
            V.append(V[i] + t * (V[j] - V[i]))
            val.append(0.)
        return edge[k]
    for t in T:
        s = [val[i] < 0 for i in t]
        if all(s):
            out.append(list(t))
        elif any(s):
            poly = []
            for q in range(3):
                i, j = t[q], t[(q + 1) % 3]
                if s[q]:
                    poly.append(i)
                if s[q] != s[(q + 1) % 3]:
                    poly.append(cut(i, j))
            for q in range(1, len(poly) - 1):
                out.append([poly[0], poly[q], poly[q + 1]])
    out = np.array(out)
    u = np.unique(out)
    m = np.full(len(V), -1)
    m[u] = np.arange(len(u))
    return np.array(V)[u], m[out]


HEM = -2.8
gv, gt = clip(gv, gt, sleeve(gv) - .80)
gv, gt = clip(gv, gt, HEM - gv[:, 1])
# round neckline, lower at the front
nk = lambda p: 6.62 - .42 * np.clip(p[:, 2] / .9, -.3, 1.1)
gv, gt = clip(gv, gt, np.where(np.abs(gv[:, 0]) < 1.6, gv[:, 1] - nk(gv) - .35 * np.clip((np.abs(gv[:, 0]) - .55) / .5, 0, 1), -1))
part = trimesh.Trimesh(gv, gt, process=False).split(only_watertight=False)
m = max(part, key=lambda q: len(q.faces))
gv, gt = np.array(m.vertices), np.array(m.faces)
gn = normals(gv, gt)

# the gown follows the body beneath it, with the weights blurred so that the cloth stretches evenly
torso = np.nonzero((v[:13380, 1] < 7) & (W[:13380, [NAMES.index(b + s) for s in 'LR' for b in ('fore', 'twist', 'hand')]].sum(1) < .5))[0]
kd = cKDTree(v[torso])
d, i = kd.query(gv, 24)
w = np.exp(-(d / (d[:, :1] + .12)) ** 2)
GW = np.einsum('ij,ijk->ik', w, W[torso][i])
GW /= GW.sum(1, keepdims=True)
leg = np.clip((1.6 - gv[:, 1]) / 1.4, 0, 1)
for it in range(2):
    d, i = cKDTree(gv).query(gv, 14)
    GW = GW * .4 + .6 * GW[i].mean(1)
# between the thighs the cloth belongs to both legs
mid = leg * np.exp(-(gv[:, 0] / .75) ** 2)
L, Rr = NAMES.index('legL'), NAMES.index('legR')
tot = GW[:, L] + GW[:, Rr]
share = np.clip(.5 + gv[:, 0] / 2.2, 0, 1)
GW[:, L], GW[:, Rr] = tot * (GW[:, L] / np.maximum(tot, 1e-6) * (1 - mid) + share * mid), tot * (GW[:, Rr] / np.maximum(tot, 1e-6) * (1 - mid) + (1 - share) * mid)
GW /= GW.sum(1, keepdims=True)

# drop skin that the gown always covers
trunk = WB[:, [NAMES.index(b + s) for s in 'LR' for b in ('arm', 'fore', 'twist', 'hand', 'ind1', 'ind2', 'fin1', 'fin2', 'thumb1', 'thumb2')]].sum(1) < .3
up = sleeve(P)
hid = trunk & (P[:, 1] < 5.7) & (P[:, 1] > 1.8) | (up > -.5) & (up < .5) | trunk & (np.abs(P[:, 0]) > 1.15) & (P[:, 1] > 5) & (P[:, 1] < 6.35)
# plain dark shorts under the gown
C[trunk & (P[:, 1] > -1.75) & (P[:, 1] < 3)] = [.16, .20, .25]
# skin that lies against the gown at the armpit takes its colour, so that a pinched fold never shows through
C[(up > -.5) & (up < .68) | (np.abs(P[:, 0]) > 1.0) & (np.abs(P[:, 0]) < 1.95) & (P[:, 1] > 3) & (P[:, 1] < 6.2)] = [.62, .74, .79]
Tb = Tb[~hid[Tb].all(1)]
u = np.unique(Tb)
m2 = np.full(len(P), -1)
m2[u] = np.arange(len(u))
P, NB, WB, C, Tb = P[u], NB[u], WB[u], C[u], m2[Tb]


# ---- where each part starts, for the coloured maps of weakness and numbness: 0 trunk, 1 arm, 2 leg ----
def region(p, w):
    a = w[:, [NAMES.index(b + s) for s in 'LR' for b in ('arm', 'fore', 'twist', 'hand', 'ind1', 'ind2', 'fin1', 'fin2', 'thumb1', 'thumb2')]].sum(1)
    l = w[:, [NAMES.index(b + s) for s in 'LR' for b in ('leg', 'shin', 'foot')]].sum(1)
    return np.stack([a, l], 1)


allm = trimesh.util.concatenate([trimesh.Trimesh(P, Tb, process=False), trimesh.Trimesh(gv, gt, process=False)])
AOb = occlusion(P, NB, trimesh.Trimesh(P, Tb, process=False), 64, 1.2)
AOg = occlusion(gv, gn, trimesh.Trimesh(gv, gt, process=False), 64, 1.0)


def pack(p, t, w, ao, col=None):
    k = np.argsort(-w, 1)[:, :4]
    q = np.take_along_axis(w, k, 1)
    q = np.round(q / q.sum(1, keepdims=True) * 255)
    q[:, 0] += 255 - q.sum(1)
    o = dict(n=len(p), p=b64(np.round(p * 3000).astype('<i2')), i=b64(t.astype('<u2')), k=b64(k.astype('u1')), w=b64(q.astype('u1')), ao=b64(np.round(ao * 255).astype('u1')), r=b64(np.round(region(p, w) * 255).astype('u1')))
    if col is not None:
        o['c'] = b64(np.round(np.clip(col, 0, 1) * 255).astype('u1'))
    return o


out = dict(q=1 / 3000, bones=[[b, NAMES.index(p) if p else -1, J[k].round(3).tolist()] for k, (b, p, _) in enumerate(BONES)], tip={s: tail(f'finger2-3.{s}').round(3).tolist() for s in 'LR'}, head=[round(x, 4) for x in HEAD],
           body=pack(P, Tb, WB, AOb, C), gown=pack(gv, gt, GW, AOg))
json.dump(out, open('../site/body.json', 'w'), separators=(',', ':'))
print('body', len(P), len(Tb), 'gown', len(gv), len(gt), 'body.json', round(len(json.dumps(out)) / 1e3), 'kB', 'head', HEAD)
