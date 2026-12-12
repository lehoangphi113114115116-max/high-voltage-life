# Quy trình sản xuất chi tiết

## Phạm vi dự án

Đây là dự án Remotion dùng React và TypeScript, chạy và render hoàn toàn trong Codex Cloud. Không phụ thuộc vào máy Windows cá nhân.

Đọc `PROJECT_STATUS.md` trước khi làm việc. Với mọi video mới, áp dụng [MASTER PROMPT](../MASTER_PROMPT.md) và [hướng dẫn HIGH VOLTAGE LIFE dành cho skill remotion-create](../agent/video/SKILL.md). Chỉ mở module liên quan đến nhiệm vụ hiện tại; không xây lại module đã đánh dấu hoàn thành.

Trước khi viết kịch bản kỹ thuật, áp dụng `agent/research/SKILL.md` và kiểm tra hỗ trợ tài liệu theo từng cảnh. Dùng chế độ `--research-only` để kiểm tra hồ sơ mà không chạy TTS hoặc render. Khi Codex CLI con không khởi tạo được nhưng phiên làm việc có web search, tự nghiên cứu trong phiên hiện tại, đối chiếu theo skill, tạo hồ sơ JSON theo schema kèm chủ đề và ngày truy cập nguồn, rồi truyền `--research-file` để pipeline dùng và lưu hồ sơ đó.

Phương pháp dựng hình chung: đọc `docs/illustration-system.md`; import component/token/motion/transition từ `src/illustration/index.ts`. Tái sử dụng trước khi bổ sung. `src/examples/sf6-v2` giữ mã Remotion V2 người dùng cung cấp và cực máy cắt đã tách thành React; đây là ví dụ nguyên lý, không giới hạn hệ dựng hình vào SF6. Ví dụ tổng quát: `src/examples/ReusableIllustrationExample.tsx`.

Chọn công cụ theo [Auto Tool & Repository Director](tool-director.md), `agent/tool-manifest.json` và `tool-plan.json` của lượt dựng. Với cảnh tự viết, ghi yêu cầu kỹ thuật cụ thể vào `toolRequirement` khi component hiện có thật sự thiếu. Kiểm tra ghi chú tích hợp và giấy phép trước khi thêm dependency.

Auto Footage Director: `agent/footage/director.mjs`, hướng dẫn `docs/auto-footage-director.md`. Pipeline đã nối tìm/license/tải/cắt/khung footage; ưu tiên SVG, chỉ thêm clip khớp câu và có safe slot. Layout mới phải khai báo reserved areas (thiết bị, sơ đồ và nhãn) và candidate rectangles. Kiểm tra contentMatch/clip thực tế và credits trong QC trước khi bàn giao; không coi metadata match là xác minh thị giác. Không dùng clip chưa xác minh license.

## Duyệt trước khi render mọi video mới

