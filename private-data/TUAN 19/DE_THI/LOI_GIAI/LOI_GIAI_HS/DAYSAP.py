# DAYSAP - Hai con trỏ + đếm tần suất (dict). Độ phức tạp O(N)
with open('DAYSAP.INP') as f:
    data = f.read().split()
n = int(data[0])
k = int(data[1])
a = data[2:2 + n]            # giữ dạng xâu, chỉ cần so sánh bằng nhau
cnt = {}                     # cnt[x] = số sạp loại x trong cửa sổ [l, r]
kinds = 0                    # số loại khác nhau trong cửa sổ
l = 0
best = 0
best_l = 1
for r in range(n):
    x = a[r]
    if cnt.get(x, 0) == 0:
        kinds += 1
    cnt[x] = cnt.get(x, 0) + 1
    while kinds > k:         # quá K loại -> thu hẹp từ bên trái
        y = a[l]
        cnt[y] -= 1
        if cnt[y] == 0:
            kinds -= 1
        l += 1
    if r - l + 1 > best:     # dấu > để giữ đoạn có L nhỏ nhất
        best = r - l + 1
        best_l = l + 1
with open('DAYSAP.OUT', 'w') as f:
    f.write(f"{best} {best_l}\n")
