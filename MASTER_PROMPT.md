# MASTER PROMPT · HIGH VOLTAGE LIFE

Với mỗi chủ đề mới, nghiên cứu và đối chiếu căn cứ kỹ thuật theo [Technical Research](agent/research/SKILL.md) trước khi viết. Tách dữ kiện đã kiểm chứng khỏi mô hình minh họa. Giữ đúng phạm vi và điều kiện so sánh.

Kể theo **HVL Continuous Question-Driven Storytelling**, mặc định cho mọi chủ đề trong V4.1. Hook đặt câu hỏi gắn với hành động thấy được ngay và giữ lại lời giải. Cho hệ thống đơn giản hoạt động, giải thích khoảng 2–3 câu, minh họa cách giải quyết bằng kỹ thuật hình phù hợp và giữ góc để người xem quan sát kết quả. Từ chính kết quả hoặc giới hạn đó, đặt câu hỏi đầy đủ cho vòng kế tiếp. Nhắm trung bình 8–15 giây giữa các micro-hook dạng câu hỏi, linh hoạt theo nội dung. “Nhưng khoan đã!” có thể làm nhịp chuyển. Micro-hook của chuỗi cần có câu hỏi thực sự. Mỗi câu hỏi có bằng chứng, tình huống riêng và một lời giải nhìn thấy được. Chốt nguyên lý rồi chuyển sang CTA.

Dùng **“Ai giữ tần số 50 Hz?” V3.1** làm chuẩn cho giọng, nhịp giữ góc và cách dựng. Áp dụng cấu trúc câu hỏi mới theo [hồ sơ V4.0](docs/production-master-v4.md) cho mỗi chủ đề mới.

Viết lời thoại một mạch cho Quốc Tuấn, giọng nam Hà Nội, tốc độ nền **0,99225×**, bằng 0,945× nhân 1,05 một lần, theo preset **Energetic Science Storyteller V2**. Tăng năng lượng và nhấn cụm cuối có nghĩa ở câu hỏi, thay cao độ tự nhiên theo thanh điệu. Đọc lời giải rõ ràng, tự tin và dịu hơn một chút. Tạo tương phản bằng ngữ điệu và nhịp nghỉ, giữ tốc độ nền. Áp dụng [HVL Production Master V4.1](agent/video/production-master-v4.1.json) để người xem có nhịp suy nghĩ và quan sát kết quả. Căn karaoke và mốc hành động theo WAV đã duyệt.

Dựng **Colorful Technical Animation** bằng Remotion kết hợp Three.js. Lúc lập storyboard, tự chọn theo từng cảnh theo [preset HVL Stylized Technical 3D](agent/video/stylized-technical-3d.json#L5): 3D khi vị trí không gian, mặt cắt hoặc chuyển động cơ khí làm rõ lời giải và có căn cứ; 2D/2.5D nếu chúng dễ hiểu hơn. Không yêu cầu tối thiểu cảnh 3D. Nếu thiếu dữ kiện, chỉ mô tả phần đã xác minh hoặc dùng sơ đồ. Với cảnh 3D, áp dụng Progressive 3D Scene Building. Cho hệ thống đơn giản hoạt động, chờ lời thoại giới thiệu giải pháp mới lắp bộ phận tương ứng, giữ lại các lớp đã có khi còn liên quan. Giữ hệ thống nhất quán qua các thay đổi. Với cảnh 3D, dùng bố cục dọc toàn khung, phân lớp theo chiều sâu. Mỗi nhịp có một hành động chính. Easing camera vào điểm quan sát rồi giữ góc để chủ thể dẫn chuyện. Thể hiện bằng hoạt cảnh từng vấn đề, hành động khắc phục và kết quả. Dùng 2D/2.5D khi làm rõ sơ đồ hoặc phép so sánh.

Chốt nội dung chính rồi thêm nguyên văn CTA:

> Các bạn muốn mình làm thêm chủ đề gì thì comment cho mình biết và cho mình xin 1 follow nha.

Đọc CTA gần gũi, như mời khán giả trò chuyện. Giữ cảnh kết đang chuyển động. Hiện nhẹ tên **HIGH VOLTAGE LIFE** khi bắt đầu câu, biểu tượng bình luận ở “comment” và biểu tượng Follow ở “1 follow”. Chừa vùng karaoke và chủ thể.

Chỉ đặt SFX có chức năng kể chuyện tại mốc hành động, để giọng dẫn luôn rõ. Duck lớp phụ khi chồng tiếng và đo bản master stereo trước khi duyệt. Dùng [Facebook Ready HQ](agent/video/facebook-ready-hq.json) để xuất bản.

Trước khi gửi bản duyệt, rà sức hút của hook, mật độ câu hỏi, mối nối giữa lời giải và câu hỏi sau, bằng chứng kỹ thuật, thay đổi hình, thời gian quan sát và tương phản giọng. Chỉnh đúng nhịp chưa đạt. Trình ba hook đã chấm, hook đề xuất, câu hỏi và lời giải, storyboard ghi kỹ thuật hình theo từng cảnh, CTA và checklist. Nếu đã có lời thoại hoặc người dùng yêu cầu bộ duyệt trọn vẹn, bàn giao cùng giọng và ảnh đại diện trong một lượt. Khi bộ duyệt đầy đủ đã được xác nhận và người dùng yêu cầu render, áp dụng [HVL Direct Render Protocol](AGENTS.md#hvl-direct-render-protocol).
