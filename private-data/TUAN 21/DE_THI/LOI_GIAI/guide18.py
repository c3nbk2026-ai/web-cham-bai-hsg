# -*- coding: utf-8 -*-
# Sinh "Gợi ý tự giải Đề số n" (tuần 1–18) và "Sổ tay tự ôn thi" cho đội tuyển
import os
src = open(os.path.expanduser('~/w21/make_docx.py'), encoding='utf-8').read()
exec(src[:src.index('def header')].replace('from problems import W, HD', ''))
from docx.enum.text import WD_BREAK
import g18a, g18b, g18c
from guide_content import QUY_TRINH
A = {**g18a.B1, **g18b.B2, **g18c.B3}; WEEKS = g18c.WEEKS
SPRINT = {9, 11, 12, 13, 15, 17, 18}
def pb(d): d.add_paragraph().add_run().add_break(WD_BREAK.PAGE)
def code(d, txt):
    t = d.add_table(rows=1, cols=1); borders(t); widths(t, [17.2]); cell_text(t.cell(0, 0), txt, mono=True, size=10.5)
def bang(d, rows, ws, size=11):
    t = d.add_table(rows=len(rows), cols=len(rows[0])); borders(t)
    for i, r in enumerate(rows):
        for j, v in enumerate(r): cell_text(t.cell(i, j), v, bold=(i == 0), align=('c' if i == 0 else None), size=size)
    widths(t, ws)
def tieu_de(d, dong2, dong3):
    para(d, "BỘ TÀI LIỆU CHUYÊN ĐỀ ÔN LUYỆN HỌC SINH GIỎI TIN HỌC – NĂM HỌC 2026-2027", bold=True, align='c', size=12)
    para(d, dong2, bold=True, align='c', size=15, before=4)
    para(d, dong3, bold=True, align='c', size=13)
def make(w):
    bs = [A[m] for m in WEEKS[w]]; d = base()
    tieu_de(d, f"GỢI Ý TỰ GIẢI – ĐỀ LUYỆN TẬP SỐ {w}", " – ".join(b['kt'].split(' (')[0] for b in bs).upper())
    para(d, ("Tuần trọng tâm của lộ trình nước rút. " if w in SPRINT else "") + "Dùng khi tự làm Đề số %d trong mục Luyện đề; tài liệu lý thuyết của tuần nằm ở file 'Hướng dẫn tự học tuần %d'." % (w, w), italic=True, align='c', size=12)
    para(d, "1. CÁCH DÙNG TÀI LIỆU NÀY", bold=True, before=6)
    for x in QUY_TRINH: para(d, "• " + x, align='j')
    para(d, "2. BẢNG NHẬN DIỆN", bold=True, before=6)
    bang(d, [["Bài", "Dấu hiệu trong đề", "Kỹ thuật"]] + [[b['ma'], b['dau'], b['kt']] for b in bs], [3.4, 8.6, 5.2])
    for lv, key, tieu in ((1, 'g1', "GỢI Ý BẬC 1 – HƯỚNG SUY NGHĨ (chỉ mở sau 15 phút tự nghĩ)"),
                          (2, 'g2', "GỢI Ý BẬC 2 – THUẬT TOÁN (chỉ mở khi bậc 1 chưa đủ)"),
                          (3, 'g3', "GỢI Ý BẬC 3 – KHUNG CODE CÒN CHỖ TRỐNG (tự điền ____)")):
        pb(d); para(d, tieu, bold=True, align='c', size=14)
        for b in bs:
            para(d, b['ma'], bold=True, before=6)
            if lv == 3: code(d, b[key])
            else: para(d, b[key], align='j')
    pb(d); para(d, "LỖI HAY GẶP – KIỂM TRA TRƯỚC KHI NỘP", bold=True, align='c', size=14)
    for b in bs:
        para(d, b['ma'], bold=True, before=6)
        for x in b['loi']: para(d, "• " + x, align='j')
    para(d, "Chưa đạt 100%? Xem mục 'Tự sinh test đối chiếu' trong Sổ tay tự ôn thi (Tuần 9).", italic=True, before=8)
    return d
