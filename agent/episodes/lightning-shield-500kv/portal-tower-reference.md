# Duyệt hình 3D · Góc che chắn đường dây 500 kV

## Ảnh thực và mặt cắt tham chiếu

- Ảnh đường dây 500 kV PG&E của Norman Gates, chụp xiên từ dưới. Dùng để đối chiếu cột hai chân dạng giàn, hai đỉnh dây chống sét, khoảng thoáng dưới xà và chuỗi treo chữ V ở pha giữa. [Ảnh và thông tin](https://www.insulators.info/pictures/?id=541275137)
- Hình 2.5-7, cặp hình phía dưới. Mặt cắt và ảnh thực cột đỡ 500 kV một mạch bằng thép giàn, đầu xà rộng cùng khoang giữa thông thoáng. Dùng để đối chiếu tương quan giữa đỉnh dây chống sét, xà và bó pha. [Mặt cắt và ảnh](https://wwd.ca.gov/wp-content/uploads/2025/07/2-project-description.pdf#page=43)
- Chùm ảnh công trường đường dây 500 kV mạch 3 tại Việt Nam. Dùng để đối chiếu chân móng, thanh giằng thép mạ và phụ kiện treo dây. Cấu hình cột minh họa giữ kiểu một mạch theo ảnh PG&E và mặt cắt trên. [Ảnh hiện trường](https://baochinhphu.vn/duong-day-500kv-mach-3-chay-dua-voi-thoi-gian-day-nhanh-tien-do-keo-day-10224051510023876.htm)

Ảnh nguồn dùng để đối chiếu khi dựng mô hình.

## Hình học đã chỉnh

Hai chân giàn tách rời dưới xà. Hai bó pha ngoài treo tại hai đầu xà bằng chuỗi đứng. Bó giữa treo bằng hai chuỗi chữ V trong khoang mở bên dưới xà và giữa hai chân thép. Hai dây chống sét nằm trên hai mũi đỉnh. Các bó chạy dọc tuyến độc lập với chân giàn. Kích thước tương đối được chọn cho mô hình nguyên lý.

Camera nghiêng nhẹ từ dưới, nằm trong nhịp trước cột chính để tránh chiếu chồng cột lân cận. Hai nét đứt màu cyan và hổ phách lần lượt là phương đứng và hướng từ dây chống sét đến pha ngoài. Cung nhỏ chỉ góc. Các đường chỉ hiện ở đoạn lời thoại về góc che chắn.

## Mốc duyệt

- 00:31,633 · Góc che chắn.
- 00:12,367 · Góc xiên kiểm tra ba bó pha.
- Hai khung 1080 × 1920. Composition duyệt dùng tệp timeline và WAV đã xuất của tập hiện tại.

## Tái sử dụng trong Remotion

Import `LineWorld` và `geometry` từ `src/episodes/lightning-shield-500kv/world-visual-review.tsx`. Đặt các giá trị xung và phóng điện về 0 cho cảnh đường dây bình thường. Dùng `emphasis` để lần lượt nhấn dây chống sét hoặc dây pha. Giữ `angle` tắt trừ khi giải thích góc che chắn. Dùng các mốc `geometry.phaseY` và `geometry.shieldY` khi gắn phụ kiện vào nhịp dây. Khoảng cách trong scene chỉ phục vụ minh họa.
