# GANNHAT - Ngăn xếp đơn điệu lưu CHỈ SỐ các phần tử chưa tìm được số lớn hơn
with open('GANNHAT.INP') as f:
    d = list(map(int, f.read().split()))
n = d[0]
a = d[1:1 + n]
res = [-1] * n                  # mặc định -1 (không có số lớn hơn bên phải)
st = []                         # giá trị a[st] giảm dần (không tăng) từ đáy lên đỉnh
for i in range(n):
    while st and a[st[-1]] < a[i]:   # a[i] là số lớn hơn gần nhất của đỉnh
        res[st.pop()] = a[i]
    st.append(i)
with open('GANNHAT.OUT', 'w') as f:
    f.write(' '.join(map(str, res)) + '\n')
