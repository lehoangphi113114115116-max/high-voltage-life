---
name: hvl-token-optimizer
description: Dùng cho tối ưu ngữ cảnh, tra symbol, đọc log, sửa lỗi lặp, tái sử dụng tài sản và kiểm tra trước khi dựng HIGH VOLTAGE LIFE.
---

# Hướng dẫn tối ưu sản xuất HIGH VOLTAGE LIFE

## Chọn phạm vi

- Xác định công đoạn, đầu ra và điều kiện duyệt. Đọc `git status --short`, trạng thái hoặc checkpoint liên quan, entrypoint và phụ thuộc trực tiếp. Theo symbol, caller và dữ liệu phê duyệt khi thay đổi đi qua module khác. Mở thêm tệp khi có câu hỏi cụ thể.
- Ưu tiên Serena cho định nghĩa và tham chiếu TypeScript. Dùng `rg` với thư mục, loại tệp hoặc pattern cụ thể để tìm vị trí. Kiểm tra symlink, alias, kiểu dữ liệu và call site khi ảnh hưởng đến hành vi. Dùng `sed -n` cho đoạn cần đọc.
- Mở từng skill khi cần. Tận dụng skill-router, Tool Director, các skill Remotion, Technical Research và cấu hình giọng hiện có. Dùng ngữ cảnh tối thiểu đủ để xác minh kỹ thuật.
- Chọn mức Low cho sửa chữ, nhãn và thao tác đơn giản. Medium cho biên tập, camera và component. High cho nghiên cứu, 3D hoặc lỗi khó. Extra High khi thật sự cần. Nếu phiên chỉ có một mức, giữ cấu hình đã chọn và điều chỉnh độ sâu kiểm tra theo công đoạn.
- Khi cần thu gọn ngữ cảnh, ghi checkpoint gồm mục tiêu, commit, tệp liên quan, revision đang chờ duyệt, SHA đầu vào, kiểm tra đã chạy, đường dẫn log, lỗi đã gặp, số lần thử và việc tiếp theo. Tiếp tục từ checkpoint sau khi xác nhận trạng thái thực.

## Lệnh và log

- Dùng `npm run optimizer:rtk -- git status --short`, `npm run optimizer:rtk -- rg <pattern> <path>` hoặc subcommand RTK được hỗ trợ. Dùng kết quả thô nếu cần JSON chính xác, đối chiếu kết quả đã rút gọn hoặc tìm thông tin bị cắt.
- `npm run optimizer:search -- symbol <path> <name>` tra định nghĩa. Dùng `references` để tìm nơi tham chiếu. Bộ tra cứu chạy Serena qua stdio ở chế độ đọc, trả kết quả giới hạn và ghi log riêng. Với loại tệp Serena chưa hỗ trợ, dùng `rg` và xác minh kiểu/call site ở tệp nguồn.
- Với Remotion, FFmpeg, TTS và lệnh chưa có bộ lọc RTK, ghi stdout và stderr đầy đủ vào thư mục run. Chỉ đọc trạng thái, lỗi, cảnh báo và trích đoạn hữu hạn. Pipeline tạo `logs/` và `commands.jsonl`. Xem log trọn vẹn trên đĩa khi trích đoạn thiếu bằng chứng.
- Dùng đường dẫn và metadata cho media. Chọn ảnh đại diện có ích khi cần kiểm tra bằng mắt. Không đưa hex, Base64, mẫu WAV thô hoặc hàng nghìn dòng theo frame vào ngữ cảnh.

## Dừng vòng lỗi

1. Trước lượt sửa đầu tiên, ghi triệu chứng quan sát được, dấu vết lỗi đã lược thông tin nhạy cảm, đầu vào, log và phép kiểm chứng kết quả. Gom các triệu chứng có cùng nguyên nhân theo giai đoạn, mã lỗi và ảnh hưởng.
2. Ghi mỗi lần đã thử và bằng chứng. Sau hai lỗi tương tự, đổi cách chẩn đoán. Ví dụ tách TTS khỏi timeline, kiểm tra dependency bằng fixture, xác minh một frame mục tiêu hoặc đối chiếu SHA với revision trước.
3. Sửa nguyên nhân rồi mới chạy lại render. Tối đa ba lượt sửa cho một nguyên nhân. Sau lượt ba, dừng vòng đó, giữ hiện trạng có thể khôi phục và báo nguyên nhân đã biết, bằng chứng, bước còn thiếu. Tiếp tục các phần độc lập có thể hoàn thành. Giữ nguyên mức reasoning đã chọn khi nguyên nhân của vòng lặp là cách làm.

## Tái sử dụng và dựng tăng dần

- Tra `npm run optimizer -- assets` để liệt kê, rồi `npm run optimizer -- assets <id>` để kiểm tra SHA đúng tài sản. Điền Registry khi có model, texture/material, camera, animation, hiệu ứng, font, nền, intro/outro, CTA, WAV đã duyệt hoặc component mới nên tái sử dụng. Dùng dữ liệu nguồn và quyền dùng đi kèm.
- Khi đổi giọng, tạo WAV cần thiết và tính lại nhịp cue, karaoke và timeline. Khi đổi một cảnh, sửa đúng component. Khi đổi chữ, tập trung vào chữ. Với render theo đoạn đã hỗ trợ, đối chiếu SHA của mã, props, tài sản, camera, font và audio/timestamp tác động tới đoạn. Kiểm tra đầu/cuối và chuyển cảnh trước khi nối lại. Dùng lại đoạn khi khóa đầu vào và tính liên tục khớp.
- Chạy `npm run optimizer -- check <entry> <run-dir>` để kiểm tra TypeScript của composition. Chạy kiểm thử logic, JSON schema, thời lượng, thứ tự cue, timeline và cảnh bị ảnh hưởng. Kiểm tra revision duyệt trước khi dựng.
- Dựng ảnh đại diện ở điểm chuyển trạng thái, cắt lớp, đổi góc, nhãn/CTA hoặc nhịp nghỉ. Rà kích thước, alpha, vùng an toàn, bbox, timestamp và chuyển động bằng script. Xem ảnh bằng vision khi cần nhận định chất lượng hoặc dấu hiệu lỗi. Mở thêm mốc nếu phát hiện vấn đề. Duyệt nội dung, giọng và hình trước khi xuất MP4. Dùng typecheck và fixture cho kiểm tra cài đặt.

## Báo cáo

- Sau việc lớn, ghi ngắn gọn input, cached input, output và reasoning tokens khi có telemetry của phiên. Dùng `npm run optimizer -- report <run-dir> [codex-events.jsonl]` với JSONL `codex exec --json` của công đoạn. Bộ đếm `trackedCommands` chỉ tính tiến trình pipeline đã ghi, `finalRenders` và `reviewStills` đếm riêng. Có thể ghi `chatToolCalls`, `repairAttempts` và `reusedAssets` từ checkpoint vào `optimizer-run.json` trong run. Với số liệu thiếu, ghi chưa có số đo.
- `npm run optimizer:rtk -- gain --project --format json` là ước tính bộ lọc RTK ở workspace hiện tại. Ghi token tiết kiệm khi có phép đo gốc và điều kiện so sánh. Có thể báo độ dài trước/sau bằng byte trong kiểm thử lọc.
- Duy trì storytelling nối chuỗi, hook, micro-hook, giọng Quốc Tuấn giàu biểu cảm, chuyển động, mô hình 3D, căn cứ kỹ thuật và CTA trong [quy trình sản xuất](../../../docs/production-workflow.md). Xem [kiểm toán tích hợp](../../../docs/token-optimizer.md) khi cần xác minh công cụ.
