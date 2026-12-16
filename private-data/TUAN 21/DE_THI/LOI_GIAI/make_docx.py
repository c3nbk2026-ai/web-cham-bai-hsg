# -*- coding: utf-8 -*-
import os, docx
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from problems import W, HD
B = os.path.expanduser('~/w21')
def base():
    d = docx.Document()
    for s in d.sections:
        s.top_margin = s.bottom_margin = Cm(1.8); s.left_margin = Cm(2.0); s.right_margin = Cm(1.8)
    st = d.styles['Normal']; st.font.name = 'Times New Roman'; st.font.size = Pt(13)
    st.element.rPr.rFonts.set(qn('w:eastAsia'), 'Times New Roman')
    st.paragraph_format.space_after = Pt(3); st.paragraph_format.line_spacing = 1.1
    return d
def para(d, text='', bold=False, italic=False, align=None, size=None, before=0):
    p = d.add_paragraph(); r = p.add_run(text); r.bold = bold; r.italic = italic
    if size: r.font.size = Pt(size)
    if align == 'c': p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    if align == 'j': p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.space_before = Pt(before)
    return p
def rich(d, parts, align='j'):
    p = d.add_paragraph()
    for t, b in parts:
        r = p.add_run(t); r.bold = b
    if align == 'j': p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    return p
def borders(tbl):
    tblPr = tbl._tbl.tblPr; b = OxmlElement('w:tblBorders')
    for e in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        x = OxmlElement(f'w:{e}'); x.set(qn('w:val'), 'single'); x.set(qn('w:sz'), '6'); x.set(qn('w:color'), '000000'); b.append(x)
    tblPr.append(b)
def widths(t, ws):
    t.autofit = False
    grid = t._tbl.tblGrid
    for gc, wd in zip(grid.findall(qn('w:gridCol')), ws): gc.set(qn('w:w'), str(int(wd * 567)))
    for row in t.rows:
        for c, wd in zip(row.cells, ws): c.width = Cm(wd)
def cell_text(c, text, bold=False, mono=False, align=None, size=12):
    c.text = ''
    lines = text.split('\n')
    p = c.paragraphs[0]
    for k, line in enumerate(lines):
        if k: p = c.add_paragraph()
        r = p.add_run(line); r.bold = bold; r.font.size = Pt(size)
        if mono: r.font.name = 'Courier New'; r._element.rPr.rFonts.set(qn('w:eastAsia'), 'Courier New')
        if align == 'c': p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(0)
def header(d, w, dapan=False):
    t = d.add_table(rows=1, cols=2); t.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell_text(t.cell(0, 0), "TRƯỜNG THCS&THPT NGUYỄN BỈNH KHIÊM\nĐỘI TUYỂN HSG TIN HỌC\n" + ("ĐÁP ÁN – HƯỚNG DẪN CHẤM" if dapan else f"ĐỀ LUYỆN TẬP SỐ {w}"), bold=True, align='c')
    widths(t, [8.0, 9.2])
    cell_text(t.cell(0, 1), "KỲ THI CHỌN HSG CẤP TỈNH\nLỚP 12 THPT – ĐỀ LUYỆN TẬP GIAI ĐOẠN 2\nMôn: TIN HỌC (Lập trình Python)\nThời gian: 135 phút (không kể phát đề)", bold=True, align='c', size=11)
    para(d)
