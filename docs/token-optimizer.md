# Token-Efficient Video Production Agent

Cập nhật 01/12/2026. Entrypoint hướng dẫn là [AGENTS.md](../AGENTS.md). Đọc [hvl-token-optimizer](../.agents/skills/hvl-token-optimizer/SKILL.md) theo công đoạn. Chi tiết sản xuất nằm trong [quy trình](production-workflow.md).

## Kiểm toán và lựa chọn

| Nguồn | Bản đã đọc | Cách áp dụng |
| --- | --- | --- |
| [Codex Token Discipline](https://github.com/Yice-AI/codex-token-discipline/tree/451325e5767477022d6b0c2ef6ed8d6caf60b8f5) | README, hai nhóm skill và luồng installer | Áp dụng truy xuất theo symbol, log ngắn và báo cáo theo số đo. Installer upstream thêm nhiều skill, sửa AGENTS và MCP ở thư mục cấu hình chung. |
| [RTK OSS 1.3.0](https://github.com/rtk-ai/rtk/releases/tag/v1.3.0) | README, `install.sh`, CLI và mã hook của bản `b3693b4` | Dùng binary Apache-2.0 bản OSS với checksum release. Wrapper có trạng thái riêng trong workspace và được gọi tường minh cho lệnh phù hợp. |
| [token-saviour](https://github.com/vagkaratzas/token-saviour/tree/8fe77b754c0a5e67eaf5ba5f374db95238d65b22) | README, skill và danh sách lệnh cài | Áp dụng đúng một công cụ cho mỗi lớp. Serena tra mã theo ngữ nghĩa, RTK lọc stdout, phần còn lại dùng skill nội bộ. |
| [break-ai-fix-loops](https://github.com/sickn33/agentic-awesome-skills/tree/9dc56ec0f7bfa736d80e78f53e0d31d7692c2808/skills/break-ai-fix-loops) | Skill, fingerprint helper và README của catalog | HVL ghi triệu chứng, bằng chứng và ngân sách 3 lượt trong checkpoint. Pipeline giữ lỗi gốc và dừng khi lệnh lỗi. |
| [skills_ai-agent-saving-tech](https://github.com/otnc/skills_ai-agent-saving-tech/tree/189dda743c3dd870e384753c47b72bc61c49616f) | README và skill Codex | Áp dụng hướng dẫn thường trực ngắn, load quy trình riêng theo nhu cầu và giữ phạm vi chỉnh sửa. |
| [Serena 2.1.0](https://github.com/oraios/serena/releases/tag/v2.1.0) | README, manifest, MCP entrypoint, context Codex, ngôn ngữ TypeScript | PyPI `serena-agent==2.1.0` trong venv riêng. Dùng truy vấn symbol và references qua stdio, chế độ đọc. |

Danh mục Remotion, Technical Research, Scientific Critical Thinking, anatomy, Tool Director và các cơ chế băm revision của dự án được tái sử dụng. Codex CLI `0.167.0-alpha.4` hiện báo chưa có plugin marketplace hoặc MCP đã cấu hình. Hồ sơ [TokenEconomizer](token-economizer.md) ghi phạm vi upstream đã kiểm thử. Micro-Skill, Tool Pruning và Failure-Loop Intervention của plugin vẫn đang ngoài cấu hình hiện hành. Ngân sách và dừng lặp ở đây là quy tắc repository, với log và điểm kiểm tra từ pipeline.

## Các lệnh đã nối vào repo

```bash
npm run optimizer:rtk -- git status --short
npm run optimizer:rtk -- rg 'export' src/illustration
npm run optimizer:rtk -- gain --project --format json
npm run optimizer:search -- symbol src/episodes/pumped-storage/hydro-model.tsx HydroModel
npm run optimizer:search -- references src/episodes/pumped-storage/hydro-model.tsx HydroModel

npm run optimizer -- assets
npm run optimizer -- assets hydro-quoc-tuan-v2
npm run optimizer -- check src/episodes/pumped-storage/episode.tsx agent/runs/optimizer-check
npm run optimizer -- report agent/runs/optimizer-check
npm run optimizer -- report agent/runs/optimizer-check /path/to/codex-events.jsonl
```

`HVL_OPTIMIZER_TOOLS` điều khiển gốc công cụ. Cloud hiện dùng `/workspace/tools/hvl-token-optimizer`, với RTK ở `bin/rtk` và Serena ở `serena/bin/serena`. [Cấu hình Serena](../.serena/project.yml) dùng TypeScript, đọc theo yêu cầu và loại trừ generated output. Log truy vấn nằm trong `serena-state/query.log`. Bộ gọi hỗ trợ tra cứu, tắt dashboard và onboarding. Các công cụ nằm trong workspace. Khi sang workspace khác, phục hồi phiên bản đã ghi ở trên trước khi dùng wrapper.

Asset Registry mở metadata khi liệt kê và chỉ đọc nội dung để băm mục được yêu cầu. Trạng thái `verified` đối chiếu với SHA đã khóa, `hashed` cung cấp SHA hiện tại của mã, `changed` hoặc `missing` cần kiểm tra trước khi dùng lại. WAV generated đã duyệt đi cùng timeline và SHA, còn tệp media lưu riêng tại workspace.

Pipeline kiểm tra TypeScript theo entrypoint trước still hoặc render, lưu toàn bộ stdout và stderr của TTS/Remotion vào từng run và ghi `optimizer-report.json`. `commands.jsonl` ghi lệnh pipeline, lỗi, still và render. Có thể thêm số lần sửa, lần gọi tool phía chat và tài sản tái sử dụng vào `optimizer-run.json` theo checkpoint của phiên. RTK gain là ước tính theo bộ lọc. Các trường token thiếu được ghi `null`.

## Kiểm tra trên Codex Cloud

- Serena TypeScript tìm được định nghĩa `HydroModel` và tham chiếu trong `episode.tsx`.
- 20 test đạt. TypeScript đạt cho entrypoint chính và composition thủy điện. Kiểm tra checksum WAV nguồn và MP4 đã bàn giao đạt.
- Asset Registry có 10 nhóm. Bước kiểm tra tạo 0 ảnh và 0 video.
- Đầu ra của cùng bộ test đo được 1.860 byte khi chạy thô và 113 byte qua RTK. `AGENTS.md` giảm từ 13.293 xuống 2.145 byte. Đây là số đo byte. Token toàn phiên cần telemetry riêng.
