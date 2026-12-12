# Khôi phục HIGH VOLTAGE LIFE trên Codex Cloud

Khôi phục bốn tệp media của bản chuẩn theo [hồ sơ V4.0](docs/production-master-v4.md).

Mở repo `lehoangphi113114115116-max/high-voltage-life` trong một phiên mới. Chọn tag `hvl-cloud-v1.0` để lấy đúng ảnh chụp, hoặc lấy nhánh `hvl-production-v5.0` để tiếp tục từ phiên bản sản xuất hiện hành.

```bash
git clone --branch hvl-production-v5.0 --depth 1 https://github.com/lehoangphi113114115116-max/high-voltage-life.git
cd high-voltage-life
./scripts/setup-cloud.sh
./scripts/check-environment.sh
npm run typecheck --silent
node --test agent/video/voice-first.test.mjs
node agent/episodes/pumped-storage/render-approved.mjs --verify
```

Setup kiểm tra phiên bản trước khi cài npm, Python, RTK và Serena. Nó điền skill còn thiếu từ commit upstream, nạp model theo checksum và khôi phục WAV nguồn từ GitHub Release. Những lần chạy lại dùng tài nguyên khớp phiên bản và checksum. File hiện có sai checksum được báo để người dùng có thể đối chiếu trước khi thay thế. Setup và check chỉ kiểm tra môi trường.

`--core-only` thiết lập mã, dependencies, tools và skills khi chỉ cần làm việc với source. Chạy setup đầy đủ trước khi mở các composition cần media hoặc tổng hợp giọng. Nếu đã tải archive release, có thể trỏ `HVL_ASSET_BUNDLE` đến tệp đó. `HVL_OPTIMIZER_TOOLS` có thể trỏ đến vị trí RTK và Serena dùng chung trong workspace. Log setup nằm trong `.cache/hvl-cloud/`.

## Thiết lập trên Cloud

- Chọn Linux x86_64 có Git, curl, jq, Node 24, npm, Python 3.12, uv, Codex CLI, FFmpeg/ffprobe, Chromium và font DejaVu Sans. Các host thiếu gói hệ thống cần bổ sung qua cấu hình Codex Cloud package của workspace. [Phiên bản đã dùng](ENVIRONMENT.md)
- Cho phép kết nối GitHub và CDN của GitHub Release, registry npm/PyPI và Hugging Face cùng CDN của các model. Serena tải TypeScript language server khi truy vấn lần đầu.
- Thiết lập quyền GitHub, web search và dịch vụ xuất ngoài nếu công đoạn cần. Giữ API key, OAuth, token và `.env` trong secret store riêng của Cloud.
- Với tập mới, đọc [AGENTS.md](AGENTS.md) và mở skill của công đoạn đang làm. Tra Asset Registry trước khi thay giọng hoặc model. Quy trình duyệt kịch bản, giọng và hình áp dụng trước khi render.

## Tiếp tục một tập đã lưu

Tập thủy điện tích năng có bản dựng Quốc Tuấn và timeline đã duyệt. `--verify` kiểm tra kịch bản và checksum đầu vào. Khi người dùng yêu cầu xuất lại, `node agent/episodes/pumped-storage/render-approved.mjs --render` dùng các đoạn đã khớp đầu vào và xuất MP4 vào `out/`. Với tập khác, dùng pipeline `npm run agent` hoặc composition của tập theo [quy trình sản xuất](docs/production-workflow.md).

Các đường dẫn demo cũ còn thiếu media được liệt kê trong [manifest](cloud/media-assets.json). Khôi phục WAV gốc từ nguồn của tập nếu cần dựng lại đúng bản đã duyệt.
