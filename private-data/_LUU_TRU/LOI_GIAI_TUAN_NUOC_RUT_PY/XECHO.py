# XECHO - Sắp xếp + hai con trỏ: xe chở bao nặng nhất, ghép thêm bao nhẹ nhất nếu vừa tải
with open('XECHO.INP') as f:
    d = list(map(int, f.read().split()))
n, k = d[0], d[1]
a = sorted(d[2:2 + n])
l, r, xe = 0, n - 1, 0
while l <= r:
    if l < r and a[l] + a[r] <= k:   # ghép được bao nhẹ nhất
        l += 1
    r -= 1                           # bao nặng nhất luôn lên xe này
    xe += 1
with open('XECHO.OUT', 'w') as f:
    f.write(f"{xe}\n")
