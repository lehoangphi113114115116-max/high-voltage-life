# Môi trường HIGH VOLTAGE LIFE v1.0

Ảnh chụp môi trường sản xuất ngày 01/12/2026. Cấu hình, mã nguồn và các mốc dựng đã duyệt nằm trong Git. Bản này dùng Linux x86_64 trên Codex Cloud.

| Thành phần | Phiên bản đã dùng |
| --- | --- |
| Hệ điều hành | Debian 13 x86_64 |
| Node.js · npm | 24.22.1 · 11.9.0 |
| Python · uv | 3.12.14 · 0.13.6 |
| Codex CLI của host | 0.167.0-alpha.4 |
| FFmpeg · Chromium | 7.1.5-0+deb13u1 · 156.0.8078.79 |
| Remotion · React · Three.js | 4.0.543 · 19.3.1 · 0.183.2 |
| React Three Fiber · TypeScript | 9.8.2 · bản giải quyết trong `package-lock.json` |
| Giọng đọc | VieNeu 3.8.4, ONNX FP32, Quốc Tuấn · Energetic Science Storyteller V2 |
| Tối ưu công cụ | RTK OSS 1.3.0 · Serena 2.1.0; Serena TypeScript chạy theo yêu cầu |

Bản khóa npm nằm trong `package-lock.json`. Hai venv dùng `cloud/tts-requirements.lock` và `cloud/serena-requirements.lock`. Tool hệ thống đi theo cấu hình Codex Cloud. Setup kiểm tra dòng Node 24 và Python 3.12, với phiên bản đã dùng ghi trong `.node-version` và `.python-version`. Node 24 và Chromium cung cấp `findLastIndex`; TypeScript khai báo thư viện ES2023 cho các tập đã lưu. Font tham chiếu trên host là DejaVu Sans.

Hai model TTS được tải từ Hugging Face theo commit và SHA-256 của từng tệp. Setup khôi phục vào cache cục bộ. VieNeu với cấu hình FP32 mặc định nạp backbone đã khóa và dùng codec từ cache offline. [Manifest model](cloud/tts-models.json)

WAV nguồn của các tập đã lưu nằm trong asset `hvl-approved-assets-v1.0.tar.gz` trên GitHub Release `hvl-cloud-v1.0`. Manifest ghi checksum archive và từng tệp. Khôi phục dùng đúng WAV, giữ timing, karaoke, CTA và tài sản 3D. Gói này chỉ chứa 12 WAV từ thư mục sản xuất, gồm giọng đọc và SFX nguồn. [Manifest media](cloud/media-assets.json)

Mã nguồn các tập, material, camera, mô hình và animation nằm tại `src/episodes`, `src/illustration` và `src/compositions`. [Bản duyệt thủy điện tích năng](agent/episodes/pumped-storage/approval/script-review.md) và [manifest phiên xuất](agent/episodes/pumped-storage/approved-production.json) lưu kịch bản, storyboard, giọng, bằng chứng và các mốc của bản Quốc Tuấn.

Các giọng nguồn của demo `current`, `power-journey`, `sf6-principle`, `wind-preview`, `corona-rain` và clip footage Corona hiện thiếu trong workspace nguồn. Manifest ghi đường dẫn cần phục hồi. Script CI Corona hiện có cần các tệp đó nếu muốn xuất lại tập cũ.

Codex Cloud cung cấp quyền truy cập GitHub, cấu hình mạng, OAuth và secrets khi từng workflow cần. Người phục hồi thiết lập các quyền này ở Cloud. [Khôi phục môi trường](RESTORE.md) · [Danh mục skill](SKILL_REGISTRY.md)
