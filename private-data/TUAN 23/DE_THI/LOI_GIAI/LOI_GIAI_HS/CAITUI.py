# CAITUI - Quy hoạch động cái túi 0/1, mảng 1 chiều duyệt sức chứa GIẢM dần
with open('CAITUI.INP') as f:
    d = list(map(int, f.read().split()))
n, W = d[0], d[1]
dp = [0] * (W + 1)              # dp[c] = giá trị lớn nhất với tổng khối lượng <= c
for i in range(n):
    w, v = d[2 + 2 * i], d[3 + 2 * i]
    for c in range(W, w - 1, -1):    # giảm dần để mỗi đồ vật chỉ chọn 1 lần
        if dp[c - w] + v > dp[c]:
            dp[c] = dp[c - w] + v
with open('CAITUI.OUT', 'w') as f:
    f.write(str(dp[W]) + '\n')
