window.MAZEBOT_LESSONS = {
  arduino: {
    cards: [
      {
        tag: "Phần cứng",
        navLabel: "Phần cứng",
        slides: "",
        title: "Board Arduino Uno R3",
        diagram: "uno_arch",
        images: [
          { src: "./assets/slides/uno_real.jpg", caption: "Góc 3/4: USB-B, Jack DC, ATmega328P" },
          { src: "./assets/slides/uno_top.jpg", caption: "Mặt trên board & các cụm linh kiện" }
        ],
        analogy: "Uno R3 là bộ não của xe: đọc cảm biến, xử lý logic, xuất lệnh điều khiển motor.",
        bullets: [
          "CPU ATmega328P: 16 MHz, 32 KB Flash, 2 KB SRAM.",
          "Chip USB-UART: CH340/ATmega16U2 nạp code qua USB-B.",
          "Ổn áp trên board: Hạ nguồn 7–12V xuống 5V & 3.3V.",
          "Đèn chẩn đoán: ON (nguồn), L (D13), TX/RX (Serial)."
        ],
        deepDive: {
          title: "Giải phẫu 4 khối chính giúp tự đọc mạch không cần thầy kèm",
          steps: [
            {
              head: "Vi điều khiển ATmega328P (thanh IC đen dài 28 chân)",
              body: "Chứa toàn bộ chương trình bạn nạp (tối đa 32 KB Flash) và chạy 16 triệu nhịp mỗi giây. Chân chip cắm trên đế DIP nên có thể tháo thay nếu lỡ cháy cổng."
            },
            {
              head: "Chip nạp code CH340 & cổng USB-B vuông",
              body: "Đóng vai trò thông dịch viên giữa máy tính (USB) và ATmega328P (UART nối chân D0/D1). Nhờ có chip này, bạn chỉ cần 1 sợi cáp USB là nạp code & xem log."
            },
            {
              head: "Mạch ổn áp AMS1117 & Jack DC tròn",
              body: "Biến điện áp 7–12V từ Jack DC / chân <code>Vin</code> thành <code>5V</code> và <code>3.3V</code> ổn định. Không cắm quá 12V vì ổn áp sẽ nóng rát và tự ngắt."
            },
            {
              head: "Nút Reset & 4 đèn LED báo trạng thái",
              body: "Nhấn Reset sẽ chạy lại <code>setup()</code> từ đầu. Đèn <b>ON</b> sáng xanh là có nguồn; <b>TX/RX</b> chớp khi đang nạp code hoặc in Serial; <b>L</b> nối song song chân D13."
            }
          ]
        },
        compareTable: {
          headers: ["Cụm linh kiện", "Thông số chuẩn", "Vai trò trên MazeBot"],
          rows: [
            ["ATmega328P", "16 MHz · 32 KB Flash", "Chạy thuật toán dò mê cung"],
            ["USB-B / VIN", "5V USB · 7–12V ngoài", "Nạp code & cấp nguồn logic"],
            ["Digital / PWM", "14 chân (6 PWM ~)", "Điều khiển L298N & phát Trig"],
            ["Analog A0–A5", "ADC 10-bit (0–1023)", "Đọc áp liên tục hoặc làm Echo"],
            ["Dòng mỗi chân", "Khuyến nghị ≤ 20 mA (max 40 mA)", "Chỉ kéo LED/tín hiệu, không kéo motor"]
          ]
        },
        callout: {
          title: "Giới hạn an toàn bắt buộc nhớ",
          text: "Mỗi chân Digital chỉ chịu tối đa <b>40 mA</b> (khuyên dùng ≤ 20 mA). Không bao giờ nối trực tiếp motor DC hay chập chân <code>5V</code> xuống <code>GND</code>."
        }
      },
      {
        tag: "Pinout",
        navLabel: "Pinout",
        slides: "",
        title: "Sơ đồ chân Uno R3",
        largeImage: true,
        images: [
          { src: "./assets/slides/uno_pins_3types.png", caption: "Sơ đồ 3 nhóm chân Uno R3: Digital, PWM (~), Analog" }
        ],
        analogy: "Đúng nhóm chân thì code mới chạy: đọc liên tục vào A0–A5, xuất tốc độ vào chân có dấu ~.",
        bullets: [
          "Digital D0–D13: Xuất/đọc HIGH (5V) hoặc LOW (0V).",
          "PWM (~) 3,5,6,9,10,11: Băm xung 0–255 chỉnh tốc motor.",
          "Analog A0–A5: Chỉ đọc 0–1023 (hoặc làm Digital).",
          "Tránh D0/D1: Đang dùng cho nạp code Serial TX/RX."
        ],
        deepDive: {
          title: "Phân biệt bản chất 3 nhóm chân để không bao giờ cắm nhầm",
          steps: [
            {
              head: "Digital I/O (D0–D13) — 2 mức đóng/mở rõ ràng",
              body: "Khi làm <code>OUTPUT</code> chỉ xuất 0V hoặc 5V; khi làm <code>INPUT</code> chỉ đọc được 0 hoặc 1. Riêng <b>D0 (RX)</b> và <b>D1 (TX)</b> phải để trống khi nạp code."
            },
            {
              head: "PWM có dấu ngã (~) — D3, D5, D6, D9, D10, D11",
              body: "Vẫn là chân Digital nhưng bên trong nối bộ Timer băm xung nhanh ~490–980 Hz. Chỉ 6 chân này chạy đúng hàm <code>analogWrite(pin, 0..255)</code> để chỉnh tốc độ motor."
            },
            {
              head: "Analog In (A0–A5) — 1 chiều ĐỌC & linh hoạt làm Digital",
              body: "Không xuất được áp tương tự (không có DAC). Khi gọi <code>analogRead(A0)</code>, bộ ADC 10-bit chia 0–5V thành 0–1023. Trên xe MazeBot ta tận dụng <b>A0–A2</b> làm chân Digital <code>INPUT</code> đọc Echo."
            }
          ]
        },
        compareTable: {
          headers: ["Nhóm chân", "Số hiệu", "Dùng trên MazeBot"],
          rows: [
            ["PWM (~)", "D5, D6", "ENA / ENB (tốc độ 2 bánh)"],
            ["Digital", "D8, D9, D10, D11", "IN1–IN4 (chiều quay L298N)"],
            ["Digital + Analog", "D2/A1, D3/A0, D4/A2", "Trig / Echo 3× HC-SR04"],
            ["Power", "5V, GND", "Cấp nguồn logic & mass chung"]
          ]
        },
        codeExplain: [
          { code: "pinMode(pin, OUTPUT / INPUT)", desc: "Định hướng chân: phát tín hiệu đặt OUTPUT, nhận tín hiệu đặt INPUT." },
          { code: "digitalWrite(pin, HIGH / LOW)", desc: "Bật 5V (HIGH) hoặc kéo về 0V (LOW) trên chân Digital." },
          { code: "analogWrite(5, 160)", desc: "Chỉ dùng chân ~ (3,5,6,9,10,11): băm xung PWM khoảng 63%." },
          { code: "analogRead(A0)", desc: "Chỉ đọc điện áp 0–5V trên A0–A5 → trả về số nguyên 0–1023." }
        ],
        callout: {
          title: "Lưu ý chân Analog & PWM",
          text: "Chân Analog A0–A5 chỉ <b>đọc</b> (0–1023). Muốn xuất 0–255 phải dùng chân <b>PWM (~)</b>: 3, 5, 6, 9, 10, 11."
        }
      },
      {
        tag: "IDE & Nạp",
        navLabel: "IDE & Nạp",
        slides: "",
        title: "4 bước nạp code Arduino IDE",
        diagram: "ide_upload",
        images: [
          { src: "./assets/slides/ide_toolbar.png", caption: "Verify (Ctrl+R), Upload (Ctrl+U), Serial Monitor" },
          { src: "./assets/slides/ide_ui.png", caption: "Giao diện soạn thảo Arduino IDE" }
        ],
        analogy: "Verify kiểm tra lỗi cú pháp; Upload đẩy code vào chip; Serial Monitor đọc số đo trực tiếp.",
        bullets: [
          "1. Driver CH340: Cài để Windows nhận cổng COM.",
          "2. Board & Port: Chọn Arduino Uno và đúng cổng COM.",
          "3. Ctrl+R → Ctrl+U: Biên dịch sạch lỗi rồi mới nạp.",
          "4. Serial 9600: Mở Ctrl+Shift+M khớp Serial.begin(9600)."
        ],
        deepDive: {
          title: "Quy trình chuẩn kiểm tra nhận mạch trước khi nạp",
          steps: [
            {
              head: "Xác nhận cổng COM trong Device Manager (Windows)",
              body: "Nhấn chuột phải Start → <b>Device Manager → Ports (COM &amp; LPT)</b>. Thấy dòng <code>USB-SERIAL CH340 (COMx)</code> là đạt. Nếu có dấu chấm than vàng → cài lại driver CH340 bên trái."
            },
            {
              head: "Chọn đúng Board & Port trong Arduino IDE",
              body: "Vào <b>Tools → Board → Arduino Uno</b>, sau đó vào <b>Tools → Port</b> chọn đúng số <code>COMx</code> vừa xem (nếu cắm lại cổng USB khác, số COM có thể đổi)."
            },
            {
              head: "Biên dịch (Verify) trước rồi mới Upload",
              body: "Bấm <code>Ctrl+R</code> để IDE kiểm tra dấu <code>;</code>, ngoặc <code>{}</code> và tên biến. Khi báo <i>Done compiling</i> mới bấm <code>Ctrl+U</code> nạp; thấy <i>Done uploading</i> là thành công."
            }
          ]
        },
        compareTable: {
          headers: ["Thông báo lỗi", "Nguyên nhân gốc", "Cách sửa nhanh"],
          rows: [
            ["Không thấy cổng COM", "Thiếu driver CH340 hoặc cáp chỉ sạc", "Cài CH340, đổi cáp truyền dữ liệu"],
            ["stk500_getsync(): not in sync", "Chọn sai COM hoặc vướng dây D0/D1", "Kiểm tra lại Port, rút dây khỏi D0/D1"],
            ["Access is denied (COMx)", "Serial Monitor hoặc app khác đang chiếm", "Đóng cửa sổ Serial Monitor / phần mềm cũ"],
            ["Chữ lạ ở Serial Monitor", "Lệch tốc độ Baud", "Chỉnh góc phải Serial về đúng 9600 baud"],
            ["expected ';' before ...", "Thiếu dấu chấm phẩy ở dòng ngay trên", "Đọc dòng báo lỗi và kiểm tra cuối dòng trước"]
          ]
        },
        callout: {
          title: "An toàn nguồn khi nạp",
          text: "Tắt công tắc pin 18650 khi cắm USB-B để tránh dòng motor dội ngược vào cổng USB máy tính."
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
            note: "Bắt buộc để nhận cổng COM"
          }
        ]
      },
      {
        tag: "Cấu trúc",
        navLabel: "Cấu trúc",
        slides: "",
        title: "Cấu trúc 1 chương trình Arduino",
        diagram: "arduino_flow",
        largeImage: true,
        images: [
          { src: "./assets/slides/ide_ui.png", caption: "2 hàm bắt buộc: setup() và loop()" }
        ],
        analogy: "setup() khởi động 1 lần; loop() lặp vô tận theo chu trình Sense → Process → React.",
        bullets: [
          "1. Khai báo: #include, hằng chân const int, biến chung.",
          "2. setup(): Chạy 1 lần (pinMode, Serial.begin).",
          "3. loop(): Đọc cảm biến → xử lý if/else → lái xe.",
          "4. Hàm con: Đóng gói đọc HC-SR04 & lái motor."
        ],
        deepDive: {
          title: "Thứ tự CPU chạy từ giây đầu tiên cấp điện",
          steps: [
            {
              head: "Đọc khai báo toàn cục đầu file",
              body: "Gán tên dễ nhớ cho từng chân (<code>const int ENA = 5;</code>). Dùng <code>const</code> giúp chương trình không vô tình sửa số chân và tiết kiệm bộ nhớ RAM."
            },
            {
              head: "Chạy setup() đúng 1 lần duy nhất",
              body: "Khởi tạo tốc độ <code>Serial.begin(9600)</code> và định chiều vào/ra bằng <code>pinMode()</code>. Nếu muốn nháy LED 5 lần lúc bật nguồn, đặt vòng <code>for</code> ngay ở đây."
            },
            {
              head: "Quay vô tận trong loop() hàng trăm lần mỗi giây",
              body: "Thực hiện lặp lại chu trình: <b>Sense</b> (đo 3 mắt siêu âm) → <b>Process</b> (so sánh ngưỡng <code>if/else</code>) → <b>React</b> (gọi hàm lái motor L298N)."
            }
          ]
        },
        compareTable: {
          headers: ["Khối lệnh", "Số lần chạy", "Nhiệm vụ"],
          rows: [
            ["Khai báo", "Đầu file", "Gán tên chân & biến chung"],
            ["setup()", "1 lần", "Cấu hình pinMode & Serial"],
            ["loop()", "Vô tận", "Sense → Process → React"],
            ["Hàm con", "Khi được gọi", "Tái sử dụng, dễ đọc & sửa lỗi"]
          ]
        },
        code: `// 1. KHAI BÁO CHÂN
const int TRIG_F = 3, ECHO_F = A0;
const int ENA = 5, IN1 = 8, IN2 = 9;

// 2. SETUP(): CHẠY 1 LẦN
void setup() {
  Serial.begin(9600);
  pinMode(TRIG_F, OUTPUT); pinMode(ECHO_F, INPUT);
  pinMode(ENA, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
}

// 3. LOOP(): LẶP VÔ TẬN
void loop() {
  float d = readDistanceCm(TRIG_F, ECHO_F);
  if (d < 15) motorLeft(0, 0, 0);
  else        motorLeft(1, 0, 150);
}

// 4. HÀM CON
void motorLeft(int a, int b, int pwm) {
  digitalWrite(IN1, a); digitalWrite(IN2, b); analogWrite(ENA, pwm);
}`,
        codeExplain: [
          { code: "const int TRIG_F = 3;", desc: "Khai báo hằng số nguyên: cố định tên TRIG_F tương ứng chân D3." },
          { code: "void setup() { ... }", desc: "Hàm bắt buộc không trả giá trị (void), chạy đúng 1 lần khi bật điện/Reset." },
          { code: "void loop() { ... }", desc: "Hàm bắt buộc chạy lặp mãi mãi cho tới khi rút nguồn." },
          { code: "void motorLeft(int a, int b, int pwm)", desc: "Hàm con nhận 3 tham số (IN1, IN2, tốc độ PWM) để tái sử dụng gọn gàng." }
        ],
        callout: {
          title: "3 lỗi cú pháp hay gặp",
          text: "Quên dấu <code>;</code> cuối dòng · Thiếu ngoặc nhọn <code>}</code> · Nhầm phép gán <code>=</code> với phép so sánh bằng <code>==</code> trong <code>if</code>."
        }
      },
      {
        tag: "Tín hiệu",
        navLabel: "Tín hiệu",
        slides: "",
        title: "Digital · Analog · PWM (~)",
        widget: "signals",
        images: [
          { src: "./assets/slides/sig_pwm.gif", caption: "Xung PWM băm áp 0% → 100%" },
          { src: "./assets/slides/sig_digital.png", caption: "Digital: chỉ 2 mức 0V / 5V" },
          { src: "./assets/slides/sig_analog.png", caption: "Analog: áp liên tục 0V → 5V" }
        ],
        analogy: "Digital = công tắc · Analog = núm vặn liên tục · PWM = bật/tắt 5V siêu nhanh giả lập Analog.",
        bullets: [
          "Digital (D0–D13): LOW (0V = 0) hoặc HIGH (5V = 1).",
          "Analog (A0–A5): Đọc 0–5V thành số 0–1023 (10-bit).",
          "PWM (~): Băm xung 0–255 chỉnh tốc độ motor.",
          "Áp trung bình: V_tb = (val / 255) × 5V."
        ],
        deepDive: {
          title: "Bản chất toán học đứng sau Analog và PWM",
          steps: [
            {
              head: "Lượng tử hóa ADC 10-bit (Analog In)",
              body: "Uno chia dải 0–5V thành <code>2^10 = 1024</code> bậc (từ 0 đến 1023). Mỗi bậc ứng với <code>5 / 1023 ≈ 4.88 mV</code>. Ví dụ đọc được <code>512</code> nghĩa là điện áp thực ≈ <code>2.50 V</code>."
            },
            {
              head: "Chu kỳ công tác (Duty Cycle) của PWM",
              body: "Chân PWM vẫn chỉ xuất 0V hoặc 5V, nhưng bật/tắt rất nhanh (~490 lần/giây). Quán tính cuộn dây motor làm mượt chuỗi xung đó thành điện áp trung bình <code>V_tb = (val / 255) × 5V</code>."
            },
            {
              head: "Kéo thử ngay ở widget bên trái để thấy trực quan",
              body: "Chuyển nút <b>Sóng Sin 0–5V</b> để xem tín hiệu Analog biến thiên liên tục, bật <b>Clock</b> xem dãy bit Digital vuông góc, và kéo PWM từ 0 → 255 xem độ rộng xung dương giãn ra."
            }
          ]
        },
        compareTable: {
          headers: ["Loại", "Chân Uno", "Hàm Arduino", "Giá trị"],
          rows: [
            ["Digital", "D0–D13", "digitalWrite / Read", "0V (LOW) / 5V (HIGH)"],
            ["Analog In", "A0–A5", "analogRead()", "0 – 1023 (10-bit)"],
            ["PWM (~)", "3,5,6,9,10,11", "analogWrite()", "0 – 255 (8-bit)"]
          ]
        },
        code: `analogWrite(5, 0);   // 0%   -> 0.00V (Dừng)
analogWrite(5, 127); // 50%  -> 2.49V (Trung bình)
analogWrite(5, 255); // 100% -> 5.00V (Tối đa)`,
        codeExplain: [
          { code: "analogWrite(5, 0)", desc: "Duty 0%: chân D5 luôn ở 0V → motor tắt hoàn toàn." },
          { code: "analogWrite(5, 127)", desc: "Duty ~50%: thời gian bật = tắt → áp trung bình ~2.5V." },
          { code: "analogWrite(5, 255)", desc: "Duty 100%: chân D5 giữ HIGH 5V liên tục → chạy hết tốc lực." }
        ]
      },
      {
        tag: "Breadboard",
        navLabel: "Breadboard",
        slides: "",
        title: "Breadboard & Cấu trúc bên trong",
        widget: "breadboard_xray",
        images: [
          { src: "./assets/slides/breadboard.jpg", caption: "Breadboard 400 lỗ dùng chia nguồn 5V/GND và cắm mạch thử không cần hàn" }
        ],
        analogy: "Bên dưới lớp nhựa trắng là các kẹp đồng ẩn: thanh nguồn nối DỌC (+/−), hàng linh kiện nối NGANG theo cụm 5 lỗ, tách đôi bởi rãnh giữa.",
        bullets: [
          "Thanh nguồn (+ Đỏ / − Xanh): Nối thông DỌC suốt chiều dài để chia 5V & GND.",
          "Vùng linh kiện (a–e, f–j): Mỗi hàng 5 lỗ nối thông NGANG thành 1 nút mạch.",
          "Rãnh cách điện giữa: Ngắt hoàn toàn trái (a–e) với phải (f–j) để cắm IC.",
          "Cắm đúng: 2 chân linh kiện (LED, trở) phải ở 2 hàng khác nhau, tránh chập."
        ],
        deepDive: {
          title: "Cách biến Breadboard thành trạm chia nguồn sạch trên Tầng 2",
          steps: [
            {
              head: "Cấp 1 cặp nguồn chuẩn vào thanh dọc (+ / −)",
              body: "Nối chân <code>5V</code> (L298N hoặc Uno) vào cột vạch <b>Đỏ (+)</b> và chân <code>GND</code> vào cột vạch <b>Xanh (−)</b>."
            },
            {
              head: "Chia đều ra 3 cảm biến HC-SR04",
              body: "Cắm cả 3 dây đỏ <code>VCC</code> của 3 mắt siêu âm vào cùng cột <b>(+)</b>; cắm cả 3 dây đen <code>GND</code> vào cùng cột <b>(−)</b>. Không phải nối tắt hay xoắn dây."
            },
            {
              head: "Tự kiểm tra bằng X-Ray bên trái",
              body: "Bấm lần lượt vào các lỗ trên hình để thấy toàn bộ các lỗ nối chung 1 thanh đồng sẽ sáng vàng cùng lúc."
            }
          ]
        },
        compareTable: {
          headers: ["Vùng", "Chiều nối đồng", "Dùng trên MazeBot"],
          rows: [
            ["Thanh + (Đỏ)", "Thông dọc cả cột", "Chia nguồn +5V cho 3× HC-SR04"],
            ["Thanh − (Xanh)", "Thông dọc cả cột", "Nối Mass chung (GND) toàn xe"],
            ["Hàng a–e / f–j", "Thông ngang 5 lỗ", "Gắn LED + trở 220 Ω, nối nút mạch"],
            ["Rãnh giữa", "Cách điện hoàn toàn", "Đặt IC DIP hoặc chia 2 chân linh kiện"]
          ]
        },
        callout: {
          title: "Lỗi cắm hay gặp nhất",
          text: "Cắm cả 2 chân LED hoặc điện trở vào <b>cùng 1 hàng 5 lỗ (a–e)</b> sẽ làm thanh đồng nối tắt 2 chân → linh kiện không hoạt động!"
        }
      },
      {
        tag: "Thực hành",
        navLabel: "Nháy LED",
        slides: "",
        title: "Bài tập 1: Nháy LED D11 đúng 5 lần",
        widget: "led_breadboard",
        images: [
          { src: "./assets/slides/breadboard.jpg", caption: "Breadboard gắn LED + điện trở hạn dòng 220 Ω" }
        ],
        analogy: "Đặt vòng lặp for trong setup() để chạy hữu hạn 5 lần rồi dừng, không lặp lại trong loop().",
        bullets: [
          "Chân D11 OUTPUT: Cấp dòng qua trở 220 Ω bảo vệ LED.",
          "Cách 1 (gọn): Vòng for (i = 1; i <= 5; i++) trong setup().",
          "Cách 2 (cờ): Biến đếm count & bool done trong loop().",
          "Đủ 2 nhịp: HIGH → delay → LOW → delay mới thấy chớp."
        ],
        deepDive: {
          title: "Tại sao bắt buộc mắc nối tiếp điện trở 220 Ω?",
          steps: [
            {
              head: "Tính dòng điện theo định luật Ohm",
              body: "Chân D11 xuất <code>5V</code>, đèn LED đỏ sụt khoảng <code>2V</code>. Nếu nối thẳng không trở, dòng vọt quá 40 mA làm cháy LED hoặc hỏng chân Uno. Qua trở <code>220 Ω</code>: <code>I = (5 − 2) / 220 ≈ 13.6 mA</code> — sáng đẹp và rất an toàn."
            },
            {
              head: "Phân biệt chân dài (+) và chân ngắn (−)",
              body: "Chân dài (Anode +) nối phía <code>D11</code> (qua điện trở 220 Ω); chân ngắn (Cathode −, vỏ nhựa có mặt vát phẳng) nối về <code>GND</code>."
            },
            {
              head: "So sánh Cách 1 (setup) vs Cách 2 (cờ bool done)",
              body: "Cách 1 ngắn gọn khi chỉ cần chạy 1 lần lúc khởi động. Cách 2 rất hữu ích khi sau này trong <code>loop()</code> bạn vừa phải nháy LED vừa phải đo cảm biến khác."
            }
          ]
        },
        codeTabs: [
          {
            label: "Cách 1: for trong setup()",
            note: "Gọn nhất: vòng lặp for chạy đúng 5 lần lúc khởi động rồi dừng hẳn (loop() để trống).",
            code: `const int LED_PIN = 11;
void setup() {
  Serial.begin(9600);
  pinMode(LED_PIN, OUTPUT);
  for (int i = 1; i <= 5; i++) {
    digitalWrite(LED_PIN, HIGH); delay(500);
    digitalWrite(LED_PIN, LOW);  delay(500);
    Serial.println(i);
  }
  Serial.println("Đã xong 5 lần!");
}
void loop() {}`
          },
          {
            label: "Cách 2: Cờ bool done (loop)",
            note: "Dùng biến đếm count + cờ bool done để chạy hữu hạn bên trong vòng lặp vô tận loop().",
            code: `int count = 1;
const int LED_PIN = 11;
bool done = false; // Cờ kiểm tra đã xong chưa

void setup() {
  Serial.begin(9600);
  pinMode(LED_PIN, OUTPUT);
}
void loop() {
  if (!done && count <= 5) {
    digitalWrite(LED_PIN, HIGH); delay(500);
    digitalWrite(LED_PIN, LOW);  delay(500);
    Serial.print("Đã xong "); Serial.print(count); Serial.println(" lần");
    count++;
  } else {
    done = true; // Khóa lại, không nháy nữa
  }
}`
          }
        ],
        codeExplain: [
          { code: "for (int i = 1; i <= 5; i++)", desc: "Lặp 5 lần với biến đếm i tăng từ 1 đến 5." },
          { code: "delay(500);", desc: "Tạm dừng 500 ms (0.5 giây). Quên delay sau LOW sẽ thấy LED sáng suốt không chớp." },
          { code: "bool done = false;", desc: "Biến cờ đúng/sai khóa vòng if sau khi đã chạy đủ 5 lần trong loop()." }
        ],
        callout: {
          title: "Lưu ý đấu LED thật",
          text: "Chân dài (+) nối D11 qua trở <b>220 Ω</b>; chân ngắn (−) nối GND để không cháy LED."
        }
      },
      {
        tag: "Debug",
        navLabel: "Serial Debug",
        slides: "",
        title: "Serial Monitor & Kỹ năng tự Debug",
        diagram: "serial_debug_flow",
        images: [
          { src: "./assets/slides/uno_pinout.jpg", caption: "Chân D0 (RX) / D1 (TX) truyền dữ liệu về máy tính" },
          { src: "./assets/slides/ide_toolbar.png", caption: "Nút kính lúp góc phải mở Serial Monitor" }
        ],
        analogy: "Serial Monitor là “màn hình X-quang” của Arduino: xe suy nghĩ gì, đo ra bao nhiêu cm đều in thẳng lên máy tính.",
        bullets: [
          "Khởi tạo: Serial.begin(9600); đặt trong setup().",
          "Phím tắt mở: Ctrl + Shift + M trong Arduino IDE.",
          "In 1 dòng gọn: Serial.print() nối tiếp, println() xuống dòng.",
          "Debug rẽ sai: In cả số đo L/F/R lẫn tên nhánh if/else."
        ],
        deepDive: {
          title: "3 bước tự bắt bệnh xe bằng Serial Monitor khi không có thầy bên cạnh",
          steps: [
            {
              head: "Đồng bộ tốc độ Baud (9600)",
              body: "Số trong <code>Serial.begin(9600)</code> phải trùng khít dropdown góc phải cửa sổ Serial Monitor. Lệch baudrate màn hình sẽ toàn ký tự rác <code>⸮x#</code>."
            },
            {
              head: "Đưa tay che từng cảm biến để kiểm tra thực tế",
              body: "Giữ xe đứng yên (tắt công tắc pin, cắm USB). Đưa sách cách mắt Trước 10 cm → màn hình phải giảm về <code>~10 cm</code>; nếu báo <code>0</code> hoặc <code>400</code> là sai dây/sai code ngay ở mắt đó."
            },
            {
              head: "In nhãn quyết định của từng nhánh if / else",
              body: "Thêm <code>Serial.println(\"-> RE TRAI\");</code> vào mỗi nhánh điều kiện để biết xe đang tưởng mình gặp tường hay đang mở lối."
            }
          ]
        },
        code: `void setup() {
  Serial.begin(9600); // Bắt buộc khớp Serial Monitor
}

void loop() {
  float dL = 12.4, dF = 46.0, dR = 13.1; // Giả sử số đo thật
  Serial.print("L:"); Serial.print(dL);
  Serial.print(" | F:"); Serial.print(dF);
  Serial.print(" | R:"); Serial.print(dR);

  if (dF < 15)      Serial.println(" -> RE PHAI");
  else if (dL > 28) Serial.println(" -> RE TRAI");
  else              Serial.println(" -> DI THANG");
  delay(200);
}`,
        codeExplain: [
          { code: "Serial.begin(9600);", desc: "Mở kênh giao tiếp UART 9600 bit/giây giữa Uno và máy tính." },
          { code: "Serial.print(...);", desc: "In dữ liệu giữ nguyên trên cùng 1 dòng để dễ ghép L | F | R." },
          { code: "Serial.println(...);", desc: "In xong tự xuống dòng mới — giúp đọc log từng chu kỳ rõ ràng." },
          { code: "delay(200);", desc: "Giãn nhịp in log (5 dòng/giây) cho mắt người kịp đọc." }
        ],
        callout: {
          title: "Mẹo dùng Serial Plotter",
          text: "Trong Arduino IDE bấm <b>Tools → Serial Plotter</b> để vẽ ngay đồ thị khoảng cách cm theo thời gian thực khi lắc tay trước cảm biến."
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
        title: "4 chân & Giải phẫu HC-SR04",
        diagram: "hcsr04_anatomy",
        images: [
          { src: "./assets/slides/hcsr04_pins.jpg", caption: "Thứ tự chân VCC – Trig – Echo – GND" },
          { src: "./assets/slides/hcsr04_spec.png", caption: "Bảng thông số chuẩn Datasheet" }
        ],
        analogy: "2 mắt nhôm: T phát sóng 40 kHz, R thu sóng dội; 4 chân chỉ cần 5V, GND và 2 chân tín hiệu.",
        bullets: [
          "Nguồn: DC 5V · dòng hoạt động ~15 mA.",
          "Tần số & góc: 40 kHz · góc quét hiệu dụng ~15°.",
          "Tầm đo chuẩn: 2 cm – 400 cm (4 m).",
          "Thứ tự chân: VCC → Trig → Echo → GND."
        ],
        deepDive: {
          title: "Hiểu rõ giới hạn vật lý từ Datasheet",
          steps: [
            {
              head: "Cặp đầu dò áp điện T (Transmitter) & R (Receiver)",
              body: "Tần số 40 kHz cao hơn ngưỡng nghe của tai người (20 kHz) nên bạn không nghe thấy tiếng phát. Bên trong có 2 mắt tách riêng: T phát ra, R chờ thu tiếng vang."
            },
            {
              head: "Vùng mù (< 2 cm) & Tầm xa tối đa (400 cm)",
              body: "Sát dưới 2 cm, màng phát còn rung dư chấn khiến R đọc nhiễu sai lệch. Quá 400 cm, sóng âm suy hao quá yếu không đủ kích ngược đầu thu R."
            },
            {
              head: "Góc nón quét ~15°",
              body: "Sóng không đi như tia laser mảnh mà loe thành hình nón ~15°. Vật cản càng phẳng và vuông góc với trục mắt thì phản xạ càng ổn định."
            }
          ]
        },
        compareTable: {
          headers: ["Chân", "Kết nối MazeBot", "Chế độ pinMode"],
          rows: [
            ["VCC", "Breadboard +5V", "Nguồn nuôi 5V"],
            ["Trig", "D2 / D3 / D4", "OUTPUT (Kích xung 10 µs)"],
            ["Echo", "A1 / A0 / A2", "INPUT (Đo độ rộng xung)"],
            ["GND", "Breadboard GND", "Mass chung 0V"]
          ]
        }
      },
      {
        tag: "Nguyên lý",
        navLabel: "Nguyên lý",
        slides: "",
        title: "Phát chùm 8 xung 40 kHz",
        widget: "ultrasonic",
        images: [
          { src: "./assets/slides/hcsr04_real.png", caption: "Góc nhìn thực tế module HC-SR04" },
          { src: "./assets/slides/hcsr04_wave.jpg", caption: "Sóng siêu âm đi → gặp tường → dội về" }
        ],
        analogy: "Giống dơi định vị: phát tiếng 40 kHz rồi đo thời gian tiếng vang dội lại từ tường.",
        bullets: [
          "Kích Trig 10 µs: Kéo HIGH đúng 10 µs để phát.",
          "Loa T phát: 8 chu kỳ sóng siêu âm 40 kHz.",
          "Chân Echo HIGH: Giữ mức 5V cho tới khi sóng về.",
          "Vượt 400 cm: Không hồi âm → Timeout 38 ms."
        ],
        deepDive: {
          title: "4 mốc thời gian diễn ra trong 1 phép đo",
          steps: [
            {
              head: "Mốc 1 — Kéo Trig LOW 2 µs rồi HIGH 10 µs",
              body: "Đảm bảo sườn xung sạch trước khi kích. Sau 10 µs, kéo Trig về LOW để kết thúc lệnh."
            },
            {
              head: "Mốc 2 — Module tự phát 8 chu kỳ sóng 40 kHz",
              body: "Mỗi chu kỳ 40 kHz dài 25 µs → chùm 8 xung kéo dài 200 µs, giúp mắt R dễ phân biệt sóng của nó với tiếng ồn xung quanh."
            },
            {
              head: "Mốc 3 — Chân Echo nhảy lên HIGH (5V)",
              body: "Ngay khi chùm sóng rời loa T, chip nội bộ đẩy Echo lên mức HIGH và bắt đầu giữ nguyên mức này."
            },
            {
              head: "Mốc 4 — Sóng dội chạm R → Echo rớt LOW (0V)",
              body: "Độ rộng xung HIGH đúng bằng tổng thời gian đi + về. Nếu sau 38 ms không thấy sóng về, cảm biến tự ngắt Echo về LOW."
            }
          ]
        }
      },
      {
        tag: "Công thức",
        navLabel: "Công thức",
        slides: "",
        title: "Tính khoảng cách (Ví dụ 20 cm)",
        widget: "ultrasonic",
        images: [
          { src: "./assets/slides/hcsr04_20cm.jpg", caption: "Sóng đi 583 µs + về 583 µs = 1166 µs → 20 cm" }
        ],
        analogy: "Âm thanh đi cả lượt ĐẾN và lượt VỀ nên công thức bắt buộc phải chia 2.",
        bullets: [
          "Vận tốc âm: 343 m/s = 0.0343 cm/µs.",
          "Công thức: d = (duration × 0.0343) / 2 (cm).",
          "Viết gọn tương đương: d = duration / 58.3.",
          "Ví dụ 20 cm: ~1166 µs → ra đúng 20.0 cm."
        ],
        deepDive: {
          title: "Chứng minh chi tiết phép đổi đơn vị (không học vẹt)",
          steps: [
            {
              head: "Đổi m/s sang cm/µs",
              body: "Trong không khí 20°C, âm thanh đi <code>343 m/s = 34,300 cm/s</code>. Vì <code>1 giây = 1,000,000 µs</code> nên <code>v = 34,300 / 1,000,000 = 0.0343 cm/µs</code>."
            },
            {
              head: "Áp dụng quãng đường s = v × t rồi chia đôi",
              body: "<code>duration</code> là thời gian <b>2 lượt</b> (đi + về). Khoảng cách 1 lượt tới tường là <code>d = (duration × 0.0343) / 2 = duration × 0.01715</code> (hoặc <code>duration / 58.3</code>)."
            },
            {
              head: "Thử lại bằng số 20 cm trên thanh trượt bên trái",
              body: "Với <code>d = 20 cm</code>: lượt đi mất <code>583 µs</code>, lượt về mất <code>583 µs</code>, tổng <code>1166 µs</code>. Tính ngược: <code>1166 × 0.0343 / 2 = 20.0 cm</code>."
            }
          ]
        },
        compareTable: {
          headers: ["Cự ly thật", "Echo (µs)", "Kết quả công thức"],
          rows: [
            ["10 cm", "~583 µs", "10.0 cm (rất sát)"],
            ["15 cm (Ngưỡng rẽ)", "~875 µs", "15.0 cm"],
            ["20 cm (Chuẩn)", "~1166 µs", "20.0 cm"],
            ["50 cm", "~2915 µs", "50.0 cm"],
            ["> 400 cm", "0 (Timeout)", "Ngoài tầm đo → trả 400.0"]
          ]
        },
        callout: {
          title: "Lưu ý khai báo chân Echo",
          text: "Chân <b>Echo</b> là chân NHẬN nên bắt buộc khai báo <code>pinMode(echo, INPUT);</code> (tránh khai báo nhầm OUTPUT)."
        }
      },
      {
        tag: "Hàm pulseIn()",
        navLabel: "pulseIn()",
        slides: "",
        title: "Viết hàm pulseIn() & Timeout",
        diagram: "pulsein_timing",
        widget: "ultrasonic",
        images: [
          { src: "./assets/slides/hcsr04_timing.jpg", caption: "Giản đồ Trig 10 µs → Echo HIGH" }
        ],
        analogy: "pulseIn() là đồng hồ bấm giờ (µs): Echo lên HIGH thì đếm, rớt LOW thì trả kết quả.",
        bullets: [
          "Cú pháp: unsigned long d = pulseIn(pin, HIGH, 38000);",
          "3 bước Trig: LOW 2 µs → HIGH 10 µs → LOW.",
          "Timeout 38000 µs: Tránh treo mặc định 1 giây.",
          "Nếu d == 0: Ngoài tầm >400 cm → return 400.0."
        ],
        codeTabs: [
          {
            label: "Code chuẩn (Có Timeout)",
            note: "Luôn truyền timeout 38000 µs (~38 ms) và kiểm tra d == 0 để xe không bị treo hay tưởng nhầm đâm tường.",
            code: `float readDistanceCm(int trigPin, int echoPin) {
  digitalWrite(trigPin, LOW);  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH); delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  unsigned long d = pulseIn(echoPin, HIGH, 38000);
  if (d == 0) return 400.0; // Ngoài tầm -> thoáng
  return (d * 0.0343) / 2.0;
}`
          },
          {
            label: "Code lỗi thường gặp (Tránh)",
            note: "Thiếu timeout làm loop() đứng hình 1 giây khi hướng ra khoảng trống, và d=0 tính thành 0 cm khiến xe phanh gấp!",
            code: `float readDistanceBad(int trigPin, int echoPin) {
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  // SAI 1: Không đặt timeout -> treo mặc định 1,000,000 µs!
  long d = pulseIn(echoPin, HIGH);
  // SAI 2: Không xử lý d == 0 -> tưởng tường sát 0 cm!
  return (d * 0.0343) / 2.0;
}`
          }
        ],
        codeExplain: [
          { code: "unsigned long d", desc: "Kiểu số nguyên không âm 32-bit, chứa được số micro-giây lớn mà không tràn." },
          { code: "pulseIn(echoPin, HIGH, 38000)", desc: "Đo thời gian Echo ở mức HIGH, quá 38 ms tự dừng và trả về 0." },
          { code: "if (d == 0) return 400.0;", desc: "Đổi mã lỗi timeout (0) thành đường thoáng (400 cm) để xe không rẽ nhầm." }
        ],
        callout: {
          title: "Tránh lỗi kẹt xe do d == 0",
          text: "Quên kiểm tra <code>if (d == 0) return 400.0;</code> sẽ tính ra <b>0 cm</b> khiến xe tưởng đang đụng tường!"
        }
      },
      {
        tag: "Bố trí 3 mắt",
        navLabel: "3 mắt ±42°",
        slides: "",
        title: "Bố trí 3 mắt (±42°) & Chống nhiễu chéo",
        diagram: "sensor_3array",
        images: [
          { src: "./assets/slides/hcsr04_real.png", caption: "3 mắt HC-SR04 gắn hình quạt ở vành mũi Tầng 1" }
        ],
        analogy: "3 mắt dùng chung tần số 40 kHz nên phải “lần lượt nói”: phát từng mắt cách nhau 30 ms để không nghe nhầm tiếng vang của nhau.",
        bullets: [
          "Mắt Trước (0°): D3/A0 phát hiện tường chặn phía trước.",
          "Mắt Trái (−42°): D2/A1 vừa bám vách vừa đón góc mở.",
          "Mắt Phải (+42°): D4/A2 dò vách phải & ngõ cụt.",
          "Cách nhau 30 ms: Chờ tiếng vang cũ tắt hẳn mới bắn mắt kế."
        ],
        deepDive: {
          title: "Tại sao đặt nghiêng ±42° thay vì vuông góc 90°?",
          steps: [
            {
              head: "Phát hiện sớm cả góc cua lẫn tường xiên phía trước",
              body: "Góc 42° là điểm ngọt giữa việc đo khoảng cách vách bên và phát hiện sớm trụ góc mê cung trước khi mũi xe quẹt trúng."
            },
            {
              head: "Phản xạ trượt (Specular Reflection)",
              body: "Khi tia siêu âm đập vào tường gỗ ở góc quá xiên (>60°), sóng dội trượt ra xa không quay lại mắt R → cảm biến báo thoáng giả (<code>400 cm</code>)."
            },
            {
              head: "Lịch bắn tuần tự chống nhiễu chéo (Crosstalk)",
              body: "Đọc mắt Trái → <code>delay(30)</code> → đọc mắt Trước → <code>delay(30)</code> → đọc mắt Phải. Nếu bắn cùng lúc, tiếng vang của mắt Trái sẽ lọt vào mắt Trước gây số đo nhảy loạn."
            }
          ]
        },
        compareTable: {
          headers: ["Cảm biến", "Góc gắn", "Chân Trig / Echo", "Thứ tự đọc"],
          rows: [
            ["Trái (L)", "−42°", "D2 / A1", "#1 → nghỉ 30 ms"],
            ["Trước (F)", "0°", "D3 / A0", "#2 → nghỉ 30 ms"],
            ["Phải (R)", "+42°", "D4 / A2", "#3 → nghỉ 30 ms"]
          ]
        }
      },
      {
        tag: "Lọc nhiễu",
        navLabel: "Bắt bệnh",
        slides: "",
        title: "5 bệnh HC-SR04 thực tế & Lọc nhiễu",
        images: [
          { src: "./assets/slides/hcsr04_wave.jpg", caption: "Kiểm soát nhiễu phản xạ & lọc trung vị 3 lần đo" }
        ],
        analogy: "Đo 3 lần lấy số ở giữa (trung vị) giống như cân 3 lần rồi bỏ kết quả bị giật bất thường.",
        bullets: [
          "Lọc trung vị (Median 3): Loại bỏ tức thì gai nhiễu 0 hoặc 400.",
          "Kẹp dải hợp lệ: Giới hạn kết quả trong 2–400 cm.",
          "Bám phẳng & vuông: Vách mút/vải mềm hút sóng siêu âm.",
          "Nguồn 5V sạch: Motor đề-pa sụt áp làm HC-SR04 đọc sai."
        ],
        compareTable: {
          headers: ["Hiện tượng", "Nguyên nhân", "Cách khắc phục"],
          rows: [
            ["Báo mãi 0 cm", "Khai báo Echo nhầm OUTPUT hoặc thiếu check d==0", "Đặt pinMode(echo, INPUT) + if(d==0) return 400"],
            ["Báo mãi 400 cm", "Đảo nhầm dây Trig/Echo hoặc lỏng VCC 5V", "Kiểm tra lại đúng thứ tự VCC–Trig–Echo–GND"],
            ["Số nhảy loạn khi xe chạy", "Sụt áp 5V do motor hoặc bắn 3 mắt không nghỉ", "Sạc đầy pin 2S, thêm delay(30) giữa 3 mắt"],
            ["Đâm vào góc tường nhọn", "Góc xiên gây phản xạ trượt mất hồi âm", "Kết hợp 2 mắt hông ±42° & giảm tốc trước cua"],
            ["Khoảng cách dao động ±5 cm", "Vật liệu xốp/rèm hút âm hoặc nhiễu chéo", "Thay bằng vách gỗ/bìa cứng + lọc trung vị"]
          ]
        },
        code: `// Đọc trung vị 3 mẫu giúp loại bỏ số nhảy đột biến
float readCleanCm(int trig, int echo) {
  float a = readDistanceCm(trig, echo); delay(15);
  float b = readDistanceCm(trig, echo); delay(15);
  float c = readDistanceCm(trig, echo);
  if (a > b) { float t = a; a = b; b = t; }
  if (b > c) { float t = b; b = c; c = t; }
  if (a > b) { float t = a; a = b; b = t; }
  return b; // Giá trị nằm chính giữa
}`,
        codeExplain: [
          { code: "float a, b, c = readDistanceCm(...)", desc: "Lấy 3 phép đo cách nhau 15 ms để sóng cũ tan hết." },
          { code: "3 dòng if (...) swap", desc: "Sắp xếp tăng dần 3 số a ≤ b ≤ c chỉ bằng 3 phép so sánh siêu nhanh." },
          { code: "return b;", desc: "Trả về giá trị ở giữa: triệt tiêu 1 gai nhiễu vọt cao hoặc tụt thấp bất thường." }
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
        title: "Vì sao cần Cầu H L298N?",
        widget: "hbridge",
        images: [
          { src: "./assets/slides/l298n_parts.jpg", caption: "IC L298, tản nhiệt 7 cánh & ổn áp 78M05" }
        ],
        analogy: "Uno thông minh nhưng yếu (40 mA); L298N dùng pin 7.4V đóng dòng lớn (2 A) & đảo chiều 2 motor.",
        bullets: [
          "Dòng Uno tối đa: Chỉ 40 mA/chân → không kéo nổi motor.",
          "Dòng L298N: Tới 2 A/kênh, đủ khỏe leo góc mê cung.",
          "8 diode bảo vệ: Triệt tia lửa điện áp ngược (Back-EMF).",
          "Tản nhiệt đen: Giải nhiệt khi robot chạy tải nặng."
        ],
        deepDive: {
          title: "3 nhiệm vụ sống còn mà L298N gánh thay Arduino",
          steps: [
            {
              head: "Khuếch đại công suất (40 mA → 2000 mA)",
              body: "Motor TT vàng khi kẹt bánh hoặc đề-pa ăn dòng <code>500–1200 mA</code> — gấp 20–30 lần sức chịu của 1 chân Uno. Cắm thẳng motor vào Uno sẽ cháy vi điều khiển ngay."
            },
            {
              head: "Đảo cực điện tự động theo tín hiệu logic",
              body: "Muốn xe lùi phải đảo (+) và (−) trên motor. L298N có sẵn 2 mạch Cầu H bên trong giúp đảo chiều chỉ bằng 2 mức <code>HIGH/LOW</code>."
            },
            {
              head: "Bảo vệ mạch bằng 8 diode dập xung ngược",
              body: "Cuộn dây motor khi phanh/đảo chiều đột ngột sinh ra xung áp ngược rất cao. 8 diode xung quanh tản nhiệt L298N có nhiệm vụ xả an toàn xung này."
            }
          ]
        },
        compareTable: {
          headers: ["Tiêu chí", "Arduino Uno R3", "Driver Cầu H L298N"],
          rows: [
            ["Dòng điện tối đa", "40 mA / chân", "2 A / kênh motor"],
            ["Điện áp điều khiển", "5V cố định", "5V–35V (dùng pin 7.4V)"],
            ["Đảo chiều motor", "Không tự làm được", "Có (qua IN1–IN4)"],
            ["Hạ áp phụ", "5V / 3.3V dòng nhỏ", "78M05 xuất 5V nuôi Uno"]
          ]
        }
      },
      {
        tag: "Chân & Jumper",
        navLabel: "3 Jumper",
        slides: "",
        title: "Cọc OUT1–4, 3 Jumper & 6 chân logic",
        widget: "hbridge",
        images: [
          { src: "./assets/slides/l298n_pins.jpg", caption: "Định vị OUT1–4, 12V/GND/5V, Jumper 5V và ENA–ENB" }
        ],
        analogy: "2 hông ra motor (OUT); cạnh trước gồm cụm nguồn công suất + 3 jumper dễ nhầm nhất + 6 kim tín hiệu.",
        bullets: [
          "OUT1–OUT2 (Trái): Nối 2 dây Motor Trái.",
          "OUT3–OUT4 (Phải): Nối 2 dây Motor Phải.",
          "Jumper 5V_EN (sau cọc): GIỮ để xuất +5V nuôi Uno.",
          "Jumper ENA/ENB: THÁO để cắm chân PWM D5/D6."
        ],
        deepDive: {
          title: "Phân biệt chính xác 3 nắp Jumper nhựa trên L298N",
          steps: [
            {
              head: "Jumper 5V_EN (nằm sát cọc xanh 12V–GND–5V)",
              body: "<b>CẮM VÀO</b> khi pin ≤ 12V (như pin 2S 7.4V–8.4V): bật IC 78M05 để cọc <code>5V</code> xuất điện nuôi Uno &amp; cảm biến. Chỉ tháo ra khi bạn cấp nguồn > 12V."
            },
            {
              head: "2 Jumper ENA & ENB (ở 2 đầu hàng 6 chân kim)",
              body: "<b>THÁO RA</b> trước khi cắm dây. Nếu còn gắn nắp jumper, ENA/ENB bị kéo lên 5V cố định → xe chỉ biết chạy hết tốc độ 255, không chỉnh PWM được."
            },
            {
              head: "Thứ tự 6 chân tín hiệu từ Trái sang Phải",
              body: "<code>ENA (D5~)</code> · <code>IN1 (D8)</code> · <code>IN2 (D9)</code> · <code>IN3 (D10)</code> · <code>IN4 (D11)</code> · <code>ENB (D6~)</code>. Hãy thử bấm trực tiếp trên mạch đỏ ngay phía trên!"
            }
          ]
        },
        compareTable: {
          headers: ["Tên cọc / chân", "Vị trí trên PCB", "Kết nối chuẩn MazeBot"],
          rows: [
            ["OUT1, OUT2", "Hông trái", "2 dây Motor Trái"],
            ["OUT3, OUT4", "Hông phải", "2 dây Motor Phải"],
            ["12V / GND / 5V", "Mặt trước (trái)", "Pin (+) / GND chung / xuất +5V"],
            ["ENA / ENB", "2 đầu hàng kim", "Uno D5 (~) / D6 (~) chỉnh tốc độ"],
            ["IN1..IN4", "4 kim giữa", "Uno D8, D9, D10, D11 đảo chiều"]
          ]
        }
      },
      {
        tag: "Bảng chân lý",
        navLabel: "4 khóa Cầu H",
        slides: "",
        title: "Nguyên lý 4 khóa Cầu H & Bảng chân lý",
        diagram: "hbridge_4switches",
        widget: "hbridge",
        images: [
          { src: "./assets/slides/l298n_real.jpg", caption: "Module L298N thực tế với jumper 5V" }
        ],
        analogy: "IN1/IN2 điều khiển 2 cặp khóa chéo S1–S4: (1,0) dòng thuận chạy Tiến, (0,1) dòng ngược chạy Lùi.",
        bullets: [
          "IN = (1, 0): Đóng S1 + S4 → Quay Tiến theo PWM.",
          "IN = (0, 1): Đóng S2 + S3 → Quay Lùi theo PWM.",
          "IN = (0, 0) / (1, 1): Cùng điện thế → Dừng / Phanh.",
          "Ngưỡng chết TT: PWM < 85 motor kêu è è chưa quay."
        ],
        deepDive: {
          title: "Tại sao đặt PWM = 50 motor lại không chịu quay?",
          steps: [
            {
              head: "Hao tổn kép: sụt áp L298N + ma sát hộp số 1:48",
              body: "L298N “ăn” mất ~2V nên ở PWM thấp áp ra không đủ thắng ma sát tĩnh của bánh răng nhựa &amp; trọng lượng xe. Thực tế nên đặt <code>PWM ≥ 110–130</code> khi xe chạy trên sàn."
            },
            {
              head: "Khác biệt giữa IN=(0,0), (1,1) và ENA=0",
              body: "<code>(0,0)</code> hoặc <code>ENA=0</code>: thả trôi tự do (dừng mềm). <code>(1,1)</code> khi <code>ENA=HIGH</code>: nối tắt 2 đầu motor gây phanh điện từ gấp hơn."
            }
          ]
        },
        compareTable: {
          headers: ["IN1/3", "IN2/4", "ENA/B", "Trạng thái"],
          rows: [
            ["HIGH (1)", "LOW (0)", "110–255", "Quay Tiến"],
            ["LOW (0)", "HIGH (1)", "110–255", "Quay Lùi"],
            ["LOW (0)", "LOW (0)", "Bất kỳ", "Dừng / Thả trôi"],
            ["HIGH (1)", "HIGH (1)", "255", "Phanh nhanh"],
            ["Bất kỳ", "Bất kỳ", "0", "Ngắt kênh"]
          ]
        },
        code: `digitalWrite(8, HIGH); digitalWrite(9, LOW);  // Kênh A Tiến
analogWrite(5, 160);                          // Tốc độ ~63%`
      },
      {
        tag: "Đấu nối",
        navLabel: "Đấu nối",
        slides: "",
        title: "Nối Uno – L298N – Pin – 2 Motor",
        widget: "hbridge",
        images: [
          { src: "./assets/slides/l298n_wiring.png", caption: "Sơ đồ tổng thể Arduino – L298N – Pin – Motor" }
        ],
        analogy: "Dây đỏ (nguồn) và dây tín hiệu gặp nhau tại 1 điểm chuẩn duy nhất: dây GND (Đen).",
        bullets: [
          "Pin (+) → Công tắc → 12V L298N (Dây Đỏ).",
          "Pin (−) → GND L298N → GND Uno (Dây Đen).",
          "ENA→D5~ · ENB→D6~: 2 chân PWM điều tốc.",
          "IN1..IN4 → D8, D9, D10, D11: Điều hướng 2 bánh."
        ],
        codeTabs: [
          {
            label: "Hàm tổng quát setMotor()",
            note: "Gọn nhất cho thuật toán mê cung: truyền số dương là Tiến, số âm là Lùi, 0 là Dừng.",
            code: `const int ENA = 5, ENB = 6;
const int IN1 = 8, IN2 = 9, IN3 = 10, IN4 = 11;

void setMotor(int vL, int vR) {
  digitalWrite(IN1, vL > 0); digitalWrite(IN2, vL < 0);
  analogWrite(ENA, constrain(abs(vL), 0, 255));
  digitalWrite(IN3, vR > 0); digitalWrite(IN4, vR < 0);
  analogWrite(ENB, constrain(abs(vR), 0, 255));
}`
          },
          {
            label: "4 hàm cơ bản (tien/lui/trai/phai)",
            note: "Dễ đọc cho người mới: tách rõ từng chuyển động cơ bản của robot.",
            code: `void tien(int v)   { setMotor( v,  v); }
void lui(int v)    { setMotor(-v, -v); }
void reTrai(int v) { setMotor(-v,  v); }
void rePhai(int v) { setMotor( v, -v); }
void dung()        { setMotor( 0,  0); }`
          }
        ],
        codeExplain: [
          { code: "vL > 0 / vL < 0", desc: "Tự chọn (1,0) khi vL dương, (0,1) khi vL âm, (0,0) khi vL bằng 0." },
          { code: "constrain(abs(vL), 0, 255)", desc: "Lấy trị tuyệt đối và kẹp trong dải 0–255 để không bao giờ tràn PWM." }
        ]
      },
      {
        tag: "Cân chỉnh",
        navLabel: "Bù lệch 2 bánh",
        slides: "",
        title: "Cân chỉnh bù lệch 2 bánh (Motor Trim)",
        diagram: "motor_trim_calib",
        images: [
          { src: "./assets/slides/l298n_parts.jpg", caption: "2 motor vàng TT luôn có sai số tốc độ 3–10% khi chạy cùng PWM" }
        ],
        analogy: "Hai bánh giống hệt nhau nhưng lực ma sát hộp số vẫn lệch nhẹ — nhân hệ số Trim giống như căn thước lái ô tô.",
        bullets: [
          "1 bánh quay ngược: Đổi chỗ 2 dây trên cọc OUT tương ứng.",
          "Xe dạt sang Phải: Bánh Trái mạnh hơn → giảm TRIM_L.",
          "Xe dạt sang Trái: Bánh Phải mạnh hơn → giảm TRIM_R.",
          "Thử đoạn 1.5 m: Tinh chỉnh bước 0.02 đến khi thẳng tắp."
        ],
        deepDive: {
          title: "Quy trình 3 bước cân thẳng xe chỉ trong 2 phút",
          steps: [
            {
              head: "Kiểm tra chiều quay khi treo xe trên không",
              body: "Nạp lệnh <code>setMotor(150, 150)</code>. Nếu 1 bánh tiến 1 bánh lùi → tắt pin, đổi chỗ 2 dây <code>OUT</code> của bên quay sai (nhanh nhất, khỏi sửa code)."
            },
            {
              head: "Thả xe chạy 1.5 m trên nền gạch thẳng",
              body: "Quan sát xem xe tự cong về hướng nào. Cong sang Phải nghĩa là bánh Trái đang quay nhanh hơn bánh Phải."
            },
            {
              head: "Chỉnh hệ số TRIM_L / TRIM_R cho bên nhanh hơn",
              body: "Giữ bên yếu ở <code>1.00</code>, hạ nhẹ bên nhanh xuống <code>0.94 → 0.90</code>. Tuyệt đối không tăng vượt 255."
            }
          ]
        },
        code: `const float TRIM_L = 0.93; // Hạ nhẹ nếu bánh Trái nhanh hơn
const float TRIM_R = 1.00; // Giữ chuẩn 1.00 ở bên yếu hơn

void setMotorTrimmed(int vL, int vR) {
  int pwmL = constrain((int)(abs(vL) * TRIM_L), 0, 255);
  int pwmR = constrain((int)(abs(vR) * TRIM_R), 0, 255);
  digitalWrite(IN1, vL > 0); digitalWrite(IN2, vL < 0); analogWrite(ENA, pwmL);
  digitalWrite(IN3, vR > 0); digitalWrite(IN4, vR < 0); analogWrite(ENB, pwmR);
}`,
        codeExplain: [
          { code: "const float TRIM_L = 0.93;", desc: "Nhân PWM bánh trái với 0.93 để giảm 7% tốc độ, khớp với bánh phải." },
          { code: "(int)(abs(vL) * TRIM_L)", desc: "Ép kiểu về số nguyên trước khi đưa vào hàm analogWrite()." }
        ],
        callout: {
          title: "Kiểm tra cơ khí trước khi chỉnh Trim",
          text: "Nếu bánh xe cọ vào mép khung Mica hoặc ốc gá chữ T bị siết lệch, hãy sửa cơ khí trước khi dùng phần mềm bù tốc độ."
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
        title: "Cấu trúc khung 2 tầng & Trọng tâm",
        diagram: "chassis_layers",
        images: [
          { src: "./assets/slides/car_cad.png", caption: "Bản vẽ CAD phân tầng T1 (nặng) & T2 (logic)" }
        ],
        analogy: "Đặt Pin & Motor nặng ở Tầng 1 hạ trọng tâm; đưa Uno & Breadboard lên Tầng 2 chống nhiễu & dễ nạp code.",
        bullets: [
          "Tầng 1 (Dưới): 3× HC-SR04, 2 Motor TT, Pin, L298N.",
          "Tầng 2 (Trên): Arduino Uno R3 & Breadboard 400 lỗ.",
          "Cọc đồng M3: Giữ khoảng hở 35–40 mm luồn dây.",
          "Trọng tâm thấp: Xe bám sàn tốt, ít trượt khi cua."
        ],
        deepDive: {
          title: "Tại sao robot thi đấu luôn tách khoang động lực & khoang não bộ?",
          steps: [
            {
              head: "Hạ thấp trọng tâm chống bốc đầu / rê đuôi",
              body: "2 cell pin 18650 và 2 motor TT chiếm hơn 60% khối lượng xe. Đặt dưới Tầng 1 giữ bánh cao su ép chặt mặt sàn khi cua gấp 90°."
            },
            {
              head: "Cách ly nhiễu điện từ (EMI) khỏi vi điều khiển",
              body: "Chổi than motor DC phát tia lửa tạo nhiễu cao tần. Tấm Mica 2 tầng giúp dây nguồn công suất nằm gọn bên dưới, tách khỏi dây tín hiệu Echo nhạy cảm ở trên."
            },
            {
              head: "Thao tác cắm USB & bấm Reset thuận tiện",
              body: "Đưa Uno lên mặt trên giúp bạn cắm cáp sửa code giữa các lượt chạy thử mà không cần tháo bung cả xe."
            }
          ]
        },
        compareTable: {
          headers: ["Tầng", "Linh kiện đặt trên", "Lý do bố trí"],
          rows: [
            ["Tầng 1 (Dưới)", "Pin 18650, L298N, 2× Motor TT", "Nặng → hạ thấp trọng tâm"],
            ["Mũi xe T1", "3× HC-SR04 (góc ±42° / 0°)", "Quét sát vách gỗ mê cung"],
            ["Tầng 2 (Trên)", "Arduino Uno R3, Breadboard", "Thoáng, cách nhiễu & dễ nạp code"]
          ]
        }
      },
      {
        tag: "Khung xe",
        navLabel: "Mica & Gá T",
        slides: "",
        title: "Mica, Cọc đồng M3 & Gá chữ T",
        diagram: "tmount_assembly",
        images: [
          { src: "./assets/slides/chassis_newe.jpg", caption: "Tấm Mica cắt laser & bộ trụ đồng M3" }
        ],
        analogy: "Khung Mica nhẹ, cách điện; nhớ bóc giấy bảo vệ và siết đều 4 trụ đồng cho khung phẳng.",
        bullets: [
          "Vật liệu Mica: Nhẹ, cách điện an toàn, dễ khoan lắp.",
          "Trụ đồng M3: Cố định cứng 2 tầng, dễ tháo sửa.",
          "Gá chữ T motor: Siết đều 2 bên để bánh không xéo.",
          "Đi dây gọn: Luồn qua khe giữa thân xe."
        ],
        deepDive: {
          title: "Lưu ý cơ khí giúp xe không bị tự lệch & không nứt Mica",
          steps: [
            {
              head: "Bóc lớp giấy nâu bảo vệ ở cả 2 mặt Mica",
              body: "Lớp giấy còn sót sẽ làm dày khe lắp gá chữ T và cản trở kiểm tra vết nứt. Dùng móng tay cạy từ góc tấm rồi bóc đều."
            },
            {
              head: "Siết ốc gá chữ T theo kiểu đối xứng",
              body: "Vặn gá trước và gá sau song song nhau rồi siết vừa tay (không dùng lực quá mạnh làm rạn chân lỗ Mica). Nhìn từ trên xuống, 2 lốp phải song song <code>0°</code>."
            }
          ]
        },
        callout: {
          title: "Lỗi cơ khí hay làm xe đi lệch",
          text: "Siết lệch ốc gá chữ T hoặc <b>chưa bóc lớp giấy nâu Mica</b> làm 2 bánh không song song 0°, khiến xe tự dạt dù đặt cùng PWM."
        }
      },
      {
        tag: "Động cơ",
        navLabel: "Motor TT",
        slides: "",
        title: "Motor DC giảm tốc TT (1:48) & Mối hàn",
        diagram: "tt_gearbox",
        images: [
          { src: "./assets/slides/tt_motor.jpg", caption: "Động cơ vàng TT tỉ số truyền 1:48" }
        ],
        analogy: "Hộp số 1:48 giảm vòng quay nhưng tăng lực kéo gấp 48 lần để xe đề-pa khỏe từ 0.",
        bullets: [
          "Điện áp chạy: 3–9V (tối ưu với pin 7.4V qua L298N).",
          "Tỉ số truyền 1:48: ~200 RPM ở 6V, lực kéo khỏe.",
          "Tụ gốm 104 (tùy chọn): Dập tia lửa chổi than giảm nhiễu.",
          "Cố định dây hàn: Buộc dây rút vào thân nhựa vàng."
        ],
        deepDive: {
          title: "Kỹ thuật giữ bền động cơ TT trong suốt mùa giải",
          steps: [
            {
              head: "Cơ chế tăng lực kéo 1:48",
              body: "Lõi motor DC nhỏ quay tới ~9,600 vòng/phút nhưng mô-men rất yếu. Hộp bánh răng nhựa bên trong giảm tốc 48 lần để tăng lực kéo tương ứng, giúp xe đề-pa mượt."
            },
            {
              head: "Chống gãy lá đồng cực hàn",
              body: "2 lá đồng thò ra đuôi motor rất mảnh và dễ gãy khi kéo dây. Sau khi hàn thiếc, luồn dây ôm theo thân vàng và cố định bằng <b>dây rút hoặc keo nến</b>."
            },
            {
              head: "Kiểm tra bánh quay tay trước khi lắp điện",
              body: "Quay thử 2 bánh thấy có tiếng rẹt đều của hộp số và không kẹt sát thành Mica là đạt chuẩn."
            }
          ]
        },
        callout: {
          title: "Mẹo bảo vệ lá đồng motor TT",
          text: "Lá đồng hàn dây rất giòn: sau khi hàn nên cố định dây bằng <b>dây rút hoặc keo nến</b> vào thân nhựa vàng để tránh gãy chân."
        }
      },
      {
        tag: "Di chuyển",
        navLabel: "Lái vi sai",
        slides: "",
        title: "Bánh xe & Động học Lái vi sai",
        widget: "diff_drive",
        images: [
          { src: "./assets/slides/wheel_yellow.jpg", caption: "2 bánh gai chủ động + bánh caster đa hướng" },
          { src: "./assets/slides/caster_wheel.jpg", caption: "Bánh đa hướng (Caster) đỡ mũi xe xoay 360°" }
        ],
        analogy: "Không cần vô-lăng: chỉ cần cho 2 bánh quay lệch tốc độ là xe tự cua hoặc xoay tại chỗ.",
        bullets: [
          "Đi thẳng: 2 bánh quay cùng chiều, bằng tốc độ.",
          "Cua mềm: 1 bánh nhanh, 1 bánh chậm hơn (giữ làn).",
          "Xoay tại chỗ: 2 bánh quay ngược chiều (góc 90°/180°).",
          "Bánh caster: Đỡ mũi xe, xoay 360° giảm ma sát."
        ],
        deepDive: {
          title: "Khi nào dùng Cua mềm vs khi nào dùng Xoay tại chỗ?",
          steps: [
            {
              head: "Cua mềm (vL và vR cùng dương, lệch nhau 20–60 PWM)",
              body: "Dùng khi xe chạy dọc hành lang bị dạt sát tường. Xe vừa tiến tới vừa nắn hướng êm, không bị mất đà."
            },
            {
              head: "Xoay tại chỗ (vL = −vR)",
              body: "Dùng ở góc cua vuông 90° hoặc ngõ cụt 180°. Tâm quay nằm đúng giữa trục 2 bánh nên xe gọn gàng không quẹt đuôi vào vách gỗ."
            }
          ]
        },
        compareTable: {
          headers: ["Chuyển động", "Bánh Trái (vL)", "Bánh Phải (vR)"],
          rows: [
            ["Đi thẳng", "+180 (Tiến)", "+180 (Tiến)"],
            ["Cua mềm Trái", "+90 (Chậm)", "+180 (Nhanh)"],
            ["Xoay tại chỗ Trái", "−160 (Lùi)", "+160 (Tiến)"],
            ["Xoay tại chỗ Phải", "+160 (Tiến)", "−160 (Lùi)"]
          ]
        }
      },
      {
        tag: "Lắp ráp",
        navLabel: "6 bước lắp",
        slides: "",
        title: "Quy trình lắp ráp khung xe 6 bước chuẩn",
        images: [
          { src: "./assets/slides/standoffs.jpg", caption: "Bộ trụ đồng M3 kết nối cứng 2 tầng Mica" },
          { src: "./assets/slides/bolts.jpg", caption: "Ốc vít M3, đai ốc & gá chữ T cố định motor" }
        ],
        analogy: "Lắp cơ khí theo thứ tự từ dưới lên trên (Tầng 1 → Trụ đồng → Tầng 2) giúp không phải tháo đi lắp lại.",
        bullets: [
          "Bước 1–2: Bóc giấy Mica, lắp gá chữ T & 2 Motor TT.",
          "Bước 3: Gắn bánh Caster 360° & 2 bánh gai vàng.",
          "Bước 4: Cố định L298N, đế pin 18650 & 3 mắt HC-SR04.",
          "Bước 5–6: Dựng 6 trụ đồng, ốp Tầng 2, gắn Uno & BB."
        ],
        deepDive: {
          title: "Trình tự 6 bước thực hành tại nhà",
          steps: [
            { head: "Bóc giấy bảo vệ & lắp 2 Motor TT", body: "Kiểm tra dây hàn hướng vào trong thân xe để dễ nối tới L298N, siết 4 ốc gá chữ T đối xứng." },
            { head: "Lắp bánh Caster mũi xe & 2 bánh cao su", body: "Đảm bảo cả 3 điểm chạm đất phẳng, xe không bị bập bênh trên mặt bàn kính." },
            { head: "Bắt vít driver L298N & đế pin 2S lên Tầng 1", body: "Quay mặt cọc vít <code>12V/GND/5V</code> và 6 kim <code>ENA..ENB</code> hướng ra khe luồn dây giữa xe." },
            { head: "Gắn 3 cảm biến HC-SR04 vào vành mũi", body: "Siết gá chữ L đúng góc <code>−42° / 0° / +42°</code> sao cho 2 ống nhôm không bị khung che khuất." },
            { head: "Dựng 6 cọc đồng M3 & ốp Tầng 2", body: "Luồn sẵn bó dây nguồn & dây cảm biến qua khe giữa trước khi siết kín ốc Tầng 2." },
            { head: "Gắn Arduino Uno R3 & Breadboard 400 lỗ", body: "Dán Breadboard phía trước, bắt vít Uno phía sau với cổng USB quay ra đuôi xe để dễ cắm cáp nạp code." }
          ]
        },
        compareTable: {
          headers: ["Hạng mục nghiệm thu cơ khí", "Tiêu chuẩn đạt"],
          rows: [
            ["Độ song song 2 bánh", "Nhìn từ trên xuống thẳng 0°, không cọ Mica"],
            ["3 điểm chạm sàn", "Không bập bênh, lắc nhẹ thấy chắc chắn"],
            ["Chiều cổng USB Uno", "Quay ra đuôi xe, cắm cáp không vướng trụ đồng"],
            ["Bó dây dưới gầm", "Không thòng xuống sàn, không cạ lốp quay"]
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
        navLabel: "Cây nguồn 2S",
        slides: "",
        title: "1 Pin 2S 18650 nuôi cả Motor & Uno",
        diagram: "power_tree",
        widget: "power",
        images: [
          { src: "./assets/slides/batt_18650.jpg", caption: "2 cell Li-ion 18650 nối tiếp: 7.4V – 8.4V" }
        ],
        analogy: "Tận dụng ổn áp 78M05 sẵn có trên L298N để hạ 7.4V xuống +5V sạch nuôi Uno & cảm biến.",
        bullets: [
          "2× 18650 nối tiếp: 7.4V danh định (sạc đầy ~8.4V).",
          "Dương Pin → 12V L298N: Nuôi trực tiếp 2 Motor TT.",
          "Jumper 5V cắm: Cọc 5V L298N xuất +5V ổn định.",
          "Lên Breadboard (+): Chia đều cho Uno & 3× HC-SR04."
        ],
        deepDive: {
          title: "Tại sao không dùng pin vuông 9V cho xe robot?",
          steps: [
            {
              head: "Nội trở cao & dòng xả yếu của pin 9V",
              body: "Pin vuông 9V chỉ xả tốt ~100 mA. Khi 2 motor đề-pa, áp pin 9V tụt thẳng xuống dưới 5V làm Uno sập nguồn reset ngay."
            },
            {
              head: "Ưu thế vượt trội của 2 cell Li-ion 18650 (2S)",
              body: "Mỗi cell 3.7V (đầy 4.2V) xả thoải mái 2–5 A. Ghép nối tiếp cho <code>7.4V – 8.4V</code>, vừa đủ khỏe cho L298N vừa an toàn cho ổn áp <code>78M05</code> (max 12V)."
            }
          ]
        },
        compareTable: {
          headers: ["Khối tiêu thụ", "Điện áp", "Dòng tiêu thụ ước tính"],
          rows: [
            ["Arduino Uno R3", "5V", "~50 mA"],
            ["3× Cảm biến HC-SR04", "5V", "~45 mA (3 × 15 mA)"],
            ["2× Motor TT (chạy đều)", "7.4V (qua L298N)", "300 – 600 mA"],
            ["2× Motor TT (đề-pa / kẹt)", "7.4V (qua L298N)", "1.0 – 1.5 A (đỉnh ngắn)"]
          ]
        }
      },
      {
        tag: "Bắt buộc",
        navLabel: "GND chung",
        slides: "",
        title: "Bản chất nối chung Mass (Common GND)",
        diagram: "common_gnd_loop",
        widget: "power",
        images: [
          { src: "./assets/slides/batt_holder.jpg", caption: "Đế Pin 2S có công tắc bật/tắt" }
        ],
        analogy: "Điện áp giống như độ cao — muốn 2 người đo cùng 1 thước thì phải đứng trên cùng 1 mặt đất (0V GND).",
        bullets: [
          "Nối thông 0V: Pin (−) = L298N GND = Uno GND.",
          "Vòng kín tín hiệu: Xung PWM cần đường GND quay về.",
          "Thiếu GND chung: L298N không đọc đúng mức 5V/0V.",
          "Thử nhanh: Bấm tắt công tắc GND ở widget bên trái."
        ],
        deepDive: {
          title: "Giải thích đơn giản vì sao tín hiệu PWM cần GND chung",
          steps: [
            {
              head: "HIGH (5V) nghĩa là chênh lệch 5V so với GND",
              body: "Một sợi dây tín hiệu lẻ không có nghĩa lý gì nếu không có điểm mốc 0V chung. Khi nối <code>GND L298N ↔ GND Uno</code>, cả 2 board cùng hiểu đúng 5V là HIGH và 0V là LOW."
            },
            {
              head: "Hiện tượng đặc trưng khi thiếu dây GND",
              body: "Đèn nguồn L298N vẫn sáng đỏ, code vẫn nạp thành công, nhưng bánh xe đứng im hoàn toàn hoặc tự giật loạn mỗi khi lại gần chạm tay."
            }
          ]
        }
      },
      {
        tag: "Thực chiến",
        navLabel: "Sụt áp ~2V",
        slides: "",
        title: "Sụt áp L298N (~2V) & Bắt bệnh thực tế",
        widget: "power_drop",
        images: [
          { src: "./assets/slides/l298n_wiring.png", caption: "Đối chiếu nhanh luồng nguồn & Mass chung khi bắt bệnh" }
        ],
        analogy: "L298N dùng transistor BJT nên tự “ăn bớt” ~1.8–2.1V: Pin 7.4V vào nhưng motor chỉ nhận thực ~5.4V!",
        bullets: [
          "Sụt áp cầu H: Pin đầy 8.4V → motor còn ~6.4V; pin yếu 6.5V → xe đứng im.",
          "Quay không tải OK: Nhấc bánh quay tít, đặt xuống sàn gồng tải sụt áp đứng.",
          "Uno tự reset: Dòng đề-pa motor kéo tụt áp pin dưới mức 78M05 ổn áp.",
          "Cấu trúc Breadboard: Xem lại sơ đồ X-Ray ở Module 01 (thẻ 6)."
        ],
        compareTable: {
          headers: ["Triệu chứng lỗi", "Nguyên nhân thường gặp", "Cách sửa nhanh (30s)"],
          rows: [
            ["Bánh quay trên không, xuống sàn đứng im", "Pin yếu (<6.8V) + sụt áp ~2V L298N", "Sạc đầy pin 2S (>7.8V), tăng PWM ≥140"],
            ["Uno tự reset / đèn nháy khi xe đề-pa", "Pin tụt áp hoặc thiếu tụ lọc nguồn", "Sạc pin đầy, tránh tăng tốc 0 → 255 đột ngột"],
            ["Gọi tien() nhưng 1 bánh tiến, 1 bánh lùi", "Đấu ngược cực dây OUT của 1 motor", "Đổi chỗ 2 dây OUT bên quay ngược"],
            ["Serial báo toàn 0 cm hoặc 400 cm", "Echo khai báo nhầm OUTPUT / quên check d==0", "Đặt pinMode(echo, INPUT) + if(d==0) return 400"],
            ["Cắm USB không thấy cổng COM", "Thiếu driver CH340 / cáp chỉ sạc", "Cài lại driver CH340, đổi cáp dữ liệu"],
            ["L298N nóng ran dù xe không chạy", "Chập OUT hoặc lắp ngược cực pin 18650", "Tắt ngay công tắc, đo lại cực (+) (−)"]
          ]
        },
        callout: {
          title: "3 điểm đo nhanh bằng đồng hồ VOM",
          text: "1) 2 cực Pin ≥ <b>7.4V</b> (đầy ~8.4V) · 2) Cọc <code>5V–GND</code> L298N = <b>4.9–5.1V</b> · 3) Thông mạch giữa <b>Pin (−), L298N GND, Uno GND</b>."
        }
      },
      {
        tag: "Dây cắm",
        navLabel: "Dây Dupont",
        slides: "",
        title: "3 loại dây Jumper Dupont & Quy ước màu",
        diagram: "dupont_3types",
        images: [
          { src: "./assets/slides/jumpers.jpg", caption: "Dây Dupont Đực-Đực, Đực-Cái, Cái-Cái" }
        ],
        analogy: "Chọn đúng đầu cắm (đực vào lỗ, cái vào kim) và giữ kỷ luật màu giúp dò mạch trong 3 giây.",
        bullets: [
          "Chỉ dây ĐỎ: Cho nguồn dương (+5V / +7.4V).",
          "Chỉ dây ĐEN: Cho nguồn âm / Mass (GND).",
          "Màu khác: Dành riêng cho dây tín hiệu Trig/Echo/PWM.",
          "Bó gọn dây: Tránh chạm vào bánh xe khi chạy."
        ],
        compareTable: {
          headers: ["Loại dây", "Cấu tạo 2 đầu", "Dùng ở đâu trên MazeBot"],
          rows: [
            ["Đực – Đực (M-M)", "2 kim đồng", "Breadboard ↔ lỗ cái Arduino Uno"],
            ["Đực – Cái (M-F)", "1 kim · 1 lỗ", "Uno/Breadboard ↔ chân kim L298N, HC-SR04"],
            ["Cái – Cái (F-F)", "2 lỗ cái", "Nối trực tiếp 2 chân kim đực với nhau"]
          ]
        }
      },
      {
        tag: "An toàn",
        navLabel: "An toàn pin",
        slides: "",
        title: "An toàn Pin 18650 & 5 bước trước khi bật nguồn",
        images: [
          { src: "./assets/slides/batt_holder.jpg", caption: "Đế Pin 2S có công tắc KCD11 ngắt nguồn nhanh" },
          { src: "./assets/slides/batt_18650.jpg", caption: "Kiểm tra cực đầu nhô (+) và đáy phẳng (−) trước khi lắp" }
        ],
        analogy: "5 giây kiểm tra trước khi bật công tắc cứu bạn khỏi 1 giờ sửa cháy mạch.",
        bullets: [
          "Kiểm tra cực: Đầu nhô là (+), đáy phẳng vào lò xo (−).",
          "Không xả cạn: Dưới 6.2V (3.1V/cell) phải dừng và sạc.",
          "Tắt pin khi nạp: Cắm USB nạp code phải tắt công tắc pin.",
          "Cất nơi thoáng: Tránh làm rách vỏ co xanh của cell pin."
        ],
        deepDive: {
          title: "Checklist 5 bước bắt buộc trước mỗi lần bật công tắc KCD11",
          steps: [
            { head: "Nhìn màu dây nguồn (+ / −)", body: "Dây <b>Đỏ</b> từ công tắc đi đúng vào cọc <code>12V</code>; dây <b>Đen</b> đi đúng vào cọc <code>GND</code>. Không được chạm xước đồng 2 dây." },
            { head: "Xác nhận dây GND chung đã cắm chắc", body: "Dây đen nối từ <code>L298N GND</code> sang <code>Uno GND</code> (hoặc thanh xanh Breadboard) không bị lỏng." },
            { head: "Kiểm tra Jumper trên L298N", body: "Jumper <code>5V_EN</code> đang cắm; 2 jumper <code>ENA/ENB</code> đã tháo để cắm D5/D6." },
            { head: "Rà quanh 2 bánh cao su", body: "Không để dây Dupont thừa vướng vào lốp hay bánh răng motor." },
            { head: "Ngửi & sờ tay trong 3 giây đầu", body: "Bật công tắc mà thấy đèn LED Uno/L298N không sáng hoặc sờ nóng rát bất thường → <b>TẮT NGAY</b> và kiểm tra ngược cực." }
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
        title: "Giải phẫu Sa bàn & 5 Tình huống Mê cung",
        diagram: "maze_5cases",
        images: [
          { src: "./assets/slides/maze_map.png", caption: "Sa bàn chữ U & hành lang cho BTVN" },
          { src: "./assets/slides/car_real_maze.jpg", caption: "Xe MazeBot chạy thử giữa vách gỗ" }
        ],
        analogy: "Mọi mê cung phức tạp đều chỉ ghép lại từ 5 hình thái cơ bản: thẳng, cua 90°, ngã ba T, ngã tư và ngõ cụt.",
        bullets: [
          "Tự hành 100%: Không điều khiển tay khi vào sân.",
          "Vách gỗ phẳng: Phản xạ sóng siêu âm ổn định.",
          "5 tình huống: Nhận diện qua tổ hợp (dL, dF, dR).",
          "Mục tiêu: Tới đích nhanh và không quẹt tường."
        ],
        compareTable: {
          headers: ["Tình huống", "Dấu hiệu (dL, dF, dR)", "Hành động (Bám Trái)"],
          rows: [
            ["1. Hành lang thẳng", "dL nhỏ · dF thoáng · dR nhỏ", "Đi thẳng, giữ dL ≈ 12 cm"],
            ["2. Cua phải 90°", "dL nhỏ · dF < 15 · dR thoáng", "Xoay Phải 90°"],
            ["3. Ngã ba chữ T", "dL > 28 · dF < 15 · dR > 28", "Ưu tiên rẽ Trái"],
            ["4. Ngã tư", "Cả 3 hướng thoáng", "Ưu tiên rẽ Trái"],
            ["5. Ngõ cụt chữ U", "Cả 3 hướng đều gần tường", "Quay đầu 180°"]
          ]
        }
      },
      {
        tag: "BTVN 1",
        navLabel: "BTVN 1",
        slides: "",
        title: "BTVN 1: Code chuẩn đọc tuần tự 3 cảm biến",
        images: [
          { src: "./assets/slides/car_real_maze.jpg", caption: "Kiểm tra số đo L / F / R trên Serial Monitor" }
        ],
        analogy: "Mắt chưa sáng thì não không thể dẫn đường — hãy đo chuẩn cả 3 mắt trước khi ghép motor.",
        bullets: [
          "Trái: Trig D2 · Echo A1 (INPUT).",
          "Trước: Trig D3 · Echo A0 (INPUT).",
          "Phải: Trig D4 · Echo A2 (INPUT).",
          "Delay 30 ms: Tránh sóng 3 mắt dội nhiễu nhau."
        ],
        code: `// File mẫu hoàn chỉnh cho BTVN 1 (đọc 3 mắt HC-SR04)
const int TRIG_L = 2, ECHO_L = A1;
const int TRIG_F = 3, ECHO_F = A0;
const int TRIG_R = 4, ECHO_R = A2;

float readCm(int trig, int echo) {
  digitalWrite(trig, LOW);  delayMicroseconds(2);
  digitalWrite(trig, HIGH); delayMicroseconds(10);
  digitalWrite(trig, LOW);
  unsigned long d = pulseIn(echo, HIGH, 38000);
  return d == 0 ? 400.0 : (d * 0.0343) / 2.0;
}

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_L, OUTPUT); pinMode(ECHO_L, INPUT);
  pinMode(TRIG_F, OUTPUT); pinMode(ECHO_F, INPUT);
  pinMode(TRIG_R, OUTPUT); pinMode(ECHO_R, INPUT);
}

void loop() {
  float dL = readCm(TRIG_L, ECHO_L); delay(30);
  float dF = readCm(TRIG_F, ECHO_F); delay(30);
  float dR = readCm(TRIG_R, ECHO_R); delay(30);
  Serial.print("L:"); Serial.print(dL);
  Serial.print(" cm | F:"); Serial.print(dF);
  Serial.print(" cm | R:"); Serial.print(dR); Serial.println(" cm");
}`,
        codeExplain: [
          { code: "pinMode(ECHO_*, INPUT)", desc: "Cả 3 chân Echo (A1, A0, A2) đều dùng chế độ Digital INPUT." },
          { code: "delay(30); giữa mỗi mắt", desc: "Chờ sóng 40 kHz của mắt trước tan hết rồi mới đo mắt tiếp theo." },
          { code: "d == 0 ? 400.0 : ...", desc: "Viết gọn của if/else: timeout trả về 400 cm (đường thoáng)." }
        ]
      },
      {
        tag: "Thuật toán",
        navLabel: "Thuật toán",
        slides: "",
        title: "Bám tường · Bám thẳng · Khám phá mù",
        diagram: "maze_algo",
        widget: "maze",
        images: [
          { src: "./assets/slides/wall_follow.jpg", caption: "Quy tắc bám tường trái / phải" }
        ],
        analogy: "Bám tường giống như nhắm mắt đặt tay lên vách để tìm lối ra; Frontier SLAM giống như vừa đi vừa vẽ bản đồ giấy.",
        bullets: [
          "Bám Trái / Phải: Tắt hẳn mắt đối diện, bám 1 vách.",
          "Bám Thẳng: Cân sai số e = dR − dL đi giữa hành lang.",
          "Tự lùi chống kẹt: Lùi & xoay khi kẹt góc hẹp.",
          "Frontier SLAM: Dựng bản đồ mù & đi tới biên mới."
        ],
        deepDive: {
          title: "So sánh sâu để chọn đúng thuật toán cho xe của bạn",
          steps: [
            {
              head: "Bám Trái / Phải (Wall-Follow) — dễ thắng nhất cho người mới",
              body: "Chỉ phụ thuộc 2 cảm biến (Trước + 1 bên tường cần bám). Giải được 100% mê cung <b>liên thông</b>; chỉ bó tay nếu đích nằm trên “đảo” tách rời tường ngoài."
            },
            {
              head: "Bám Thẳng (Centering PID/P) — hạn chế lắc xe",
              body: "Dùng cả 3 mắt. Tính sai số <code>e = dR − dL</code> và bù lái <code>u = Kp × e</code>. Nếu <code>dR &gt; dL</code> (sát trái) thì tăng bánh trái, giảm bánh phải để trở về tâm."
            },
            {
              head: "Khám phá mù (Frontier SLAM) — không cần biết trước đích",
              body: "Vừa chạy vừa đánh dấu ô trống/tường trên bản đồ lưới, luôn ưu tiên đi tới ô ranh giới (frontier) gần nhất chưa từng quét. Có thể thử ngay trên <b>Giả lập Xe 3D</b>."
            }
          ]
        },
        compareTable: {
          headers: ["Thuật toán", "Cần biết đích?", "Số cảm biến", "Ưu điểm nổi bật"],
          rows: [
            ["Bám Trái / Phải", "Không", "2 mắt (tắt bên kia)", "Code ngắn, dễ chạy trên Uno"],
            ["Bám Thẳng", "Không", "3 mắt", "Ổn định, ít lắc ở hành lang"],
            ["Frontier SLAM", "Không", "3 mắt + bản đồ", "Tự vẽ bản đồ & tránh lặp"],
            ["Trémaux (DFS)", "Không", "3 mắt + đánh dấu", "Giải cả mê cung có vòng lặp"]
          ]
        }
      },
      {
        tag: "Cua & Kẹt",
        navLabel: "Cua & Thoát kẹt",
        slides: "",
        title: "Kỹ thuật Cua 90°, Quay đầu 180° & Tự thoát kẹt",
        images: [
          { src: "./assets/slides/wall_follow.jpg", caption: "Tiến qua mép tường rồi mới xoay 90° giúp xe không va góc cua" }
        ],
        analogy: "Đừng bẻ lái ngay khi vừa thấy mép tường — giống ô tô, phải tiến thêm nửa thân xe rồi mới đánh vô-lăng.",
        bullets: [
          "Lấy đà trước cua: Tiến 120–180 ms rồi mới xoay 90°.",
          "Chỉnh góc theo pin: Pin đầy xoay nhanh → giảm delay.",
          "Quay đầu 180°: Thường bằng ~1.8–2.0× thời gian 90°.",
          "Tự lùi chống kẹt: Nếu dF không đổi >1s → lùi & xoay."
        ],
        deepDive: {
          title: "Tại sao xe chạy 5 phút đầu cua chuẩn, sau lại cua thiếu?",
          steps: [
            {
              head: "Hiệu ứng sụt áp pin khi xoay theo thời gian (delay)",
              body: "Robot không có cảm biến góc (IMU) nên xoay 90° dựa vào <code>delay(320)</code>. Khi pin tụt từ 8.2V → 7.2V, tốc độ quay giảm → phải đo lại khi pin ở mức ~7.6V."
            },
            {
              head: "Cơ chế Tự lùi chống kẹt góc chéo",
              body: "Nếu xe bị húc chéo vào vách làm cảm biến đọc sai liên tục > 1 giây, kích hoạt chuỗi giải cứu: <code>lui(140)</code> 350 ms → <code>rePhai(150)</code> 250 ms rồi quay lại hành trình."
            }
          ]
        },
        code: `// Chuỗi cua Trái an toàn & giải cứu khi kẹt góc
void cuaTrai90() {
  tien(130);   delay(150); // Tiến qua mép tường khỏi quẹt bánh
  reTrai(150); delay(320); // Xoay 90° (chỉnh theo pin thực tế)
  tien(130);   delay(180); // Tiến vào hành lang mới
}

void thoatKet() {
  lui(140);    delay(350); // Lùi tạo khoảng trống xoay
  rePhai(150); delay(260); // Đổi góc tránh kẹt lại đúng chỗ cũ
}`,
        codeExplain: [
          { code: "tien(130); delay(150);", desc: "Đưa tâm trục 2 bánh vượt qua mép tường trước khi bắt đầu xoay." },
          { code: "reTrai(150); delay(320);", desc: "Con số 320 ms là giá trị tham khảo — hãy chỉnh tăng/giảm 20 ms mỗi lần thử." },
          { code: "lui(140); delay(350);", desc: "Lùi ngắn khi cảm biến bị dí sát tường hoặc rơi vào vùng mù <2 cm." }
        ]
      },
      {
        tag: "3 BTVN",
        navLabel: "3 BTVN",
        slides: "",
        title: "Lưu đồ Logic & Hướng dẫn nộp đủ 3 BTVN",
        diagram: "wall_flowchart",
        images: [
          { src: "./assets/slides/maze_map.png", caption: "Sơ đồ mê cung dùng để viết kịch bản logic cho BTVN 3" }
        ],
        analogy: "Vẽ rõ lưu đồ if / else trước khi code giúp bạn bắt đúng trường hợp rẽ trái, gặp tường trước và ngõ cụt.",
        bullets: [
          "BTVN 1 (Code): Đọc đủ 3 mắt Trái–Trước–Phải và in Serial.",
          "BTVN 2 (Lắp ráp): Đủ Uno + L298N + 2 Motor + 3 cảm biến.",
          "BTVN 3 (Logic): 1 file Docs lưu đồ & cách xử lý từng cua.",
          "Kiểm chứng ngay: Chạy thử ở chế độ Giả lập Xe 3D."
        ],
        compareTable: {
          headers: ["Bài", "Yêu cầu bắt buộc", "Sản phẩm nộp"],
          rows: [
            ["BTVN 1", "Code đọc 3 cảm biến L / F / R", "File .ino + ảnh Serial Monitor"],
            ["BTVN 2", "Lắp full xe, các linh kiện chạy đồng thời", "Video quay xe hoạt động song song"],
            ["BTVN 3", "Logic thuật toán giải mê cung (vd: bám trái)", "1 file Docs có lưu đồ & giải thích ngưỡng"]
          ]
        },
        codeTabs: [
          {
            label: "Bản cơ bản (Dễ hiểu)",
            note: "Gọn nhất để nộp và giải thích trong BTVN 3: ưu tiên rẽ theo vách trái.",
            code: `void loop() {
  float dL = readCm(2, A1); delay(25);
  float dF = readCm(3, A0); delay(25);
  if (dF < 15)      rePhai(150);        // Gặp tường trước
  else if (dL > 28) reTrai(145);        // Trái mở lối
  else if (dL < 9)  setMotor(160, 120); // Sát trái -> dạt phải
  else if (dL > 15) setMotor(120, 160); // Xa trái -> ép trái
  else              tien(150);          // Đẹp -> đi thẳng
}`
          },
          {
            label: "Bản hoàn chỉnh (Có chống kẹt)",
            note: "Bổ sung tiến lấy đà trước khi cua 90°, quay đầu ngõ cụt và tự lùi khi kẹt quá sát.",
            code: `void loop() {
  float dL = readCm(2, A1); delay(25);
  float dF = readCm(3, A0); delay(25);
  float dR = readCm(4, A2); delay(25);

  if (dF < 6) { lui(135); delay(300); rePhai(150); delay(260); }
  else if (dF < 15) {
    if (dR > 28) { rePhai(150); delay(320); }
    else         { rePhai(150); delay(620); } // Ngõ cụt 180°
  } else if (dL > 28) {
    tien(130); delay(140); reTrai(145); delay(320);
  } else if (dL < 9)  setMotor(160, 120);
  else if (dL > 15)   setMotor(120, 160);
  else                tien(150);
}`
          }
        ]
      },
      {
        tag: "Thi đấu",
        navLabel: "Thi đấu",
        slides: "",
        title: "Luật đua Maze Runner & Tinh chỉnh trước giờ G",
        images: [
          { src: "./assets/slides/arena_comp.png", caption: "Đấu trường thực tế cuộc thi Maze Runner" }
        ],
        analogy: "Xe thắng giải không phải xe chạy nhanh nhất ở đường thẳng — mà là xe vào cua mượt nhất và không bao giờ kẹt.",
        bullets: [
          "Giảm tốc trước cua: Hạ PWM khi dF < 30 cm để đỡ văng.",
          "Tăng tốc hành lang: Đường thoáng > 60 cm tăng PWM lên 200+.",
          "Pin đầy trước lượt chạy: Tránh sai lệch góc quay 90°.",
          "Lau sạch 2 lốp cao su: Bụi sàn làm xe trượt bánh khi cua."
        ],
        deepDive: {
          title: "Checklist 4 bước cuối cùng ngay trước vạch xuất phát",
          steps: [
            { head: "Đo điện áp pin ≥ 7.8V", body: "Nếu dưới 7.5V, thay cặp pin đã sạc đầy ngay để xe không bị hụt tốc giữa chừng." },
            { head: "Lau lốp & kiểm tra bánh Caster", body: "Phủi sạch bụi/tóc quấn trục bánh đa hướng giúp xe rẽ 90° trơn tru." },
            { head: "Kiểm tra nhanh 3 số đo L / F / R", body: "Đảm bảo không có dây jumper nào lỏng hoặc che trước mắt nhôm siêu âm." },
            { head: "Cố định chắc công tắc & đặt thẳng xe", body: "Đặt thân xe song song vách xuất phát 0° rồi mới gạt công tắc ON." }
          ]
        }
      }
    ],
    gallery: []
  }
};
