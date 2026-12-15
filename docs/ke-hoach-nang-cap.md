# Kế hoạch nâng cấp Thăng Bình Explorer

**Định hướng** — Xây dựng Thăng Bình Explorer thành cẩm nang đi chơi theo sáu xã. Khách có thể chọn vùng, tìm điểm ghé và lên lịch trình. Người dân có thể tra cứu tên xã cũ, tìm cơ quan và gửi thông tin bổ sung.

## Hiện trạng

Đã xem bản dựng hiện tại của trang chủ ở khung 1440 px và 390 px, cùng trang Khám phá lọc theo Thăng Điền trên desktop. Bản dựng dùng dữ liệu mẫu đi kèm dự án. Các màn hình còn lại được đối chiếu qua mã hiện tại và ảnh trong repo. [Bản đồ](screenshots/04-ban-do.jpg) · [Chi tiết địa điểm](screenshots/03-dia-diem.jpg) · [Lễ hội](screenshots/05-le-hoi.jpg) · [Giới thiệu](screenshots/06-gioi-thieu.jpg)

| Quan sát | Việc cần xử lý |
| --- | --- |
| Ảnh biển Bình Minh và biểu trưng mới tạo nhận diện rõ. Ở 390 px, ảnh bìa, hai nút và biểu mẫu chiếm gần hết màn hình đầu. | Rút gọn phần mở đầu trên điện thoại. Đưa đường dẫn chọn xã lên ngay sau ảnh bìa. |
| Trang chủ có sáu thẻ xã nhưng phần địa điểm nổi bật lấy toàn bộ danh sách. Thẻ xã đang đổi số điểm thành diện tích khi xã chưa có địa điểm. | Tuyển chọn điểm nổi bật theo chủ đề. Giữ số điểm nhất quán và cho thấy bài cẩm nang sẵn có khi dữ liệu bản đồ còn ít. |
| Liên kết từ Khám phá chuyển tên xã sang Bản đồ, nhưng khung nhìn bản đồ vẫn khởi tạo ở tâm vùng. Nút Cơ quan xã dẫn đến danh bạ chung. | Mở bản đồ với khung nhìn của xã đang chọn. Mở danh bạ đã lọc đúng xã. Kiểm tra cả trường hợp xã chỉ có bài viết. |
| Trong bộ dữ liệu mẫu, 5/12 địa điểm có tọa độ được đánh dấu chính xác. Thăng Điền có một bài cẩm nang và chưa có địa điểm. | Đưa độ chính xác của vị trí sát thao tác chỉ đường. Bổ sung địa điểm Thăng Điền khi có thể xác minh tại chỗ. |
| Lịch trình mẫu có hai tuyến với danh sách điểm dừng. Trang cá nhân đã hỗ trợ lưu, sắp xếp và mở lộ trình. | Nối lịch trình mẫu với danh sách cá nhân và dùng chung dữ liệu độ chính xác của tọa độ. |

## Ngôn ngữ giao diện

- Dùng **xanh sông Trường Giang** (`#203D35`) cho tiêu đề và các bề mặt chính, **trắng cát** (`#FDFCF9`) làm nền, **đỏ gạch** (`#B73826`) cho thao tác chính. Giữ sáu màu ranh giới để nhận ra từng xã trên bản đồ và thêm tên xã trong chú giải.
- Giữ Be Vietnam Pro cho tiêu đề và Inter cho nội dung. Tiêu đề bài viết có thể dùng kiểu chữ giàu tính biên tập. Dùng cùng kiểu chữ, khoảng cách và cách hiển thị xã trên thẻ địa điểm, cẩm nang và lịch trình.
- Mở đầu bằng một ảnh địa phương cố định, cắt riêng cho màn hình hẹp. Gắn tên địa điểm và ghi công ảnh. Dùng ảnh nhận diện cho từng xã khi có ảnh phù hợp, ưu tiên chợ, làng nghề, lễ hội và di tích có thể xác định tên.
- Sắp trang chủ theo thứ tự **ảnh Bình Minh → chọn xã hoặc trải nghiệm → điểm ghé tuyển chọn → lịch trình và lễ hội → cẩm nang và đóng góp**. Đặt một nút **Khám phá địa điểm** trên ảnh và một lối vào **Bản đồ** cạnh mục chọn xã. Gộp số liệu địa phương vào trang Giới thiệu để trang chủ dành chỗ cho nội dung có thể khám phá hoặc sử dụng ngay.
- Đặt **Khám phá**, **Bản đồ** và **Lịch trình** ở vị trí dễ tìm trong menu. Giữ **Cơ quan** là đường dẫn có tên rõ ràng. Trên điện thoại, ưu tiên ba thao tác **Lưu**, **Xem bản đồ** và **Chỉ đường** ở đúng ngữ cảnh.

## Thứ tự triển khai

### 1. Trang chủ, sáu xã và bộ lọc

