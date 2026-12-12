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
- Trình duyệt nội dung theo yêu cầu của tập. Khi bộ duyệt được yêu cầu cùng lượt, xuất kịch bản, giọng và ảnh cùng nhau. Căn chuyển động, camera, nhãn chọn lọc và CTA theo WAV Quốc Tuấn. Duyệt ảnh đại diện trước khi xuất MP4, trừ khi người dùng yêu cầu bỏ bước này sau khi duyệt kịch bản.
- Với mỗi chủ đề mới, tự áp dụng **HVL Continuous Question-Driven Storytelling** theo [MASTER PROMPT](MASTER_PROMPT.md) và [quy tắc kể chuyện](agent/video/story-policy.json). Mở bằng tình huống đang diễn ra. Mỗi câu hoặc cụm hành động có một phản ứng hình tương ứng, được căn theo WAV. Đặt câu hỏi từ kết quả vừa thấy, đưa thiết bị mới vào đúng cụm lời và mở góc để người xem quan sát. Xem [phân tích audio tham chiếu](docs/audio-reference-storytelling.md) khi cần xây nhịp kể và chuyển ý.
- Áp dụng preset [HVL Production Master V5.0](agent/video/production-master-v5.json). Ưu tiên một hành động chính, giữ góc để quan sát kết quả và bố cục 3D dọc toàn màn hình. Để nhịp giải thích quyết định thời lượng. Dùng **HVL Reference-Driven Progressive Engineering Style** mặc định. Bản [Hệ thống điện trong nhà](agent/episodes/home-power/approved-reference-v2.json) là mẫu về tổ chức mô hình, tuyến kết nối, camera và nhịp hình. Bản [quả cầu cảnh báo](agent/episodes/aviation-marker/approved-engineering-v2.json) tiếp tục là tham chiếu cách diễn xuất của preset giọng.

- Dựng Progressive 3D Scene Building. Chỉ bổ sung thiết bị khi lời thoại đưa ra giải pháp. Dùng [Facebook Ready HQ](agent/video/facebook-ready-hq-v5.json) và master stereo trước bước duyệt. Quốc Tuấn cố định ở 1,05× so với bản gốc, không cộng dồn qua từng tập.

