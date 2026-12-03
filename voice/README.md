# high-voltage-life-voice

Module giọng đọc dùng một hồ sơ ổn định cho toàn bộ video HIGH VOLTAGE LIFE. Mã hiện chỉ chuẩn bị văn bản và chuẩn hóa timestamp; không có adapter mạng nào được kích hoạt.

## Luồng dữ liệu

`kịch bản tiếng Việt → từ điển phát âm → adapter TTS được duyệt → audio + alignment → karaoke JSON → Remotion`

`displayText` luôn giữ nguyên để hiển thị. `spokenText` là bản dành riêng cho TTS, trong đó thuật ngữ kỹ thuật được mở rộng cách đọc.

## Cơ chế an toàn

- Provider mặc định là `disabled`.
- `assertVoiceUseAllowed()` chặn tổng hợp nếu chưa có xác nhận quyền sử dụng và phạm vi đồng thuận.
- File mẫu đặt trong `voice/reference/` hoặc `voice/private/`; cả hai bị Git bỏ qua.
- Voice ID đọc từ `HVL_VOICE_ID`; API key đọc từ `HVL_TTS_API_KEY`.
- Hồ sơ thật đặt tại `voice/config/voice-profile.local.json` và không được commit.
- Chỉ tạo adapter nhà cung cấp sau khi người dùng duyệt quyền, dịch vụ và chi phí.

## Timestamp

`build-timestamps.mjs` nhận một trong hai dạng alignment:

1. `words: [{text, start, end, confidence?}]`, thời gian tính bằng giây; hoặc
2. `characters`, `character_start_times_seconds`, `character_end_times_seconds`.

Kết quả dùng mili giây, độc lập nhà cung cấp, phù hợp để đổi sang frame Remotion bằng `Math.round(startMs * fps / 1000)`.

## Quy trình kích hoạt trong tương lai

1. Chủ sở hữu xác nhận bằng văn bản rằng có quyền tạo và sử dụng bản sao giọng.
2. Chốt phạm vi sử dụng, thời hạn lưu mẫu và chính sách xóa dữ liệu.
3. Người dùng duyệt nhà cung cấp và mức phí.
4. Tạo Voice ID đúng một lần; lưu ID/API key trong secret store của Cloud.
5. Bổ sung adapter, kiểm thử một đoạn ngắn và chỉ sau đó mới dùng cho video.

## TTS cục bộ không clone

VieNeu-TTS v3 Turbo chạy ONNX trên CPU với Quốc Tuấn mặc định. Khâu chuẩn bị lời đọc mới nạp [HVL Production Master V5.0](../agent/video/production-master-v5.json) với nhịp cơ sở `1.0418625×` (mức gốc 0,945× nhân 1,1025, giữ cố định) và ngân sách nghỉ theo ngữ nghĩa. Tổng hợp và xử lý diễn giọng chạy cục bộ. Khi chủ động tái tạo manifest cũ, chỉ định `--production-master=v4.0` hoặc `--production-master=v4.1` theo phiên bản đã duyệt.

```bash
npm run voice:setup-local
npm run voice:prepare -- voice/demo/sf6-test.txt voice/output/sf6-test.manifest.json
npm run voice:synthesize-local -- \
  voice/output/sf6-test.manifest.json \
  voice/output/hvl-sf6-test.wav
```

Weights chính thức được cache trong `voice/models/`. Policy Cloud phải cho phép các miền Hugging Face trước lần chạy đầu tiên. Cấu hình giọng và sampling nằm tại `voice/config/local-vieneu.json`.
## Voice Director cho video mới

Pipeline mặc định dùng `--science-storytelling` để chọn preset Energetic Science Storyteller V2 và hoàn thiện một WAV Quốc Tuấn liền mạch cho cả tập.
Sau khi hook được duyệt, `--hook-beats=N` áp dụng cách nhấn mạnh cho toàn bộ đoạn mở. Bộ tổng hợp giữ vài mili giây ở đầu phụ âm và đưa lời đầu tiên vào khung hình đầu.
Voice Director dùng vai trò từng câu và phase của storyboard để điều tiết nhịp dẫn, cú bất ngờ, câu hỏi, giải thích, giải pháp, kết quả và kết luận. Bộ lập kế hoạch giữ văn bản phụ đề, rồi áp dụng từ điển phát âm cho lời đưa vào máy đọc.

VieNeu v3 Turbo cung cấp waveform của Quốc Tuấn. Phần diễn giọng dùng
`config/energetic-science-storyteller-v2.json` và `python/expressive_prosody.py`. Mỗi nhịp có đường
cao độ, cường độ và trường độ riêng theo vai trò, xây trên cao độ hữu thanh
của bản đọc. `atempo` giữ tốc độ đã chốt theo vai trò. Với chế độ `continuous`,
phần yên ở hai mép của âm đã tính vào khoảng nghỉ theo ngữ nghĩa. Giữ hơi thở và khoảng nghỉ bên trong câu.
Tham khảo 150–300 ms giữa cụm, 350–600 ms giữa câu, 500–800 ms sau lời giải, 400–700 ms trước vấn đề mới và 500–900 ms sau phát hiện bất ngờ khi phù hợp.
Cụm nhấn được ước lượng theo lời thoại; nghe lại để xác nhận điểm nhấn và thanh điệu.
Hậu kỳ dùng bộ xử lý cục bộ `praat-parselmouth`
đã ghim trong `requirements-cpu.txt`.

Mốc đầu và cuối câu được ghi từ số mẫu âm sau xử lý. Pipeline dùng các mốc
đó và vùng có tiếng trong WAV cuối để ước lượng timestamp từng từ và cụm từ
cho karaoke và storyboard. Kiểm tra điểm nhấn cần chính xác theo từ bằng cách
nghe WAV và xác nhận trên waveform. `voice-pacing.json` báo khoảng nghỉ đo
được và các mốc cần nghe lại trước khi dựng. Độ dài khoảng nghỉ là tín hiệu biên tập. Manifest cũ vẫn dùng vai trò và khoảng nghỉ đã ghi.

## Energetic Science Storyteller V2

[Preset V2](config/energetic-science-storyteller-v2.json) đặt `selectedVoice` là `Quốc Tuấn`. Có thể truyền `--direction-map=<tệp JSON>` để chốt vai trò, từ nhấn, khoảng nghỉ và cách kết từng câu. Dùng mẫu [Voice Direction Map của tập thủy điện tích năng](../src/episodes/pumped-storage/voice-direction-v2.json).

VieNeu lấy chất giọng từ preset đã có. Cao độ, cường độ và độ dài được điều khiển cục bộ trên waveform. Điểm nhấn cuối tập trung vào cụm mang ý nghĩa, có đường diễn riêng theo vai trò và bám đường thanh điệu gốc. Hook và micro-hook thay đổi cách kết. Các câu đã nhấn cụm kỹ thuật ở giữa có thể để đuôi tự nhiên. Khi đổi WAV, tính lại timestamp cho karaoke, camera và hình.