def de(w, dapan=False):
    info = W[w]; d = base(); header(d, w, dapan)
    para(d, ("ĐÁP ÁN ĐỀ LUYỆN TẬP SỐ %d – " % w if dapan else "CHUYÊN ĐỀ: ") + info['chuyende'], bold=True, align='c')
    if not dapan:
        para(d, "DANH MỤC CÁC BÀI THI", bold=True, align='c', before=4)
        t = d.add_table(rows=1 + len(info['bai']), cols=5); borders(t)
        for j, h in enumerate(["Câu", "Dạng", "Tên bài", "Tệp bài làm / dữ liệu vào / kết quả", "Điểm"]): cell_text(t.cell(0, j), h, bold=True, align='c', size=12)
        for i, b in enumerate(info['bai'], 1):
            for j, v in enumerate([f"Câu {i}", b['dang'], b['ten'], f"{b['ma']}.PY / {b['ma']}.INP / {b['ma']}.OUT", b['diem']]): cell_text(t.cell(i, j), v, align='c', size=12)
        widths(t, [1.5, 1.9, 4.6, 7.8, 1.4])
        para(d, "Lưu ý: Dữ liệu đọc từ tệp .INP, kết quả ghi ra tệp .OUT (tên tệp viết HOA). Tổng điểm toàn bài 20,0 điểm. Thí sinh nên làm chắc Câu 1, Câu 2 trước, sau đó làm Câu 3.", italic=True, align='j', before=4)
    for i, b in enumerate(info['bai'], 1):
        para(d, f"Câu {i} ({b['diem']} điểm – {b['dang']}): {b['ten'].upper()} ({b['ma']})", bold=True, before=8)
        if dapan:
            h = HD[b['ma']]
            rich(d, [("Thuật toán: ", True), (h[0] + ".", False)])
            rich(d, [("Độ phức tạp: ", True), (h[1] + ".", False)])
            rich(d, [("Hướng dẫn: ", True), (h[2], False)])
            para(d, "Mã nguồn tham khảo:", bold=True)
            code = open(f"{B}/lg/{b['ma']}.py", encoding='utf-8').read().rstrip()
            t = d.add_table(rows=1, cols=1); borders(t); widths(t, [17.2]); cell_text(t.cell(0, 0), code, mono=True, size=10)
            from problems import BIENTHE
            rich(d, [("Mở rộng: ", True), (BIENTHE[b['ma']], False)])
            rich(d, [("Bộ test: ", True), ("20 test; test 1 là ví dụ; test 1–10 thuộc Subtask 1, test 11–20 thuộc Subtask 2 (mỗi subtask 50% số điểm). Lời giải vét cạn đã được kiểm tra là quá thời gian ở Subtask 2 (PHANCONG: permutations chạy ~3 giây ở 2 test N = 10).", False)])
            continue
        for x in b['tl']:
            if x.startswith("Yêu cầu:"): rich(d, [("Yêu cầu: ", True), (x[len("Yêu cầu: "):], False)])
            else: para(d, x, align='j')
        rich(d, [("Dữ liệu vào: ", True), (f"Đọc từ tệp {b['ma']}.INP gồm:", False)])
        for x in b['vao']: para(d, "• " + x, align='j')
        rich(d, [("Kết quả: ", True), (f"Ghi ra tệp {b['ma']}.OUT gồm:", False)])
        for x in b['ra']: para(d, "• " + x, align='j')
        para(d, "Ví dụ:", bold=True)
        t = d.add_table(rows=2, cols=2); borders(t); widths(t, [8.6, 8.6])
        cell_text(t.cell(0, 0), f"{b['ma']}.INP", bold=True, align='c'); cell_text(t.cell(0, 1), f"{b['ma']}.OUT", bold=True, align='c')
        cell_text(t.cell(1, 0), b['vd'][0], mono=True); cell_text(t.cell(1, 1), b['vd'][1], mono=True)
        rich(d, [("Giải thích: ", True), (b['gt'], False)])
        para(d, "Ràng buộc Subtask:", bold=True)
        for x in b['sub']: para(d, "• " + x)
        # kiểm tra ví dụ khớp test 01
        inp = open(f"{B}/data/public/TUAN {w}/DE_THI/TestCases/TEST_{b['ma']}/Test01/{b['ma']}.INP").read().split()
        out = open(f"{B}/data/private/TUAN {w}/DE_THI/TestCases/TEST_{b['ma']}/Test01/{b['ma']}.OUT").read().split()
        assert inp == b['vd'][0].split() and out == b['vd'][1].split(), b['ma']
    para(d, "------------------ HẾT ------------------", bold=True, align='c', before=8)
    para(d, "Đề luyện tập do tổ Tin học – Trường THCS&THPT Nguyễn Bỉnh Khiêm biên soạn, phục vụ bồi dưỡng đội tuyển.", italic=True, align='c', size=11)
    return d
os.makedirs(f"{B}/out", exist_ok=True)
for w in (21,):
    de(w).save(f"{B}/out/de_thi_hsg_lam_dong_1_2_({w}).docx")
    de(w, True).save(f"{B}/out/dap_an_de_luyen_tap_so_{w}.docx")
print('ok')
