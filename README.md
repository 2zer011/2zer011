# 2zer011-slide

> **Yêu cầu gốc (AI đọc kỹ):**
> "Chào, tôi được thuê làm pptx, hãy làm cho tôi 1 repo github sử dụng github pagse để thuyết trình và tôi 20t"

Slide HTML chạy trên GitHub Pages. Không build, không thư viện, ES5 thuần (chạy được trên trình duyệt cũ / Win 7).

## Dành cho AI: đọc file rồi THÊM nội dung
1. Đọc README này, `index.html`, `decks/dia-chuyen-de-10a8-bai-10-1-phan-iii.html`, `assets/engine.css`, `assets/engine.js`.
2. Chỉ thêm nội dung được yêu cầu. **Không sửa** engine, các deck khác hay phần không liên quan.
3. Giữ ES5 (`var`, `function`, không arrow, không `let/const`, không `fetch`), không thêm thư viện hay CDN.
4. Xong thì xuất lại zip + báo cáo đã làm gì / còn thiếu gì.

### Thêm slide vào deck
Thêm `<section class="slide">...</section>` vào **giữa** slide mở đầu và slide kết thúc (chỗ có comment `NỘI DUNG`).
Mẫu slide nội dung:
```html
<section class="slide">
  <p class="kick fx">Phần III</p>
  <h2 class="fx d1">Tiêu đề slide</h2>
  <ul>
    <li data-step>Ý thứ nhất (hiện khi bấm)</li>
    <li data-step>Ý thứ hai</li>
  </ul>
</section>
```
- `data-step`: hiện dần theo từng lần bấm. `fx` + `d1..d4`: hiệu ứng xuất hiện khi vào slide.
- Class có sẵn: `.kick` (nhãn nhỏ), `.sub`, `.meta`, `.rule` (gạch trang trí). Khung 1280×720, tự co theo màn hình.

### Thêm deck mới
Copy `decks/dia-chuyen-de-10a8-bai-10-1-phan-iii.html`, sửa nội dung, rồi thêm 1 thẻ `<a class="d">` vào tab "Thuyết trình web" trong `index.html`.

### Tab Tải về
Bỏ file (pptx, pdf...) vào `downloads/`, thêm thẻ `<a class="d" href="downloads/..." download>` vào `<div id="dl">` trong `index.html` (xem comment ví dụ), xóa khối `#dl-empty` khi đã có file.

## Hiệu ứng (`assets/fx.css`) — chuẩn PPT
Chỉ dùng hiệu ứng PowerPoint có sẵn để sau này dựng pptx không lệch. Không blur, canvas, WebGL, parallax, pháo hoa.
| Web | PowerPoint |
|---|---|
| Chuyển slide mặc định (mờ 0.5s) | Transition **Fade** 0.5s |
| `data-t="wipe"` | Transition **Wipe** (từ trái) 0.6s |
| `.fx` + `d1..d4` (bay lên 30px + hiện, 0.5s, cách nhau 0.2s) | **Float In / Rise Up**, After Previous, delay 0.2s·n |
| `.rule.fx` | **Wipe** từ trái 0.5s |
| `data-step` (mỗi lần bấm) | **Fade + Float In** 0.5s, On Click |
| Địa cầu: nét hiện dần, vệ tinh bay quanh vòng tròn | **Fade**; vòng quỹ đạo **Spin** 14s lặp vô hạn |
| `.glass` | hình chữ nhật bo góc, nền đen 58%, viền trắng mờ |
Lite (`L`, `?lite`): tắt hết hiệu ứng. Deck KHÔNG tự tắt theo chế độ "giảm chuyển động" của hệ điều hành. `assets/fx.js` và `gl.js` đã bỏ.

