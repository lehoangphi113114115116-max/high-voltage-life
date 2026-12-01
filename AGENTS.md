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
- Trình duyệt kịch bản trước khi tạo giọng hoặc ảnh. Căn chuyển động, camera, karaoke và CTA theo WAV Quốc Tuấn. Duyệt ảnh đại diện trước khi xuất MP4, trừ khi người dùng yêu cầu bỏ bước này sau khi duyệt kịch bản.
- Duy trì kể chuyện nối chuỗi, hook và micro-hook, 3D có căn cứ, chuyển động nhiều lớp, phong cách hình đã duyệt và CTA cố định. Giữ các quy tắc về quyền dùng footage, phát âm và tệp bí mật trong quy trình chi tiết.
- Áp dụng preset [HVL Production Master V4.0](agent/video/production-master-v4.json). Ưu tiên một hành động chính, giữ góc để quan sát kết quả và bố cục 3D dọc toàn màn hình. Để nhịp giải thích quyết định thời lượng. Dùng chính video 50 Hz V3.1 để đối chiếu hình, giọng và nhịp. Xem [hồ sơ khóa](docs/production-master-v4.md).
