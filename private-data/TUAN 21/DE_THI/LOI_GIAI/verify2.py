# Kiểm tra độc lập: lời giải thứ hai + ràng buộc + Kadane không giới hạn phải sai ở vài test
import os, heapq
B = os.path.expanduser('~/w21/data')
def rd(p, i, e, r): return open(f"{B}/{r}/TUAN 21/DE_THI/TestCases/TEST_{p}/Test{i:02d}/{p}.{e}").read()
def ng2(s):
    a, n, m = map(int, s.split())
    if a % m == 1 % m and a == 1: return n % m
    if a == 1: return n % m
    x = pow(a, n, (a - 1) * m); return (x - 1) // (a - 1) % m
def dl2(s):
    d = list(map(int, s.split())); n, k = d[0], d[1]; a = d[2:]
    assert len(a) == n and 1 <= k <= n <= 2 * 10**5 and all(abs(x) <= 10**9 for x in a)
    P = [0]
    for x in a: P.append(P[-1] + x)
    h = []; best = -10**30
    for r in range(1, n + 1):
        heapq.heappush(h, (P[r-1], r-1))
        while h[0][1] < r - k: heapq.heappop(h)
        best = max(best, P[r] - h[0][0])
    return best
def kad(s):
    d = list(map(int, s.split())); a = d[2:]; b = c = a[0]
    for x in a[1:]: c = max(x, c + x); b = max(b, c)
    return b
def pc2(s):
    d = list(map(int, s.split())); n = d[0]; c = [d[1+i*n:1+(i+1)*n] for i in range(n)]
    assert 1 <= n <= 12 and len(d) == 1 + n * n and all(0 <= x <= 10**6 for x in d[1:])
    INF = 10**18; f = [INF] * (1 << n); f[0] = 0
    for mask in range(1 << n):
        if f[mask] == INF: continue
        i = bin(mask).count('1')
        if i == n: continue
        for j in range(n):
            if not mask >> j & 1:
                v = f[mask] + c[i][j]
                if v < f[mask | 1 << j]: f[mask | 1 << j] = v
    return f[-1]
bad = 0
for i in range(1, 21):
    s = rd('NHANGIONG', i, 'INP', 'public'); a, n, m = map(int, s.split())
    assert 1 <= a <= 10**9 and 1 <= n <= 10**18 and 2 <= m <= 10**9 and (i > 10 or n <= 10**6)
    assert ng2(s) == int(rd('NHANGIONG', i, 'OUT', 'private')), i
    s = rd('DOANLON', i, 'INP', 'public'); o = int(rd('DOANLON', i, 'OUT', 'private'))
    assert dl2(s) == o; n = int(s.split()[0]); assert i > 10 or n <= 1000
    bad += kad(s) != o
    s = rd('PHANCONG', i, 'INP', 'public'); assert pc2(s) == int(rd('PHANCONG', i, 'OUT', 'private')), i
    assert i > 10 or int(s.split()[0]) <= 8
print('ALL OK; Kadane khong gioi han sai', bad, '/20 test DOANLON')