## Nâng cấp giao diện (`assets/pro.css`)
Nạp sau `fx.css`; không sửa engine. Vẫn chỉ dùng hiệu ứng có sẵn trong PowerPoint:
| Web | PowerPoint |
|---|---|
| `data-t="cover"` | Transition **Cover** (từ phải) |
| `data-t="split"` | Transition **Split** |
| `data-t="zoom"` | Transition **Zoom** |
| `data-t="up"` | Transition **Cover** (từ dưới) |
| `data-t="circle"` | Transition **Shape → Circle** |
| `.fxl` / `.fxr` (tiêu đề cột), bấm hiện ở cột trái/phải | **Fly In** từ trái / phải |
| `.fxz` (icon), bấm hiện ở sơ đồ, số liệu, nhóm thành viên | **Zoom** (Entrance) |
| Con số nảy 1 lần; mũi tên sơ đồ nhấp nháy | **Pulse** (Emphasis) |
| Thanh so sánh tốc độ dâng | **Wipe** từ trái |
Hình vẽ SVG (`<svg class="sc">` đáy mỗi slide): `a-fade/a-up/a-grow/a-zoom/a-draw` = Fade/Float/Grow/Zoom/Wipe; `a-spin` = Spin; `a-drift/a-sea/a-bob/a-swim` = Motion Path Lines; `a-smoke/a-rain/a-flash` = Fade lặp.
Màu nền + màu nhấn theo chủ đề (`t-blue`, `t-team`, `t-nat`, `t-eco`, `t-soc`, `t-vn`); cũ: `t-nat` (xanh ngọc), `t-eco` (vàng), `t-soc` (cam), `t-vn` (đỏ). `data-wm` = chữ chìm góc phải dưới.

## Hiệu ứng port từ deck Toán cổ đại (`assets/fx3.js` + `assets/fx3.css`)
Nạp **trước** `engine.js` (engine gọi `FX.enter` / `FX.step`). Gỡ 2 thẻ fx3 trong deck là về như cũ.
- Chuyển slide 3D (`data-t`): `cube slice fold lens iris curtain drift diag warp blinds book` (engine tự gắn `in-*`/`out-*` cho 2 slide).
- Hạt nền theo chủ đề (canvas), nổ tia lửa + vòng sóng mỗi lần bấm, tia sáng quét mỗi lần sang slide, đèn rọi + parallax theo chuột, thẻ nghiêng 3D theo chuột.
- `class="split"` trên h1: chữ rơi từng chữ rồi nháy sáng. `data-finale="1"`: pháo hoa/hoa giấy khi vào slide.
- Khối bấm hiện: `sx-rub` (dẻo), `sx-drop` (rơi nảy), `sx-r3d` (trồi 3D), `sx-tilt`. Tiêu đề/icon: `fxflip`, `fxdrop`. Chữ `<b>` được tô bút dạ sau khi hiện.
- Số chạy: `<span class="cnt" data-to="1.09" data-dec="2">`.
- Không tự tắt theo "giảm chuyển động" của hệ điều hành; phím `L` tắt hết. Các hiệu ứng này (blur, 3D, canvas) không còn khớp PowerPoint 1-1.
- `engine.js`: chỉ đổi thời gian dọn class `leave` từ 1000 → 1500ms để chuyển slide 3D không bị cắt.

## Nền riêng từng phần (`<svg class="bg">` đầu mỗi slide, CSS trong `pro.css`)
Bìa/kết: sao nhấp nháy, cực quang, sao băng. Thành viên: chòm sao nối nhau. Mục lục/tổng quan/số liệu: bầu trời, mây trôi, nắng (tổng quan có vòng nhiệt, số liệu có đường nhiệt độ tăng). Tự nhiên + tổng kết: núi sương, tia nắng xuyên rừng. Kinh tế: hoàng hôn sa mạc, hơi nóng, đất nứt. Xã hội: thành phố đêm, cửa sổ nhấp nháy, vòng nhịp tim. Việt Nam: mây bão, mưa, sét. Lite (`L`) tắt chuyển động nền.

## Nâng cấp nền + chuyển slide (`assets/fx4.css` + `assets/fx4.js`)
Lớp THÊM, không sửa `engine.js` / `fx3.js`. Nạp `fx4.css` sau `fx3.css`; nạp `fx4.js` **sau `fx3.js`, trước `engine.js`** (nó bọc `FX.enter`). Gỡ 2 thẻ fx4 trong deck là về như cũ. Phím `L` (Lite) tắt hết.
- 5 kiểu chuyển slide mới (`data-t`): `tide` (nước dâng: mép sóng trồi lên, dùng ở slide ĐBSCL), `melt` (băng tan: mép mờ quét từ trên xuống, slide Tự nhiên), `burn` (nóng lên: vòng sáng mở từ giữa, slide cũ ngả cháy, slide Số liệu), `push` (đẩy, slide Nội dung), `flip` (lật thẻ 3D, slide Đời sống). Có chiều lùi (`rev`).
- Nền mỗi slide thêm lớp `.fx4l`: quầng sáng trôi chậm (màu theo chủ đề `t-*`) + đường đồng mức kiểu bản đồ địa hình, sinh bằng toán (mỗi slide một hình), vẽ dần ra khi vào slide. Trên sân khấu thêm viền tối nhẹ (`#fx4vig`) và hạt mịn phim (`#fx4grain`).

