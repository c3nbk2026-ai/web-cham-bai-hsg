# -*- coding: utf-8 -*-
W = {
22: {"chuyende": "DẠNG 3 – NGĂN XẾP, NGĂN XẾP ĐƠN ĐIỆU, CHIA ĐỂ TRỊ",
 "bai": [
 dict(ma="NGOAC", ten="Kiểm tra dấu ngoặc", dang="Dạng 3", diem="6,0", tl=[
  "Trong giờ thực hành, bạn Minh viết một trình soạn thảo mã nguồn nhỏ. Tính năng đầu tiên là kiểm tra các dấu ngoặc trong biểu thức có được đóng mở đúng hay không. Biểu thức chỉ gồm các ký tự ( ) [ ] { }.",
  "Một xâu ngoặc là đúng nếu mỗi ngoặc mở đều được đóng bởi ngoặc đóng CÙNG LOẠI, theo đúng thứ tự (ngoặc mở sau phải được đóng trước). Ví dụ: \"{[()()]}\" và \"()[]\" là đúng; \"([)]\", \"((\" và \")(\" là sai.",
  "Yêu cầu: Cho xâu S, hãy kiểm tra S có phải là xâu ngoặc đúng hay không."],
  vao=["Một dòng duy nhất chứa xâu S (1 ≤ |S| ≤ 10^6) chỉ gồm các ký tự ( ) [ ] { }."],
  ra=["Ghi YES nếu S là xâu ngoặc đúng, ngược lại ghi NO."],
  vd=("{[()()]}", "YES"),
  gt="Mỗi ngoặc mở đều được đóng bởi ngoặc cùng loại theo đúng thứ tự: ( ) ( ) nằm trong [ ], [ ] nằm trong { }.",
  sub=["Subtask 1 (50% số điểm): |S| ≤ 1000.", "Subtask 2 (50% số điểm): |S| ≤ 10^6."]),
 dict(ma="GANNHAT", ten="Ngày nắng hơn", dang="Dạng 3", diem="7,0", tl=[
  "Trạm khí tượng Đà Lạt ghi lại chỉ số nắng của N ngày liên tiếp: ngày thứ i có chỉ số a[i]. Với mỗi ngày, nhân viên trạm muốn biết chỉ số nắng của ngày GẦN NHẤT ở phía sau có chỉ số LỚN HƠN HẲN ngày đó.",
  "Yêu cầu: Với mỗi i từ 1 đến N, tìm giá trị a[j] với j > i nhỏ nhất thỏa mãn a[j] > a[i]; nếu không có ngày nào như vậy thì ghi −1."],
  vao=["Dòng 1: Số nguyên dương N (1 ≤ N ≤ 2 × 10^5).", "Dòng 2: N số nguyên a[1], a[2], ..., a[N] (|a[i]| ≤ 10^9)."],
  ra=["Một dòng gồm N số nguyên, số thứ i là kết quả của ngày i; các số cách nhau một dấu cách."],
  vd=("6\n2 7 3 5 4 6", "7 -1 5 6 6 -1"),
  gt="Sau ngày 1 (chỉ số 2), ngày gần nhất lớn hơn là ngày 2 (chỉ số 7). Sau ngày 2 không có chỉ số nào lớn hơn 7 nên ghi −1. Ngày 3 (3) → 5; ngày 4 (5) → 6; ngày 5 (4) → 6; ngày 6 là ngày cuối → −1.",
  sub=["Subtask 1 (50% số điểm): N ≤ 1000.", "Subtask 2 (50% số điểm): N ≤ 2 × 10^5."]),
 dict(ma="TONGLT", ten="Tổng lũy thừa", dang="Dạng 3", diem="7,0", tl=[
  "Một loại vi khuẩn trong phòng thí nghiệm sinh học có tốc độ sinh sản gấp a lần mỗi giờ: giờ thứ k có a^k cá thể mới được sinh ra. Tổng số cá thể mới sinh ra trong n giờ đầu tiên là S = a + a^2 + a^3 + ... + a^n.",
  "Yêu cầu: Cho a và n, tính S mod (10^9 + 7)."],
  vao=["Một dòng gồm hai số nguyên dương a và n (1 ≤ a ≤ 10^9; 1 ≤ n ≤ 10^18)."],
  ra=["Một số nguyên duy nhất là giá trị S mod (10^9 + 7)."],
  vd=("2 3", "14"),
  gt="S = 2 + 4 + 8 = 14.",
  sub=["Subtask 1 (50% số điểm): n ≤ 10^5.", "Subtask 2 (50% số điểm): n ≤ 10^18."]),
 ]},
23: {"chuyende": "DẠNG 3 – QUY HOẠCH ĐỘNG: CÁI TÚI 0/1 VÀ ĐI TRÊN LƯỚI",
 "bai": [
 dict(ma="CAITUI", ten="Ba lô dã ngoại", dang="Dạng 3", diem="10,0", tl=[
  "Lớp 12A tổ chức dã ngoại ở thác Pongour. Bạn lớp trưởng cần chọn đồ mang theo trong một chiếc ba lô chịu được tổng khối lượng tối đa W. Có n món đồ, món thứ i có khối lượng w[i] và độ hữu ích v[i]; mỗi món chỉ có một chiếc (chọn hoặc không chọn).",
  "Yêu cầu: Chọn một số món đồ có tổng khối lượng không vượt quá W sao cho tổng độ hữu ích là lớn nhất."],
  vao=["Dòng 1: Hai số nguyên dương n và W (1 ≤ n ≤ 100; 1 ≤ W ≤ 10^4).", "n dòng tiếp theo: dòng thứ i gồm hai số nguyên w[i], v[i] (1 ≤ w[i] ≤ 10^4; 1 ≤ v[i] ≤ 10^6)."],
  ra=["Một số nguyên duy nhất là tổng độ hữu ích lớn nhất (bằng 0 nếu không chọn được món nào)."],
  vd=("4 10\n5 10\n4 40\n6 30\n3 50", "90"),
  gt="Chọn món 2 (khối lượng 4, hữu ích 40) và món 4 (khối lượng 3, hữu ích 50): tổng khối lượng 7 ≤ 10, tổng hữu ích 90.",
  sub=["Subtask 1 (50% số điểm): n ≤ 15.", "Subtask 2 (50% số điểm): n ≤ 100; W ≤ 10^4."]),
 dict(ma="LUOI", ten="Đường đi trên nông trại", dang="Dạng 3", diem="10,0", tl=[
  "Một nông trại dâu tây được chia thành lưới n hàng, m cột. Ô (i, j) có giá trị A[i][j] là lợi nhuận (có thể âm nếu phải trả phí) khi máy thu hoạch đi qua ô đó.",
  "Máy xuất phát ở ô (1, 1), mỗi bước chỉ được đi sang PHẢI hoặc đi XUỐNG một ô và kết thúc ở ô (n, m). Lợi nhuận của đường đi là tổng giá trị các ô đi qua (tính cả ô đầu và ô cuối).",
  "Yêu cầu: Tìm lợi nhuận lớn nhất có thể đạt được."],
  vao=["Dòng 1: Hai số nguyên dương n, m (1 ≤ n, m ≤ 500).", "n dòng tiếp theo: mỗi dòng gồm m số nguyên A[i][j] (|A[i][j]| ≤ 10^6)."],
  ra=["Một số nguyên duy nhất là lợi nhuận lớn nhất."],
  vd=("3 4\n1 -2 3 4\n2 5 -1 2\n-3 1 6 1", "16"),
  gt="Đường đi (1,1) → (2,1) → (2,2) → (3,2) → (3,3) → (3,4) có lợi nhuận 1 + 2 + 5 + 1 + 6 + 1 = 16.",
  sub=["Subtask 1 (50% số điểm): n, m ≤ 10.", "Subtask 2 (50% số điểm): n, m ≤ 500."]),
 ]},
}
HD = {
"NGOAC": ("Ngăn xếp (stack)", "O(|S|)",
 "Duyệt từng ký tự: gặp ngoặc mở thì đẩy vào ngăn xếp; gặp ngoặc đóng thì ngăn xếp phải khác rỗng và đỉnh phải là ngoặc mở cùng loại (lấy đỉnh ra), nếu không thì kết luận NO ngay. Hết xâu mà ngăn xếp còn phần tử thì cũng NO. Bẫy: chỉ đếm số ngoặc mở/đóng (sai với \"([)]\" và \")(\"); quên kiểm tra ngăn xếp rỗng trước khi lấy đỉnh (lỗi chạy với \")(\"); quên kiểm tra ngăn xếp còn dư ở cuối (sai với \"((\"). Cách thay thế liên tục \"()\", \"[]\", \"{}\" bằng xâu rỗng đúng nhưng O(|S|²) trường hợp xấu."),
"GANNHAT": ("Ngăn xếp đơn điệu lưu chỉ số", "O(N)",
 "Duyệt i từ trái sang phải, ngăn xếp lưu chỉ số các ngày CHƯA tìm được ngày lớn hơn (giá trị không tăng từ đáy lên đỉnh). Khi gặp a[i]: trong khi đỉnh có a[đỉnh] < a[i] thì kết quả của đỉnh là a[i], lấy đỉnh ra; sau đó đẩy i vào. Các chỉ số còn lại cuối cùng có kết quả −1. Mỗi chỉ số vào/ra đúng một lần nên O(N). Subtask 1: hai vòng lặp O(N²) (3,5 điểm). Bẫy: dùng ≤ thay cho < (đề yêu cầu lớn hơn HẲN); in từng số bằng print trong vòng lặp gây chậm."),
"TONGLT": ("Chia để trị trên n (giống lũy thừa nhanh)", "O(log n)",
 "Gọi S(n) = a + ... + a^n. Ta có S(2k) = S(k)·(1 + a^k) và S(2k + 1) = S(2k) + a^(2k+1). Hàm đệ quy trả về đồng thời cặp (S(n), a^n) mod p, mỗi lần chia đôi n nên độ sâu ≈ 60. Subtask 1: cộng dồn O(n) (3,5 điểm). Cách khác: công thức a·(a^n − 1)/(a − 1) nhân với nghịch đảo modulo của (a − 1) theo định lý Fermat (p = 10^9 + 7 nguyên tố), NHƯNG phải xử lý riêng a ≡ 1 (mod p) (khi đó S = n mod p) – đây là bẫy của test 2 và test 11."),
"CAITUI": ("Quy hoạch động cái túi 0/1", "O(n·W)",
 "dp[c] = tổng hữu ích lớn nhất với tổng khối lượng ≤ c. Với mỗi món (w, v), duyệt c từ W GIẢM về w: dp[c] = max(dp[c], dp[c − w] + v). Duyệt giảm để mỗi món chỉ được chọn một lần (duyệt tăng sẽ thành bài cái túi không giới hạn – sai). Đáp án dp[W]. Subtask 1: duyệt 2^n tập con (5,0 điểm). Bẫy: tham lam theo tỉ lệ v/w cho kết quả sai; dùng mảng 2 chiều vẫn đúng nhưng tốn bộ nhớ hơn."),
"LUOI": ("Quy hoạch động trên lưới", "O(n·m)",
 "dp[i][j] = lợi nhuận lớn nhất khi đi từ (1,1) đến (i,j) = max(dp[i−1][j], dp[i][j−1]) + A[i][j]; ô ngoài lưới nhận giá trị −∞ (ví dụ −10^18) để không bị chọn, riêng ô xuất phát dp[1][1] = A[1][1]. Có thể dùng một mảng 1 chiều cập nhật theo từng hàng. Subtask 1: đệ quy thử mọi đường đi (5,0 điểm). Bẫy: khởi tạo ô ngoài lưới bằng 0 sai khi mọi ô đều âm (test 2: lưới 1×1 giá trị −7, test có đường đi bắt buộc qua ô âm)."),
}
BIENTHE = {
"NGOAC": "Độ dài đoạn ngoặc đúng dài nhất; độ sâu lồng nhau lớn nhất; số ngoặc ít nhất cần thêm để xâu đúng.",
"GANNHAT": "Phần tử nhỏ hơn gần nhất bên trái; khoảng cách đến ngày nóng hơn (NHIETDO – Đề 19); hình chữ nhật lớn nhất trong biểu đồ cột.",
"TONGLT": "Tổng 1 + a + ... + a^(n−1) với m không nguyên tố (NHANGIONG – Đề 21); hai chữ số tận cùng của a^n (KHOASO – Đề 01).",
"CAITUI": "Cái túi không giới hạn số lượng (duyệt c tăng dần); đếm số cách chọn đạt đúng tổng W; chia đồ thành 2 phần chênh lệch nhỏ nhất.",
"LUOI": "Đếm số đường đi (có ô cấm); đường đi có thể đi thêm chéo xuống; hai người cùng đi (QHĐ 3 chiều – nâng cao).",
}
