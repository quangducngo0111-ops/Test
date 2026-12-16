# Word Quest · Đặc tả v2

Word Quest là game RPG từ vựng tiếng Anh dạng top-down cho học sinh Việt Nam. Game nằm riêng trong `Word-Quest/` và được mở từ folder Word Quest thứ năm trên trang chủ portal.

## Phạm vi hiện có trong mã nguồn

### Mốc 1 — Làng khởi đầu
- Phaser 3 + Vite + TypeScript; tile map JSON tương thích Tiled.
- Bản làng 2D, nhân vật di chuyển bằng WASD / phím mũi tên.
- Điện thoại có joystick và nút tương tác; thiết kế chơi ngang.
- NPC: cửa hàng, trường học, thư viện, bệnh viện và Cú giáo viên.

### Mốc 2 — Backend và quiz
- Migration Supabase tạo classes, profiles, wallets, topics, questions, answer_log, review_queue, daily_earnings, inventory, items, placed_objects, fights, quiz_sessions và recovery_attempts.
- RLS bật trên tất cả bảng. Học sinh không được sửa wallet/inventory/answer log trực tiếp.
- Đăng nhập Supabase Anonymous Sign-ins; session được lưu trong trình duyệt.
- Đăng ký bằng lớp + họ tên; chuẩn hóa tên để tránh trùng theo lớp.
- Mã khôi phục 6 ký tự: máy chủ chỉ lưu hash; giới hạn 5 lần thử trong 15 phút theo tên/lớp. Nút “Mã dự phòng” tạo mã mới và vô hiệu hóa mã cũ, vì hash không thể giải ngược để xem mã trước đó.
- Quiz 5 câu theo NPC. get_quiz không trả đáp án; submit_answer tự chấm ở Postgres, ghi answer_log, cập nhật streak, cộng coin và giới hạn 300 coin/ngày ở server.
- Câu sai được đưa vào review_queue theo chu kỳ 1, 3, 7 ngày.
- 60 câu mẫu B1–B2 ở 4 chủ đề Shopping, Food, Health, Education (15 câu/chủ đề).

## Cần cấu hình Supabase trước khi lưu tiến trình thật

**Chưa có Supabase Project URL và anon key trong repo**, nên trang hiển thị chế độ xem thử và không lưu nhân vật/coin cho đến khi được cấu hình. Không đưa `service_role` key vào frontend hoặc GitHub.

1. Tạo project Supabase (Free).
2. Vào **Authentication → Providers → Anonymous Sign-ins** và bật Anonymous Sign-ins.
3. Vào **SQL Editor**, chạy lần lượt:
   - `supabase/migrations/202612150001_word_quest_m2.sql`
   - `supabase/seed.sql`
   - `supabase/migrations/202612160001_word_quest_m3_zones.sql`
4. Migration tạo danh sách lớp ban đầu đồng bộ với danh sách lớp đang có trên portal. Có thể điều chỉnh bảng `classes` trong Supabase.
5. Vào GitHub repository **Settings → Secrets and variables → Actions → New repository secret**, thêm:
   - `WQ_SUPABASE_URL`: Project URL.
   - `WQ_SUPABASE_ANON_KEY`: anon / publishable key.
6. Push commit hoặc chạy workflow **Build and deploy IELTS Portal + Word Quest**. Workflow đưa hai biến trên vào quá trình tạo `supabase-config.js`.
7. Không tạo secret cho `service_role`; không sử dụng key đó trong trình duyệt.

Có thể thử local:
```bash
cd Word-Quest
cp .env.example .env
# điền VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY vào .env
npm install
npm run dev
```

## Giáo viên
Tài khoản giáo viên cần tạo thủ công trong Supabase Auth (email/password), sau đó gán role bằng SQL Editor. Ví dụ, thay địa chỉ email:
```sql
update public.profiles
set role = 'teacher'
where id = (select id from auth.users where email = 'teacher@example.com');
```
Dashboard và công cụ quản lý lớp/recovery hàng loạt thuộc Mốc 5.

