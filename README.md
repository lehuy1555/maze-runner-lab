# MazeBot Visualized

Ứng dụng web học tập tương tác lấy cảm hứng từ **OS Visualized**, kết hợp **Mô hình Xe Robot 3D 2 tầng Mica trong suốt (Three.js)** và **hệ thống ảnh thực tế / sơ đồ gốc** trích xuất từ 39 slide bài giảng **STEM Class 2025 — Robot Dò Mê Cung**.

## Điểm nổi bật
- **Mô hình Xe Robot 3D 2 tầng chi tiết cao (chạy offline hoàn toàn):**
  - **Tầng 1 (Động lực & Cảm biến):** Khung mica cắt hốc bánh xe, 6 cọc đồng M3, 3× HC-SR04 gắn giá đỡ có lưới loa kim loại, 2× Motor TT + đĩa encoder + bánh xe gai V mâm 5 chấu quay thật, bánh đa hướng Caster, khay pin đôi 18650 (nhãn Li-ion + công tắc), cầu H L298N (tản nhiệt 7 cánh, 8 diode, 2 tụ, 3 domino, Jumper 5V tháo lắp được).
  - **Tầng 2 (Điều khiển & Đấu dây):** Tấm mica có khe luồn dây, Breadboard 400 lỗ, Arduino Uno R3 in silkscreen chuẩn (ATmega328P 28 chân, USB-B, CH340, LED chân 11 sáng thật) và bó dây Dupont cầu vồng có hạt xung điện chạy dọc dây.
  - **3 chế độ lớp 3D:** `Lắp ráp`, `X-Ray` và `Tách lớp` (nâng toàn bộ Tầng 2 + linh kiện theo tầng kèm đường gióng đứt nét).
- **Học bằng Ảnh thực tế & Visual Flashcards (Giảm tối đa chữ dài):**
  - Bấm vào ghim `①..④` trên mô hình 3D để mở **Box nổi kèm ảnh chụp linh kiện ngoài đời** và nút **Phóng to (Lightbox)**.
  - Cột phải hiển thị sơ đồ khối SVG, bộ sưu tập ảnh/GIF gốc từ slide (`sig_pwm.gif`, `hcsr04_timing.jpg`, `l298n_parts.jpg`, `car_cad.png`, `car_real_maze.jpg`...) và thẻ tóm tắt ngắn gọn.
- **6 Mini-Simulator đồng bộ 3D:** Kéo tường 3D cho HC-SR04, xoay 2 bánh xe 3D qua cầu H L298N, nhấp nháy LED chân 11, kiểm tra Jumper 5V/GND chung và chạy thử robot bám tường trong Sân Mê Cung 2D.

## Cách mở và sử dụng
Mở trực tiếp file [`src/index.html`](src/index.html) bằng Chrome hoặc Edge (không cần server hay internet).
