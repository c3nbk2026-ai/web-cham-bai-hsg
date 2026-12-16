# DENLONG - Đếm cặp (i<j) màu X đứng trước màu Y trong MỘT lần duyệt
with open('DENLONG.INP') as f:
    dong = f.read().split('\n')
s = dong[0].strip()
x, y = dong[1].split()
cx = ans = 0
for c in s:
    if c == y: ans += cx         # cộng TRƯỚC: mọi đèn X phía trước ghép được với đèn này
    if c == x: cx += 1           # rồi mới tăng (đúng cả khi X trùng Y)
with open('DENLONG.OUT', 'w') as f:
    f.write(f"{ans}\n")
