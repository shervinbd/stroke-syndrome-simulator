"""Make the patient's face from ICT FaceKit (MIT licence): one symmetrical, invented identity, expression shapes, occlusion and a painted skin.

Writes ../site/face.json, ../site/skin.jpg and ../site/skinbump.jpg. Units are centimetres. +x is the patient's left.
"""
import json
import numpy as np
import trimesh
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from common import b64, fbm, noise, normals, occlusion, read_obj, smooth, tris, weld

D = 'dl/ict/FaceXModel/'
PARTS = dict(skin=(0, 11144), socket=(11144, 13226), eyebed=(13226, 14034), gums=(14034, 17006), teeth=(17006, 21496), wet=(24692, 25018), lash=(25304, 26384))
SHAPES = '''browDown browInnerUp browOuterUp cheekSquint eyeBlink eyeLookDown eyeLookUp eyeSquint eyeWide mouthDimple mouthFrown
mouthLowerDown mouthSmile mouthStretch mouthUpperUp noseSneer mouthPress'''.split()
SINGLE = 'jawOpen mouthLeft mouthRight mouthFunnel mouthPucker mouthClose'.split()

v0, vt, faces, _ = read_obj(D + 'generic_neutral_mesh.obj')
rng = np.random.default_rng(101)
coef = rng.normal(0, .75, 100)
coef[40:] = 0
ident = sum(c * (read_obj(D + f'identity{i:03}.obj')[0] - v0) for i, c in enumerate(coef) if c)
mirror = cKDTree(v0).query(v0 * [-1, 1, 1])[1]          # signs must come from the stroke, so the face itself is symmetrical
ident = (ident + ident[mirror] * [-1, 1, 1]) / 2
V = v0 + ident
eye = {}
for s, (a, b) in dict(L=(21451, 22221), R=(23021, 23791)).items():
    p = V[a:b]
    r = (p[:, 0].max() - p[:, 0].min()) / 2
    eye[s] = [float((p[:, 0].max() + p[:, 0].min()) / 2), float((p[:, 1].max() + p[:, 1].min()) / 2), float(p[:, 2].min() + r), float(r)]

tv, part = [], []
for i, (k, (a, b)) in enumerate(PARTS.items()):
    t = tris(faces[a:b])
    tv.append(t)
    part.append(len(t))
tv = np.concatenate(tv)
src, uvi, T = weld(V, tv)
P, UV = V[src], vt[uvi]
print('vertices', len(P), 'triangles', len(T), dict(zip(PARTS, part)))

mesh = trimesh.Trimesh(V, np.concatenate([tris(faces[:11144])[:, :, 0], tris(faces[13226:14034])[:, :, 0], tris(faces[21496:22296])[:, :, 0], tris(faces[23094:23894])[:, :, 0]]), process=False)
N = normals(V, tris(faces[:21496])[:, :, 0])
AO = occlusion(V, N, mesh)[src]
teeth = np.unique(T[sum(part[:4]):sum(part[:5])])
AO[teeth] = .45 + .55 * AO[teeth]

# ---- painted skin: colour and fine relief, worked out in 3D so that there are no seams ----
S = 1024


def paint(p, face):
    """Colour (linear 0..1) and height for points on the skin."""
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    ax = np.abs(x)
    blob = lambda cx, cy, cz, sx, sy=None, sz=None: np.exp(-(((ax - cx) / sx) ** 2 + ((y - cy) / (sy or sx)) ** 2 + ((z - cz) / (sz or sx)) ** 2))
    base = np.array([.80, .585, .465])
    red = np.array([.74, .37, .31])
    c = np.broadcast_to(base, p.shape).copy()
    mix = lambda c, col, w: c + (np.array(col) - c) * np.clip(w, 0, 1)[..., None]
    n1 = fbm(p, .35, 3)
    n2 = fbm(p, 1.7, 9)
    n3 = fbm(p, 6.5, 21, 3)
    c = mix(c, red, .34 * blob(4.3, .6, 8, 2.3, 1.7, 3.5) + .42 * blob(0, .5, Z['nose'], 1.5, 1.2, 1.8) + .30 * blob(1.3, -.6, Z['nose'] - 2, .8) + .16 * blob(0, -6.2, 10, 1.8, 1.2, 2) + .5 * smooth(6.9, 8.4, ax) * smooth(-2.5, -.5, y) * (1 - smooth(5.5, 7, y)))
    c = mix(c, [.62, .37, .36], .34 * blob(3.2, 2.6, 9.3, 1.7, .55, 1.6) + .30 * blob(3.2, 4.6, 9.2, 1.8, .55, 1.6) + .4 * blob(1.75, 3.2, 9.2, .5))
    c = mix(c, [.86, .69, .52], .22 * smooth(5.5, 9, y) * smooth(4, 8, z))
    beard = np.exp(-((y + 5.2) / 3.0) ** 2) * smooth(-1.2, -2.6, y) + .8 * np.exp(-(((ax) / 2.6) ** 2 + ((y + 2.0) / .75) ** 2))
    beard = np.clip(beard, 0, 1) * smooth(-9.5, -7.5, y) * smooth(1, 4.5, z) * (1 - face['lip'])
    c = mix(c, [.50, .42, .40], .30 * beard * (.8 + .5 * n2))
    stub = np.clip(noise(p, 13.0, 77) * 1.5 - .55, 0, 1)
    c = mix(c, [.26, .20, .18], .42 * stub * beard)
    c *= (1 + .045 * n1 + .05 * n2 + .035 * n3)[..., None]
    c = mix(c, red * .95, .10 * np.clip(n2, 0, 1) + .10 * np.clip(fbm(p, .9, 40), 0, 1))
    spot = smooth(.62, .78, noise(p, 1.15, 55)) * .5 + smooth(.74, .86, noise(p, 2.6, 56)) * .5
    c = mix(c, [.50, .30, .21], .33 * spot * smooth(-8, 0, y))
    c = mix(c, np.array([.64, .325, .30]) * 1, face['lip'] * .86)
    c *= (1 - face['lip'] * .10 * np.clip(noise(p * [3.2, .5, .5], 1.6, 8), 0, 1))[..., None]
    c = mix(c, [.145, .10, .078], .90 * face['scalp'] * (.85 + .15 * n3))
    pore = noise(p, 8.5, 5) * .5 + noise(p, 15, 6) * .5
    h = .5 + .17 * pore * (1 - .5 * face['lip']) + .05 * n3
    h -= face['lip'] * .22 * np.abs(noise(p * [3.6, .6, .6], 1.5, 8))
    return c, h


