# HIGH VOLTAGE LIFE · Ai giữ tần số 50 Hz?

Bản duyệt V3.1 · Hook do người dùng cung cấp · Quốc Tuấn · HVL Cinematic Engineering V3

Tốc độ tổng hợp Quốc Tuấn cho V3.1 là **0,945×**, nhanh hơn 5% so với nền **0,90×** của V3. Giữ các khoảng nghỉ theo ngữ nghĩa ở độ dài đã chỉ đạo. Khi tổng hợp bản này, truyền giá trị `synthesisSpeed` trong [cấu hình giọng riêng của V3.1](voice-v3-1.json) vào tham số `--speed` của TTS.

## Hook và nhịp hình

> Bạn vừa bật một chiếc máy lạnh... và hàng triệu người khác cũng đang làm điều tương tự!
>
> Nhu cầu điện tăng lên, nhưng khoan đã!
>
> Các nhà máy điện làm sao biết được chúng phải phát thêm bao nhiêu điện?
>
> Điều thú vị là... câu trả lời lại nằm ở một con số mà bạn rất quen thuộc.
>
> 50 héc!

| Cụm lời | Hình ảnh và diễn giọng |
| --- | --- |
| “Bạn vừa bật một chiếc máy lạnh...” | Cận cánh quạt dàn nóng bắt đầu quay. Quốc Tuấn vào câu ngay, giọng gần gũi rồi ngắt nhẹ sau “máy lạnh”. |
| “và hàng triệu người khác cũng đang làm điều tương tự!” | Mở góc ra dãy phố. Các dàn nóng lần lượt khởi động như một tình huống giả định. Nhấn “hàng triệu” rồi hạ nhẹ ở cuối câu. |
| “Nhu cầu điện tăng lên, nhưng khoan đã!” | Giữ góc máy. Một thanh phụ tải dâng lên, rồi giữ để người xem nhận ra thay đổi. Nhấn và dừng một nhịp sau “khoan đã”. |
| “Các nhà máy điện làm sao biết được chúng phải phát thêm bao nhiêu điện?” | Cho thấy đường dây dẫn về phía nhà máy. Giữ câu hỏi ở “bao nhiêu điện?” và để thành phố tiếp tục hoạt động trong khoảng nghỉ. |
| “Điều thú vị là...” đến “50 héc!” | Đồng hồ hiện dần, che con số đến câu chốt. Tại “50 héc!”, bật nhãn **50 Hz · Tần số danh định**. Hiện một nhịp đủ đọc trước khi chuyển về nhà máy. |

Đồng hồ trình bày 50 Hz là mốc danh định. Độ lệch tần số cho thấy hệ thống đang mất cân bằng công suất. Điều tốc, AGC và các nguồn tham gia điều chỉnh công suất sẽ được giải thích trong phần thân. Mốc hành động và karaoke lấy theo bản thu hoàn chỉnh. Trong bản thu, đọc `50 héc!` thành “năm mươi héc”.

## Lời thoại tiếp theo

### 2. Dựng một lưới điện

> Dựng một đập thủy điện, dẫn nước qua tua-bin để kéo máy phát quay. Qua máy biến áp và đường dây, điện đến thành phố. Khi công suất phát đủ bù phần tiêu thụ và tổn thất, tần số có thể giữ ổn định ở năm mươi héc.

### 3. Phụ tải tăng, rotor nhả động năng

> Giờ bật hàng loạt thiết bị cùng lúc. Thành phố cần thêm công suất ngay, còn lượng nước qua tua-bin chưa kịp tăng. Ngay lúc đó, các rotor đang quay trên lưới nhả động năng để bù một phần thiếu hụt. Chúng chậm đi một chút, nên tần số cũng giảm theo. Làm sao chặn đà giảm?

### 4. Quán tính và điều tần sơ cấp

> Quán tính giúp tần số tụt chậm hơn, nhưng cần tăng công suất để chặn đà giảm. Bộ điều tốc phát hiện tốc độ quay giảm và ra lệnh mở thêm cánh hướng nước, trong giới hạn cho phép. Tua-bin nhận thêm nước, máy phát tăng công suất. Đó là điều tần sơ cấp.

### 5. Tần số ngừng giảm, AGC kéo về gần 50 Hz

> Kim đã thôi tụt, nhưng vẫn dưới năm mươi héc. Vậy ai kéo nó về? Trung tâm điều độ dùng hệ thống điều khiển phát điện tự động, gọi tắt là AGC, để chỉnh công suất các tổ máy tham gia. Tần số dần trở về gần năm mươi héc.

### 6. Mất một tổ máy lớn

> Nhưng nếu một tổ máy lớn đột nhiên ngừng phát thì sao? Công suất thiếu hụt ngay lập tức. Pin lưu trữ được cấu hình đáp ứng nhanh có thể cấp thêm công suất. Các tổ máy đang chạy và còn dư công suất có thể tăng phát. Điều độ cũng có thể huy động thêm nguồn dự phòng.

### 7. Nếu nguồn hỗ trợ vẫn không đủ

> Nếu vẫn không đủ và tần số xuống quá thấp? Rơ-le có thể tự động cắt một phần phụ tải. Cắt bớt tải, mức thiếu công suất giảm và tần số có thể tụt chậm lại. Đây là sa thải phụ tải theo tần số thấp.

### 8. Nhìn lại cả hệ thống

> Sau con số năm mươi héc là cả một hệ thống điều khiển, liên tục cân bằng công suất tác dụng. Nhờ vậy, lưới vẫn giữ được nhịp khi bạn bật rồi tắt thiết bị.

### 9. CTA trên chính sa bàn

> Các bạn muốn mình làm thêm chủ đề gì thì comment cho mình biết và cho mình xin 1 follow nha.

[Bản storyboard gốc và căn cứ kỹ thuật](ban-duyet.md)
