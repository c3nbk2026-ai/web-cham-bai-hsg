# -*- coding: utf-8 -*-
# Gợi ý 3 bậc cho Bài 1 các tuần 1–12 (dạng bóc tách số trong xâu) – dùng chung khuôn mẫu
BT_DAU = "Xâu lẫn chữ và số; yêu cầu tách các số rồi lọc theo một tính chất số học."
BT_G3 = ("import re\nwith open('{ma}.INP') as f:\n    s = f.read()\nds = [int(x) for x in re.findall(r'{re}', s)]   # tách số\n"
         "{kq}\n{out}")
OUT2 = ("with open('{ma}.OUT', 'w') as f:\n    if kq: f.write(f\"{{len(kq)}}\\n{{' '.join(map(str, kq))}}\\n\")\n"
        "    else: f.write(________)                    # không có số nào: ghi gì?")
OUT3 = ("with open('{ma}.OUT', 'w') as f:\n    if kq: f.write(f\"{{len(kq)}}\\n{{' '.join(map(str, kq))}}\\n{{sum(kq)}}\\n\")\n"
        "    else: f.write(________)                    # không có số nào: ghi gì?")
LOI_BT = ["Tách số sai khi số nằm ở CUỐI xâu (duyệt tay mà quên chốt số cuối).",
          "So sánh trên xâu thay vì trên số: '007' phải hiểu là 7 (chuyển int trước khi xét).",
          "Không thử trường hợp KHÔNG có số nào thỏa: kiểm tra đúng dòng ghi trong đề."]
def bt(ma, tinhchat, kt, g1, g2, ham, out=3, regex=r'\d+', loi=()):
    if ham.startswith('kq ='): kq, ham = ham, ''
    else: kq = "kq = [x for x in ds if ________(x)]           # hàm kiểm tra tính chất"
    return dict(ma=ma, dau="Xâu lẫn chữ và số, tách số rồi lọc: " + tinhchat, kt=kt, g1=g1, g2=g2,
                g3=BT_G3.format(ma=ma, re=regex, kq=kq, out=(OUT3 if out == 3 else OUT2).format(ma=ma)) + ("\n\n# Hàm kiểm tra gợi ý:\n" + ham if ham else ""),
                loi=list(loi) + LOI_BT)
