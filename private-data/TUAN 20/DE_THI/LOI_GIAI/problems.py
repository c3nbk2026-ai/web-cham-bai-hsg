# -*- coding: utf-8 -*-
# Nội dung đề (dùng chung cho bản đề và bản đáp án)
W = {
19: {"chuyende": "DẠNG 1 – 2 – 3: HAI CON TRỎ, CHẶT NHỊ PHÂN ĐÁP ÁN, NGĂN XẾP ĐƠN ĐIỆU",
 "bai": [
 dict(ma="DAYSAP", ten="Dãy sạp chợ Đà Lạt", dang="Dạng 1", diem="6,0", tl=[
  "Chợ Đà Lạt có N sạp hàng xếp thành một dãy, đánh số từ 1 đến N. Sạp thứ i bán một loại đặc sản có mã là số nguyên dương A[i]; hai sạp có cùng mã thì bán cùng một loại.",
  "Một đoàn khách muốn đi tham quan một đoạn sạp LIÊN TIẾP từ sạp L đến sạp R (1 ≤ L ≤ R ≤ N). Để chuyến tham quan không bị rối, trong đoạn đó chỉ được có KHÔNG QUÁ K loại đặc sản khác nhau.",
  "Yêu cầu: Tìm đoạn sạp liên tiếp dài nhất thỏa mãn điều kiện trên. Nếu có nhiều đoạn cùng dài nhất, chọn đoạn có L nhỏ nhất."],
  vao=["Dòng 1: Hai số nguyên dương N và K (1 ≤ K ≤ N).", "Dòng 2: N số nguyên dương A[1], A[2], ..., A[N] (A[i] ≤ 10^9)."],
  ra=["Một dòng gồm hai số nguyên: độ dài đoạn dài nhất và vị trí L bắt đầu của đoạn đó, cách nhau một dấu cách."],
  vd=("8 2\n1 2 1 3 3 2 2 3", "5 4"),
  gt="Đoạn từ sạp 4 đến sạp 8 (3 3 2 2 3) chỉ có 2 loại là 3 và 2, dài 5. Không có đoạn nào dài 6 mà có không quá 2 loại.",
  sub=["Subtask 1 (50% số điểm): N ≤ 1000.", "Subtask 2 (50% số điểm): N ≤ 2 × 10^5."]),
 dict(ma="CATVAI", ten="Cắt vải thổ cẩm", dang="Dạng 2", diem="7,0", tl=[
  "Một hợp tác xã dệt thổ cẩm ở Lạc Dương có N cuộn vải, cuộn thứ i dài A[i] (cm). Hợp tác xã cần cắt ra ÍT NHẤT K tấm vải có cùng độ dài X (cm, X nguyên dương) để may khăn. Mỗi tấm phải được cắt trọn từ một cuộn (không được nối hai mẩu vải); phần thừa của mỗi cuộn bỏ đi.",
  "Yêu cầu: Tìm độ dài X lớn nhất có thể. Nếu không thể cắt được K tấm với bất kỳ X nào, ghi 0."],
  vao=["Dòng 1: Hai số nguyên dương N và K (K ≤ 10^9).", "Dòng 2: N số nguyên dương A[1], A[2], ..., A[N] (A[i] ≤ 10^9)."],
  ra=["Một số nguyên duy nhất là độ dài X lớn nhất (hoặc 0)."],
  vd=("4 11\n802 743 457 539", "200"),
  gt="Với X = 200, các cuộn cho 4 + 3 + 2 + 2 = 11 tấm. Với X = 201 chỉ được 3 + 3 + 2 + 2 = 10 tấm, không đủ 11.",
  sub=["Subtask 1 (50% số điểm): N ≤ 100 và A[i] ≤ 1000.", "Subtask 2 (50% số điểm): N ≤ 10^5 và A[i] ≤ 10^9."]),
 dict(ma="NHIETDO", ten="Chuỗi ngày ấm áp", dang="Dạng 3", diem="7,0", tl=[
  "Trạm khí tượng Liên Khương ghi nhiệt độ của N ngày liên tiếp, ngày thứ i có nhiệt độ T[i]. Với mỗi ngày i, người ta gọi \"chuỗi ấm\" của ngày i là số ngày LIÊN TIẾP tính ngược từ ngày i trở về trước (kể cả chính ngày i) mà nhiệt độ mỗi ngày đều KHÔNG VƯỢT QUÁ T[i].",
  "Nói cách khác: chuỗi ấm của ngày i bằng i − j, trong đó j là ngày gần nhất trước ngày i có nhiệt độ LỚN HƠN HẲN T[i]; nếu không có ngày j như vậy thì chuỗi ấm bằng i.",
  "Yêu cầu: Tính chuỗi ấm của từng ngày và cho biết chuỗi ấm dài nhất."],
  vao=["Dòng 1: Số nguyên dương N.", "Dòng 2: N số nguyên T[1], T[2], ..., T[N] (|T[i]| ≤ 10^9)."],
  ra=["Dòng 1: N số nguyên, số thứ i là chuỗi ấm của ngày i, cách nhau một dấu cách.", "Dòng 2: Chuỗi ấm dài nhất."],
  vd=("7\n100 80 60 70 60 75 85", "1 1 1 2 1 4 6\n6"),
  gt="Ngày 6 (75 độ): các ngày 3, 4, 5, 6 có nhiệt độ 60, 70, 60, 75 đều ≤ 75, ngày 2 (80 độ) cao hơn nên chuỗi ấm là 4. Ngày 7 (85 độ): ngày 1 (100 độ) là ngày gần nhất cao hơn, chuỗi ấm là 7 − 1 = 6.",
  sub=["Subtask 1 (50% số điểm): N ≤ 1000.", "Subtask 2 (50% số điểm): N ≤ 10^5."]),
 ]},
20: {"chuyende": "DẠNG 1 – 2 – 3: TỔNG TIỀN TỐ + VỊ TRÍ ĐẦU TIÊN, THAM LAM SẮP XẾP, QUY HOẠCH ĐỘNG",
 "bai": [
 dict(ma="HANGCAY", ten="Hàng cây cân bằng", dang="Dạng 1", diem="6,0", tl=[
  "Dọc đường Trần Hưng Đạo có một hàng cây được mô tả bằng xâu S chỉ gồm hai chữ cái in hoa: 'A' là cây anh đào, 'B' là cây bàng. Các cây được đánh số từ 1 đến |S| theo thứ tự trong xâu.",
  "Một đoạn cây LIÊN TIẾP từ vị trí L đến vị trí R được gọi là cân bằng nếu số cây anh đào bằng số cây bàng trong đoạn đó.",
  "Yêu cầu: Tìm đoạn cân bằng DÀI NHẤT. Nếu có nhiều đoạn cùng dài nhất, chọn đoạn có L nhỏ nhất. Nếu không có đoạn cân bằng nào, ghi 0 0."],
  vao=["Một dòng duy nhất là xâu S."],
  ra=["Một dòng gồm hai số nguyên: độ dài đoạn cân bằng dài nhất và vị trí L bắt đầu của đoạn đó, cách nhau một dấu cách."],
  vd=("AAABBABAAA", "6 2"),
  gt="Đoạn từ vị trí 2 đến 7 (AABBAB) có 3 cây A và 3 cây B, dài 6. Đoạn từ 3 đến 8 (ABBABA) cũng dài 6 nhưng bắt đầu muộn hơn. Không có đoạn cân bằng nào dài 8 hoặc 10.",
  sub=["Subtask 1 (50% số điểm): Độ dài S ≤ 1000.", "Subtask 2 (50% số điểm): Độ dài S ≤ 10^6."]),
 dict(ma="SANKHAU", ten="Sân khấu Festival Hoa", dang="Dạng 2", diem="7,0", tl=[
  "Sân khấu chính của Festival Hoa Đà Lạt nhận N đăng ký biểu diễn. Tiết mục thứ i muốn dùng sân khấu từ thời điểm S[i] đến thời điểm E[i] (S[i] < E[i]). Tại mỗi thời điểm sân khấu chỉ phục vụ một tiết mục; hai tiết mục được xếp cùng nếu tiết mục sau bắt đầu KHÔNG SỚM HƠN lúc tiết mục trước kết thúc (được phép bắt đầu đúng lúc tiết mục kia kết thúc).",
  "Yêu cầu: Hãy chọn được NHIỀU tiết mục nhất để biểu diễn và in ra số tiết mục đó."],
  vao=["Dòng 1: Số nguyên dương N.", "N dòng tiếp theo: Dòng thứ i gồm hai số nguyên S[i] và E[i] (0 ≤ S[i] < E[i] ≤ 10^9)."],
  ra=["Một số nguyên duy nhất là số tiết mục nhiều nhất."],
  vd=("5\n1 4\n3 5\n4 7\n6 8\n7 9", "3"),
  gt="Chọn các tiết mục [1, 4], [4, 7], [7, 9]: mỗi tiết mục bắt đầu đúng lúc tiết mục trước kết thúc. Không thể chọn 4 tiết mục.",
  sub=["Subtask 1 (50% số điểm): N ≤ 15.", "Subtask 2 (50% số điểm): N ≤ 10^5."]),
 dict(ma="HAIDAU", ten="Hái dâu tây", dang="Dạng 3", diem="7,0", tl=[
  "Một trang trại dâu tây ở Cầu Đất có N luống xếp thành một hàng, luống thứ i cho A[i] (gam) dâu chín. Để cây kịp ra hoa đợt sau, chủ trại quy định: KHÔNG ĐƯỢC hái hai luống KỀ NHAU trong cùng một ngày.",
  "Yêu cầu: Hãy cho biết khối lượng dâu lớn nhất có thể hái trong một ngày (có thể không hái luống nào)."],
  vao=["Dòng 1: Số nguyên dương N.", "Dòng 2: N số nguyên A[1], A[2], ..., A[N] (0 ≤ A[i] ≤ 10^9)."],
  ra=["Một số nguyên duy nhất là khối lượng dâu lớn nhất."],
  vd=("6\n5 1 3 9 2 4", "18"),
  gt="Hái các luống 1, 4, 6: 5 + 9 + 4 = 18. Cách chọn các luống lẻ 1, 3, 5 chỉ được 5 + 3 + 2 = 10.",
  sub=["Subtask 1 (50% số điểm): N ≤ 20.", "Subtask 2 (50% số điểm): N ≤ 10^5."]),
 ]},
}
HD = {  # hướng dẫn giải cho bản đáp án
"DAYSAP": ("Hai con trỏ (cửa sổ trượt) + đếm tần suất bằng dict", "O(N)", "Subtask 1: duyệt mọi L, mở rộng R và dùng set, dừng khi quá K loại – O(N²). Subtask 2: giữ cửa sổ [l, r]; thêm A[r], nếu số loại > K thì tăng l đến khi còn ≤ K. Cập nhật đáp án bằng dấu > để giữ L nhỏ nhất. Lỗi hay gặp: dùng len(set(...)) trong vòng lặp (O(N²)); quên giảm biến đếm loại khi tần suất về 0."),
"CATVAI": ("Chặt nhị phân trên đáp án + Counter", "O(D log maxA), D ≤ N", "Hàm số tấm f(X) = Σ A[i] // X giảm khi X tăng nên chặt nhị phân X trên [0, max A]. Gom các giá trị trùng bằng Counter và tính bằng sum(...) để nhanh. Nhận xét: nếu tổng A < K thì đáp án 0 (lo = 0 xử lý tự động). Lỗi hay gặp: chặt nhị phân lặp vô hạn khi lấy mid = (lo + hi) // 2 với nhánh lo = mid – phải lấy mid = (lo + hi + 1) // 2."),
"NHIETDO": ("Ngăn xếp đơn điệu (Monotonic Stack) lưu chỉ số", "O(N)", "Subtask 1: với mỗi i quét ngược đến ngày nóng hơn – O(N²). Subtask 2: ngăn xếp lưu chỉ số các ngày có nhiệt độ giảm ngặt; tại ngày i, bỏ khỏi đỉnh mọi ngày có T ≤ T[i]; đỉnh còn lại là ngày j gần nhất nóng hơn. Mỗi chỉ số vào/ra ngăn xếp một lần. Lỗi hay gặp: dùng < thay cho ≤ (sai khi nhiệt độ bằng nhau), lưu giá trị thay vì chỉ số."),
"HANGCAY": ("Tổng tiền tố + lưu vị trí xuất hiện đầu tiên bằng dict", "O(|S|)", "Đặt A = +1, B = −1, P[i] là tổng tiền tố (P[0] = 0). Đoạn [L, R] cân bằng ⇔ P[R] = P[L − 1]. Với mỗi R, đoạn dài nhất kết thúc tại R bắt đầu ngay sau vị trí ĐẦU TIÊN có cùng tổng tiền tố, nên chỉ lưu vị trí đầu tiên (khởi tạo dau = {0: 0}). Cập nhật bằng dấu > để giữ L nhỏ nhất. Subtask 1: hai vòng lặp O(N²). Lỗi hay gặp: ghi đè vị trí mỗi lần gặp lại (thành vị trí cuối); quên trường hợp 0 0."),
"SANKHAU": ("Tham lam: sắp xếp theo thời điểm kết thúc", "O(N log N)", "Subtask 1: vét cạn 2^N tập con. Subtask 2: sắp các tiết mục theo E tăng dần; lần lượt chọn tiết mục có S ≥ E của tiết mục vừa chọn. Chứng minh: tiết mục kết thúc sớm nhất luôn có thể nằm trong một phương án tối ưu. Lỗi hay gặp: sắp theo S hoặc theo độ dài (sai với test 3, 4); dùng > thay cho ≥."),
"HAIDAU": ("Quy hoạch động 1 chiều", "O(N), bộ nhớ O(1)", "Gọi f[i] là khối lượng lớn nhất khi chỉ xét luống 1..i: f[i] = max(f[i−1], f[i−2] + A[i]), f[0] = 0. Chỉ cần giữ 2 giá trị trước. Subtask 1 có thể vét cạn 2^N tập con không kề nhau. Lỗi hay gặp: tham lam chọn luống lẻ hoặc chẵn (sai ở ví dụ), hoặc luôn chọn số lớn nhất trước."),
}
BIENTHE = {
"DAYSAP": "Biến thể cần ôn (tránh học tủ): đoạn có ĐÚNG K loại (= f(K) − f(K−1) khi đếm số đoạn); đếm số đoạn có ≤ K loại (cộng r − l + 1 mỗi bước); đoạn dài nhất có tổng ≤ S (TUYENLAM – Tuần 9).",
"CATVAI": "Biến thể cần ôn: chia dãy thành ≤ M đoạn liên tiếp, tổng lớn nhất của đoạn nhỏ nhất có thể (TAITRONG – Tuần 12); đặt K điểm trên đường thẳng để khoảng cách nhỏ nhất giữa hai điểm là lớn nhất (sắp xếp + chặt nhị phân + tham lam).",
"NHIETDO": "Biến thể cần ôn: phần tử lớn hơn gần nhất bên PHẢI (duyệt từ phải sang); kiểm tra dãy ngoặc đúng (NGOAC); diện tích hình chữ nhật lớn nhất trong biểu đồ cột; max/min trên mọi đoạn độ dài K bằng deque lưu chỉ số (CAODIEM).",
"HANGCAY": "Biến thể cần ôn: ĐẾM số đoạn cân bằng (cộng số lần tổng tiền tố đã xuất hiện, khởi tạo {0: 1} – dạng bài trong Đề số 01); số đoạn có tổng chia hết cho K (THUNGDAU – Tuần 13); xâu 3 loại ký tự cân bằng (khóa là cặp hiệu (A−B, B−C)).",
"SANKHAU": "Biến thể cần ôn: số sân khấu ÍT NHẤT để diễn hết mọi tiết mục (tách thành sự kiện bắt đầu/kết thúc, sắp xếp rồi đếm); tiết mục có trọng số (QHĐ + bisect, lời giải thứ hai trong bộ kiểm định); phủ đoạn [0, T] bằng ít đoạn nhất.",
"HAIDAU": "Biến thể cần ôn: không hái 3 luống LIÊN TIẾP (f[i] = max(f[i−1], f[i−2] + a[i], f[i−3] + a[i−1] + a[i])); cái túi 0/1 (CAITUI); đường đi tổng lớn nhất trên lưới chỉ sang phải/xuống (LUOI); đếm số cách lên cầu thang bước 1 hoặc 2, lấy dư 10^9 + 7.",
}
