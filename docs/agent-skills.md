# Agent Skills bổ sung

Các Skill chuyên môn được cài theo phạm vi dự án bằng chế độ `copy`; không cài global và không cài toàn bộ Skill từ các repository nguồn. Bản sao sinh ra trong `.agents/skills` không được commit, còn nguồn, commit và hash được khóa trong `skills-lock.json`. Thông tin kiểm duyệt máy đọc được nằm tại `agent/skills-manifest.json`.

| Skill dùng trong dự án | Nguồn và commit đã kiểm tra | Phiên bản | License | Phạm vi |
| --- | --- | --- | --- | --- |
| `social` (tên upstream của yêu cầu `social-content`) | `coreyhaines31/marketingskills` @ `1f837447b20bb6f0e72d87b80ece1c221c362c7d` | 2.5.2 | MIT | Hook, nhịp kể, video ngắn |
| `scientific-critical-thinking` | `K-Dense-AI/scientific-agent-skills` @ `ec59a29a03d5c40f73ab40878df04860bc00e876` | 1.5 | MIT | Đánh giá bằng chứng và tuyên bố kỹ thuật |
| `anatomy` | `wheresryan22/anatomy` @ `1482e8469b0a9e0d8cc18ea2740a01423d29ae80` | upstream không khai báo | MIT | Minh họa kỹ thuật có chiều sâu/mặt cắt |
| `blender-modeler` | `arjun988/blender-skills` @ `7b6c2b12b00c9774d4e504f785db32ce9761f250` | 1.0.0 | MIT | Dựng mô hình thiết bị điện 3D trong Blender |
| `blender-materials` (upstream `materials`) | `arjun988/blender-skills` @ `7b6c2b12b00c9774d4e504f785db32ce9761f250` | 1.0.0 | MIT | Vật liệu PBR: kim loại, sứ, kính, dầu |
| `blender-lighting` (upstream `lighting`) | `arjun988/blender-skills` @ `7b6c2b12b00c9774d4e504f785db32ce9761f250` | 1.0.0 | MIT | Ánh sáng và bóng đổ |
| `blender-camera` (upstream `camera-cinematography`) | `arjun988/blender-skills` @ `7b6c2b12b00c9774d4e504f785db32ce9761f250` | 1.0.0 | MIT | Góc quay điện ảnh, chuyển động camera |
| `blender-animation` (upstream `animation`) | `arjun988/blender-skills` @ `7b6c2b12b00c9774d4e504f785db32ce9761f250` | 1.0.0 | MIT | Chuyển động cơ khí, tháo lắp, mặt cắt |
| `threejs-react-three-fiber` | `CloudAI-X/threejs-skills` @ `0e181866f095b5f06d005133876e926515390d95` | upstream không khai báo | MIT | Dựng 3D trực tiếp trong React/Remotion |
| `threejs-postprocessing` | `CloudAI-X/threejs-skills` @ `0e181866f095b5f06d005133876e926515390d95` | upstream không khai báo | MIT | Bloom, DOF, hiệu ứng ánh sáng |

Đã xem `SKILL.md`, license, cây scripts và phụ thuộc của các Skill được chọn. Các Skill Blender/Three.js ở trên chỉ gồm tài liệu/references, không có script chạy kèm trong thư mục được chọn. Anatomy có kit và script tùy chọn; pipeline không tự chạy publisher, WebGL, script kiểm thử của upstream hay cài thêm dependency. Tính năng sơ đồ tùy chọn qua OpenRouter của nguồn scientific cũng không được bật vì có thể phát sinh dịch vụ ngoài/chi phí. Skill Blender viết theo hướng thực thi qua Blender MCP; repo chưa nối MCP đó, nên hiện dùng làm hướng dẫn dựng hình, không tự chạy Blender.

Content Director gọi `agent/skill-router.mjs`: video ngắn dùng `social`, mọi chủ đề kỹ thuật dùng `scientific-critical-thinking`, và chỉ thêm `anatomy` khi chủ đề thiết bị/cấu tạo cần chiều sâu. Chủ đề/visual mode 3D thêm `threejs-react-three-fiber` và `threejs-postprocessing`; chỉ khi nêu rõ Blender mới thêm năm Skill `blender-*`. Anatomy chỉ hướng dẫn bố cục; Remotion vẫn dựng video. Cấu tạo, kích thước và chuyển động của thiết bị điện thật bị khóa cho đến khi có tài liệu kỹ thuật được chấp thuận.

Khôi phục trong Codex Cloud hoặc local từ lockfile:

```bash
npx --yes skills@latest experimental_install --frozen-lockfile --agent codex
```

Kiểm tra riêng bộ định tuyến mới:

```bash
npm run agent:skills:test
```
