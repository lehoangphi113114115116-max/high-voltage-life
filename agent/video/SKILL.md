---
name: hvl-video
description: Hướng dẫn dự án áp dụng cùng remotion-create khi lập và dựng video kỹ thuật HIGH VOLTAGE LIFE.
---

## Kịch bản

- Đọc [MASTER PROMPT](../../MASTER_PROMPT.md) và [hướng dẫn kể chuyện kỹ thuật](../../docs/engineering-storytelling.md). Áp dụng cùng skill Remotion đang dùng của dự án.
- Dùng Technical Research, kiểm tra căn cứ của từng vòng vấn đề và giải pháp. Cho kết quả ở vòng trước dẫn tới micro-hook của vòng sau trên cùng thiết bị hay mô hình, như tập tua-bin ba cánh.
- Mở bằng hành động; đánh dấu lời giải bằng thay đổi thấy được. Chọn ít nhất một cơ chế phù hợp để mô phỏng 3D với Three.js. Tách rõ phạm vi mô hình nguyên lý.
- Kết luận rồi chèn CTA nguyên văn từ [cấu hình](story-policy.json). Trong luồng chuẩn, bản duyệt tự thêm lời và nhịp hình CTA ngay bên dưới kết luận.
- Gửi ba hook có điểm, toàn bộ lời thoại, storyboard, camera, chuyển động theo lớp, CTA và checklist kỹ thuật. Chờ duyệt kịch bản trước khi tạo giọng hay hình.

## Dựng sau khi duyệt

- Dùng [HVL Production Master V4.0](production-master-v4.json) cho nhịp giọng, giữ kết quả, máy quay có chủ đích và bố cục 3D dọc toàn khung. Chọn một hành động chính và để thiết bị tiếp diễn trong lúc giữ góc.

- Căn hành động, micro-hook và karaoke theo WAV Quốc Tuấn thật từ preset Energetic Science Storyteller V2. Giữ chuyển động qua khoảng nghỉ và tiếp tục cảnh kết phía sau CTA.
- Dùng component minh họa sẵn có trước. Khi bộ dựng mẫu chưa có cảnh 3D theo kịch bản đã duyệt, xây hoặc nối composition Three.js phù hợp trước khi duyệt hình. Dùng `splitClosing` trong [closing.mjs](closing.mjs) để lấy mốc CTA và [ClosingCta](../../src/compositions/ClosingCta.tsx) để hiện tên kênh, biểu tượng bình luận và Follow trên cảnh đang chạy. Với composition có bố cục riêng, đặt lớp này vào vùng an toàn tương ứng.
- Kiểm tra bản duyệt có khung thể hiện cảnh 3D thật và CTA sau khi cả hai biểu tượng đã xuất hiện. Giữ quy trình duyệt và QC trong [AGENTS.md](../../AGENTS.md).
