# -*- coding: utf-8 -*-
W = {
21: {"chuyende": "DẠNG 3 CHUYÊN SÂU – CHIA ĐỂ TRỊ, HÀNG ĐỢI HAI ĐẦU, QUAY LUI NHÁNH CẬN",
 "bai": [
 dict(ma="NHANGIONG", ten="Vườn ươm cây giống", dang="Dạng 3", diem="6,0", tl=[
  "Một vườn ươm ở Đà Lạt nhân giống cây cà phê bằng phương pháp nuôi cấy mô. Ngày thứ nhất vườn tạo ra 1 cây giống; kể từ ngày thứ hai, số cây giống tạo ra trong mỗi ngày gấp a lần số cây tạo ra ở ngày liền trước. Như vậy, sau n ngày, tổng số cây giống tạo ra là S = 1 + a + a^2 + ... + a^(n−1).",
  "Vì số cây rất lớn, người quản lý chỉ cần biết số dư của S khi chia cho m. Chú ý: m KHÔNG nhất thiết là số nguyên tố.",
  "Yêu cầu: Cho a, n, m. Tính S mod m."],
  vao=["Một dòng gồm ba số nguyên dương a, n, m (1 ≤ a ≤ 10^9; 1 ≤ n ≤ 10^18; 2 ≤ m ≤ 10^9)."],
  ra=["Một số nguyên duy nhất là giá trị S mod m."],
  vd=("3 4 100", "40"),
  gt="S = 1 + 3 + 9 + 27 = 40; 40 mod 100 = 40.",
  sub=["Subtask 1 (50% số điểm): n ≤ 10^6.", "Subtask 2 (50% số điểm): n ≤ 10^18."]),
 dict(ma="DOANLON", ten="Tour du lịch lợi nhuận cao", dang="Dạng 3", diem="7,0", tl=[
  "Một công ty lữ hành dự báo lợi nhuận của N ngày liên tiếp trong mùa lễ hội hoa, ngày thứ i có lợi nhuận A[i] (đơn vị: nghìn đồng; A[i] có thể âm khi chi phí lớn hơn doanh thu).",
  "Công ty muốn mở một tour kéo dài trong một số ngày LIÊN TIẾP. Do giới hạn nhân sự, tour kéo dài ít nhất 1 ngày và KHÔNG QUÁ K ngày.",
  "Yêu cầu: Tìm tổng lợi nhuận lớn nhất của một tour hợp lệ."],
  vao=["Dòng 1: Hai số nguyên dương N và K (1 ≤ K ≤ N).", "Dòng 2: N số nguyên A[1], A[2], ..., A[N] (|A[i]| ≤ 10^9)."],
  ra=["Một số nguyên duy nhất là tổng lợi nhuận lớn nhất."],
  vd=("8 3\n2 -1 3 -10 4 4 -1 5", "8"),
  gt="Tour từ ngày 6 đến ngày 8 có lợi nhuận 4 + (−1) + 5 = 8. Đoạn ngày 5 đến ngày 8 có tổng 12 nhưng dài 4 ngày, vượt quá K = 3 nên không hợp lệ.",
  sub=["Subtask 1 (50% số điểm): N ≤ 1000.", "Subtask 2 (50% số điểm): N ≤ 2 × 10^5."]),
 dict(ma="PHANCONG", ten="Phân công coi thi", dang="Dạng 3", diem="7,0", tl=[
  "Sở Giáo dục cần cử N giáo viên đến N điểm thi, mỗi giáo viên đến đúng một điểm thi và mỗi điểm thi nhận đúng một giáo viên. Chi phí đi lại khi cử giáo viên i đến điểm thi j là C[i][j] (nghìn đồng).",
  "Yêu cầu: Tìm cách phân công sao cho tổng chi phí đi lại là nhỏ nhất và ghi ra tổng chi phí đó."],
  vao=["Dòng 1: Số nguyên dương N (1 ≤ N ≤ 12).", "N dòng tiếp theo: dòng thứ i gồm N số nguyên C[i][1], C[i][2], ..., C[i][N] (0 ≤ C[i][j] ≤ 10^6)."],
  ra=["Một số nguyên duy nhất là tổng chi phí nhỏ nhất."],
  vd=("4\n9 2 7 8\n6 4 3 7\n5 8 1 8\n7 6 9 4", "13"),
  gt="Cử giáo viên 1 đến điểm 2 (chi phí 2), giáo viên 2 đến điểm 1 (6), giáo viên 3 đến điểm 3 (1), giáo viên 4 đến điểm 4 (4). Tổng 2 + 6 + 1 + 4 = 13.",
  sub=["Subtask 1 (50% số điểm): N ≤ 8.", "Subtask 2 (50% số điểm): N ≤ 12."]),
 ]},
}
HD = {
"NHANGIONG": ("Chia để trị trên n (giống lũy thừa nhanh)", "O(log n)",
 "Gọi S(n) = 1 + a + ... + a^(n−1). Ta có S(2k) = S(k)·(1 + a^k) và S(k+1) = S(k) + a^k. Viết hàm đệ quy trả về đồng thời cặp (S(n), a^n) mod m; mỗi lần n chẵn thì chia đôi, n lẻ thì giảm 1, nên độ sâu đệ quy khoảng 2·log2(n) ≈ 120. Subtask 1: cộng dồn bằng vòng lặp O(n) (3,0 điểm). Bẫy: công thức (a^n − 1)/(a − 1) dùng nghịch đảo modulo SAI vì m không nguyên tố (và khi a = 1). Cách khác đúng: tính x = pow(a, n, (a−1)·m) rồi lấy (x − 1)//(a − 1) mod m (a ≥ 2)."),
"DOANLON": ("Tổng tiền tố + hàng đợi hai đầu (deque) giữ min trong cửa sổ", "O(N)",
 "Đặt P[0] = 0, P[i] = A[1] + ... + A[i]. Tổng đoạn (l, r] là P[r] − P[l] với r − K ≤ l ≤ r − 1. Với mỗi r cần P[l] nhỏ nhất trong cửa sổ K chỉ số trước r: dùng deque giữ các chỉ số có P tăng dần, bỏ đầu khi chỉ số < r − K, bỏ cuối khi P[cuối] ≥ P[r]. Subtask 1: hai vòng lặp O(N·K). Bẫy: thuật toán Kadane không giới hạn độ dài cho kết quả sai ở 9/20 test; khởi tạo best = 0 sai khi mọi A[i] âm."),
"PHANCONG": ("Quay lui sinh hoán vị + nhánh cận", "O(N!) trường hợp xấu, thực tế rất nhanh nhờ cắt nhánh",
 "Lần lượt chọn điểm thi cho giáo viên 1, 2, ..., N (mảng da_giao đánh dấu điểm đã nhận). Cận dưới: tổng hiện tại + tổng chi phí nhỏ nhất mỗi hàng của các giáo viên còn lại; nếu ≥ kết quả tốt nhất thì dừng nhánh. Thử các điểm theo chi phí tăng dần để sớm có kết quả tốt. Subtask 1: itertools.permutations duyệt hết N! ≤ 40320 hoán vị (3,0 điểm); với N = 10 cách này mất ~3 giây, N = 12 không kịp."),
}
BIENTHE = {
"NHANGIONG": "Cùng kỹ thuật cho tổng a + a^2 + ... + a^n (bài TONGLT trong lộ trình), tính 2 chữ số tận cùng của lũy thừa (KHOASO), hoặc tổng 1 + 2a + 3a^2 + ... (cặp ba giá trị).",
"DOANLON": "Đoạn dài ít nhất L và nhiều nhất K; max − min trong mọi cửa sổ K (CAODIEM – 2 deque); đoạn ngắn nhất có tổng ≥ S với số âm.",
"PHANCONG": "Hành trình qua N điểm chi phí nhỏ nhất (GIAOHANG/HANHTRINH); chia N món thành 2 nhóm chênh lệch nhỏ nhất; đếm số cách xếp N quân hậu.",
}
