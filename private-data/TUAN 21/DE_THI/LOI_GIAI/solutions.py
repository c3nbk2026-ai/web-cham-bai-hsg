# -*- coding: utf-8 -*-
# Lời giải chuẩn (fast) và lời giải trâu (slow) cho 3 bài Tuần 21
import sys, itertools
from collections import deque
sys.setrecursionlimit(10000)

# ---------- NHANGIONG: S = 1 + a + ... + a^(n-1) mod m, chia để trị ----------
def nhangiong_fast(inp):
    a, n, m = map(int, inp.split()[:3]); a %= m
    def f(n):                       # trả về (S(n), a^n) theo mod m
        if n == 0: return 0, 1 % m
        if n % 2 == 0:
            s, p = f(n // 2)
            return s * (1 + p) % m, p * p % m
        s, p = f(n - 1)
        return (s + p) % m, p * a % m
    return f"{f(n)[0]}\n"
def nhangiong_slow(inp):
    a, n, m = map(int, inp.split()[:3]); s = 0; p = 1 % m
    for _ in range(n): s = (s + p) % m; p = p * a % m
    return f"{s}\n"

# ---------- DOANLON: tổng lớn nhất đoạn dài 1..K, tiền tố + deque min ----------
def doanlon_fast(inp):
    d = list(map(int, inp.split())); n, k = d[0], d[1]; a = d[2:2+n]
    P = [0] * (n + 1)
    for i in range(n): P[i+1] = P[i] + a[i]
    dq = deque([0]); best = None
    for r in range(1, n + 1):
        while dq[0] < r - k: dq.popleft()
        v = P[r] - P[dq[0]]
        if best is None or v > best: best = v
        while dq and P[dq[-1]] >= P[r]: dq.pop()
        dq.append(r)
    return f"{best}\n"
def doanlon_slow(inp):
    d = list(map(int, inp.split())); n, k = d[0], d[1]; a = d[2:2+n]; best = None
    for i in range(n):
        s = 0
        for j in range(i, min(n, i + k)):
            s += a[j]
            if best is None or s > best: best = s
    return f"{best}\n"

# ---------- PHANCONG: phân công N người – N việc, quay lui nhánh cận ----------
def phancong_fast(inp):
    d = list(map(int, inp.split())); n = d[0]; c = [d[1+i*n:1+(i+1)*n] for i in range(n)]
    rmin = [min(r) for r in c]
    suf = [0] * (n + 1)
    for i in range(n - 1, -1, -1): suf[i] = suf[i+1] + rmin[i]
    order = [sorted(range(n), key=lambda j: c[i][j]) for i in range(n)]
    used = [False] * n; best = [sum(c[i][i] for i in range(n))]
    def tim(i, s):
        if s + suf[i] >= best[0]: return          # cận: không thể tốt hơn
        if i == n: best[0] = s; return
        for j in order[i]:
            if not used[j]:
                used[j] = True; tim(i + 1, s + c[i][j]); used[j] = False
    tim(0, 0)
    return f"{best[0]}\n"
def phancong_slow(inp):
    d = list(map(int, inp.split())); n = d[0]; c = [d[1+i*n:1+(i+1)*n] for i in range(n)]
    return f"{min(sum(c[i][p[i]] for i in range(n)) for p in itertools.permutations(range(n)))}\n"
