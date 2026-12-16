# TAITRONG - Chặt nhị phân tải trọng nhỏ nhất + kiểm tra tham lam số chuyến
with open('TAITRONG.INP') as f:
    d = list(map(int, f.read().split()))
n, m = d[0], d[1]
a = d[2:2 + n]

def du(c):                       # với tải trọng c, chở hết trong <= m chuyến không?
    chuyen, cur = 1, 0
    for x in a:
        if cur + x <= c:
            cur += x
        else:
            chuyen += 1; cur = x
    return chuyen <= m

lo, hi = max(a), sum(a)          # đáp án chắc chắn nằm trong [max, tổng]
while lo < hi:
    mid = (lo + hi) // 2
    if du(mid): hi = mid
    else: lo = mid + 1
with open('TAITRONG.OUT', 'w') as f:
    f.write(f"{lo}\n")
