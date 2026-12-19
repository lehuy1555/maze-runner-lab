window.MAZEBOT_LESSONS = {
  arduino: {
    cards: [
      {
        tag: "Phần cứng",
        slides: "",
        title: "Board Arduino Uno R3",
        diagram: "uno_arch",
        images: [
          { src: "./assets/slides/uno_real.jpg", caption: "Góc 3/4: USB-B, Jack DC, ATmega328P" },
          { src: "./assets/slides/uno_top.jpg", caption: "Mặt trên board & các cụm linh kiện" }
        ],
        analogy: "Uno R3 là bộ não của xe: đọc cảm biến, xử lý logic, điều khiển motor.",
        bullets: [
          "CPU ATmega328P: 16 MHz, 32 KB Flash, tháo lắp được.",
          "Chip USB-UART: CH340/ATmega16U2 nạp code qua USB-B.",
          "Ổn áp trên board: Hạ nguồn 7–12V xuống 5V & 3.3V.",
          "Đèn báo: ON (nguồn), L (D13), TX/RX (Serial)."
        ],
        compareTable: {
          headers: ["Cụm", "Thông số", "Vai trò"],
          rows: [
            ["ATmega328P", "16 MHz · 32 KB", "Chạy chương trình chính"],
            ["USB-B / VIN", "5V USB · 7–12V", "Nạp code & cấp nguồn"],
            ["Digital / PWM", "14 chân (6 PWM)", "Điều khiển L298N & HC-SR04"],
            ["Analog A0–A5", "ADC 10-bit", "Đọc 0–1023 hoặc làm Digital"]
          ]
        }
      },
      {
        tag: "Pinout",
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
        compareTable: {
          headers: ["Nhóm chân", "Số hiệu", "Dùng trên MazeBot"],
          rows: [
            ["PWM (~)", "D5, D6", "ENA / ENB (tốc độ 2 bánh)"],
            ["Digital", "D8–D11", "IN1–IN4 (chiều quay L298N)"],
            ["Digital + Analog", "D2/A1, D3/A0, D4/A2", "Trig / Echo 3× HC-SR04"],
            ["Power", "5V, GND", "Cấp nguồn logic & mass chung"]
          ]
        },
        callout: {
          title: "Lưu ý chân Analog & PWM",
          text: "Chân Analog A0–A5 chỉ <b>đọc</b> (0–1023). Muốn xuất 0–255 phải dùng chân <b>PWM (~)</b>: 3, 5, 6, 9, 10, 11."
        }
      },
      {
        tag: "IDE & Nạp",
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
        compareTable: {
          headers: ["Lỗi", "Nguyên nhân", "Cách sửa"],
          rows: [
            ["Mất cổng COM", "Thiếu driver CH340 / cáp sạc", "Cài CH340, đổi cáp dữ liệu"],
            ["stk500 not in sync", "Sai COM hoặc vướng D0/D1", "Rút dây khỏi D0/D1 khi nạp"],
            ["Chữ lạ ở Serial", "Lệch tốc độ Baud", "Chọn lại đúng 9600 baud"]
          ]
        },
        callout: {
          title: "An toàn nguồn khi nạp",
          text: "Tắt công tắc pin 18650 khi cắm USB-B để tránh dòng motor dội ngược cổng USB."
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
        compareTable: {
          headers: ["Khối lệnh", "Số lần", "Nhiệm vụ"],
          rows: [
            ["Khai báo", "Đầu file", "Gán tên chân & biến chung"],
            ["setup()", "1 lần", "Cấu hình pinMode & Serial"],
            ["loop()", "Vô tận", "Sense → Process → React"],
            ["Hàm con", "Khi gọi", "Tái sử dụng, code gọn"]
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
        callout: {
          title: "3 lỗi cú pháp hay gặp",
          text: "Quên dấu <code>;</code> cuối dòng · Thiếu ngoặc <code>}</code> · Nhầm <code>=</code> với <code>==</code> trong <code>if</code>."
        }
      },
      {
        tag: "Tín hiệu",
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
        compareTable: {
          headers: ["Loại", "Chân Uno", "Hàm", "Giá trị"],
          rows: [
            ["Digital", "D0–D13", "digitalWrite / Read", "0V / 5V"],
            ["Analog In", "A0–A5", "analogRead()", "0 – 1023"],
            ["PWM (~)", "3,5,6,9,10,11", "analogWrite()", "0 – 255 (0–100%)"]
          ]
        },
        code: `analogWrite(5, 0);   // 0%   -> 0.0V (Dừng)
analogWrite(5, 127); // 50%  -> 2.5V (Vừa)
analogWrite(5, 255); // 100% -> 5.0V (Tối đa)`
      },
      {
        tag: "Breadboard",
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
          "Rãnh cách điện giữa: Ngắt hoàn toàn trái (a–e) với phải (f–j) để cắm IC / chia cực.",
          "Cắm đúng: 2 chân linh kiện (LED, trở) phải ở 2 hàng khác nhau, tránh chập mạch."
        ],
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
        slides: "",
        title: "Bài tập 1: Nháy LED D11 đúng 5 lần",
        widget: "led_breadboard",
        images: [
          { src: "./assets/slides/breadboard.jpg", caption: "Breadboard gắn LED + điện trở hạn dòng 220 Ω" }
        ],
        analogy: "Đặt vòng lặp for trong setup() để chạy hữu hạn 5 lần rồi dừng, không lặp lại trong loop().",
        bullets: [
          "Chân D11 OUTPUT: Cấp dòng qua trở 220 Ω bảo vệ LED.",
          "Cách 1 (gọn): Vòng for (i = 0; i < 5; i++) trong setup().",
          "Cách 2 (cờ): Biến đếm count & bool done trong loop().",
          "Đủ 2 nhịp: HIGH → delay → LOW → delay mới thấy chớp."
        ],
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
        callout: {
          title: "Lưu ý đấu LED thật",
          text: "Chân dài (+) nối D11 qua trở <b>220 Ω</b>; chân ngắn (−) nối GND để không cháy LED."
        }
      }
    ],
    gallery: []
  },

  ultrasonic: {
    cards: [
      {
        tag: "Cấu tạo",
        slides: "",
        title: "4 chân & Thông số HC-SR04",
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
        compareTable: {
          headers: ["Chân", "Kết nối", "Chế độ pinMode"],
          rows: [
            ["VCC / GND", "5V / GND", "Nguồn nuôi"],
            ["Trig", "D2 / D3 / D4", "OUTPUT (Phát xung)"],
            ["Echo", "A1 / A0 / A2", "INPUT (Nhận xung)"]
          ]
        }
      },
      {
        tag: "Nguyên lý",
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
        ]
      },
      {
        tag: "Công thức",
        slides: "",
        title: "Tính khoảng cách (Ví dụ 20 cm)",
        widget: "ultrasonic",
        images: [
          { src: "./assets/slides/hcsr04_20cm.jpg", caption: "Sóng đi 588 µs + về 588 µs = 1176 µs → 20 cm" }
        ],
        analogy: "Âm thanh đi cả lượt ĐẾN và lượt VỀ nên công thức bắt buộc phải chia 2.",
        bullets: [
          "Vận tốc âm: 343 m/s = 0.0343 cm/µs.",
          "Công thức: d = (duration × 0.0343) / 2 (cm).",
          "Ví dụ 20 cm: ~1166 µs → ra đúng 20.0 cm.",
          "Chống nhiễu chéo: Đặt 3 mắt góc ±42°, đo cách 30 ms."
        ],
        compareTable: {
          headers: ["Cự ly", "Echo (µs)", "Kết quả"],
          rows: [
            ["10 cm", "~583 µs", "10.0 cm"],
            ["15 cm (Ngưỡng rẽ)", "~875 µs", "15.0 cm"],
            ["20 cm (chuẩn)", "~1166 µs", "20.0 cm"],
            ["> 400 cm", "0 (Timeout)", "Ngoài tầm đo"]
          ]
        },
        callout: {
          title: "Lưu ý khai báo chân Echo",
          text: "Chân <b>Echo</b> là chân NHẬN nên bắt buộc khai báo <code>pinMode(echo, INPUT);</code> (tránh khai báo nhầm OUTPUT)."
        }
      },
      {
        tag: "Hàm pulseIn()",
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
        compareTable: {
          headers: ["Tham số", "Kiểu", "Ý nghĩa"],
          rows: [
            ["pin", "int (A0–A2)", "Chân Echo đã đặt INPUT"],
            ["value", "HIGH", "Đo độ rộng xung dương"],
            ["timeout", "38000 µs", "Tương đương max ~400 cm"],
            ["Trả về", "unsigned long", "0 nếu quá hạn timeout"]
          ]
        },
        code: `float readDistanceCm(int trigPin, int echoPin) {
  digitalWrite(trigPin, LOW);  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH); delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  unsigned long d = pulseIn(echoPin, HIGH, 38000);
  if (d == 0) return 400.0; // Ngoài tầm -> thoáng
  return (d * 0.0343) / 2.0;
}`,
        callout: {
          title: "Tránh lỗi kẹt xe do d == 0",
          text: "Quên kiểm tra <code>if (d == 0) return 400.0;</code> sẽ tính ra <b>0 cm</b> khiến xe tưởng đâm tường!"
        }
      }
    ],
    gallery: []
  },

  l298n: {
    cards: [
      {
        tag: "Vai trò",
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
          "Đảo cực tự động: Đảo chiều dòng qua motor bằng tín hiệu logic.",
          "Tản nhiệt đen: Giải nhiệt khi robot chạy tải nặng."
        ]
      },
      {
        tag: "Chân cắm",
        slides: "",
        title: "Cọc OUT1–4 & 6 chân logic",
        widget: "hbridge",
        images: [
          { src: "./assets/slides/l298n_pins.jpg", caption: "Định vị OUT1–4, 12V/GND/5V và ENA–ENB" }
        ],
        analogy: "2 hông ra motor (OUT); cạnh trước gồm nửa nguồn công suất (to) & nửa 6 kim tín hiệu từ Uno.",
        bullets: [
          "OUT1–OUT2 (Trái): Nối 2 dây Motor Trái.",
          "OUT3–OUT4 (Phải): Nối 2 dây Motor Phải.",
          "12V / GND / 5V: Vào Pin 7.4V, xuất +5V cho Uno.",
          "6 kim điều khiển: ENA · IN1 · IN2 · IN3 · IN4 · ENB."
        ]
      },
      {
        tag: "Bảng chân lý",
        slides: "",
        title: "Tiến · Lùi · Phanh · PWM",
        widget: "hbridge",
        images: [
          { src: "./assets/slides/l298n_real.jpg", caption: "Module L298N thực tế với jumper 5V" }
        ],
        analogy: "IN1/IN2 đối xứng như 2 công tắc: (1,0) chạy Tiến, (0,1) chạy Lùi, giống nhau thì Dừng.",
        bullets: [
          "IN = (1, 0): Motor quay Tiến theo PWM.",
          "IN = (0, 1): Motor quay Lùi theo PWM.",
          "IN = (0, 0) / (1, 1): Cùng điện thế → Motor dừng.",
          "ENA / ENB (PWM): Băm xung 0–255 chỉnh tốc độ."
        ],
        compareTable: {
          headers: ["IN1/3", "IN2/4", "ENA/B", "Trạng thái"],
          rows: [
            ["HIGH (1)", "LOW (0)", "150–255", "Quay Tiến"],
            ["LOW (0)", "HIGH (1)", "150–255", "Quay Lùi"],
            ["LOW (0)", "LOW (0)", "Bất kỳ", "Dừng / Thả trôi"],
            ["Bất kỳ", "Bất kỳ", "0", "Ngắt kênh"]
          ]
        },
        code: `digitalWrite(8, HIGH); digitalWrite(9, LOW);  // Kênh A Tiến
analogWrite(5, 160);                          // Tốc độ ~63%`
      },
      {
        tag: "Đấu nối",
        slides: "",
        title: "Nối Uno – L298N – 2 Motor",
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
        ]
      }
    ],
    gallery: []
  },

  mechanics: {
    cards: [
      {
        tag: "2 Tầng",
        slides: "",
        title: "Cấu trúc khung 2 tầng",
        diagram: "chassis_layers",
        images: [
          { src: "./assets/slides/car_cad.png", caption: "Bản vẽ CAD phân tầng T1 (nặng) & T2 (logic)" }
        ],
        analogy: "Đặt Pin & Motor nặng ở Tầng 1 hạ trọng tâm; đưa Uno & Breadboard lên Tầng 2 chống nhiễu.",
        bullets: [
          "Tầng 1 (Dưới): 3× HC-SR04, 2 Motor TT, Pin, L298N.",
          "Tầng 2 (Trên): Arduino Uno R3 & Breadboard 400 lỗ.",
          "Cọc đồng M3: Giữ khoảng hở 35–40 mm luồn dây.",
          "Trọng tâm thấp: Xe bám sàn tốt, ít trượt khi cua."
        ],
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
        slides: "",
        title: "Mica & Cọc đồng M3",
        diagram: "tmount_assembly",
        images: [
          { src: "./assets/slides/chassis_newe.jpg", caption: "Tấm Mica cắt laser & bộ trụ đồng M3" }
        ],
        analogy: "Khung Mica nhẹ, cách điện; nhớ bóc giấy bảo vệ và siết đều 4 trụ đồng cho khung phẳng.",
        bullets: [
          "Vật liệu Mica: Nhẹ, dễ khoan lắp, cách điện an toàn.",
          "Trụ đồng M3: Cố định cứng 2 tầng, dễ tháo sửa.",
          "Gá chữ T motor: Siết đều 2 bên để bánh không xéo.",
          "Đi dây gọn: Luồn qua khe giữa thân xe."
        ],
        callout: {
          title: "Lỗi cơ khí hay làm xe đi lệch",
          text: "Siết lệch ốc gá chữ T hoặc <b>chưa bóc lớp giấy nâu Mica</b> làm 2 bánh không song song 0°, khiến xe tự dạt dù đặt cùng PWM."
        }
      },
      {
        tag: "Động cơ",
        slides: "",
        title: "Motor DC giảm tốc TT",
        diagram: "tt_gearbox",
        images: [
          { src: "./assets/slides/tt_motor.jpg", caption: "Động cơ vàng TT tỉ số truyền 1:48" }
        ],
        analogy: "Hộp số 1:48 giảm vòng quay nhưng tăng lực kéo gấp 48 lần để xe đề-pa khỏe từ 0.",
        bullets: [
          "Điện áp chạy: 3–9V (tối ưu với pin 7.4V qua L298N).",
          "Tỉ số truyền 1:48: Đủ mô-men kéo cả xe 2 tầng.",
          "Hàn tụ / dây chắc: Tránh tuột dây khi rung lắc.",
          "Đảo chiều: Chỉ cần đảo cực điện từ OUT1–4."
        ],
        callout: {
          title: "Mẹo bảo vệ lá đồng motor TT",
          text: "Lá đồng hàn dây rất giòn: sau khi hàn nên cố định dây bằng <b>dây rút hoặc keo nến</b> vào thân nhựa vàng để tránh gãy chân."
        }
      },
      {
        tag: "Di chuyển",
        slides: "",
        title: "Bánh xe & Lái vi sai",
        widget: "diff_drive",
        images: [
          { src: "./assets/slides/wheel_yellow.jpg", caption: "2 bánh gai chủ động + bánh caster đa hướng" }
        ],
        analogy: "Không cần vô-lăng: chỉ cần cho 2 bánh quay lệch tốc độ là xe tự cua hoặc xoay tại chỗ.",
        bullets: [
          "Đi thẳng: 2 bánh quay cùng chiều, bằng tốc độ.",
          "Cua mềm: 1 bánh nhanh, 1 bánh chậm hơn.",
          "Xoay tại chỗ: 2 bánh quay ngược chiều nhau.",
          "Bánh caster: Đỡ mũi xe, giảm ma sát khi rẽ."
        ],
        compareTable: {
          headers: ["Chuyển động", "Bánh Trái (vL)", "Bánh Phải (vR)"],
          rows: [
            ["Đi thẳng", "+180 (Tiến)", "+180 (Tiến)"],
            ["Cua mềm Trái", "+90 (Chậm)", "+180 (Nhanh)"],
            ["Xoay tại chỗ Trái", "−160 (Lùi)", "+160 (Tiến)"],
            ["Xoay tại chỗ Phải", "+160 (Tiến)", "−160 (Lùi)"]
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
        slides: "",
        title: "1 Pin nuôi cả Motor & Uno",
        diagram: "power_tree",
        widget: "power",
        images: [
          { src: "./assets/slides/batt_18650.jpg", caption: "2 cell Li-ion 18650 nối tiếp: 7.4V – 8.4V" }
        ],
        analogy: "Tận dụng ổn áp 78M05 sẵn có trên L298N để hạ 7.4V xuống +5V sạch nuôi Uno & cảm biến.",
        bullets: [
          "2× 18650 nối tiếp: 7.4V danh định (đầy ~8.4V).",
          "Dương Pin → 12V L298N: Nuôi trực tiếp 2 Motor TT.",
          "Jumper 5V cắm: Cọc 5V L298N xuất +5V ổn định.",
          "Lên Breadboard (+): Chia đều cho Uno & 3× HC-SR04."
        ]
      },
      {
        tag: "Bắt buộc",
        slides: "",
        title: "Quy tắc nối chung Mass (GND)",
        widget: "power",
        images: [
          { src: "./assets/slides/batt_holder.jpg", caption: "Đế Pin 2S có công tắc bật/tắt" }
        ],
        analogy: "GND là mốc 0V chung. Thiếu dây GND nối Uno ↔ L298N, tín hiệu điều khiển sẽ mất tác dụng.",
        bullets: [
          "Nối thông 0V: Pin (−) = L298N GND = Uno GND.",
          "Dùng đúng cực: Lắp ngược pin dễ cháy IC 78M05.",
          "Gắn công tắc: Ngắt nhanh khi nạp code hoặc sự cố.",
          "Rút nguồn USB: Tránh xung điện motor khi thử tải."
        ]
      },
      {
        tag: "Thực chiến",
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
            ["Uno tự reset / đèn nháy khi xe đề-pa", "Pin tụt áp hoặc thiếu tụ lọc nguồn", "Sạc pin đầy, tách bớt xung tăng tốc đột ngột"],
            ["Gọi tien() nhưng 1 bánh tiến, 1 bánh lùi", "Đấu ngược cực dây OUT của 1 motor", "Đổi chỗ 2 dây OUT bên quay ngược (hoặc đảo IN)"],
            ["Serial báo toàn 0 cm hoặc 400 cm", "Echo khai báo nhầm OUTPUT / quên check d==0", "Đặt pinMode(echo, INPUT) + if(d==0) return 400"],
            ["Cắm USB không thấy cổng COM", "Thiếu driver CH340 / cáp chỉ sạc", "Cài lại driver CH340, đổi cáp dữ liệu"]
          ]
        },
        callout: {
          title: "Mẹo đo kiểm nhanh bằng đồng hồ VOM",
          text: "Đo 2 cực pin phải đạt <b>≥ 7.4V</b> (đầy ~8.4V) và kiểm tra thông mạch giữa <b>Pin (−), L298N GND, Uno GND</b> trước khi chạy."
        }
      },
      {
        tag: "Dây cắm",
        slides: "",
        title: "Quy ước màu dây Jumper",
        images: [
          { src: "./assets/slides/jumpers.jpg", caption: "Dây Dupont Đực-Đực, Đực-Cái, Cái-Cái" }
        ],
        analogy: "Quy ước màu chặt chẽ giúp dò mạch trong 3 giây và tránh cắm nhầm cháy board.",
        bullets: [
          "Chỉ dây ĐỎ: Cho nguồn dương (+5V / +7.4V).",
          "Chỉ dây ĐEN: Cho nguồn âm / Mass (GND).",
          "Màu khác: Dành riêng cho dây tín hiệu Trig/Echo/PWM.",
          "Bó gọn dây: Tránh chạm vào bánh xe khi chạy."
        ]
      }
    ],
    gallery: []
  },

  maze: {
    cards: [
      {
        tag: "Sân đấu",
        slides: "",
        title: "Bản đồ & Xe thực tế",
        images: [
          { src: "./assets/slides/maze_map.png", caption: "Sa bàn chữ U & hành lang cho BTVN" },
          { src: "./assets/slides/car_real_maze.jpg", caption: "Xe MazeBot chạy thử giữa vách gỗ" }
        ],
        analogy: "Mê cung gồm các hành lang vuông góc 90°, ngã rẽ chữ T và vạch Đích cần tìm đường tự động.",
        bullets: [
          "Không điều khiển tay: Xe tự chạy hoàn toàn bằng code.",
          "Cua 90° & ngõ cụt: Thử thách độ nhạy 3 cảm biến.",
          "Vách gỗ phẳng: Phản xạ sóng siêu âm ổn định.",
          "Mục tiêu: Tới đích nhanh và không va chạm."
        ]
      },
      {
        tag: "BTVN 1",
        slides: "",
        title: "Code đọc 3 cảm biến",
        images: [
          { src: "./assets/slides/car_real_maze.jpg", caption: "Kiểm tra số đo L / F / R trên Serial Monitor" }
        ],
        analogy: "Trước khi cho xe chạy mê cung, bắt buộc đọc chuẩn 3 khoảng cách Trái – Trước – Phải.",
        bullets: [
          "Trái: Trig D2 · Echo A1 (INPUT).",
          "Trước: Trig D3 · Echo A0 (INPUT).",
          "Phải: Trig D4 · Echo A2 (INPUT).",
          "Delay 30 ms: Tránh sóng 3 mắt dội nhiễu nhau."
        ],
        code: `float dL = readDistanceCm(2, A1);
float dF = readDistanceCm(3, A0);
float dR = readDistanceCm(4, A2);
Serial.print("L:"); Serial.print(dL);
Serial.print(" F:"); Serial.print(dF);
Serial.print(" R:"); Serial.println(dR);
delay(30);`
      },
      {
        tag: "Thuật toán",
        slides: "",
        title: "Bám tường & Khám phá mù",
        diagram: "maze_algo",
        widget: "maze",
        images: [
          { src: "./assets/slides/wall_follow.jpg", caption: "Quy tắc bám tường trái / phải" }
        ],
        analogy: "Bám tường đơn giản cho mê cung liên thông; Khám phá mù (Frontier SLAM) quét & tìm biên chưa biết.",
        bullets: [
          "Bám Trái / Phải: Ưu tiên rẽ theo 1 vách cố định.",
          "Bám Thẳng: Cân bằng dR − dL để xe chạy giữa.",
          "Tự lùi chống kẹt: Lùi & xoay khi kẹt góc hẹp.",
          "Frontier SLAM: Dựng bản đồ mù & đi tới biên mới."
        ],
        compareTable: {
          headers: ["Thuật toán", "Cần biết đích?", "Ưu điểm"],
          rows: [
            ["Bám Trái / Phải", "Không", "Code ngắn, dễ chạy trên Uno"],
            ["Bám Thẳng", "Không", "Ổn định, ít lắc ở hành lang"],
            ["Frontier SLAM", "Không", "Tự vẽ bản đồ & tránh lặp"],
            ["Trémaux (DFS)", "Không", "Đánh dấu ngã rẽ, hợp Uno"]
          ]
        }
      },
      {
        tag: "3 BTVN",
        slides: "",
        title: "Lưu đồ Logic & Tổng hợp 3 BTVN",
        diagram: "wall_flowchart",
        images: [
          { src: "./assets/slides/maze_map.png", caption: "Sơ đồ mê cung dùng để viết kịch bản logic cho BTVN 3" }
        ],
        analogy: "Vẽ rõ lưu đồ if / else trước khi code giúp bạn bắt đúng trường hợp rẽ trái, gặp tường trước và ngõ cụt.",
        bullets: [
          "BTVN 1 (Code): Đọc đủ 3 mắt Trái–Trước–Phải và in ra Serial Monitor.",
          "BTVN 2 (Lắp ráp): Lắp đủ Uno + L298N + 2 Motor + 3 Cảm biến chạy song song.",
          "BTVN 3 (Logic): Viết 1 file Docs mô tả lưu đồ & cách xử lý từng góc cua.",
          "Kiểm tra chéo: Chạy thử ngay trên Giả lập Xe 3D để tối ưu ngưỡng."
        ],
        compareTable: {
          headers: ["Bài", "Yêu cầu bắt buộc", "Sản phẩm nộp"],
          rows: [
            ["BTVN 1", "Code đọc 3 cảm biến L / F / R", "File .ino + ảnh Serial Monitor"],
            ["BTVN 2", "Lắp full xe, các linh kiện chạy đồng thời", "Video quay xe hoạt động song song"],
            ["BTVN 3", "Logic thuật toán giải mê cung (vd: bám trái)", "1 file Docs có lưu đồ & giải thích"]
          ]
        },
        code: `// Khung code tổng hợp gợi ý BTVN 1 + 2 + 3 (Bám tường Trái)
const int ENA = 5, ENB = 6, IN1 = 8, IN2 = 9, IN3 = 10, IN4 = 11;
const int TRIG_L = 2, ECHO_L = A1;
const int TRIG_F = 3, ECHO_F = A0;

void loop() {
  float dL = readDistanceCm(TRIG_L, ECHO_L);
  float dF = readDistanceCm(TRIG_F, ECHO_F);
  if (dF < 15)      rePhai(150);        // Gặp tường trước
  else if (dL > 28) reTrai(145);        // Trái mở lối
  else if (dL < 9)  setMotor(160, 120); // Sát trái -> chỉnh phải
  else if (dL > 15) setMotor(120, 160); // Xa trái -> ép trái
  else              tien(150);          // Đẹp -> đi thẳng
  delay(30);
}`
      },
      {
        tag: "Thi đấu",
        slides: "",
        title: "Luật đua Maze Runner",
        images: [
          { src: "./assets/slides/arena_comp.png", caption: "Đấu trường thực tế cuộc thi Maze Runner" }
        ],
        analogy: "Hoàn thiện từ khung cơ khí, đấu dây sạch đến thuật toán mượt để đạt tốc độ cao nhất.",
        bullets: [
          "Tối ưu tốc độ: Tăng PWM khi đường thẳng thoáng.",
          "Giảm tốc trước cua: Hạ PWM khi dF < 30 cm.",
          "Kiểm tra pin đầy: Pin yếu làm lệch tốc 2 bánh.",
          "Ghi log & tinh chỉnh: Dùng Serial Monitor cân ngưỡng."
        ]
      }
    ],
    gallery: []
  }
};