1. Nghiên cứu chủ đề rồi xác định vấn đề cốt lõi. Áp dụng [HVL Continuous Question-Driven Storytelling](engineering-storytelling.md). Mở bằng câu hỏi gắn với hành động. Sau khoảng 2–3 câu giải thích, cho thấy kết quả 3D rồi đặt câu hỏi đầy đủ từ kết quả hoặc giới hạn vừa thấy. Nhắm trung bình 8–15 giây giữa các micro-hook dạng câu hỏi, linh hoạt theo nội dung. Chốt hệ thống, kết luận rồi kết bằng CTA cố định trong MASTER PROMPT. Bắt đầu hành động và lời đọc ngay từ khung hình đầu tiên. Soạn và chấm ba phương án [High Retention Engineering Hook](engineering-storytelling.md#high-retention-engineering-hook).
2. Gửi ba hook đã chấm và phương án đề xuất kèm toàn bộ kịch bản, storyboard dự kiến có 3D, camera, kỹ thuật dựng, âm thanh, CTA và checklist. Dừng chờ người dùng duyệt kịch bản có hook đã chọn trước khi tạo giọng hoặc dựng ảnh. Đổi hook hoặc lời thoại thì gửi phiên bản mới để duyệt lại.
3. Sau khi kịch bản được duyệt, hoàn thiện một WAV Quốc Tuấn liền mạch trước khi dựng. Lấy mốc câu và cụm từ từ WAV để căn chuyển động, camera, mô phỏng 3D và nhãn kỹ thuật. Mặc định gửi ảnh đại diện từ composition của các cảnh chính để duyệt trước MP4. Người dùng có thể yêu cầu bỏ bước xem ảnh sau khi đã duyệt kịch bản.
4. Quy tắc áp dụng cả composition riêng, đường dẫn render trực tiếp, Studio và CI. Với pipeline chuẩn dùng mã phiên bản theo [quy trình duyệt](visual-direction.md#quy-trình-duyệt-trước-khi-render). Với composition riêng, lưu bản kịch bản đã duyệt cùng storyboard và ảnh theo phiên bản. Khi bộ hình, giọng và timeline khớp phiên bản đã duyệt và người dùng yêu cầu render, áp dụng [HVL Direct Render Protocol](../AGENTS.md#hvl-direct-render-protocol).

## Phong cách mặc định cho mọi video mới

Phong cách mặc định: **HVL Reference-Driven Progressive Engineering Style** với Remotion, React, SVG và Three.js, đối tượng riêng có thể animate độc lập, màu tự nhiên rõ ràng, nhiều lớp phối cảnh/parallax, camera mượt. Hành động phải phù hợp lời thoại: chim bay/đáp/vỗ cánh, mây trôi, khói bốc tan ở nơi thực sự có khói, thiết bị đổi trạng thái, chỉ dấu dòng điện đúng trạng thái và nguyên lý mạch. Không ghép toàn cảnh thành ảnh tĩnh rồi chỉ di chuyển camera hoặc thêm chữ. Tái sử dụng component; chỉ bổ sung phần thiếu. Mỗi tập mới có ít nhất một cảnh Three.js 3D có căn cứ. Dùng footage có quyền sử dụng khi giúp hiểu hiện tượng.

Đọc và áp dụng `agent/visual-defaults.json` và `docs/visual-direction.md` khi lập storyboard hoặc dựng video.

Dùng tập 50 Hz V3.1 để đối chiếu chuyển động chính, lớp phụ và nhịp giữ góc. Tách hành động chính, chuyển động bối cảnh và camera. Dựng hành động theo ba nhịp, cho thấy chủ thể trước, hé lộ diễn biến theo lời đọc rồi thể hiện kết quả. Chọn điểm nhìn rõ và giữ có chủ đích khi cần quan sát. Với cảnh trọng tâm, dùng hai khung hình ở hai nhịp khác nhau nếu cần để người dùng thấy thay đổi. Xem [chuyển động theo lớp](visual-direction.md#chuyển-động-theo-lớp).

Dùng [bản điện trong nhà đã duyệt](../agent/episodes/home-power/approved-reference-v2.json) làm mẫu hình ảnh và kể chuyện bằng hành động. Dùng [bản quả cầu cảnh báo](../agent/episodes/aviation-marker/approved-engineering-v2.json) làm tham chiếu preset giọng. V5.0 áp dụng Progressive 3D Scene Building, âm thanh chọn lọc và preset Facebook Ready HQ. Giữ mật độ hình có chủ đích, điểm nhìn chính rõ, chuyển động độc lập theo lớp, camera bám đối tượng và chuyển cảnh ăn khớp hình hoặc hành động. Mỗi nhịp có một diễn biến chính nhìn thấy được. Cho người xem quan sát hiệu quả trước khi mở vấn đề kế tiếp. Chọn bối cảnh, hành động và sơ đồ theo chủ đề mới.

Thuyết minh khoa học dùng Quốc Tuấn với preset `voice/config/energetic-science-storyteller-v2.json`. Voice Director chọn đường cao độ, cường độ, trường độ và điểm nhấn theo vai trò từng câu. Chỉ nhấn cuối khi cụm từ mang ý nghĩa. Thay cách kết giữa câu hỏi, cú bất ngờ, câu giải thích, lời giải và micro-hook. Giữ thanh điệu, từ điển phát âm và hơi thở. Lấy mốc từ WAV đã hoàn tất để nhấn ý chính. VieNeu v3 Turbo cung cấp giọng gốc, phần điều khiển ngữ điệu chạy cục bộ trên waveform.

Viết và đọc cả tập như một mạch kể, giữ một track xuyên các cảnh. Áp dụng Natural Pacing, Expressive Narration và Strategic Pauses. Theo [HVL Production Master V5.0](../agent/video/production-master-v5.json), tham khảo 150–300 ms giữa cụm, 350–600 ms giữa câu, 500–800 ms sau lời giải, 400–700 ms trước vấn đề mới và 500–800 ms sau phát hiện bất ngờ nếu phù hợp. Giữ hơi thở tự nhiên và đánh giá khoảng nghỉ theo ngữ nghĩa. Nghe hook, từ khóa, cao độ và nhịp trên WAV cuối trước khi dựng. Các mốc waveform dùng để nghe lại. Trong khoảng nghỉ có chủ đích, cho thiết bị, camera 3D, nhịp âm thanh hoặc hiệu ứng tiếp tục theo diễn biến. Dời chuyển cảnh theo lời bằng J-Cut, L-Cut hoặc nối chuyển động. Quy tắc áp dụng cả pipeline chuẩn và composition riêng. [Giọng đọc liền mạch và dựng theo âm thanh](engineering-storytelling.md#giọng-đọc-liền-mạch-và-dựng-theo-âm-thanh)

Ưu tiên kể chuyện bằng hoạt cảnh minh họa màu sắc có chiều sâu; footage chỉ dùng khi cần và có quyền sử dụng được xác minh. Cảnh vật dùng màu tự nhiên, đa dạng theo bối cảnh/vật liệu; màu thương hiệu chỉ dành cho nhận diện, nhãn kỹ thuật. Hạn chế chữ, không giữ tiêu đề lớn xuyên suốt; chỉ hiện sơ đồ/công thức/đồ thị ở câu cần giải thích nguyên lý.

Chia cảnh theo nội dung và timestamp lời đọc. Ghi lớp chính, phụ, nền, camera, hiệu ứng và các mốc đổi hình trong storyboard. Giữ góc đủ lâu ở nhịp giải thích và kết quả. Chọn mốc đổi hình theo diễn biến nguyên lý. Kiểm tra đoạn giữ góc có chủ đích bằng hai khung ở hai trạng thái khi phù hợp. Chọn 2D/2.5D/3D theo nhu cầu giải thích và căn cứ kỹ thuật. Đưa chỉ dẫn vào animation rồi phát thử trong Studio trước khi xuất. [Mật độ và nhịp chuyển động](visual-direction.md#mật-độ-và-nhịp-chuyển-động)

### Voiceover-First và Quality Gate

1. Xuất một WAV Quốc Tuấn liền mạch cùng báo cáo nhịp từ TTS. Gọi `lockNarration` từ [voice-first.mjs](../agent/video/voice-first.mjs) trước khi tạo timeline. Dùng mốc của WAV này cho cảnh, camera, sticker và hiệu ứng. Thời lượng bản dựng lấy từ WAV kết thúc và đuôi ngắn. Mốc storyboard chỉ để hoạch định trước khi có lời đọc.
2. Dùng `bindVoiceTimeline` để khóa checksum WAV, master và mốc dựng. Giữ nguyên thời lượng lời đọc khi master. Pipeline chuẩn và trình dựng Facebook HQ kiểm tra khóa trước render. Mỗi composition riêng dùng chung khóa và bước xuất này. Mọi thay đổi WAV đều phải được căn lại trước khi xuất.
3. Quality Gate chạy FFmpeg `silencedetect` trên WAV sạch và audio MP4, chặn khoảng im lặng trên 0,8 giây. Nếu chủ ý nghỉ dài, ghi đúng điểm bắt đầu, kết thúc và lý do đã duyệt trong `intentionalPauses`. Kiểm tra trên WAV sạch để nhạc và SFX không che khoảng lời bị thiếu.
4. Rà nhịp nối câu trong `voiceFirst.joins`. Khi có bước nhảy lớn về mức hoặc cao độ trung vị, dừng để sửa hoặc nghe lại và ghi quyết định theo số thứ tự câu trong `joinReviews`. Các phép đo giúp định vị điểm cần nghe.
5. Chỉ bàn giao khi `voice-first-delivery.json` khớp SHA-256 của MP4 và nguồn lời đọc. Uploader kiểm tra trước khi kết nối Drive. Khi dùng connector, chạy `node agent/video/voice-first.mjs delivery <mp4> <voice-first-delivery.json>` rồi dùng đúng tệp vừa kiểm tra.

## Quy tắc làm việc

- Mặc định ưu tiên minh họa kỹ thuật sạch bằng code/SVG trong Remotion, ít cảnh có trọng tâm. Footage và ảnh chỉ bổ trợ khi phù hợp; chuyển động camera trên ảnh tĩnh không đủ thay thế hoạt cảnh đối tượng.
- Dây đang mang điện phải có hạt vàng nhỏ chạy liên tục bám theo dây. Dùng `CurrentFlow` với `x1` là nguồn, `x2` là phía nhận; `reverse` đổi hướng, `controlY` khớp dây cong quadratic có control X tại trung điểm. Có thể bật `terminalPulse` ở đầu nối. Khi mất điện phải dừng/ẩn hạt. Hạt biểu diễn hướng truyền năng lượng quy ước, không phải vận tốc electron hay chiều dòng AC tức thời.

- Đọc Skills liên quan trong `.agents/skills` trước khi thay đổi composition hoặc quy trình render.
- Dùng `agent/skill-router.mjs` để chọn Skill: `social` cho nội dung video ngắn, `scientific-critical-thinking` để kiểm tra tuyên bố kỹ thuật, và `anatomy` chỉ khi cần minh họa cấu tạo/chiều sâu.
- Anatomy chỉ cung cấp nguyên tắc bố cục. Không tự sáng tạo cấu tạo, kích thước hoặc chuyển động của thiết bị điện thật khi chưa có tài liệu kỹ thuật được chấp thuận; Remotion luôn là renderer chính.
- Không tự chạy publisher/script tùy chọn của Skill, không bật OpenRouter hay dịch vụ trả phí nếu chưa được người dùng chấp thuận.
- Giữ tất cả package Remotion ở cùng một phiên bản chính xác.
- Dùng `useCurrentFrame()`, `useVideoConfig()` và `interpolate()` cho animation có tính xác định theo frame.
- Không dùng CSS transition hoặc CSS animation cho nội dung render.
- Tái sử dụng Quốc Tuấn và Three.js của dự án. Dịch vụ trả phí cần chấp thuận rõ ràng.
- Không ghi secret, token hoặc thông tin xác thực vào repository.
- TokenEconomizer: chỉ cài khi phiên bản Codex nằm trong dải upstream đã kiểm thử và hook trust có thể xác minh bằng status. Khi bị ngoài dải, không cài giả, không tự prune tool và không bật model side-call; tham khảo `docs/token-economizer.md`. Dùng `PROJECT_STATUS.md` làm bộ nhớ dự án tạm thời.
- Bàn giao theo [quy trình Google Drive](#bàn-giao-thành-phẩm-lên-google-drive). Giữ tệp video lớn ngoài Git. Khi cần chuẩn hóa fast-start cục bộ, dùng `agent/deliver-video.mjs` với tệp đã render.
- GitHub Actions artifact: dùng `.github/workflows/video-artifact.yml` cho các video có đủ asset nguồn trong CI; không giả định workflow có thể đọc file chỉ tồn tại trong workspace Codex.
- Không gửi mẫu giọng ra ngoài, kích hoạt Voice Cloning hoặc đổi `voice/config/voice-profile.example.json` khỏi trạng thái `disabled` nếu chưa có xác nhận quyền sử dụng và chấp thuận dịch vụ/chi phí của người dùng.
- Giữ Voice ID và API key trong biến môi trường hoặc secret store; không commit các giá trị này.

## Bàn giao thành phẩm lên Google Drive

1. Sau khi MP4 dọc 9:16 đạt QC, dùng chính tệp đó. Tra `My Drive/HIGH VOLTAGE LIFE/` qua tài khoản Drive đang kết nối và giữ chế độ riêng tư. Tìm thư mục của chủ đề trước khi tạo. Với chủ đề mới, dùng số thứ tự kế tiếp trong các thư mục đã đánh số và đặt tên `STT - Tên chủ đề`. Giữ thư mục và số thứ tự khi sửa.
2. Chỉ giữ ba tệp thành phẩm trong thư mục. Dùng `Video.mp4` cho MP4 đạt QC, `Anh-bia.jpg` cho ảnh JPEG 9:16 có tiêu đề ở giữa, và `Caption-va-hashtag.txt` (UTF-8) cho caption ngắn bằng tiếng Việt, xuống dòng rồi ghi 3–4 hashtag đúng chủ đề. Cập nhật ảnh bìa và caption tại chỗ khi đã có tệp cùng tên. Giữ preview và tệp dựng ở workspace.
3. Với bản sửa, tải MP4 mới lên trước và giữ bản cũ cho đến khi kiểm tra xong. Xác minh đúng thư mục, kích thước, checksum nếu Drive trả về và thử mở qua kết nối Drive. Khi bản đã có sẵn trên Drive và checksum trùng, dùng lại tệp đó. Nếu gặp lỗi, giữ bản đã kiểm tra ở workspace và thử lại bước bàn giao với chính tệp đó.
4. Gửi liên kết thư mục và video trong cuộc chat, đính kèm ảnh bìa. Sau khi đã gửi liên kết bản mới và xác minh mở được, chỉ đưa MP4 cũ đã xác định của cùng chủ đề vào Thùng rác để có thể khôi phục. Kiểm tra lại danh sách ba tệp đích. Gửi caption và hashtag trong một tin nhắn riêng. Giữ quyền Drive riêng tư và để người dùng tự đăng video.

## Kiểm tra khi thay đổi video

Khi sửa composition, kiểm tra phần vừa sửa và sản phẩm được yêu cầu. Các lệnh dưới đây chỉ dùng cho composition liên quan; không render lại các video cũ không liên quan:

```bash
npm run typecheck
npm run render
npm run probe
npm run render:87l
npm run probe:87l
```

Giữ composition kiểm tra `HIGH-VOLTAGE-LIFE` ở 150 frame. Demo kỹ thuật `HV-LIFE-87L-DEMO` dùng 450 frame. Cả hai giữ tỷ lệ 9:16, kích thước 1080 × 1920 và tốc độ 30 FPS, trừ khi người dùng yêu cầu thay đổi.

Nếu chỉ thay đổi bộ định tuyến Agent Skills, chạy `npm run agent:skills:test`; không render lại video cũ.

Nếu chỉ cập nhật phong cách/storyboard, kiểm tra cú pháp, dữ liệu cấu hình và kết quả storyboard mới; không render trừ khi người dùng yêu cầu.

## Kiểm tra trước khi duyệt render

Dùng [quy trình dựng 3D theo tài liệu tham chiếu](visual-direction.md#quy-trình-dựng-3d-theo-tài-liệu-tham-chiếu) từ nghiên cứu đến storyboard và đối chiếu mô hình. [Hồ sơ nguồn điện trong nhà](../agent/episodes/home-power/reference-v2.md) và [các thành phần đã duyệt](../agent/episodes/home-power/approved-reference-v2.json) là ví dụ đã triển khai trong repo.

- Dùng `engineeringRoute` với đầu nối và các điểm bám vách, rãnh hoặc giá đỡ đã xác định. Kiểm tra khoảng hở và giao cắt ở góc tổng lẫn góc cận. Chỉ dùng đường võng cho khoảng vượt phù hợp. Với điện dân dụng, `residentialWireColors` dùng đỏ L, xanh dương N và xanh lá sọc vàng PE làm quy ước minh họa. Với chủ đề khác, đối chiếu màu theo tài liệu. Tách trạng thái có điện áp, dòng tải, mạch ngắt và dòng sự cố. Chỉ mô phỏng dòng tải trên đường kín có tải, đúng tính chất AC hoặc DC của mạch.
- Dùng `engineeringCameraMove` để nội suy vị trí, điểm nhìn và FOV theo mốc lời thoại. Định vị toàn hệ thống, theo tuyến, cận chi tiết khi cần, rồi quay lại để người xem thấy kết quả. Giữ chuyển động trên chủ thể hoặc môi trường khi giữ góc. Khi bóc tách, định vị thiết bị trước, cô lập chi tiết trên nền sạch và đưa trở lại đúng vị trí sau lời giải.
- Lấy mốc cụm từ từ WAV cuối, rồi lưu `scenes`, `cues` và mốc phụ đề/CTA như [timeline đã duyệt](../src/episodes/home-power/timing.json). Đặt vấn đề, cho thấy vấn đề, thêm giải pháp đúng cụm từ, chạy mô phỏng và giữ hình cho thấy kết quả trước câu hỏi sau. Khi thiết bị bảo vệ tác động, đồng bộ tiếp điểm, trạng thái dòng tải và thiết bị phía sau. Camera hoặc highlight có thể theo tuyến sau đó như chỉ dấu quan sát.
- Tách hình học, trạng thái hệ thống và bố cục cảnh như `architecture.tsx`, `electrical.tsx`, `world.tsx` và `episode.tsx`. Dùng `Bevel` và `EngineeringLighting` cho hình học bo cạnh, vật liệu PBR và ánh sáng môi trường. Rà bóng mềm, độ tương phản, độ sâu và Ambient Occlusion khi phù hợp. Dùng inset footage đúng bộ phận khi có quyền phù hợp.

- [ ] Hồ sơ ghi biến thể, trang/hình hoặc timestamp nguồn. Cấu tạo, tỷ lệ, vật liệu, vị trí lắp và chuyển động đúng phạm vi đã kiểm chứng. Mặt cắt nguyên lý ghi rõ phạm vi minh họa.
- [ ] Asset tái sử dụng phù hợp mẫu. Trục xoay/trượt, điểm neo, khớp chuyển động và hai đầu tuyến nối đúng vị trí. Kiểm tra xuyên hình và khoảng hở ở cả trạng thái trước và sau.
- [ ] Camera có điểm nhìn, đích đến và chuyển động rõ. Với cảnh bóc tách, định vị chi tiết trước khi mở, mô phỏng hoạt động, lắp lại rồi trở về toàn cảnh.
- [ ] Thiết bị và hành động xuất hiện đúng frame từ WAV cuối. Chuyển cảnh theo nhân quả và cho thấy kết quả trước vấn đề tiếp theo.
- [ ] Có hành động từ frame đầu và diễn biến phù hợp khoảng mỗi 1–2 giây trong 10 giây đầu. Bản mới dùng nhãn chọn lọc, câu hỏi ngắn, tối đa ba nhãn và vùng hiển thị an toàn.
- [ ] Nhãn xuất hiện đúng cụm lời và khi hành động đã xảy ra. Rà độ rõ, điểm trỏ, thông số, vùng an toàn và nhãn bị che ở cả hai đầu chuyển động camera.
- [ ] Toàn timeline, đặc biệt 15 giây cuối và CTA, có chuyển động phù hợp. Footage và chữ không che hình chính.
- [ ] Giọng và âm thanh đúng preset đã duyệt. Ảnh bìa, caption, hashtag, bảo mật, CTA và chất lượng Facebook Ready HQ theo tiêu chuẩn hiện có.

## Nhãn kỹ thuật động

Dùng **Dynamic Opening Sequence** trong 10 giây đầu. Bắt đầu bằng thiết bị, đối tượng hoặc hiện tượng đang hoạt động. Đánh dấu khoảng 1–2 giây một diễn biến theo câu nói và đường camera, từ bối cảnh đến đối tượng rồi tới kết quả cần xem. Thêm môi trường, linh kiện, hướng công suất và số liệu khi chúng thực sự giúp giải thích. Xem lại 10 giây đầu để xác nhận chuyển động có thể nhận ra trên điện thoại.

Video mới tắt karaoke caption theo preset. Dữ liệu mốc từng từ lấy từ WAV cuối tiếp tục dùng cho camera, nhãn, trạng thái và SFX. Hồ sơ cũ vẫn dùng được thành phần karaoke đã lưu.

Dùng **Smart Visual Annotations** cho video mới. Giữ điểm nhìn trên mô hình. Khi lời đọc gọi tên, cho khán giả thấy đối tượng hoặc hiện tượng trước, rồi đặt nhãn gọn bên cạnh và giữ đủ thời gian đọc. Ghi thông số theo nguồn đã xác minh. Biểu tượng là nét vector đơn giản. Dùng xanh dương cho thông tin kỹ thuật, vàng hoặc cam cho cảnh báo, đỏ cho sự cố, xanh lá cho phục hồi hay giải pháp hoàn tất và trắng cho từ khóa trung tính. Giữ nguyên màu dây và thiết bị. SFX là một cue riêng trong bản phối, chỉ thêm ở hành động hoặc từ khóa đáng nhấn.

- Pipeline chuẩn gọi `planKeywordEmphasis(timedWords, scenes, fps, endFrame)` từ mốc từng từ của WAV cuối. Preset chọn cụm mang ý nghĩa hoặc thông số đã có trong lời đọc đã duyệt, ưu tiên cụm đầy đủ, giãn các lần xuất hiện và dừng trước CTA. Composition riêng có thể thêm `extraKeywords` theo kịch bản đã xác minh. Rà thủ công những từ cần nhấn và chỉnh điểm vào theo cách đọc thực tế.
- Dùng `TechnicalAnnotations` bên ngoài canvas. Ghi `startFrame` theo cụm từ, `actionFrame` theo đúng nhịp đối tượng xuất hiện hoặc đổi trạng thái và `endFrame` theo điểm chuyển chú ý. Với cảnh SVG, truyền `anchor` theo pixel khung hình. Với cảnh 3D, gán `target` và truyền `resolveAnchor`: tính camera và điểm cục bộ của chi tiết từ cùng pose theo frame như cảnh, rồi gọi `projectAnnotationAnchor` với viewport thật và các vật chắn đục phù hợp. Tọa độ được chiếu mỗi frame. Khi mục tiêu bị che, ẩn hoặc ra khỏi khung, trả về `null`.
- Khai báo `reserved` cho vùng chữ, footage, sơ đồ, nội dung giao diện hoặc chi tiết khác cần tránh. Dùng `subjectBounds` khi cần giữ nhãn ngoài thân thiết bị trong khi đường chỉ vẫn trỏ về đặc điểm đang nói. Ưu tiên nhãn sự cố và thiết bị đang được giải thích. Bộ bố trí thử các phía sát điểm neo và bỏ nhãn khi hết chỗ. Mặc định tối đa ba nhãn và dùng chuyển động xuất hiện nhẹ theo frame.
- Dùng `kind` theo vai trò: `device`, `technical`, `action`, `keyword`, `measurement`, `warning`, `status` hoặc `tracking`. Với `measurement`, khai báo nguồn, đơn vị, độ chính xác và các mẫu số đã kiểm chứng; chỉ nội suy khi phù hợp nguyên lý. Nếu thay đổi xảy ra theo bước, đặt hai mẫu ở hai frame liền nhau quanh mốc. [Component](../src/illustration/technical-annotations.tsx) · [Preset](../agent/video/technical-annotations.json)

Dùng DynamicOpeningSequence cho các nhịp theo frame. QuestionSticker rút gọn vấn đề. SmartKeyword nhấn một cụm khoảng 2–5 từ. TrackingSticker bám điểm chiếu. AnimatedMicroIcon hỗ trợ hành động và NumberCounter dùng số liệu có căn cứ. Ưu tiên mô hình, hiện tượng, đại lượng, nhãn rồi tới icon.