def so_tay():
    d = base(); tieu_de(d, "SỔ TAY TỰ ÔN THI HỌC SINH GIỎI TIN HỌC CẤP TỈNH", "TỰ HỌC HIỆU QUẢ KHÔNG CẦN GIÁO VIÊN GIẢNG BÀI")
    para(d, "1. VÌ SAO EM TỰ HỌC ĐƯỢC", bold=True, before=6)
    for x in ["Web chấm tự động theo từng test và từng subtask: nộp là biết ngay đúng/sai, chậm hay nhanh.",
              "Mỗi đề có file 'Gợi ý tự giải' với 3 bậc gợi ý: mở dần từng bậc thay cho giáo viên gợi ý trên lớp.",
              "Trợ giảng AI trên web: hỏi khi không hiểu đề hoặc không tìm ra lỗi (hỏi gợi ý, không xin code).",
              "Nhóm đội tuyển: mỗi ngày gửi ảnh bảng điểm; bạn giải nhanh nhất chữa bài 10 phút cho cả nhóm."]: para(d, "• " + x, align='j')
    para(d, "2. THỨ TỰ ƯU TIÊN", bold=True, before=6)
    for x in ["Ưu tiên 1 – 7 đề trọng tâm (Tuần 9, 11, 12, 13, 15, 17, 18) và 3 đề giai đoạn 2 (19, 20, 21): bám đúng khung đề Tỉnh.",
              "Ưu tiên 2 – các đề còn lại: làm khi đã đạt 100% các đề ưu tiên 1, hoặc để luyện tốc độ (Tuần 1–6 là dạng cơ bản, mỗi bài nên xong trong 20 phút).",
              "Tuần 7 (Manacher) và Tuần 8 (hình học) nằm ngoài trọng tâm: chỉ cần chắc Subtask 1.",
              "Từ 16/12: theo LỊCH TỰ HỌC 16–31/12 trong file hướng dẫn Tuần 19."]: para(d, "• " + x, align='j')
    para(d, "3. QUY TRÌNH 5 BƯỚC CHO MỖI BÀI", bold=True, before=6)
    for x in QUY_TRINH: para(d, "• " + x, align='j')
    para(d, "4. KHUÔN MẪU ĐỌC/GHI TỆP KHI THI (Themis)", bold=True, before=6)
    code(d, "# Đọc nhanh toàn bộ dữ liệu số\nwith open('TENBAI.INP') as f:\n    d = f.read().split()\nn = int(d[0]); a = list(map(int, d[1:1 + n]))\n# ... xử lý ...\nwith open('TENBAI.OUT', 'w') as f:\n    f.write(' '.join(map(str, kq)) + '\\n')")
    para(d, "Tên tệp viết HOA đúng như đề. Không in thêm chữ như 'Ket qua:'. Không dùng input() khi đề cho đọc từ tệp (trừ khi đã gán sys.stdin = open(...)).", italic=True, align='j')
    pb(d); para(d, "5. TỰ SINH TEST ĐỐI CHIẾU – CÁCH TỰ TÌM LỖI KHÔNG CẦN THẦY", bold=True, before=6)
    para(d, "Viết 2 hàm: nhanh (lời giải chính) và vet_can (lời giải đơn giản chắc chắn đúng). Sinh hàng trăm test nhỏ ngẫu nhiên, so kết quả; test nào khác nhau là test làm lộ lỗi.", align='j')
    code(d, "import random\ndef vet_can(n, a): ...      # chậm nhưng chắc đúng\ndef nhanh(n, a): ...        # lời giải nộp bài\nfor lan in range(500):\n    n = random.randint(1, 8)\n    a = [random.randint(1, 10) for _ in range(n)]\n    if nhanh(n, a) != vet_can(n, a):\n        print('SAI', n, a, nhanh(n, a), vet_can(n, a)); break\nelse:\n    print('Khớp 500 test')")
    para(d, "Luôn tự thử thêm: N = 1; mọi phần tử bằng nhau; không có kết quả (đề bắt ghi gì?); số lớn nhất theo ràng buộc.", italic=True, align='j')
    para(d, "6. BẢNG NHẬN DIỆN TỔNG HỢP", bold=True, before=6)
    rows = [["Dấu hiệu trong đề", "Kỹ thuật", "Luyện ở"]]
    rows += [["Xâu lẫn chữ – số, lọc số theo tính chất", "Bóc tách số + hàm kiểm tra", "Tuần 1–10, 12"],
             ["Chọn nhiều món nhất với ngân sách", "Tham lam sắp xếp tăng dần", "Tuần 1–5"],
             ["Đoạn liên tiếp dài nhất thỏa điều kiện", "Hai con trỏ", "Tuần 9, 19"],
             ["Ghép cặp / đếm cặp sau khi sắp xếp", "Sắp xếp + hai con trỏ", "Tuần 11, 16"],
             ["Giá trị lớn nhất/nhỏ nhất thỏa điều kiện đơn điệu", "Chặt nhị phân đáp án", "Tuần 12, 19"],
             ["Nhiều câu hỏi tổng đoạn / hình chữ nhật", "Tổng tiền tố 1D / 2D", "Tuần 13, 17"],
             ["Đếm đoạn có tổng = 0, chia hết K; đếm cặp tổng S", "Tiền tố + dict đếm", "Tuần 13, 14, 20"],
             ["Đếm số nguyên tố nhiều đoạn, số tới 10^6", "Sàng + cộng dồn", "Tuần 15"],
             ["Phần tử gần nhất lớn/nhỏ hơn", "Ngăn xếp đơn điệu", "Tuần 19"],
             ["Min/max trong cửa sổ trượt", "Deque", "Tuần 21"],
             ["Chọn khoảng không giao nhau nhiều nhất", "Tham lam theo điểm kết thúc", "Tuần 20"],
             ["Tối ưu có ràng buộc 'không kề', cái túi, lưới", "Quy hoạch động", "Tuần 20"],
             ["Số mũ / số số hạng tới 10^18, lấy dư", "Chia để trị", "Tuần 21"],
             ["N ≤ 12–15, tìm hoán vị/cách xếp tốt nhất", "Quay lui nhánh cận", "Tuần 21"]]
    bang(d, rows, [7.6, 5.8, 3.8])
    pb(d); para(d, "7. CHIẾN THUẬT PHÒNG THI (180 phút)", bold=True)
    for x in ["15 phút đầu: đọc cả 4 bài, đánh dấu dạng bài theo bảng nhận diện, ước lượng Subtask 1 mỗi bài.",
              "Làm CHẮC Bài 1 → Bài 2 → Bài 3; mỗi bài viết vét cạn lấy Subtask 1 trước, còn thời gian mới tối ưu.",
              "Bài 4 (đồ thị): chỉ lấy Subtask 1 nếu làm nhanh được; không sa lầy.",
              "Tự sinh test đối chiếu cho bài vừa tối ưu (mục 5).",
              "20 phút cuối: kiểm tra tên tệp .PY/.INP/.OUT, xóa lệnh in thử, chạy lại ví dụ trong đề."]: para(d, "• " + x, align='j')
    para(d, "8. SỔ LỖI (kẻ vào vở, ghi sau mỗi bài sai)", bold=True, before=6)
    bang(d, [["Ngày", "Bài", "Lỗi gặp", "Vì sao", "Lần sau làm gì"], ["", "", "", "", ""], ["", "", "", "", ""], ["", "", "", "", ""]], [2.0, 2.6, 4.4, 4.0, 4.2])
    para(d, "9. TỰ KIỂM TRA SẴN SÀNG (đánh dấu khi gõ lại được trong 5 phút, không nhìn tài liệu)", bold=True, before=6)
    for x in ["Bóc tách số trong xâu", "Kiểm tra nguyên tố + sàng Eratosthenes", "Hai con trỏ", "Chặt nhị phân đáp án",
              "Tổng tiền tố + dict đếm", "Tổng tiền tố 2 chiều", "Ngăn xếp đơn điệu", "Deque cửa sổ trượt",
              "Quy hoạch động 1 chiều", "Lũy thừa / tổng chia để trị", "Quay lui nhánh cận"]: para(d, "☐ " + x)
    para(d, "Tài liệu bồi dưỡng học sinh giỏi năm học 2026-2027 – Tổ Tin học, Trường THCS&THPT Nguyễn Bỉnh Khiêm.", italic=True, align='c', size=11, before=8)
    return d
o = os.path.expanduser('~/w21/tl18'); os.makedirs(o, exist_ok=True)
for w in WEEKS: make(w).save(f'{o}/hs-hsg-goi-y-tu-giai-de-tuan-{w}.docx')
so_tay().save(f'{o}/hs-hsg-so-tay-tu-on-thi.docx')
print('ok')
