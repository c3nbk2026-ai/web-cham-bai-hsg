# -*- coding: utf-8 -*-
# Lời giải chuẩn (fast) và trâu (slow) – Đề luyện tập số 22 (khuôn mẫu Dạng 3, Đợt 3)
from itertools import combinations
MOD = 10**9 + 7
def ngoac_fast(inp):
    s = inp.strip(); cap = {')': '(', ']': '[', '}': '{'}; st = []
    for c in s:
        if c in '([{': st.append(c)
        else:
            if not st or st.pop() != cap[c]: return "NO\n"
    return "YES\n" if not st else "NO\n"
def ngoac_slow(inp):
    s = inp.strip()
    while True:
        t = s.replace('()', '').replace('[]', '').replace('{}', '')
        if t == s: return "YES\n" if s == '' else "NO\n"
        s = t
def gannhat_fast(inp):
    d = list(map(int, inp.split())); n = d[0]; a = d[1:1+n]; res = [-1]*n; st = []
    for i, x in enumerate(a):
        while st and a[st[-1]] < x: res[st.pop()] = x
        st.append(i)
    return ' '.join(map(str, res)) + "\n"
def gannhat_slow(inp):
    d = list(map(int, inp.split())); n = d[0]; a = d[1:1+n]; res = []
    for i in range(n):
        r = -1
        for j in range(i+1, n):
            if a[j] > a[i]: r = a[j]; break
        res.append(r)
    return ' '.join(map(str, res)) + "\n"
def tonglt_fast(inp):
    a, n = map(int, inp.split()); a %= MOD
    def f(n):                         # (S(n), a^n), S(n) = a + ... + a^n
        if n == 0: return 0, 1
        s, p = f(n // 2); s = s * (1 + p) % MOD; p = p * p % MOD
        if n % 2: p = p * a % MOD; s = (s + p) % MOD
        return s, p
    return f"{f(n)[0]}\n"
def tonglt_slow(inp):
    a, n = map(int, inp.split()); s = 0; p = 1
    for _ in range(n): p = p * a % MOD; s = (s + p) % MOD
    return f"{s}\n"
def caitui_fast(inp):
    d = list(map(int, inp.split())); n, W = d[0], d[1]; dp = [0]*(W+1)
    for i in range(n):
        w, v = d[2+2*i], d[3+2*i]
        for c in range(W, w-1, -1):
            if dp[c-w] + v > dp[c]: dp[c] = dp[c-w] + v
    return f"{dp[W]}\n"
def caitui_slow(inp):
    d = list(map(int, inp.split())); n, W = d[0], d[1]; it = [(d[2+2*i], d[3+2*i]) for i in range(n)]; best = 0
    for mask in range(1 << n):
        w = v = 0
        for i in range(n):
            if mask >> i & 1: w += it[i][0]; v += it[i][1]
        if w <= W and v > best: best = v
    return f"{best}\n"
def luoi_fast(inp):
    d = list(map(int, inp.split())); n, m = d[0], d[1]; dp = [-10**18]*(m+1); dp[1] = 0
    for i in range(n):
        row = d[2+i*m:2+(i+1)*m]
        for j in range(1, m+1): dp[j] = max(dp[j], dp[j-1]) + row[j-1]
    return f"{dp[m]}\n"
def luoi_slow(inp):
    d = list(map(int, inp.split())); n, m = d[0], d[1]; A = [d[2+i*m:2+(i+1)*m] for i in range(n)]
    import sys; sys.setrecursionlimit(10000)
    def go(i, j):
        if i == n-1 and j == m-1: return A[i][j]
        best = -10**18
        if i+1 < n: best = max(best, go(i+1, j))
        if j+1 < m: best = max(best, go(i, j+1))
        return A[i][j] + best
    return f"{go(0, 0)}\n"
