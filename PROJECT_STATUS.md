# Trạng thái HIGH VOLTAGE LIFE AI VIDEO AGENT

Chuẩn mặc định hiện tại là [HVL Production Master V5.0](agent/video/production-master-v5.json), với [quy trình dựng 3D theo tài liệu tham chiếu](docs/visual-direction.md#quy-trình-dựng-3d-theo-tài-liệu-tham-chiếu). Bảng dưới đây ghi lại các mốc triển khai trước đó.

Cập nhật: 2026-12-01

| Module | Trạng thái | Ghi chú |
| --- | --- | --- |
| Remotion Cloud render | Hoàn thành | 1080×1920, 30 FPS, H.264 |
| Nhận diện hình ảnh + 2D MUSE 87L | Hoàn thành | Technical components tái sử dụng |
| Hệ dựng hình reusable | Đã tích hợp | `src/illustration`: tokens/materials, layer/parallax, motion, transition, dây/hồ quang/tiếp điểm/khói; tái sử dụng object cũ. Mã SF6 V2 giữ tại `src/examples/sf6-v2`; không render trong lượt này |
| Auto Footage Director | Đã tích hợp, kiểm thử mới đạt | Commons CC0/CC BY, lọc theo câu, xử lý video và ảnh fallback, safe layout và FootageLayer. Live tải clip đạt; QC nội dung hình thực tế vẫn do Agent kiểm tra, chưa có model thị giác. Không render trong lượt này |
| Formula Director | Đã nối workflow mặc định | SVG có đơn vị và nguồn, nhấn đại lượng theo karaoke, nhường chỗ cho mặt cắt 3D. |
| TTS cục bộ | Hoàn thành | VieNeu-TTS v3 Turbo 3.8.4, Quốc Tuấn, tốc độ cơ sở 1,075× |
| Từ điển phát âm | Hoàn thành | Thuật ngữ điện trong `pronunciation.vi.json` |
| Technical Research | Tích hợp trước kịch bản | Tìm nguồn bằng Codex CLI, tái sử dụng scientific-critical-thinking, lưu hồ sơ theo chủ đề và gắn bằng chứng theo cảnh. Có chế độ research-only. |
| Content Director | Hoàn thành v1 | Phân loại chủ đề/audience/độ sâu bằng rule + knowledge profile |
| Agent Skills chuyên môn | Hoàn thành | `social`, `scientific-critical-thinking`, `anatomy`; định tuyến theo chủ đề và khóa phiên bản |
| Mặc định minh họa code động | Đã cập nhật | `CurrentFlow` hạt vàng theo dây thẳng/cong, chiều nguồn→tải, nháy đầu nối tùy chọn; tích hợp cảnh chim SVG và StoryMotion. Chưa render mới ở cập nhật này |
| Storyboard Generator | Visual-first v5 | Chia theo câu/mệnh đề và timestamp; chọn góc nhìn, hành động và lớp giải thích |
| Visual Director | Đã nối composition chính | Toàn/cận/sơ đồ, hoạt cảnh theo nhịp lời, chuyển cảnh và footage inset; chưa kiểm tra bằng video render |
| Phong cách sản xuất mặc định | Tua-bin ba cánh đã duyệt | Chained Problem–Solution Storytelling và micro-hook trong MASTER PROMPT. Visual Director v16 giữ Colorful Technical Animation, yêu cầu cảnh Three.js có căn cứ và CTA theo lời trên cảnh kết. |
| Nhịp thuyết minh | Quốc Tuấn đã chọn | Energetic Science Storyteller V2, một WAV liền mạch. Điểm nhấn cuối theo loại câu và ý nghĩa. Karaoke và storyboard dựa vào WAV cuối. |
| Demo màu tự nhiên 15 giây | Đã render, chờ đánh giá | `HVL-NATURAL-BIRD-15S`; ảnh mẫu + camera, lá/SVG động, sơ đồ nền sáng, Thái Sơn/karaoke; H.264 1080×1920/30 FPS |
| Nhà máy điện → nhà dân | Đã render và QC | `HVL-POWER-JOURNEY-15S`; 450 frame, H.264/AAC 1080×1920/30 FPS; thư viện SVG độc lập, Thái Sơn, hạt năng lượng, camera parallax |
| Nguyên lý SF6 15 giây | Đã render/QC | `HVL-SF6-PRINCIPLE-15S`; 450 frame H.264/AAC 1080×1920/30 FPS, Thái Sơn/karaoke; đóng → mở/hồ quang → khử ion → phục hồi cách điện |
| Corona khi mưa | Đã render/QC | `HVL-CORONA-RAIN`, 84,3 giây, 2529 frame H.264/AAC 1080×1920/30 FPS; Thái Sơn/karaoke, SVG corona cục bộ và inset CC BY 2.0 đã review; xem `docs/corona-rain.md` |
| Tối ưu token | Hoạt động theo dự án | `hvl-token-optimizer`, RTK OSS và Serena tra cứu đọc theo yêu cầu. Asset Registry có SHA, log riêng và typecheck theo entrypoint. Xem `docs/token-optimizer.md`. |
| TokenEconomizer | Chờ tương thích upstream | Codex `0.167.0-alpha.4` nằm ngoài dải `0.153.1–0.164.0` đã kiểm thử. Hồ sơ ở `docs/token-economizer.md`. |
| Bàn giao MP4 | Đã chuẩn hóa | `agent/deliver-video.mjs` tạo bản fast-start từ MP4 có sẵn; artifact Cloud là kênh chính, GitHub Release chỉ dự phòng khi token có quyền upload |
| Google Drive delivery | Đã nối upload, chờ OAuth | `agent/drive-upload.mjs`; sau QC khi `HVL_DRIVE_ENABLED=1`, retry MP4 riêng. Chưa có client OAuth/Picker/refresh token; chưa upload thật. Xem `docs/google-drive-delivery.md` |
| GitHub Actions artifact | Đã cấu hình, chưa xác minh run | `.github/workflows/video-artifact.yml` sẽ render và upload artifact khi asset audio được chuẩn bị trong CI; MP4 hiện tại không thể chuyển từ workspace Codex vào run mà không commit/upload ngoài quyền hiện có |
| Karaoke theo audio | Hoàn thành v1 | Dùng duration và vùng không im lặng của audio thực tế |
| Automated Pipeline | Duyệt kịch bản trước khi dựng | `--topic` xuất lời thoại, storyboard dự kiến và checklist. `--approve-script` mới chuẩn bị giọng và ảnh. Mặc định duyệt ảnh trước MP4. |
| QC | Hoàn thành v1 | Kiểm tra spec, audio, karaoke, H.264/1080×1920/30 FPS |
| Mô hình nguyên lý 3D | Đã nối Visual Director | Mặt cắt minh họa tiếp điểm, chuyển động theo frame; chưa render |

Anatomy chỉ hỗ trợ ngôn ngữ minh họa có chiều sâu. Pipeline không được mô tả cấu tạo thiết bị điện thật nếu chưa có tài liệu kỹ thuật được chấp thuận; Remotion vẫn là renderer duy nhất.

Đầu ra sinh tự động nằm trong `agent/runs`, `public/generated` và `out`; không commit Git. File source, cấu hình và status được commit.
