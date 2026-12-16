# -*- coding: utf-8 -*-
# Sổ tay tự ôn thi – bản trình bày lại: không ngắt trang cứng, tiêu đề có màu, bảng có nền tiêu đề
import os, docx
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from guide_content import QUY_TRINH
XANH = RGBColor(0x1F, 0x4E, 0x79)
def base():
    d = docx.Document()
    for s in d.sections:
        s.top_margin = s.bottom_margin = Cm(1.6); s.left_margin = Cm(2.0); s.right_margin = Cm(1.6)
    st = d.styles['Normal']; st.font.name = 'Times New Roman'; st.font.size = Pt(13)
    st.element.rPr.rFonts.set(qn('w:eastAsia'), 'Times New Roman')
    st.paragraph_format.space_after = Pt(2); st.paragraph_format.line_spacing = 1.12
    # số trang ở chân trang
    p = d.sections[0].footer.paragraphs[0]; p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(); r.font.size = Pt(10)
    for t, x in (('begin', None), (None, 'PAGE'), ('end', None)):
        if t: e = OxmlElement('w:fldChar'); e.set(qn('w:fldCharType'), t)
        else: e = OxmlElement('w:instrText'); e.set(qn('xml:space'), 'preserve'); e.text = x
        r._r.append(e)
    return d
def shade(el, color):
    pr = el.get_or_add_tcPr() if hasattr(el, 'get_or_add_tcPr') else el.get_or_add_pPr()
    s = OxmlElement('w:shd'); s.set(qn('w:val'), 'clear'); s.set(qn('w:color'), 'auto'); s.set(qn('w:fill'), color); pr.append(s)
def para(d, text='', bold=False, italic=False, align='j', size=None, before=0, after=2, color=None, keep=False):
    p = d.add_paragraph(); r = p.add_run(text); r.bold = bold; r.italic = italic
    if size: r.font.size = Pt(size)
    if color: r.font.color.rgb = color
    p.alignment = {'c': WD_ALIGN_PARAGRAPH.CENTER, 'j': WD_ALIGN_PARAGRAPH.JUSTIFY, 'l': WD_ALIGN_PARAGRAPH.LEFT}[align]
    pf = p.paragraph_format; pf.space_before = Pt(before); pf.space_after = Pt(after); pf.keep_with_next = keep
    return p
def muc(d, text):                       # tiêu đề mục: chữ xanh đậm + gạch chân cả dòng, luôn đi cùng nội dung sau
    p = para(d, text, bold=True, size=13.5, before=10, after=4, color=XANH, keep=True, align='l')
    pPr = p._p.get_or_add_pPr(); b = OxmlElement('w:pBdr'); x = OxmlElement('w:bottom')
    for k, v in (('val', 'single'), ('sz', '8'), ('space', '1'), ('color', '1F4E79')): x.set(qn('w:' + k), v)
    b.append(x); pPr.append(b)
def gach(d, items, dau='•'):
    for x in items:
        p = para(d, '', after=1); p.paragraph_format.left_indent = Cm(0.6); p.paragraph_format.first_line_indent = Cm(-0.45)
        if isinstance(x, tuple):
            r = p.add_run(f"{dau} {x[0]} "); r.bold = True; p.add_run(x[1])
        else: p.add_run(f"{dau} {x}")
def borders(t, color='7F7F7F'):
    b = OxmlElement('w:tblBorders')
    for e in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        x = OxmlElement(f'w:{e}'); x.set(qn('w:val'), 'single'); x.set(qn('w:sz'), '4'); x.set(qn('w:color'), color); b.append(x)
    t._tbl.tblPr.append(b)
def widths(t, ws):
    t.autofit = False
    for gc, wd in zip(t._tbl.tblGrid.findall(qn('w:gridCol')), ws): gc.set(qn('w:w'), str(int(wd * 567)))
    for row in t.rows:
        for c, wd in zip(row.cells, ws): c.width = Cm(wd)
def khong_tach(row, header=False):
    trPr = row._tr.get_or_add_trPr(); trPr.append(OxmlElement('w:cantSplit'))
    if header: trPr.append(OxmlElement('w:tblHeader'))
def cell(c, text, bold=False, mono=False, align=None, size=12):
    c.text = ''; p = c.paragraphs[0]
    for k, line in enumerate(text.split('\n')):
        if k: p = c.add_paragraph()
        r = p.add_run(line); r.bold = bold; r.font.size = Pt(size)
        if mono: r.font.name = 'Courier New'; r._element.rPr.rFonts.set(qn('w:eastAsia'), 'Courier New')
        if align == 'c': p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(0); p.paragraph_format.line_spacing = 1.0