SANG = "Sàng nguyên tố đến 31623 (≈ căn 10^9) một lần, rồi chỉ thử chia cho các số nguyên tố trong danh sách: mỗi số chỉ tốn tối đa ~3400 phép chia."
HAM_NT = ("def la_nt(x):\n    if x < 2: return False\n    for p in ds_nt:                 # ds_nt: các số nguyên tố <= 31623\n        if p * p > x: break\n        if x % p == 0: return ________\n    return True")
B1 = {
 "NUMPRIME": bt("NUMPRIME", "là số nguyên tố.", "Bóc tách số + kiểm tra nguyên tố",
   "Tách số: duyệt từng ký tự, gặp chữ số thì ghép vào số đang đọc, gặp chữ cái thì chốt số. Kiểm tra nguyên tố chỉ cần thử ước đến căn x. Với x tới 10^9 và hàng nghìn số, thử mọi i từ 2 có kịp không?", SANG, HAM_NT, out=2),
 "NUMSUM": bt("NUMSUM", "là số nguyên tố (in thêm tổng).", "Bóc tách số + kiểm tra nguyên tố + tính tổng",
   "Giống NUMPRIME (tuần 1) nhưng in thêm tổng. Làm lại khuôn mẫu tách số không nhìn bài cũ.", SANG, HAM_NT),
 "SIEUDEP": bt("SIEUDEP", "là số nguyên tố VÀ tổng chữ số cũng là số nguyên tố.", "Bóc tách số + 2 lần kiểm tra nguyên tố",
   "Viết riêng hai hàm: la_nt(x) và tong_cs(x). Số siêu đẹp ⇔ la_nt(x) and la_nt(tong_cs(x)). Kiểm tra điều kiện nào trước thì nhanh hơn?",
   "Kiểm tra tong_cs trước (rất rẻ, tổng chữ số ≤ 90) rồi mới la_nt(x). " + SANG,
   "def sieu_dep(x):\n    return la_nt(sum(map(int, str(x)))) and ________", out=2),
 "SOPHUONG": bt("SOPHUONG", "là số chính phương (tới 10^12).", "Bóc tách số + căn bậc hai nguyên math.isqrt",
   "x là số chính phương ⇔ tồn tại số nguyên r với r·r = x. Dùng math.sqrt (số thực) với x tới 10^12 có thể sai do làm tròn. Python có hàm căn NGUYÊN nào?",
   "r = math.isqrt(x) cho phần nguyên của căn x, chính xác tuyệt đối. Kiểm tra r * r == x. Lưu ý đề nói 'số nguyên dương' nên xét x = 0 cẩn thận.",
   "import math\ndef chinh_phuong(x):\n    r = math.isqrt(x)\n    return x > 0 and ________", out=2),
 "HOANHAO": bt("HOANHAO", "là số hoàn hảo (tổng ước thực sự bằng chính nó).", "Bóc tách số + tính tổng ước (hoặc tra bảng)",
   "Tổng ước tính bằng cách duyệt i đến căn x, mỗi ước i đi kèm ước x // i. Với x tới 10^9 và nhiều số, có cách nào khỏi phải tính không? Thử in các số hoàn hảo ≤ 10^4.",
   "Chỉ có 5 số hoàn hảo ≤ 10^9: 6, 28, 496, 8128, 33550336. Lưu vào một set và tra x in HH: O(1) mỗi số. (Cách tính tổng ước vẫn nên luyện để dùng cho bài khác.)",
   "HH = {6, 28, 496, 8128, 33550336}\ndef hoan_hao(x):\n    return ________", out=2),
 "PALINNUM": bt("PALINNUM", "là số đối xứng.", "Bóc tách số + đảo xâu str(x)[::-1]",
   "Số đối xứng đọc xuôi ngược như nhau. Viết x thành xâu rồi so với xâu đảo. Với '0110' trong xâu thì số là bao nhiêu?",
   "Chuyển int trước (0110 → 110, không đối xứng) rồi mới str(x) == str(x)[::-1]. In số lượng, danh sách, tổng.",
   "def doi_xung(x):\n    t = str(x)\n    return t == ________"),
 "PRIMEODD": bt("PRIMEODD", "là số nguyên tố và mọi chữ số đều lẻ.", "Bóc tách số + kiểm tra chữ số + nguyên tố",
   "Hai điều kiện: mọi chữ số thuộc {1,3,5,7,9} và x nguyên tố. Kiểm tra điều kiện rẻ (chữ số) trước để loại nhanh.",
   "set(str(x)) <= set('13579') kiểm tra chữ số lẻ. Sau đó la_nt(x). " + SANG,
   "def hop_le(x):\n    return set(str(x)) <= set('13579') and ________"),
 "PALINPRIME": bt("PALINPRIME", "là số đối xứng và mọi chữ số đều là chữ số nguyên tố (2, 3, 5, 7).", "Bóc tách số + kiểm tra xâu",
   "Đọc kỹ: 'chữ số nguyên tố' là điều kiện về CHỮ SỐ, không bắt bản thân số phải nguyên tố. Số tới 10^18 – có cần phép chia nào không?",
   "Chỉ cần thao tác xâu: t = str(x); t == t[::-1] và set(t) <= set('2357'). Không có phép chia nên chạy rất nhanh.",
   "def hop_le(x):\n    t = str(x)\n    return t == t[::-1] and ________"),
 "NEGADIV": bt("NEGADIV", "là số nguyên (CÓ THỂ ÂM) chia hết cho 3 nhưng không chia hết cho 9; bỏ trùng, in TĂNG DẦN.", "Bóc tách số có dấu + set + sorted",
   "Khác các tuần trước: số có thể âm ('-' đứng ngay trước chữ số) và phải bỏ trùng, sắp tăng dần. Cấu trúc dữ liệu nào tự bỏ trùng?",
   "Biểu thức chính quy r'-?\\d+' lấy cả dấu trừ. Lọc x % 3 == 0 and x % 9 != 0 (toán tử % của Python đúng với số âm). Dùng sorted(set(...)).",
   "kq = sorted(set(x for x in ds if ________))", regex=r'-?\d+',
   loi=["Quên số âm hoặc tách '-' như ký tự thường.", "Không bỏ trùng hoặc in theo thứ tự xuất hiện thay vì tăng dần."]),
 "ARMSTRONG": bt("ARMSTRONG", "là số Armstrong (tổng các chữ số mũ số chữ số bằng chính nó).", "Bóc tách số + tính theo chữ số",
   "Với x có d chữ số: x là Armstrong ⇔ tổng c^d (c là từng chữ số) bằng x. Viết hàm armstrong(x) với t = str(x), d = len(t).",
   "sum(int(c) ** d for c in t) == x. Chú ý x phải dương và phải chuyển int trước (bỏ số 0 đứng đầu) rồi mới đếm d.",
   "def armstrong(x):\n    t = str(x); d = len(t)\n    return x > 0 and ________ == x"),
 "FIBONUM": bt("FIBONUM", "thuộc dãy Fibonacci.", "Bóc tách số + tạo sẵn tập Fibonacci",
   "Các số Fibonacci tăng rất nhanh: đến 10^19 chỉ có khoảng 90 số. Có nên kiểm tra từng số bằng vòng lặp riêng không?",
   "Sinh sẵn tập F = {1, 2, 3, 5, 8, ...} đến 10^19 một lần, rồi kiểm tra x in F (O(1)).",
   "F = set(); a, b = 1, 2\nwhile a <= 10**19:\n    F.add(a); a, b = b, ________\ndef fibo(x):\n    return x in F"),
}
