# Mặc định sản xuất HIGH VOLTAGE LIFE

Phong cách chính thức: **Colorful Technical Animation**. Dùng Remotion + React + SVG và thư viện component hiện có. Tách mây, cây, chim, nhà máy, máy biến áp, cột điện và các phần thiết bị thành đối tượng có thể chuyển động độc lập; chỉ bổ sung component còn thiếu khi sản xuất chủ đề cần chúng. Không ghép cả cảnh thành ảnh tĩnh. Bầu trời xanh, cây xanh, màu động vật và vật liệu thiết bị theo thực tế; giữ nhận diện HIGH VOLTAGE LIFE trên logo/nhãn/karaoke.

Chọn hành động theo lời thoại và trạng thái vật lý: chim bay, vỗ cánh, đáp xuống dây; mây trôi; khói bốc và tan ở nguồn khói phù hợp (không mặc định gán khói cho thiết bị điện); thiết bị thay đổi trạng thái có căn cứ; hạt năng lượng di chuyển trên dây. Tạo chiều sâu qua background/midground/foreground, phối cảnh nhất quán và parallax theo lớp. Camera không thay thế hoạt cảnh đối tượng. Số cảnh và chuyển cảnh theo diễn biến câu chuyện, ít cảnh có trọng tâm, không có con số cố định. Công thức, sơ đồ, nhãn chỉ xuất hiện đúng lúc cần giải thích. Mỗi video mới có ít nhất một cảnh Three.js 3D phù hợp và có căn cứ. Minh họa code nhiều màu là mặc định. Dùng footage khi giúp thấy thiết bị hoặc hiện tượng thật.

Cập nhật: ưu tiên minh họa bằng SVG/code trong Remotion, sạch, đơn giản, dễ hiểu và màu sắc rõ ràng. Hoạt cảnh đối tượng là bắt buộc; camera chỉ bổ trợ. Footage/ảnh mẫu là tài nguyên tùy chọn, không phải phong cách chính. Giữ số cảnh gọn theo ý nghĩa lời thoại, không ấn định số cảnh chung cho mọi video.

Dây có điện dùng `CurrentFlow`: hạt vàng nhỏ chạy liên tục, hào quang nhẹ, đúng đường dây và hướng nguồn→tải đã khai báo. Hỗ trợ dây thẳng hoặc quadratic (control X ở trung điểm); nháy nhẹ đầu nối bằng `terminalPulse`. Đường hạt cần biến đổi cùng dây khi dây chuyển động. Khi cắt điện phải ẩn hoặc dừng hạt. Đây là biểu diễn truyền năng lượng quy ước; với AC không trình bày chuyển động một chiều của hạt như chiều dòng điện tức thời. Dùng pan/zoom/parallax nhẹ, chuyển cảnh mềm theo ý và animation thiết bị theo trạng thái; tránh slideshow chữ. Công thức/nhãn chỉ xuất hiện ngắn lúc cần giải thích.

Nguồn cấu hình `agent/visual-defaults.json` áp dụng cho mọi video tiếp theo. Mỗi video mới bắt đầu bằng gói kịch bản duyệt. Hình ảnh giải thích theo [chuỗi vấn đề, nguyên nhân, giải pháp và kết quả](engineering-storytelling.md).

Kể chuyện chủ yếu bằng hoạt cảnh đối tượng và minh họa kỹ thuật có chiều sâu. Chọn bố cục/phối cảnh/ánh sáng theo cảnh, giữ chuyển động tự nhiên. Dùng màu trời, cây, động vật và vật liệu thiết bị theo thực tế; logo, nhãn, karaoke và nhận diện giữ bảng màu thương hiệu. Không nhuộm toàn cảnh bằng navy/xanh điện/vàng.

Storyboard chia theo diễn biến lời thoại và timestamp. Chọn pan, zoom, dolly, parallax và chuyển động đối tượng theo điểm cần chú ý. Đồng bộ nhãn, footage, công thức và phụ đề với câu đang đọc. Rà ảnh tĩnh toàn màn hình khoảng một giây trở lên. Một nhịp giữ ngắn có thể dùng để làm rõ điểm nhấn.