- Dựng hình theo **Stylized Realistic 3D Engineering** và dùng **Stylized NPR Technical Explainer** khi mặt cắt hoặc cơ cấu cần dễ đọc hơn. Trước khi viết code, đối chiếu ảnh thật, catalogue và bản vẽ theo đúng biến thể thiết bị. Tra Asset Registry rồi ghi kế hoạch mô hình, điểm nối, chuyển động và camera trong storyboard. Dùng [quy trình dựng 3D](docs/visual-direction.md#quy-trình-dựng-3d-theo-tài-liệu-tham-chiếu) và [checklist kỹ thuật](docs/production-workflow.md#kiểm-tra-trước-khi-duyệt-render) trước khi duyệt render.
- **Continuous Visual Motion** đến khung hình cuối, kể cả tổng kết và CTA. Giữ chuyển động có chủ đích ở thiết bị, hiện tượng, camera hoặc môi trường. Với góc máy cố định, duy trì chuyển động chủ thể. Rà toàn timeline và riêng 15 giây cuối bằng kiểm tra hình gần như bất động của V5.0, sau đó xác minh các khoảng bị đánh dấu trước khi bàn giao.
- **Hybrid 3D + Real Footage Support** dùng ảnh hoặc video thật có quyền tái sử dụng, đặt trong khung phụ cạnh bộ phận 3D đang được nhắc tới. Chỉ chèn khi ảnh giúp đối chiếu hình dáng, cấu tạo hoặc vị trí lắp. Giữ rõ chủ thể, nhãn chính, CTA và chuyển động chính. Ảnh tĩnh chuyển động nhẹ, footage tắt tiếng và hiển thị ghi công theo nguồn.

- **Dynamic Opening Sequence** bắt đầu chuyển động có ý nghĩa ngay khung đầu. Trong 10 giây đầu, đặt một diễn biến mới khoảng mỗi 1–2 giây theo WAV, phối hợp hành động chủ thể, camera có đích và lớp môi trường. Rà toàn đoạn mở trước khi xuất.
- Video mới dùng chữ chọn lọc và bỏ karaoke caption. Giữ timestamp lời đọc để điều khiển hình, nhãn, icon, âm thanh và CTA. Các bản cũ giữ tài nguyên và khả năng render theo hồ sơ đã duyệt.
- **Smart Visual Annotations** là mặc định cho tập mới. Gắn nhãn tên, hành động và thông số đã kiểm chứng vào đúng đối tượng và mốc WAV; nhãn hành động chờ mô hình đổi trạng thái. Giữ khoảng 1–3 nhãn dễ đọc, tránh các lớp chữ khác, giao diện mạng xã hội và phần cấu tạo đang giải thích. Dùng [preset](agent/video/technical-annotations.json) và [hướng dẫn tích hợp](docs/production-workflow.md#nhãn-kỹ-thuật-động).

Voiceover-First là bước kiểm tra bắt buộc. Hoàn thiện và khóa WAV trước khi tính mốc cảnh, camera, sticker hoặc animation. Cấm chèn khoảng trống theo thời lượng định trước. Dùng Quality Gate âm thanh trước render và trước Drive theo [quy trình Voiceover-First](docs/production-workflow.md#voiceover-first-và-quality-gate).

## HVL Direct Render Protocol

- Khi hình, voiceover và timeline đã được duyệt và người dùng nói “Duyệt, render” hoặc yêu cầu tương đương, vào FINAL RENDER MODE ngay.
- Đối chiếu phiên bản kịch bản với hình, voiceover và timeline đã duyệt. Khi kịch bản được sửa, gửi bản sửa để duyệt và căn lại các phần bị ảnh hưởng trước khi xuất phiên bản mới.
- Dùng lệnh render có sẵn với đúng composition, voiceover, timeline, tài nguyên và cấu hình đã duyệt. Giữ nguyên nội dung, camera và animation. Bỏ qua các bước nghiên cứu, phân tích kịch bản, tạo storyboard, keyframe, giọng, mô hình và preview. Chỉ đọc tệp cần thiết và dùng thư viện đã cài.
- Giới hạn log ở tiến độ và lỗi. Chờ tiến trình hoàn thành với ít lần kiểm tra. Nếu lỗi, xử lý đúng nguyên nhân trực tiếp và thử lại tự động tối đa hai lần.
- Với V5.0, chạy `node agent/video/render-facebook.mjs <episode> --approved-review=<sha256>` và dùng đúng bản phối đã duyệt. Xuất MP4 vào thư mục đầu ra hiện có. Dùng ffprobe hoặc công cụ tương đương để xác nhận thời lượng, độ phân giải, FPS và các stream hình, tiếng. Chỉ kiểm tra chuyên sâu khi có dấu hiệu lỗi. Báo trạng thái, tên tệp, thời lượng, dung lượng và liên kết tải MP4.
- Sau khi MP4 đạt kiểm tra, bàn giao bộ thành phẩm riêng tư dưới `My Drive/HIGH VOLTAGE LIFE/` theo `postRenderDelivery` của [HVL Production Master V5.0](agent/video/production-master-v5.json). Dùng thư mục `STT - Tên chủ đề` và giữ nguyên thư mục đó khi sửa. Chỉ lưu `Video.mp4`, `Anh-bia.jpg` và `Caption-va-hashtag.txt`. Dùng lại MP4 đã đạt và theo [quy trình bàn giao](docs/production-workflow.md#bàn-giao-thành-phẩm-lên-google-drive) để xác minh, gửi liên kết và xử lý MP4 cũ.
