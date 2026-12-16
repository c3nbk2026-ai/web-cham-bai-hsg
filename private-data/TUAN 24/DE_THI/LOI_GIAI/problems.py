# -*- coding: utf-8 -*-
W = {
24: {"chuyende": "ĐỀ TỔNG HỢP DẠNG 1 – 2 – 3: ĐẾM THEO SỐ DƯ, MA TRẬN LỚN, QUAY LUI NHÁNH CẬN",
 "bai": [
 dict(ma="CHIAHET", ten="Ghép cặp chia hết", dang="Dạng 1", diem="6,0", tl=[
  "Câu lạc bộ Tin học tổ chức trò chơi ghép cặp: mỗi bạn nhận một tấm thẻ ghi số nguyên không âm, bạn thứ i nhận số a[i]. Hai bạn khác nhau tạo thành một cặp may mắn nếu tổng hai số trên thẻ của họ chia hết cho K.",
  "Yêu cầu: Đếm số cặp chỉ số (i, j) với 1 ≤ i < j ≤ N sao cho a[i] + a[j] chia hết cho K."],
  vao=["Dòng 1: Hai số nguyên dương N và K (2 ≤ N ≤ 2 × 10^5; 1 ≤ K ≤ 10^9).", "Dòng 2: N số nguyên a[1], a[2], ..., a[N] (0 ≤ a[i] ≤ 10^9)."],
  ra=["Một số nguyên duy nhất là số cặp may mắn."],
  vd=("6 3\n1 2 3 4 5 6", "5"),
  gt="Các cặp có tổng chia hết cho 3: (1, 2), (1, 5), (2, 4), (3, 6), (4, 5).",
  sub=["Subtask 1 (50% số điểm): N ≤ 2000.", "Subtask 2 (50% số điểm): N ≤ 2 × 10^5."]),
 dict(ma="TUOINUOC", ten="Hệ thống tưới", dang="Dạng 2", diem="7,0", tl=[
  "Một vườn rau công nghệ cao được chia thành lưới N hàng, M cột; ô (i, j) có nhu cầu nước A[i][j]. Kỹ sư muốn đặt MỘT vòi tưới tại một ô; vòi tưới phủ toàn bộ hàng và toàn bộ cột chứa ô đó (ô đặt vòi chỉ tính một lần).",
  "Lượng nước có ích của vị trí đặt vòi là tổng nhu cầu nước của tất cả các ô được phủ.",
  "Yêu cầu: Tìm vị trí đặt vòi có lượng nước có ích lớn nhất. Nếu có nhiều vị trí, chọn ô có chỉ số hàng nhỏ nhất; nếu vẫn còn nhiều, chọn ô có chỉ số cột nhỏ nhất."],
  vao=["Dòng 1: Hai số nguyên dương N, M (N × M ≤ 10^6).", "N dòng tiếp theo: mỗi dòng gồm M số nguyên A[i][j] (0 ≤ A[i][j] ≤ 10^6)."],
  ra=["Ba số nguyên S, i, j: lượng nước có ích lớn nhất và vị trí (hàng, cột) đặt vòi."],
  vd=("3 4\n1 2 3 4\n5 0 1 2\n3 6 2 1", "18 1 1"),
  gt="Tổng hàng: 10, 8, 12; tổng cột: 9, 8, 6, 7. Ô (1, 1) có lượng nước 10 + 9 − 1 = 18. Các ô (3, 1) và (3, 4) cũng đạt 18 nhưng có chỉ số hàng lớn hơn.",
  sub=["Subtask 1 (50% số điểm): N, M ≤ 100.", "Subtask 2 (50% số điểm): N × M ≤ 10^6."]),
 dict(ma="THAMQUAN", ten="Tham quan Đà Lạt", dang="Dạng 3", diem="7,0", tl=[
  "Đoàn học sinh xuất phát từ khách sạn (điểm 1) và cần tham quan N − 1 điểm du lịch còn lại (đánh số 2..N), mỗi điểm đúng một lần, rồi quay về khách sạn. Chi phí di chuyển từ điểm u đến điểm v là C[u][v] (có thể khác C[v][u] do đường một chiều).",
  "Yêu cầu: Tìm tổng chi phí nhỏ nhất của một hành trình hợp lệ."],
  vao=["Dòng 1: Số nguyên dương N (1 ≤ N ≤ 12).", "N dòng tiếp theo: dòng thứ u gồm N số nguyên C[u][1], ..., C[u][N] (C[u][u] = 0; 1 ≤ C[u][v] ≤ 10^6 với u ≠ v)."],
  ra=["Một số nguyên duy nhất là tổng chi phí nhỏ nhất (bằng 0 nếu N = 1)."],
  vd=("4\n0 10 15 20\n10 0 35 25\n15 35 0 30\n20 25 30 0", "80"),
  gt="Hành trình 1 → 2 → 4 → 3 → 1 có chi phí 10 + 25 + 30 + 15 = 80.",
  sub=["Subtask 1 (50% số điểm): N ≤ 8.", "Subtask 2 (50% số điểm): N ≤ 12."]),
 ]},
}
HD = {
"CHIAHET": ("Đếm theo số dư bằng dict", "O(N)",
 "a[i] + a[j] chia hết cho K khi (a[i] mod K + a[j] mod K) mod K = 0. Duyệt từ trái sang phải, dict dem[r] lưu số phần tử đã gặp có số dư r; với phần tử mới dư r, cộng thêm dem[(K − r) mod K] rồi mới tăng dem[r] (để không ghép với chính nó). Subtask 1: hai vòng lặp O(N²) (3,0 điểm). Bẫy: quên trường hợp r = 0 (cần dư 0, không phải dư K); đếm trùng khi 2r = K nếu dùng công thức c·c thay cho c·(c − 1)/2; kết quả tới 2 × 10^10 (Python không lo tràn số)."),
"TUOINUOC": ("Ma trận lớn: tổng hàng + tổng cột (KM 2)", "O(N·M)",
 "Lượng nước tại ô (i, j) = tongHang[i] + tongCot[j] − A[i][j]. Lượt 1: đọc từng dòng, cộng tổng hàng và cộng dồn vào mảng tổng cột. Lượt 2: duyệt mọi ô, giữ giá trị lớn nhất với dấu > để ưu tiên chỉ số nhỏ. Subtask 1: với mỗi ô tính lại tổng hàng và cột O(N·M·(N + M)) (3,5 điểm). Bẫy: quên trừ A[i][j] (bị tính hai lần); dùng ≥ làm sai vị trí khi bằng nhau; đọc 10^6 số bằng input() từng số rất chậm."),
"THAMQUAN": ("Quay lui sinh hành trình + nhánh cận (KM 6)", "O(N!) trường hợp xấu, thực tế nhanh nhờ cắt nhánh",
 "Bậc 1 (Subtask 1): itertools.permutations(range(2, N + 1)) duyệt mọi thứ tự thăm, cộng chi phí và chi phí quay về 1 (N ≤ 8: 5040 hoán vị). Bậc 2: quay lui chọn điểm tiếp theo, mảng da_tham đánh dấu; cận dưới = tổng hiện tại + (số cạnh còn lại) × c_min, nếu ≥ kết quả tốt nhất thì cắt; thử cạnh rẻ trước để sớm có kết quả tốt. Bẫy: quên chi phí quay về điểm 1; ma trận không đối xứng (C[u][v] ≠ C[v][u]); N = 1 phải ghi 0."),
}
BIENTHE = {
"CHIAHET": "Đếm cặp có hiệu chia hết cho K; đếm đoạn con có tổng chia hết cho K (tiền tố + dư – Tuần 13); đếm cặp có tổng bằng S.",
"TUOINUOC": "Tìm các ô không nằm trên hàng, cột chứa giá trị lớn nhất; đặt 2 vòi không cùng hàng, cột; truy vấn tổng hình chữ nhật (tiền tố 2D – Tuần 17).",
"THAMQUAN": "Hành trình không cần quay về điểm xuất phát; phân công N việc (PHANCONG – Đề 21); hành trình bắt buộc thăm điểm A trước điểm B.",
}
