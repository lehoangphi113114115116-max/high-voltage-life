# Mặc định sản xuất HIGH VOLTAGE LIFE

Phong cách chính thức: **HVL Reference-Driven Progressive Engineering Style**. Dùng Remotion + React + Three.js và SVG và thư viện component hiện có. Tách mây, cây, chim, nhà máy, máy biến áp, cột điện và các phần thiết bị thành đối tượng có thể chuyển động độc lập; chỉ bổ sung component còn thiếu khi sản xuất chủ đề cần chúng. Không ghép cả cảnh thành ảnh tĩnh. Bầu trời xanh, cây xanh, màu động vật và vật liệu thiết bị theo thực tế; giữ nhận diện HIGH VOLTAGE LIFE trên logo và nhãn.

Chọn hành động theo lời thoại và trạng thái vật lý: chim bay, vỗ cánh, đáp xuống dây; mây trôi; khói bốc và tan ở nguồn khói phù hợp (không mặc định gán khói cho thiết bị điện); thiết bị thay đổi trạng thái có căn cứ; chỉ dấu dòng điện trên tuyến kín có tải theo nguyên lý AC hoặc DC. Tạo chiều sâu qua background/midground/foreground, phối cảnh nhất quán và parallax theo lớp. Camera không thay thế hoạt cảnh đối tượng. Số cảnh và chuyển cảnh theo diễn biến câu chuyện, ít cảnh có trọng tâm, không có con số cố định. Công thức, sơ đồ, nhãn chỉ xuất hiện đúng lúc cần giải thích. Mỗi video mới có ít nhất một cảnh Three.js 3D phù hợp và có căn cứ. Dùng bản [điện trong nhà](../agent/episodes/home-power/approved-reference-v2.json) làm mẫu về tuyến nối, bố trí thiết bị và camera. Dùng footage khi giúp thấy thiết bị hoặc hiện tượng thật.

Ưu tiên Three.js và React Three Fiber cho thiết bị, lắp ráp và cơ cấu vận hành. Dùng SVG trong Remotion cho sơ đồ, công thức và biểu đồ. Hoạt cảnh đối tượng là trọng tâm, camera hỗ trợ quan sát. Ảnh và video tham chiếu trên màn hình chỉ xuất hiện khi giúp đối chiếu với mô hình. Giữ số cảnh gọn theo diễn biến lời thoại.

Phân biệt dây có điện áp, mạch kín có tải, nhánh bị ngắt, dòng sự cố và dòng rò. Khi cần minh họa dòng tải, dùng chỉ dấu nhỏ bám tuyến và thể hiện đúng đặc tính AC hoặc DC. Với tuyến có điện áp mà chưa có tải, dùng dấu hiệu điện áp. Khi nhánh ngắt, dừng hiệu ứng dòng tải phía sau tiếp điểm. Chỉ dùng `CurrentFlow` theo hướng nguồn–tải khi đang minh họa truyền năng lượng quy ước và ghi rõ ý nghĩa; dùng chuyển động đảo chiều khi đang minh họa dòng AC tức thời. Dùng pan/zoom/parallax nhẹ, chuyển cảnh mềm theo ý và animation thiết bị theo trạng thái; tránh slideshow chữ. Công thức/nhãn chỉ xuất hiện ngắn lúc cần giải thích.

Nguồn cấu hình `agent/visual-defaults.json` áp dụng cho mọi video tiếp theo. Sau bước nghiên cứu, trình gói kịch bản duyệt. Hình ảnh giải thích theo [chuỗi vấn đề, nguyên nhân, giải pháp và kết quả](engineering-storytelling.md).

Kể chuyện chủ yếu bằng hoạt cảnh đối tượng và minh họa kỹ thuật có chiều sâu. Chọn bố cục/phối cảnh/ánh sáng theo cảnh, giữ chuyển động tự nhiên. Dùng màu trời, cây, động vật và vật liệu thiết bị theo thực tế; logo, nhãn và nhận diện giữ bảng màu thương hiệu. Không nhuộm toàn cảnh bằng navy/xanh điện/vàng.

Storyboard chia theo diễn biến lời thoại và timestamp. Chọn pan, zoom, dolly, parallax và chuyển động đối tượng theo điểm cần chú ý. Đồng bộ nhãn, footage, công thức và phụ đề với câu đang đọc. Rà ảnh tĩnh toàn màn hình khoảng một giây trở lên. Một nhịp giữ ngắn có thể dùng để làm rõ điểm nhấn.

