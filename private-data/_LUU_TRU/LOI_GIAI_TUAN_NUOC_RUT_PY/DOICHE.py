# DOICHE - Duyệt lưới: ô đỉnh cao hơn HẲN mọi ô kề (ô ngoài lưới bỏ qua)
with open('DOICHE.INP') as f:
    d = list(map(int, f.read().split()))
m, n = d[0], d[1]
H = [d[2 + i * n: 2 + (i + 1) * n] for i in range(m)]
dem, mx = 0, -1
for i in range(m):
    for j in range(n):
        h = H[i][j]
        if i > 0 and H[i - 1][j] >= h: continue      # kiểm tra chỉ số trước khi truy cập
        if i < m - 1 and H[i + 1][j] >= h: continue
        if j > 0 and H[i][j - 1] >= h: continue
        if j < n - 1 and H[i][j + 1] >= h: continue
        dem += 1
        if h > mx: mx = h
with open('DOICHE.OUT', 'w') as f:
    f.write(f"{dem}\n{mx}\n")
