"""
Cuts the MakeHuman base mesh (CC0) into 128 cross-sections, the slice count of BIMC's CT scanner.

  python scripts/body.py <base.obj> public/body.bin

Output, little endian: uint16 loop count, then per loop: uint8 slice, uint8 part (0 body, 1 arm),
uint16 point count, then int16 x,z pairs (1/10000 of the body height).
"""
import sys
import numpy as np

SLICES = 128
src, out = sys.argv[1:3]
V, F, group = [], [], ""
for line in open(src, encoding="utf8"):
    p = line.split()
    if not p:
        continue
    if p[0] == "v":
        V.append([float(x) for x in p[1:4]])
    elif p[0] == "g":
        group = p[1]
    elif p[0] == "f" and group == "body":
        ids = [int(x.split("/")[0]) - 1 for x in p[1:]]
        F += [[ids[0], ids[i], ids[i + 1]] for i in range(1, len(ids) - 1)]
V, F = np.array(V), np.array(F)
used = np.unique(F)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# Let the arms hang: turn everything outside the shoulder around the shoulder joint
DROP = np.radians(27)
for side in (1, -1):
    x = V[:, 0] * side
    pivot = np.array([1.45, 5.35])
    # distance along the arm, which leaves the shoulder at about 40 degrees
    along = (x - pivot[0]) * np.cos(np.radians(40)) - (V[:, 1] - pivot[1]) * np.sin(np.radians(40))
    w = smooth(-0.55, 0.75, along) * (x > 0.9) * smooth(0.95, 1.5, x + 0.12 * (V[:, 1] - 3.4))
    # only what lies close to the arm's own axis, so hips and legs stay where they are
    off = np.abs((x - pivot[0]) * np.sin(np.radians(40)) + (V[:, 1] - pivot[1]) * np.cos(np.radians(40)))
    w = w * (1 - smooth(1.5, 2.1, off))
    a = -DROP * w
    dx, dy = x - pivot[0], V[:, 1] - pivot[1]
    V[:, 0] = np.where(w > 0, side * (pivot[0] + dx * np.cos(a) - dy * np.sin(a)), V[:, 0])
    V[:, 1] = np.where(w > 0, pivot[1] + dx * np.sin(a) + dy * np.cos(a), V[:, 1])

lo, hi = V[used, 1].min(), V[used, 1].max()
H = hi - lo
V[:, 1] = (V[:, 1] - lo) / H
V[:, 0] /= H
V[:, 2] = (V[:, 2] - V[used, 2].mean()) / H
print("extent x", V[used, 0].min(), V[used, 0].max(), "z", V[used, 2].min(), V[used, 2].max())


def loops_at(y):
    side = V[:, 1] > y
    cut = F[(side[F].sum(1) % 3) != 0]
    link, pts = {}, {}
    for t in cut:
        ends = []
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            if side[a] != side[b]:
                k = (min(a, b), max(a, b))
                if k not in pts:
                    s = (y - V[a, 1]) / (V[b, 1] - V[a, 1])
                    pts[k] = V[a, [0, 2]] + s * (V[b, [0, 2]] - V[a, [0, 2]])
                ends.append(k)
        link.setdefault(ends[0], []).append(ends[1])
        link.setdefault(ends[1], []).append(ends[0])
    done, res = set(), []
    for k in link:
        if k in done:
            continue
        loop, cur, prev = [], k, None
        while cur is not None and cur not in done:
            done.add(cur)
            loop.append(pts[cur])
            nxt = [n for n in link[cur] if n != prev and n not in done]
            prev, cur = cur, (nxt[0] if nxt else None)
        if len(loop) > 5:
            res.append(np.array(loop))
    return res


def area(p):
    x, z = p.T
    return 0.5 * np.sum(x * np.roll(z, -1) - np.roll(x, -1) * z)


def inside(pt, poly):
    x, z = poly.T
    x2, z2 = np.roll(x, -1), np.roll(z, -1)
    c = ((z > pt[1]) != (z2 > pt[1])) & (pt[0] < (x2 - x) * (pt[1] - z) / (z2 - z + 1e-12) + x)
    return c.sum() % 2 == 1


def thin(p, eps):
    """Douglas-Peucker on a closed loop."""
    i = int(np.argmax(((p - p[0]) ** 2).sum(1)))

    def rdp(q):
        if len(q) < 3:
            return q
        d = q[-1] - q[0]
        n = np.hypot(*d) + 1e-12
        dist = np.abs(d[0] * (q[:, 1] - q[0, 1]) - d[1] * (q[:, 0] - q[0, 0])) / n
        k = int(np.argmax(dist))
        return np.vstack([rdp(q[: k + 1])[:-1], rdp(q[k:])]) if dist[k] > eps else q[[0, -1]]

    return np.vstack([rdp(p[: i + 1])[:-1], rdp(np.vstack([p[i:], p[:1]]))[:-1]])


data, n, total = bytearray(), 0, 0
for s in range(SLICES):
    found = sorted((l for l in loops_at((s + 0.5) / SLICES) if abs(area(l)) > 2e-5), key=lambda l: -abs(area(l)))
    keep = []
    for l in found:
        if any(inside(l.mean(0), k) and inside(l[0], k) for k in keep):
            continue  # mouth, nostrils, eye sockets
        keep.append(l)
    for l in keep:
        l = thin(l if area(l) > 0 else l[::-1], 0.00045)
        arm = int(abs(l[:, 0].mean()) > 0.135 and s > 40)
        data += np.array([s, arm], np.uint8).tobytes() + np.array([len(l)], "<u2").tobytes()
        data += np.round(l * 10000).astype("<i2").tobytes()
        n += 1
        total += len(l)
open(out, "wb").write(np.array([n], "<u2").tobytes() + bytes(data))
print(n, "loops", total, "points", len(data) // 1024, "KB")
