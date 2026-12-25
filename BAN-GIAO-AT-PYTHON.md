# AT Python · Hồ sơ bàn giao

Cập nhật ngày 30/11/2026. AT Python là phòng thực hành Python bằng tiếng Việt. Mã chạy ngay trong trình duyệt bằng CPython 3.12.7 qua Pyodide 0.27.7. Người học có thể mở web và bắt đầu gõ ngay.

## Địa chỉ và bản đang sửa

| Nơi | Đường dẫn hoặc vị trí | Mục đích |
| --- | --- | --- |
| Web chính | [at-python.vercel.app](https://at-python.vercel.app/) | Địa chỉ cố định để học và chia sẻ |
| GitHub Pages | [Mở bản Pages](https://anhtuan13112007-bit.github.io/pylab-studio/) | Phục vụ thư mục `docs/` đã commit |
| Mã nguồn | [anhtuan13112007-bit/pylab-studio](https://github.com/anhtuan13112007-bit/pylab-studio) | Nhánh phát hành `main` |
| Vercel | [Deployments](https://vercel.com/anhtuan13112007-5937/at-python/deployments) · [Cài đặt Git](https://vercel.com/anhtuan13112007-5937/at-python/settings/git) | Dự án `at-python`, xem commit, trạng thái và nhật ký build |
| GitHub | [Actions](https://github.com/anhtuan13112007-bit/pylab-studio/actions) · [Lịch sử thay đổi](https://github.com/anhtuan13112007-bit/pylab-studio/commits/main/) | Theo dõi bản Pages và tìm phiên bản cũ |
| Bản Windows | `D:\WEB VIBE CODE HỌC TẬP\Online python` | Mở `Mo-AT-Python.cmd`. Địa chỉ mặc định là `http://127.0.0.1:4173` |
| Hướng dẫn sử dụng | [README.md](README.md) | Học bằng bài mẫu, xem phím tắt, thêm mô-đun và xuất notebook |

## Tính năng đang có

| Khu vực | Thao tác và hành vi |
| --- | --- |
| Soạn mã | CodeMirror tô màu từ khóa, biến, hàm, thuộc tính, lớp, số, chuỗi, chú thích, toán tử và dấu câu. Có tìm kiếm, hoàn tác, gấp khối, khớp ngoặc, thụt lề, số dòng và vị trí con trỏ. |
| Gợi ý lỗi | Ruff chạy trong Web Worker sau khoảng 550 ms ngừng gõ. Dấu gạch dưới, dấu ở lề và bảng tiếng Việt chỉ vị trí cần sửa. `F8` chuyển tới lỗi tiếp theo. `Ctrl+Shift+M` mở bảng. |
| Chạy và dừng | Dùng nút **Chạy mã**, `Ctrl+B` hoặc `Ctrl+Enter`. `Shift+F5` dừng cả chương trình đang lặp hoặc chờ nhập. Terminal hiển thị kết quả, traceback và thời gian chạy. |
| Nhập liệu | Dùng `input()` trực tiếp trong Terminal trên trình duyệt hỗ trợ JSPI, hoặc chuẩn bị sẵn các dòng trong thẻ **Đầu vào**. `Ctrl+D` báo hết đầu vào. |
| Tệp và lưu bài | Tạo, đổi tên, xóa, tải xuống hoặc nhập tệp `.py`. Bài được tự lưu trên thiết bị. Trong **Gói và tệp**, chọn những tệp khác trong bài mà chương trình được phép import. |
| Bài mẫu | Tám bài có thể tìm theo tên, chủ đề và mô tả. Bao gồm chào hỏi, Fibonacci, kim tự tháp sao, nhập liệu, trung bình, số nguyên tố, đếm từ và phương trình bậc nhất. |
| Gọi tắt lệnh | Lưu tên phân biệt hoa và thường. Danh sách chia nhóm A–Z. Bấm ☆ để đánh dấu yêu thích, gõ / ở đầu dòng để thấy các lệnh có sao trước. Tab chèn tên chính xác. Dữ liệu IndexedDB cũ được chuyển theo cách viết gốc. |
| Sắp xếp bài | Enter xác nhận tạo tệp. Tạo thư mục từ thanh bên, kéo tệp để sắp xếp hoặc dùng **⋯ → Di chuyển**. Thư mục, thứ tự và bài cũ cùng lưu dưới khóa workspace hiện hành. |
| Chụp và đổi cỡ chữ | Máy ảnh lấy toàn bộ mã, gồm dòng đang gấp, và có thể kèm toàn bộ kết quả cùng đồ thị ở Terminal. Ảnh dài được chia trang và tải chung thành ZIP. Toán tử `!=` giữ nguyên hai ký tự. Hai nút kính lúp chỉnh cỡ chữ từ 70% đến 200%. |
| Thư viện và đồ thị | Đi kèm NumPy, SymPy, SciPy, pandas, Matplotlib, mpmath và micropip. Xem hình Matplotlib trong giao diện và tải PNG. Có thể bật Internet riêng cho bài để nạp gói tương thích. |
| Notebook | Xuất bài, các mô-đun đã chọn và đầu vào thành `.ipynb` để mở bằng Jupyter hoặc Colab. |
| Giao diện | Chế độ sáng/tối, ảnh hoặc video nền từ thiết bị, nút tạm dừng video, chỉnh độ trong suốt của hai khung. Màu chữ thích ứng với nền trong suốt. Vùng chọn dùng màu tương phản. |
| Bố cục và chuột | Kéo tay nắm hoặc dùng hộp chỉnh kích thước để đổi rộng/cao. Hai khung chia chiều rộng trên máy tính và xếp dọc trên màn hình nhỏ. Có thể thu thanh trên và thanh bên. Hiệu ứng neon áp dụng cho các điều khiển ngoài vùng code và Terminal. |

Bản local, Pages và Vercel lưu bài theo từng địa chỉ. Khi muốn chuyển bài giữa các bản, tải tệp `.py` về rồi nhập lại. Khóa lịch sử `pylab.workspace.v1` vẫn dùng sau khi đổi tên web để giữ bài cũ trong cùng trình duyệt và địa chỉ.

## Sửa đúng nơi

| Việc cần sửa | Tệp |
| --- | --- |
| Bố cục, lời dẫn, nút và hành vi | `index.html`, `src/style.css`, `src/main.js` |
| Màu từng vai trò cú pháp, vùng chọn, bảng lỗi | `src/editor.js`, `src/editor-colors.css` |
| Kiểm tra Python khi gõ | `src/python-lint-rules.js` chọn quy tắc và gợi ý, `src/python-lint-worker.js` nạp Ruff, `src/python-diagnostics.js` đặt dấu lỗi theo tọa độ UTF-16 |
| Chạy Python, nhập/xuất và lỗi khi chạy | `src/sandbox.js`, `src/terminal.js`, `public/sandbox.html`, `public/runner.js` |
| Thư viện, quyền và import giữa các tệp | `scripts/runtime.mjs`, `public/package-loader.js`, `public/workspace-imports.py`, `public/install-packages.py`, `src/run-permissions.js` |
| Bài mẫu, lưu bài, xuất notebook | `src/examples.js`, `src/storage.js`, `src/notebook.js` |
| Kéo thả, chụp PNG, thu phóng | `src/file-tree.js`, `src/code-capture.js`, `src/editor-tools.js`, hộp thoại trong `src/main.js` |
| Gọi tắt lệnh | `src/snippet-store.js` lưu lệnh, `src/snippet-dialog.js` quản lý danh sách, `src/snippet-editor.js` nhận tên gọi và chèn mã trong CodeMirror. |
| Tăng tốc lần đầu | `scripts/bytecode.py` dựng bộ đệm từ wheel đã xác minh. `src/main.js` yêu cầu chuẩn bị bộ chạy và các gói nội bộ đầu bài. `public/package-loader.js` nạp nhiều gói trong một đợt. |
| Hình nền, kích thước, hiệu ứng, đồ thị | `src/appearance*.js`, `src/background-*.js`, `src/pane-sizing.js`, `src/pointer-effects.js`, `src/plots.js`, `src/matplotlib-backend.py` |
| Build và phát hành | `package.json`, `package-lock.json`, `vite.config.js`, `vercel.json`, `scripts/serve.mjs` |
| Kiểm thử hồi quy | `scripts/editor.test.mjs` cho màu và gợi ý, `scripts/security.test.mjs` cho quyền và vùng cách ly |

Mỗi lượt chạy tạo bộ biến và thư mục bài mới. Khi chạy lại cùng bài, trình thông dịch và các gói đã nạp được dùng lại. Đổi bài, đổi quyền, dừng chương trình, gặp lỗi chạy hoặc hết thời gian nghỉ sẽ kết thúc phiên. Đồng hồ trong Terminal đo thời gian thực thi sau bước chuẩn bị Python và gói.

## Quy trình cập nhật

1. Mở Terminal ở thư mục dự án. Cài Node.js 22.12+ và chạy `npm ci` khi mới tải kho hoặc khi lockfile đổi.
2. Chạy `npm run dev`, mở địa chỉ Vite in ra rồi sửa tệp nguồn. Khi đổi cấu trúc lưu bài, thử mở lại một bài từ phiên bản cũ.
3. Chạy `npm run test:editor`, `npm run test:security` và `npm run build`. Chạy `npm start` hoặc nhấp `Mo-AT-Python.cmd` để thử đúng bản dựng.
4. Xem `git status` và `git diff`. Commit các tệp nguồn, tài liệu và thay đổi trong `docs/`, sau đó `git push origin main`.
5. Vercel nhận push từ GitHub, chạy `npm ci`, `npm run build` và phục vụ `docs/`. Mở **Deployments**, đối chiếu mã commit của **Production** và trạng thái **Ready**. GitHub Pages dùng nguồn `main /docs`; kiểm tra tiến trình **pages build and deployment** trong Actions.

Khi sửa trực tiếp mã nguồn trên GitHub, Vercel sẽ tự dựng bản mới. Để bản mở bằng lối tắt Windows và GitHub Pages cũng có thay đổi đó, hãy lấy mã mới về, chạy build và đưa `docs/` đã dựng vào kho. Vite dùng đường dẫn tương đối để cùng một ứng dụng chạy ở cả tên miền gốc lẫn đường dẫn con của Pages.

## Thử nhanh sau một lần sửa

| Nhập hoặc thực hiện | Kết quả mong đợi |
| --- | --- |
| Gõ `np.array([1])` | Gợi ý thêm `import numpy as np`. Thêm dòng import thì dấu báo biến mất. |
| Gõ `pritn(1)`, `improt math` hoặc `print(chua_gan)` | Nhận lần lượt gợi ý `print()`, từ khóa `import` hoặc tên chưa được định nghĩa. |
| Thử `if True` thiếu `:`, `x=[1 2]`, `x=[1,2)` và chuỗi thiếu nháy đóng | Bảng lỗi gợi ý dấu hai chấm, dấu phẩy, kiểm tra cặp ngoặc hoặc đóng chuỗi. |
| Chạy `import numppy` hoặc gọi `math.squrt(4)` sau `import math` | Terminal chỉ vị trí và loại lỗi. Tên thư viện gần đúng có thể nhận gợi ý `numpy`. |
| Chạy ví dụ SymPy bên dưới hai lần | In `x**3/3` cả hai lần. Khi cùng phiên, lần sau dùng lại SymPy đã nạp. |
| Chuyển sáng/tối, bôi đen nhiều dòng và đổi hình nền | Chữ, số dòng và vùng chọn vẫn đọc được. Kéo tay nắm rồi tải lại để thử lưu kích thước. |

```python
import sympy as sp

x = sp.symbols("x")
print(sp.integrate(x**2, x))
```

Màu thể hiện vai trò cú pháp. Kiểm tra tĩnh có thể phát hiện tên chưa khai báo, còn tên thuộc tính do thư viện tạo hoặc lỗi phụ thuộc vào đầu vào thường phải chạy mới biết. Hãy dùng bài thử với kết quả đã biết cho lỗi logic và công thức toán.

## Các mốc đáng tra lại

| Commit hoặc mốc | Thay đổi |
| --- | --- |
| `8db4b30`, `a77bbf7`, `2492470` | Cách ly bộ chạy, hình nền riêng, video nền, độ trong suốt và thu thanh trên |
| `7ae3a73`, `e0d79b7` | Đổi tên AT Python, hai khung đổi kích thước, hiệu ứng chuột và vùng chọn tương phản |
| `43a8789` | Dùng lại bộ chạy và thư viện, tăng độ tương phản chữ trên nền ảnh/video |
| `7e8033b`, `d4a13c9` | Tô màu lời gọi hàm, kiểm tra bằng Ruff, đưa web lên tên miền Vercel |
| 29/11/2026 | Kết nối GitHub với dự án Vercel, dựng tự động từ mã nguồn, mở rộng màu và gợi ý tiếng Việt, thêm bộ kiểm thử trình soạn thảo và hồ sơ bàn giao |

## Soát bảo mật và vận hành (25/12/2026)

Đối chiếu với hai tài liệu về lỗi hay gặp khi vibe code (10 lỗi bảo mật API, 4 bẫy chi phí và pháp lý). AT Python là web tĩnh: không có máy chủ riêng, đăng nhập, database hay khóa API, nên phần lớn các mục không áp dụng.

| Mục | Kết quả |
| --- | --- |
| Đăng nhập, phân quyền, SQL injection, CORS, API AI, gửi tin quảng cáo | Không áp dụng. Bài làm nằm trong trình duyệt của người học |
| Lộ khóa | Không thấy khóa nào trong mã và lịch sử Git. GitHub đang bật quét khóa và chặn đẩy khóa |
| Chạy mã lạ | Đã tốt. Python chạy trong iframe cách ly, tắt mạng mặc định, gọi trang lạ bị từ chối, tài nguyên có kiểm tra SHA-256 |
| Vòng lặp vô hạn | Đã tốt. Tự dừng sau 5 phút, `Shift+F5` dừng ngay, in tối đa 65.536 ký tự |
| Thư viện | `npm audit` không có lỗ hổng, Vercel cài bằng `npm ci` |
| Header bảo vệ | **Đã sửa.** Bản Vercel thiếu các header mà `serve.mjs` có, nên web lạ có thể nhúng AT Python vào khung. Thêm vào `vercel.json`, có test giữ hai nơi khớp nhau |
| Băng thông | Lần đầu mở tải khoảng 7 MB, mở lại gần như 0. Gói Hobby không tự tính tiền thêm, vượt mức thì web bị tạm dừng. **Đã thêm** cache lâu dài cho `/assets/` |
| Khả năng tiếp cận | Kiểm bằng axe ở nền sáng, nền tối, bốn hộp thoại và thư viện mẫu; đi hết trang bằng phím Tab được. Chỉ có đồng hồ ở Terminal thiếu tương phản (3,58 lần), **đã sửa** |

GitHub Pages không cho đặt header, nên bản Pages vẫn không có lớp chống nhúng khung. Bản đó không có đăng nhập nên rủi ro thấp.

**Để lần sau, xếp theo mức cần thiết:**

1. **Mất bài khi mở hai tab** (tìm thấy khi soát, đã thử lại được). `persist()` ghi cả danh sách tệp mỗi khi tab bị ẩn hay đóng, kể cả khi không sửa gì. Sửa bài ở tab hai, đóng tab hai, rồi ghé tab một và rời đi thì bản cũ ở tab một đè lên bài mới. Hướng sửa: chỉ ghi khi có thay đổi chưa lưu, và nghe sự kiện `storage` để tab kia nhận bản mới.
2. Khi web được chia sẻ rộng: xem mục Usage của Vercel mỗi tháng. Bị tải dồn dập thì bật Attack Challenge Mode trong mục Firewall.
3. Bật Dependabot security updates trên GitHub (hiện đang tắt) để có sẵn bản vá khi thư viện có lỗ hổng.
