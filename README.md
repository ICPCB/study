# Study Hub

Trang ôn tập VGU CSE: [study-hub-opal-mu.vercel.app](https://study-hub-opal-mu.vercel.app/).

## Môn học

- [Computer Network 1](subjects/computer-network-1/README.md): hướng dẫn chọn bản in thi, bản tra nhanh và tài liệu học chương 1–6.
- [Statistics](subjects/statistics/README.md): hướng dẫn ôn 12 bài giảng với PDF 26 trang, 96 flashcard, 120 câu hỏi và 24 bài tự luận có lời giải.

## Cấu trúc

- `site/`: trang chủ, CSS và JavaScript dùng chung.
- `subjects/<ma-mon>/`: README hướng dẫn của môn, trang ôn tập (`index.html`), dữ liệu (`study.json`) và tài liệu. PDF đặt trực tiếp trong `docs/on-thi/` được đưa lên web; tệp Typst, gói nguồn và slide chỉ nằm trong kho.
- `build.mjs`: tạo trang tĩnh trong `dist/`. Vercel triển khai từ nhánh `main`.

## Thêm môn học

1. Tạo `subjects/<ma-mon>/` theo cấu trúc của `computer-network-1`, gồm `README.md` riêng hướng dẫn chọn tài liệu. Đặt các PDF cần công khai trong `docs/on-thi/` và dùng đường dẫn `/subjects/<ma-mon>/pdf/<ten-tep>.pdf` trong trang môn học.
2. Thêm thẻ môn học vào `site/index.html` và liên kết tới README của môn trong mục lục trên.
3. Chạy `node build.mjs` (Node.js 22+) và phục vụ thư mục `dist/` bằng máy chủ HTTP tĩnh, ví dụ `python3 -m http.server 8000 --directory dist`.
