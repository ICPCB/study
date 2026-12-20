# Mạng máy tính 1

[Ôn tập trên Study Hub](https://study-hub-opal-mu.vercel.app/subjects/computer-network-1/) · [Mục lục các môn](../../README.md)

## Hai PDF dùng trong phòng thi

| Ưu tiên | Tên tệp | Số trang | In hai mặt |
| --- | --- | ---: | ---: |
| **Bản chính** | [`CN1_ExamGuide.pdf`](docs/on-thi/CN1_ExamGuide.pdf) — Exam Guide | 71 | 36 tờ |
| **Tùy chọn** | [`CN1_TraNhanh_90p.pdf`](docs/on-thi/CN1_TraNhanh_90p.pdf) — Tra nhanh | 9 | 5 tờ |
| **Cả hai** | | **80** | **41 tờ** |

Nếu quy chế kỳ thi cho phép mang tài liệu, cách in ít giấy nhất mà vẫn có đủ lý thuyết và bài giải là chỉ in **Exam Guide**. Chọn **A4 dọc**, **100% (kích thước thực)**, **1 trang mỗi mặt**, in hai mặt và lật theo **cạnh dài**. Mỗi bài có hình cần điền được in ở hai trạng thái: hình trống và hình đã điền, kèm thứ tự và cách điền. Tra nhanh là chỉ mục theo từ khóa, dẫn đến trang tương ứng trong Exam Guide; chỉ in thêm nếu cần.

## Học ở nhà, không thuộc bộ in

[Học từ đầu chương 1–6 · 105 trang](docs/on-thi/CN1_HocTuDau_1-6.pdf) dùng để đọc kỹ khái niệm và ví dụ. Slide và đề bài tập nằm trong mục [Tài liệu khác](#tài-liệu-khác).

## Nguồn bài và hình

- **Course**: diễn đạt lại bài có dữ kiện đã đối chiếu; **Adapted**: bài phỏng theo có thay dữ kiện hoặc câu hỏi; **Practice**: bài tự luyện. Không có đề thi thật đã được xác minh trong hai bản in.
- Hình công khai được cắt từ [slide chính thức Kurose & Ross 8e](https://gaia.cs.umass.edu/kurose_ross/ppt.php) theo điều kiện ghi nguồn và bản quyền của tác giả: Go-Back-N (slide 3-74, Exam Guide tr. 27), Selective Repeat (3-78, tr. 28), count-to-infinity (5-51, tr. 58). © 1996–2025 J. F. Kurose và K. W. Ross. Không đưa slide nội bộ hoặc hình từ sách in lên kho.
- Đồ thị Reno và sơ đồ VLSM/Dijkstra được vẽ lại theo dữ kiện, có ghi nguồn và trang đối chiếu. Không cần hình từ tài liệu riêng để làm các bài trong bản công khai.

## Tài liệu khác

- [`docs/slides/`](docs/slides/): 8 PDF bài giảng. Đây là tài liệu của giảng viên, chỉ dùng để học riêng; không phát tán lại.
- [`docs/bai-tap/`](docs/bai-tap/): đề bài tập. [`web/`](web/) có trang ôn tập (`index.html`); [`scripts/`](scripts/) có công cụ đồng bộ định nghĩa.
- [`skills/computer-network/`](skills/computer-network/): mở [`SKILL.md`](skills/computer-network/SKILL.md) để chọn chủ đề cần học hoặc đưa tệp này cho trợ lý AI làm điểm bắt đầu. Đọc `chapters/` theo chương, xem `cheatsheet.md` để tra nhanh và dùng `exercises.md` để luyện tập. `nguon/` chứa ghi chú nguồn. [`skills/book-to-skill/`](skills/book-to-skill/) ghi lại phương pháp và công cụ dùng để tạo skill.

## Xuất lại PDF

Cần Python, gói `typst` và `pymupdf`, font Arial. Từ thư mục gốc của kho:

```sh
cd subjects/computer-network-1/docs/on-thi
pip install typst pymupdf
python build.py
```

Hai bản tiếng Anh dùng chung [`exam.typ`](docs/on-thi/exam.typ) (kiểu trình bày và bộ ký hiệu hình). Exam Guide gồm `contents.typ` và `ch1.typ` đến `ch6.typ`. [`build.py`](docs/on-thi/build.py) ghi số trang của từng mục và bài tập vào `pages.json`; Tra nhanh đọc tệp này nên số trang luôn khớp. Lệnh dừng nếu một trang bị tràn. Dùng [`CN1_TraNhanh_90p.typ`](docs/on-thi/CN1_TraNhanh_90p.typ) để xuất bản tra nhanh hiện tại; `quick.typ` trong ZIP là nguồn của bản cũ.

Mã nguồn và hình của các chương 1, 2, 4, 5, 6 của **Học từ đầu** nằm trong [`CN1_Nguon_HocVaTra.zip`](docs/on-thi/CN1_Nguon_HocVaTra.zip) (giải nén vào thư mục riêng rồi biên dịch `all.typ`). Chương 3 (trang 22–58) được biên dịch từ [`CN1_Chapter3_HocTuDau.typ`](docs/on-thi/CN1_Chapter3_HocTuDau.typ) cùng `style.typ`, rồi ghép vào sau trang 21 của bản xuất từ `all.typ`.
