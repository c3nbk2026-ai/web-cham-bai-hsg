# -*- coding: utf-8 -*-
# Lời giải chuẩn (fast) và lời giải trâu (slow) cho 6 bài Tuần 19–20
import bisect
from collections import Counter

# ---------- TUẦN 19 ----------
def daysap_fast(inp):      # Hai con trỏ + đếm tần suất: đoạn dài nhất có <= K loại
    d = inp.split(); n, k = int(d[0]), int(d[1]); a = d[2:2+n]
    cnt = {}; kinds = 0; l = 0; best = 0; bl = 1
    for r in range(n):
        x = a[r]
        if cnt.get(x, 0) == 0: kinds += 1
        cnt[x] = cnt.get(x, 0) + 1
        while kinds > k:
            y = a[l]; cnt[y] -= 1
            if cnt[y] == 0: kinds -= 1
            l += 1
        if r - l + 1 > best: best = r - l + 1; bl = l + 1
    return f"{best} {bl}\n"
def daysap_slow(inp):
    d = inp.split(); n, k = int(d[0]), int(d[1]); a = d[2:2+n]; best = 0; bl = 1
    for i in range(n):
        s = set()
        for j in range(i, n):
            s.add(a[j])
            if len(s) > k: break
            if j - i + 1 > best: best = j - i + 1; bl = i + 1
    return f"{best} {bl}\n"

def catvai_fast(inp):      # Chặt nhị phân trên đáp án + Counter
    d = list(map(int, inp.split())); n, k = d[0], d[1]; f = Counter(d[2:2+n])
    lo, hi = 0, max(f)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if sum((x // mid) * c for x, c in f.items()) >= k: lo = mid
        else: hi = mid - 1
    return f"{lo}\n"
def catvai_slow(inp):
    d = list(map(int, inp.split())); n, k = d[0], d[1]; a = d[2:2+n]; ans = 0
    for L in range(1, max(a) + 1):
        if sum(x // L for x in a) >= k: ans = L
    return f"{ans}\n"

def nhietdo_fast(inp):     # Ngăn xếp đơn điệu lưu CHỈ SỐ
    d = list(map(int, inp.split())); n = d[0]; t = d[1:1+n]; st = []; res = []
    for i in range(n):
        while st and t[st[-1]] <= t[i]: st.pop()
        res.append(i - st[-1] if st else i + 1)
        st.append(i)
    return f"{' '.join(map(str, res))}\n{max(res)}\n"
def nhietdo_slow(inp):
    d = list(map(int, inp.split())); n = d[0]; t = d[1:1+n]; res = []
    for i in range(n):
        j = i
        while j >= 0 and t[j] <= t[i]: j -= 1
        res.append(i - j)
    return f"{' '.join(map(str, res))}\n{max(res)}\n"

# ---------- TUẦN 20 ----------
def canbang_fast(inp):     # Tổng tiền tố (A:+1, B:-1) + đếm tần suất
    s = inp.split()[0] if inp.split() else ''
    cnt = {0: 1}; p = 0; ans = 0
    for ch in s:
        p += 1 if ch == 'A' else -1
        c = cnt.get(p, 0); ans += c; cnt[p] = c + 1
    return f"{ans}\n"
def canbang_slow(inp):
    s = inp.split()[0]; n = len(s); ans = 0
    for i in range(n):
        b = 0
        for j in range(i, n):
            b += 1 if s[j] == 'A' else -1
            if b == 0: ans += 1
    return f"{ans}\n"

def sankhau_fast(inp):     # Tham lam: sắp theo giờ kết thúc
    d = list(map(int, inp.split())); n = d[0]
    seg = sorted(zip(d[2:2+2*n:2], d[1:1+2*n:2]))   # (e, s)
    cnt = 0; last = -1
    for e, s in seg:
        if s >= last: cnt += 1; last = e
    return f"{cnt}\n"
def sankhau_slow(inp):     # n <= 15: vét cạn mọi tập con
    d = list(map(int, inp.split())); n = d[0]; seg = [(d[1+2*i], d[2+2*i]) for i in range(n)]; best = 0
    for m in range(1 << n):
        ch = sorted(seg[i] for i in range(n) if m >> i & 1)
        if all(ch[i][1] <= ch[i+1][0] for i in range(len(ch)-1)): best = max(best, len(ch))
    return f"{best}\n"

def haidau_fast(inp):      # QHĐ 1 chiều: f[i] = max(f[i-1], f[i-2] + a[i])
    d = list(map(int, inp.split())); n = d[0]; a = d[1:1+n]
    f2, f1 = 0, 0
    for x in a:
        f2, f1 = f1, max(f1, f2 + x)
    return f"{f1}\n"
def haidau_slow(inp):      # n <= 20: vét cạn
    d = list(map(int, inp.split())); n = d[0]; a = d[1:1+n]; best = 0
    for m in range(1 << n):
        if m & (m >> 1): continue
        best = max(best, sum(a[i] for i in range(n) if m >> i & 1))
    return f"{best}\n"

# ---------- HANGCAY (thay CANBANG để không trùng bài Đề số 01) ----------
def hangcay_fast(inp):     # Tổng tiền tố + lưu vị trí xuất hiện ĐẦU TIÊN của mỗi tổng
    s = inp.split()[0]; first = {0: 0}; p = 0; best = 0; bl = 0
    for r, c in enumerate(s, 1):
        p += 1 if c == 'A' else -1
        if p in first:
            if r - first[p] > best: best = r - first[p]; bl = first[p] + 1
        else: first[p] = r
    return f"{best} {bl}\n"
def hangcay_slow(inp):
    s = inp.split()[0]; n = len(s); best = 0; bl = 0
    for i in range(n):
        d = 0
        for j in range(i, n):
            d += 1 if s[j] == 'A' else -1
            if d == 0 and j - i + 1 > best: best = j - i + 1; bl = i + 1
    return f"{best} {bl}\n"
