# Lời giải chuẩn (fast) và trâu (slow) – Đề luyện tập số 24
from itertools import permutations
def chiahet_fast(inp):
    d = list(map(int, inp.split())); n, k = d[0], d[1]; cnt = {}; res = 0
    for x in d[2:2+n]:
        r = x % k; res += cnt.get((k - r) % k, 0); cnt[r] = cnt.get(r, 0) + 1
    return f"{res}\n"
def chiahet_slow(inp):
    d = list(map(int, inp.split())); n, k = d[0], d[1]; a = d[2:2+n]
    return f"{sum(1 for i in range(n) for j in range(i+1, n) if (a[i]+a[j]) % k == 0)}\n"
def tuoinuoc_fast(inp):
    d = list(map(int, inp.split())); n, m = d[0], d[1]; a = d[2:]
    rs = [sum(a[i*m:(i+1)*m]) for i in range(n)]; cs = [sum(a[j::m]) for j in range(m)]
    best = -1; bi = bj = 0
    for i in range(n):
        r = rs[i]; row = a[i*m:(i+1)*m]
        for j in range(m):
            v = r + cs[j] - row[j]
            if v > best: best = v; bi = i + 1; bj = j + 1
    return f"{best} {bi} {bj}\n"
def tuoinuoc_slow(inp):
    d = list(map(int, inp.split())); n, m = d[0], d[1]; A = [d[2+i*m:2+(i+1)*m] for i in range(n)]; best = (-1, 0, 0)
    for i in range(n):
        for j in range(m):
            v = sum(A[i]) + sum(A[x][j] for x in range(n)) - A[i][j]
            if v > best[0]: best = (v, i+1, j+1)
    return "%d %d %d\n" % best
def thamquan_fast(inp):     # QHĐ trạng thái bitmask (chỉ để sinh đáp án)
    d = list(map(int, inp.split())); n = d[0]; C = [d[1+i*n:1+(i+1)*n] for i in range(n)]
    if n == 1: return "0\n"
    INF = float('inf'); F = [[INF]*n for _ in range(1 << n)]; F[1][0] = 0
    for mask in range(1 << n):
        if not mask & 1: continue
        for u in range(n):
            f = F[mask][u]
            if f == INF: continue
            for v in range(n):
                if not mask >> v & 1:
                    nm = mask | 1 << v
                    if f + C[u][v] < F[nm][v]: F[nm][v] = f + C[u][v]
    full = (1 << n) - 1
    return f"{min(F[full][u] + C[u][0] for u in range(1, n))}\n"
def thamquan_slow(inp):
    d = list(map(int, inp.split())); n = d[0]; C = [d[1+i*n:1+(i+1)*n] for i in range(n)]
    if n == 1: return "0\n"
    best = min(C[0][p[0]] + sum(C[p[i]][p[i+1]] for i in range(n-2)) + C[p[-1]][0] for p in permutations(range(1, n)))
    return f"{best}\n"
