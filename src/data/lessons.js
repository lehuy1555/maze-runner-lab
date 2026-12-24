window.MAZEBOT_LESSONS = {
  arduino: {
    cards: [
      {
        tag: "Phần cứng",
        navLabel: "Board Uno",
        slides: "",
        title: "Làm quen Board Arduino Uno R3",
        diagram: "uno_arch",
        images: [
          { src: "./assets/slides/uno_real.jpg", caption: "Mạch Arduino Uno R3 ngoài đời thật" },
          { src: "./assets/slides/uno_top.jpg", caption: "Nhìn từ trên xuống: cổng USB, chip đen & 4 đèn nhỏ" }
        ],
        analogy: "Arduino Uno R3 giống như bộ não của xe: nhận tin từ cảm biến, suy nghĩ theo code bạn viết, rồi ra lệnh cho bánh xe chạy.",
        bullets: [
          "Chip đen dài (não): Lưu giữ & chạy đoạn code bạn nạp vào.",
          "Cổng USB bạc: Cắm cáp nối laptop để nạp code & xem số đo.",
          "Lỗ nguồn tròn & chân 5V: Nơi cấp điện để mạch hoạt động.",
          "4 đèn nhỏ: ON (có điện), L (thử code), TX/RX (đang truyền tin)."
        ],
        deepDive: {
          title: "Cầm mạch lên tay: nhận diện 4 bộ phận cơ bản nhất",
          steps: [
            {
              head: "Thanh chip đen dài có nhiều chân bạc (ATmega328P)",
              body: "Đây là nơi cất giữ toàn bộ bài code của bạn (rút điện ra cũng không bị mất). Khi xe chạy, nó đọc từng dòng code từ trên xuống dưới rất nhanh."
            },
            {
              head: "Cổng USB bạc vuông ở mép trái",
              body: "Cắm sợi dây cáp màu xanh nối vào laptop. Vừa cấp điện cho mạch sáng đèn, vừa dùng để gửi bài code từ máy tính sang bộ não."
            },
            {
              head: "Hiểu nhanh 2 chữ hay gặp: Volt (V) và Ampe (mA)",
              body: "Tưởng tượng dòng điện như nước trong ống: <b>Volt (V)</b> là độ mạnh đẩy nước đi (mạch Uno dùng 5V). <b>mA</b> là lượng nước chảy (mỗi chân Uno rất nhỏ, chỉ chảy được tối đa 40 mA — không đủ kéo bánh xe nặng)."
            },
            {
              head: "Nút bấm đỏ nhỏ (Reset) & 4 bóng đèn chẩn đoán",
              body: "Bấm nút Reset giống như khởi động lại điện thoại: mạch chạy lại code từ dòng đầu. Đèn <b>ON</b> sáng xanh là có điện; <b>TX / RX</b> nhấp nháy lúc đang nạp code."
            }
          ]
        },
        compareTable: {
          headers: ["Bộ phận trên mạch", "Nhìn bằng mắt", "Dùng để làm gì?"],
          rows: [
            ["Chip ATmega328P", "Thanh đen dài", "Chứa & chạy code điều khiển xe"],
            ["Cổng USB-B", "Hộp kim loại bạc", "Cắm dây vào laptop để nạp code"],
            ["Nút Reset", "Nút tròn nhỏ góc mạch", "Cho code chạy lại từ đầu"],
            ["Đèn ON / L / TX / RX", "4 bóng đèn tí hon", "Báo có điện & đang nạp dữ liệu"]
          ]
        },
        callout: {
          title: "Điều tuyệt đối không làm với Uno R3",
          text: "Không nối dây từ lỗ <b>5V</b> cắm thẳng sang lỗ <b>GND</b> (bị chập nguồn), và không nối thẳng dây bánh xe vào chân Arduino (sẽ làm yếu hoặc hỏng mạch)."
        }
      },
      {
        tag: "Chân cắm",
        navLabel: "Sơ đồ chân",
        slides: "",
        title: "Sơ đồ chân cắm trên Uno R3",
        largeImage: true,
        images: [
          { src: "./assets/slides/uno_pins_3types.png", caption: "Nhìn chữ in trắng cạnh 2 hàng lỗ cắm đen trên Uno R3" }
        ],
        analogy: "Cắm đúng “khu vực” thì lệnh mới chạy: lấy điện ở POWER, bật/tắt ở DIGITAL, chỉnh nhanh/chậm ở dấu ngã (~).",
        bullets: [
          "POWER (5V, GND): Chỗ lấy điện 5V và cực âm 0V (GND).",
          "DIGITAL (0–13): Chỉ bật 5V (HIGH) hoặc tắt 0V (LOW).",
          "Chân có dấu ~ (3,5,6,9,10,11): Chỉnh mạnh/yếu từ 0 đến 255.",
          "ANALOG (A0–A5): Đọc cảm biến, hoặc mượn làm chân Echo."
        ],
        deepDive: {
          title: "Cách đọc chữ in trên viền nhựa đen (không cần học thuộc)",
          steps: [
            {
              head: "Hàng lỗ POWER — “ổ cắm điện” của mạch",
              body: "Chỗ ghi <b>5V</b> là cực dương (+). Chỗ ghi <b>GND</b> là cực âm (−). Hầu hết cảm biến và đèn LED đều cần 1 dây điện ở đây."
            },
            {
              head: "Hàng lỗ DIGITAL 0 đến 13 — “công tắc bật/tắt”",
              body: "Chân bình thường chỉ làm 2 việc: bật điện 5V (viết <code>HIGH</code>) hoặc tắt về 0V (viết <code>LOW</code>). Riêng <b>chân 0 và 1</b> đang bận nói chuyện với laptop nên hãy né ra."
            },
            {
              head: "6 chân đặc biệt có dấu ngã (~): 3, 5, 6, 9, 10, 11",
              body: "Ngoài bật/tắt, 6 chân này còn chỉnh được độ mạnh từ <b>0 (tắt hẳn)</b> đến <b>255 (mạnh nhất)</b>. Xe MazeBot dùng chân <b>5 (~)</b> và <b>6 (~)</b> để chỉnh tốc độ 2 bánh xe."
            },
            {
              head: "Hàng lỗ A0 đến A5 (ANALOG IN)",
              body: "Dùng để đọc các mức điện áp trung gian (0 đến 1023). Trên xe này, ta mượn <b>A0, A1, A2</b> làm chân nhận tín hiệu bình thường cho 3 mắt siêu âm — rất tiện và gọn dây."
            }
          ]
        },
        compareTable: {
          headers: ["Khu vực trên mạch", "Số chân", "Trên xe MazeBot dùng để"],
          rows: [
            ["Chân có dấu ~", "5, 6", "Chỉnh tốc độ 2 bánh xe (ENA, ENB)"],
            ["Chân Digital", "8, 9, 10, 11", "Điều khiển Tiến / Lùi 2 bánh (IN1–IN4)"],
            ["Digital + Analog", "2/A1, 3/A0, 4/A2", "Cắm 3 mắt siêu âm Trái, Trước, Phải"],
            ["POWER", "5V, GND", "Cấp điện 5V & nối cực âm chung"]
          ]
        },
        codeExplain: [
          { code: "pinMode(5, OUTPUT);", desc: "Báo cho Uno biết chân số 5 sẽ phát lệnh ra ngoài." },
          { code: "digitalWrite(11, HIGH);", desc: "Bật điện 5V ở chân số 11 (đèn sáng)." },
          { code: "analogWrite(5, 150);", desc: "Chỉ dùng chân có dấu ~: chỉnh mức mạnh 150 / 255." },
          { code: "analogRead(A0);", desc: "Đọc điện áp vào chân A0, ra con số từ 0 đến 1023." }
        ],
        callout: {
          title: "Mẹo tránh lỗi cắm nhầm chân",
          text: "Muốn chỉnh tốc độ bánh xe <code>0–255</code> thì chỉ cắm vào chân có ký hiệu dấu ngã <b>~</b> (3, 5, 6, 9, 10, 11). Các chân A0–A5 không chỉnh được tốc độ motor."
        }
      },
      {
        tag: "IDE & Nạp",
        navLabel: "Cài & Nạp",
        slides: "",
        title: "Cài phần mềm & 4 bước nạp code đầu tiên",
        diagram: "ide_upload",
        images: [
          { src: "./assets/slides/ide_toolbar.png", caption: "Nút dấu tích ✓ (kiểm tra lỗi) và mũi tên → (nạp code)" },
          { src: "./assets/slides/ide_ui.png", caption: "Cửa sổ viết code Arduino IDE" }
        ],
        analogy: "Nạp code giống như gửi file bài làm từ laptop sang USB: kiểm tra lỗi chính tả trước (✓), rồi mới gửi đi (→).",
        bullets: [
          "Bước 1: Cài Arduino IDE & Driver CH340 (quét mã QR bên trái).",
          "Bước 2: Chọn Tools → Board → Arduino Uno và chọn cổng COM.",
          "Bước 3: Bấm nút dấu tích ✓ (Ctrl + R) kiểm tra lỗi gõ sai.",
          "Bước 4: Bấm nút mũi tên → (Ctrl + U) nạp code xuống mạch."
        ],
        deepDive: {
          title: "Từng thao tác chuột cho người mở Arduino IDE lần đầu",
          steps: [
            {
              head: "Tìm xem máy tính nhận mạch ở cổng COM mấy?",
              body: "Trên Windows, bấm chuột phải vào nút Start → chọn <b>Device Manager</b> → mở mục <b>Ports (COM &amp; LPT)</b>. Bạn sẽ thấy dòng <code>USB-SERIAL CH340 (COM3)</code> (có thể là COM4, COM5 tùy máy). Ghi nhớ con số đó!"
            },
            {
              head: "Chọn đúng tên mạch và đúng số COM trong phần mềm",
              body: "Mở Arduino IDE → bấm menu <b>Tools → Board → Arduino Uno</b>. Sau đó bấm <b>Tools → Port</b> và tick đúng số <code>COM</code> vừa xem ở bước trên."
            },
            {
              head: "Bấm kiểm tra trước, nạp sau",
              body: "Bấm hình dấu tích <b>✓</b>. Nếu dòng dưới cùng hiện <i>Done compiling</i> (không có chữ đỏ) là code sạch lỗi. Bấm mũi tên <b>→</b>, thấy chữ <i>Done uploading</i> là thành công!"
            }
          ]
        },
        compareTable: {
          headers: ["Lỗi thường thấy", "Vì sao bị?", "Cách sửa trong 30 giây"],
          rows: [
            ["Không thấy chữ COM nào", "Chưa cài CH340 hoặc dùng cáp chỉ sạc", "Cài lại CH340 từ QR bên trái, đổi sợi cáp khác"],
            ["Báo lỗi đỏ not in sync", "Chọn nhầm số COM hoặc cắm dây vào D0/D1", "Kiểm tra lại Port, rút tạm dây ở chân 0 và 1"],
            ["Báo Access is denied", "Cửa sổ khác đang mở chung cổng COM", "Đóng cửa sổ Serial Monitor cũ rồi nạp lại"],
            ["Báo expected ';'", "Quên gõ dấu chấm phẩy cuối dòng", "Nhìn ngay phía trên dòng báo đỏ và thêm dấu ;"],
            ["Serial hiện chữ kỳ lạ", "Chưa chỉnh đúng số tốc độ 9600", "Đổi ô góc phải Serial Monitor về 9600 baud"]
          ]
        },
        callout: {
          title: "Lưu ý an toàn khi cắm dây vào laptop",
          text: "Hãy <b>TẮT công tắc pin</b> trên xe trước khi cắm cáp USB vào laptop để xe không tự lao chạy trên bàn học."
        },
        qrLinks: [
          {
            img: "./assets/slides/qr_arduino_ide.png",
            title: "Tải Arduino IDE 2.x",
            url: "https://www.arduino.cc/en/software",
            note: "Chọn đúng bản Windows / macOS"
          },
          {
            img: "./assets/slides/qr_ch340_driver.png",
            title: "Tải Driver CH340",
            url: "https://sparks.gogo.co.nz/ch340.html",
            note: "Bắt buộc để laptop nhận mạch"
          }
        ]
      },
      {
        tag: "Vỡ lòng code",
        navLabel: "Học code từ 0",
        slides: "",
        title: "Vỡ lòng Code Arduino cho người chưa biết lập trình",
        diagram: "code_grammar_map",
        images: [
          { src: "./assets/slides/ide_ui.png", caption: "Mọi đoạn code robot đều chỉ ghép từ 6 quy tắc rất ngắn này" }
        ],
        analogy: "Code không khó như bạn nghĩ: nó chỉ giống viết giấy dặn dò từng bước bằng tiếng Anh ngắn gọn cho chiếc xe làm theo.",
        bullets: [
          "Ghi chú //: Viết lời nhắc tiếng Việt, máy sẽ bỏ qua không đọc.",
          "Dấu chấm phẩy ; : Đặt cuối mỗi câu lệnh (như dấu chấm hết câu).",
          "Cặp ngoặc nhọn { } : Gom các lệnh đi chung thành 1 nhóm.",
          "Biến int / float: Chiếc hộp có dán tên để cất con số."
        ],
        deepDive: {
          title: "6 viên gạch cơ bản — đọc xong là hiểu 90% code trong khóa học",
          steps: [
            {
              head: "Biến — chiếc hộp dán nhãn để cất số",
              body: "<code>int tocDo = 150;</code> tạo hộp tên <code>tocDo</code> cất số nguyên 150. <code>float cm = 12.5;</code> cất số thập phân. Thêm chữ <code>const</code> phía trước nếu số đó không bao giờ đổi (như số chân cắm)."
            },
            {
              head: "Phân biệt 1 dấu bằng (=) và 2 dấu bằng (==)",
              body: "<code>=</code> nghĩa là <b>cất số vào hộp</b> (ví dụ <code>a = 5;</code>). Còn <code>==</code> nghĩa là <b>đặt câu hỏi có bằng nhau không?</b> (ví dụ <code>if (a == 5)</code>). Ngoài ra còn có <code>&lt;</code> (nhỏ hơn), <code>&gt;</code> (lớn hơn), <code>&amp;&amp;</code> (VÀ)."
            },
            {
              head: "Câu rẽ nhánh if / else (Nếu ... thì ... Ngược lại ...)",
              body: "Giống như đời thường: <i>Nếu trước mặt gần tường (&lt; 15 cm) thì rẽ phải, ngược lại thì đi thẳng</i>. Mọi lệnh nằm trong cặp ngoặc nhọn <code>{ }</code> của câu nào đúng sẽ được chạy."
            },
            {
              head: "Vòng đếm for (làm lặp lại đúng N lần)",
              body: "<code>for (int i = 1; i &lt;= 5; i++)</code> đọc là: <i>Bắt đầu đếm từ 1, còn nhỏ hơn hoặc bằng 5 thì cứ làm tiếp, mỗi lần xong cộng thêm 1</i>."
            }
          ]
        },
        compareTable: {
          headers: ["Câu nói Tiếng Việt", "Viết sang Code Arduino"],
          rows: [
            ["Cất số 150 vào hộp tốc độ", "int tocDo = 150;"],
            ["Nếu khoảng cách nhỏ hơn 15 cm", "if (khoangCach < 15) { ... }"],
            ["Nếu bằng đúng số 0", "if (thoiGian == 0) { ... }"],
            ["Vừa nhỏ hơn 15 VÀ vừa lớn hơn 5", "if (cm < 15 && cm > 5) { ... }"],
            ["Chờ nửa giây rồi làm tiếp", "delay(500);  // 1000 ms = 1 giây"]
          ]
        },
        code: `// Ví dụ siêu ngắn: Nếu tường gần hơn 15 cm thì dừng lại
int tocDo = 150;          // Cất số 150 vào hộp tocDo
float khoangCach = 12.5;  // Số đo giả sử là 12.5 cm

if (khoangCach < 15) {
  // Nhánh NẾU đúng: xe dừng lại
  tocDo = 0;
} else {
  // Nhánh NGƯỢC LẠI: đường thoáng, giữ tốc độ 150
  tocDo = 150;
}`,
        codeExplain: [
          { code: "// ...", desc: "Dòng ghi chú giải thích cho người đọc, Arduino bỏ qua." },
          { code: "int tocDo = 150;", desc: "Tạo hộp số nguyên tên tocDo và bỏ số 150 vào trong." },
          { code: "float khoangCach = 12.5;", desc: "Dùng float vì khoảng cách có thể là số lẻ (12.5 cm)." },
          { code: "if (...) { ... } else { ... }", desc: "Đúng câu hỏi trong ngoặc tròn thì chạy khung đầu, sai thì chạy khung else." }
        ]
      },
      {
        tag: "Khung sườn",
        navLabel: "setup & loop",
        slides: "",
        title: "Khung sườn setup() · loop() & Quy tắc INPUT / OUTPUT",
        diagram: "io_perspective",
        largeImage: true,
        images: [
          { src: "./assets/slides/ide_ui.png", caption: "Mở bài mới trên Arduino IDE luôn có sẵn 2 hàm setup() và loop()" }
        ],
        analogy: "setup() là lúc chuẩn bị cặp sách trước khi ra khỏi nhà (làm 1 lần). loop() là bước chân đi tới trường (cứ lặp đi lặp lại).",
        bullets: [
          "setup(): Chạy đúng 1 lần khi bật công tắc hoặc bấm Reset.",
          "loop(): Lặp đi lặp lại mãi mãi cho tới khi tắt nguồn.",
          "INPUT: Tin chạy VÀO não Uno (ví dụ chân Echo cảm biến).",
          "OUTPUT: Lệnh chạy RA KHỎI Uno (LED, Trig, L298N)."
        ],
        deepDive: {
          title: "Mẹo “TÔI LÀ UNO” để không bao giờ chọn nhầm INPUT / OUTPUT",
          steps: [
            {
              head: "Đứng vào vai chiếc board Arduino Uno mà tự hỏi",
              body: "Dây này đang <b>báo tin VÀO cho tôi nghe</b>, hay tôi đang <b>gửi lệnh ĐI ra ngoài</b>? Báo vào cho tôi → viết <code>INPUT</code> (như chân Echo báo sóng đã về). Tôi gửi lệnh đi → viết <code>OUTPUT</code> (như bật đèn LED, bấm cò Trig, quay bánh xe)."
            },
            {
              head: "Đổi đơn vị thời gian thật dễ nhớ",
              body: "<b>1 giây = 1,000 mili-giây (ms)</b> dùng lệnh <code>delay(1000);</code>. Còn <b>1 giây = 1,000,000 micro-giây (µs)</b> dùng lệnh <code>delayMicroseconds(10);</code> cho cảm biến siêu âm."
            },
            {
              head: "Chu trình 3 bước luôn lặp trong loop() của xe",
              body: "1) <b>Nhìn</b> (đo 3 mắt siêu âm) → 2) <b>Nghĩ</b> (kiểm tra <code>if/else</code>) → 3) <b>Chạy</b> (bật/tắt 2 bánh xe)."
            }
          ]
        },
        compareTable: {
          headers: ["Lệnh Arduino", "Ý nghĩa tiếng Việt cực gọn"],
          rows: [
            ["pinMode(chân, OUTPUT)", "Dùng chân đó để gửi điện ra ngoài"],
            ["pinMode(chân, INPUT)", "Dùng chân đó để nghe tín hiệu gửi vào"],
            ["digitalWrite(chân, HIGH)", "Bật điện 5V (mức 1)"],
            ["digitalWrite(chân, LOW)", "Tắt điện về 0V (mức 0)"],
            ["analogWrite(chân~, số)", "Chỉnh mạnh/yếu từ 0 đến 255"],
            ["delay(ms)", "Đứng chờ theo mili-giây (500 = nửa giây)"]
          ]
        },
        code: `// Khung mẫu của mọi bài tập Arduino
const int DEN_LED = 11; // Đặt tên dễ nhớ cho chân số 11

void setup() {
  // Chỉ chạy 1 lần lúc mới bật điện
  pinMode(DEN_LED, OUTPUT); // Uno xuất điện ra để bật đèn
}

void loop() {
  // Lặp đi lặp lại mãi mãi
  digitalWrite(DEN_LED, HIGH); // Bật đèn sáng
  delay(500);                  // Giữ sáng nửa giây
  digitalWrite(DEN_LED, LOW);  // Tắt đèn
  delay(500);                  // Giữ tắt nửa giây
}`,
        codeExplain: [
          { code: "void setup() { ... }", desc: "Khung chuẩn bị: chỉ chạy 1 lần duy nhất lúc khởi động." },
          { code: "void loop() { ... }", desc: "Khung làm việc chính: chạy xong dòng cuối lại quay lên dòng đầu mãi mãi." },
          { code: "pinMode(DEN_LED, OUTPUT);", desc: "Tôi là Uno, tôi cấp điện ra đèn LED → dùng OUTPUT." }
        ]
      },
      {
        tag: "Tín hiệu",
        navLabel: "3 loại sóng",
        slides: "",
        title: "3 loại tín hiệu: Digital · Analog · PWM (~)",
        widget: "signals",
        images: [
          { src: "./assets/slides/sig_pwm.gif", caption: "PWM: bật/tắt 5V siêu nhanh để chỉnh mạnh hay yếu" },
          { src: "./assets/slides/sig_digital.png", caption: "Digital: chỉ có đúng 2 mức 0V (Tắt) và 5V (Bật)" },
          { src: "./assets/slides/sig_analog.png", caption: "Analog: tăng giảm mượt mà từ 0V tới 5V" }
        ],
        analogy: "Digital giống công tắc đèn lớp học (Tắt/Bật). Analog giống núm vặn loa (nhỏ dần đến to dần). PWM giống quạt máy bấm số (chỉnh bánh xe nhanh hay chậm).",
        bullets: [
          "Digital (0–13): Chỉ có 0V (LOW / 0) hoặc 5V (HIGH / 1).",
          "Analog (A0–A5): Đọc mức 0–5V thành con số từ 0 đến 1023.",
          "PWM (~): Chỉnh độ mạnh từ 0 (dừng) đến 255 (tối đa).",
          "Mẹo thử: Kéo thử 3 thanh trượt ở khung bên trái để thấy ngay!"
        ],
        deepDive: {
          title: "Hiểu nhanh không cần công thức rối rắm",
          steps: [
            {
              head: "Digital — chỉ biết “CÓ ĐIỆN” hoặc “MẤT ĐIỆN”",
              body: "Rất hợp để bật/tắt bóng đèn LED, chọn chiều tiến/lùi cho bánh xe, hoặc bấm cò phát sóng siêu âm."
            },
            {
              head: "Analog (chân A0–A5) — đọc được nhiều mức khác nhau",
              body: "Uno chia khoảng 0V đến 5V thành 1024 nấc nhỏ (đánh số từ <b>0 đến 1023</b>). Điện áp ở giữa (2.5V) thì Uno đọc ra khoảng <b>512</b>."
            },
            {
              head: "PWM (chân dấu ~) — chỉnh tốc độ bánh xe",
              body: "Chân Uno thực ra không đổi được áp mượt như núm loa, nên nó <b>bật rồi tắt 5V hàng trăm lần mỗi giây</b>. Bật nhiều hơn tắt thì bánh quay nhanh (ví dụ số 200); tắt nhiều hơn bật thì bánh quay chậm (ví dụ số 100)."
            }
          ]
        },
        compareTable: {
          headers: ["Loại tín hiệu", "Ví dụ đời thường", "Lệnh Arduino", "Con số"],
          rows: [
            ["Digital", "Công tắc đèn", "digitalWrite / Read", "0V (LOW) / 5V (HIGH)"],
            ["Analog (đọc)", "Núm vặn loa", "analogRead()", "0 đến 1023"],
            ["PWM (~)", "Nút chỉnh tốc độ", "analogWrite()", "0 đến 255"]
          ]
        },
        code: `analogWrite(5, 0);   // Mức 0%   -> Bánh xe đứng yên
analogWrite(5, 127); // Mức 50%  -> Bánh xe chạy vừa phải
analogWrite(5, 255); // Mức 100% -> Bánh xe chạy nhanh nhất`,
        codeExplain: [
          { code: "analogWrite(5, 0);", desc: "Gửi 0/255: tắt hoàn toàn điện áp cấp cho tốc độ bánh." },
          { code: "analogWrite(5, 127);", desc: "Gửi khoảng một nửa (127/255): bánh quay tốc độ trung bình." },
          { code: "analogWrite(5, 255);", desc: "Gửi tối đa (255/255): bánh quay hết tốc lực." }
        ]
      },
      {
        tag: "Breadboard",
        navLabel: "Breadboard",
        slides: "",
        title: "Breadboard (Bảng cắm thử) & Cách cắm không chập",
        widget: "breadboard_xray",
        images: [
          { src: "./assets/slides/breadboard.jpg", caption: "Bảng cắm dây Breadboard 400 lỗ — không cần mỏ hàn" }
        ],
        analogy: "Bên dưới lớp nhựa trắng là những thanh kẹp bằng đồng giấu sẵn: thanh nguồn nối DỌC (+/−), hàng giữa nối NGANG 5 lỗ một cụm.",
        bullets: [
          "Cột vạch Đỏ (+) & Xanh (−): Nối thông DỌC từ trên xuống dưới.",
          "Hàng a–e và f–j: Mỗi cụm 5 lỗ nối thông NGANG với nhau.",
          "Rãnh trống ở giữa: Cách điện hoàn toàn bên trái và bên phải.",
          "Nguyên tắc vàng: 2 chân của 1 bóng LED phải cắm ở 2 hàng khác nhau."
        ],
        deepDive: {
          title: "Cách dùng Breadboard làm “ổ cắm chia điện” trên Tầng 2",
          steps: [
            {
              head: "Bước 1: Đưa điện 5V và GND vào 2 cột dọc",
              body: "Cắm 1 dây Đỏ từ chân <b>5V</b> vào bất kỳ lỗ nào dọc vạch Đỏ (+). Cắm 1 dây Đen từ chân <b>GND</b> vào dọc vạch Xanh (−)."
            },
            {
              head: "Bước 2: Chia điện ra cho 3 cảm biến siêu âm",
              body: "Bây giờ toàn bộ cột Đỏ (+) đều có 5V, toàn bộ cột Xanh (−) đều là GND. Bạn cắm 3 dây đỏ VCC của 3 mắt siêu âm vào chung cột (+), và 3 dây đen GND vào chung cột (−) rất gọn!"
            },
            {
              head: "Bước 3: Bấm thử trực tiếp lên hình X-Ray bên trái",
              body: "Bấm vào bất kỳ lỗ nào để xem những lỗ nào đang dính với nhau ở mặt sau."
            }
          ]
        },
        compareTable: {
          headers: ["Khu vực", "Nối ngầm theo chiều", "Dùng để làm gì trên xe"],
          rows: [
            ["Cột + (vạch Đỏ)", "DỌC cả cột", "Chia nguồn +5V cho 3 cảm biến"],
            ["Cột − (vạch Xanh)", "DỌC cả cột", "Chia cực âm GND cho cả xe"],
            ["Hàng a–e / f–j", "NGANG 5 lỗ", "Cắm đèn LED, điện trở 220 Ω"],
            ["Rãnh giữa", "Không nối", "Ngăn đôi trái/phải không bị chập"]
          ]
        },
        callout: {
          title: "Lỗi người mới hay mắc nhất",
          text: "Cắm cả 2 chân của 1 bóng LED (hoặc 1 con điện trở) vào <b>cùng 1 hàng ngang 5 lỗ (ví dụ 3a và 3d)</b> → 2 chân bị thanh đồng nối tắt, đèn sẽ không sáng!"
        }
      },
      {
        tag: "Thực hành",
        navLabel: "Nháy LED",
        slides: "",
        title: "Thực hành 1: Cắm & Code nháy đèn LED đúng 5 lần",
        widget: "led_breadboard",
        images: [
          { src: "./assets/slides/breadboard.jpg", caption: "Cắm nối tiếp chân D11 → Điện trở 220 Ω → Đèn LED → GND" }
        ],
        analogy: "Điện trở 220 Ω giống như cái van vặn nhỏ bớt dòng nước để không làm vỡ bóng đèn LED nhỏ xíu.",
        bullets: [
          "Soi chân LED: Chân DÀI nối cực dương (+), chân NGẮN nối âm (−).",
          "Điện trở 220 Ω: Cắm chiều nào cũng được, giúp đèn không cháy.",
          "Đủ 2 lệnh delay(500): Phải chờ cả lúc sáng lẫn lúc tắt.",
          "Nạp xong nhớ Reset hoặc mở Serial Monitor để đếm 1 → 5."
        ],
        deepDive: {
          title: "Cầm tay chỉ việc 3 chi tiết quan trọng khi cắm mạch thật",
          steps: [
            {
              head: "Cách phân biệt 2 chân bóng đèn LED",
              body: "Đưa bóng LED lên gần mắt: <b>chân DÀI là (+)</b> nối về phía chân D11 (qua điện trở 220 Ω); <b>chân NGẮN là (−)</b> (bên vỏ nhựa hơi vát phẳng) nối về chân GND. Cắm ngược chiều đèn không cháy nhưng sẽ không sáng."
            },
            {
              head: "Điện trở 220 Ω không phân biệt đầu âm/dương",
              body: "Vạch màu thường là Đỏ – Đỏ – Nâu. Bạn cắm quay đầu trái hay phải đều chạy tốt như nhau. Nó có nhiệm vụ giữ dòng điện qua đèn ở mức vừa phải để LED bền."
            },
            {
              head: "Vì sao phải có đủ 2 dòng delay(500)?",
              body: "Nếu bạn quên dòng <code>delay(500)</code> ngay sau chữ <code>LOW</code>, đèn vừa tắt chưa được 1 phần triệu giây đã bị bật sáng lại ngay → mắt người tưởng đèn sáng lì không nhấp nháy!"
            }
          ]
        },
        codeTabs: [
          {
            label: "Cách 1: Vòng for (dễ nhất)",
            note: "Gọn gàng nhất: đếm i từ 1 đến 5 ngay trong setup(), xong thì dừng hẳn (loop để trống).",
            code: `const int CHAN_LED = 11; // Nối đèn LED vào chân số 11

void setup() {
  Serial.begin(9600);
  pinMode(CHAN_LED, OUTPUT);

  // Lặp đúng 5 lần từ 1 đến 5
  for (int i = 1; i <= 5; i++) {
    digitalWrite(CHAN_LED, HIGH); // Bật sáng
    delay(500);                   // Chờ nửa giây
    digitalWrite(CHAN_LED, LOW);  // Tắt đèn
    delay(500);                   // Chờ nửa giây
    Serial.print("Lan nhay thu: ");
    Serial.println(i);
  }
  Serial.println("Da nhay xong 5 lan!");
}

void loop() {
  // Để trống nên đèn không nháy nữa
}`
          },
          {
            label: "Cách 2: Biến cờ (trong loop)",
            note: "Đếm số lần trong loop(), đủ 5 lần thì đổi biến daXong = true để khóa lại.",
            code: `const int CHAN_LED = 11;
int dem = 1;            // Bắt đầu đếm từ lần 1
bool daXong = false;    // Chưa xong nên đặt là false (sai)

void setup() {
  Serial.begin(9600);
  pinMode(CHAN_LED, OUTPUT);
}

void loop() {
  if (daXong == false && dem <= 5) {
    digitalWrite(CHAN_LED, HIGH);
    delay(500);
    digitalWrite(CHAN_LED, LOW);
    delay(500);
    Serial.print("Lan thu: ");
    Serial.println(dem);
    dem = dem + 1; // Tăng thêm 1 lần
  } else {
    daXong = true; // Đủ 5 lần thì khóa lại
  }
}`
          }
        ],
        codeExplain: [
          { code: "for (int i = 1; i <= 5; i++)", desc: "Chạy lặp lại 5 lần: lần 1, 2, 3, 4, 5 rồi tự thoát ra." },
          { code: "delay(500);", desc: "Chờ 500 mili-giây (đúng nửa giây) để mắt kịp nhìn đèn sáng/tắt." },
          { code: "dem = dem + 1;", desc: "Cộng thêm 1 vào hộp đếm sau mỗi lần nháy." },
          { code: "bool daXong = false;", desc: "Biến chỉ chứa 2 giá trị: true (Đúng/Xong) hoặc false (Sai/Chưa)." }
        ],
        callout: {
          title: "Kiểm tra nhanh trước khi cắm điện",
          text: "Dây nối từ <b>D11</b> → <b>điện trở 220 Ω</b> → <b>chân dài (+) LED</b> → <b>chân ngắn (−) LED</b> → <b>GND Uno</b>. Bấm nút <i>Chạy 5 lần</i> bên trái để xem mô phỏng!"
        }
      },
      {
        tag: "Xem log",
        navLabel: "Serial Monitor",
        slides: "",
        title: "Serial Monitor — Cửa sổ xem xe đang nghĩ gì",
        diagram: "serial_debug_flow",
        images: [
          { src: "./assets/slides/uno_pinout.jpg", caption: "Dữ liệu chạy từ chân TX (D1) qua cáp USB về laptop" },
          { src: "./assets/slides/ide_toolbar.png", caption: "Bấm biểu tượng kính lúp góc phải để mở cửa sổ Serial" }
        ],
        analogy: "Vì Arduino không có màn hình riêng, Serial Monitor trên laptop chính là “màn hình chat” để xe báo lại mọi con số nó đo được.",
        bullets: [
          "Bật trong setup(): Luôn viết Serial.begin(9600);",
          "Mở cửa sổ: Bấm kính lúp hoặc phím Ctrl + Shift + M.",
          "print vs println: print viết nối tiếp, println xuống dòng mới.",
          "Kiểm tra cảm biến: Lấy tay che từng mắt xem số có giảm không."
        ],
        deepDive: {
          title: "3 bước tự kiểm tra xe bằng Serial Monitor",
          steps: [
            {
              head: "Chọn đúng con số 9600 ở góc phải cửa sổ",
              body: "Số trong code là <code>Serial.begin(9600)</code> thì góc phải cửa sổ Serial Monitor cũng phải chọn <b>9600 baud</b>. Khác số sẽ hiện toàn ký tự lạ."
            },
            {
              head: "In cả chữ gợi ý lẫn con số đo",
              body: "Thay vì chỉ in mỗi con số <code>12.4</code> khó đoán, hãy in kèm chữ: <code>Serial.print(\"Truoc: \"); Serial.println(cm);</code>."
            },
            {
              head: "In thử xem xe đang chọn nhánh rẽ nào",
              body: "Nếu xe cứ rẽ sai hướng, thêm dòng <code>Serial.println(\"Dang re phai\");</code> ngay bên trong câu <code>if</code> để biết chắc xe đang nghĩ gì."
            }
          ]
        },
        code: `void setup() {
  Serial.begin(9600); // Mở đường gửi tin lên laptop
}

void loop() {
  float trai = 12.4;
  float truoc = 46.0;

  Serial.print("Trai: ");
  Serial.print(trai);
  Serial.print(" cm  |  Truoc: ");
  Serial.print(truoc);
  Serial.println(" cm");

  delay(300); // Chờ 0.3 giây rồi in dòng tiếp theo
}`,
        codeExplain: [
          { code: "Serial.begin(9600);", desc: "Bật chế độ gửi chữ về laptop với tốc độ chuẩn 9600." },
          { code: "Serial.print(...);", desc: "In tiếp trên cùng 1 dòng." },
          { code: "Serial.println(...);", desc: "In xong thì tự động xuống dòng mới cho dễ đọc." }
        ],
        callout: {
          title: "Mẹo hay khi chữ chạy quá nhanh",
          text: "Thêm <code>delay(200);</code> hoặc <code>delay(300);</code> ở cuối vòng <code>loop()</code> khi đang thử nghiệm để mắt người kịp đọc số."
        }
      }
    ],
    gallery: []
  },

  ultrasonic: {
    cards: [
      {
        tag: "Cấu tạo",
        navLabel: "Cấu tạo",
        slides: "",
        title: "Làm quen Cảm biến Siêu âm HC-SR04",
        diagram: "hcsr04_anatomy",
        images: [
          { src: "./assets/slides/hcsr04_pins.jpg", caption: "4 chân từ trái sang phải: VCC – Trig – Echo – GND" },
          { src: "./assets/slides/hcsr04_spec.png", caption: "Thông số kỹ thuật cơ bản từ nhà sản xuất" }
        ],
        analogy: "Cảm biến giống như đôi mắt có thể “nghe tiếng vang”: ống chữ T là cái loa phát sóng, ống chữ R là cái micro đón tiếng dội về.",
        bullets: [
          "VCC (chân 1): Cấp nguồn dương 5V từ Breadboard.",
          "Trig (chân 2): Chân bấm cò phát sóng (Uno = OUTPUT).",
          "Echo (chân 3): Chân báo tiếng vang về (Uno = INPUT).",
          "GND (chân 4): Nối cực âm 0V chung với Uno."
        ],
        deepDive: {
          title: "Những con số quan trọng nhất cần biết về HC-SR04",
          steps: [
            {
              head: "Tại sao ta không nghe thấy tiếng phát của nó?",
              body: "Nó phát ra âm thanh ở tần số <b>40,000 Hz (40 kHz)</b>, cao gấp đôi giới hạn tai người nghe được (~20,000 Hz) nên hoàn toàn im lặng."
            },
            {
              head: "Đo được từ 2 cm đến 400 cm (4 mét)",
              body: "Gần hơn <b>2 cm</b> cảm biến bị “lóa” không đo chính xác được. Xa hơn <b>400 cm</b> tiếng vang quá nhỏ không dội ngược về tới nơi."
            },
            {
              head: "Góc nhìn hẹp khoảng 15° phía trước mặt",
              body: "Sóng tỏa thành hình nón nhỏ trước mũi xe. Tường càng phẳng và thẳng góc thì số đo càng êm và chính xác."
            }
          ]
        },
        compareTable: {
          headers: ["Chân cảm biến", "Cắm vào Uno / BB", "Cài pinMode"],
          rows: [
            ["VCC", "Cột Đỏ (+5V)", "Dây điện nuôi"],
            ["Trig", "D2 / D3 / D4", "OUTPUT (Uno bấm cò)"],
            ["Echo", "A1 / A0 / A2", "INPUT (Uno lắng nghe)"],
            ["GND", "Cột Xanh (GND)", "Dây âm chung"]
          ]
        }
      },
      {
        tag: "Nguyên lý",
        navLabel: "Tiếng vang",
        slides: "",
        title: "Nguyên lý Tiếng vang (Giống loài dơi)",
        widget: "ultrasonic",
        images: [
          { src: "./assets/slides/hcsr04_real.png", caption: "Ống tròn T phát sóng và R thu sóng dội" },
          { src: "./assets/slides/hcsr04_wave.jpg", caption: "Sóng bay tới tường → dội ngược về mắt thu" }
        ],
        analogy: "Giống hệt lúc bạn đứng trong hang đá hét “Alo!” rồi đếm xem mấy giây sau mới nghe tiếng vọng lại: càng xa thì tiếng vọng về càng lâu.",
        bullets: [
          "1. Nháy Trig: Uno bật Trig lên HIGH đúng 10 micro-giây.",
          "2. Phát sóng: Loa T bắn ra 8 tiếng siêu âm liên tiếp.",
          "3. Bật đồng hồ: Chân Echo nhảy lên HIGH để tính giờ.",
          "4. Dội về: Sóng chạm R → Echo tắt về LOW, chốt thời gian."
        ],
        deepDive: {
          title: "4 bước ngắn gọn trong đúng 1 lần đo",
          steps: [
            {
              head: "Bước 1 — Bấm cò phát sóng",
              body: "Uno kéo chân <code>Trig</code> xuống 0 một chút cho sạch, bật lên mức <code>HIGH</code> trong <b>10 micro-giây</b> rồi tắt xuống <code>LOW</code>."
            },
            {
              head: "Bước 2 — Loa T hét ra chùm 8 sóng",
              body: "Ngay khi nhận tín hiệu, mắt T tự phát ra 8 nhịp sóng siêu âm bay thẳng ra phía trước."
            },
            {
              head: "Bước 3 — Chân Echo bật sáng bắt đầu bấm giờ",
              body: "Sóng vừa bay đi thì chân <code>Echo</code> nhảy lên mức 5V (HIGH). Arduino bắt đầu đếm xem mức 5V này kéo dài bao lâu."
            },
            {
              head: "Bước 4 — Sóng đập tường quay về → dừng đồng hồ",
              body: "Sóng chạm vào mắt R thì <code>Echo</code> tụt về 0V (LOW). Nếu không thấy tường trong 38 mili-giây, cảm biến tự dừng và báo 0."
            }
          ]
        }
      },
      {
        tag: "Công thức",
        navLabel: "Công thức",
        slides: "",
        title: "Tính khoảng cách s = v × t (Vật lý cấp 3)",
        widget: "ultrasonic",
        images: [
          { src: "./assets/slides/hcsr04_20cm.jpg", caption: "Tường cách 20 cm: sóng đi 583 µs + về 583 µs = 1166 µs" }
        ],
        analogy: "Vì âm thanh phải chạy từ xe tới tường rồi chạy ngược về xe (gấp đôi quãng đường), nên công thức luôn phải CHIA 2.",
        bullets: [
          "Tốc độ âm thanh: ~343 m/s trong không khí bình thường.",
          "Đổi đơn vị: 343 m/s = 0.0343 cm trong 1 micro-giây (µs).",
          "Công thức: d = (thoiGian × 0.0343) / 2 (cm).",
          "Thử nghiệm: Kéo thanh trượt bên trái để xem số đổi trực tiếp!"
        ],
        deepDive: {
          title: "Giải thích từng phép tính nhỏ (lớp 8–10 đọc hiểu ngay)",
          steps: [
            {
              head: "Đổi từ mét/giây sang cm/micro-giây",
              body: "<code>343 mét = 34,300 cm</code>. Và <code>1 giây = 1,000,000 micro-giây (µs)</code>. Chia nhau: <code>34,300 / 1,000,000 = 0.0343 cm/µs</code>."
            },
            {
              head: "Tại sao phải chia cho 2?",
              body: "Thời gian mà chân <code>Echo</code> đo được gồm cả <b>lượt đi</b> lẫn <b>lượt về</b>. Muốn biết khoảng cách 1 chiều từ mũi xe tới tường thì phải chia đôi: <code>d = (thoiGian * 0.0343) / 2</code>."
            },
            {
              head: "Kiểm tra lại bằng ví dụ tường cách 20 cm",
              body: "Đi 20 cm mất <code>583 µs</code> + về 20 cm mất <code>583 µs</code> = <b>1166 µs</b>. Lắp vào công thức: <code>1166 × 0.0343 / 2 = 20.0 cm</code>."
            }
          ]
        },
        compareTable: {
          headers: ["Khoảng cách tới tường", "Số µs đo được", "Kết quả ra cm"],
          rows: [
            ["10 cm (rất sát)", "~583 µs", "10.0 cm"],
            ["15 cm (nên rẽ)", "~875 µs", "15.0 cm"],
            ["20 cm (ví dụ chuẩn)", "~1166 µs", "20.0 cm"],
            ["50 cm (thoáng)", "~2915 µs", "50.0 cm"],
            ["> 400 cm (quá xa)", "0 (hết giờ)", "Đổi thành 400.0 cm"]
          ]
        },
        callout: {
          title: "Đừng quên khai báo chân Echo là INPUT",
          text: "Chân <b>Echo</b> báo kết quả VỀ cho Uno → nhớ viết <code>pinMode(ECHO, INPUT);</code> (mẹo: Tôi là Uno đang lắng nghe!)."
        }
      },
      {
        tag: "Hàm pulseIn()",
        navLabel: "pulseIn()",
        slides: "",
        title: "Cách viết hàm đo khoảng cách với pulseIn()",
        diagram: "pulsein_timing",
        widget: "ultrasonic",
        images: [
          { src: "./assets/slides/hcsr04_timing.jpg", caption: "Kích Trig 10 µs rồi dùng pulseIn() đo độ rộng xung Echo" }
        ],
        analogy: "pulseIn() giống chiếc đồng hồ bấm giờ: khi chân Echo lên HIGH thì bấm Bắt đầu, vừa rớt xuống LOW thì bấm Dừng.",
        bullets: [
          "Tạo hàm riêng: Viết 1 lần, dùng lại cho cả 3 mắt cảm biến.",
          "Số 38000: Thời gian chờ tối đa (38 ms) để xe không bị đơ.",
          "Nếu ra số 0: Nghĩa là không thấy tường → đổi thành 400.0 cm.",
          "Trả kết quả: Lệnh return gửi con số cm về cho loop()."
        ],
        codeTabs: [
          {
            label: "Code chuẩn (Khuyên dùng)",
            note: "Dễ hiểu, có giới hạn chờ 38 ms và tự đổi số 0 thành 400 cm (đường thoáng).",
            code: `// Hàm tự tạo: đưa vào 2 số chân Trig & Echo -> trả về số cm
float doKhoangCachCm(int chanTrig, int chanEcho) {
  // 1. Bấm cò phát 8 tiếng siêu âm
  digitalWrite(chanTrig, LOW);
  delayMicroseconds(2);
  digitalWrite(chanTrig, HIGH);
  delayMicroseconds(10);
  digitalWrite(chanTrig, LOW);

  // 2. Đo thời gian Echo ở mức HIGH (chờ tối đa 38 ms)
  unsigned long thoiGian = pulseIn(chanEcho, HIGH, 38000);

  // 3. Nếu quá giờ (ra 0) thì coi như đường rất thoáng
  if (thoiGian == 0) {
    return 400.0;
  } else {
    float cm = (thoiGian * 0.0343) / 2.0;
    return cm;
  }
}`
          },
          {
            label: "Code hay viết sai (Cần tránh)",
            note: "Thiếu 38000 làm xe đứng đơ 1 giây khi gặp chỗ trống; thiếu if (thoiGian == 0) làm xe tưởng đâm sát tường 0 cm!",
            code: `float codeSai(int chanTrig, int chanEcho) {
  digitalWrite(chanTrig, HIGH);
  delayMicroseconds(10);
  digitalWrite(chanTrig, LOW);

  // SAI 1: Quên số 38000 -> chờ lâu tận 1 giây!
  unsigned long thoiGian = pulseIn(chanEcho, HIGH);

  // SAI 2: Quên kiểm tra thoiGian == 0 -> ra 0 cm giả!
  return (thoiGian * 0.0343) / 2.0;
}`
          }
        ],
        codeExplain: [
          { code: "unsigned long thoiGian", desc: "Chiếc hộp chứa số nguyên dương thật lớn (không lo bị tràn số)." },
          { code: "pulseIn(chanEcho, HIGH, 38000)", desc: "Đo xem chân Echo giữ mức HIGH bao nhiêu µs; quá 38,000 µs tự dừng trả về 0." },
          { code: "if (thoiGian == 0) { return 400.0; }", desc: "Hết giờ mà không thấy tiếng vang → báo cho xe biết trước mặt đang thoáng (400 cm)." }
        ],
        callout: {
          title: "Tại sao có chữ float đứng đầu tên hàm?",
          text: "Chữ <code>float</code> báo rằng sau khi tính xong, hàm này sẽ <b>gửi trả về 1 con số thập phân</b> (ví dụ <code>20.5 cm</code>)."
        }
      },
      {
        tag: "3 mắt cảm biến",
        navLabel: "3 mắt ±42°",
        slides: "",
        title: "Vì sao xe gắn 3 mắt & phải đo lần lượt cách 30 ms?",
        diagram: "sensor_3array",
        images: [
          { src: "./assets/slides/hcsr04_real.png", caption: "3 mắt HC-SR04 gắn hình quạt ở đầu xe" }
        ],
        analogy: "3 bạn cùng hét “Alo” cùng một lúc trong phòng kín sẽ nghe nhầm tiếng vọng của nhau. Cho từng bạn hét lần lượt cách nhau 1 chút thì số đo rõ ràng!",
        bullets: [
          "Mắt Trái (−42°): Chân D2/A1 — nhìn vách trái & lối rẽ trái.",
          "Mắt Trước (0°): Chân D3/A0 — phát hiện tường ngay trước mặt.",
          "Mắt Phải (+42°): Chân D4/A2 — nhìn vách phải & ngõ cụt.",
          "Nghỉ delay(30): Đợi tiếng vang cũ tắt hẳn rồi mới đo mắt kế."
        ],
        deepDive: {
          title: "2 mẹo vật lý giúp mắt cảm biến đo chuẩn hơn",
          steps: [
            {
              head: "Tại sao 2 mắt bên lại gắn hơi chéo ±42°?",
              body: "Gắn hơi xiên vừa đo được vách tường 2 bên, vừa phát hiện sớm góc cua ở phía trước trước khi mũi xe va vào."
            },
            {
              head: "Giống ném quả bóng bàn chéo vào tường",
              body: "Ném vuông góc thì bóng bật thẳng về tay mình. Nếu ném quá xiên, bóng nảy văng sang chỗ khác! Với sóng siêu âm cũng vậy: gặp góc tường quá chéo, sóng dễ trượt đi khiến số đo báo thoáng giả."
            }
          ]
        },
        compareTable: {
          headers: ["Cảm biến", "Chân Trig / Echo", "Thứ tự đo"],
          rows: [
            ["Mắt Trái", "D2 / A1", "Đo #1 → nghỉ 30 ms"],
            ["Mắt Trước", "D3 / A0", "Đo #2 → nghỉ 30 ms"],
            ["Mắt Phải", "D4 / A2", "Đo #3 → nghỉ 30 ms"]
          ]
        }
      },
      {
        tag: "Sửa lỗi",
        navLabel: "5 lỗi hay gặp",
        slides: "",
        title: "Tự sửa 5 lỗi cảm biến & Lấy trung bình 3 lần đo",
        images: [
          { src: "./assets/slides/hcsr04_wave.jpg", caption: "Đo 3 lần rồi lấy trung bình cộng giúp số êm và ít nhảy" }
        ],
        analogy: "Giống lúc cân đồ hay nhảy số: đo 3 lần rồi cộng lại chia 3 sẽ ra con số đáng tin hơn nhiều so với đo 1 lần.",
        bullets: [
          "Lỗi báo mãi 0 cm: Quên đặt pinMode(echo, INPUT) hoặc thiếu check 0.",
          "Lỗi báo mãi 400 cm: Cắm ngược dây Trig/Echo hoặc tuột dây 5V.",
          "Lỗi số nhảy loạn: Quên delay(30) giữa 3 mắt hoặc pin yếu.",
          "Mẹo làm mượt: Đo 3 lần liên tiếp rồi lấy trung bình cộng."
        ],
        compareTable: {
          headers: ["Triệu chứng trên Serial", "Nguyên nhân hay gặp", "Cách sửa ngay"],
          rows: [
            ["Toàn hiện 0 cm", "Khai báo Echo nhầm OUTPUT / quên check == 0", "Đặt pinMode(echo, INPUT) & if (thoiGian == 0)"],
            ["Toàn hiện 400 cm", "Cắm lộn chân Trig với Echo hoặc lỏng dây", "Kiểm tra lại đúng thứ tự VCC–Trig–Echo–GND"],
            ["Đang chạy tự nhảy bậy", "Pin yếu hoặc không nghỉ 30 ms giữa 3 mắt", "Sạc đầy pin & giữ delay(30) sau mỗi mắt"],
            ["Không thấy tay che gần", "Dây jumper lòa xòa che mất 2 ống nhôm", "Gom dây gọn ra phía sau mũi xe"],
            ["Vách mềm đo không chuẩn", "Vải, xốp, gấu bông hút mất tiếng vang", "Thử bằng sách, bìa cứng hoặc vách gỗ phẳng"]
          ]
        },
        code: `// Mẹo cực dễ: Đo 3 lần liên tiếp rồi cộng lại chia 3
float doTrungBinh3Lan(int chanTrig, int chanEcho) {
  float lan1 = doKhoangCachCm(chanTrig, chanEcho);
  delay(20);
  float lan2 = doKhoangCachCm(chanTrig, chanEcho);
  delay(20);
  float lan3 = doKhoangCachCm(chanTrig, chanEcho);

  float trungBinh = (lan1 + lan2 + lan3) / 3.0;
  return trungBinh;
}`,
        codeExplain: [
          { code: "lan1, lan2, lan3", desc: "Thực hiện 3 lần đo riêng biệt, mỗi lần cách nhau 20 ms." },
          { code: "(lan1 + lan2 + lan3) / 3.0", desc: "Lấy trung bình cộng 3 lần đo để con số ổn định hơn." }
        ]
      }
    ],
    gallery: []
  },

  l298n: {
    cards: [
      {
        tag: "Vai trò",
        navLabel: "Vai trò",
        slides: "",
        title: "Vì sao phải có mạch đỏ L298N?",
        widget: "hbridge",
        images: [
          { src: "./assets/slides/l298n_parts.jpg", caption: "Mạch cầu H L298N với miếng tản nhiệt màu đen" }
        ],
        analogy: "Chân Arduino yếu như ngón tay chỉ bấm được công tắc (40 mA). Mạch L298N giống người lực sĩ lấy sức từ hộp Pin (tới 2000 mA) để quay 2 bánh xe và đảo chiều Tiến/Lùi.",
        bullets: [
          "Arduino rất yếu: Chỉ kéo được đèn LED nhỏ, không kéo nổi motor.",
          "L298N rất khỏe: Chịu được dòng lớn tới 2 A cho mỗi bánh xe.",
          "Tự đảo chiều điện: Giúp xe vừa đi tiến vừa biết đi lùi.",
          "Tản nhiệt đen: Tỏa bớt hơi nóng khi xe chạy liên tục."
        ],
        deepDive: {
          title: "2 lý do bắt buộc phải lắp L298N ở giữa Uno và bánh xe",
          steps: [
            {
              head: "Cấp đủ sức cho bánh xe chạy mà không làm cháy Uno",
              body: "Khi xe bắt đầu lăn bánh, động cơ cần lượng điện gấp 20–30 lần sức chịu của 1 chân Arduino. Mạch L298N đứng ra gánh dòng điện lớn từ hộp pin 18650 để bảo vệ não bộ Uno."
            },
            {
              head: "Giúp xe quay lùi chỉ bằng code",
              body: "Muốn động cơ quay ngược, ta phải đổi chỗ 2 đầu dây (+)/(−). Thay vì phải tháo dây bằng tay, L298N tự làm việc đổi cực này ngay bên trong khi bạn gửi lệnh <code>HIGH/LOW</code>."
            }
          ]
        },
        compareTable: {
          headers: ["Đặc điểm", "Arduino Uno R3", "Mạch đỏ L298N"],
          rows: [
            ["Vai trò", "Bộ não suy nghĩ", "Cơ bắp kéo bánh xe"],
            ["Sức chịu dòng", "Nhỏ (40 mA / chân)", "Lớn (2,000 mA / kênh)"],
            ["Đổi chiều quay motor", "Không tự làm được", "Có (nhờ IN1–IN4)"],
            ["Xuất điện phụ 5V", "Có sẵn", "Có sẵn (từ pin 7.4V hạ xuống)"]
          ]
        }
      },
      {
        tag: "Chân & Jumper",
        navLabel: "Ốc & Jumper",
        slides: "",
        title: "Chỉ tận tay cọc bắt vít, 3 chốt Jumper & 6 chân kim",
        widget: "hbridge",
        images: [
          { src: "./assets/slides/l298n_pins.jpg", caption: "Nhìn đúng vị trí OUT1–4, 3 chốt jumper nhựa và 6 kim tín hiệu" }
        ],
        analogy: "2 bên hông nối 2 bánh xe. Mặt trước có 3 lỗ vặn ốc lấy điện và 6 chân kim vàng nhận lệnh từ Arduino.",
        bullets: [
          "OUT1 – OUT2 (trái): Vặn chặt 2 dây của bánh Trái.",
          "OUT3 – OUT4 (phải): Vặn chặt 2 dây của bánh Phải.",
          "Chốt 5V (sau cọc nguồn): GIỮ NGUYÊN để lấy điện 5V nuôi Uno.",
          "2 chốt ENA & ENB: THÁO CẤT ĐI để cắm dây chỉnh tốc độ D5, D6."
        ],
        deepDive: {
          title: "Hướng dẫn cầm tay: tuốt dây vặn ốc & rút đúng nắp nhựa",
          steps: [
            {
              head: "Cách vặn dây vào cọc ốc màu xanh (Domino) không bị tuột",
              body: "Dùng kìm tuốt lớp vỏ nhựa khoảng <b>5–7 mm</b> để lộ lõi đồng, xoắn nhẹ cho gọn rồi nhét vào khe cọc xanh. Vặn ốc theo chiều kim đồng hồ vừa chặt tay. <b>Kéo thử nhẹ dây</b> — không kẹp nhầm vào phần vỏ nhựa."
            },
            {
              head: "Phân biệt 3 cái nắp nhựa nhỏ (Jumper)",
              body: "1) Nắp <b>5V</b> nằm ngay sau cụm ốc 12V–GND–5V: <b>GIỮ CẮM</b> (khi dùng pin 2S 7.4V–8.4V) để mạch tự hạ áp xuống 5V nuôi Uno. <br/>2) Hai nắp ở 2 bìa hàng 6 kim (<b>ENA, ENB</b>): <b>RÚT RA</b> để cắm dây từ chân D5 và D6 vào chỉnh nhanh/chậm."
            },
            {
              head: "Thứ tự 6 kim vàng từ Trái sang Phải",
              body: "<code>ENA (D5~)</code> · <code>IN1 (D8)</code> · <code>IN2 (D9)</code> · <code>IN3 (D10)</code> · <code>IN4 (D11)</code> · <code>ENB (D6~)</code>. Bấm thử trực tiếp lên bảng mạch đỏ ngay phía trên!"
            }
          ]
        },
        compareTable: {
          headers: ["Cọc / chân", "Nằm ở đâu", "Nối đi đâu?"],
          rows: [
            ["OUT1, OUT2", "Bên trái mạch", "2 dây motor bánh Trái"],
            ["OUT3, OUT4", "Bên phải mạch", "2 dây motor bánh Phải"],
            ["12V / GND / 5V", "Mặt trước bên trái", "Pin (+) / GND chung / Xuất +5V"],
            ["ENA, ENB", "2 đầu hàng kim", "Uno chân 5 (~), 6 (~)"],
            ["IN1, IN2, IN3, IN4", "4 kim ở giữa", "Uno chân 8, 9, 10, 11"]
          ]
        }
      },
      {
        tag: "Tiến · Lùi · Dừng",
        navLabel: "Cách điều khiển",
        slides: "",
        title: "Cách làm bánh xe Tiến · Lùi · Dừng & Chỉnh nhanh chậm",
        diagram: "hbridge_4switches",
        widget: "hbridge",
        images: [
          { src: "./assets/slides/l298n_real.jpg", caption: "2 cặp khóa chéo S1–S4 đổi chiều dòng điện chạy qua bánh xe" }
        ],
        analogy: "Coi IN1 và IN2 như 2 cái công tắc: (Bật, Tắt) thì bánh quay Tiến; đổi ngược lại (Tắt, Bật) thì bánh quay Lùi; cùng Tắt thì đứng yên.",
        bullets: [
          "IN = (HIGH, LOW): Đóng cặp S1+S4 → Bánh quay Tiến.",
          "IN = (LOW, HIGH): Đóng cặp S2+S3 → Bánh quay Lùi.",
          "IN = (LOW, LOW): Ngắt điện → Bánh xe dừng lại.",
          "Tốc độ nên từ 120–200: Dưới 90 bánh yếu không đủ sức lăn."
        ],
        deepDive: {
          title: "Tại sao gõ số tốc độ 50 mà bánh xe chỉ kêu “è è” không quay?",
          steps: [
            {
              head: "Cần đủ lực tối thiểu để thắng độ nặng của xe",
              body: "Trên sàn nhà, ma sát lốp và bánh răng nhựa giữ bánh lại khá chặt. Mức PWM nhỏ hơn <code>90</code> không đủ sức đẩy. Hãy bắt đầu thử từ <b>130 đến 180</b> rồi tăng giảm dần."
            },
            {
              head: "Kiểm tra trực tiếp trên mô hình 3D bên trái",
              body: "Thử bấm trực tiếp vào 4 nút <b>IN1–IN4</b> (bật/tắt HIGH–LOW) và kéo thanh trượt <b>ENA / ENB</b> để xem 2 mũi tên bánh xe đổi hướng ngay lập tức."
            }
          ]
        },
        compareTable: {
          headers: ["IN1 (hoặc IN3)", "IN2 (hoặc IN4)", "ENA (hoặc ENB)", "Bánh xe làm gì?"],
          rows: [
            ["HIGH (1)", "LOW (0)", "120–255", "Quay Tiến"],
            ["LOW (0)", "HIGH (1)", "120–255", "Quay Lùi"],
            ["LOW (0)", "LOW (0)", "Bất kỳ", "Dừng lại"],
            ["Bất kỳ", "Bất kỳ", "0", "Ngắt điện (Dừng)"]
          ]
        },
        code: `// Cho bánh Trái quay Tiến ở tốc độ vừa (150 / 255)
digitalWrite(8, HIGH); // IN1 bật
digitalWrite(9, LOW);  // IN2 tắt
analogWrite(5, 150);   // ENA chỉnh tốc độ 150`
      },
      {
        tag: "Code lái xe",
        navLabel: "5 hàm lái xe",
        slides: "",
        title: "Sơ đồ cắm dây & 5 hàm lái xe tiếng Việt siêu dễ",
        widget: "hbridge",
        images: [
          { src: "./assets/slides/l298n_wiring.png", caption: "Đủ 3 nhóm dây: Nguồn Pin, 6 dây lệnh Uno và 4 dây Motor" }
        ],
        analogy: "Gom các dòng HIGH/LOW dài dòng vào 5 hàm tiếng Việt dễ nhớ (diThang, diLui, quayTrai, quayPhai, dungLai) — sau này code mê cung đọc như văn xuôi!",
        bullets: [
          "Pin (+) → Công tắc → cọc 12V L298N (Dây Đỏ).",
          "Pin (−) → GND L298N → GND Uno (Dây Đen).",
          "ENA → D5~ và ENB → D6~ (chỉnh tốc độ 2 bánh).",
          "IN1..IN4 → D8, D9, D10, D11 (chỉnh chiều Tiến/Lùi)."
        ],
        codeTabs: [
          {
            label: "5 hàm tiếng Việt (Dễ nhất)",
            note: "Mỗi dòng viết tường minh HIGH/LOW và tốc độ — học sinh mới nhìn vào hiểu ngay!",
            code: `const int ENA = 5, ENB = 6;
const int IN1 = 8, IN2 = 9, IN3 = 10, IN4 = 11;

void diThang(int tocDo) {
  digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);  // Trái tiến
  digitalWrite(IN3, HIGH); digitalWrite(IN4, LOW);  // Phải tiến
  analogWrite(ENA, tocDo); analogWrite(ENB, tocDo);
}
void diLui(int tocDo) {
  digitalWrite(IN1, LOW);  digitalWrite(IN2, HIGH); // Trái lùi
  digitalWrite(IN3, LOW);  digitalWrite(IN4, HIGH); // Phải lùi
  analogWrite(ENA, tocDo); analogWrite(ENB, tocDo);
}
void quayTrai(int tocDo) {
  digitalWrite(IN1, LOW);  digitalWrite(IN2, HIGH); // Trái lùi
  digitalWrite(IN3, HIGH); digitalWrite(IN4, LOW);  // Phải tiến
  analogWrite(ENA, tocDo); analogWrite(ENB, tocDo);
}
void quayPhai(int tocDo) {
  digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);  // Trái tiến
  digitalWrite(IN3, LOW);  digitalWrite(IN4, HIGH); // Phải lùi
  analogWrite(ENA, tocDo); analogWrite(ENB, tocDo);
}
void dungLai() {
  digitalWrite(IN1, LOW); digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW); digitalWrite(IN4, LOW);
  analogWrite(ENA, 0);    analogWrite(ENB, 0);
}`
          },
          {
            label: "Hàm chỉnh riêng 2 bánh",
            note: "Dùng khi muốn cua mềm (ví dụ bánh trái 120, bánh phải 160) viết bằng if/else rõ ràng.",
            code: `void chay2Banh(int tocDoTrai, int tocDoPhai) {
  // Bánh Trái
  if (tocDoTrai >= 0) {
    digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);
    analogWrite(ENA, tocDoTrai);
  } else {
    digitalWrite(IN1, LOW);  digitalWrite(IN2, HIGH);
    analogWrite(ENA, -tocDoTrai); // Đổi số âm thành dương
  }
  // Bánh Phải
  if (tocDoPhai >= 0) {
    digitalWrite(IN3, HIGH); digitalWrite(IN4, LOW);
    analogWrite(ENB, tocDoPhai);
  } else {
    digitalWrite(IN3, LOW);  digitalWrite(IN4, HIGH);
    analogWrite(ENB, -tocDoPhai);
  }
}`
          }
        ],
        codeExplain: [
          { code: "diThang(150);", desc: "Gọi 1 dòng duy nhất là cả 2 bánh cùng tiến ở tốc độ 150." },
          { code: "quayTrai(145);", desc: "Bánh Trái lùi, bánh Phải tiến → xe tự xoay tại chỗ sang Trái." },
          { code: "-tocDoTrai", desc: "Nếu truyền số âm (ví dụ -140 để lùi), dấu trừ phía trước biến nó thành 140 cho analogWrite()." }
        ]
      },
      {
        tag: "Chỉnh thẳng",
        navLabel: "Bánh đi lệch",
        slides: "",
        title: "Sửa bánh quay ngược & Chỉnh 2 bánh chạy thẳng đều",
        diagram: "motor_trim_calib",
        images: [
          { src: "./assets/slides/l298n_parts.jpg", caption: "Hai động cơ giống hệt nhau vẫn có thể quay nhanh/chậm lệch nhau một chút" }
        ],
        analogy: "Nếu hai bạn đẩy chiếc xe cút kít mà bạn bên trái đẩy khỏe hơn, xe sẽ bị cong sang phải — chỉ cần bảo bạn bên trái đẩy nhẹ lại 10% là đi thẳng!",
        bullets: [
          "1 bánh tiến, 1 bánh lùi: Đổi chỗ 2 dây trên cọc OUT của bên sai.",
          "Xe cong sang Phải: Bánh Trái mạnh hơn → bớt tốc độ bên Trái.",
          "Xe cong sang Trái: Bánh Phải mạnh hơn → bớt tốc độ bên Phải.",
          "Cách sửa dễ nhất: Chỉ cần cộng/trừ khoảng 5–15 số PWM."
        ],
        deepDive: {
          title: "2 bước cân chỉnh cực nhanh trước khi chạy mê cung",
          steps: [
            {
              head: "Bước 1 — Nhấc bổng xe lên, gọi diThang(150)",
              body: "Nếu cả 2 bánh cùng quay về phía trước là đúng. Nếu có 1 bánh quay ngược lại: <b>tắt pin, nới 2 con ốc OUT của bên bị ngược rồi đổi chỗ 2 sợi dây cho nhau</b> — không cần đụng gì tới code!"
            },
            {
              head: "Bước 2 — Đặt xuống nền gạch chạy thử 1.5 mét",
              body: "Nếu xe hơi cong sang phải, nghĩa là bánh Trái nhanh hơn. Sửa code thành <code>chay2Banh(140, 150);</code> (giảm bên trái xuống 10 số). Thử lại vài lần đến khi đi thẳng tắp!"
            }
          ]
        },
        code: `// Chỉ cần giảm bớt 10–15 số ở bên bánh quay khỏe hơn
int tocDoTrai = 140; // Đã giảm bớt 10 vì bánh trái nhanh hơn
int tocDoPhai = 150; // Giữ nguyên bên phải

void diThangChuan() {
  digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);
  digitalWrite(IN3, HIGH); digitalWrite(IN4, LOW);
  analogWrite(ENA, tocDoTrai);
  analogWrite(ENB, tocDoPhai);
}`,
        codeExplain: [
          { code: "int tocDoTrai = 140;", desc: "Bên nào khỏe hơn thì trừ bớt 5, 10 hoặc 15 cho đến khi 2 bánh chạy đều." },
          { code: "analogWrite(ENA, tocDoTrai);", desc: "Gửi tốc độ đã chỉnh riêng vào từng bánh xe." }
        ],
        callout: {
          title: "Nhìn bánh xe trước khi sửa code",
          text: "Kiểm tra xem có lốp nào bị cạ sát vào cạnh tấm nhựa Mica hay ốc bắt quá chật không; nếu có hãy nới lại cơ khí trước."
        }
      }
    ],
    gallery: []
  },

  mechanics: {
    cards: [
      {
        tag: "2 Tầng",
        navLabel: "Khung 2 tầng",
        slides: "",
        title: "Vì sao xe chia 2 tầng trên – dưới?",
        diagram: "chassis_layers",
        images: [
          { src: "./assets/slides/car_cad.png", caption: "Tầng 1 để đồ nặng (Pin, L298N, Motor); Tầng 2 để não Uno & Breadboard" }
        ],
        analogy: "Giống như ô tô luôn đặt bình ắc-quy và động cơ nặng ở dưới gầm xe: trọng tâm thấp giúp xe bám đường chắc, cua gấp không bị trượt hay lật.",
        bullets: [
          "Tầng 1 (dưới): 2 Motor TT, Pin 18650, L298N, 3× HC-SR04.",
          "Tầng 2 (trên): Arduino Uno R3 và bảng cắm Breadboard.",
          "6 trụ đồng M3: Chống đỡ cứng cáp & chừa khe luồn dây.",
          "Tiện sửa bài: Cổng USB quay ra ngoài, cắm laptop rất dễ."
        ],
        deepDive: {
          title: "3 lợi ích thực tế của thiết kế 2 tầng",
          steps: [
            {
              head: "Xe đầm và bám sàn khi vào cua",
              body: "Pin và 2 động cơ chiếm phần lớn khối lượng. Đặt chúng ở tầng dưới giúp xe chạy mượt hơn, không bị bốc đầu hay văng đuôi khi phanh gấp."
            },
            {
              head: "Dây điện gọn gàng, không vướng vào bánh xe",
              body: "Khoảng trống ~3.5 cm giữa 2 tầng là nơi giấu toàn bộ dây điện thừa để chúng không bị quẹt xuống mặt sàn hoặc quấn vào trục bánh."
            },
            {
              head: "Cắm cáp nạp code thuận tiện",
              body: "Để Uno ở tầng trên thoáng mắt, bạn thấy rõ ngay các đèn báo <b>ON / TX / RX</b> và cắm cáp USB mà không phải tháo tung xe."
            }
          ]
        },
        compareTable: {
          headers: ["Tầng", "Lắp linh kiện gì?", "Lý do"],
          rows: [
            ["Tầng 1 (Dưới)", "Pin 18650, L298N, 2× Motor TT", "Nặng → giữ xe đầm chắc"],
            ["Mũi xe T1", "3× Cảm biến siêu âm", "Quét sát vách tường mê cung"],
            ["Tầng 2 (Trên)", "Uno R3, Breadboard 400 lỗ", "Thoáng, dễ cắm dây & nạp code"]
          ]
        }
      },
      {
        tag: "Khung xe",
        navLabel: "Mica & Gá T",
        slides: "",
        title: "Tấm nhựa Mica, Cọc đồng & Cách bắt gá chữ T không gãy",
        diagram: "tmount_assembly",
        images: [
          { src: "./assets/slides/chassis_newe.jpg", caption: "Tấm nhựa Mica cắt sẵn lỗ & trụ đồng nâng tầng" }
        ],
        analogy: "Tấm Mica nhẹ và không dẫn điện, nên đặt mạch điện lên trên không sợ bị chập như khung sắt.",
        bullets: [
          "Bóc lớp giấy nâu: Cậy sạch 2 mặt để tấm Mica trong suốt.",
          "Lắp gá chữ T: Xỏ đều 2 bên động cơ cho bánh thẳng hàng.",
          "Siết ốc vừa tay: Không nghiến quá mạnh làm nứt lỗ nhựa.",
          "Nhìn từ trên xuống: 2 lốp xe phải song song thẳng tắp."
        ],
        deepDive: {
          title: "Lưu ý nhỏ giúp xe không bị tự chạy xéo",
          steps: [
            {
              head: "Nhớ bóc lớp giấy dán màu nâu bảo vệ",
              body: "Lớp giấy này chỉ để chống trầy lúc vận chuyển. Để nguyên sẽ làm dày khe nhựa khiến nhét gá chữ T rất cứng và dễ lệch."
            },
            {
              head: "Dùng ốc dài siết đều 2 bên bụng động cơ vàng",
              body: "Nếu 1 con ốc siết quá chặt còn con kia lỏng, trục bánh xe sẽ hơi bị xéo. Vặn vừa tay sao cho 2 bánh song song và quay trơn."
            }
          ]
        },
        callout: {
          title: "Dấu hiệu lắp lệch gá chữ T",
          text: "Nếu nhìn từ trên xuống thấy 2 bánh xe hơi chụm vào hoặc choãi ra như chữ V, xe sẽ tự dạt sang 1 bên dù code đã đặt tốc độ bằng nhau."
        }
      },
      {
        tag: "Động cơ",
        navLabel: "Motor TT",
        slides: "",
        title: "Động cơ vàng TT (Hộp số 1:48) & Giữ mối hàn bền",
        diagram: "tt_gearbox",
        images: [
          { src: "./assets/slides/tt_motor.jpg", caption: "Bên trong vỏ nhựa vàng là bộ bánh răng giảm tốc 1:48" }
        ],
        analogy: "Giống như chuyển líp xe đạp sang số lớn để leo dốc: đạp nhiều vòng hơn nhưng chân đạp nhẹ tênh — động cơ TT dùng hộp số 1:48 để kéo cả xe khỏe hơn.",
        bullets: [
          "Điện áp chạy đẹp: 3V đến 9V (hợp nhất với pin 7.4V qua L298N).",
          "Hộp số 1:48: Quay chậm lại 48 lần nhưng lực kéo khỏe hơn 48 lần.",
          "Tai đồng hàn dây: Rất mỏng & giòn — tuyệt đối không giật mạnh.",
          "Mẹo giữ bền: Buộc dây rút hoặc dán băng keo ôm sát thân vàng."
        ],
        deepDive: {
          title: "Chăm sóc động cơ đúng cách để khỏi đứt dây giữa chừng",
          steps: [
            {
              head: "Tại sao phải cần hộp bánh răng nhựa bên trong?",
              body: "Nếu không có hộp số, trục mô-tơ nhỏ quay tít nhưng yếu xìu — đặt xuống sàn là đứng im. Hộp số 1:48 giúp xe đề-pa khỏe ngay từ lúc đứng yên."
            },
            {
              head: "Bảo vệ 2 tai đồng mỏng thò ra phía sau",
              body: "Đây là chỗ hay hỏng nhất ở lớp thực hành! Sau khi hàn dây điện, hãy gập nhẹ dây ôm theo thân vàng và cố định bằng <b>dây rút nhựa hoặc băng keo điện</b>."
            }
          ]
        },
        callout: {
          title: "Kiểm tra bằng tay trước khi bắt ốc",
          text: "Lấy tay xoay nhẹ trục trắng: thấy trơn đều và nghe tiếng bánh răng khẽ là động cơ hoạt động bình thường."
        }
      },
      {
        tag: "Di chuyển",
        navLabel: "Lái vi sai",
        slides: "",
        title: "Lái xe không cần vô-lăng (Như chèo thuyền 2 mái chèo)",
        widget: "diff_drive",
        images: [
          { src: "./assets/slides/wheel_yellow.jpg", caption: "2 bánh gai cao su chủ động bám sàn" },
          { src: "./assets/slides/caster_wheel.jpg", caption: "Con lăn đa hướng (Caster) xoay 360° như bánh xe đẩy siêu thị" }
        ],
        analogy: "Xe MazeBot không có vô-lăng mà lái y như chèo thuyền: 2 tay chèo đều thì đi thẳng, 1 bên nhanh 1 bên chậm thì cua nhẹ, 1 bên tiến 1 bên lùi thì xoay vòng tại chỗ.",
        bullets: [
          "Đi thẳng: 2 bánh cùng tiến, tốc độ bằng nhau.",
          "Cua mềm: 1 bánh nhanh hơn bánh kia (uốn nhẹ giữ làn).",
          "Xoay tại chỗ: 2 bánh quay ngược chiều nhau (cua góc 90°).",
          "Con lăn mũi (Caster): Đỡ đầu xe, xoay 360° không bị rê."
        ],
        deepDive: {
          title: "Chọn đúng kiểu rẽ cho từng góc mê cung",
          steps: [
            {
              head: "Cua mềm (chỉnh nhẹ dọc hành lang)",
              body: "Khi đi thẳng mà hơi sát tường trái, cho bánh Trái chạy nhanh hơn bánh Phải một chút (ví dụ <code>160</code> và <code>120</code>) để xe lướt nhẹ ra giữa đường."
            },
            {
              head: "Xoay tại chỗ (gặp góc vuông 90° hoặc ngõ cụt 180°)",
              body: "Cho 1 bánh tiến, 1 bánh lùi cùng tốc độ. Xe quay gọn quanh tâm nên không quẹt đuôi vào vách gỗ."
            }
          ]
        },
        compareTable: {
          headers: ["Kiểu di chuyển", "Bánh Trái", "Bánh Phải"],
          rows: [
            ["Đi thẳng", "Tiến (+180)", "Tiến (+180)"],
            ["Cua mềm sang Trái", "Chậm (+90)", "Nhanh (+180)"],
            ["Xoay tại chỗ sang Trái", "Lùi (−160)", "Tiến (+160)"],
            ["Xoay tại chỗ sang Phải", "Tiến (+160)", "Lùi (−160)"]
          ]
        }
      },
      {
        tag: "Lắp ráp",
        navLabel: "6 bước lắp",
        slides: "",
        title: "Hướng dẫn tự lắp khung xe 6 bước từ A đến Z",
        images: [
          { src: "./assets/slides/standoffs.jpg", caption: "6 trụ đồng lục giác giữ cứng 2 tầng Mica" },
          { src: "./assets/slides/bolts.jpg", caption: "Ốc dài (bắt motor) và ốc ngắn (bắt mạch & trụ đồng)" }
        ],
        analogy: "Phân loại ốc vít trước ra nắp hộp rồi lắp từ dưới lên trên (Tầng 1 → Trụ đồng → Tầng 2) sẽ không phải tháo đi lắp lại lần nào.",
        bullets: [
          "Phân loại ốc: Ốc dài ~30 mm bắt motor; ốc ngắn ~6 mm bắt trụ & mạch.",
          "Bước 1–2: Bóc giấy Mica, lắp gá chữ T & 2 động cơ vàng.",
          "Bước 3–4: Lắp bánh Caster, 2 bánh vàng, pin, L298N & 3 mắt siêu âm.",
          "Bước 5–6: Dựng 6 trụ đồng, ốp Tầng 2, gắn Uno & Breadboard."
        ],
        deepDive: {
          title: "Trình tự 6 bước lắp tại bàn học",
          steps: [
            { head: "Bước 1: Bóc sạch giấy nâu & lắp 2 động cơ vàng", body: "Quay mặt có 2 tai đồng hàn dây vào phía giữa thân xe để lát nữa nối tới L298N thật ngắn và gọn." },
            { head: "Bước 2: Lắp con lăn mũi (Caster) & 2 bánh cao su", body: "Đặt thử xuống mặt bàn phẳng xem cả 3 điểm có chạm đất đều, không bị bập bênh hay không." },
            { head: "Bước 3: Gắn L298N và hộp pin 18650 lên Tầng 1", body: "Quay phần cọc ốc xanh và hàng 6 kim của L298N hướng về giữa khe dây để dễ cắm dây lên tầng trên." },
            { head: "Bước 4: Bắt 3 mắt cảm biến siêu âm ở mũi xe", body: "Căn đúng góc hơi xiên 2 bên và thẳng ở giữa. Nhớ không để mép nhựa che khuất 2 ống nhôm." },
            { head: "Bước 5: Vặn 6 trụ đồng nâng tầng & ốp tấm Tầng 2", body: "Luồn sẵn bó dây điện qua khe hở giữa trước khi siết ốc chặt tầng trên." },
            { head: "Bước 6: Gắn bảng Breadboard & Arduino Uno R3", body: "Dán Breadboard phía trước mũi, bắt vít Uno phía sau với cổng USB bạc quay ra đuôi xe để cắm cáp nạp code." }
          ]
        },
        compareTable: {
          headers: ["Kiểm tra sau khi lắp xong", "Đạt yêu cầu khi"],
          rows: [
            ["Quay thử 2 bánh bằng tay", "Không cọ vào cạnh Mica hay dây điện"],
            ["Đặt xe trên mặt bàn", "Vững vàng trên 3 điểm, không bập bênh"],
            ["Chỗ cắm cáp USB Uno", "Cắm dây vào dễ, không bị trụ đồng cản"],
            ["Dây điện dưới gầm", "Nằm gọn trên khung, không kéo lê dưới đất"]
          ]
        }
      }
    ],
    gallery: []
  },

  power: {
    cards: [
      {
        tag: "Luồng điện",
        navLabel: "Cây nguồn",
        slides: "",
        title: "Vỡ lòng về Nguồn điện trên xe: 1 hộp Pin nuôi tất cả",
        diagram: "power_tree",
        widget: "power",
        images: [
          { src: "./assets/slides/batt_18650.jpg", caption: "2 viên pin 18650 ghép nối tiếp: 3.7V + 3.7V = 7.4V" }
        ],
        analogy: "Cả xe chỉ cần 1 hộp Pin 18650 duy nhất: điện mạnh 7.4V đi thẳng vào L298N nuôi 2 bánh xe, rồi L298N tự hạ xuống 5V êm dịu nuôi Uno và 3 mắt cảm biến.",
        bullets: [
          "2 viên 18650 nối tiếp: Cộng điện áp 3.7V + 3.7V = 7.4V (sạc đầy ~8.4V).",
          "Dây Đỏ từ pin: Qua công tắc rồi vào cọc 12V của L298N.",
          "Dây 5V ra từ L298N: Cấp điện sạch nuôi Uno & 3× HC-SR04.",
          "Không dùng pin vuông 9V: Pin 9V yếu dòng, đề-pa là sập nguồn ngay."
        ],
        deepDive: {
          title: "Giải thích nhanh vì sao xe chọn pin 18650 mà không dùng pin 9V đồ chơi?",
          steps: [
            {
              head: "Pin vuông 9V giống vòi nước nhỏ xíu",
              body: "Dù số Volt cao (9V) nhưng lượng điện đẩy ra rất ít. Vừa bật bánh xe chạy là điện tụt mạnh khiến Arduino tự tắt rồi bật lại liên tục."
            },
            {
              head: "2 viên pin 18650 vừa khỏe vừa sạc lại nhiều lần",
              body: "Dòng xả khỏe nên kéo cả 2 bánh xe lẫn não bộ Arduino mượt mà. Mức 7.4V–8.4V cũng nằm đúng khoảng an toàn (dưới 12V) của mạch L298N."
            }
          ]
        },
        compareTable: {
          headers: ["Bộ phận trên xe", "Dùng điện mấy Volt?", "Lấy điện từ đâu?"],
          rows: [
            ["2 bánh xe (Motor TT)", "~5.4V–6.4V thực tế", "Cọc OUT của L298N"],
            ["Arduino Uno R3", "5V", "Từ cọc 5V của L298N (hoặc USB)"],
            ["3× Cảm biến siêu âm", "5V", "Chia đều từ cột Đỏ (+) Breadboard"]
          ]
        }
      },
      {
        tag: "GND chung",
        navLabel: "GND chung",
        slides: "",
        title: "Dây Mass chung (GND 0V) — Sợi dây Đen hay bị bỏ quên nhất",
        diagram: "common_gnd_loop",
        widget: "power",
        images: [
          { src: "./assets/slides/batt_holder.jpg", caption: "Mọi cực âm trên xe đều phải thông chung vào 1 đường dây Đen" }
        ],
        analogy: "Giống như 2 bạn muốn so xem ai cao hơn thì phải đứng cùng trên 1 mặt đất phẳng. Dây GND chính là “mặt đất 0V” để Arduino và L298N nói chuyện hiểu nhau.",
        bullets: [
          "Quy tắc bắt buộc: Pin (−) = GND L298N = GND Arduino.",
          "Quên sợi dây Đen này: Đèn vẫn sáng nhưng bánh xe đứng im!",
          "Kiểm tra nhanh: Tắt công tắc GND ở khung mô phỏng bên trái.",
          "Đường về khép kín: Tín hiệu điều khiển luôn cần đường quay về."
        ],
        deepDive: {
          title: "Tại sao quên mỗi 1 sợi dây đen mà cả xe không chịu chạy?",
          steps: [
            {
              head: "Số “5V” chỉ có ý nghĩa khi so với mốc “0V”",
              body: "Khi Uno gửi lệnh <code>HIGH (5V)</code> sang L298N, mạch L298N phải dựa vào sợi dây <b>GND chung</b> để biết mốc 0V của Uno ở đâu. Mất sợi dây đó, L298N không hiểu Uno đang bảo Bật hay Tắt."
            },
            {
              head: "Cách kiểm tra ngay khi thấy xe đứng im",
              body: "Nếu code nạp OK, đèn đỏ L298N sáng mà bánh xe im re hoặc giật loạn → kiểm tra đầu tiên chính là sợi dây <b>Đen</b> nối giữa <code>GND L298N</code> và <code>GND Uno</code>!"
            }
          ]
        }
      },
      {
        tag: "Sụt áp",
        navLabel: "Bắt bệnh xe",
        slides: "",
        title: "Vì sao nhấc xe lên thì bánh quay, đặt xuống đất lại đứng im?",
        widget: "power_drop",
        images: [
          { src: "./assets/slides/l298n_wiring.png", caption: "Đối chiếu dây nguồn & GND chung khi gặp bệnh lạ" }
        ],
        analogy: "Mỗi lần điện đi qua mạch L298N, mạch tự “giữ lại” khoảng 2V. Nên Pin còn 7.4V thì bánh xe thực ra chỉ nhận được khoảng 5.4V thôi!",
        bullets: [
          "Phép trừ dễ nhớ: Áp tới bánh xe ≈ Áp Pin − 2V.",
          "Nhấc lên trời: Không vướng sàn nên bánh nhẹ, vẫn quay tít.",
          "Đặt xuống sàn: Phải gồng đẩy thân xe nên pin yếu là đứng im.",
          "Thử kéo thanh trượt Pin bên trái để xem khi nào xe bị yếu!"
        ],
        compareTable: {
          headers: ["Lỗi thường gặp", "Vì sao bị?", "Cách xử lý nhanh"],
          rows: [
            ["Nhấc lên quay, xuống sàn đứng", "Pin yếu (dưới 6.8V) trừ 2V còn quá ít", "Sạc đầy pin (>7.8V) & tăng tốc ≥ 140"],
            ["Uno tự tắt rồi bật lại liên tục", "Bánh xe kéo điện mạnh làm tụt áp pin", "Sạc đầy pin trước khi chạy thử"],
            ["1 bánh tiến, 1 bánh lùi", "Nối ngược 2 sợi dây của 1 bánh", "Đổi chỗ 2 dây trên cọc OUT bên ngược"],
            ["Cảm biến toàn báo 0 hoặc 400", "Quên INPUT cho Echo hoặc lỏng dây", "Xem lại pinMode(echo, INPUT) & dây cắm"],
            ["Laptop không thấy cổng COM", "Chưa cài CH340 / cáp chỉ sạc", "Cài lại CH340, thử cáp USB khác"],
            ["Mạch L298N nóng bất thường", "Chập 2 dây hoặc lắp ngược đầu pin", "Tắt công tắc NGAY & rà lại cực (+)(−)"]
          ]
        },
        callout: {
          title: "Mẹo đo nhanh nếu nhóm có đồng hồ VOM",
          text: "Đo 2 đầu pin đạt <b>7.4V–8.4V</b> là khỏe. Đo giữa <code>5V</code> và <code>GND</code> trên L298N thấy đúng khoảng <b>5.0V</b> là đạt."
        }
      },
      {
        tag: "Dây cắm",
        navLabel: "Dây Dupont",
        slides: "",
        title: "3 kiểu dây cắm Dupont (Đầu Kim – Đầu Lỗ) & Quy tắc màu dây",
        diagram: "dupont_3types",
        images: [
          { src: "./assets/slides/jumpers.jpg", caption: "3 kiểu dây nối Dupont hay dùng trên xe robot" }
        ],
        analogy: "Cứ nhớ nguyên tắc giản dị: đầu có KIM nhọn thì cắm vào LỖ; đầu có LỖ bọc nhựa đen thì chụp vào CHÂN KIM.",
        bullets: [
          "Đực – Đực (2 đầu kim): Nối từ lỗ Breadboard sang lỗ Arduino Uno.",
          "Đực – Cái (1 kim, 1 lỗ): Nối lỗ Uno sang chân kim L298N / HC-SR04.",
          "Cái – Cái (2 đầu lỗ): Nối thẳng giữa 2 chân kim đực.",
          "Kỷ luật màu: Đỏ = Dương (+) · Đen = Âm (GND) · Màu khác = Tín hiệu."
        ],
        compareTable: {
          headers: ["Tên dây", "2 đầu trông thế nào?", "Dùng ở chỗ nào trên xe"],
          rows: [
            ["Đực – Đực (M-M)", "2 đầu kim bạc nhọn", "Breadboard ↔ Arduino Uno"],
            ["Đực – Cái (M-F)", "1 đầu kim · 1 đầu lỗ", "Uno/Breadboard ↔ L298N & 3× HC-SR04"],
            ["Cái – Cái (F-F)", "2 đầu lỗ đen", "Nối trực tiếp 2 chân kim với nhau"]
          ]
        }
      },
      {
        tag: "An toàn",
        navLabel: "An toàn pin",
        slides: "",
        title: "Cách lắp Pin 18650 không ngược cực & 5 bước trước khi bật công tắc",
        images: [
          { src: "./assets/slides/batt_holder.jpg", caption: "Đáy phẳng (−) của pin luôn ép vào bên có lò xo" },
          { src: "./assets/slides/batt_18650.jpg", caption: "Đầu nhô có rãnh khấc là (+) · Đáy phẳng lì là (−)" }
        ],
        analogy: "Dành ra đúng 10 giây kiểm tra trước khi gạt công tắc giúp cả nhóm không bao giờ làm cháy mạch trong buổi học.",
        bullets: [
          "Đúng chiều pin: Đáy phẳng (−) ép vào lò xo, đầu nhô (+) quay ra ngoài.",
          "Không để cạn kiệt: Thấy xe chạy lờ đờ thì tháo pin đem sạc.",
          "Tắt pin khi nạp code: Cắm dây USB laptop phải gạt công tắc về OFF.",
          "Giữ vỏ bọc lành: Không dùng pin bị rách lớp vỏ xanh bên ngoài."
        ],
        deepDive: {
          title: "5 bước kiểm tra 10 giây trước mỗi lần bật công tắc điện",
          steps: [
            { head: "1. Xem đúng chiều 2 viên pin", body: "Đáy phẳng lì (−) luôn chạm vào lò xo. Lắp ngược dù chỉ 1 viên có thể làm nóng cháy IC nguồn." },
            { head: "2. Xem lại dây Đỏ (+) và dây Đen (−)", body: "Dây Đỏ từ hộp pin qua công tắc đi đúng vào cọc <b>12V</b>; dây Đen đi đúng vào cọc <b>GND</b>." },
            { head: "3. Đảm bảo đã có sợi GND chung", body: "Có dây Đen nối thông từ <code>GND L298N</code> sang <code>GND Arduino</code>." },
            { head: "4. Kiểm tra 3 chốt nhựa trên L298N", body: "Chốt <code>5V</code> đang cắm; 2 chốt <code>ENA / ENB</code> đã tháo để cắm dây chân 5 và 6." },
            { head: "5. Đặt mắt & ngửi nhẹ 3 giây đầu khi bật", body: "Gạt công tắc lên ON: thấy đèn xanh trên Uno và đèn đỏ trên L298N sáng bình thường là đạt. Nếu nghe mùi khét hoặc thấy nóng rát → <b>TẮT NGAY</b>!" }
          ]
        }
      }
    ],
    gallery: []
  },

  maze: {
    cards: [
      {
        tag: "Sân đấu",
        navLabel: "5 tình huống",
        slides: "",
        title: "Sa bàn Mê cung & 5 Tình huống xe sẽ gặp",
        diagram: "maze_5cases",
        images: [
          { src: "./assets/slides/maze_map.png", caption: "Bản đồ mê cung mẫu để tập viết logic rẽ" },
          { src: "./assets/slides/car_real_maze.jpg", caption: "Xe MazeBot chạy tự động giữa 2 vách gỗ" }
        ],
        analogy: "Dù mê cung có ngoằn ngoèo đến đâu, đi tới từng đoạn xe cũng chỉ gặp đúng 1 trong 5 kiểu đường: thẳng, cua 90°, ngã ba T, ngã tư hoặc ngõ cụt.",
        bullets: [
          "Tự chạy hoàn toàn: Đặt xe xuống sân là không dùng điều khiển tay.",
          "Đo 3 hướng: Mắt Trái (trai) · Mắt Trước (truoc) · Mắt Phải (phai).",
          "Vách gỗ phẳng: Cho số đo khoảng cách êm và chính xác.",
          "Mục tiêu: Tìm đúng lối ra, ít va chạm và nhanh nhất."
        ],
        compareTable: {
          headers: ["Tình huống gặp phải", "Số đo 3 mắt cảm biến", "Nếu Bám Trái thì xe làm gì?"],
          rows: [
            ["1. Hành lang thẳng", "Trái gần · Trước thoáng · Phải gần", "Đi thẳng, giữ cách vách trái ~12 cm"],
            ["2. Khúc cua Phải", "Trái gần · Trước < 15 · Phải thoáng", "Xoay Phải 90°"],
            ["3. Ngã ba chữ T", "Trái thoáng · Trước < 15 · Phải thoáng", "Ưu tiên rẽ Trái"],
            ["4. Ngã tư", "Cả 3 hướng đều thoáng", "Ưu tiên rẽ Trái"],
            ["5. Ngõ cụt chữ U", "Cả 3 hướng đều bị tường chặn", "Quay đầu ngược lại 180°"]
          ]
        }
      },
      {
        tag: "BTVN 1",
        navLabel: "Code BTVN 1",
        slides: "",
        title: "Hướng dẫn làm BTVN 1: Code đọc 3 mắt siêu âm hoàn chỉnh",
        images: [
          { src: "./assets/slides/car_real_maze.jpg", caption: "Đặt tay che thử lần lượt mắt Trái, Trước, Phải để kiểm tra số" }
        ],
        analogy: "Trước khi bảo xe tự chạy, phải chắc chắn cả 3 con mắt đều đang “nhìn” đúng con số khoảng cách bằng cm.",
        bullets: [
          "Chân Trái: Trig = 2, Echo = A1 (INPUT).",
          "Chân Trước: Trig = 3, Echo = A0 (INPUT).",
          "Chân Phải: Trig = 4, Echo = A2 (INPUT).",
          "Cách nộp bài: Nạp code, mở Serial Monitor rồi chụp màn hình kết quả."
        ],
        deepDive: {
          title: "3 bước kiểm tra xem BTVN 1 đã làm đúng chưa",
          steps: [
            { head: "Bước 1 — Copy nạp đoạn code ngay bên dưới", body: "Nhớ tắt công tắc pin khi cắm cáp USB vào laptop." },
            { head: "Bước 2 — Bấm kính lúp mở Serial Monitor (chọn 9600)", body: "Bạn sẽ thấy màn hình in liên tục 3 cột số: <code>Trai ... | Truoc ... | Phai ...</code>." },
            { head: "Bước 3 — Dùng quyển vở che thử từng mắt cách 10 cm", body: "Che mắt nào thì chỉ riêng số của mắt đó tụt xuống gần <b>10 cm</b>. Cả 3 mắt đúng hết là hoàn thành BTVN 1!" }
          ]
        },
        code: `// BTVN 1: Đọc lần lượt 3 cảm biến siêu âm Trái - Trước - Phải
const int TRIG_TRAI  = 2, ECHO_TRAI  = A1;
const int TRIG_TRUOC = 3, ECHO_TRUOC = A0;
const int TRIG_PHAI  = 4, ECHO_PHAI  = A2;

float doKhoangCachCm(int chanTrig, int chanEcho) {
  digitalWrite(chanTrig, LOW);
  delayMicroseconds(2);
  digitalWrite(chanTrig, HIGH);
  delayMicroseconds(10);
  digitalWrite(chanTrig, LOW);

  unsigned long thoiGian = pulseIn(chanEcho, HIGH, 38000);
  if (thoiGian == 0) {
    return 400.0; // Không thấy tường -> báo thoáng
  } else {
    return (thoiGian * 0.0343) / 2.0;
  }
}

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_TRAI,  OUTPUT); pinMode(ECHO_TRAI,  INPUT);
  pinMode(TRIG_TRUOC, OUTPUT); pinMode(ECHO_TRUOC, INPUT);
  pinMode(TRIG_PHAI,  OUTPUT); pinMode(ECHO_PHAI,  INPUT);
}

void loop() {
  float trai  = doKhoangCachCm(TRIG_TRAI,  ECHO_TRAI);  delay(30);
  float truoc = doKhoangCachCm(TRIG_TRUOC, ECHO_TRUOC); delay(30);
  float phai  = doKhoangCachCm(TRIG_PHAI,  ECHO_PHAI);  delay(30);

  Serial.print("Trai: ");  Serial.print(trai);
  Serial.print(" cm | Truoc: "); Serial.print(truoc);
  Serial.print(" cm | Phai: ");  Serial.print(phai);
  Serial.println(" cm");
  delay(200);
}`,
        codeExplain: [
          { code: "pinMode(ECHO_*, INPUT);", desc: "Nhớ mẹo Tôi là Uno: chân Echo gửi tin vào Uno nên phải đặt là INPUT." },
          { code: "delay(30);", desc: "Nghỉ 3 phần trăm giây giữa mỗi mắt để sóng không bị nhiễu sang nhau." },
          { code: "delay(200);", desc: "Chờ 0.2 giây mỗi lượt in để chữ trên màn hình dễ đọc." }
        ]
      },
      {
        tag: "Cách đi",
        navLabel: "Bám tường",
        slides: "",
        title: "Mẹo giải mê cung: Quy tắc “Bàn tay trái chạm tường”",
        diagram: "maze_algo",
        widget: "maze",
        images: [
          { src: "./assets/slides/wall_follow.jpg", caption: "Luôn ưu tiên men theo 1 vách cố định (Trái hoặc Phải)" }
        ],
        analogy: "Nếu bị lạc trong mê cung tối om, chỉ cần đặt bàn tay trái chạm vào tường rồi cứ đi men theo vách đó — bạn sẽ dần tìm được lối ra!",
        bullets: [
          "Bám Trái / Phải: Tắt hẳn mắt bên kia, chỉ nhìn 1 vách & phía trước.",
          "Bám Thẳng: So sánh 2 bên (Phải − Trái) để đi đúng giữa đường.",
          "Khám phá mù: Vừa đi vừa tự đánh dấu ô chưa từng đi qua.",
          "Thực hành ngay: Kéo 3 thanh trượt bên trái xem xe chọn nhánh nào!"
        ],
        deepDive: {
          title: "So sánh nhanh 3 cách đi có trong nút “Giả lập Xe 3D”",
          steps: [
            {
              head: "1. Bám Trái / Bám Phải (Dễ làm nhất cho BTVN 3)",
              body: "Chỉ bám 1 vách duy nhất. Ví dụ Bám Trái: thấy bên trái mở lối (&gt; 28 cm) thì rẽ trái ngay; nếu trước mặt vướng tường (&lt; 15 cm) thì rẽ phải; còn lại cứ đi thẳng sát vách trái."
            },
            {
              head: "2. Bám Thẳng (Giữ đúng giữa hành lang)",
              body: "Nếu bên Trái gần hơn bên Phải thì hơi nhích sang Phải; nếu bên Phải gần hơn bên Trái thì hơi nhích sang Trái. Xe chạy êm và đỡ lắc hơn."
            },
            {
              head: "3. Khám phá mù (Dành cho bạn muốn thử thách nâng cao)",
              body: "Không cần biết đích nằm đâu, xe tự ghi nhớ chỗ đã đi qua và luôn tìm tới vùng đất mới chưa khám phá."
            }
          ]
        },
        compareTable: {
          headers: ["Cách chạy", "Dùng mấy mắt?", "Khi nào nên chọn?"],
          rows: [
            ["Bám Trái / Phải", "2 mắt (tắt bên kia)", "Làm BTVN & mới bắt đầu"],
            ["Bám Thẳng", "Cả 3 mắt", "Muốn chạy thẳng mượt giữa đường"],
            ["Khám phá mù", "Cả 3 mắt + nhớ đường", "Khi mê cung có nhiều vòng lặp"]
          ]
        }
      },
      {
        tag: "Cua & Kẹt",
        navLabel: "Cua 90° & Lùi",
        slides: "",
        title: "Mẹo canh thời gian Xoay vuông góc 90°, Quay đầu & Tự lùi khi kẹt",
        images: [
          { src: "./assets/slides/wall_follow.jpg", caption: "Đi qua mép tường thêm một chút rồi mới đánh lái để không quẹt góc" }
        ],
        analogy: "Giống như lái xe đạp qua ngã tư: phải đạp nhô lên qua khỏi góc tường một chút rồi mới bẻ tay lái, nếu bẻ sớm quá thân xe sẽ va vào góc!",
        bullets: [
          "Lấy đà trước cua: Đi thẳng thêm ~150 ms rồi mới xoay 90°.",
          "Canh thời gian xoay: Thử sửa số trong delay(320) tăng/giảm 20 ms.",
          "Quay đầu 180°: Thường gấp đôi thời gian xoay 90° (~620 ms).",
          "Tự lùi khi kẹt: Lỡ dí quá sát tường (< 6 cm) thì lùi ngắn rồi xoay."
        ],
        deepDive: {
          title: "Tại sao sáng xe xoay đủ 90°, chiều lại xoay hơi thiếu?",
          steps: [
            {
              head: "Do pin yếu dần làm bánh xe quay chậm hơn",
              body: "Vì xe không có la bàn đo góc, xe chỉ đoán góc 90° bằng đồng hồ <code>delay(320)</code>. Khi pin đầy xe xoay rất nhanh; pin gần hết xe xoay chậm hơn → hãy sạc pin trước khi tinh chỉnh!"
            },
            {
              head: "Mẹo thoát kẹt góc chéo cực đơn giản",
              body: "Thêm 1 dòng kiểm tra ngay đầu <code>loop()</code>: nếu <code>truoc &lt; 6 cm</code> (đã sát sàn sạt vào tường), cho xe <code>diLui(140)</code> khoảng 0.3 giây để có chỗ thoáng rồi mới xoay ra."
            }
          ]
        },
        code: `// Hàm rẽ Trái gọn gàng không quẹt góc tường
void cuaTrai90() {
  diThang(130);  delay(150); // Tiến nhô qua khỏi mép tường
  quayTrai(145); delay(320); // Xoay vuông góc 90° (chỉnh số 320 này)
  diThang(130);  delay(180); // Tiến hẳn vào đường mới
}

// Hàm tự lùi khi lỡ dí quá sát tường
void thoatKet() {
  diLui(140);    delay(350); // Lùi ra cho thoáng
  quayPhai(150); delay(260); // Đổi hướng khác rồi chạy tiếp
}`,
        codeExplain: [
          { code: "diThang(130); delay(150);", desc: "Cho xe nhích qua mép tường trước khi bắt đầu xoay." },
          { code: "quayTrai(145); delay(320);", desc: "Nếu xoay chưa đủ góc vuông thì tăng lên 350; xoay lố thì giảm xuống 290." },
          { code: "diLui(140); delay(350);", desc: "Lùi ra khoảng 5–8 cm để không kẹt góc." }
        ]
      },
      {
        tag: "3 BTVN",
        navLabel: "Làm 3 BTVN",
        slides: "",
        title: "Hướng dẫn làm trọn vẹn BTVN 1 · BTVN 2 · BTVN 3",
        diagram: "wall_flowchart",
        images: [
          { src: "./assets/slides/maze_map.png", caption: "Dùng hình mê cung này để vẽ đường đi giải thích trong BTVN 3" }
        ],
        analogy: "Vẽ rõ từng câu Nếu ... thì ... ra giấy trước khi gõ code giúp cả nhóm không bị rối và viết báo cáo BTVN 3 cực đẹp.",
        bullets: [
          "BTVN 1 (Code): File .ino đọc 3 mắt + ảnh chụp Serial Monitor.",
          "BTVN 2 (Lắp ráp): Video quay xe chạy đủ Uno, L298N, 2 bánh & 3 mắt.",
          "BTVN 3 (Logic): File Docs vẽ sơ đồ khối & giải thích cách rẽ.",
          "Dàn ý BTVN 3: Gồm 4 mục ngắn gọn ngay ở khung bên dưới."
        ],
        deepDive: {
          title: "Dàn ý 4 mục gợi ý để viết file Docs nộp BTVN 3",
          steps: [
            { head: "Mục 1 — Danh sách chân cắm của xe nhóm mình", body: "Ghi rõ 3 mắt siêu âm cắm chân nào (D2/A1, D3/A0, D4/A2) và L298N cắm chân nào (D5, D6, D8–D11)." },
            { head: "Mục 2 — Chọn các con số ngưỡng (cm)", body: "Giải thích vì sao nhóm chọn <code>&lt; 15 cm</code> là gần tường trước, <code>&gt; 28 cm</code> là bên trái mở lối rẽ, và khoảng cách bám đẹp là <code>9–15 cm</code>." },
            { head: "Mục 3 — Sơ đồ khối Nếu / Thì", body: "Vẽ từng ô giống sơ đồ bên trái: Đọc 3 mắt → Trước chặn? → Trái mở? → Đi thẳng." },
            { head: "Mục 4 — Cách xử lý tình huống khó", body: "Nêu thêm nhóm xử lý thế nào khi xe gặp <b>ngõ cụt chữ U</b> (quay đầu 180°) hoặc khi <b>kẹt quá sát</b> (lùi ra)." }
          ]
        },
        compareTable: {
          headers: ["Bài tập", "Yêu cầu cần có", "Sản phẩm phải nộp"],
          rows: [
            ["BTVN 1", "Đọc đúng 3 mắt Trái – Trước – Phải", "File code .ino + ảnh Serial Monitor"],
            ["BTVN 2", "Lắp đầy đủ linh kiện chạy cùng lúc", "Video quay xe hoạt động song song"],
            ["BTVN 3", "Logic thuật toán tự tìm đường", "1 file Docs có sơ đồ & giải thích"]
          ]
        },
        codeTabs: [
          {
            label: "Bản cơ bản (Dễ hiểu nhất)",
            note: "Gọn nhẹ nhất để giải thích trong BTVN 3: ưu tiên rẽ theo vách tường bên Trái.",
            code: `void loop() {
  float trai  = doKhoangCachCm(2, A1); delay(25);
  float truoc = doKhoangCachCm(3, A0); delay(25);

  if (truoc < 15) {
    quayPhai(150);            // Tường chặn trước -> rẽ Phải
  } else if (trai > 28) {
    quayTrai(145);            // Bên Trái mở lối -> rẽ Trái
  } else if (trai < 9) {
    chay2Banh(160, 120);      // Hơi sát Trái -> nhích sang Phải
  } else if (trai > 15) {
    chay2Banh(120, 160);      // Hơi xa Trái -> ép vào Trái
  } else {
    diThang(150);             // Đẹp giữa khoảng -> đi thẳng
  }
}`
          },
          {
            label: "Bản đầy đủ (Ngõ cụt + Lùi)",
            note: "Thêm lùi khi kẹt sát (< 6 cm), tiến lấy đà khi cua 90° và quay đầu 180° ở ngõ cụt.",
            code: `void loop() {
  float trai  = doKhoangCachCm(2, A1); delay(25);
  float truoc = doKhoangCachCm(3, A0); delay(25);
  float phai  = doKhoangCachCm(4, A2); delay(25);

  if (truoc < 6) {
    thoatKet();               // Quá sát tường -> tự lùi thoát kẹt
  } else if (truoc < 15) {
    if (phai > 28) {
      quayPhai(150); delay(320); // Phải trống -> cua Phải 90°
    } else {
      quayPhai(150); delay(620); // Kín 3 phía -> quay đầu 180°
    }
  } else if (trai > 28) {
    cuaTrai90();              // Lấy đà & rẽ Trái
  } else if (trai < 9) {
    chay2Banh(160, 120);
  } else if (trai > 15) {
    chay2Banh(120, 160);
  } else {
    diThang(150);
  }
}`
          }
        ]
      },
      {
        tag: "Thi đấu",
        navLabel: "Mẹo thi đấu",
        slides: "",
        title: "Mẹo thi đấu Maze Runner & Kiểm tra xe 2 phút trước giờ chạy",
        images: [
          { src: "./assets/slides/arena_comp.jpg", caption: "Đấu trường thực tế cuộc thi Maze Runner" }
        ],
        analogy: "Đội về đích nhanh nhất thường không phải đội chạy bạt mạng — mà là đội vào cua gọn gàng và không bao giờ đâm kẹt vào góc tường.",
        bullets: [
          "Đường thẳng dài: Có thể tăng tốc độ lên 190–210.",
          "Gần tới tường (< 30 cm): Giảm tốc còn 120–140 cho khỏi trượt.",
          "Sạc đầy pin: Đảm bảo tốc độ xoay 90° ổn định cả lượt thi.",
          "Lau sạch 2 lốp: Bụi bẩn làm bánh dễ trượt khi rẽ gấp."
        ],
        deepDive: {
          title: "4 việc làm trong 2 phút trước khi đặt xe vào vạch xuất phát",
          steps: [
            { head: "1. Đảm bảo pin còn khỏe", body: "Nếu pin chạy thử đã lâu, hãy thay cặp pin đầy để xe không bị hụt tốc giữa đường." },
            { head: "2. Lau nhẹ 2 lốp cao su & gỡ tóc quấn bánh Caster", body: "Bánh lăn sạch giúp xe rẽ vuông góc dứt khoát và mượt hơn." },
            { head: "3. Kiểm tra không có dây điện che trước 3 mắt siêu âm", body: "Chỉ cần 1 sợi dây jumper vắt ngang trước mắt nhôm là xe tưởng trước mặt có tường." },
            { head: "4. Đặt xe thẳng song song với vách xuất phát", body: "Đặt ngay ngắn rồi mới gạt công tắc pin lên ON!" }
          ]
        }
      }
    ],
    gallery: []
  }
};
