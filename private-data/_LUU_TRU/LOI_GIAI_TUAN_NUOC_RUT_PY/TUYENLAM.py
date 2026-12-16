# TUYENLAM - Hai con trỏ: đoạn liên tiếp dài nhất có tổng <= K; cùng độ dài thì lấy tổng lớn hơn
with open('TUYENLAM.INP') as f:
    d = list(map(int, f.read().split()))
n, k = d[0], d[1]
a = d[2:2 + n]
l = cur = 0
bl = bs = 0                      # độ dài tốt nhất, tổng tương ứng
for r in range(n):
    cur += a[r]
    while cur > k:               # tổng vượt K thì thu hẹp từ bên trái (L chỉ tiến, không lùi)
        cur -= a[l]; l += 1
    ln = r - l + 1
    if ln > bl or (ln == bl and cur > bs):
        bl, bs = ln, cur
with open('TUYENLAM.OUT', 'w') as f:
    f.write(f"{bl} {bs}\n")
