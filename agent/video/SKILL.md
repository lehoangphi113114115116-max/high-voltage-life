---
name: hvl-video
description: Hướng dẫn dự án áp dụng cùng remotion-create khi lập và dựng video kỹ thuật HIGH VOLTAGE LIFE.
---

## Kịch bản

- Đọc [MASTER PROMPT](../../MASTER_PROMPT.md) và [hướng dẫn kể chuyện kỹ thuật](../../docs/engineering-storytelling.md). Áp dụng cùng skill Remotion đang dùng của dự án.
- Dùng Technical Research và **HVL Continuous Question-Driven Storytelling** mặc định. Hook hỏi về hành động đang diễn ra. Mỗi vòng có khoảng 2–3 câu giải đáp, thay đổi 3D thấy được và thời gian quan sát. Dùng kết quả hay giới hạn của chính mô hình để đặt câu hỏi tiếp theo, trung bình mỗi 8–15 giây.
- Rà câu hỏi có ý nghĩa và được giải đáp, mật độ phù hợp, nguyên lý có nguồn và điểm quan sát đủ rõ. Nhấn tự nhiên vào từ khóa cuối câu hỏi, giữ lời giải rõ ràng và dịu hơn. Chỉnh riêng nhịp chưa đạt. Tách rõ phạm vi mô hình nguyên lý.
- Kết luận rồi chèn CTA nguyên văn từ [cấu hình](story-policy.json). Trong luồng chuẩn, bản duyệt tự thêm lời và nhịp hình CTA ngay bên dưới kết luận.
- Gửi ba hook có điểm, toàn bộ lời thoại, storyboard, camera, chuyển động theo lớp, CTA và checklist kỹ thuật. Nếu người dùng yêu cầu bộ duyệt cùng lượt, xuất giọng và khung đại diện cùng kịch bản. Chờ duyệt trước khi render MP4.

## Dựng bộ duyệt

- Dùng [HVL Production Master V5.0](production-master-v5.json) cho nhịp giọng, giữ kết quả, máy quay có chủ đích và bố cục 3D dọc toàn khung. Chọn một hành động chính và để thiết bị tiếp diễn trong lúc giữ góc.

- Căn hành động, micro-hook và karaoke theo WAV Quốc Tuấn thật từ preset Energetic Science Storyteller V2. Giữ chuyển động qua khoảng nghỉ và tiếp tục cảnh kết phía sau CTA.
- Xây từng phần trong cùng thế giới 3D. Lắp thiết bị sau câu hỏi và tại lời giới thiệu giải pháp, giữ đủ thời gian quan sát.
- Đặt SFX chọn lọc tại mốc hình, ưu tiên giọng, duck hiệu ứng trùng lời. Dùng `master-audio.py` để xuất WAV stereo 48 kHz, PCM24 từ giọng và lớp hiệu ứng. Mục tiêu −14 LUFS, true peak tối đa −1 dBTP. Ghi preset giao file vào dữ liệu băm của bộ duyệt. Áp dụng [Facebook Ready HQ](facebook-ready-hq-v5.json) khi duyệt render.
- Dùng component minh họa sẵn có trước. Khi bộ dựng mẫu chưa có cảnh 3D theo kịch bản đã duyệt, xây hoặc nối composition Three.js phù hợp trước khi duyệt hình. Dùng `splitClosing` trong [closing.mjs](closing.mjs) để lấy mốc CTA và [ClosingCta](../../src/compositions/ClosingCta.tsx) để hiện tên kênh, biểu tượng bình luận và Follow trên cảnh đang chạy. Với composition có bố cục riêng, đặt lớp này vào vùng an toàn tương ứng.
- Theo **Stylized Realistic 3D Engineering**, tra ảnh trước khi dựng thiết bị. Ưu tiên lathe, extrude, tube và hình học bo cạnh cho chi tiết cần chúng. Dùng thư viện `src/illustration/engineering-look.tsx` cho PBR và ánh sáng. Rà tỷ lệ, mối nối, giao cắt, bóng và độ rõ trên màn hình dọc trong các khung duyệt. Tái sử dụng hình học và texture cố định, điều chỉnh chi phí bóng đổ theo kết quả đo trước khi duyệt hình.

- Kiểm tra bản duyệt có khung thể hiện cảnh 3D thật và CTA sau khi cả hai biểu tượng đã xuất hiện. Khi người dùng duyệt đủ hình, giọng, timeline và yêu cầu render, dùng [HVL Direct Render Protocol](../../AGENTS.md#hvl-direct-render-protocol).