Giảm chữ: karaoke, từ khóa và nhãn thiết yếu. Không để tiêu đề lớn kéo dài toàn video. Chỉ dùng sơ đồ điện động, công thức và đồ thị khi cần làm rõ nguyên lý. Ưu tiên 2.5D cho bối cảnh/chiều sâu, 2D động cho logic; chọn cơ chế hoặc quan hệ không gian phù hợp nhất cho cảnh 3D bắt buộc. Tái sử dụng component hiện có và bảo đảm tính chính xác kỹ thuật.

Chỉ cân nhắc footage khi nội dung thực sự cần hình quay thực. Trước khi dùng, lưu URL nguồn, tác giả, giấy phép, URL điều khoản, yêu cầu ghi công và kết quả xác minh quyền trong manifest asset. Xem quyền sử dụng thương mại, sửa đổi và phân phối; không suy diễn quyền từ việc tải được file. Clip phải khớp bối cảnh, màu/ánh sáng và nhịp kể. Khi chưa xác minh quyền, dùng animation tự có; không mua footage hoặc dịch vụ ngoài nếu chưa được cho phép.

**Chained Problem–Solution Storytelling** là cách kể mặc định trên nền Colorful Technical Animation. Storyboard dùng timestamp của lời đọc, ưu tiên ngắt ở cuối câu hoặc mệnh đề dài. Composition chính đọc `visualDirection.shot` để chọn góc nhìn, hành động và chuyển cảnh trên cùng timeline với footage và karaoke. Tiêu đề lớn chỉ còn ở dữ liệu cũ.

Bộ dựng có hoạt cảnh chim đáp dây, sơ đồ hiệu điện thế, tiếp điểm minh họa và truyền tín hiệu 87L. Chủ đề chưa có minh họa riêng dùng đường dây khái niệm. Khi video cần mô tả thiết bị hoặc hiện tượng cụ thể hơn, chọn hình minh họa có căn cứ cho đề tài. Footage vẫn đi qua bộ chọn và khung inset hiện có. Kiểm tra hình và tiếng thực tế ở lần sản xuất tiếp theo trước khi báo đạt phong cách.

Preview điện gió V2 đã được duyệt là mẫu chuẩn. Mã ở `src/compositions/WindPowerPreview.tsx`, composition `HVL-WIND-POWER-PREVIEW`, bản MP4 tham chiếu trong Cloud ở `out/hvl-wind-power-preview-v2.mp4`. Mã dựng, timeline karaoke và công cụ chuẩn bị WAV nằm trong Git. WAV và MP4 là đầu ra sinh tự động. Dùng mẫu để so sánh cách đặt điểm nhìn, ánh sáng, các lớp chuyển động, cú máy bám chủ thể và chuyển cảnh khớp hành động. Chọn diễn tiến hình ảnh mới cho mỗi chủ đề. Dùng footage có quyền sử dụng như một lớp bổ trợ khi nó làm rõ lời đọc.

## Chuyển động theo lớp

Dùng **Sét đánh xuống biển, bản 02** làm chuẩn về mức chuyển động. Người bơi quạt tay theo nhịp riêng. Sóng, gợn nước và mây chuyển động ở các lớp khác nhau. Góc máy hạ thấp khi cần thấy đường dòng điện dưới mặt nước. Nhãn hiện cùng câu giải thích, và đồng hồ thay đổi trạng thái đúng lúc lời đọc nói tới tiếng sấm mới.

Áp dụng nguyên tắc này cho từng chủ đề. Tạo điểm nhìn rõ, chia diễn biến theo lời đọc và đặt chuyển động nền, chủ thể, camera ở các nhịp độc lập. Cảnh giải thích có thể chuyển từ bối cảnh tới chi tiết, sau đó trở về toàn cảnh để thấy kết quả. Khi sơ đồ cần nhiều mốc, lần lượt vẽ từng mốc và làm sáng đúng phần đang giải thích. Giữ máy ổn định khi người xem cần đọc một quan hệ kỹ thuật.

`agent/visual-defaults.json` đặt nhịp chuyển động nền, tiền cảnh, góc máy và các mốc xuất hiện của sơ đồ cho pipeline chuẩn. Composition riêng dùng các chuyển động tương ứng với chủ thể và nguồn kỹ thuật. Hai hình ở hai thời điểm của một cảnh trọng tâm giúp người dùng xem trước diễn biến trong gói duyệt.

