# HVL Stylized Technical 3D

Đây là lớp hình ảnh mặc định cho những cảnh được chọn dựng 3D trong tập mới, bổ sung cho Cinematic Engineering Animation. Không thay Production Master V4.0 hay preset V4.1 đang chạy, Continuous Question-Driven Storytelling, Progressive 3D Scene Building, Quốc Tuấn (1,05 lần chuẩn đã duyệt, không cộng dồn) hoặc Direct Render Protocol. Không áp lại lớp mới cho tập đã duyệt.

**Chọn theo cảnh, không theo chỉ tiêu.** Khi lập storyboard, chọn kỹ thuật đơn giản nhất mà vẫn làm rõ nhịp: 2D động cho sơ đồ/logic, 2.5D cho bối cảnh cần phân lớp, 3D cho quan hệ thật sự phụ thuộc vào không gian (ví dụ mặt cắt máy cắt hoặc chuyển động cơ cấu). Nếu không có cảnh nào hưởng lợi rõ, cả tập có thể dùng 2D/2.5D. Dùng mục `sceneSelection` trong [preset](../agent/video/stylized-technical-3d.json).

1. **Đối chiếu trước khi dựng.** Ghi nguồn chính hãng, bản vẽ/mặt cắt và ảnh có góc nhìn phù hợp. Chốt biến thể, trục, điểm gắn, tỷ lệ tương đối và bộ phận di chuyển. Ghi rõ phần lược bỏ. Nếu thiếu nguồn, dùng mô hình nguyên lý giới hạn ở phần đã kiểm chứng; không ghép nội thất của các biến thể hay dùng ảnh AI làm bằng chứng.
2. **Xây hình đọc được ở khung dọc.** Giữ dáng và các dấu hiệu nhận diện, rồi mới thêm bo cạnh, mặt bích, khớp, bulông hoặc các bề mặt gia công có ý nghĩa. Dùng PBR gọn với độ nhám phân biệt nhựa/sứ/kim loại; ánh sáng mềm và nền có tiền–trung–hậu cảnh. Tăng mật độ ở ngoại vi, giữ chủ thể và vùng karaoke sạch. Không dùng cụm hộp/trụ thô làm hình hoàn thiện nếu hình dáng thật đã biết.
3. **Tạo mô hình tái sử dụng.** Xem `src/technical-3d/index.ts`: stage theo kích thước Remotion, camera 3D, đèn/bóng, hình bo cạnh Drei và GLTFLoader qua `useGLTF` cho tài sản nội bộ. Dùng GLB hoặc glTF tự chứa tài nguyên trong repo; rà giấy phép, hướng trục, scale và tên node. Không tải decoder/asset từ CDN khi render. Nhóm riêng theo chức năng để tháo rời, xoay tại khớp đúng hoặc cho thấy phần trong; chỉ dùng hậu kỳ nhẹ nếu có ích cho khả năng đọc hình, kiểm tra headless trước, mặc định tắt. Không yêu cầu Blender, ray/path tracing hoặc WebGPU.
4. **Dựng theo lời đã duyệt.** Bắt đầu bằng toàn cảnh đủ rộng của hệ thống đơn giản. Sau câu hỏi, tại mốc giải pháp mới thêm đúng bộ phận đang giải thích; giữ kết quả đủ lâu để đặt câu hỏi kế tiếp. Chuyển camera bằng orbit/dolly có chủ đích, thể hiện chiều sâu rồi giữ góc. Dùng `useCurrentFrame()` và mốc frame tính từ WAV; không tích lũy delta theo thời gian thực.
5. **QC trước khi duyệt.** So ảnh chính diện và góc xiên với nguồn; kiểm tra tỷ lệ, dây/điểm gắn và quỹ đạo tại đầu/giữa/cuối chuyển động; phân biệt tiếp xúc lắp ghép dự kiến với xuyên hình. Rà near/far plane, viền 9:16, nhãn và khoảng trống cho phụ đề. Kiểm tra khung trước/sau mốc lộ bộ phận. Giảm draw call, chi tiết bóng hoặc tắt post trước khi tăng cấu hình render. Không render lại tập cũ để kiểm tra engine.

Mô hình mẫu quả cầu: vỏ tách hai phần, kẹp và đầu bu lông theo [catalogue Flight Light JX, tr. 1](https://flightlight.com/app/uploads/2024/04/Aerial-Marker-Balls-for-Power-Lines-Model-JX.pdf#page=1). Mô hình bỏ lỗ thoát nước, đệm và kích thước lắp; không phải xác nhận sản phẩm JX dùng được trên dây pha 500 kV. [Ảnh/tư liệu EVN](https://evn.com.vn/d/vi-VN/news/Ky-su-Le-Xuan-Trung-Nguoi-canh-luoi-dien-tren-dinh-Hoanh-Son-60-846-506234) chỉ xác nhận ví dụ quả cầu đặt trên dây chống sét ở một nhịp thực tế, không xác nhận hãng/model.

Kiểm tra engine riêng, không bật TTS, không dùng composition đã duyệt:

```bash
npm ci
npm run typecheck
npx remotion still src/technical-3d/check-scene.tsx HVL-Technical3D-Check /tmp/hvl-engine.png --frame=30 --gl=swangle --browser-executable=./scripts/chromium-3d.sh --overwrite
```
