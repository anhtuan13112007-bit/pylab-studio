# AT Python · Phòng thực hành Python

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/at-python-dark.svg">
  <img src="public/at-python-light.svg" alt="AT Python" width="240">
</picture>

Logo **Đan màu** dùng chữ π chàm và đất nung thay cho chữ y trong Python. Các chữ còn lại có đầu nét vát và góc bo. Thanh điều hướng máy tính và điện thoại dùng logo ngang theo giao diện sáng hoặc tối. Tab trình duyệt dùng riêng biểu tượng π.

Viết mã Python bằng tiếng Việt, chạy ngay trong trình duyệt và giữ bài làm trên thiết bị. Bản phát hành dùng CPython 3.12.7 qua Pyodide 0.27.7. Cả trình soạn thảo, biểu tượng và bộ chạy Python đều nằm trong bản web.

**[Mở AT Python trên Vercel](https://at-python.vercel.app/)** · [GitHub Pages](https://anhtuan13112007-bit.github.io/pylab-studio/) · [Mã nguồn](https://github.com/anhtuan13112007-bit/pylab-studio)

Để tiếp tục phát triển, xem bản tổng hợp tính năng, bản phát hành, đường dẫn, tệp nguồn và cách kiểm tra. [Hồ sơ bàn giao AT Python](BAN-GIAO-AT-PYTHON.md)

## 1. Mở bản local

Trên máy Windows đã có bản dựng, nhấp đúp **`Mo-AT-Python.cmd`** ở thư mục gốc của dự án. Tệp này dùng Node.js để phục vụ thư mục `docs` và mở trình duyệt. Giữ cửa sổ máy chủ trong lúc học, nhấn `Ctrl+C` khi muốn đóng. Bạn có thể ngắt Internet sau khi đã có bản dựng trên máy.

Kho GitHub đã bao gồm bản dựng trong `docs`. Sau khi tải về và giải nén, bạn có thể mở ngay bằng `Mo-AT-Python.cmd` trên máy có Node.js. Để dựng lại từ mã nguồn, cài **Node.js 22.12 trở lên** rồi mở Terminal trong thư mục có `package.json`. Chạy lần lượt:

```sh
npm ci
npm run build
npm start
```

Mở địa chỉ máy chủ in ra, mặc định là `http://127.0.0.1:4173`. Máy chủ chỉ nghe trên thiết bị của bạn. Nếu cổng này đang bận, chương trình in một địa chỉ có cổng khác. Trình duyệt lưu bài riêng cho từng địa chỉ và cổng. Hãy quay lại đúng địa chỉ cũ để tiếp tục bài.

**Khi chỉnh sửa web**, chạy `npm run dev` sau `npm ci`, rồi mở địa chỉ Vite in ra. Thay đổi giao diện sẽ hiện khi bạn lưu tệp. Sau khi chỉnh xong, chạy `npm run build` để cập nhật bản mở bằng `Mo-AT-Python.cmd`. Trang cần được mở qua HTTP hoặc HTTPS để tải JavaScript module, Web Worker và WebAssembly.

## 2. Bài thực hành đầu tiên

1. Mở **Thư viện mẫu**, tìm `phuong trinh` và chọn **Phương trình bậc nhất**. Bạn có thể tìm bằng tiếng Việt có dấu hoặc không dấu.
2. Mở thẻ **Đầu vào**, nhập `4` ở dòng đầu và `-20` ở dòng thứ hai.
3. Bấm **Chạy mã**. Terminal hiển thị nghiệm `x = 5`. Đổi hai số thành `0` và `0` để thử trường hợp vô số nghiệm.
4. Sửa đoạn mã rồi tải lại trang. Tệp đang mở và dữ liệu đầu vào được khôi phục. Bấm biểu tượng **Tải tệp .py** để có bản sao riêng.

## 3. Giao diện và tính năng

| Khu vực | Bạn có thể làm gì |
| --- | --- |
| Thanh trên | Bấm mũi tên **⌃** ở góc phải để thu thanh có nút **Hình nền** lên trên. Bấm mũi tên **⌄** ở mép trên để mở lại. Nút dùng được bằng chuột, cảm ứng hoặc phím Tab rồi Enter. Trình duyệt nhớ lựa chọn sau khi tải lại, riêng cho từng địa chỉ web. |
| Thanh bên | Dấu `+` mở ô tên tệp. Nhấn **Enter** để tạo. Biểu tượng thư mục có dấu `+` tạo thư mục làm việc. Kéo tệp tới vị trí mới hoặc mở **⋯ → Di chuyển**. Có thể đổi tên, xóa tệp và nhập tệp UTF-8 `.py` tối đa 1 MB. |
| Cỡ chữ mã | Dùng hai nút kính lúp ở chân khung mã để chỉnh từ 70% đến 200%. Bấm số phần trăm để về 100%. Trình duyệt nhớ mức đã chọn. |
| Gọi tắt lệnh | Lưu đoạn Python dưới tên phân biệt chữ hoa và thường. Tra cứu theo vạch A–Z, chọn ☆ để đánh dấu yêu thích. Gõ `/` ở đầu dòng để thấy lệnh có sao trước, hoặc gõ đủ tên rồi nhấn **Tab**. |
| Chụp mã Python | Bấm nút máy ảnh rồi **Tải ảnh PNG** để lấy toàn bộ tệp, kể cả dòng đang gấp hoặc ngoài vùng cuộn. Dòng dài tự xuống hàng trong ảnh. Bật **Chụp kèm toàn bộ Terminal** để lấy cả lệnh, kết quả đã lưu và đồ thị. Bài rất dài được chia thành các trang PNG đánh số trong một tệp ZIP. |
| Trình soạn thảo | Tô màu cú pháp, đánh số dòng, thụt lề 4 dấu cách, đánh dấu cặp ngoặc, gấp khối, tìm trong mã và hoàn tác. Toán tử `!=` hiển thị bằng hai ký tự trong khung mã và ảnh xuất. |
| Bàn làm việc | Trong chế độ mặc định, web chuẩn bị Python và các thư viện đi kèm khi bạn mở hoặc sửa bài. Nút **Chạy mã** chạy nội dung tệp. Nút **Dừng** kết thúc cả bộ chạy, kể cả khi mã lặp vô hạn. |
| Terminal | Xem lệnh chạy, kết quả, lỗi và thời gian thực thi sau khi nạp Python. Traceback hiển thị tên tệp và số dòng. Nút thùng rác xóa phần hiển thị. Đầu ra giới hạn 65.536 ký tự để bảo vệ độ phản hồi. |
| Đầu vào | Tệp mới nhận dữ liệu trực tiếp trong Terminal. Gõ một dòng tại dấu nhắc rồi bấm Enter. Dùng Ctrl+D hoặc nút EOF để báo kết thúc luồng nhập. Thẻ Đầu vào cho phép chuyển sang dữ liệu soạn sẵn để chạy lại một bộ test. Tệp cũ có sẵn dữ liệu vẫn dùng chế độ soạn sẵn. |
| Hình nền | Mở **Hình nền** trên thanh trên cùng. Chọn ảnh hoặc **Video từ máy** (MP4/WebM, hỗ trợ 4K), xem trước rồi bấm **Lưu giao diện**. Hai thanh trượt chỉnh riêng độ trong suốt của trình soạn thảo và Terminal. Có thể tạm dừng video ngay trên thanh trên. |
| Tệp và mô-đun | Mặc định, thư mục bài chỉ có tệp đang chạy. Trong **Gói và tệp**, đánh dấu mô-đun bạn muốn bài này được đọc rồi bấm **Lưu**. Mỗi lần chạy có thư mục bài và thư mục tạm mới. |
| Thư viện mẫu | 8 bài về biến, nhập liệu, vòng lặp, dữ liệu và toán học. Tìm theo tên, chủ đề, tên tệp hoặc mô tả. Mở lại một mẫu sẽ quay về bản bạn đã sửa. |
| Thiết bị và hiển thị | Bài làm và giao diện sáng/tối được lưu trong trình duyệt. Máy tính hiển thị mã và kết quả cạnh nhau. Điện thoại xếp hai khung theo chiều dọc và thu thanh bên vào nút menu. |

Trang mở đầu tự chạy bài chào mẫu khi không gian chỉ còn tệp mẫu nguyên bản. Các tệp bạn tự viết chạy khi bạn bấm **Chạy mã**. Bản local, GitHub Pages và Vercel có vùng lưu bài riêng. Dùng tải xuống và nhập tệp để chuyển bài giữa các địa chỉ. Bài làm có thể mất khi xóa dữ liệu trang hoặc đóng phiên riêng tư.

Kéo tay nắm có vạch chéo ở chân trình soạn thảo hoặc Terminal để đổi kích thước. Trên máy tính, hai khung chia sẻ chiều rộng và có chiều cao riêng. Khi xếp dọc trên điện thoại, bạn chỉnh được cả hai chiều của từng khung độc lập. Bạn cũng có thể bấm tay nắm (hoặc dùng Tab rồi Enter), chỉnh hai thanh trượt bằng phím mũi tên và chọn **Mặc định** để đặt lại. Trình duyệt nhớ kích thước riêng cho hai kiểu bố cục.

Ở chế độ sáng, cả ảnh và video nền hiển thị nguyên màu. Trong **Hình nền → Nền toàn trang → Ảnh của tôi**, chọn ảnh và bấm **Lưu giao diện**. Hai thanh độ trong suốt điều chỉnh riêng từng khung. Chọn **100%** để thấy trọn màu ảnh xuyên qua khung đó. Khi bôi đen mã, chữ và nền vùng chọn dùng một cặp màu tương phản theo giao diện sáng hoặc tối. Hiệu ứng neon tuân theo cài đặt giảm chuyển động của thiết bị.

Khi dùng ảnh hoặc video ở chế độ sáng và đặt **độ trong suốt của trình soạn thảo từ 50%**, chữ thường, số dòng và màu cú pháp chuyển sang tông sáng. Bóng tối mảnh quanh chữ giúp đọc mã khi video chuyển từ cảnh tối sang cảnh sáng. Bạn có thể thử trực tiếp bằng thanh trượt trong **Hình nền**.

### Lưu và gọi lại một đoạn mã

1. Mở **Gọi tắt lệnh** cạnh nút **Chạy mã**. Thử lệnh mẫu `/bien-a`, hoặc bấm **Tạo lệnh** để thêm lệnh riêng.
2. Nhập tên, chẳng hạn `/in-binh-phuong`, và đoạn mã muốn lưu. Bạn cũng có thể bôi đen mã trong trình soạn thảo trước khi chọn **Tạo lệnh** để điền sẵn đoạn đó.
3. Gõ tên gọi trên một dòng riêng rồi nhấn **Tab**. Khi gõ một phần tên, bạn có thể chọn một gợi ý. Trên điện thoại, chạm **Chèn** trong danh sách. Đoạn mã nhiều dòng được chèn theo mức thụt lề tại con trỏ. Dùng **Ctrl+Z** để hoàn tác.

4. Để đánh dấu lệnh hay dùng, bấm **☆** cạnh tên. Ngôi sao chuyển thành **★**. Quay lại vùng mã, gõ một dấu `/` trên dòng trống (có thể đã thụt lề). Nhóm yêu thích xuất hiện đầu danh sách gợi ý. Dùng **↑**, **↓** và **Enter** để chèn hoặc bấm vào tên. Chạm lại **★** để bỏ đánh dấu.
5. Dùng ô tìm trong **Gọi tắt lệnh** để lọc theo đúng chữ hoa và chữ thường. Chọn **Sửa** để đổi tên, sửa mã hoặc chọn **Xóa lệnh** rồi xác nhận. Đổi tên vẫn giữ ngôi sao.

| Bạn lưu | Khi sử dụng |
| --- | --- |
| `/bien-a` → `a=int(input("nhập a:"))` | Gõ `/bien-a` rồi nhấn **Tab** để chèn dòng nhập số nguyên. |
| `/In` → `print(1)` và `/in` → `print(2)` | Cả hai cùng nằm dưới vạch **I**. Gõ `/I` chỉ gợi ý tên bắt đầu bằng chữ I hoa. |
| `/anh-tuan`, `/Ánh`, `/bien-a`, `/Đếm`, `/2-so` | Danh sách chia thành các nhóm **A**, **B**, **D**, **#**. Chữ cái tiếng Việt có dấu xếp cùng chữ cái gốc. Số, ký hiệu và chữ ngoài A–Z vào nhóm **#** ở cuối. |

Mỗi nhóm xếp tên theo thứ tự tiếng Anh. Tên có thể dùng chữ, số, dấu gạch ngang và gạch dưới. Các lệnh cũ giữ nguyên cách viết khi nâng cấp. Danh sách và ngôi sao dùng chung cho các tệp trên cùng địa chỉ và vẫn còn sau khi tải lại. Web lưu bằng IndexedDB và không đặt giới hạn số lệnh. Dung lượng thực tế phụ thuộc trình duyệt. Local, GitHub Pages và Vercel có danh sách riêng.

### Sắp xếp bài theo thư mục

Bài đã lưu từ bản cũ xuất hiện ở **Ngoài thư mục** sau khi tạo thư mục đầu tiên. Để tạo bài ngay trong một thư mục, dùng nút **⋯** cạnh tên thư mục và chọn **Tạo tệp tại đây**. Khi dùng dấu `+` trên thanh bên, bạn có thể chọn thư mục ở ô **Lưu trong**. Tệp nhập từ máy được đưa vào thư mục của tệp đang mở.

Kéo tệp tới nửa trên hoặc nửa dưới của một hàng để đặt trước hoặc sau tệp đó. Thả lên tên thư mục để đặt ở cuối thư mục, kể cả khi thư mục đang thu gọn. Thả lên **Ngoài thư mục** để đưa tệp ra ngoài. Trên màn hình cảm ứng hoặc khi dùng bàn phím, mở **⋯ → Di chuyển**, chọn thư mục đích và vị trí. Tên tệp có thể giống nhau ở hai thư mục khác nhau. Khi chạy hoặc xuất notebook, hãy chọn các mô-đun có tên riêng trong **Gói và tệp**.

### Màu mã và gợi ý lỗi

Khi gõ `import sympy as sp` rồi `x = sp.symbols("x")`, bạn sẽ thấy tên thư viện, biến, tên hàm và chuỗi có màu riêng. Sau khi bạn ngừng gõ khoảng nửa giây, Ruff kiểm tra tệp đang mở ngay trên thiết bị. Lần kiểm tra đầu tiên cần tải bộ phân tích đi kèm trang. Các lần sau dùng lại bộ phân tích trong cùng thẻ trình duyệt.

Ngoặc, dấu phân cách, ký tự thoát, decorator, chú thích kiểu và phần định dạng của f-string cũng có màu theo giao diện. Nếu gõ `np.array([1])` trước khi khai báo `np`, bảng gợi ý `import numpy as np`. Thử `pritn(1)`, `improt math`, `if True` thiếu dấu hai chấm, hoặc `[1 2]` thiếu dấu phẩy để xem từng gợi ý. Bấm một mục để tới dòng cần sửa. Bảng tự cập nhật khi bạn gõ tiếp.

Khi chạy, Terminal hiện traceback cho lỗi phụ thuộc vào thư viện hoặc dữ liệu thực tế. Ví dụ, `import numppy` có thể nhận gợi ý `numpy`. Một tên mới hợp lệ hoặc một phép tính cho ra kết quả khác ý định vẫn cần người viết kiểm tra bằng dữ liệu mẫu. Chạy `npm run test:editor` để rà các đoạn mã mẫu, màu cú pháp và gợi ý tiếng Việt sau mỗi lần sửa.

Ruff cũng nhắc khi từ điển lặp khóa, như `{"điểm": 7, "điểm": 9}`, hoặc khi dấu phẩy trong `if (a, b):` khiến điều kiện luôn đúng. Khi chạy, Terminal giữ traceback và bổ sung gợi ý cho chỉ số ngoài phạm vi, khóa không tồn tại, chia cho 0, chuỗi không đổi được sang số, phép toán giữa chuỗi và số, hoặc dùng dấu `()` với giá trị không gọi được. Ví dụ, nếu `tuoi = input()` rồi `print(tuoi + 1)` báo lỗi, dùng `int(tuoi)` khi dữ liệu nhập là số nguyên. [Ngoại lệ Python 3.12](https://docs.python.org/3.12/library/exceptions.html) · [Ruff F601](https://docs.astral.sh/ruff/rules/multi-value-repeated-key-literal/) · [Ruff F634](https://docs.astral.sh/ruff/rules/if-tuple/)

### Khi chạy lại một bài

Khi mở bài ở chế độ mặc định, web tải lõi WebAssembly và thư viện chuẩn song song với việc mở bộ chạy. Nếu đầu bài có lệnh import một thư viện đi kèm như NumPy, web có thể tải trước cả gói và các thư viện mà gói đó cần. Bạn có thể bấm **Chạy mã** ngay trong lúc này. NumPy, SciPy và SymPy còn có bytecode dựng sẵn để giảm thời gian biên dịch khi import. Trên trình duyệt mới, thời gian đến kết quả đầu tiên phụ thuộc mạng, thiết bị và thư viện của bài.

Các mô-đun thư viện chuẩn dùng lúc khởi động có sẵn bytecode trong `python_stdlib.zip`, cùng với mã nguồn để xem trợ giúp và truy vết lỗi. Bộ chạy cũng biên dịch phần điều khiển và nạp gói một lần trong phiên. Khi chạy lại đúng nội dung tệp vừa chạy thành công, Python dùng lại mã đã biên dịch của tệp. Khi bạn sửa bài, lần chạy kế tiếp biên dịch nội dung mới.

Những lần chạy sau trong cùng phiên dùng lại thư viện đã nạp. Bạn có thể sửa mã, thêm lệnh import hoặc đổi dữ liệu nhập rồi bấm **Chạy mã**. Biến của chương trình bắt đầu lại từ đầu. Hai thư mục `/home/pyodide` và `/tmp` được tạo mới cho từng lượt. Một số trạng thái bên trong thư viện, chẳng hạn tùy chỉnh toàn cục của NumPy, có thể được giữ trong phiên.

Đổi bài, thay đổi quyền trong **Gói và tệp**, dừng chương trình hoặc tải lại trang sẽ kết thúc phiên. Phiên cũng được giải phóng sau lỗi, khi bài còn tác vụ asyncio đang chờ lúc kết thúc hoặc sau 10 phút nghỉ giữa hai lượt. Nếu muốn đặt lại toàn bộ trạng thái thư viện, hãy tải lại trang.

### Phím tắt

| Phím | Tác dụng |
| --- | --- |
| `Ctrl+B` hoặc `Ctrl+Enter` (⌘ trên Mac) | Chạy hoặc dừng chương trình |
| `Shift+F5` | Dừng chương trình, kể cả khi đang chờ nhập |
| `Enter` trong dòng nhập Terminal | Gửi một dòng, kể cả dòng trống |
| `Ctrl+D` trong dòng nhập Terminal | Báo kết thúc luồng nhập |
| `Ctrl+S` hoặc `⌘+S` | Lưu trên trình duyệt và tải tệp đang mở |
| `Ctrl+F` hoặc `⌘+F` trong vùng mã | Tìm trong tệp |
| `Ctrl+Shift+M` hoặc `⌘+Shift+M` trong vùng mã | Mở danh sách lỗi và gợi ý |
| `F8` trong vùng mã | Đến chỗ được đánh dấu tiếp theo |
| `Tab` / `Shift+Tab` | Tăng / giảm thụt lề |
| `Esc`, sau đó `Tab` | Rời trình soạn thảo bằng bàn phím |
| `Esc` | Thoát chế độ mở rộng hoặc đóng hộp thoại |

### Thử nhập trực tiếp trong Terminal

Tạo một tệp trống, dán đoạn mã dưới đây và nhấn **Ctrl+B**. Khi Terminal hỏi từng câu, nhập câu trả lời rồi nhấn Enter. Ví dụ nhập `An` rồi `7` sẽ in ra `An: 49`.

```python
ten = input("Tên: ")
n = int(input("Số: "))
print(f"{ten}: {n ** 2}")
```

Để chuyển một bài mẫu đang dùng dữ liệu có sẵn sang nhập trực tiếp, mở **Đầu vào → Nguồn nhập liệu → Nhập ngay trong Terminal** rồi chạy lại. Nhập trực tiếp sử dụng khả năng tạm dừng WebAssembly của trình duyệt (JSPI). Với trình duyệt chưa hỗ trợ, chọn **Dùng các dòng nhập sẵn**.

### Thử import giữa hai tệp

Tạo tệp `cong_cu.py` và nhập:

```python
def binh_phuong(x):
    return x ** 2
```

Tạo tệp `bai_tap.py`. Trong **Gói và tệp**, đánh dấu `cong_cu.py` rồi bấm **Lưu**. Nhập hai dòng dưới đây và chạy `bai_tap.py`. Terminal sẽ in `49`.

```python
from cong_cu import binh_phuong
print(binh_phuong(7))
```

## 4. Tìm đúng tệp để sửa

| Tệp hoặc thư mục | Vai trò |
| --- | --- |
| `index.html` | Nội dung tiếng Việt, bố cục thanh bên, hai bảng làm việc, thư viện và hộp thoại. |
| `src/style.css` | Bố cục, màu sáng/tối, nút, thẻ bài, các điểm chuyển giao diện theo chiều rộng màn hình. |
| `src/editor-colors.css` | Màu cú pháp Python và kiểu hiển thị hàng tệp. |
| `src/appearance.js`, `src/appearance-store.js`, `src/background-photo.js`, `src/background-video.js` | Xem trước và lưu ảnh, video nền cùng độ trong suốt trên thiết bị. |
| `src/terminal.js`, `src/sandbox.js`, `public/sandbox.html` | Dựng khung cách ly, chuyển các tài nguyên công khai và trả dòng nhập qua kênh riêng cho từng lượt chạy. `public/terminal-sw.js` gỡ đăng ký bản cầu nối cũ khi trình duyệt cập nhật. |
| `src/main.js` | Điều hướng, nút bấm, quản lý tệp, lọc mẫu, chủ đề, phím tắt và giao tiếp với Web Worker. |
| `src/editor.js` | Ánh xạ vai trò cú pháp sang nhóm màu CodeMirror, cấu hình thời gian chờ kiểm tra và bảng lỗi. Đổi bảng màu từng giao diện trong `src/editor-colors.css`. |
| `src/python-lint-worker.js`, `src/python-lint-rules.js` | Nạp Ruff WebAssembly trên luồng riêng. Tệp quy tắc chọn phiên bản Python, các phép kiểm tra và gợi ý tiếng Việt. |
| `src/python-diagnostics.js`, `scripts/editor.test.mjs` | Chuyển vị trí lỗi Ruff sang CodeMirror, chọn mức cảnh báo và kiểm thử màu cùng gợi ý trên các bài mẫu. |
| `vercel.json` | Cấu hình Vercel để phục vụ bản dựng trong `docs/` từ thư mục gốc của kho. |
| `src/examples.js` | Nội dung mặc định `starter` và các bài trong Thư viện mẫu. |
| `src/storage.js` | Đọc, ghi không gian làm việc phiên bản 1 và kiểm tra tên tệp. |
| `src/file-tree.js`, `src/editor-tools.js`, `src/code-capture.js` | Cây tệp, kéo thả, cỡ chữ và xuất ảnh toàn bộ mã cùng Terminal. |
| `src/icons.js` | Các biểu tượng Lucide được đưa vào bản dựng. |
| `public/workspace-imports.py`, `public/install-packages.py`, `public/package-loader.js` | Quét tệp của bài, nạp gói đã khai báo, phân giải các import và định tuyến các bản dựng Pyodide tới nguồn tương ứng. |
| `src/notebook.js` | Xuất tệp đang mở, các mô-đun đã chọn, đầu vào của bài và danh sách gói sang notebook Jupyter/Colab. |
| `public/runner.js` | Khởi tạo Python, chuẩn bị các mô-đun, đọc stdin, truyền kết quả và lỗi về giao diện. |
| `scripts/runtime.mjs`, `scripts/bytecode.py` | Chuẩn bị các gói toán học, kiểm tra SHA-256 theo lockfile và tạo bộ đệm bytecode cho các mô-đun thường nạp lúc khởi động. CPython đối chiếu bytecode với nội dung tệp nguồn. |
| `scripts/serve.mjs`, `Mo-AT-Python.cmd` | Máy chủ local và lối tắt Windows. |
| `vite.config.js`, `package.json`, `package-lock.json` | Đường dẫn tài nguyên tương đối, lệnh dự án và phiên bản thư viện. |
| `docs/` | Bản web đã dựng, gồm giao diện và bộ chạy Python. Máy chủ local và GitHub Pages đều phục vụ thư mục này. Sửa các tệp nguồn rồi dựng lại để cập nhật. |

**Đổi giao diện.** Mở `src/style.css`. Sửa biến `--page`, `--surface`, `--ink`, `--green` cho nền, khung, chữ và màu nhấn. Cập nhật cả khối `:root[data-theme=dark]`. Đổi màu nút chạy ở `.primary` và tiêu đề bàn làm việc ở `index.html`. Xem lại trên màn hình hẹp và rộng bằng `npm run dev`.

**Đổi bài chào mặc định.** Sửa `starter.code` và `starter.stdin` trong `src/examples.js`. Để xem như người mới, thử bằng một hồ sơ trình duyệt khác. Các tệp người học đã lưu vẫn giữ nội dung của họ.

**Chỉnh màu mã trên hình nền.** Trong `src/appearance.js`, hàm `apply()` đặt `data-editor-contrast` khi có ảnh hoặc video và độ trong suốt đạt ngưỡng. Sửa bảng màu `--code-ink`, `--code-muted`, `--tok-*` và bóng chữ `--code-shadow` ở `src/editor-colors.css`. Màu của đoạn đang bôi đen có biến `--selection-*` riêng. Sau khi sửa, thử độ trong suốt 0%, 50% và 100% với cả vùng sáng lẫn vùng tối của cùng hình nền.

## 5. Thêm bài mẫu

Thêm phần tử sau vào mảng `examples` trong `src/examples.js`. Mỗi `id` và `file` cần duy nhất. Danh sách chủ đề và bộ lọc tự lấy giá trị từ mảng.

```js
{
  id: 'tong-tu-1-den-n',
  file: 'tong.py',
  name: 'Tổng từ 1 đến n',
  topic: 'Toán học',
  icon: 'calculator',
  color: 'green',
  description: 'Tính tổng các số nguyên từ 1 đến n.',
  stdin: '10',
  code: `n = int(input("n = "))
print(sum(range(1, n + 1)))`
}
```

Các màu thẻ có sẵn là `green`, `orange` và `purple`. Chọn tên icon từ `src/icons.js`. Mở **Thư viện mẫu** để xem các ví dụ. Chạy ví dụ trên với đầu vào `10` và kiểm tra kết quả `55`.

## 6. Thêm chức năng mới

Ví dụ thêm một nút **Sao chép mã** vào thanh công cụ của trình soạn thảo:

1. Trong `index.html`, thêm `<button id="copy-code" class="secondary" type="button">Sao chép mã</button>` bên cạnh nút tải xuống.
2. Trong `src/main.js`, thêm đoạn sau gần hàm `download()`. Hàm `current()` trả về tệp đang mở, còn `notify()` hiển thị thông báo ngắn.
3. Chạy bản dev, chọn hai tệp khác nhau và thử dán kết quả vào một tệp trống. Kiểm tra ở cả giao diện sáng và tối.

```js
$('copy-code').onclick = async () => {
  try {
    await navigator.clipboard.writeText(current().code)
    notify('Đã sao chép mã.')
  } catch {
    notify('Hãy chọn mã và dùng Ctrl+C hoặc ⌘+C.')
  }
}
```

**Thay đổi bộ chạy.** Giao diện gửi tên tệp, mã, stdin và mã các tệp đã chọn tới `public/runner.js`. Worker phát các thông điệp `packages`, `running`, `text`, `done` hoặc `failure`. Nút Dừng kết thúc worker. Khi mã gọi `plt.show()`, backend Matplotlib trong `src/matplotlib-backend.py` vẽ ảnh PNG trong worker. Thông điệp `plot` chuyển ảnh tới `src/plots.js` để hiển thị ngay trong Terminal. Nhấn vào hình để phóng to hoặc tải ảnh PNG. Bản hiện tại hiển thị đồ thị tĩnh.

### Import thư viện

**Gói đi kèm.** Bản local có Matplotlib 3.8.4, pandas 2.2.3, SciPy 1.14.1, NumPy 2.0.2, SymPy 1.13.3, mpmath 1.3.0, micropip và các phụ thuộc tương ứng. Bạn có thể chạy các bài dùng chúng khi ngắt Internet. Khi truy cập web công khai, trình duyệt tải những tệp cần thiết từ địa chỉ AT Python đang mở.

**Tự tìm gói.** Bấm **Chạy mã** sau khi viết `import` hoặc `from … import …`. AT Python đọc các lệnh import trong bài và trong các tệp Python mà bài đó sử dụng. Bộ nạp ưu tiên mô-đun có sẵn và tra danh mục Pyodide. Tên import ngoài danh mục sẽ báo để bạn chọn tệp hoặc khai báo gói. Muốn tải gói ngoài bản đóng sẵn, mở **Gói và tệp**, bật quyền Internet cho bài hiện tại và bấm **Lưu**.

**Tên gói khác tên import.** Trong **Gói và tệp**, điền tên phân phối, mỗi dòng một tên, rồi bấm **Lưu**. Ví dụ khai báo `python-slugify` và viết `from slugify import slugify`. Cũng có thể chọn phiên bản, ví dụ `humanize==4.12.3`. Danh sách gần nhất được lưu để điền lại hộp thoại. Quyền dùng Internet và các tệp được chia sẻ áp dụng riêng cho từng bài trong phiên hiện tại. Tải lại trang sẽ tắt các quyền này. Khai báo rõ tên gói nếu chương trình dùng import động. Với quyền Internet đã bật, cũng có thể dùng `import micropip` và `await micropip.install("tên-gói")`.

**Thử pandas và SciPy.**

```python
import pandas as pd
from scipy.linalg import det

print(pd.Series([2, 4, 6]).mean())  # 4.0
print(det([[1, 2], [3, 4]]))       # xấp xỉ -2
```

**Giới hạn trình duyệt.** PyPI cung cấp nhiều bản dựng cho những hệ điều hành và phiên bản Python khác nhau. AT Python chạy được các gói có wheel Python thuần hoặc phù hợp với môi trường WebAssembly và các phụ thuộc của chúng. Thư viện cần driver GPU, tiến trình hệ điều hành, cửa sổ desktop hoặc extension native có thể cần kernel CPython.

**Chạy bằng Jupyter hoặc Google Colab.** Trong **Gói và tệp → Xuất notebook**, tải tệp `.ipynb` rồi mở bằng Jupyter trên máy hoặc tải vào Colab. Các ô mã khôi phục các tệp đã chọn vào một thư mục tạm, liệt kê thư viện cần thiết rồi chạy bài với đầu vào đã chọn. Mặc định `allow_pip = False`. Chỉ đổi thành `True` sau khi xem danh sách gói. Notebook chạy với quyền của kernel trên máy hoặc Colab. Chọn kernel có phiên bản Python, hệ điều hành và phần cứng phù hợp. Việc xuất notebook diễn ra trên thiết bị của bạn.

**Ví dụ SymPy.**

```python
import sympy as sp

a = sp.Array([1, 2, 3, 4])
print(a)  # [1, 2, 3, 4]
```

Với NumPy, dùng `import numpy as np` rồi gọi `np.array([1, 2, 3, 4])`. Tên hàm, lớp và mô-đun trong Python phân biệt chữ hoa với chữ thường. Dùng `a[0]` để lấy phần tử đầu tiên sau khi tạo mảng.

**Đóng gói thêm thư viện để học ngoại tuyến.** Thêm tên phân phối có trong lockfile vào danh sách ở `scripts/runtime.mjs`, rồi chạy `npm run build`. Script lấy cả phụ thuộc, kiểm tra SHA-256 và tạo danh mục cho bộ nạp. Danh mục vừa mô tả tên import vừa xác định tài nguyên nào cần lấy từ CDN. Sau khi thử, commit cả mã nguồn lẫn `docs/`. Thư viện đồ họa có thể cần thêm giao diện để hiển thị kết quả.

**Dữ liệu đã lưu.** Khóa `pylab.workspace.v1` chứa phiên bản, ID tệp đang mở, danh sách gói `requirements` và danh sách tệp gồm ID, tên, mã, stdin và nguồn bài mẫu. Khóa `pylab.theme` chứa tùy chọn sáng/tối. `pylab.appearance.v1` lưu loại hình nền, màu, độ đậm và ảnh đã thu nhỏ trên thiết bị. Tùy chọn nguồn nhập `inputMode` được lưu theo tệp. Nếu đổi cấu trúc, thêm bước chuyển dữ liệu cũ trong `readWorkspace()` và thử với bài đã lưu.

### Quyền của một lần chạy

Ảnh nền JPG, PNG và WebP được kiểm tra định dạng thực, giới hạn 8 MB và 32 triệu điểm ảnh. AT Python vẽ lại ảnh thành JPEG rồi lưu bản thu nhỏ trong trình duyệt. Việc chọn ảnh, xem trước và lưu diễn ra trên thiết bị. Video được phát trực tiếp từ bản sao trên thiết bị, giữ độ phân giải gốc và tắt tiếng. Ảnh toàn trang đã lưu ở bản cũ vẫn được đọc. Hình nền mới và tùy chỉnh được lưu bằng IndexedDB khi trình duyệt hỗ trợ. Đóng hộp thoại sẽ bỏ thay đổi chưa lưu.

Mỗi phiên có một iframe sandbox chỉ có quyền chạy script. Worker Python có origin riêng dạng opaque. Mỗi lần chạy, trang mở một kênh thông báo riêng, gửi lại nội dung hiện tại của các tệp được cấp quyền và chỉ chuyển dòng nhập khi Terminal yêu cầu. Lớp trung gian phục vụ tài nguyên trong danh mục phát hành. Các gói Pyodide được kiểm tra SHA-256 theo lockfile.

**Bảo trì cơ chế dùng lại Python.** `runOrStop()` trong `src/main.js` tạo khóa phiên từ ID và tên bài, danh sách tệp được chia sẻ, quyền mạng và khai báo gói. `src/sandbox.js` quản lý iframe, thời gian nghỉ và kênh liên lạc cho từng lượt. Trong `public/runner.js`, `loadPyodide()` chạy lúc tạo phiên. Mỗi lượt có bộ biến mới, hai thư mục MEMFS mới và các luồng nhập/xuất riêng. Khi hoàn tất, bộ chạy gỡ các mô-đun của bài và đóng các hình Matplotlib. `public/package-loader.js` cùng `public/install-packages.py` kiểm tra import mới. Khi sửa cách cấp quyền, cập nhật khóa phiên và thử cả thao tác thu hồi quyền giữa hai lượt.

**Kiểm tra tốc độ sau khi sửa.** Mở thẻ Network trong công cụ nhà phát triển của trình duyệt. Chạy `import numpy as np; print(np.arange(10).sum())` hai lần rồi đổi `10` thành `12` và chạy tiếp. Kết quả phải lần lượt là `45`, `45`, `66`. Trong cùng phiên chỉ cần một lượt tải `pyodide.asm.wasm` và wheel NumPy. Khi so sánh tốc độ, đo từ lúc bấm **Chạy mã** đến lúc có kết quả. Đồng hồ ở chân Terminal bắt đầu sau bước chuẩn bị Python và thư viện.

Mặc định Worker có chính sách `connect-src 'none'`. Khi bạn bật quyền Internet trong **Gói và tệp**, mã trong bài và các thư viện của nó có thể kết nối tới PyPI và kho tệp PyPI. Trang soạn thảo chỉ tải các archive Pyodide có tên và hash đã biết từ jsDelivr. Dùng các gói đóng sẵn nếu bài cần xử lý dữ liệu riêng.

Bài làm và đầu vào được lưu trong bộ nhớ trang của hồ sơ trình duyệt. Trên GitHub Pages, các dự án dưới cùng giao thức và hostname dùng chung origin. Hãy giữ mật khẩu và token GitHub ngoài bài tập và notebook. AT Python không yêu cầu đăng nhập tài khoản GitHub.

Để chạy các kiểm tra quyền với dữ liệu giả, dùng `npm run test:security`. Khi sửa mã khởi động trong `public/sandbox.html`, cập nhật SHA-256 trong thẻ CSP tương ứng và chạy lại bộ kiểm tra.

## 7. Cập nhật web trên GitHub Pages

Chỉnh mã nguồn trong thư mục dự án và thử trên máy. Sau đó:

```sh
npm run build
git status
git add -- docs src public scripts index.html package.json package-lock.json vite.config.js vercel.json README.md BAN-GIAO-AT-PYTHON.md
git diff --cached --name-only
git commit -m "Cap nhat bai mau Python"
git push origin main
```

Lệnh build cập nhật thư mục `docs/`. Commit cả mã nguồn lẫn các thay đổi trong `docs/`, sau đó đẩy lên `main`. GitHub Pages tự triển khai nội dung đã dựng. Trong **Settings → Pages**, nguồn là **Deploy from a branch → main → /docs**. Vào **Actions → pages build and deployment** để xem trạng thái. Nếu chỉ chỉnh README, bạn có thể commit và push ngay.

Trước khi xuất bản, thử chạy một bài mẫu, một bài có `input()`, một lỗi cú pháp, hai tệp có `import` và một vòng lặp cần dừng. Tải lại trang để kiểm tra bài còn nguyên. Nếu web hiện giao diện nhưng không chạy Python, kiểm tra các tệp `runner.js` và `runtime/pyodide.asm.wasm` được phục vụ cùng đường dẫn với `index.html`. Giữ `base: './'` trong cấu hình Vite để web chạy dưới đường dẫn tên kho.

### Xuất bản cùng bản dựng lên Vercel

Dự án Vercel `at-python` đã kết nối với kho `anhtuan13112007-bit/pylab-studio`. Nhánh production là `main` và thư mục gốc là `.`. Nếu thiết lập lại từ đầu, kết nối tài khoản GitHub trong **Account → Authentication**, cấp quyền ứng dụng Vercel cho kho này rồi chọn **Settings → Git → Connect** trong dự án hiện có. [Quản lý dự án trên Vercel](https://vercel.com/anhtuan13112007-5937/at-python)

Với kết nối Git đang hoạt động, mỗi lần đẩy lên `main`, Vercel tự chạy `npm ci`, `npm run build` và xuất bản thư mục `docs/` theo `vercel.json`. Trong **Deployments**, kiểm tra commit mới nhất đã đạt **Ready** ở môi trường **Production**. GitHub Pages và lối tắt local dùng bản `docs/` đã lưu trong kho, nên khi sửa ứng dụng hãy dựng lại và commit cả thư mục đó.

Bài làm được lưu riêng theo địa chỉ web. Để chuyển bài giữa local, GitHub Pages và Vercel, hãy xuất rồi nhập tệp `.py`.

Khi thay màu hoặc quy tắc bắt lỗi, thử đoạn SymPy ở trên ở cả giao diện sáng lẫn tối. Xóa dấu hai chấm sau một câu `if`, sửa lại rồi thử một tên chưa khai báo. Kiểm tra các dấu lỗi xuất hiện và biến mất đúng dòng trên cả bản local lẫn bản đã triển khai.

## 8. Những trang đã tham khảo

- Cách vào thẳng môi trường thực hành từ trình duyệt. [Google Colab](https://developers.google.com/colab)
- Bài mẫu có thể mở và chạy từ cùng một không gian học. [Online Python](https://www.online-python.com/)
- Thao tác chạy, xem đầu ra, đổi chủ đề và tải tệp. [Programiz](https://www.programiz.com/python-programming/online-compiler/)
- Cách chia nội dung học bằng tiêu đề ngắn và lời dẫn tiếng Việt. [Dũng Lại Lập Trình](https://www.dunglailaptrinh.com/)
- Tài liệu kỹ thuật cho bộ chạy Python, trình soạn thảo và triển khai. [Pyodide](https://pyodide.org/en/0.27.7/), [CodeMirror](https://codemirror.net/docs/), [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
