# Word Quest · Mốc 1

Word Quest là game RPG từ vựng tiếng Anh dạng top-down cho học sinh Việt Nam. Game được đặt riêng trong `Word-Quest/` và mở từ folder thứ năm trên trang chủ.

## Mốc hiện tại
- Phaser 3 + Vite + TypeScript; bản JavaScript tĩnh đi kèm để hỗ trợ phục vụ trực tiếp.
- Bản làng 2D dùng tile map JSON tương thích Tiled.
- Điều khiển máy tính bằng WASD / phím mũi tên, tương tác bằng E hoặc Space.
- Điện thoại có joystick và nút tương tác; nên xoay ngang màn hình.
- Có 4 NPC theo chủ đề Shopping, Education và Health; ở Mốc 1 mới có hội thoại giới thiệu, chưa mở quiz.
- Đồ hoạ pixel placeholder được vẽ bằng code, chưa dùng asset pack bên ngoài.

## Chạy thử
```bash
cd Word-Quest
npm install
npm run dev
```
Kiểm tra và build:
```bash
npm run typecheck
npm run build
```
Build xuất ra `dist/`. Workflow GitHub Actions sẽ build rồi triển khai toàn bộ portal cùng game lên GitHub Pages.

## GitHub Pages
Trong **Settings → Pages**, chọn **Source: GitHub Actions** để bật workflow. Workflow được kích hoạt khi push lên `main`. Chưa thể xác nhận trang live cho đến khi workflow chạy thành công.

## Backend ở Mốc 2
`.env.example` chỉ khai báo tên biến `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY`; chưa có Supabase project/keys nên chưa kết nối backend. Không đưa `service_role` key vào frontend.

## Các mốc chưa làm
Mốc 2: Supabase, lớp/tên, anonymous login, recovery code, quiz, coin và review queue.
Mốc 3: plot xây dựng, cửa hàng, cây trồng và wardrobe.
Mốc 4: Dark Forest, quái vật và chiến đấu hỏi đáp.
Mốc 5: dashboard giáo viên, CSV import, quản lý lớp và công cụ khôi phục.