## Giao diện "Đô thị" riêng cho deck Bài 10.2 (`assets/urban.css` + `assets/urban.js`)
Chỉ deck `dia-chuyen-de-10a8-bai-10-2-phan-iii.html` nạp 2 file này (và có `<body class="urban">`); deck 10.1 giữ nguyên nền/hiệu ứng cũ. Lớp THÊM, không sửa engine / fx3 / fx4. Nạp `urban.css` sau `fx4.css`; nạp `urban.js` **sau `fx4.js`, trước `engine.js`**. Gỡ 2 thẻ urban + bỏ class `urban` là về như cũ. Phím `L` (Lite) tắt chuyển động nền.
- **Cảnh nền mỗi slide** (thuộc tính `data-urb` trên `<section>`, sinh bằng toán, mỗi slide một hình): `dusk` (thành phố hoàng hôn, trăng, máy bay) · `rise` (nhà cao dần) · `grid` (bản đồ ô phố, xung nhịp chạy theo đường) · `ring` (vòng đai đô thị lan ra) · `crowd` (dân cư đổ về trung tâm) · `mega` (siêu đô thị, đèn báo đỏ) · `informal` (khu ở tự phát trên đồi, dây điện, khói) · `commute` (nông thôn → đô thị, xe chạy về phía thành phố) · `network` (đô thị trung tâm – vệ tinh, xung truyền theo đường nối) · `vn` (tháp cao, dòng xe máy) · `dawn` (bình minh, chim bay) · `neon` (mini game: sàn lưới neon) · `night` (phố đêm yên tĩnh, đèn đường).
- Cửa sổ tòa nhà nhấp nháy, đèn báo đỏ trên đỉnh, xe chạy trên đường, vạch kẻ đường chạy; đường chân trời phía trước xê dịch theo chuột (parallax của fx3).
- Đường đồng mức của fx4 được thay bằng **bản đồ đường phố** vẽ dần ra. Địa cầu ở bìa/kết được thay bằng **tòa nhà mọc lên + dân cư đổ về** (`<div class="emb">`).
- Chuyển slide mới (`data-t`): `skyline` (đường chân trời trồi lên và hé lộ slide mới), `lane` (dải đèn xe quét ngang). Các kiểu cũ (`push`, `blinds`, `slice`, `diag`, `iris`, `cover`, `flip`, `up`) vẫn dùng.
- Mỗi lần bấm hiện 1 khối: cửa sổ các tòa nhà sáng lên một nhịp (class `ping`), vòng sóng đổi sang xanh neon.
- Icon góc phải mỗi slide đổi theo chủ đề đô thị (tòa nhà, biểu đồ tròn, tháp, nhà ổ chuột, mũi tên đi – về, mạng lưới, tia chớp).

- **Sửa lỗi nháy màu khi chuyển slide**: `fx3.css` dùng mặt nạ lặp bằng ô đặc nối liền nhau cho `blinds` và `slice`, nên cả slide mới hiện ra cùng lúc sau ~0,45s (đổi màu cả màn hình trong một khung hình). Cuối `urban.css` có đoạn ghi đè thay bằng quét `clip-path` mượt, chỉ áp dụng deck Bài 10.2 (deck 10.1 giữ nguyên).

## Điều khiển
- `→ ↓ Space Enter` / chạm bên phải / vuốt trái: bước tiếp (hiện dần rồi sang slide)
- `← ↑ Backspace` / chạm trái 28% / vuốt phải: lùi
- `F` toàn màn hình · `B` tối màn hình · `L` Lite (máy yếu, cũng `?lite`) · `Home/End`

## Chạy thử local
`./test.sh` (hoặc `bash test.sh`): chạy `python -m http.server 2011` và tự mở `http://localhost:2011`. Ctrl+C để dừng.

## Bật Pages & đẩy lên
Settings → Pages → Deploy from branch → `main` / `(root)`. Link: `https://<user>.github.io/2zer011-slide/`
Đẩy code bằng `push.sh` (copy từ repo cũ vào gốc repo này).
