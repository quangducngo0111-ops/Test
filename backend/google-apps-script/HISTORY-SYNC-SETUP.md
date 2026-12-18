# Bật đồng bộ lịch sử giữa các thiết bị

Portal lưu bản ghi cục bộ trước, đồng thời POST kết quả lên Google Apps Script. Phía website hiện đã có chức năng lấy lại lịch sử từ Sheet theo hồ sơ học sinh (họ tên + lớp), nhưng API đang chạy cần được bổ sung hai GET handler.

## Cách tích hợp vào Apps Script đang chạy

**Không thay toàn bộ dự án Apps Script hiện tại bằng class-score-receiver.gs.** Trang Tiến độ đang sử dụng thêm các chế độ studentStats và leaderboard; cần giữ nguyên chúng.

1. Mở đúng Apps Script project đang phục vụ URL /exec được khai báo trong Practice/shared/attempt-history.js.
2. Thêm toàn bộ nội dung file history-sync-patch.gs vào project đó.
3. Tìm hàm doGet(e) hiện có. Thêm hai dòng dưới đây ở đầu hàm, trước các nhánh studentStats / leaderboard hiện tại:

    const historyResponse = handleHistorySyncGet_(e);
    if (historyResponse) return historyResponse;

4. Deploy > Manage deployments > Edit deployment > Version: New version > Deploy. Giữ nguyên URL /exec.
5. Mở lại portal trên máy tính và điện thoại bằng cùng họ tên, cùng lớp. Trang sẽ tải lịch sử đã được lưu trên Sheet và ghép vào lịch sử của học sinh.

## Các endpoint mới

- ?action=status&attemptId=...: xác nhận mã lượt làm có tồn tại trong bảng lớp hay không. Phản hồi JSONP để trình duyệt đọc được qua tên miền khác.
- ?mode=attemptHistory&name=...&className=...: trả tối đa 500 bản ghi gần nhất, chỉ gồm metadata điểm/lượt làm; không trả lời chi tiết hay nội dung câu trả lời.

## Lưu ý bảo mật

Portal hiện định danh học sinh bằng họ tên + lớp, chưa có mật khẩu/OTP. Endpoint này tuân theo cơ chế hiện tại và chỉ trả metadata cho hồ sơ trùng khớp; đây chưa phải xác thực danh tính mạnh.
