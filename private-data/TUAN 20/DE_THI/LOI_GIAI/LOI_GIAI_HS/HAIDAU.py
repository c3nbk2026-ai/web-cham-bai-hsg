# HAIDAU - Quy hoạch động 1 chiều. Độ phức tạp O(N), bộ nhớ O(1)
# f[i] = max(f[i-1], f[i-2] + a[i])
with open('HAIDAU.INP') as f:
    data = list(map(int, f.read().split()))
n = data[0]
a = data[1:1 + n]
truoc2 = 0                   # f[i-2]
truoc1 = 0                   # f[i-1]
for x in a:
    moi = max(truoc1, truoc2 + x)
    truoc2 = truoc1
    truoc1 = moi
with open('HAIDAU.OUT', 'w') as f:
    f.write(f"{truoc1}\n")
