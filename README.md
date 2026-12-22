# Japanese-Flashcard
Web học từ vựng tiếng Nhật bằng flashcard: ôn tập ngắt quãng, luyện tập trắc nghiệm, nhập CSV, lưu tiến độ ngay trên trình duyệt. 

## Tính năng

- **Flashcard** với 5 chế độ: nhận diện Kanji, nhớ cách đọc, nhớ nghĩa, học ngược, nghe và nhớ.
- **Lịch ôn tập** theo đánh giá của bạn:
  - Chưa nhớ: ôn lại sau 10 phút.
  - Khó: sau 1 ngày.
  - Đã nhớ: giãn dần 1, 3, 7, 14, 30, 60 ngày.
- **Luyện tập**: chọn nghĩa, chọn cách đọc, chọn Kanji, điền từ vào câu, nhập Hiragana, hoặc hỗn hợp.
- **Nhập bộ từ từ CSV**, có ghép cột và xem trước.
- **Thống kê**: mục tiêu mỗi ngày, chuỗi ngày học, biểu đồ 7 ngày.
- Đánh dấu từ, tìm kiếm, giao diện sáng/tối, dùng được trên điện thoại.


## Phím tắt khi học thẻ

| Phím | Chức năng |
| --- | --- |
| Space | Lật thẻ |
| ← / → | Thẻ trước / sau |
| 1 / 2 / 3 | Chưa nhớ / Khó / Đã nhớ (sau khi lật) |

Trên điện thoại, vuốt ngang để chuyển thẻ.

## Định dạng CSV

File UTF-8, phân cách bằng dấu phẩy, dòng đầu là tên cột.

```csv
No,言葉,読み方,意味,例文,関連語,類義語,対義語,連語
1,努力,どりょく,Nỗ lực,努力は必ず実る。,,,,
```

Ba cột bắt buộc là 言葉 (từ), 読み方 (cách đọc) và 意味 (nghĩa). Nếu không có cột số thứ tự, ứng dụng tự đánh số.

## Dữ liệu người học

- Tiến độ được lưu trong IndexedDB của trình duyệt, riêng theo từng thiết bị và địa chỉ web. Không có tài khoản hay đồng bộ.
- Để sao lưu hoặc chuyển máy: **Cài đặt → Xuất bản sao JSON / Khôi phục từ JSON**.
- Khi sửa code, giữ nguyên tên database `MiniWebTV4`, store `mimi`, khoá `v4` và cấu trúc dữ liệu để người dùng không mất tiến độ.

## Phát âm

Ứng dụng dùng giọng đọc tiếng Nhật ngoại tuyến có sẵn trên thiết bị. Nếu thiết bị không có, nút phát âm và chế độ nghe sẽ bị tắt.


