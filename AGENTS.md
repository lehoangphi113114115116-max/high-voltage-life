# HIGH VOLTAGE LIFE

Dự án Remotion, React và Three.js trên Codex Cloud. Khi mở môi trường mới, dùng [RESTORE.md](RESTORE.md). Đọc phần liên quan của [PROJECT_STATUS.md](PROJECT_STATUS.md) khi tiếp tục công việc. Kiểm tra thay đổi hiện có trước khi sửa.

## Ngân sách ngữ cảnh

- Định vị entrypoint, symbol và phụ thuộc bằng Serena hoặc `rg`, rồi đọc đúng phạm vi. Chỉ mở skill cần dùng. Khi tiếp tục, ưu tiên checkpoint và commit hiện tại.
- Dùng RTK cho lệnh được hỗ trợ. Giữ log đầy đủ trên đĩa và đọc kết quả ngắn hoặc trích đoạn lỗi. Giữ WAV, MP4 và Base64 trong tệp.
- Thử sửa tối đa 3 lần cho một nguyên nhân. Sau 2 lỗi tương tự, đổi cách chẩn đoán. Chỉ thử render lại khi đã xử lý nguyên nhân. Lưu bằng chứng và báo nếu hết lượt.
- Tra Asset Registry trước khi tạo tài sản. Cập nhật đúng cảnh, giọng, timestamp hoặc phụ đề được yêu cầu. Chạy typecheck của composition và kiểm tra mốc bằng script trước khi dựng.
- Xem [hvl-token-optimizer](.agents/skills/hvl-token-optimizer/SKILL.md) khi cần tối ưu, xử lý lỗi lặp, kiểm tra hình, lưu checkpoint hoặc báo cáo lượt làm việc.

## Sản xuất video

- Dùng [MASTER PROMPT](MASTER_PROMPT.md), [video skill](agent/video/SKILL.md) và [quy trình chi tiết](docs/production-workflow.md) cho công đoạn đang làm. Nghiên cứu theo [Technical Research](agent/research/SKILL.md) và kiểm chứng cấu tạo kỹ thuật theo nguồn.
- Trình duyệt nội dung theo yêu cầu của tập. Khi bộ duyệt được yêu cầu cùng lượt, xuất kịch bản, giọng và ảnh cùng nhau. Căn chuyển động, camera, karaoke và CTA theo WAV Quốc Tuấn. Duyệt ảnh đại diện trước khi xuất MP4, trừ khi người dùng yêu cầu bỏ bước này sau khi duyệt kịch bản.
- Với mỗi chủ đề mới, tự áp dụng **HVL Continuous Question-Driven Storytelling** theo [MASTER PROMPT](MASTER_PROMPT.md) và [quy tắc kể chuyện](agent/video/story-policy.json). Mở bằng câu hỏi gắn với hành động. Sau khoảng 2–3 câu giải đáp, dùng kết quả vừa thấy để mở câu hỏi tiếp theo. Giữ 3D có căn cứ, chuyển động nhiều lớp và CTA cố định.
- Áp dụng preset [HVL Production Master V4.1](agent/video/production-master-v4.1.json). Ưu tiên một hành động chính, giữ góc để quan sát kết quả và bố cục 3D dọc toàn màn hình. Để nhịp giải thích quyết định thời lượng. Dùng chính video 50 Hz V3.1 để đối chiếu hình, giọng và nhịp. Xem [hồ sơ khóa](docs/production-master-v4.md).

- Khi phân cảnh tập mới, tự chọn 2D, 2.5D hoặc [HVL Stylized Technical 3D](agent/video/stylized-technical-3d.json) theo nguyên lý cần thấy. Chỉ dùng 3D khi quan hệ không gian hoặc chuyển động có căn cứ giúp giải thích rõ hơn; không yêu cầu tối thiểu cảnh 3D. Đọc phần hướng dẫn trong [video skill](agent/video/SKILL.md); không thay lại tài sản đã duyệt.
- Với những cảnh đã chọn 3D, dựng Progressive 3D Scene Building. Chỉ bổ sung thiết bị khi lời thoại đưa ra giải pháp. Dùng [Facebook Ready HQ](agent/video/facebook-ready-hq.json) và master stereo trước bước duyệt.

## HVL Direct Render Protocol

- Khi hình, voiceover và timeline đã được duyệt và người dùng nói “Duyệt, render” hoặc yêu cầu tương đương, vào FINAL RENDER MODE ngay.
- Đối chiếu phiên bản kịch bản với hình, voiceover và timeline đã duyệt. Khi kịch bản được sửa, gửi bản sửa để duyệt và căn lại các phần bị ảnh hưởng trước khi xuất phiên bản mới.
- Dùng lệnh render có sẵn với đúng composition, voiceover, timeline, tài nguyên và cấu hình đã duyệt. Giữ nguyên nội dung, camera và animation. Bỏ qua các bước nghiên cứu, phân tích kịch bản, tạo storyboard, keyframe, giọng, mô hình và preview. Chỉ đọc tệp cần thiết và dùng thư viện đã cài.
- Giới hạn log ở tiến độ và lỗi. Chờ tiến trình hoàn thành với ít lần kiểm tra. Nếu lỗi, xử lý đúng nguyên nhân trực tiếp và thử lại tự động tối đa hai lần.
- Với V4.1, chạy `node agent/video/render-facebook.mjs <episode> --approved-review=<sha256>` và dùng đúng bản phối đã duyệt. Xuất MP4 vào thư mục đầu ra hiện có. Dùng ffprobe hoặc công cụ tương đương để xác nhận thời lượng, độ phân giải, FPS và các stream hình, tiếng. Chỉ kiểm tra chuyên sâu khi có dấu hiệu lỗi. Báo trạng thái, tên tệp, thời lượng, dung lượng và liên kết tải MP4.
