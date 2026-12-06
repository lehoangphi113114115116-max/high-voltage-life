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

- Dùng bản [Hệ thống điện trong nhà](../episodes/home-power/approved-reference-v2.json) làm mẫu **HVL Reference-Driven Progressive Engineering Style**. Theo [quy trình dựng 3D](../../docs/visual-direction.md#quy-trình-dựng-3d-theo-tài-liệu-tham-chiếu), lập hồ sơ ảnh và bản vẽ theo đúng biến thể trước khi code. Tra [Asset Registry](../optimizer/asset-registry.json) rồi lên kế hoạch component, tuyến nối, chuyển động và camera trong storyboard. Hoàn thành [checklist trước duyệt render](../../docs/production-workflow.md#kiểm-tra-trước-khi-duyệt-render).

- Dùng [HVL Production Master V5.0](production-master-v5.json) cho nhịp giọng, giữ kết quả, máy quay có chủ đích và bố cục 3D dọc toàn khung. Chọn một hành động chính và để thiết bị tiếp diễn trong lúc giữ góc.

- Với **Dynamic Opening Sequence**, cho đối tượng chuyển động từ khung đầu và lên thêm một diễn biến có ý nghĩa khoảng mỗi 1–2 giây trong 10 giây đầu. Chọn mốc từ WAV thật. Kiểm tra góc nhìn, hành động chủ thể và thay đổi trạng thái trên chuỗi khung đầu.
- **Smart Visual Annotations** là mặc định. Tắt karaoke caption cho dự án mới và giữ mốc từng từ để căn hình. Mỗi cue chỉ hiện thông tin cần nhớ; dùng nhãn câu hỏi ngắn, nhãn chỉ điểm và micro icon khi hữu ích.
- Căn hành động, micro-hook và nhãn theo WAV Quốc Tuấn thật từ preset Energetic Science Storyteller V2. Giữ chuyển động qua khoảng nghỉ và tiếp tục cảnh kết phía sau CTA.
- Xây từng phần trong cùng thế giới 3D. Lắp thiết bị sau câu hỏi và tại lời giới thiệu giải pháp, giữ đủ thời gian quan sát.
- Căn nhãn thiết bị, hành động, thông số và từ khóa theo WAV cuối. Gắn nhãn chỉ điểm theo camera ở đúng trạng thái mô hình; dành chỗ cho cấu tạo, đồ họa và footage và giao diện mạng xã hội. Dùng [preset nhãn](technical-annotations.json) và [component dùng chung](../../src/illustration/technical-annotations.tsx).
- Đặt SFX chọn lọc tại mốc hình, ưu tiên giọng, duck hiệu ứng trùng lời. Dùng `master-audio.py` để xuất WAV stereo 48 kHz, PCM24 từ giọng và lớp hiệu ứng. Mục tiêu −14 LUFS, true peak tối đa −1 dBTP. Ghi preset giao file vào dữ liệu băm của bộ duyệt. Áp dụng [Facebook Ready HQ](facebook-ready-hq-v5.json) khi duyệt render.
- Dùng component minh họa sẵn có trước. Khi bộ dựng mẫu chưa có cảnh 3D theo kịch bản đã duyệt, xây hoặc nối composition Three.js phù hợp trước khi duyệt hình. Dùng `splitClosing` trong [closing.mjs](closing.mjs) để lấy mốc CTA và [ClosingCta](../../src/compositions/ClosingCta.tsx) để hiện tên kênh, biểu tượng bình luận và Follow trên cảnh đang chạy. Với composition có bố cục riêng, đặt lớp này vào vùng an toàn tương ứng.
- Theo **Stylized Realistic 3D Engineering**, ưu tiên lathe, extrude, tube và hình học bo cạnh cho phần có dáng đặc trưng. Dùng `engineering-look.tsx` cho PBR và ánh sáng. Nếu cần bóc tách, tách cụm chuyển động bằng trục, điểm neo và trạng thái trước/sau. Định vị từ toàn cảnh, chọn mặt cắt, vỏ trong hoặc bóc tách, chạy cơ cấu, lắp lại rồi mở góc. Dùng nét viền hoặc cel-shading nhẹ khi giúp đọc cơ cấu. Rà tỷ lệ, mối nối, giao cắt, vật liệu và độ rõ 9:16 ở các trạng thái chính. Tái sử dụng hình học và texture cố định.

- Kiểm tra bản duyệt có khung thể hiện cảnh 3D thật và CTA sau khi cả hai biểu tượng đã xuất hiện. Khi người dùng duyệt đủ hình, giọng, timeline và yêu cầu render, dùng [HVL Direct Render Protocol](../../AGENTS.md#hvl-direct-render-protocol).
- Áp dụng **Continuous Visual Motion** đến khung hình cuối. Dùng chuyển động có chủ đích khi giới thiệu cấu tạo và giữ mô phỏng hoạt động khi giải thích. Khi tổng kết và đọc CTA, tiếp tục dẫn camera hoặc cho chủ thể và môi trường phản ứng tự nhiên. Đối chiếu chuyển động với giọng và SFX.
- Dùng `node agent/video/check-visual-motion.mjs <mp4>` để tìm cảnh gần như đứng hình và kiểm tra riêng 15 giây cuối. Phép đo xem vùng hình trung tâm để chữ chạy không che lỗi. Xem lại các mốc bị đánh dấu, sửa đoạn lỗi trước khi xuất. Với bản chỉnh sửa cục bộ, ưu tiên render riêng phạm vi cần đổi, giữ khung hình và luồng âm thanh đã duyệt ở phạm vi còn lại.
- Sau khi MP4 đạt, dùng [quy trình bàn giao Drive](../../docs/production-workflow.md#bàn-giao-thành-phẩm-lên-google-drive) để lưu đúng ba tệp theo `postRenderDelivery`. Với bản sửa, xác minh bản mới mở được và gửi liên kết trong một tin nhắn trước khi đưa MP4 cũ vào Thùng rác.