Dùng từ khóa, câu hỏi ngắn và nhãn thiết yếu. Không để tiêu đề lớn kéo dài toàn video. Chỉ dùng sơ đồ điện động, công thức và đồ thị khi cần làm rõ nguyên lý. Ưu tiên 2.5D cho bối cảnh/chiều sâu, 2D động cho logic; chọn cơ chế hoặc quan hệ không gian phù hợp nhất cho cảnh 3D bắt buộc. Tái sử dụng component hiện có và bảo đảm tính chính xác kỹ thuật.

Chỉ cân nhắc footage khi nội dung thực sự cần hình quay thực. Trước khi dùng, lưu URL nguồn, tác giả, giấy phép, URL điều khoản, yêu cầu ghi công và kết quả xác minh quyền trong manifest asset. Xem quyền sử dụng thương mại, sửa đổi và phân phối; không suy diễn quyền từ việc tải được file. Clip phải khớp bối cảnh, màu/ánh sáng và nhịp kể. Khi chưa xác minh quyền, dùng animation tự có; không mua footage hoặc dịch vụ ngoài nếu chưa được cho phép.

**HVL Continuous Question-Driven Storytelling** dẫn chuỗi đặt vấn đề, minh họa, bổ sung giải pháp và quan sát kết quả trước câu hỏi kế tiếp. Storyboard dùng timestamp của lời đọc, ưu tiên ngắt ở cuối câu hoặc mệnh đề dài. Composition chính đọc `visualDirection.shot` để chọn góc nhìn, hành động và chuyển cảnh trên cùng timeline với footage và nhãn chọn lọc. Tiêu đề lớn chỉ còn ở dữ liệu cũ.

Bộ dựng có hoạt cảnh chim đáp dây, sơ đồ hiệu điện thế, tiếp điểm minh họa và truyền tín hiệu 87L. Chủ đề chưa có minh họa riêng dùng đường dây khái niệm. Khi video cần mô tả thiết bị hoặc hiện tượng cụ thể hơn, chọn hình minh họa có căn cứ cho đề tài. Footage vẫn đi qua bộ chọn và khung inset hiện có. Kiểm tra hình và tiếng thực tế ở lần sản xuất tiếp theo trước khi báo đạt phong cách.

Video **“Ai giữ tần số 50 Hz?” V3.1** là chuẩn [HVL Production Master V4.0](production-master-v4.md). Đối chiếu bố cục dọc toàn khung, chiều sâu, vị trí chủ thể, ánh sáng, material, chuyển động có easing và nhịp giữ góc theo composition đã duyệt. Xây cảnh theo cơ chế của chủ đề mới.

## Quy trình dựng 3D theo tài liệu tham chiếu

