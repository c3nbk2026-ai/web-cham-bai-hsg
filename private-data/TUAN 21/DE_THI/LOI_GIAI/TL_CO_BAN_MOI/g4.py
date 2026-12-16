# -*- coding: utf-8 -*-
# Gợi ý 3 bậc cho Đề kiểm tra Giai đoạn 2 lớp Cơ bản (buổi 16)
G = {
'DIEMCHUAN': ('Sắp xếp điểm giảm dần thì thí sinh thứ K nằm ở vị trí K − 1 (đếm từ 0). Chú ý: các bạn bằng điểm chuẩn đứng sau vị trí K vẫn trúng tuyển, nên số trúng tuyển có thể lớn hơn K.',
  'Sắp xếp một lần (N log N), lấy c = a[K − 1], rồi đếm số phần tử ≥ c bằng một vòng lặp. Không cần thử từng mức điểm.',
  'n, k = map(int, input().split())\na = list(map(int, input().split()))\na.sort(reverse=True)\nc = a[k - 1]\ndem = 0\nfor x in a:\n    if x >= c:\n        dem += 1\nprint(c, dem)'),
'NTKETIEP': ('Với mỗi x, cần số nguyên tố đầu tiên tính từ x trở lên. Q tới 10^5 câu hỏi nên không thể kiểm tra nguyên tố từng số cho mỗi câu hỏi.',
  'Sàng Eratosthenes một lần tới hơn 10^6 một chút (số nguyên tố kế tiếp của 10^6 là 1 000 003). Sau đó lập mảng ke[v] = số nguyên tố nhỏ nhất ≥ v bằng cách duyệt v từ lớn về nhỏ: nếu v nguyên tố thì ke[v] = v, ngược lại ke[v] = ke[v + 1]. Mỗi câu hỏi chỉ việc tra ke[x].',
  'M = 10**6 + 100\nnt = [True] * (M + 1)\nnt[0] = nt[1] = False\ni = 2\nwhile i * i <= M:\n    if nt[i]:\n        for j in range(i * i, M + 1, i):\n            nt[j] = False\n    i += 1\nke = [0] * (M + 2)\nfor v in range(M, -1, -1):\n    ke[v] = v if nt[v] else ke[v + 1]\n# đọc Q và các số x, in ke[x] cho từng số'),
'VIKHUAN': ('Sau 1 giờ có a·k con, sau 2 giờ a·k² con, sau N giờ có a·k^N con. N tới 10^18 nên không thể nhân N lần.',
  'Dùng pow(k, N, M) để tính k^N mod M rất nhanh, rồi nhân với a và lấy dư thêm một lần. Trường hợp N = 0 thì pow trả về 1, kết quả là a mod M.',
  'a, k, n = map(int, input().split())\nM = 10**9 + 7\nprint(a * pow(k, n, M) % M)'),
'DATMUC': ('Tổng tiết kiệm sau i ngày đầu là tổng cộng dồn s_i. Vì a_i > 0 nên dãy s tăng dần. Câu hỏi trở thành: tìm vị trí đầu tiên có s_i ≥ x.',
  'Tạo mảng cộng dồn một lần (N bước). Dãy đã tăng nên dùng tìm kiếm nhị phân bisect_left(s, x) cho mỗi câu hỏi (khoảng 17 bước). Nếu vị trí tìm được bằng N thì cả N ngày vẫn chưa đủ, in −1. Q và N lớn nên đọc dữ liệu bằng sys.stdin và in một lần.',
  'import sys\nfrom bisect import bisect_left\ndata = sys.stdin.read().split()\nn, q = int(data[0]), int(data[1])\ns = []\nt = 0\nfor v in data[2:2 + n]:\n    t += int(v)\n    s.append(t)\nkq = []\nfor x in data[2 + n:2 + n + q]:\n    p = bisect_left(s, int(x))\n    kq.append(str(p + 1) if p < n else "-1")\nprint("\\n".join(kq))'),
}
