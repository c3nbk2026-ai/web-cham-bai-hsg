# TUOINUOC - KM 2: đọc ma trận theo dòng, lưu sẵn tổng hàng và tổng cột, rồi duyệt lại từng ô
with open('TUOINUOC.INP', 'rb') as f:
    n, m = map(int, f.readline().split())
    hang = []                   # giữ dòng dạng bytes (gọn bộ nhớ), tách số khi cần
    tong_hang = [0] * n
    tong_cot = [0] * m
    for i in range(n):
        line = f.readline()
        r = list(map(int, line.split()))
        tong_hang[i] = sum(r)
        tong_cot = [c + x for c, x in zip(tong_cot, r)]   # cộng cả hàng vào tổng cột
        hang.append(line)
best, bi, bj = -1, 0, 0
for i in range(n):
    r = list(map(int, hang[i].split()))
    th = tong_hang[i]
    for j in range(m):
        v = th + tong_cot[j] - r[j]   # ô (i, j) bị tính 2 lần nên trừ đi 1 lần
        if v > best:                  # dấu > giữ ô có chỉ số nhỏ nhất khi bằng nhau
            best, bi, bj = v, i + 1, j + 1
with open('TUOINUOC.OUT', 'w') as f:
    f.write(f'{best} {bi} {bj}\n')