def bang(d, rows, ws, size=11.5):
    t = d.add_table(rows=len(rows), cols=len(rows[0])); borders(t); t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, r in enumerate(rows):
        khong_tach(t.rows[i], header=(i == 0))
        for j, v in enumerate(r):
            cell(t.cell(i, j), v, bold=(i == 0), align=('c' if i == 0 else None), size=size)
            if i == 0: shade(t.cell(i, j)._tc, 'D9E2F3')
    widths(t, ws); para(d, '', after=0)
def hop(d, text, mono=True, fill='F2F2F2', size=10.5):   # khung code / khung lưu ý
    t = d.add_table(rows=1, cols=1); borders(t, 'BFBFBF'); widths(t, [17.4]); khong_tach(t.rows[0])
    cell(t.cell(0, 0), text, mono=mono, size=size); shade(t.cell(0, 0)._tc, fill); para(d, '', after=0)
def so_tay():
    d = base()
    para(d, "BỘ TÀI LIỆU CHUYÊN ĐỀ ÔN LUYỆN HỌC SINH GIỎI TIN HỌC – NĂM HỌC 2026-2027", bold=True, align='c', size=11.5)
    para(d, "SỔ TAY TỰ ÔN THI", bold=True, align='c', size=20, before=6, after=0, color=XANH)
    para(d, "HỌC SINH GIỎI TIN HỌC CẤP TỈNH", bold=True, align='c', size=14, after=0)
    para(d, "Tự học hiệu quả – không cần giáo viên giảng bài", italic=True, align='c', size=12.5, after=6)
    hop(d, "Đọc mục 1–4 trước khi luyện đề. Mục 5, 6, 8, 9 dùng mỗi khi nộp bài chưa đạt. Mục 11–14 đọc lại vào tuần thi.", mono=False, fill='FFF2CC', size=12)
    muc(d, "1. VÌ SAO EM TỰ HỌC ĐƯỢC")
    gach(d, [("Chấm tự động:", "web chấm theo từng test và từng subtask, nộp là biết ngay đúng/sai, nhanh hay chậm."),
             ("Gợi ý 3 bậc:", "mỗi đề có file 'Gợi ý tự giải', mở dần từng bậc thay cho giáo viên gợi ý trên lớp."),
             ("Lời giải tối ưu:", "tự mở khi em đạt 10/10 một bài, để so sánh với cách làm của mình."),
             ("Trợ giảng AI:", "hỏi khi không hiểu đề hoặc không tìm ra lỗi (hỏi gợi ý, không xin code)."),
             ("Nhóm đội tuyển:", "mỗi ngày gửi ảnh bảng điểm; bạn giải nhanh nhất chữa bài 10 phút cho cả nhóm.")])
    muc(d, "2. THỨ TỰ ƯU TIÊN")
    gach(d, [("Ưu tiên 1:", "6 đề Giai đoạn 2 (Đề 19 – 24) và 7 đề trọng tâm (Tuần 9, 11, 12, 13, 15, 17, 18) – bám đúng khung đề Tỉnh."),
             ("Ưu tiên 2:", "các đề còn lại, làm khi đã đạt 100% các đề ưu tiên 1 hoặc để luyện tốc độ (Tuần 1–6 là dạng cơ bản, mỗi bài nên xong trong 20 phút)."),
             ("Ngoài trọng tâm:", "Tuần 7 (Manacher) và Tuần 8 (hình học) chỉ cần chắc Subtask 1."),
             ("Từ 16/12:", "theo LỊCH TỰ HỌC 16/12 – 14/01 trong file Hướng dẫn tự học Tuần 19 (thi thử 03/01 và 09/01, thi chính thức 14/01).")])
    muc(d, "3. MỘT BUỔI TỰ HỌC MẪU (90–120 phút)")
    bang(d, [["Thời gian", "Việc làm"],
             ["10 phút", "Đọc lại Sổ lỗi; gõ lại 1 khuôn mẫu code (mục 14) không nhìn tài liệu."],
             ["60–75 phút", "Làm 1–2 bài theo lịch, đúng quy trình 5 bước (mục 4). Nộp chấm trên web sau mỗi lần sửa."],
             ["10–15 phút", "Bài đạt 10/10: mở 'Lời giải tối ưu' so với bài mình. Bài chưa đạt: đọc 'Lỗi hay gặp' trong file Gợi ý."],
             ["10 phút", "Ghi Sổ lỗi; cập nhật bảng theo dõi (mục 14); chụp bảng điểm gửi nhóm đội tuyển."]], [3.0, 14.4])
    muc(d, "4. QUY TRÌNH 5 BƯỚC CHO MỖI BÀI")
    for x in QUY_TRINH:
        k = x.index(':'); gach(d, [(x[:k + 1], x[k + 1:].strip())], dau='▸')
    muc(d, "5. ĐỌC KẾT QUẢ CHẤM – LÀM GÌ TIẾP")
    bang(d, [["Kết quả", "Thường do", "Việc cần làm"],
             ["Sai kết quả (WA)", "Thiếu trường hợp biên, hiểu sai đề, in sai định dạng.", "Đọc lại đề + ví dụ; thử N = 1, giá trị bằng nhau, số âm, số lớn nhất; tự sinh test đối chiếu (mục 8)."],
             ["Quá thời gian (TLE)", "Thuật toán chậm so với giới hạn N, hoặc đọc/ghi chậm.", "Ước lượng độ phức tạp (mục 6); đạt Subtask 1 mà trượt Subtask 2 thì mở Gợi ý bậc 1 tìm thuật toán nhanh hơn."],
             ["Lỗi chạy (RTE)", "Chỉ số ngoài mảng, chia cho 0, đệ quy quá sâu, sai tên tệp.", "Đọc dòng báo lỗi cuối cùng; kiểm tra tên tệp .INP/.OUT viết HOA; thay đệ quy sâu bằng vòng lặp."],
             ["Đạt một phần", "Đúng Subtask 1, sai hoặc chậm ở Subtask 2.", "Giữ bản đạt Subtask 1 làm vet_can để đối chiếu với bản tối ưu."]], [3.4, 5.6, 8.4])
    muc(d, "6. ƯỚC LƯỢNG ĐỘ PHỨC TẠP VÀ TĂNG TỐC PYTHON")
    para(d, "Python chạy khoảng 10^7 phép tính đơn giản mỗi giây. Nhìn giới hạn N để đoán thuật toán cần dùng:", keep=True)
    bang(d, [["Giới hạn", "Độ phức tạp chấp nhận", "Kỹ thuật thường gặp"],
             ["N ≤ 12–15", "O(2^N), O(N!)", "Quay lui, nhánh cận, duyệt tập con"],
             ["N ≤ 1000–3000", "O(N²)", "Hai vòng lặp, QHĐ 2 chiều"],
             ["N ≤ 2·10^5 – 10^6", "O(N log N), O(N)", "Sắp xếp, hai con trỏ, tiền tố, ngăn xếp, deque, chặt nhị phân"],
             ["N, n tới 10^18", "O(log N)", "Lũy thừa nhanh, chia để trị, công thức"]], [4.0, 5.0, 8.4])
    gach(d, ["Đọc một lần: d = f.read().split(); ghi một lần: ' '.join(map(str, kq)).",
             "Kiểm tra 'x in ...' trong vòng lặp: dùng set/dict, không dùng list.",
             "Lấy phần tử đầu hàng đợi: dùng collections.deque, không dùng list.pop(0).",
             "Đệ quy sâu > 1000 tầng: đổi sang vòng lặp (hoặc sys.setrecursionlimit khi chắc chắn độ sâu nhỏ).",
             "Không gọi hàm nặng (sum, max, len(set(...)), sắp xếp) bên trong vòng lặp lớn."])
    muc(d, "7. KHUÔN MẪU ĐỌC/GHI TỆP KHI THI (Themis)")
    hop(d, "# Đọc nhanh toàn bộ dữ liệu số\nwith open('TENBAI.INP') as f:\n    d = f.read().split()\nn = int(d[0]); a = list(map(int, d[1:1 + n]))\n# ... xử lý ...\nwith open('TENBAI.OUT', 'w') as f:\n    f.write(' '.join(map(str, kq)) + '\\n')")
    gach(d, ["Tên tệp viết HOA đúng như đề; không in thêm chữ như 'Ket qua:'.", "Không dùng input() khi đề cho đọc từ tệp (trừ khi đã gán sys.stdin = open(...))."])
    muc(d, "8. TỰ SINH TEST ĐỐI CHIẾU – TỰ TÌM LỖI KHÔNG CẦN THẦY")
    para(d, "Viết 2 hàm: nhanh (lời giải chính) và vet_can (lời giải đơn giản, chắc chắn đúng). Sinh hàng trăm test nhỏ ngẫu nhiên rồi so kết quả; test nào khác nhau chính là test làm lộ lỗi.", keep=True)
    hop(d, "import random\ndef vet_can(n, a): ...      # chậm nhưng chắc đúng\ndef nhanh(n, a): ...        # lời giải nộp bài\nfor lan in range(500):\n    n = random.randint(1, 8)\n    a = [random.randint(1, 10) for _ in range(n)]\n    if nhanh(n, a) != vet_can(n, a):\n        print('SAI', n, a, nhanh(n, a), vet_can(n, a)); break\nelse:\n    print('Khớp 500 test')")
    para(d, "Luôn tự thử thêm: N = 1; mọi phần tử bằng nhau; không có kết quả (đề bắt ghi gì?); số lớn nhất theo ràng buộc.", italic=True)
    muc(d, "9. HỎI TRỢ GIẢNG AI ĐÚNG CÁCH")
    para(d, "Trợ giảng AI giúp em nghĩ tiếp, không làm thay. Hỏi cụ thể, gửi kèm đoạn code và kết quả chấm. Một số câu hỏi mẫu:", keep=True)
    gach(d, ["\"Em đạt Subtask 1 nhưng quá thời gian ở Subtask 2, bài em đang O(N²). Gợi ý hướng nghĩ để giảm độ phức tạp, đừng cho code.\"",
             "\"Bài em sai test 7, đây là code. Em nên thử những trường hợp biên nào?\"",
             "\"Giải thích giúp em vì sao trong cái túi 0/1 phải duyệt sức chứa giảm dần.\""], dau='?')
    para(d, "Không xin code hoàn chỉnh: chép code thì đến phòng thi không tự viết được.", italic=True)
    muc(d, "10. BẢNG NHẬN DIỆN TỔNG HỢP")
    rows = [["Dấu hiệu trong đề", "Kỹ thuật", "Luyện ở"],
            ["Xâu lẫn chữ – số, lọc số theo tính chất", "Bóc tách số + hàm kiểm tra", "Tuần 1–10, 12"],
            ["Chọn nhiều món nhất với ngân sách", "Tham lam sắp xếp tăng dần", "Tuần 1–5"],
            ["Đoạn liên tiếp dài nhất thỏa điều kiện", "Hai con trỏ", "Tuần 9, 19"],
            ["Ghép cặp / đếm cặp sau khi sắp xếp", "Sắp xếp + hai con trỏ", "Tuần 11, 16"],
            ["Giá trị lớn nhất/nhỏ nhất thỏa điều kiện đơn điệu", "Chặt nhị phân đáp án", "Tuần 12, 19"],
            ["Nhiều câu hỏi tổng đoạn / hình chữ nhật", "Tổng tiền tố 1D / 2D", "Tuần 13, 17"],
            ["Đếm đoạn có tổng = 0, chia hết K; đếm cặp tổng S", "Tiền tố + dict đếm", "Tuần 13, 14, 20"],
            ["Đếm số nguyên tố nhiều đoạn, số tới 10^6", "Sàng + cộng dồn", "Tuần 15"],
            ["Ngoặc / cặp mở – đóng lồng nhau", "Ngăn xếp", "Tuần 22"],
            ["Đếm cặp có tổng chia hết cho K", "Đếm theo số dư (dict)", "Tuần 24"],
            ["Ma trận tới 10^6 ô, cần tổng hàng/cột", "Đọc theo dòng, lưu tổng hàng/cột", "Tuần 24"],
            ["Phần tử gần nhất lớn/nhỏ hơn", "Ngăn xếp đơn điệu", "Tuần 19, 22"],
            ["Min/max trong cửa sổ trượt", "Deque", "Tuần 21"],
            ["Chọn khoảng không giao nhau nhiều nhất", "Tham lam theo điểm kết thúc", "Tuần 20"],
            ["Tối ưu có ràng buộc 'không kề', cái túi, đi trên lưới", "Quy hoạch động", "Tuần 20, 23"],
            ["Số mũ / số số hạng tới 10^18, lấy dư", "Chia để trị", "Tuần 21, 22"],
            ["N ≤ 12–15, tìm hoán vị/cách xếp tốt nhất", "Quay lui nhánh cận", "Tuần 21, 24"]]
    bang(d, rows, [8.2, 5.6, 3.6])
    muc(d, "11. ÔN LẠI CÁCH QUÃNG VÀ KHI BỊ KẸT")
    gach(d, [("Ôn cách quãng:", "bài đã đạt 10/10, gõ lại không nhìn sau 1 ngày, 3 ngày và 7 ngày. Gõ lại được trong 15 phút mới coi là thuộc."),
             ("Kẹt quá 45 phút một bài:", "chốt bản đạt Subtask 1, ghi câu hỏi vào Sổ lỗi, chuyển bài khác; hôm sau quay lại với gợi ý bậc tiếp theo."),
             ("Nhiều ngày chưa tiến bộ:", "quay lại đề cùng kỹ thuật ở Giai đoạn 1 (cột 'Luyện ở' của bảng nhận diện), làm bài dễ trước."),
             ("Học nhóm:", "mỗi ngày một bạn chữa bài 10 phút trực tuyến; giải thích cho bạn là cách nhớ lâu nhất.")])
    muc(d, "12. THI THỬ VÀ CHIẾN THUẬT PHÒNG THI (180 phút)")
    para(d, "Thi thử Đề số 01 ngày 03/01 và Đề số 02 ngày 09/01 trên máy tính, làm bằng PyScripter, chấm bằng Themis giống kỳ thi thật. Sau mỗi buổi: phân loại từng bài mất điểm là WA, TLE hay RTE (mục 5) rồi luyện bù đúng dạng đó.", keep=True)
    gach(d, [("15 phút đầu:", "đọc cả 4 bài, đánh dấu dạng bài theo bảng nhận diện, ước lượng Subtask 1 mỗi bài."),
             ("Làm chắc:", "Bài 1 → Bài 2 → Bài 3; mỗi bài viết vét cạn lấy Subtask 1 trước, còn thời gian mới tối ưu."),
             ("Bài khó nhất:", "chỉ lấy Subtask 1 nếu làm nhanh được; không sa lầy."),
             ("Bài vừa tối ưu:", "tự sinh test đối chiếu (mục 5) trước khi chuyển bài."),
             ("20 phút cuối:", "kiểm tra tên tệp .PY/.INP/.OUT, xóa lệnh in thử, chạy lại ví dụ trong đề.")])
    muc(d, "13. SỔ LỖI (kẻ vào vở, ghi sau mỗi bài sai)")
    bang(d, [["Ngày", "Bài", "Lỗi gặp", "Vì sao", "Lần sau làm gì"]] + [[" \n "] * 5 for _ in range(3)], [2.0, 2.6, 4.4, 4.0, 4.4])
    muc(d, "14. THEO DÕI TIẾN ĐỘ VÀ TỰ KIỂM TRA SẴN SÀNG")
    para(d, "Đánh dấu ✓ vào bảng theo dõi các đề ưu tiên 1:", keep=True)
    bang(d, [["Đề", "Đạt Subtask 1 mọi bài", "Đạt 10/10 mọi bài", "Gõ lại sau 3 ngày", "Gõ lại sau 7 ngày"]] +
            [[f"Đề {w}", "", "", "", ""] for w in (19, 20, 21, 22, 23, 24, 9, 11, 12, 13, 15, 17, 18)], [2.4, 3.8, 3.8, 3.7, 3.7])
    para(d, "Đánh dấu khi em gõ lại được khuôn mẫu trong 5 phút, không nhìn tài liệu.", italic=True, keep=True)
    ds = ["Bóc tách số trong xâu", "Nguyên tố + sàng Eratosthenes", "Hai con trỏ", "Chặt nhị phân đáp án",
          "Tổng tiền tố + dict đếm", "Tổng tiền tố 2 chiều", "Ngăn xếp (ngoặc)", "Ngăn xếp đơn điệu", "Deque cửa sổ trượt",
          "QHĐ 1 chiều / cái túi / lưới", "Lũy thừa – tổng chia để trị", "Quay lui nhánh cận"]
    t = d.add_table(rows=(len(ds) + 1) // 2, cols=2); widths(t, [8.7, 8.7])
    for i, x in enumerate(ds): cell(t.cell(i % t.rows.__len__(), i // len(t.rows)), "☐  " + x, size=12.5)
    para(d, "Tài liệu bồi dưỡng học sinh giỏi năm học 2026-2027 – Tổ Tin học, Trường THCS&THPT Nguyễn Bỉnh Khiêm.", italic=True, align='c', size=11, before=10)
    return d
o = os.path.expanduser('~/w21/tl18'); so_tay().save(f'{o}/hs-hsg-so-tay-tu-on-thi.docx'); print('ok')
