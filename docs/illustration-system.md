# Phương pháp dựng hình dùng chung

Phong cách mặc định là **HVL Reference-Driven Progressive Engineering Style**. Dùng Three.js và React Three Fiber cho mô hình kỹ thuật, SVG cho sơ đồ và Remotion để điều khiển timeline. Mọi animation phụ thuộc frame/fps. Tra `src/illustration/index.ts`, các module 3D và Asset Registry trước khi tạo component. [Quy trình dựng 3D](visual-direction.md#quy-trình-dựng-3d-theo-tài-liệu-tham-chiếu)

## Nguồn và phạm vi trích xuất

Mẫu người dùng cung cấp: `HIGH_VOLTAGE_LIFE_SF6_Remotion_V2.zip`, SHA-256 `8a38396de363d3096ad7fc8e20762fec465143665fe2e8afbd55386c184ae7a2`. Ba file gốc giữ tại `src/examples/sf6-v2/{breakerSvg.mjs,breakerSvg.d.mts,SF6BreakerScene.tsx}`. Composition tham chiếu `HVL-SF6-V2-REFERENCE`, 540 frame; chỉ đăng ký, không render. ZIP không có license riêng; ghi nhận đây là mã người dùng cung cấp cho dự án, không tự gán giấy phép upstream.

V2 sinh một chuỗi SVG hoàn chỉnh theo frame. Giữ bản đó làm ví dụ lịch sử, không dùng chuỗi SVG nguyên cảnh làm kiến trúc cho mọi chủ đề. Trích xuất bảng gradient kim loại/sứ/đồng vào tokens, smoothstep thành motion helper, và cực máy cắt thành React component `BreakerPole.tsx`. Hạt năng lượng, mây/cây/nhà/máy biến áp tái sử dụng component dự án đã có, không chép thành bản thứ hai. `EnergyWire` và easing camera được tách từ scene `PowerJourney` hiện có; scene này đã chuyển sang import thư viện dùng chung.

## Thư viện

| Nhóm | Dùng lại |
| --- | --- |
| Style | `illustrationTokens`: màu thương hiệu, màu tự nhiên/vật liệu, gradient ramps, stroke, hệ số chiều sâu; `MaterialSurface`: gradient, highlight, shadow với SVG ID riêng từng instance |
| Scene/layer | `IllustrationScene`: background → midground → foreground → technical overlay → labels → subtitles; `ParallaxLayer`: chuyển camera theo độ sâu |
| Motion | `motionProgress`, `smoothStep`, `loopPhase`, `bob`: thời gian frame/giây tường minh, seek được và không phụ thuộc thứ tự render |
| Transition | `SceneReveal`: dissolve hoặc wipe, overlap quanh ranh giới lời thoại; giữ scene cũ dưới scene mới; overlap không tự đổi timestamp audio |
| Điện | `EnergyWire`: dây và hạt cùng hình học, chiều/độ võng/trạng thái mang điện; `CurrentFlow`, `ContactSwitch`, `Arc` |
| Môi trường | `Cloud`, `Tree`, `Smoke`; chỉ bật khói ở nguồn khói có cơ sở |
| Đối tượng đã có | `PowerPlant`, `Transformer`, `GridTower`, `House`, `BirdIllustration`, `TransmissionPole` |
| Vật liệu và chi tiết 3D | `engineeringMaterials`, `Bevel`, `EngineeringLighting`, `surfaceTexture` trong `engineering-look.tsx` |
| Tuyến nối và camera 3D | `engineeringRoute`, `residentialWireColors`, `engineeringCameraMove` trong `engineering-layout.ts` |
| Mặt cắt và lộ dần | `ContactCutaway` cho tiếp điểm nguyên lý, `SceneReveal` cho chuyển cảnh và `DynamicOpeningSequence` cho nhịp mở đầu theo frame |
| Nhãn và nhận diện | `TechnicalAnnotations`, `DeviceLabel`, `ActionLabel`, `TrackingSticker`, `SmartKeyword`, `AnimatedMicroIcon`, `Watermark`. Video mới bỏ karaoke |

`ContactSwitch` là biểu tượng nguyên lý, `Arc` là hiệu ứng minh họa có cửa sổ active do caller quyết định. Không coi chúng là mô phỏng hồ quang/SF6 hoặc cấu tạo hãng. Hạt vàng biểu diễn truyền năng lượng quy ước, không phải electron chạy một chiều trong AC; khi ngắt phải dừng/ẩn dòng phù hợp trạng thái. Timeline SF6 v2 dài nhiều giây chỉ nhằm giải thích, không dùng như thời gian cắt thật. `BirdIllustration` hiện mới có bob; nếu chủ đề cần bay, bổ sung chuyển động cánh/quỹ đạo vào component đó, không khẳng định đã có tính năng bay hoàn chỉnh.

## Quy trình dùng cho chủ đề tiếp theo

1. Đọc `agent/visual-defaults.json`, hồ sơ nguồn và storyboard. Với mỗi hành động, xác định chi tiết, trạng thái trước/sau và vị trí người xem cần nhìn.
2. Tra [Asset Registry](../agent/optimizer/asset-registry.json) và các module có sẵn. Với cụm cần mô phỏng, truyền props trạng thái và đặt pivot/điểm neo ở vị trí vật lý. Chỉ bổ sung chi tiết còn thiếu.
3. Xếp tiền cảnh, trung cảnh và hậu cảnh trong cùng hệ tọa độ. Dùng `IllustrationScene` và `ParallaxLayer` khi cần diễn giải bằng SVG nhiều lớp. Camera theo đối tượng và có mốc quay về toàn cảnh.
4. Lấy frame từ WAV cuối. Cập nhật cơ cấu, dây/ống và trạng thái tuyến theo cùng mốc. Với sơ đồ SVG, `EnergyWire` giữ hạt bám dây theo cấu hình của cảnh. Chỉ chạy hiệu ứng khi trạng thái điện tương ứng đã được xác minh.
5. Nối cảnh theo diễn biến. Đặt nhãn chọn lọc ngoài world camera và dùng điểm chiếu theo frame để bám vật thể. Đưa bộ phận trở về vị trí sau khi bóc tách.
6. Kiểm tra component, khóa mốc hành động theo WAV và dùng Direct Render sau khi được duyệt.

Ví dụ có JSX hoàn chỉnh: `src/examples/ReusableIllustrationExample.tsx` (không đăng ký preview). Cách import:

```tsx
import {IllustrationScene, ParallaxLayer, EnergyWire, Transformer, motionProgress} from '../illustration';
```

`agent/storyboard.mjs` đã đính đường dẫn hệ thống và ví dụ vào `visualDirection.illustrationSystem`. Đây là thư viện để Agent lắp và animate scene cho mỗi chủ đề; chưa phải engine tự suy ra hình học chính xác từ một câu nhập. Các cấu tạo thiết bị thật vẫn cần tài liệu kỹ thuật.

Lượt tích hợp này chỉ typecheck, kiểm tra cú pháp/manifest, xác minh nguồn và hàm SVG bằng code. Không cài lại package/model, không tạo preview, không render ảnh/video mới.

## Chọn renderer theo phân cảnh

- Visual Director chọn SVG cho sơ đồ điện và tín hiệu, hoặc SVG nhiều lớp với `ParallaxLayer` cho bối cảnh có chiều sâu.
- Khi câu thuyết minh về máy cắt mô tả tách tiếp điểm và cần thấy mặt cắt, khoảng hở hay chuyển động theo trục, storyboard chọn `ContactCutaway`. Đây là mô hình nguyên lý có nhãn minh họa. Chỉ dựng hình học thiết bị cụ thể khi có tài liệu kỹ thuật. Component nhận tiến độ chuyển động và góc nhìn từ frame của Remotion. Pipeline chọn SwiftShader cho các video có cảnh này.
- Auto Footage Director tiếp tục chọn clip thực tế theo câu, giấy phép và vùng hiển thị an toàn. Footage có vai trò bổ trợ cho hoạt cảnh.
- Dùng CSS và SVG cho vật liệu, bóng và gradient tĩnh. Chỉ cân nhắc Lottie khi có asset 2D tái sử dụng. Chỉ thêm GSAP hoặc Anime.js khi có timeline vector cụ thể cần khả năng vượt quá các helper hiện có, với thời gian seek lấy từ frame / fps.