1. **Lập hồ sơ trước khi dựng.** Đối chiếu ảnh thật, catalogue hãng, bản vẽ lắp và mặt cắt, sơ đồ nguyên lý, video vận hành nếu có. Ghi đúng mẫu hoặc biến thể, URL và vị trí chứng cứ (trang, hình hoặc timestamp). Xác định dáng, tỷ lệ, vật liệu, vị trí lắp, các đầu nối, bộ phận cần thấy và chuyển động có căn cứ. Khi tài liệu chưa đủ để dựng nội thất cơ khí theo model, dùng sơ đồ hoặc mặt cắt nguyên lý có ghi phạm vi minh họa. Đưa kết luận đối chiếu vào `visualReview` của hồ sơ nghiên cứu. [Technical Research](../agent/research/SKILL.md)
2. **Lập kế hoạch từ kịch bản và asset.** Kể theo vấn đề, hạn chế thấy được, bộ phận mới xuất hiện, kết nối, vận hành và quan sát kết quả. Trong storyboard, ghi bộ phận giữ lại, tái sử dụng hay cần dựng, mốc cụm lời, hành động, trạng thái trước/sau và điểm nhìn. Chọn asset theo cấu tạo và biến thể đã xác minh. Giữ những cụm đã xuất hiện khi còn tham gia hệ thống. [Asset Registry](../agent/optimizer/asset-registry.json) · [Thư viện dựng hình](illustration-system.md)
3. **Dựng thiết bị theo cụm.** Dùng Three.js và React Three Fiber. Với chi tiết cần hoạt động hoặc bóc tách, tách hình học theo chức năng và gắn trục xoay hoặc trượt, điểm neo, điểm nối và các trạng thái. Ưu tiên silhouette đúng, bo cạnh có tỷ lệ và chi tiết nhận diện như sứ, cánh tản nhiệt, đầu cực, mặt bích hoặc bulông. Tách kim loại, đồng, nhôm, sứ, nhựa, cao su, kính và bê tông qua màu, độ nhám và phản xạ. Dùng ánh sáng mềm, bóng và occlusion ở vùng tiếp xúc khi phù hợp. Có thể dùng cel-shading hoặc đường viền nhẹ để phân biệt bộ phận trong mặt cắt. Chỉ dùng Blender hoặc asset GLTF/GLB khi workflow hỗ trợ, có nguồn và quyền sử dụng rõ ràng.
4. **Giữ bố trí kỹ thuật dễ đọc.** Dây, ống và thanh truyền phải nối đúng đầu, giữ đúng hướng, khoảng hở và tỷ lệ ở cả trạng thái tĩnh lẫn chuyển động. Làm nổi bật cụm đang giải thích. Giảm độ nổi bật của chi tiết liên quan ít hoặc tạm ẩn có chủ đích. Với điện dân dụng, giữ L đỏ, N xanh dương và PE xanh lá sọc vàng như quy ước HVL. Với cao áp và hệ khác, dùng màu từ sơ đồ tham chiếu. Chỉ hiện dòng tải khi mạch kín có tải và phân biệt truyền năng lượng với chiều dòng AC tức thời.
5. **Dẫn mắt bằng camera và mặt cắt.** Đặt vị trí máy, đích nhìn và điểm kết thúc cho toàn cảnh, tracking theo tuyến, góc chéo hoặc góc chi tiết. Khi giải thích nội thất, định vị thiết bị trong hệ thống, làm nổi bật vùng cần xem, chọn bóc tách, mặt cắt hoặc vỏ bán trong, mô phỏng cơ cấu, lắp lại và mở góc để thấy vị trí cùng kết quả. Dùng chuyển cảnh theo nguyên nhân, đổi trạng thái và hệ quả. Giữ chuyển động phù hợp ngay cả khi camera đứng yên để người xem quan sát.
6. **Căn hình theo WAV cuối và kiểm tra.** Chuyển mốc cụm từ thành frame Remotion rồi điều khiển trạng thái cơ cấu, camera, tuyến truyền, nhãn và SFX từ cùng timeline. Khớp sự kiện vật lý với mô hình. Chỉ dấu chạy dọc tuyến có thể dẫn mắt sau sự kiện nhưng không diễn đạt tốc độ truyền thật. Kiểm tra 10 giây đầu, toàn bộ CTA, khung 9:16, tỷ lệ, khớp nối, xuyên hình, che khuất, độ rõ và ngày/phiên bản của nguồn. Hoàn tất gói duyệt theo yêu cầu của tập và vào Direct Render sau duyệt. [Checklist kỹ thuật](production-workflow.md#kiểm-tra-trước-khi-duyệt-render)

### Ví dụ lập kế hoạch cho máy cắt SF6

Siemens Energy liệt kê 3AP1 FG và 3AP1 FI trong cùng họ máy cắt live-tank với cách bố trí đế khác nhau. Khóa đúng biến thể trước khi dùng ảnh để dựng chân đế, cực, đầu nối và tủ. Catalogue trang 7–8 trình bày nguyên lý dập hồ quang và cụm truyền động của họ 3AP. Trang 12 cho hình tham chiếu 3AP1 FG. Hồ sơ của tập cần chỉ ra chi tiết nào được xác nhận cho biến thể đang dựng. [Trang sản phẩm 3AP](https://www.siemens-energy.com/global/en/home/products-services/product-offerings/circuit-breakers.html) · [Catalogue Siemens Energy](https://assets.siemens-energy.com/dam/fd8fd5af-f49f-4cba-ae3e-b0450085a404/HV-Circuit-Breakers-brochure-EN-pdf_Original%20file.pdf#page=12)

Trình tự minh họa gồm toàn cảnh trạm, câu hỏi đóng/cắt dòng lớn, bóc tách truyền động và tích năng, đóng ổn định, nhận Trip, mở tiếp điểm, hình thành hồ quang và giải thích dập hồ quang quanh điểm không theo nguyên lý bộ cắt đã xác minh. Lắp lại và mở góc về hệ thống. Tách sứ, buồng cắt, tiếp điểm, thanh truyền, lò xo và tủ thành các cụm có thể điều khiển khi tài liệu xác nhận. Chỉ mô phỏng chu trình định mức khi đúng biến thể và chu trình được tài liệu xác nhận. `ContactCutaway` hiện có dùng để giải thích nguyên lý tiếp điểm.

## Chuyển động theo lớp

Đối chiếu chuyển động theo lớp với **50 Hz V3.1**. Ở nhịp rotor, giữ góc để xem thay đổi tốc độ. Dòng nước và các hạt trên tuyến điện chuyển động ở lớp phụ. Ở hook, đồng hồ xuất hiện trong nhịp chờ rồi hiện số theo câu chốt.

Áp dụng nguyên tắc này cho từng chủ đề. Tạo điểm nhìn rõ, chia diễn biến theo lời đọc và đặt chuyển động nền, chủ thể, camera ở các nhịp độc lập. Cảnh giải thích có thể chuyển từ bối cảnh tới chi tiết, sau đó trở về toàn cảnh để thấy kết quả. Khi sơ đồ cần nhiều mốc, lần lượt vẽ từng mốc và làm sáng đúng phần đang giải thích. Giữ máy ổn định khi người xem cần đọc một quan hệ kỹ thuật.

`agent/visual-defaults.json` đặt nhịp chuyển động nền, tiền cảnh, góc máy và các mốc xuất hiện của sơ đồ cho pipeline chuẩn. Composition riêng dùng các chuyển động tương ứng với chủ thể và nguồn kỹ thuật. Hai hình ở hai thời điểm của một cảnh trọng tâm giúp người dùng xem trước diễn biến trong gói duyệt.

Khi chủ đề bắt đầu từ một hiện tượng đời thường và cần thấy cơ chế bên trong, tham khảo [cách viết hook và dựng cảnh cận/mặt cắt](reference-reel-1140807808496612.md#áp-dụng-vào-high-voltage-life). Ở đoạn giải thích chính, ghép từng cụm lời với trạng thái hoặc chuyển động người xem cần thấy.

## Mật độ và nhịp chuyển động

- **Chuyển động chính** giải thích trạng thái hoặc nguyên nhân. Cho thấy pít-tông dịch chuyển, rôto quay, cuộn dây sinh từ trường hoặc tuyến điện đổi trạng thái khi nội dung có căn cứ. **Chuyển động phụ** dẫn mắt tới điểm cần xem bằng nhãn, mũi tên, sóng hoặc hạt theo đúng vai trò. **Chuyển động môi trường** kéo dài nhịp bằng parallax, mây, ánh sáng hoặc độ trôi nền. Micro motion dùng biên độ nhỏ để các lớp có thể cùng tồn tại.
- **Controlled Cinematic Motion.** Mỗi nhịp có một chuyển động chính. Chọn một đường máy quay có điểm đi và điểm đến, easing êm rồi giữ góc đủ lâu. Dùng các lớp phụ ở biên độ thấp và cho quá trình vật lý tiếp diễn trong nhịp nghỉ.
- **Cảnh 3D** khai thác chiều sâu bằng cách bay vào hệ thống, xoay để hé lộ cấu tạo, chuyển từ vỏ ngoài vào mặt cắt, tách/lắp bộ phận hoặc bám theo đường truyền năng lượng đã kiểm chứng. Ưu tiên thay đổi hình học nhìn thấy được thay vì chỉ giữ một góc ngắm.
- **Lời đọc kích hoạt chuyển động.** Storyboard ghi lớp chính, phụ, nền, camera, hiệu ứng, cách nối cảnh và cụm kích hoạt mỗi thay đổi. Đặt mốc ở chỗ trạng thái đổi, đồng thời giữ đủ thời gian cho người xem quan sát kết quả. Lấy frame từ timestamp của WAV khi đã thu giọng. Thể hiện từng biến đổi trong composition thực tế.
- **Nối cảnh bằng hành động.** Giữ hoạt cảnh chạy qua nhịp nghỉ có chủ đích bằng chuyển động thiết bị, camera 3D hoặc hiệu ứng ăn khớp câu chuyện. Dùng J-Cut, L-Cut, match cut, biến đổi từ sơ đồ sang mô hình, camera qua vật thể hoặc bám theo đường điện khi giúp giữ mạch. Dùng nhịp mạnh trong hook, chậm đủ để hiểu đoạn giải thích, tăng động lực ở nguyên nhân/hậu quả và kết luận gọn vẫn có chuyển động nhẹ. Hạn chế nhãn đứng lâu và lặp cùng một thủ pháp liền nhiều đoạn.
- **Rà trước khi xuất.** Phát thử composition ở tốc độ thật và nghe từng câu dài. Xem cả đoạn giữa các ảnh duyệt để tìm khoảng đứng hình, cảnh 3D phẳng, chuyển động lặp hoặc hiệu ứng lấn nội dung. Kiểm tra hình vẫn có thay đổi khi tạm ẩn phụ đề. Chỉ thêm cue hoặc chuyển động nếu làm rõ trạng thái. Đoạn giữ góc để đọc kết quả được xem xét theo mục đích. Đối với MP4 đã xuất, phép dò khung đứng là tín hiệu để kiểm tra lại bằng mắt, vì sơ đồ và chuyển động vi mô có thể bị gắn cờ.

### Full-Frame Vertical 3D Composition

Dựng mô hình phủ khung 1080 × 1920, ưu tiên thiết bị tràn hình và ảnh có nội dung theo chiều sâu dọc. Phân bố tiền, trung và hậu cảnh trên đường chéo phối cảnh. Mục tiêu chủ thể và bối cảnh liên quan chiếm khoảng 75–90% vùng hình hữu dụng. Giới hạn không gian trống và đặt nhãn trong vùng an toàn. Kiểm tra bằng khung đại diện của từng họ bố cục.

## CTA nối với cảnh kết

Đưa câu nguyên văn từ [MASTER PROMPT](../MASTER_PROMPT.md) vào bản duyệt sau kết luận. Animation bám mốc của WAV. Hiện tên HIGH VOLTAGE LIFE khi vào câu, bình luận ở “comment” và Follow ở “1 follow”. Giữ đối tượng, môi trường và camera chuyển động phía sau lớp nhận diện, chừa vùng an toàn. Bản duyệt hình có thêm một ảnh CTA.

## Quy trình duyệt trước khi render

- `npm run agent -- --topic "<chủ đề>"` nghiên cứu rồi xuất `agent/runs/<chủ-đề>/script-*/script-review.md` với trạng thái `awaiting-script-approval`. Gói gồm ba hook đã chấm, phương án đề xuất, lời thoại đầy đủ, storyboard và checklist kỹ thuật. Gửi bản này rồi dừng chờ duyệt. Dùng `--script-file <kich-ban.txt>` để giữ nguyên lời thoại có sẵn hoặc `--plan-file <storyboard.json>` theo [cấu trúc kịch bản](../agent/script-plan.schema.json) để nhập bản do Agent soạn trong phiên hiện tại nếu CLI con không chạy được. Mỗi lần gửi bản chỉnh sửa lấy mã mới.
- Sau khi người dùng duyệt đúng phiên bản, chạy `npm run agent -- --topic "<chủ đề>" --approve-script <revision>`. Pipeline xác minh gói duyệt, hoàn thiện một WAV Quốc Tuấn, đo khoảng nghỉ vào `voice-pacing.json` rồi căn hình theo WAV và xuất ảnh trong `draft-*/frames/`. Thời gian lời và thời gian cắt hình được lưu riêng để có thể J-Cut, L-Cut hoặc nối chuyển động. Mở `draft-*/review.md` để đối chiếu cảnh đã dựng với hành động đã duyệt. Nếu bộ dựng chuẩn chưa có cảnh 3D theo kịch bản, triển khai composition Three.js phù hợp trước khi làm hình. Luồng chuẩn báo cảnh cần composition riêng trước khi tạo TTS. Với composition riêng, dùng lại ClosingCta và mốc từ WAV để xuất bộ ảnh duyệt.
- Gửi ảnh các cảnh chính để duyệt. Sau lời duyệt hình, dùng `npm run agent -- --topic "<chủ đề>" --approve <revision>` với mã từ `awaiting-approval`. Nếu người dùng đã duyệt kịch bản và yêu cầu bỏ bước xem ảnh, dùng `--approve-script <revision> --skip-review` với mã kịch bản. `--skip-review` đứng riêng bị từ chối.
- Composition riêng, Studio và CI cũng chỉ bắt đầu sản xuất sau khi người dùng duyệt kịch bản. MP4 sau duyệt nằm trong `out/`, kết quả QC nằm cùng gói dựng.

## Công thức trong video mặc định

`agent/formula-director.mjs` dò quan hệ vật lý trong câu thoại có bằng chứng
Technical Research. Danh mục `src/formula/catalog.json` chứa công thức, đơn vị,
phạm vi áp dụng và đường dẫn tham chiếu. Danh mục ban đầu có định luật Ôm,
tổn hao nhiệt trên điện trở và công suất một chiều không đổi.

Remotion dựng công thức bằng SVG và nhấn đại lượng theo mốc lời đọc.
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
