window.MAZEBOT_DATA = {
  courseTitle: "STEM CLASS 2025 — Robot Dò Mê Cung",
  totalSlides: 39,
  overviewCamera: { pos: [-5.8, 4.9, 6.4], target: [-0.15, 0.95, 0.0] },
  modules: [
    {
      id: "arduino",
      order: 1,
      name: "Não bộ: Arduino Uno R3 & IDE",
      shortName: "Arduino Uno R3",
      subtitle: "Tầng 2 phía sau • Vi điều khiển, Pinout & Nạp code",
      slides: "",
      color: "#0e7490",
      cameraPose: { pos: [3.7, 3.6, 3.4], target: [1.30, 1.72, 0.0] },
      summary: "Não bộ ở Tầng 2 nhận dữ liệu từ 3 mắt siêu âm (Sense), xử lý thuật toán (Process) và xuất lệnh sang L298N (React).",
      overviewPoints: [
        "Nhìn hiểu ngay 4 phần trên mạch Uno R3 & 3 nhóm chân cắm.",
        "Học vỡ lòng code từ con số 0: biến, dấu ;, ngoặc { }, if/else, vòng for.",
        "Nắm chắc mẹo “Tôi là Uno” để không bao giờ nhầm INPUT và OUTPUT.",
        "Tự cắm & code nháy đèn LED 5 lần trên Breadboard + đọc Serial Monitor."
      ],
      visualGallery: [],
      wiringDiagramImg: { img: "./assets/slides/uno_pins_3types.png", caption: "3 nhóm chân chính trên Arduino Uno R3" },
      visualDiagram: `
        <svg viewBox="0 0 320 84" class="blk-diagram-svg" aria-label="Sơ đồ Sense Process React">
          <rect x="6" y="10" width="84" height="46" rx="8" fill="#2d2522" stroke="#cf7b57" stroke-width="1.5"/>
          <text x="48" y="30" fill="#f3e9e1" font-size="11.5" font-weight="700" text-anchor="middle">1. SENSE</text>
          <text x="48" y="45" fill="#c5b6ac" font-size="10" text-anchor="middle">3× HC-SR04</text>
          <path d="M92 33 L114 33" stroke="#cf7b57" stroke-width="2"/>
          <rect x="118" y="6" width="86" height="54" rx="8" fill="#cf7b57"/>
          <text x="161" y="28" fill="#fff" font-size="11.5" font-weight="700" text-anchor="middle">2. PROCESS</text>
          <text x="161" y="44" fill="#fef4ec" font-size="10" text-anchor="middle">Arduino Uno R3</text>
          <path d="M206 33 L228 33" stroke="#cf7b57" stroke-width="2"/>
          <rect x="232" y="10" width="82" height="46" rx="8" fill="#2d2522" stroke="#cf7b57" stroke-width="1.5"/>
          <text x="273" y="30" fill="#f3e9e1" font-size="11.5" font-weight="700" text-anchor="middle">3. REACT</text>
          <text x="273" y="45" fill="#c5b6ac" font-size="10" text-anchor="middle">L298N → Bánh</text>
          <text x="160" y="76" fill="currentColor" font-size="10" text-anchor="middle" opacity="0.75">Chu trình Robot tự hành không cần con người</text>
        </svg>
      `,
      subparts: [
        {
          id: "atmega",
          num: 1,
          name: "IC ATmega328P",
          badge: "Lõi 16 MHz",
          photo: "./assets/slides/uno_real.jpg",
          pos3d: [0.96, 1.75, 0.24],
          shortDesc: "Chạy setup() 1 lần lúc khởi động và lặp vô tận hàm loop().",
          spec: "5V Logic · 32KB Flash · setup() + loop()"
        },
        {
          id: "usb",
          num: 2,
          name: "Cổng USB-B & CH340",
          badge: "Nạp Sketch",
          photo: "./assets/slides/ide_ui.png",
          pos3d: [2.18, 1.88, -0.26],
          shortDesc: "Cài IDE + Driver CH340 → Chọn COM → Ctrl+R kiểm tra → Ctrl+U nạp.",
          spec: "Serial 9600 · Driver CH340 · Ctrl+R / U"
        },
        {
          id: "pwm",
          num: 3,
          name: "Chân Digital & PWM (~)",
          badge: "D0 – D13",
          photo: "./assets/slides/sig_pwm.gif",
          pos3d: [1.35, 1.84, -0.66],
          shortDesc: "Digital xuất 0/1; chân dấu ~ (3,5,6,9,10,11) băm xung PWM 0–255.",
          spec: "D5, D6 (~) → ENA/B | D8–11 → IN1–4"
        },
        {
          id: "analog",
          num: 4,
          name: "Power & Analog A0–A5",
          badge: "Nguồn & ADC",
          photo: "./assets/slides/uno_pins_3types.png",
          pos3d: [1.15, 1.84, 0.66],
          shortDesc: "Cấp 5V/GND và đọc cảm biến (0–1023) hoặc làm chân Echo.",
          spec: "5V / GND / Vin · A0–A2 → Echo"
        }
      ],
      visualCards: [
        { tag: "Phần cứng", title: "Làm quen Board Uno R3", desc: "Chip não · Cổng USB · 4 đèn báo & Volt/mA." },
        { tag: "Chân cắm", title: "Sơ đồ chân Uno R3", desc: "POWER · DIGITAL · Chân dấu ~ · ANALOG." },
        { tag: "IDE & Nạp", title: "Cài & 4 bước nạp code", desc: "CH340 → Chọn COM → Tích ✓ → Mũi tên →." },
        { tag: "Vỡ lòng code", title: "Học code từ con số 0", desc: "Biến · dấu ; · { } · if/else · vòng for." },
        { tag: "Khung sườn", title: "setup() · loop() & I/O", desc: "Quy tắc “Tôi là Uno” chọn INPUT/OUTPUT." },
        { tag: "Tín hiệu", title: "Digital · Analog · PWM", desc: "Công tắc · Núm loa · Chỉnh nhanh chậm 0–255." },
        { tag: "Breadboard", title: "Breadboard (Bảng cắm thử)", desc: "Cột dọc (+/−) · Hàng ngang 5 lỗ." },
        { tag: "Thực hành", title: "Nháy đèn LED 5 lần", desc: "Chân dài (+) · Trở 220 Ω · 2 lần delay()." },
        { tag: "Xem log", title: "Serial Monitor", desc: "Cửa sổ xem số đo xe gửi về laptop." }
      ],
      pitfall: {
        title: "Lưu ý chân Analog & PWM",
        text: "Chân Analog không xuất được 0–255. Thực tế A0–A5 chỉ <b>đọc</b> 0–1023; chân xuất xung 0–255 là <b>PWM (~)</b> gồm 3, 5, 6, 9, 10, 11."
      },
      wiring: [
        { from: "5V / GND", to: "Breadboard / Cảm biến", note: "Nguồn logic 5V & mass chung" },
        { from: "D5 (~), D6 (~)", to: "L298N ENA, ENB", note: "PWM chỉnh tốc độ 2 bánh" },
        { from: "D8, D9, D10, D11", to: "L298N IN1–IN4", note: "Đảo chiều 2 động cơ" },
        { from: "D3/A0, D2/A1, D4/A2", to: "3× HC-SR04", note: "Trig / Echo Trước, Trái, Phải" }
      ],
      code: `// Bài 1: Nháy đèn LED chân 11 đúng 5 lần
const int CHAN_LED = 11; // Đặt tên cho chân số 11

void setup() {
  Serial.begin(9600);
  pinMode(CHAN_LED, OUTPUT); // Uno cấp điện ra LED

  // Đếm từ lần 1 đến lần 5
  for (int i = 1; i <= 5; i++) {
    digitalWrite(CHAN_LED, HIGH); // Bật sáng
    delay(500);                   // Chờ nửa giây
    digitalWrite(CHAN_LED, LOW);  // Tắt đèn
    delay(500);                   // Chờ nửa giây
    Serial.println(i);
  }
}

void loop() {
  // Để trống nên đèn chỉ nháy đúng 5 lần
}`,
      quiz: [
        {
          q: "Trong code Arduino, dấu nào bắt buộc phải đặt ở cuối mỗi câu lệnh (nếu quên sẽ báo lỗi đỏ)?",
          options: ["Dấu phẩy (,)", "Dấu chấm phẩy (;)", "Dấu hai chấm (:)", "Dấu hỏi (?)"],
          answer: 1,
          explain: "Dấu chấm phẩy (;) báo kết thúc một câu lệnh trong Arduino."
        },
        {
          q: "Muốn chỉnh tốc độ bánh xe từ 0 đến 255 bằng lệnh analogWrite(), ta phải cắm vào nhóm chân nào trên Uno?",
          options: ["Chân POWER (Vin)", "Chân ANALOG (A0–A5)", "Chân DIGITAL có dấu ngã (~): 3, 5, 6, 9, 10, 11", "Chân Reset"],
          answer: 2,
          explain: "Chỉ 6 chân có ký hiệu dấu ngã (~) mới chỉnh được mức mạnh/yếu 0–255."
        },
        {
          q: "Hàm setup() khác hàm loop() ở điểm nào?",
          options: [
            "setup() chạy đúng 1 lần lúc bật điện, còn loop() lặp lại mãi mãi",
            "setup() lặp lại mãi mãi, loop() chỉ chạy 1 lần",
            "Cả hai chỉ chạy 1 lần",
            "Không khác gì nhau"
          ],
          answer: 0,
          explain: "setup() dùng để chuẩn bị ban đầu (1 lần); loop() chứa việc chính lặp đi lặp lại liên tục."
        },
        {
          q: "Khi cắm đèn LED lên Breadboard, nếu cắm cả 2 chân LED vào cùng 1 hàng ngang 5 lỗ (ví dụ 3a và 3c) thì sao?",
          options: [
            "Đèn sáng gấp đôi",
            "Đèn bị nối tắt bởi thanh đồng bên dưới nên không sáng",
            "Mạch tự chạy nhanh hơn",
            "Không ảnh hưởng gì"
          ],
          answer: 1,
          explain: "5 lỗ trên cùng một hàng a–e được nối thông nhau; phải cắm 2 chân LED ở 2 hàng khác nhau."
        }
      ]
    },
    {
      id: "ultrasonic",
      order: 2,
      name: "Mắt thần: 3× Siêu âm HC-SR04",
      shortName: "3× HC-SR04",
      subtitle: "Vành mũi Tầng 1 • Sóng siêu âm 40 kHz Trái – Trước – Phải",
      slides: "",
      color: "#2563eb",
      cameraPose: { pos: [-6.4, 3.0, 3.8], target: [-3.2, 0.95, 0.0] },
      summary: "3 mắt gắn vành mũi Tầng 1 phát sóng 40 kHz, đo thời gian sóng dội lại để tính khoảng cách tới tường.",
      overviewPoints: [
        "Hiểu 4 chân VCC – Trig – Echo – GND và khoảng đo được 2 cm – 400 cm.",
        "Nắm nguyên lý tiếng vang (như loài dơi) & lý do công thức phải chia 2.",
        "Viết được hàm đo khoảng cách đơn giản với pulseIn(..., HIGH, 38000).",
        "Biết cách đo 3 mắt cách nhau 30 ms và lấy trung bình cộng 3 lần cho êm số."
      ],
      visualGallery: [],
      wiringDiagramImg: { img: "./assets/slides/hcsr04_wave.jpg", caption: "Nguyên lý phát sóng siêu âm & thu phản xạ từ vật cản" },
      visualDiagram: `
        <svg viewBox="0 0 320 84" class="blk-diagram-svg" aria-label="Nguyên lý Trig Echo">
          <rect x="6" y="10" width="76" height="46" rx="8" fill="#2563eb"/>
          <text x="44" y="29" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">Trig HIGH</text>
          <text x="44" y="44" fill="#dbeafe" font-size="10.5" text-anchor="middle">10 µs</text>
          <path d="M84 33 L104 33" stroke="#cf7b57" stroke-width="2"/>
          <rect x="106" y="10" width="96" height="46" rx="8" fill="#2d2522" stroke="#ecc77f" stroke-width="1.5"/>
          <text x="154" y="29" fill="#ecc77f" font-size="11" font-weight="700" text-anchor="middle">8 xung 40 kHz</text>
          <text x="154" y="44" fill="#f3e9e1" font-size="10" text-anchor="middle">Đi → Dội tường ←</text>
          <path d="M204 33 L224 33" stroke="#cf7b57" stroke-width="2"/>
          <rect x="226" y="10" width="88" height="46" rx="8" fill="#cf7b57"/>
          <text x="270" y="29" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">Echo (µs)</text>
          <text x="270" y="44" fill="#fef4ec" font-size="10" text-anchor="middle">d = t × 0.0343 / 2</text>
          <text x="160" y="75" fill="currentColor" font-size="10" text-anchor="middle" opacity="0.75">Sóng siêu âm >20 kHz · Vận tốc âm thanh 340 m/s = 0.0343 cm/µs</text>
        </svg>
      `,
      subparts: [
        {
          id: "emitter",
          num: 1,
          name: "Ống phát siêu âm (T)",
          badge: "40 kHz",
          photo: "./assets/slides/hcsr04_wave.jpg",
          pos3d: [-3.52, 1.00, -0.27],
          shortDesc: "Phát 8 chu kỳ sóng 40 kHz khi chân Trig nhận xung HIGH 10 µs.",
          spec: "40 kHz · Góc ~15° · Tầm 2–400 cm"
        },
        {
          id: "receiver",
          num: 2,
          name: "Ống thu hồi âm (R)",
          badge: "Đo 2 lượt",
          photo: "./assets/slides/hcsr04_20cm.jpg",
          pos3d: [-3.52, 1.00, 0.27],
          shortDesc: "Hứng sóng dội từ tường; thời gian Echo đo bằng pulseIn() phải chia 2.",
          spec: "d = duration × 0.0343 / 2 (cm)"
        },
        {
          id: "pcb",
          num: 3,
          name: "Bo xử lý & Giá đỡ",
          badge: "Tầng 1 mũi",
          photo: "./assets/slides/hcsr04_real.png",
          pos3d: [-3.20, 1.24, 0.0],
          shortDesc: "Chuyển độ trễ sóng thành xung Echo; gắn trên gá chữ L bắt vít.",
          spec: "Nguồn 5V · Timeout 25,000 µs"
        },
        {
          id: "sides",
          num: 4,
          name: "Mắt Trái & Phải (±42°)",
          badge: "BTVN 1",
          photo: "./assets/slides/hcsr04_pins.jpg",
          pos3d: [-2.62, 1.24, 1.26],
          shortDesc: "Đặt góc nghiêng vành mũi để quét tường hành lang & ngã rẽ.",
          spec: "Trái (D2/A1) · Trước (D3/A0) · Phải (D4/A2)"
        }
      ],
      visualCards: [
        { tag: "Cấu tạo", title: "Cảm biến siêu âm HC-SR04", desc: "Loa T · Thu R · 4 chân & tầm 2–400 cm." },
        { tag: "Nguyên lý", title: "Tiếng vang (như loài dơi)", desc: "4 bước ngắn: Trig → Phát → Chờ → Về." },
        { tag: "Công thức", title: "Tính khoảng cách s = v × t", desc: "Đổi đơn vị & giải thích vì sao chia 2." },
        { tag: "Hàm pulseIn()", title: "Hàm đo khoảng cách", desc: "Code dễ hiểu + chờ tối đa 38 ms." },
        { tag: "3 mắt cảm biến", title: "Gắn 3 mắt & Nghỉ 30 ms", desc: "Đo lần lượt để 3 mắt không nghe nhầm nhau." },
        { tag: "Sửa lỗi", title: "5 lỗi hay gặp & Lấy TB", desc: "Trung bình 3 lần đo cực dễ hiểu." }
      ],
      pitfall: {
        title: "Lưu ý khai báo chân Echo",
        text: "Tránh viết nhầm <code>pinMode(echotruoc, OUTPUT);</code>. Chân Echo là chân <b>NHẬN</b> nên bắt buộc sửa thành <code>INPUT</code>."
      },
      wiring: [
        { from: "VCC / GND", to: "Breadboard 5V / GND", note: "Nguồn 5V chung mass" },
        { from: "Trước (Trig / Echo)", to: "D3 / A0", note: "Echo khai báo INPUT" },
        { from: "Trái (Trig / Echo)", to: "D2 / A1", note: "Đo tường trái (BTVN 1)" },
        { from: "Phải (Trig / Echo)", to: "D4 / A2", note: "Đo tường phải (BTVN 1)" }
      ],
      code: `// Code dễ hiểu đo 3 mắt siêu âm Trái - Trước - Phải
const int TRIG_TRUOC = 3, ECHO_TRUOC = A0;
const int TRIG_TRAI  = 2, ECHO_TRAI  = A1;
const int TRIG_PHAI  = 4, ECHO_PHAI  = A2;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_TRUOC, OUTPUT); pinMode(ECHO_TRUOC, INPUT);
  pinMode(TRIG_TRAI,  OUTPUT); pinMode(ECHO_TRAI,  INPUT);
  pinMode(TRIG_PHAI,  OUTPUT); pinMode(ECHO_PHAI,  INPUT);
}

float doKhoangCachCm(int chanTrig, int chanEcho) {
  digitalWrite(chanTrig, LOW);  delayMicroseconds(2);
  digitalWrite(chanTrig, HIGH); delayMicroseconds(10);
  digitalWrite(chanTrig, LOW);

  unsigned long thoiGian = pulseIn(chanEcho, HIGH, 38000);
  if (thoiGian == 0) {
    return 400.0; // Không thấy tường -> đường thoáng
  } else {
    return (thoiGian * 0.0343) / 2.0;
  }
}`,
      quiz: [
        {
          q: "Chân Trig của HC-SR04 cần giữ ở mức HIGH trong bao lâu để phát ra chùm 8 xung siêu âm 40 kHz?",
          options: ["10 mili giây (ms)", "10 micro giây (µs)", "1 giây", "500 micro giây (µs)"],
          answer: 1,
          explain: "Giữ Trig HIGH 10 µs để phát 8 chu kỳ 40 kHz."
        },
        {
          q: "Tại sao công thức tính khoảng cách phải chia 2: duration * 0.0343 / 2?",
          options: [
            "Vì có 2 cảm biến phát cùng lúc",
            "Vì sóng siêu âm đi 2 lượt (tới vật cản rồi dội ngược về)",
            "Vì tốc độ âm thanh giảm một nửa",
            "Vì Arduino chỉ đọc nửa chu kỳ"
          ],
          answer: 1,
          explain: "Thời gian Echo đo cả lượt đi lẫn lượt về."
        },
        {
          q: "Chân Echo phải được khai báo pinMode() như thế nào cho đúng?",
          options: ["OUTPUT", "INPUT", "PWM", "ANALOG"],
          answer: 1,
          explain: "Echo nhận xung phản hồi từ cảm biến nên phải là INPUT."
        },
        {
          q: "Nếu quên kiểm tra if (d == 0) return 400.0; khi dùng pulseIn(echo, HIGH, 38000), hậu quả gì xảy ra ở khoảng trống >400 cm?",
          options: [
            "Cảm biến tự tăng gấp đôi tầm đo",
            "Hàm trả về 0 cm khiến xe tưởng đang đâm sát tường",
            "Arduino tự đổi sang chân Analog",
            "Động cơ tự ngắt PWM"
          ],
          answer: 1,
          explain: "Khi quá hạn timeout 38 ms, pulseIn() trả về 0; không đổi thành 400.0 sẽ ra khoảng cách 0 cm giả."
        }
      ]
    },
    {
      id: "l298n",
      order: 3,
      name: "Cơ bắp: Mạch cầu H L298N",
      shortName: "Driver L298N",
      subtitle: "Tầng 1 phía sau • Khuếch đại dòng, Đảo chiều & Ổn áp 5V",
      slides: "",
      color: "#b91c1c",
      cameraPose: { pos: [4.6, 3.0, 3.6], target: [1.82, 0.88, 0.0] },
      summary: "Lắp ở đuôi Tầng 1, nhận xung điều khiển từ Uno để đóng/ngắt dòng mạnh từ Pin 18650 cho 2 motor.",
      overviewPoints: [
        "Hiểu vì sao phải có mạch đỏ L298N ở giữa Arduino và 2 bánh xe.",
        "Biết cách tuốt dây vặn ốc xanh domino & giữ/tháo đúng 3 nắp nhựa Jumper.",
        "Điều khiển Tiến/Lùi/Dừng bằng 5 hàm tiếng Việt dễ đọc nhất.",
        "Biết cách đảo dây sửa bánh quay ngược & trừ bớt tốc độ để xe đi thẳng đều."
      ],
      visualGallery: [],
      wiringDiagramImg: { img: "./assets/slides/l298n_wiring.png", caption: "Sơ đồ tổng thể nối Arduino – Cầu H L298N – Pin – Motor" },
      visualDiagram: `
        <svg viewBox="0 0 320 84" class="blk-diagram-svg" aria-label="Cầu H L298N">
          <rect x="6" y="10" width="84" height="46" rx="8" fill="#0e7490"/>
          <text x="48" y="29" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">Arduino (40mA)</text>
          <text x="48" y="44" fill="#cffafe" font-size="10" text-anchor="middle">D5,D6 + D8–D11</text>
          <path d="M92 33 L112 33" stroke="#cf7b57" stroke-width="2"/>
          <rect x="114" y="6" width="94" height="54" rx="8" fill="#b91c1c"/>
          <text x="161" y="28" fill="#fff" font-size="11.5" font-weight="700" text-anchor="middle">Cầu H L298N</text>
          <text x="161" y="44" fill="#fecaca" font-size="10" text-anchor="middle">Pin 7.4–12V</text>
          <path d="M210 33 L230 33" stroke="#cf7b57" stroke-width="2"/>
          <rect x="232" y="10" width="82" height="46" rx="8" fill="#2d2522" stroke="#eab308" stroke-width="1.5"/>
          <text x="273" y="29" fill="#fde047" font-size="11" font-weight="700" text-anchor="middle">2× Motor DC</text>
          <text x="273" y="44" fill="#f3e9e1" font-size="10" text-anchor="middle">OUT1–2 | OUT3–4</text>
          <text x="160" y="75" fill="currentColor" font-size="10" text-anchor="middle" opacity="0.75">IN=(1,0) Tiến · (0,1) Lùi · ENA/ENB băm xung PWM chỉnh tốc độ</text>
        </svg>
      `,
      subparts: [
        {
          id: "heatsink",
          num: 1,
          name: "IC L298 & Tản nhiệt 7 cánh",
          badge: "2A / Kênh",
          photo: "./assets/slides/l298n_parts.jpg",
          pos3d: [2.20, 1.28, 0.0],
          shortDesc: "Chứa 2 cầu H công suất (vì chân Arduino chỉ cấp tối đa 40 mA).",
          spec: "Max 2A/kênh · Đảo cực 2 motor"
        },
        {
          id: "reg78m05",
          num: 2,
          name: "Ổn áp 78M05 & Jumper 5V",
          badge: "Hạ áp 5V",
          photo: "./assets/slides/l298n_parts.jpg",
          pos3d: [1.48, 0.88, 0.14],
          shortDesc: "Hạ áp Pin 7.4–12V xuống 5V nuôi Arduino khi gắn Jumper 5V.",
          spec: "In ≤ 12V → Out 5V ổn định"
        },
        {
          id: "domino",
          num: 3,
          name: "Domino OUT1–4 & 12V/5V",
          badge: "Cọc bắt vít",
          photo: "./assets/slides/l298n_pins.jpg",
          pos3d: [1.82, 0.90, 0.56],
          shortDesc: "OUT1–2 nối Motor Trái; OUT3–4 nối Motor Phải; 12V nhận Pin.",
          spec: "OUT1–2 | OUT3–4 | 12V GND 5V"
        },
        {
          id: "logic",
          num: 4,
          name: "Chân ENA, IN1–4, ENB",
          badge: "PWM + Chiều",
          photo: "./assets/slides/l298n_pins.jpg",
          pos3d: [1.26, 0.92, -0.28],
          shortDesc: "Tháo nắp jumper ENA/ENB để cắm PWM D5/D6; IN1–4 cắm D8–D11.",
          spec: "ENA=D5 · ENB=D6 · IN1–4=D8–D11"
        }
      ],
      visualCards: [
        { tag: "Vai trò", title: "Vì sao cần mạch L298N?", desc: "Uno yếu (40 mA) · L298N khỏe (2000 mA)." },
        { tag: "Chân & Jumper", title: "Ốc vặn & 3 chốt Jumper", desc: "Giữ chốt 5V · Tháo chốt ENA/ENB." },
        { tag: "Tiến · Lùi · Dừng", title: "Cách điều khiển 2 bánh", desc: "HIGH/LOW đảo chiều & tốc độ 120–200." },
        { tag: "Code lái xe", title: "5 hàm tiếng Việt dễ hiểu", desc: "diThang · diLui · quayTrai · quayPhai · dungLai." },
        { tag: "Chỉnh thẳng", title: "Sửa bánh ngược & đi lệch", desc: "Đổi chỗ 2 dây OUT · Bớt 10 số PWM." }
      ],
      pitfall: {
        title: "Quy ước sơ đồ chân chuẩn",
        text: "Code thực hành trên MazeBot quy ước thống nhất <code>ENA=5, ENB=6, IN1–4=8, 9, 10, 11</code>."
      },
      wiring: [
        { from: "12V / GND", to: "Pin 18650 (+)/(-)", note: "Nguồn 7.4V–12V (nối chung GND với Uno)" },
        { from: "5V (gắn Jumper)", to: "Breadboard / Arduino 5V", note: "Cấp 5V từ ổn áp 78M05" },
        { from: "ENA, ENB", to: "Arduino D5 (~), D6 (~)", note: "Tháo jumper nhựa trước khi cắm" },
        { from: "IN1, IN2, IN3, IN4", to: "Arduino D8, D9, D10, D11", note: "Điều khiển hướng 2 bánh" }
      ],
      code: `// 5 hàm lái xe tiếng Việt siêu dễ đọc
const int ENA = 5, ENB = 6;
const int IN1 = 8, IN2 = 9, IN3 = 10, IN4 = 11;

void diThang(int tocDo) {
  digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);
  digitalWrite(IN3, HIGH); digitalWrite(IN4, LOW);
  analogWrite(ENA, tocDo); analogWrite(ENB, tocDo);
}
void diLui(int tocDo) {
  digitalWrite(IN1, LOW);  digitalWrite(IN2, HIGH);
  digitalWrite(IN3, LOW);  digitalWrite(IN4, HIGH);
  analogWrite(ENA, tocDo); analogWrite(ENB, tocDo);
}
void quayTrai(int tocDo) {
  digitalWrite(IN1, LOW);  digitalWrite(IN2, HIGH);
  digitalWrite(IN3, HIGH); digitalWrite(IN4, LOW);
  analogWrite(ENA, tocDo); analogWrite(ENB, tocDo);
}
void quayPhai(int tocDo) {
  digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW);  digitalWrite(IN4, HIGH);
  analogWrite(ENA, tocDo); analogWrite(ENB, tocDo);
}
void dungLai() {
  digitalWrite(IN1, LOW); digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW); digitalWrite(IN4, LOW);
  analogWrite(ENA, 0);    analogWrite(ENB, 0);
}`,
      quiz: [
        {
          q: "Lý do chính phải dùng L298N thay vì nối thẳng Motor DC vào chân Digital của Arduino?",
          options: [
            "Arduino quá đắt",
            "Chân Arduino chỉ cấp ~40 mA và không tự đảo chiều được",
            "Motor DC chỉ chạy bằng sóng siêu âm",
            "Arduino không có chân 5V"
          ],
          answer: 1,
          explain: "Chân Arduino chỉ cấp tối đa 40 mA và không thể đảo cực điện."
        },
        {
          q: "Khi IN1 = HIGH và IN2 = LOW, muốn chỉnh tốc độ motor A, ta làm gì với ENA?",
          options: [
            "Nối ENA xuống GND",
            "Tháo jumper và cấp xung PWM (vd: analogWrite(ENA, 150))",
            "Cấp 12V trực tiếp vào ENA",
            "Không cần nối ENA"
          ],
          answer: 1,
          explain: "ENA nhận xung PWM (0–255) từ chân ~ của Arduino."
        },
        {
          q: "Khi đặt cùng tốc độ 150 cho cả 2 bánh mà xe vẫn tự cong sang Phải, cách sửa code dễ hiểu nhất là gì?",
          options: [
            "Giảm bớt khoảng 10 số ở bên bánh Trái (vd: Trái 140, Phải 150)",
            "Tháo chốt nhựa 5V trên L298N",
            "Đổi chân Echo từ A0 sang A1",
            "Tăng tốc cả 2 bánh lên 300"
          ],
          answer: 0,
          explain: "Xe cong sang phải nghĩa là bánh trái đang quay nhanh hơn; giảm nhẹ số tốc độ bên trái là 2 bánh chạy đều."
        },
        {
          q: "Với pin 2S (7.4V–8.4V) cấp vào cọc 12V L298N, ta nên xử lý Jumper 5V_EN và 2 Jumper ENA/ENB như thế nào?",
          options: [
            "Tháo cả 3 Jumper",
            "Giữ Jumper 5V_EN để lấy áp 5V nuôi Uno; tháo ENA/ENB để cắm PWM",
            "Cắm cả 3 Jumper rồi nối thẳng D5 vào ENA",
            "Chỉ tháo Jumper 5V_EN"
          ],
          answer: 1,
          explain: "Jumper 5V_EN bật ổn áp 78M05 xuất 5V (an toàn khi pin ≤ 12V); còn ENA/ENB phải tháo để điều tốc bằng PWM."
        }
      ]
    },
    {
      id: "mechanics",
      order: 4,
      name: "Truyền động & Cơ khí 2 Tầng",
      shortName: "Khung & Động cơ",
      subtitle: "2 tầng Mica trong, Cọc đồng, 2 Motor TT, Bánh gai V & Caster",
      slides: "",
      color: "#36628c",
      cameraPose: { pos: [-5.4, 3.8, 5.4], target: [0.0, 0.9, 0.0] },
      summary: "Khung mica 2 tầng cách điện bằng 6 cọc đồng M3, lái vi sai bằng 2 bánh cao su gai V và 1 bánh đa hướng.",
      overviewPoints: [
        "Hiểu lý do để Pin & Motor ở tầng dưới cho xe đầm chắc khi vào cua.",
        "Nhớ bóc giấy nâu tấm Mica và siết đều gá chữ T để 2 bánh thẳng hàng.",
        "Hiểu hộp số 1:48 như líp xe đạp leo dốc & giữ dây hàn tai đồng motor.",
        "Tự lắp hoàn chỉnh khung xe 2 tầng theo đúng 6 bước từ dưới lên trên."
      ],
      visualGallery: [],
      wiringDiagramImg: { img: "./assets/slides/car_cad.png", caption: "Bố trí cơ khí 2 tầng: Tầng 1 khoang động lực, Tầng 2 khoang điều khiển" },
      visualDiagram: `
        <svg viewBox="0 0 320 84" class="blk-diagram-svg" aria-label="Lái vi sai 2 bánh">
          <rect x="8" y="8" width="68" height="48" rx="8" fill="#2d2522"/>
          <text x="42" y="28" fill="#9ed9a4" font-size="11" font-weight="700" text-anchor="middle">Đi thẳng</text>
          <text x="42" y="44" fill="#f3e9e1" font-size="10.5" text-anchor="middle">↑L  =  ↑R</text>
          <rect x="86" y="8" width="68" height="48" rx="8" fill="#2d2522"/>
          <text x="120" y="28" fill="#ecc77f" font-size="11" font-weight="700" text-anchor="middle">Rẽ Trái</text>
          <text x="120" y="44" fill="#f3e9e1" font-size="10.5" text-anchor="middle">↓L     ↑R</text>
          <rect x="164" y="8" width="68" height="48" rx="8" fill="#2d2522"/>
          <text x="198" y="28" fill="#9fcbdc" font-size="11" font-weight="700" text-anchor="middle">Rẽ Phải</text>
          <text x="198" y="44" fill="#f3e9e1" font-size="10.5" text-anchor="middle">↑L     ↓R</text>
          <rect x="242" y="8" width="70" height="48" rx="8" fill="#cf7b57"/>
          <text x="277" y="28" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">Lùi xe</text>
          <text x="277" y="44" fill="#fef4ec" font-size="10.5" text-anchor="middle">↓L  =  ↓R</text>
          <text x="160" y="75" fill="currentColor" font-size="10" text-anchor="middle" opacity="0.75">Chênh lệch PWM 2 bánh tạo góc cua mượt trong mê cung</text>
        </svg>
      `,
      subparts: [
        {
          id: "chassis",
          num: 1,
          name: "Khung Mica 2 tầng & Cọc đồng",
          badge: "6 cọc M3",
          photo: "./assets/slides/standoffs.jpg",
          pos3d: [2.56, 1.56, 1.22],
          shortDesc: "2 tấm mica đục khe luồn dây, liên kết bằng 6 trụ cọc đồng M3.",
          spec: "Mica 3mm · 6 Cọc đồng · 12 Vít M3"
        },
        {
          id: "motor",
          num: 2,
          name: "2× Motor TT & Đĩa Encoder",
          badge: "Giảm tốc 1:48",
          photo: "./assets/slides/tt_motor.jpg",
          pos3d: [0.64, 0.92, 0.88],
          shortDesc: "Gắn gá chữ T vào Tầng 1; cân chỉnh bù lệch PWM nếu 2 motor lệch tốc.",
          spec: "3–6V DC · Hộp số 1:48"
        },
        {
          id: "wheels",
          num: 3,
          name: "2× Bánh xe Gai chữ V",
          badge: "Lái vi sai",
          photo: "./assets/slides/wheel_yellow.jpg",
          pos3d: [0.40, 1.15, 1.72],
          shortDesc: "Lọt gọn vào 2 hốc khuyết khung xe; quay ngược nhau để xoay tại chỗ.",
          spec: "Đường kính 65 mm · Lốp cao su"
        },
        {
          id: "caster",
          num: 4,
          name: "Bánh lăn đa hướng (Caster)",
          badge: "Xoay 360°",
          photo: "./assets/slides/caster_wheel.jpg",
          pos3d: [-2.54, 0.36, 0.0],
          shortDesc: "Đỡ mũi Tầng 1 xoay tự do 360°, giúp xe ôm cua không bị rê bánh.",
          spec: "Đế thép 4 vít · Con lăn nylon"
        }
      ],
      visualCards: [
        { tag: "2 Tầng", title: "Vì sao xe chia 2 tầng?", desc: "Tầng dưới giữ xe đầm · Tầng trên dễ nạp code." },
        { tag: "Khung xe", title: "Mica & Bắt gá chữ T", desc: "Bóc giấy nâu · Siết đều không nứt nhựa." },
        { tag: "Động cơ", title: "Motor TT (1:48) & Mối hàn", desc: "Như líp xe đạp · Bảo vệ tai đồng mỏng." },
        { tag: "Di chuyển", title: "Lái như chèo thuyền", desc: "Cua mềm · Xoay tại chỗ · Con lăn 360°." },
        { tag: "Lắp ráp", title: "6 bước lắp từ A đến Z", desc: "Phân loại ốc vít & lắp từ dưới lên." }
      ],
      pitfall: {
        title: "Mẹo sửa nhanh bánh quay ngược",
        text: "Nếu gọi <code>tien()</code> mà 1 bánh quay lùi, chỉ cần <b>đổi chỗ 2 dây</b> của motor đó trên domino L298N (hoặc đảo 0/1 trong code)."
      },
      wiring: [
        { from: "Motor Trái", to: "L298N OUT1, OUT2", note: "Cố định bằng gá chữ T + ốc dài" },
        { from: "Motor Phải", to: "L298N OUT3, OUT4", note: "Kiểm tra cùng tiến khi chạy tien()" },
        { from: "Cọc đồng M3", to: "6 vị trí giữa 2 tầng", note: "Chịu lực & nâng tầng Arduino" }
      ],
      code: `// Bộ hàm di chuyển cơ bản
const int ENA = 5, ENB = 6, IN1 = 8, IN2 = 9, IN3 = 10, IN4 = 11;

void tien(int v = 150) {
  analogWrite(ENA, v); analogWrite(ENB, v);
  digitalWrite(IN1, 1); digitalWrite(IN2, 0);
  digitalWrite(IN3, 1); digitalWrite(IN4, 0);
}
void reTrai(int v = 140) {
  analogWrite(ENA, v); analogWrite(ENB, v);
  digitalWrite(IN1, 0); digitalWrite(IN2, 1);
  digitalWrite(IN3, 1); digitalWrite(IN4, 0);
}
void rePhai(int v = 140) {
  analogWrite(ENA, v); analogWrite(ENB, v);
  digitalWrite(IN1, 1); digitalWrite(IN2, 0);
  digitalWrite(IN3, 0); digitalWrite(IN4, 1);
}`,
      quiz: [
        {
          q: "Bánh lăn đa hướng (Caster Wheel) trên xe robot dùng để làm gì?",
          options: [
            "Tăng lực kéo chính cho xe",
            "Đo quãng đường đã đi",
            "Đỡ thăng bằng phần đầu/đuôi xe và xoay tự do 360° khi xe rẽ",
            "Phát sóng siêu âm"
          ],
          answer: 2,
          explain: "Hai bánh cao su tạo lực kéo, còn bánh đa hướng giữ thăng bằng và xoay tự do."
        },
        {
          q: "Khi nạp code tien(), nếu bánh trái quay tiến còn bánh phải quay lùi, cách xử lý nhanh nhất là gì?",
          options: [
            "Thay pin 18650 mới",
            "Đảo 2 dây của Motor Phải trên cọc OUT3–OUT4 (hoặc đảo IN3/IN4)",
            "Cài lại driver CH340",
            "Đổi chân Echo"
          ],
          answer: 1,
          explain: "Đảo cực cấp vào motor hoặc đảo cặp logic IN3/IN4 sẽ đảo chiều quay."
        },
        {
          q: "Lợi ích lớn nhất của việc đặt Pin 18650 và 2 Motor TT ở Tầng 1 (thay vì Tầng 2) là gì?",
          options: [
            "Làm xe nặng hơn để chạy chậm lại",
            "Hạ thấp trọng tâm giúp bám sàn khi cua & cách ly nhiễu khỏi Uno",
            "Tăng điện áp pin lên gấp đôi",
            "Không cần dùng trụ đồng M3"
          ],
          answer: 1,
          explain: "Trọng tâm thấp giúp xe vào cua ổn định và giữ phần logic phía trên gọn thoáng, ít nhiễu từ chổi than motor."
        },
        {
          q: "Hộp số tỉ số truyền 1:48 bên trong động cơ vàng TT mang lại tác dụng gì?",
          options: [
            "Tăng tốc độ quay gấp 48 lần",
            "Giảm tốc độ quay 48 lần nhưng tăng mô-men lực kéo tương ứng",
            "Tự động đo khoảng cách tới tường",
            "Chuyển dòng AC sang DC"
          ],
          answer: 1,
          explain: "Hộp số 1:48 hy sinh vòng tua cao để lấy lực kéo khỏe, giúp xe đề-pa dễ dàng từ trạng thái đứng yên."
        }
      ]
    },
    {
      id: "power",
      order: 5,
      name: "Nguồn Pin 18650 & Đấu nối",
      shortName: "Pin & Đấu nối",
      subtitle: "Pin 18650 (Tầng 1) + Breadboard 400 lỗ (Tầng 2) + Jumper",
      slides: "",
      color: "#ab3f35",
      cameraPose: { pos: [-3.5, 3.3, 3.6], target: [-0.95, 1.15, 0.0] },
      summary: "2 cell Pin 18650 (7.4V) nằm ở Tầng 1 nuôi L298N, chia 5V & chung GND lên Breadboard Tầng 2 qua khe dây.",
      overviewPoints: [
        "Hiểu 1 hộp pin 2S (7.4V) nuôi cả 2 bánh xe lẫn não bộ Arduino Uno.",
        "Nhớ sợi dây Đen GND chung (nối Pin − = L298N GND = Uno GND).",
        "Hiểu vì sao pin yếu thì nhấc xe quay được nhưng đặt xuống sàn lại đứng.",
        "Biết nhìn đúng đầu Đực/Cái dây Dupont & lắp pin 18650 không ngược cực."
      ],
      visualGallery: [],
      wiringDiagramImg: { img: "./assets/slides/l298n_wiring.png", caption: "Mạch cấp nguồn chuẩn: Pin → L298N (12V) → 5V → Arduino & chung GND" },
      visualDiagram: `
        <svg viewBox="0 0 320 84" class="blk-diagram-svg" aria-label="Cây nguồn và GND chung">
          <rect x="6" y="8" width="78" height="44" rx="8" fill="#ab3f35"/>
          <text x="45" y="27" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">2× Pin 18650</text>
          <text x="45" y="42" fill="#fecaca" font-size="10" text-anchor="middle">7.4V – 8.4V</text>
          <path d="M86 30 L108 30" stroke="#dc2626" stroke-width="2.2"/>
          <rect x="110" y="8" width="88" height="44" rx="8" fill="#2d2522" stroke="#f87171" stroke-width="1.5"/>
          <text x="154" y="27" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">L298N (78M05)</text>
          <text x="154" y="42" fill="#f3b98f" font-size="10" text-anchor="middle">Xuất 5V (Jumper)</text>
          <path d="M200 30 L220 30" stroke="#ea580c" stroke-width="2.2"/>
          <rect x="222" y="8" width="92" height="44" rx="8" fill="#0e7490"/>
          <text x="268" y="27" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">Breadboard 5V</text>
          <text x="268" y="42" fill="#cffafe" font-size="10" text-anchor="middle">Uno + 3× HC-SR04</text>
          <line x1="45" y1="60" x2="268" y2="60" stroke="#64748b" stroke-width="2.5" stroke-dasharray="5 3"/>
          <text x="160" y="77" fill="currentColor" font-size="10" font-weight="600" text-anchor="middle">BẮT BUỘC NỐI CHUNG GND GIỮA PIN – L298N – ARDUINO</text>
        </svg>
      `,
      subparts: [
        {
          id: "cells",
          num: 1,
          name: "2× Pin Li-ion 18650",
          badge: "7.4V – 8.4V",
          photo: "./assets/slides/batt_18650.jpg",
          pos3d: [-0.98, 0.98, -0.22],
          shortDesc: "Dòng xả cao giúp Arduino không bị sụt áp reset khi xe đảo chiều.",
          spec: "2S Li-ion · 3.7V/cell"
        },
        {
          id: "holder",
          num: 2,
          name: "Đế Pin & Công tắc KCD11",
          badge: "Tầng 1 giữa",
          photo: "./assets/slides/batt_holder.jpg",
          pos3d: [-0.56, 0.86, 0.60],
          shortDesc: "Luôn tắt công tắc pin khi cắm USB nạp code để tránh xe tự chạy.",
          spec: "Đỏ (+) → 12V | Đen (-) → GND"
        },
        {
          id: "breadboard",
          num: 3,
          name: "Breadboard 400 lỗ",
          badge: "Tầng 2 trước",
          photo: "./assets/slides/breadboard.jpg",
          pos3d: [-1.20, 1.74, 0.0],
          shortDesc: "Chia nhánh nguồn 5V và GND ra 3 cảm biến HC-SR04.",
          spec: "400 tie-points · Không cần hàn"
        },
        {
          id: "gnd",
          num: 4,
          name: "Dây Jumper & GND chung",
          badge: "Quy tắc vàng",
          photo: "./assets/slides/jumpers.jpg",
          pos3d: [-0.36, 1.54, 0.74],
          shortDesc: "Thiếu dây GND chung sẽ làm tín hiệu PWM/Digital mất chuẩn 0V.",
          spec: "Đỏ (+V) · Đen (GND) · Màu (Tín hiệu)"
        }
      ],
      visualCards: [
        { tag: "Luồng điện", title: "1 hộp Pin nuôi cả xe", desc: "2 viên 18650 = 7.4V → L298N → 5V." },
        { tag: "GND chung", title: "Dây Mass chung (GND)", desc: "Sợi dây Đen hay bị quên nhất." },
        { tag: "Sụt áp", title: "Tự bắt bệnh nguồn yếu", desc: "Nhấc lên quay, xuống đất đứng & 6 lỗi." },
        { tag: "Dây cắm", title: "3 kiểu dây Dupont & Màu", desc: "Đầu kim / đầu lỗ · Đỏ (+) Đen (−)." },
        { tag: "An toàn", title: "Lắp pin & 5 bước kiểm tra", desc: "Đáy phẳng (−) vào lò xo · Tắt khi nạp USB." }
      ],
      pitfall: {
        title: "An toàn nguồn điện",
        text: "Không cấp quá 12V khi còn cắm Jumper 5V trên L298N (dễ cháy 78M05). Tắt công tắc pin khi đang nạp code qua USB."
      },
      wiring: [
        { from: "Pin 18650 (+)", to: "Công tắc → L298N 12V", note: "Nguồn công suất 7.4V–12V" },
        { from: "Pin 18650 (-)", to: "L298N GND & Arduino GND", note: "GND chung toàn hệ thống" },
        { from: "L298N 5V", to: "Breadboard (+) → Uno 5V & HC-SR04", note: "Khi đã cắm Jumper 5V" },
        { from: "Breadboard (-)", to: "Uno GND & 3× HC-SR04 GND", note: "Chia mass cho 3 cảm biến" }
      ],
      code: `// Checklist kiểm tra nguồn trước khi chạy mê cung:
// [1] Pin 18650 > 7.4V, lắp đúng chiều (+)/(-).
// [2] Đã nối GND chung: Pin (-) <-> L298N GND <-> Arduino GND.
// [3] Cắm Jumper 5V nếu lấy 5V từ L298N nuôi Arduino.
// [4] Bật chế độ X-Ray hoặc Tách lớp 3D để kiểm tra luồng dây!`,
      quiz: [
        {
          q: "Điều gì xảy ra nếu quên nối dây GND chung giữa Arduino và L298N?",
          options: [
            "Xe chạy nhanh hơn gấp đôi",
            "Tín hiệu không có điểm tham chiếu chung, động cơ đứng im hoặc giật loạn",
            "Pin tự sạc lại",
            "Cảm biến đo chính xác hơn"
          ],
          answer: 1,
          explain: "Thiếu GND chung làm sai lệch mức điện áp logic HIGH/LOW giữa 2 mạch."
        },
        {
          q: "Chân nhãn '5V' trên module L298N (khi gắn jumper 5V và cấp pin vào cọc 12V) có tác dụng gì?",
          options: [
            "Chỉ nối vào motor DC",
            "Là đầu ra 5V từ IC 78M05 dùng để cấp nguồn cho Arduino và cảm biến",
            "Chân đọc cảm biến siêu âm",
            "Chân nối USB"
          ],
          answer: 1,
          explain: "Đầu ra 5V ổn áp từ 78M05 dùng nuôi Arduino."
        },
        {
          q: "Vì sao khi pin 18650 tụt xuống ~6.6V, nhấc bánh lên trời vẫn quay nhưng đặt xuống sàn xe lại đứng im?",
          options: [
            "Do sụt áp ~2V qua cầu H L298N khiến áp thực tới motor quá thấp khi có tải",
            "Do cảm biến siêu âm tắt nguồn",
            "Do Arduino quên hàm setup()",
            "Do bánh xe bị nam châm hút xuống sàn"
          ],
          answer: 0,
          explain: "L298N rơi áp khoảng 1.8–2.1V; cộng thêm sụt áp khi motor kéo tải khiến motor không đủ điện áp thắng ma sát sàn."
        },
        {
          q: "Khi lắp viên pin 18650 vào hộp pin 2S, đầu nào của pin luôn phải ép vào phía lò xo?",
          options: [
            "Đầu nhô lên có rãnh khấc (+)",
            "Đáy phẳng lì (−)",
            "Cắm đầu nào cũng được",
            "Cả 2 viên đều cắm quay cùng 1 chiều"
          ],
          answer: 1,
          explain: "Trên mọi hộp pin, đáy phẳng lì (cực âm −) luôn ép vào phía lò xo kim loại; lắp ngược dễ làm nóng hỏng mạch."
        }
      ]
    },
    {
      id: "maze",
      order: 6,
      name: "Thuật toán Mê cung & BTVN",
      shortName: "Mê cung & BTVN",
      subtitle: "Bài toán Maze Runner, Bám tường & 3 Bài tập về nhà",
      slides: "",
      color: "#64539f",
      cameraPose: { pos: [-6.5, 5.8, 6.2], target: [-0.8, 0.9, -0.3] },
      summary: "Robot dùng 3 mắt đo tường Trái – Trước – Phải và áp dụng thuật toán Bám tường để về đích.",
      overviewPoints: [
        "Nhận ra ngay 5 kiểu đường mê cung qua 3 con số (trai, truoc, phai).",
        "Có sẵn file code BTVN 1 hoàn chỉnh — copy nạp và chụp ảnh Serial là xong.",
        "Hiểu mẹo “Bàn tay trái chạm tường”, cách canh delay xoay 90° & tự lùi.",
        "Có dàn ý 4 mục rõ ràng để tự viết báo cáo Docs nộp BTVN 3."
      ],
      visualGallery: [],
      wiringDiagramImg: { img: "./assets/slides/wall_follow.jpg", caption: "Nguyên lý bám tường: cân chỉnh tốc độ 2 bánh giữ cự ly an toàn" },
      visualDiagram: `
        <svg viewBox="0 0 320 84" class="blk-diagram-svg" aria-label="Lưu đồ bám tường trái">
          <rect x="6" y="8" width="90" height="46" rx="8" fill="#3c7440"/>
          <text x="51" y="27" fill="#fff" font-size="10.5" font-weight="700" text-anchor="middle">Trái trống?</text>
          <text x="51" y="42" fill="#dcfce7" font-size="10" text-anchor="middle">(&gt; 28 cm) → Rẽ Trái</text>
          <rect x="108" y="8" width="96" height="46" rx="8" fill="#cf7b57"/>
          <text x="156" y="27" fill="#fff" font-size="10.5" font-weight="700" text-anchor="middle">Trước có tường?</text>
          <text x="156" y="42" fill="#fef4ec" font-size="10" text-anchor="middle">(&lt; 15 cm) → Rẽ Phải</text>
          <rect x="216" y="8" width="98" height="46" rx="8" fill="#2d2522"/>
          <text x="265" y="27" fill="#f3e9e1" font-size="10.5" font-weight="700" text-anchor="middle">Còn lại → Đi thẳng</text>
          <text x="265" y="42" fill="#ecc77f" font-size="10" text-anchor="middle">Giữ ~12 cm tường</text>
          <text x="160" y="75" fill="currentColor" font-size="10" text-anchor="middle" opacity="0.75">Quy tắc Bám tường Trái giải mọi mê cung liên thông</text>
        </svg>
      `,
      subparts: [
        {
          id: "maze_left",
          num: 1,
          name: "Mắt Trái — Dò lối rẽ",
          badge: "Ưu tiên #1",
          photo: "./assets/slides/wall_follow.jpg",
          pos3d: [-2.66, 1.02, -1.34],
          shortDesc: "Nếu bên Trái mở (>28 cm) → rẽ trái ngay để bám theo mép tường.",
          spec: "Mục tiêu bám ~12 cm"
        },
        {
          id: "maze_front",
          num: 2,
          name: "Mắt Trước — Tránh đâm tường",
          badge: "Ngưỡng 15 cm",
          photo: "./assets/slides/car_real_maze.jpg",
          pos3d: [-3.40, 1.02, 0.0],
          shortDesc: "Phát hiện tường chặn phía trước (<15 cm) để rẽ phải hoặc quay đầu.",
          spec: "Chặn trước → Rẽ Phải / 180°"
        },
        {
          id: "maze_right",
          num: 3,
          name: "Mắt Phải — Xác định ngõ cụt",
          badge: "BTVN 1",
          photo: "./assets/slides/hcsr04_pins.jpg",
          pos3d: [-2.62, 1.24, 1.26],
          shortDesc: "Kết hợp đo 3 mắt Trái–Trước–Phải in Serial để tránh kẹt ngõ cụt.",
          spec: "BTVN 1: Code 3 cảm biến"
        },
        {
          id: "maze_brain",
          num: 4,
          name: "Bộ não & 3 BTVN",
          badge: "Hoàn thiện",
          photo: "./assets/slides/maze_map.png",
          pos3d: [1.30, 1.82, 0.0],
          shortDesc: "BTVN1: 3 mắt | BTVN2: Lắp & quay video | BTVN3: File Docs logic.",
          spec: "BTVN 1 + 2 + 3"
        }
      ],
      visualCards: [
        { tag: "Sân đấu", title: "5 kiểu đường Mê cung", desc: "Thẳng · Cua 90° · Chữ T · Ngã tư · Ngõ cụt." },
        { tag: "BTVN 1", title: "Code đọc 3 mắt siêu âm", desc: "Full code dễ hiểu để chụp ảnh nộp bài." },
        { tag: "Cách đi", title: "Bàn tay trái chạm tường", desc: "So sánh Bám tường, Bám thẳng & Khám phá mù." },
        { tag: "Cua & Kẹt", title: "Xoay 90° & Tự lùi khi kẹt", desc: "Đi nhô qua góc tường & chỉnh số delay." },
        { tag: "3 BTVN", title: "Hướng dẫn nộp 3 BTVN", desc: "Kèm dàn ý 4 mục viết file Docs BTVN 3." },
        { tag: "Thi đấu", title: "Mẹo thi đấu Maze Runner", desc: "Kiểm tra nhanh 2 phút trước giờ chạy." }
      ],
      pitfall: {
        title: "Mẹo chống kẹt góc mê cung",
        text: "Kết hợp cân lệch Trái–Phải để xe đi giữa hành lang và chỉnh thời gian quay 90° phù hợp với mức pin thực tế."
      },
      wiring: [
        { from: "Mắt Trái", to: "D2 / A1", note: "Đo tường trái & ngã rẽ trái" },
        { from: "Mắt Trước", to: "D3 / A0", note: "Phát hiện tường chặn trước" },
        { from: "Mắt Phải", to: "D4 / A2", note: "Đo tường phải & ngõ cụt" },
        { from: "L298N + 2 Motor", to: "D5, D6, D8–D11", note: "Thực thi rẽ/tiến theo quyết định" }
      ],
      code: `// Code dễ hiểu Bám tường Trái cho Maze Runner (Gợi ý BTVN 3)
void loop() {
  float trai  = doKhoangCachCm(TRIG_TRAI,  ECHO_TRAI);  delay(25);
  float truoc = doKhoangCachCm(TRIG_TRUOC, ECHO_TRUOC); delay(25);
  float phai  = doKhoangCachCm(TRIG_PHAI,  ECHO_PHAI);  delay(25);

  if (trai > 28) {
    diThang(130);  delay(150); // Tiến qua khỏi góc tường
    quayTrai(145); delay(320); // Rẽ Trái bám vách mới
  } else if (truoc < 15) {
    if (phai > 28) {
      quayPhai(145); delay(320); // Phải trống -> rẽ Phải
    } else {
      quayPhai(145); delay(620); // Ngõ cụt -> quay đầu 180°
    }
  } else if (trai < 9) {
    chay2Banh(160, 125); // Sát tường trái -> nhích sang phải
  } else if (trai > 15) {
    chay2Banh(125, 160); // Xa tường trái -> ép vào trái
  } else {
    diThang(150);        // Vừa đẹp -> đi thẳng
  }
}`,
      quiz: [
        {
          q: "Cốt lõi của thuật toán bám tường là gì?",
          options: [
            "Cho xe chạy tốc độ tối đa 255 liên tục",
            "Quy định khoảng cách mong muốn với tường và chỉnh tốc độ 2 động cơ để đạt khoảng cách đó nhanh nhất",
            "Chỉ dùng 1 cảm biến phía sau xe",
            "Tắt động cơ khi gặp tường"
          ],
          answer: 1,
          explain: "Giữ khoảng cách mong muốn bằng cách điều chỉnh tốc độ 2 động cơ."
        },
        {
          q: "Trong chiến lược Bám tường Trái, nếu Trái báo trống và Trước cũng trống, robot ưu tiên làm gì?",
          options: [
            "Rẽ phải ngay",
            "Đi lùi về vạch xuất phát",
            "Rẽ trái để bám vào tường bên trái vừa mở lối",
            "Dừng lại"
          ],
          answer: 2,
          explain: "Quy tắc bàn tay trái luôn ưu tiên rẽ trái mỗi khi bên trái mở lối."
        },
        {
          q: "Tại sao trước khi xoay 90° ở lối rẽ vừa mở, code thực tế thường cho xe tiến thẳng thêm ~150 ms?",
          options: [
            "Để đưa tâm trục 2 bánh vượt qua mép tường, tránh quẹt thân xe khi xoay",
            "Để làm nóng động cơ TT",
            "Để reset cảm biến siêu âm",
            "Để tiết kiệm pin"
          ],
          answer: 0,
          explain: "Nếu bẻ lái ngay khi mũi xe vừa thấy lối mở, bánh/hông xe sẽ vướng vào góc gỗ; tiến lấy đà giúp vào cua gọn gàng."
        },
        {
          q: "Thuật toán Frontier SLAM khác Bám tường (Wall-Follow) ở điểm nào khi không biết trước vị trí đích?",
          options: [
            "Frontier tự vẽ bản đồ lưới và đi tới vùng biên chưa từng quét, xử lý được cả mê cung có vòng lặp/đảo",
            "Frontier chỉ dùng 1 cảm biến trước",
            "Frontier không cần motor",
            "Frontier chỉ chạy được khi có remote điều khiển tay"
          ],
          answer: 0,
          explain: "Wall-Follow chỉ giải chắc chắn mê cung liên thông, trong khi Frontier SLAM lập bản đồ khám phá mù để tránh đi lặp vô tận."
        }
      ]
    }
  ]
};