- Nâng cấp trang chủ và thẻ xã ngay trên luồng `/kham-pha?xa=…`. Dùng một bộ nội dung xã cho trang chủ và phần giới thiệu xã, gồm tên hiện tại, tên cũ, mô tả ngắn và ảnh đại diện có nguồn.
- Dùng chung cách đọc bộ lọc xã, danh mục và từ khóa giữa Khám phá và Bản đồ. Hiển thị địa điểm và bài cẩm nang thành hai nhóm với số lượng riêng. Hỗ trợ tìm theo tên xã cũ kể cả khi địa điểm chỉ lưu tên xã mới, đồng thời giữ bộ lọc khi chuyển qua lại giữa hai trang.
- Cho phép phóng to trang trên điện thoại, kiểm tra focus bàn phím và bố cục ở khung 360, 390 và 1440 px. Chuẩn hóa màu, khoảng cách và nút dùng chung trong lúc sửa các màn hình này.

**Điều kiện hoàn thành** — Từ trang chủ, mục sáu xã xuất hiện ngay sau phần mở đầu. Cả sáu thẻ mở đúng xã. Thăng Điền hiển thị bài cẩm nang hiện có cùng số địa điểm bằng 0. Một truy vấn tên xã cũ như `Binh Minh` gợi ý Thăng An và trả về nội dung phù hợp. Các luồng chính dùng được bằng bàn phím và sau khi phóng to.

### 2. Bản đồ, chỉ đường và cơ quan

- Khi chọn xã hoặc mở liên kết chia sẻ, đưa bản đồ về ranh giới xã đó. Giữ danh sách và ghim đồng bộ khi chọn địa điểm. Trên điện thoại, cho chuyển giữa **Danh sách** và **Bản đồ** bằng nút có nhãn. Giữ lớp ranh giới hiện tại và ghi rõ lớp xã cũ là minh họa.
- Tạo một cụm **Thông tin ghé thăm** gần ảnh và tiêu đề, gồm địa chỉ, giờ mở cửa, giá, ngày cập nhật và thao tác lưu/chỉ đường. Áp dụng cùng cách hiển thị tọa độ chính xác hoặc gần đúng trên bản đồ, trang chi tiết và danh sách cá nhân. Với vị trí gần đúng, hiển thị **Xem khu vực** và cho tìm theo tên hoặc địa chỉ khi có thông tin.
- Đổi nút **Cơ quan xã** thành liên kết lọc theo xã. Mỗi mục hiển thị nguồn liên hệ và tình trạng ghim. Ưu tiên xác minh tọa độ UBND và Trung tâm Phục vụ hành chính công trước khi đưa lên bản đồ.

**Điều kiện hoàn thành** — Từ Thăng Điền, nút bản đồ mở đúng vùng và nút cơ quan lọc đúng xã. Điểm có tọa độ gần đúng hiện nhãn cạnh thao tác trên mọi màn hình dùng tọa độ. Danh bạ vẫn dùng được cho cơ quan đang chờ xác minh tọa độ.

### 3. Lịch trình và lịch lễ hội

- Dùng hai tuyến đang có làm mẫu, **Một buổi sáng miền biển** và **Từ Hà Lam về Đồng Dương**. Thêm bản đồ đánh số điểm dừng và nút **Lưu các điểm vào danh sách của tôi**. Nối các điểm chưa lưu vào cuối danh sách theo thứ tự tuyến. Tận dụng chức năng sắp xếp, chia sẻ và mở lộ trình trên trang cá nhân.
- Trên danh sách lễ hội, hiển thị ảnh, xã, lịch âm hoặc dương và nguồn. Chỉ xếp vào mục **Sắp diễn ra** khi có ngày dương lịch được xác nhận cho năm tương ứng. Các lễ hội có lịch truyền thống vẫn hiện cùng thông tin kỳ tổ chức và trang chi tiết.

**Điều kiện hoàn thành** — Khi lưu cùng một tuyến hai lần, mỗi điểm dừng chỉ xuất hiện một lần trong danh sách cá nhân. Người xem nhận ra ngày đã xác nhận ngay trên thẻ lễ hội. Danh sách cá nhân mở đúng lộ trình cho các điểm đủ chính xác.

### 4. Bổ sung dữ liệu và đưa vào vận hành

- Ưu tiên địa điểm thật ở Thăng Điền, ảnh đúng điểm chụp cho từng xã và giờ ghé thăm có nguồn. Dùng luồng đóng góp và duyệt hiện có để người dân bổ sung ảnh, tọa độ và đính chính. Ghi nguồn, quyền sử dụng ảnh và ngày xác minh trong nội dung được duyệt.
- Kiểm tra lại ba luồng trên điện thoại: **chọn xã → tìm và lưu điểm**, **mở lịch trình → xem đường đi**, **chọn xã → gọi cơ quan**. Đo thời gian tải ảnh bìa và số ảnh tải lúc mở trang trên kết nối di động. Chạy kiểm tra kiểu TypeScript và bản dựng trước khi phát hành.

**Điều kiện hoàn thành** — Cả sáu xã có nội dung giới thiệu và lối đến bản đồ, cẩm nang hoặc danh bạ. Điểm mới chỉ hiển thị chỉ đường đến tọa độ sau khi vị trí được xác minh.

## Phạm vi bản nâng cấp đầu tiên

Triển khai giai đoạn 1 và các luồng **Xem bản đồ xã**, **Cơ quan xã** và **Xem khu vực** của giai đoạn 2. Phạm vi này giúp người dùng đi từ ảnh Bình Minh ở trang chủ đến thông tin thực tế của từng xã ngay trong lần mở đầu tiên. Lịch trình và lễ hội được nâng cấp sau khi các luồng theo xã đã hoạt động xuyên suốt.