def crease(p, pts, width):
    """Closeness of points to a polyline drawn on the right of the image, mirrored to both sides."""
    q = np.stack([np.abs(p[..., 0]), p[..., 1]], -1)
    d = np.full(q.shape[:-1], 9.)
    for a, b in zip(pts[:-1], pts[1:]):
        a, b = np.array(a), np.array(b)
        t = np.clip(((q - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
        d = np.minimum(d, np.linalg.norm(q - a - t[..., None] * (b - a), axis=-1))
    return np.exp(-(d / width) ** 2)


lm = lambda i: V[i]
Z = dict(nose=lm(4857)[2])
up, low = V[[5708, 5695, 2081, 0, 4275, 6200, 6213]], V[[5708, 5841, 5957, 5518, 6461, 6346, 6213]]
corner = abs(V[6213][0])


def lipmask(x, y, z):
    ax = np.abs(x)
    q = np.clip(ax / corner, 0, 1)
    yu = np.interp(ax, up[3:, 0], up[3:, 1])
    yl = np.interp(ax, low[3:, 0], low[3:, 1])
    return smooth(yl - .14, yl + .10, y) * (1 - smooth(yu - .08, yu + .12, y)) * (1 - smooth(corner - .12, corner + .10, ax)) * smooth(7, 8.5, z) * (1 - .25 * q)


def hairline(p):
    """0 on skin, 1 on scalp that carries hair."""
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    ax = np.abs(x)
    wob = .35 * noise(p, .9, 91)
    front = 9.7 - .06 * ax ** 2 * (ax < 5) - 1.5 * (ax >= 5) + 1.5 * np.exp(-((ax - 4.3) / 1.5) ** 2) + .3 + wob
    side = np.where(ax > 5.8, smooth(5.3 + wob, 3.9 + wob, z - .32 * (y - 3)), 0)
    nape = smooth(-6.4, -4.6, y + wob) * smooth(1.0, -1.5, z)
    m = np.maximum(smooth(front - .35, front + .35, y), np.maximum(side * smooth(.9, 2.0, y + wob), nape))
    ear = np.exp(-(((ax - 8.8) / 1.9) ** 4 + ((y - 1.8) / 3.1) ** 4 + ((z - 1.4) / 2.2) ** 4))
    return np.clip(m * (1 - smooth(.25, .6, ear)), 0, 1)


def raster(tri_uv, tri_p, size, u0):
    """Position map: the 3D point under each texel."""
    M = np.zeros((size, size, 3))
    W = np.zeros((size, size))
    for uv, p in zip(tri_uv, tri_p):
        q = (uv - [u0, 0]) * size - .5
        q[:, 1] = size - 1 - q[:, 1]
        lo, hi = np.floor(q.min(0)).astype(int) - 1, np.ceil(q.max(0)).astype(int) + 1
        lo, hi = np.maximum(lo, 0), np.minimum(hi, size - 1)
        xs, ys = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1))
        e0, e1 = q[1] - q[0], q[2] - q[0]
        det = e0[0] * e1[1] - e0[1] * e1[0]
        if abs(det) < 1e-9:
            continue
        dx, dy = xs - q[0, 0], ys - q[0, 1]
        a = (dx * e1[1] - dy * e1[0]) / det
        b = (dy * e0[0] - dx * e0[1]) / det
        inside = (a > -.35) & (b > -.35) & (a + b < 1.35)
        core = (a >= -1e-6) & (b >= -1e-6) & (a + b <= 1 + 1e-6)
        w = np.where(core, 2., np.where(inside, 1., 0))
        better = w > W[ys, xs]
        pos = p[0] + a[..., None] * (p[1] - p[0]) + b[..., None] * (p[2] - p[0])
        M[ys[better], xs[better]] = pos[better]
        W[ys[better], xs[better]] = w[better]
    return M, W > 0


col, bump = [], []
for (a, b), u0 in (((0, 9230), 0), ((9230, 11144), 1)):
    t = tris(faces[a:b])
    M, ok = raster(vt[t[:, :, 1]], V[t[:, :, 0]], S, u0)
    f = dict(lip=lipmask(M[..., 0], M[..., 1], M[..., 2]) if u0 == 0 else np.zeros((S, S)), scalp=hairline(M))
    c, h = paint(M, f)
    if u0 == 0:                                        # resting creases, light, equal on both sides
        nl = V[3360]
        fold = crease(M, [(nl[0] + .45, nl[1] + .5), (nl[0] + 1.35, nl[1] - .8), (corner + .75, V[6213][1] + .15), (corner + .8, V[6213][1] - .5)], .16)
        under = crease(M, [(2.0, 2.75), (2.9, 2.28), (3.9, 2.35)], .13)
        crow = sum(crease(M, [(5.0, 3.5 + k * .35), (5.9, 3.5 + k * .75)], .05) for k in (-1, 0, 1))
        neckl = np.zeros_like(h)
        front = smooth(5, 7, M[..., 2])
        h -= front * (.20 * fold + .16 * under + .17 * crow)
        c *= (1 - front * (.12 * fold + .10 * under + .07 * crow))[..., None]
    for k in range(3):                                 # bleed past the island edges
        bg = gaussian_filter(np.where(ok, c[..., k], 0), 6) / np.maximum(gaussian_filter(ok.astype(float), 6), 1e-3)
        c[..., k] = np.where(ok, c[..., k], bg)
    col.append(c)
    bump.append(np.where(ok, h, .5))
img = np.clip(np.concatenate(col, 1), 0, 1)
Image.fromarray((img * 255).astype('uint8')).save('../site/skin.jpg', quality=86)
Image.fromarray((np.clip(np.concatenate(bump, 1), 0, 1) * 255).astype('uint8')).save('../site/skinbump.jpg', quality=66, optimize=True)

# ---- expression shapes, as sparse lists ----
Q = 2 ** 15 / 21
morph = {}


def add(name, d):
    d = d[src]
    m = np.abs(d).max(1)
    idx = np.nonzero(m > .012)[0]
    sc = float(np.abs(d).max() / 127)
    morph[name] = [b64(idx.astype('<u2')), b64(np.round(d[idx] / sc).astype('i1')), sc]


for n in SHAPES:
    l, r = (read_obj(D + f'{n}_{s}.obj')[0] - v0 for s in 'LR')
    l = (l + r[mirror] * [-1, 1, 1]) / 2
    add(n + 'L', l)
    add(n + 'R', l[mirror] * [-1, 1, 1])
for n in SINGLE:
    d = read_obj(D + n + '.obj')[0] - v0
    if n not in ('mouthLeft', 'mouthRight'):
        d = (d + d[mirror] * [-1, 1, 1]) / 2
    add(n, d)

# the tongue pressed down, as with a tongue depressor, so that the palate can be seen
jaw = read_obj(D + 'jawOpen.obj')[0] - v0
x, y, z = v0.T
w = ((np.arange(len(v0)) >= 14062) & (np.arange(len(v0)) < 17039) & (jaw[:, 1] < -.3)).astype(float)
side, front = np.clip((2.45 - np.abs(x)) / .5, 0, 1), np.clip((9.75 - z) / .5, 0, 1)
d = np.zeros_like(v0)
d[:, 1] = -w * side * front * np.maximum(0, y + 5.0) * .82
add('tongueDown', d)

scalp = hairline(P) * (np.arange(len(P)) < 1e9) * (UV[:, 0] < 2)
skinv = np.zeros(len(P), bool)
skinv[np.unique(T[:part[0]])] = True
UV2 = UV % 1
UV2[:, 0] = np.where(UV[:, 0] < 1, UV2[:, 0] / 2, .5 + UV2[:, 0] / 2)
UV2[~skinv] = UV[~skinv] % 1
out = dict(n=len(P), q=1 / Q, p=b64(np.round(P * Q).astype('<i2')), uv=b64(np.round(UV2 * 65535).astype('<u2')), ao=b64(np.round(AO * 255).astype('u1')),
           hair=b64(np.round(scalp * skinv * 255).astype('u1')), i=b64(T.astype('<u2')), parts=[[k, int(c)] for k, c in zip(PARTS, part)], eye=eye, m=morph,
           lm={k: V[i].round(3).tolist() for k, i in dict(cornerL=6213, cornerR=5708, lipT=5533, lipB=5517, nose=4857, browL0=3615, browL1=4240, browL2=4114, browL3=2734, browL4=2509, chin=966).items()})
json.dump(out, open('../site/face.json', 'w'), separators=(',', ':'))
print('face.json', round(len(json.dumps(out)) / 1e6, 2), 'MB', 'eye', eye)
