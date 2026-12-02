---
name: hvl-video
description: Hướng dẫn dự án áp dụng cùng remotion-create khi lập và dựng video kỹ thuật HIGH VOLTAGE LIFE.
---

## Kịch bản

- Đọc [MASTER PROMPT](../../MASTER_PROMPT.md) và [hướng dẫn kể chuyện kỹ thuật](../../docs/engineering-storytelling.md). Áp dụng cùng skill Remotion đang dùng của dự án.
- Dùng Technical Research và **HVL Continuous Question-Driven Storytelling** mặc định. Hook hỏi về hành động đang diễn ra. Mỗi vòng có khoảng 2–3 câu giải đáp, thay đổi hình thấy được và thời gian quan sát. Dùng kết quả hay giới hạn của chính mô hình để đặt câu hỏi tiếp theo, trung bình mỗi 8–15 giây.
- Rà câu hỏi có ý nghĩa và được giải đáp, mật độ phù hợp, nguyên lý có nguồn và điểm quan sát đủ rõ. Nhấn tự nhiên vào từ khóa cuối câu hỏi, giữ lời giải rõ ràng và dịu hơn. Chỉnh riêng nhịp chưa đạt. Tách rõ phạm vi mô hình nguyên lý.
- Kết luận rồi chèn CTA nguyên văn từ [cấu hình](story-policy.json). Trong luồng chuẩn, bản duyệt tự thêm lời và nhịp hình CTA ngay bên dưới kết luận.
- Gửi ba hook có điểm, toàn bộ lời thoại, storyboard, camera, chuyển động theo lớp, CTA và checklist kỹ thuật. Nếu người dùng yêu cầu bộ duyệt cùng lượt, xuất giọng và khung đại diện cùng kịch bản. Chờ duyệt trước khi render MP4.

## Dựng bộ duyệt

- Tự chọn kỹ thuật ngay khi lập storyboard theo `sceneSelection` trong [preset HVL Stylized Technical 3D](stylized-technical-3d.json). Dùng 3D khi chiều sâu, mặt cắt hoặc chuyển động có căn cứ giúp hiểu rõ hơn; dùng 2D cho logic/sơ đồ và 2.5D cho bối cảnh có chiều sâu. Không thêm 3D chỉ để đủ số cảnh; nếu tập không có cảnh cần 3D thì không dựng 3D. Với cảnh được chọn 3D, áp dụng chuẩn Stylized Technical 3D. Dùng thư viện [technical-3d](../../src/technical-3d/index.ts) và [hướng dẫn tạo hình, kiểm tra](../../docs/stylized-technical-3d.md). Không nâng cấp lại cảnh đã duyệt hay đổi các preset giọng, kịch bản và xuất bản.

- Dùng [HVL Production Master V4.1](production-master-v4.1.json) cho nhịp giọng, giữ kết quả, máy quay có chủ đích và bố cục 3D dọc toàn khung. Chọn một hành động chính và để thiết bị tiếp diễn trong lúc giữ góc.

- Căn hành động, micro-hook và karaoke theo WAV Quốc Tuấn thật từ preset Energetic Science Storyteller V2. Giữ chuyển động qua khoảng nghỉ và tiếp tục cảnh kết phía sau CTA.
- Với cảnh 3D, xây từng phần trong cùng thế giới. Lắp thiết bị sau câu hỏi và tại lời giới thiệu giải pháp, giữ đủ thời gian quan sát.
- Đặt SFX chọn lọc tại mốc hình, ưu tiên giọng, duck hiệu ứng trùng lời. Dùng `master-audio.py` để xuất WAV stereo 48 kHz, PCM24 từ giọng và lớp hiệu ứng. Mục tiêu −14 đến −16 LUFS, peak tối đa −1 dBTP. Áp dụng [Facebook Ready HQ](facebook-ready-hq.json) khi duyệt render.
- Dùng component minh họa sẵn có trước. Chỉ khi cảnh đã chọn 3D trong kịch bản duyệt mà bộ dựng mẫu chưa hỗ trợ, xây hoặc nối composition Three.js phù hợp trước khi duyệt hình. Dùng `splitClosing` trong [closing.mjs](closing.mjs) để lấy mốc CTA và [ClosingCta](../../src/compositions/ClosingCta.tsx) để hiện tên kênh, biểu tượng bình luận và Follow trên cảnh đang chạy. Với composition có bố cục riêng, đặt lớp này vào vùng an toàn tương ứng.
- Kiểm tra khung cảnh 3D thật nếu storyboard có chọn 3D, và khung CTA sau khi cả hai biểu tượng đã xuất hiện. Khi người dùng duyệt đủ hình, giọng, timeline và yêu cầu render, dùng [HVL Direct Render Protocol](../../AGENTS.md#hvl-direct-render-protocol).