Khi chủ đề bắt đầu từ một hiện tượng đời thường và cần thấy cơ chế bên trong, tham khảo [cách viết hook và dựng cảnh cận/mặt cắt](reference-reel-1140807808496612.md#áp-dụng-vào-high-voltage-life). Ở đoạn giải thích chính, ghép từng cụm lời với trạng thái hoặc chuyển động người xem cần thấy.

## Mật độ và nhịp chuyển động

- **Chuyển động chính** giải thích trạng thái hoặc nguyên nhân. Cho thấy pít-tông dịch chuyển, rôto quay, cuộn dây sinh từ trường hoặc tuyến điện đổi trạng thái khi nội dung có căn cứ. **Chuyển động phụ** dẫn mắt tới điểm cần xem bằng nhãn, mũi tên, sóng hoặc hạt theo đúng vai trò. **Chuyển động môi trường** kéo dài nhịp bằng parallax, mây, ánh sáng hoặc độ trôi nền. Micro motion dùng biên độ nhỏ để các lớp có thể cùng tồn tại.
- **Camera** tiến/lùi, pan, tilt, orbit nhẹ hoặc bám đối tượng theo câu thoại. Dùng dịch chuyển nhẹ khi chủ thể ít đổi. Giữ góc có chủ đích khi đọc sơ đồ hoặc quan sát một biến đổi quan trọng. Chọn hướng và nhịp vừa đủ để chủ thể vẫn dễ theo dõi.
- **Cảnh 3D** khai thác chiều sâu bằng cách bay vào hệ thống, xoay để hé lộ cấu tạo, chuyển từ vỏ ngoài vào mặt cắt, tách/lắp bộ phận hoặc bám theo đường truyền năng lượng đã kiểm chứng. Ưu tiên thay đổi hình học nhìn thấy được thay vì chỉ giữ một góc ngắm.
- **Lời đọc kích hoạt chuyển động.** Storyboard ghi lớp chính, phụ, nền, camera, hiệu ứng, cách nối cảnh và cụm kích hoạt mỗi thay đổi. Mỗi câu dài hơn 3 giây có mốc đổi hình giữa câu và các mốc dự kiến cách nhau khoảng 2–3 giây. Lấy frame từ timestamp của WAV khi đã thu giọng. Thể hiện từng biến đổi trong composition thực tế.
- **Nối cảnh bằng hành động.** Giữ hoạt cảnh chạy qua nhịp nghỉ có chủ đích bằng chuyển động thiết bị, camera 3D hoặc hiệu ứng ăn khớp câu chuyện. Dùng J-Cut, L-Cut, match cut, biến đổi từ sơ đồ sang mô hình, camera qua vật thể hoặc bám theo đường điện khi giúp giữ mạch. Dùng nhịp mạnh trong hook, chậm đủ để hiểu đoạn giải thích, tăng động lực ở nguyên nhân/hậu quả và kết luận gọn vẫn có chuyển động nhẹ. Hạn chế nhãn đứng lâu và lặp cùng một thủ pháp liền nhiều đoạn.
- **Rà trước khi xuất.** Phát thử composition ở tốc độ thật và nghe từng câu dài. Xem cả đoạn giữa các ảnh duyệt để tìm khoảng đứng hình, cảnh 3D phẳng, chuyển động lặp hoặc hiệu ứng lấn nội dung. Kiểm tra hình vẫn có thay đổi khi tạm ẩn phụ đề. Bổ sung cue, chuyển động phụ hoặc camera vào đoạn chậm, rồi phát lại trước khi xuất. Đối với MP4 đã xuất, phép dò khung đứng là tín hiệu để kiểm tra lại bằng mắt, vì sơ đồ và chuyển động vi mô có thể bị gắn cờ.

## CTA nối với cảnh kết

Đưa câu nguyên văn từ [MASTER PROMPT](../MASTER_PROMPT.md) vào bản duyệt sau kết luận. Animation bám mốc của WAV. Hiện tên HIGH VOLTAGE LIFE khi vào câu, bình luận ở “comment” và Follow ở “1 follow”. Giữ đối tượng, môi trường và camera chuyển động phía sau lớp nhận diện, chừa vùng karaoke. Bản duyệt hình có thêm một ảnh CTA.

## Quy trình duyệt trước khi render

- `npm run agent -- --topic "<chủ đề>"` nghiên cứu rồi xuất `agent/runs/<chủ-đề>/script-*/script-review.md` với trạng thái `awaiting-script-approval`. Gói gồm ba hook đã chấm, phương án đề xuất, lời thoại đầy đủ, storyboard và checklist kỹ thuật. Gửi bản này rồi dừng chờ duyệt. Dùng `--script-file <kich-ban.txt>` để giữ nguyên lời thoại có sẵn hoặc `--plan-file <storyboard.json>` theo [cấu trúc kịch bản](../agent/script-plan.schema.json) để nhập bản do Agent soạn trong phiên hiện tại nếu CLI con không chạy được. Mỗi lần gửi bản chỉnh sửa lấy mã mới.
- Sau khi người dùng duyệt đúng phiên bản, chạy `npm run agent -- --topic "<chủ đề>" --approve-script <revision>`. Pipeline xác minh gói duyệt, hoàn thiện một WAV Adam B, đo khoảng nghỉ vào `voice-pacing.json` rồi căn hình theo WAV và xuất ảnh trong `draft-*/frames/`. Thời gian lời và thời gian cắt hình được lưu riêng để có thể J-Cut, L-Cut hoặc nối chuyển động. Mở `draft-*/review.md` để đối chiếu cảnh đã dựng với hành động đã duyệt. Nếu bộ dựng chuẩn chưa có cảnh 3D theo kịch bản, triển khai composition Three.js phù hợp trước khi làm hình. Luồng chuẩn báo cảnh cần composition riêng trước khi tạo TTS. Với composition riêng, dùng lại ClosingCta và mốc từ WAV để xuất bộ ảnh duyệt.
- Gửi ảnh các cảnh chính để duyệt. Sau lời duyệt hình, dùng `npm run agent -- --topic "<chủ đề>" --approve <revision>` với mã từ `awaiting-approval`. Nếu người dùng đã duyệt kịch bản và yêu cầu bỏ bước xem ảnh, dùng `--approve-script <revision> --skip-review` với mã kịch bản. `--skip-review` đứng riêng bị từ chối.
- Composition riêng, Studio và CI cũng chỉ bắt đầu sản xuất sau khi người dùng duyệt kịch bản. MP4 sau duyệt nằm trong `out/`, kết quả QC nằm cùng gói dựng.

## Công thức trong video mặc định

`agent/formula-director.mjs` dò quan hệ vật lý trong câu thoại có bằng chứng
Technical Research. Danh mục `src/formula/catalog.json` chứa công thức, đơn vị,
phạm vi áp dụng và đường dẫn tham chiếu. Danh mục ban đầu có định luật Ôm,
tổn hao nhiệt trên điện trở và công suất một chiều không đổi.

Remotion dựng công thức bằng SVG và nhấn đại lượng theo timestamp karaoke.
Mỗi video tối đa hai công thức, mỗi công thức tối đa 4,8 giây. Công thức dùng
vùng trống trên hoạt cảnh và được ưu tiên hơn inset ảnh thật trong cùng cảnh.
Khi thiếu nguồn, quan hệ chưa rõ hoặc không đủ thời lượng đọc, cảnh chỉ dùng
hoạt cảnh. Mở rộng danh mục bằng công thức đã kiểm chứng và quy tắc khớp
ngữ cảnh cụ thể.

## Mật độ và chiều sâu cho storyboard mới

Visual Director dùng `sceneDetail` trong `agent/visual-defaults.json`.
Bối cảnh 2.5D chọn lớp trung cảnh nhà máy, sân trạm hoặc cảnh quan theo câu
thoại, với mây và cây chuyển động độc lập và parallax theo lớp. Cảnh cận tăng
zoom quanh điểm nhìn chính. Chuyển cảnh chọn match cut khi cùng góc nhìn, mở
sơ đồ theo hướng khi cần làm rõ logic, hoặc hòa hình khi đổi nội dung. Thời
lượng hiệu ứng được giới hạn theo thời lượng cảnh thực tế.

Mặt cắt 3D nguyên lý hiện có dùng góc nhìn rộng hơn, độ phân giải bề mặt cao
hơn và ánh sáng viền để thấy rõ vỏ và tiếp điểm. Cấu tạo, số lượng bộ phận và
chuyển động kỹ thuật vẫn theo bằng chứng hay theo mẫu nguyên lý đã ghi rõ.
Với chủ đề mới cần thiết bị cụ thể, ưu tiên component có nguồn kỹ thuật hoặc
ảnh/footage có quyền sử dụng. Các bố cục thủ công vẫn chọn thiết lập theo
từng cảnh. Storyboard cũ thiếu `visualDirection.detail` tiếp tục đọc bằng đường dựng cũ.
