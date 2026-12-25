"""Helpers shared by the face and body builders."""
import base64
import numpy as np

b64 = lambda a: base64.b64encode(a.tobytes()).decode()


def read_obj(path):
    """Vertices, texture coordinates and faces as (vertex, uv) index pairs, counted from 0."""
    v, vt, faces, group, groups = [], [], [], '', []
    for line in open(path):
        if line.startswith('v '):
            v.append(line.split()[1:4])
        elif line.startswith('vt '):
            vt.append(line.split()[1:3])
        elif line.startswith('g '):
            group = line.split()[1]
        elif line.startswith('f '):
            faces.append([[int(q) - 1 if q else 0 for q in (p.split('/') + [''])[:2]] for p in line.split()[1:]])
            groups.append(group)
    return np.array(v, float), np.array(vt, float), faces, groups


def tris(faces):
    """Split quads into triangles, as an array of (vertex, uv) pairs."""
    out = []
    for f in faces:
        for i in range(1, len(f) - 1):
            out.append((f[0], f[i], f[i + 1]))
    return np.array(out)


def normals(v, t):
    n = np.zeros_like(v)
    c = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    for k in range(3):
        np.add.at(n, t[:, k], c)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)


def weld(v, tv):
    """Split vertices that carry more than one uv. Returns source vertex, uv index and new triangles."""
    key, inv = np.unique(tv.reshape(-1, 2), axis=0, return_inverse=True)
    return key[:, 0], key[:, 1], inv.reshape(-1, 3)


def occlusion(v, n, mesh, rays=96, reach=4.0, seed=1):
    """Share of the hemisphere above each vertex that is open, by ray casting."""
    r = np.random.default_rng(seed)
    hit = np.zeros(len(v))
    for _ in range(rays):
        d = r.normal(size=(len(v), 3))
        d /= np.linalg.norm(d, axis=1, keepdims=True)
        d = d + n * 1.001
        d /= np.linalg.norm(d, axis=1, keepdims=True)
        o = v + n * .02
        _, ray, loc = mesh.ray.intersects_id(o, d, multiple_hits=False, return_locations=True)[:3]
        hit[ray] += np.linalg.norm(loc - o[ray], axis=1) < reach
    return 1 - hit / rays


def noise(p, scale, seed):
    """Smooth 3D value noise in -1..1."""
    r = np.random.default_rng(seed).uniform(-1, 1, (32, 32, 32))
    q = p * scale + 100
    i = np.floor(q).astype(int)
    f = q - i
    f = f * f * (3 - 2 * f)
    o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = (f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) * (f[..., 2] if c else 1 - f[..., 2])
                o = o + w * r[(i[..., 0] + a) % 32, (i[..., 1] + b) % 32, (i[..., 2] + c) % 32]
    return o


def fbm(p, scale, seed, octaves=4):
    return sum(noise(p, scale * 2 ** k, seed + k) / 2 ** k for k in range(octaves)) / 1.8


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)