## Mã khôi phục
Để đáp ứng yêu cầu chỉ lưu hash, mã cũ không thể được đọc lại. Trong menu “Mã dự phòng”, học sinh có thể tạo mã thay thế; thao tác này vô hiệu hóa mã trước và hiển thị mã mới một lần.

### Mốc 3 — Learning zones (v2)
- Tám khu học tập được tách thành Phaser scenes: Market Town, Supermarket Street, Hospital Quarter, School District, Harbour & Airport, Green Valley, Tech Park và Office Row.
- Mỗi khu có 3 NPC theo chủ đề và một Teacher Owl; quiz gọi get_quiz/submit_answer của Supabase, không gửi đáp án đúng xuống client.
- Cổng đi bộ từ làng khởi đầu đưa nhân vật vào từng khu; lần đầu vào khu được lưu ở zone_discoveries. Bản đồ nhanh chỉ liệt kê các khu đã mở.
- Bộ sưu tập NPC hiển thị tiến trình khám phá. Hoàn thành quiz lần đầu với NPC sẽ gọi RPC discover_npc để nhận thưởng một lần (tối đa 20 coins, vẫn chịu daily cap).
- Thêm 4 topic Travel, Environment, Technology, Work với 5 câu mẫu mỗi topic để quiz ở cả 8 khu có thể chạy. Bốn topic gốc vẫn có 15 câu/topic.

## Các mốc tiếp theo theo prompt v2
- Mốc 4: nhà riêng tự động trong sân lâu đài lớp, nâng cấp nhà, nội thất, vườn/cây trồng, Builder Shop, Wardrobe, thăm nhà và reaction.
- Mốc 5: lâu đài lớp, kho quỹ chung, dự án cố định, quyên góp, bình chọn, Hall of Heroes và nhiệm vụ lớp.
- Mốc 6: Adventure path, quái vật, chiến đấu hỏi đáp và vũ khí.
- Mốc 7: Teacher Dashboard, quản lý roster/recovery, CSV question import và tối ưu cuối.
- Mốc 8 (chỉ khi được yêu cầu): realtime presence.

## Giấy phép đồ họa
Xem `CREDITS.md`. Hiện tại nhân vật, NPC, cây và tiles placeholder được vẽ bằng Canvas code; chưa dùng asset pack pixel-art bên ngoài.


## Pixel-art resolution (2x render)

The source terrain tile is 64x64 and camera zoom is 0.5x. Phaser Scale.RESIZE keeps the canvas matched to its parent without a manually doubled backing canvas. A 64px world tile therefore appears as 32 CSS pixels; the character size, walking speed, interaction radius and overall village footprint remain equivalent to the previous 32px layout.


## Startup recovery

The playable village uses the known stable 32px tile map and Phaser Scale.RESIZE boot path. Higher-detail pixel art should be increased at the source texture level without scaling the world map. The loading overlay now reports CDN/map load failures and exposes a retry button after a timeout.


## Lưu ý khi nâng cấp lên v2 Mốc 3
- Chạy migration Mốc 3 sau migration Mốc 2. Migration bổ sung catalog NPC, nhật ký khám phá NPC/khu vực, RPC thưởng khám phá và bốn chủ đề mới.
- Phần thưởng khám phá chỉ được cộng sau khi học sinh hoàn thành quiz với NPC lần đầu; RPC kiểm tra một lần ở server và áp dụng daily earning cap.
- Khu học tập và NPC hiện dùng đồ họa placeholder vẽ bằng Canvas/Phaser để tránh phụ thuộc asset ngoài. Có thể thay sprite sau mà không đổi luồng quiz.
- Mốc 3 chưa bao gồm lâu đài lớp, nhà riêng, cửa hàng trang trí hoặc dữ liệu realtime; các phần đó thuộc Mốc 4–8.
