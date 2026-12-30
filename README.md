# ProCoder VIP – Nền tảng luyện thi HSG Tin học (Python)

Webapp Next.js cho đội tuyển HSG Tin học THPT Trần Phú – Đà Lạt: tự học, luyện đề Dạng 1–2, chấm code theo test.

## Chạy trên máy

```bash
npm install
npm run dev     # mở http://localhost:3000
```

## Biến môi trường (Vercel → Settings → Environment Variables)

| Tên | Bắt buộc | Ý nghĩa |
| --- | --- | --- |
| `GOOGLE_CREDENTIALS` | Có | Nội dung file JSON của service account Google Sheets |
| `GOOGLE_SHEETS_ID` | Không | Bảng điểm đội tuyển HSG (có ID mặc định) |
| `GRADE_SECRET` | Nên có | Chuỗi bí mật bất kỳ (≥ 32 ký tự) để ký điểm. Nếu không đặt, hệ thống tự suy ra từ `GOOGLE_CREDENTIALS` |

## Cấu trúc dữ liệu đề – QUAN TRỌNG

| Thư mục | Công khai? | Chứa gì |
| --- | --- | --- |
| `public/data/TUAN x/...` | **Có** (ai cũng tải được) | Đề PDF/DOCX, tài liệu tự học, file vào `.INP`, `template.py` |
| `private-data/TUAN x/...` | **Không** | Đáp án `.OUT`, lời giải mẫu `.py`, file chấm |

Máy chủ (`/api/grade`) đọc đáp án trong `private-data/` để chấm. Trình duyệt **không bao giờ** nhận được đáp án.

**Khi thêm tuần mới:** cứ chép cả thư mục tuần (có `.INP` và `.OUT`) vào `public/data/` như trước,
rồi chạy `Day_Bai_Len_Mang.bat`. File này tự chạy `node scripts/tach-dap-an.js` để chuyển mọi `.OUT`
và lời giải sang `private-data/` trước khi đẩy lên mạng.

## Cách chấm điểm (từ Giai đoạn 1)

1. Trình duyệt tải `.INP`, chạy code học sinh bằng Pyodide.
2. Trình duyệt chỉ gửi **mã băm (dấu vân tay)** của kết quả lên `/api/grade`, không gửi điểm.
3. Máy chủ so với đáp án, tính điểm và trả về **chữ ký điểm** (`gradeToken`).
4. `/api/sheets` chỉ ghi điểm khi chữ ký hợp lệ và khớp đúng mã nguồn đã chấm. Không có chữ ký → điểm tự động = 0, ghi chú "chờ GV xem lại".

Ở trang **Nộp bài** (cả Tự học và Đề thi), test sai vẫn hiện "Mẫu" để học sinh đối chiếu.

## Bảng tính Google Sheet

| Bảng tính | Biến môi trường (ID mặc định) | Tab |
| --- | --- | --- |
| Bảng điểm đội tuyển HSG | `GOOGLE_SHEETS_ID` (`1UIrvCAp3NRE6CVhux1jOdRxyQ1ZcwuYmpVLUJ9KdprE`) | `BangDiem_DaiTra`, `BangDiem_DoiTuyen` |
ID này khai báo tại `src/lib/server/google.ts`. Tài khoản dịch vụ trong `GOOGLE_CREDENTIALS` phải có quyền **Người chỉnh sửa** trên bảng tính.

## Chấm chuẩn HSG (từ Giai đoạn 2)

Chỉ áp dụng ở chế độ **Nâng Cao** và **Luyện Đề** trên trang Chấm Code. Chế độ **Cơ Bản** chấm như cũ.

- **Giới hạn thời gian** mỗi test (mặc định 2 giây; Python trên trình duyệt chậm hơn máy thi nên đã nới). Quá giờ → **QUÁ THỜI GIAN (TLE)**. 2 test liên tiếp cùng subtask bị TLE thì các test còn lại của subtask đó được bỏ qua cho học sinh đỡ chờ.
- **Điểm theo subtask**, thang 10, theo tỉ lệ ghi trên đề.
- Cấu hình mỗi bài: `private-data/TUAN x/DE_THI/TestCases/TEST_BAI/subtasks.json`

```json
{
  "diemToiDa": 10,
  "gioiHanThoiGianGiay": 2,
  "subtasks": [
    { "ten": "Subtask 1", "tests": "1-12", "diem": 6 },
    { "ten": "Subtask 2", "tests": "13-20", "diem": 4 }
  ]
}
```

Bài không có file này (ví dụ bài Tự học) được chấm như một subtask duy nhất, mỗi test bằng điểm nhau.

**Mọi chế độ** (kể cả Cơ Bản) đều chạy code trong luồng riêng (`public/py-worker.js`): code lặp vô hạn không làm treo trang, không mất bài. Ở Cơ Bản, code bị dừng sau 10 giây.

