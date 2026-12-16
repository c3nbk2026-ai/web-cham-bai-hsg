# CHIAHET - Đếm theo số dư: cặp (x, y) hợp lệ khi x % k + y % k chia hết cho k
with open('CHIAHET.INP') as f:
    d = list(map(int, f.read().split()))
n, k = d[0], d[1]
dem = {}                        # dem[r] = số phần tử ĐỨNG TRƯỚC có số dư r
kq = 0
for x in d[2:2 + n]:
    r = x % k
    kq += dem.get((k - r) % k, 0)    # ghép với các phần tử trước có dư (k - r) % k
    dem[r] = dem.get(r, 0) + 1
with open('CHIAHET.OUT', 'w') as f:
    f.write(str(kq) + '\n')
