# Danh mục skill HIGH VOLTAGE LIFE

Setup khôi phục từng skill từ revision được khóa. SHA-256 của nội dung entrypoint nằm trong [skills manifest](cloud/skills.json). [AGENTS.md](AGENTS.md) chỉ dẫn mở skill theo công đoạn.

## Skill nội bộ

- [hvl-token-optimizer](.agents/skills/hvl-token-optimizer/SKILL.md) · giới hạn ngữ cảnh, RTK, Serena, checkpoint và chống vòng lặp.
- [hvl-video](agent/video/SKILL.md) · storytelling và sản xuất Remotion.
- [technical-research](agent/research/SKILL.md) · nguồn và kiểm chứng kỹ thuật.

## Skill upstream

**Remotion 4.0.543** tại revision `7e541aa4d7361dfaca0780a565a47307eb7bdfbb` của `remotion-dev/skills`.

- `remotion-best-practices`
- `remotion-captions`
- `remotion-create`
- `remotion-docs`
- `remotion-interactivity`
- `remotion-license`
- `remotion-maps`
- `remotion-markup`
- `remotion-multimedia`
- `remotion-render`
- `remotion-saas`
- `remotion-studio`
- `remotion-upgrade`

| Skill | Phiên bản | Nguồn và revision |
| --- | --- | --- |
| anatomy | khóa theo commit | [`wheresryan22/anatomy`](https://github.com/wheresryan22/anatomy/tree/1482e8469b0a9e0d8cc18ea2740a01423d29ae80) · `1482e8469b0a` |
| scientific-critical-thinking | 1.5 | [`K-Dense-AI/scientific-agent-skills`](https://github.com/K-Dense-AI/scientific-agent-skills/tree/ec59a29a03d5c40f73ab40878df04860bc00e876) · `ec59a29a03d5` |
| social | 2.5.2 | [`coreyhaines31/marketingskills`](https://github.com/coreyhaines31/marketingskills/tree/1f837447b20bb6f0e72d87b80ece1c221c362c7d) · `1f837447b20b` |

## Công cụ và skill của host

- Codex Token Discipline được áp dụng qua skill nội bộ. RTK OSS và Serena theo phiên bản trong [ENVIRONMENT.md](ENVIRONMENT.md).
- Quy tắc chọn tool, nạp skill theo nhu cầu và giới hạn vòng sửa lỗi được lưu trong repo. Bản chụp này vẫn chờ TokenEconomizer tương thích để kích hoạt plugin Tool Pruning, Micro-Skill và Failure-Loop Intervention. [Kiểm toán](docs/token-optimizer.md)
- Cloud Runtime, trình duyệt và các connector đi theo phiên Codex Cloud. Chúng cần được cấp từ môi trường được chọn.
