# Study Hub

Trang ôn tập VGU CSE: [study-hub-opal-mu.vercel.app](https://study-hub-opal-mu.vercel.app/).

## Môn học

- [Computer Network 1](subjects/computer-network-1/README.md): hướng dẫn chọn bản in thi, bản tra nhanh và tài liệu học chương 1–6.
- [Statistics](subjects/statistics/README.md): 71 mục bài học đầy đủ cho Lectures 2–12, bảng ký hiệu và thuật ngữ song ngữ, 14 hướng dẫn fx-580VN X theo nhóm, 75 bài tự luận có lời giải, phần Recall với 64 thẻ công thức, 71 câu giải thích và 84 câu tính toán, cùng PDF ôn tập 26 trang.

## Cấu trúc

- `site/`: trang chủ, CSS và JavaScript dùng chung.
- `subjects/<ma-mon>/`: README hướng dẫn của môn, trang ôn tập (`index.html`), dữ liệu (`study.json`) và tài liệu. PDF đặt trực tiếp trong `docs/on-thi/` được đưa lên web; tệp Typst, gói nguồn và slide chỉ nằm trong kho. Riêng Statistics, `build.mjs` của môn tạo `index.html` cho trang tổng quan, từng bài giảng, Recall, bảng thuật ngữ và hướng dẫn máy tính khi build, đồng thời kết xuất công thức bằng KaTeX.
- `build.mjs`: tạo trang tĩnh trong `dist/`. Vercel triển khai từ nhánh `main`.

## Thêm môn học

1. Tạo `subjects/<ma-mon>/` theo cấu trúc của `computer-network-1`, gồm `README.md` riêng hướng dẫn chọn tài liệu. Đặt các PDF cần công khai trong `docs/on-thi/` và dùng đường dẫn `/subjects/<ma-mon>/pdf/<ten-tep>.pdf` trong trang môn học.
2. Thêm thẻ môn học vào `site/index.html` và liên kết tới README của môn trong mục lục trên.
3. Chạy `npm ci && npm run build` (Node.js 22.12 trở lên) và phục vụ thư mục `dist/` bằng máy chủ HTTP tĩnh, ví dụ `python3 -m http.server 8000 --directory dist`.
