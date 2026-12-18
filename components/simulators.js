window.ModuleSimulators = (function () {
  let activeCleanup = null;

  function cleanup() {
    if (typeof activeCleanup === "function") {
      activeCleanup();
      activeCleanup = null;
    }
    if (window.CarStage) {
      window.CarStage.setWheelMotion(0, 0);
      window.CarStage.setLedState(false);
      if (window.CarStage.setObstacleDistance) window.CarStage.setObstacleDistance(null);
      if (window.CarStage.setPowerState) window.CarStage.setPowerState({ batteryOn: true, jumper5V: true, commonGnd: true });
    }
  }

  function render(moduleId, container) {
    cleanup();
    switch (moduleId) {
      case "arduino":
        renderArduinoSim(container);
        break;
      case "ultrasonic":
        renderUltrasonicSim(container);
        break;
      case "l298n":
        renderL298nSim(container);
        break;
      case "mechanics":
        renderMechanicsSim(container);
        break;
      case "power":
        renderPowerSim(container);
        break;
      case "maze":
        renderMazeSim(container);
        break;
      default:
        container.innerHTML = `<p class="muted">Chọn một module để bắt đầu mô phỏng.</p>`;
    }
  }

  // 1. ARDUINO SIMULATOR (Pinout + PWM Wave + LED 5x)
  function renderArduinoSim(container) {
    let pwmVal = 150;
    let blinkTimer = null;
    let selectedPinGroup = "pwm";

    const pinInfo = {
      power: { title: "Power & GND (Vin, 5V, 3.3V, GND)", desc: "Cấp hoặc nhận nguồn cho board và cảm biến. Tuyệt đối không chập 5V với GND; luôn nối chung GND giữa các mạch." },
      digital: { title: "Digital I/O (D0 – D13)", desc: "Chỉ xuất/đọc 2 mức logic: HIGH (5V / 1) hoặc LOW (0V / 0). Dùng cho Trig/Echo siêu âm và IN1–IN4 của L298N." },
      analog: { title: "Analog Input (A0 – A5)", desc: "Đọc tín hiệu điện áp biến thiên 0–5V thành số 0–1023 (ADC 10-bit). Cũng có thể dùng như chân Digital (như A0 cho Echo ở Slide 38)." },
      pwm: { title: "PWM Output (~ 3, 5, 6, 9, 10, 11)", desc: "Xuất xung vuông băm áp theo Duty Cycle 0–255 qua analogWrite(pin, val). Dùng chỉnh tốc độ ENA/ENB cho 2 bánh xe." }
    };

    container.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <h4>Phòng lab Pinout & Xung PWM (Slide 18–22)</h4>
        </div>
        <div class="chip-row" id="pin-group-tabs">
          <button class="chip-btn" data-group="power">Power/GND</button>
          <button class="chip-btn" data-group="digital">Digital (0–13)</button>
          <button class="chip-btn" data-group="analog">Analog (A0–A5)</button>
          <button class="chip-btn is-active" data-group="pwm">PWM (~)</button>
        </div>
        <div class="pin-explain-box" id="pin-explain-box"></div>

        <div class="sim-divider"></div>
        <div class="sim-control-row">
          <label for="pwm-slider">Giá trị <code>analogWrite(ENA, <strong id="pwm-val-text">150</strong>)</code></label>
          <input id="pwm-slider" type="range" min="0" max="255" value="150" />
        </div>
        <div class="metrics-grid">
          <div class="metric-pill"><span>Duty Cycle</span><strong id="pwm-duty">58.8%</strong></div>
          <div class="metric-pill"><span>Áp trung bình</span><strong id="pwm-volt">2.94 V</strong></div>
          <div class="metric-pill"><span>Mức tốc độ</span><strong id="pwm-speed-label">Trung bình</strong></div>
        </div>
        <svg id="pwm-wave-svg" viewBox="0 0 360 88" class="wave-svg"></svg>

        <div class="sim-divider"></div>
        <div class="sim-footer-row">
          <button id="btn-blink-test" class="btn-primary">Chạy thử LED chân 11 (5 lần)</button>
          <span id="blink-status" class="status-badge">Sẵn sàng</span>
        </div>
      </div>
    `;

    const explainEl = container.querySelector("#pin-explain-box");
    const sliderEl = container.querySelector("#pwm-slider");
    const valTextEl = container.querySelector("#pwm-val-text");
    const dutyEl = container.querySelector("#pwm-duty");
    const voltEl = container.querySelector("#pwm-volt");
    const speedLabelEl = container.querySelector("#pwm-speed-label");
    const waveSvg = container.querySelector("#pwm-wave-svg");
    const btnBlink = container.querySelector("#btn-blink-test");
    const blinkStatus = container.querySelector("#blink-status");

    function updatePinInfo() {
      const info = pinInfo[selectedPinGroup];
      explainEl.innerHTML = `<strong>${info.title}</strong><p>${info.desc}</p>`;
      container.querySelectorAll("#pin-group-tabs .chip-btn").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.group === selectedPinGroup);
      });
    }

    function updatePwm() {
      const duty = (pwmVal / 255) * 100;
      const volt = (pwmVal / 255) * 5;
      valTextEl.textContent = pwmVal;
      dutyEl.textContent = `${duty.toFixed(1)}%`;
      voltEl.textContent = `${volt.toFixed(2)} V`;
      speedLabelEl.textContent = pwmVal === 0 ? "Dừng" : pwmVal < 110 ? "Chậm" : pwmVal < 190 ? "Trung bình" : "Nhanh";

      // Draw 3 PWM periods
      const periodW = 110;
      const highW = (pwmVal / 255) * periodW;
      const yHigh = 18;
      const yLow = 64;
      let d = `M 12 ${pwmVal === 0 ? yLow : yHigh}`;
      for (let i = 0; i < 3; i++) {
        const x0 = 12 + i * periodW;
        if (pwmVal === 0) {
          d += ` L ${x0 + periodW} ${yLow}`;
        } else if (pwmVal === 255) {
          d += ` L ${x0 + periodW} ${yHigh}`;
        } else {
          d += ` L ${x0 + highW} ${yHigh} L ${x0 + highW} ${yLow} L ${x0 + periodW} ${yLow}`;
          if (i < 2) d += ` L ${x0 + periodW} ${yHigh}`;
        }
      }
      const avgY = yLow - (pwmVal / 255) * (yLow - yHigh);
      waveSvg.innerHTML = `
        <line x1="12" y1="${yHigh}" x2="346" y2="${yHigh}" stroke="rgba(243,233,225,0.16)" stroke-dasharray="3 3" />
        <line x1="12" y1="${yLow}" x2="346" y2="${yLow}" stroke="rgba(243,233,225,0.16)" stroke-dasharray="3 3" />
        <line x1="12" y1="${avgY.toFixed(1)}" x2="346" y2="${avgY.toFixed(1)}" stroke="#ecc77f" stroke-width="1.5" stroke-dasharray="5 3" />
        <path d="${d}" fill="none" stroke="#e8865a" stroke-width="2.6" stroke-linejoin="round" />
        <text x="14" y="80" fill="#a39389" font-size="12">0V (LOW)</text>
        <text x="275" y="13" fill="#f3b98f" font-size="12">5V (HIGH)</text>
      `;
    }

    container.querySelectorAll("#pin-group-tabs .chip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedPinGroup = btn.dataset.group;
        updatePinInfo();
      });
    });

    sliderEl.addEventListener("input", (e) => {
      pwmVal = Number(e.target.value);
      updatePwm();
    });

    btnBlink.addEventListener("click", () => {
      if (blinkTimer) clearInterval(blinkTimer);
      let step = 0;
      btnBlink.disabled = true;
      blinkStatus.textContent = "Đang chạy lần 1/5...";
      if (window.CarStage) window.CarStage.setLedState(true);

      blinkTimer = setInterval(() => {
        step++;
        const isOn = step % 2 === 0;
        const cycle = Math.floor(step / 2) + 1;
        if (step >= 10) {
          clearInterval(blinkTimer);
          blinkTimer = null;
          if (window.CarStage) window.CarStage.setLedState(false);
          blinkStatus.textContent = "Đã xong 1 chu kỳ (5 lần)";
          btnBlink.disabled = false;
          return;
        }
        if (window.CarStage) window.CarStage.setLedState(isOn);
        blinkStatus.textContent = `Lần ${cycle}/5: ${isOn ? "HIGH (Sáng)" : "LOW (Tắt)"}`;
      }, 320);
    });

    updatePinInfo();
    updatePwm();

    activeCleanup = () => {
      if (blinkTimer) clearInterval(blinkTimer);
      if (window.CarStage) window.CarStage.setLedState(false);
    };
  }

  // 2. HC-SR04 ULTRASONIC SIMULATOR
  function renderUltrasonicSim(container) {
    let distCm = 20;

    container.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <h4>Mô phỏng Sóng siêu âm HC-SR04 (Slide 23–26)</h4>
          <div class="chip-row">
            <button id="btn-preset-20" class="chip-btn is-active">Ví dụ Slide 26 (20 cm)</button>
            <button id="btn-preset-over" class="chip-btn">Vượt tầm (&gt;400 cm)</button>
          </div>
        </div>
        <div class="sim-control-row">
          <label for="us-slider">Khoảng cách tới tường: <strong id="us-dist-text">20 cm</strong></label>
          <input id="us-slider" type="range" min="1" max="450" value="20" />
        </div>
        <svg id="us-sim-svg" viewBox="0 0 360 116" class="wave-svg"></svg>
        <div class="metrics-grid">
          <div class="metric-pill"><span>Thời gian 1 chiều</span><strong id="us-oneway">583 µs</strong></div>
          <div class="metric-pill"><span>Chân Echo (2 lượt)</span><strong id="us-echo">1166 µs</strong></div>
          <div class="metric-pill"><span>Trạng thái tường</span><strong id="us-alert">An toàn</strong></div>
        </div>
        <div class="formula-box" id="us-formula"></div>
      </div>
    `;

    const slider = container.querySelector("#us-slider");
    const distText = container.querySelector("#us-dist-text");
    const svg = container.querySelector("#us-sim-svg");
    const onewayEl = container.querySelector("#us-oneway");
    const echoEl = container.querySelector("#us-echo");
    const alertEl = container.querySelector("#us-alert");
    const formulaEl = container.querySelector("#us-formula");

    function update() {
      const preset20 = container.querySelector("#btn-preset-20");
      const presetOver = container.querySelector("#btn-preset-over");
      if (preset20) preset20.classList.toggle("is-active", distCm === 20);
      if (presetOver) presetOver.classList.toggle("is-active", distCm > 400);

      if (distCm > 400) {
        distText.textContent = `${distCm} cm (> 400 cm tối đa)`;
        onewayEl.textContent = "— (Suy hao)";
        echoEl.textContent = "Timeout 38 ms (pulseIn = 0)";
        alertEl.textContent = "Ngoài tầm đo (>400 cm)";
        alertEl.style.color = "#f59e0b";

        svg.innerHTML = `
          <rect x="14" y="26" width="42" height="64" rx="5" fill="#2563eb" stroke="#93c5fd" stroke-width="1.5" />
          <circle cx="48" cy="44" r="9" fill="#f3e9e1" /><circle cx="48" cy="44" r="4" fill="#2d2522" />
          <circle cx="48" cy="72" r="9" fill="#f3e9e1" /><circle cx="48" cy="72" r="4" fill="#2d2522" />
          <text x="26" y="48" fill="#fff" font-size="12" font-weight="700">T</text>
          <text x="26" y="76" fill="#fff" font-size="12" font-weight="700">R</text>
          <line x1="62" y1="44" x2="342" y2="44" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="6 5" opacity="0.65" />
          <text x="206" y="34" fill="#fbbf24" font-size="11.5" font-weight="700" text-anchor="middle">Vượt tầm đo HC-SR04 (Max 400 cm · Không có hồi âm)</text>
          <text x="206" y="78" fill="#a8a29e" font-size="11" text-anchor="middle">pulseIn() chờ tối đa 38 ms → trả về 0</text>
        `;

        formulaEl.innerHTML = `<code>Datasheet Max = 400 cm (~23,324 µs) → pulseIn() trả <strong>0</strong> (Timeout 38 ms)</code>`;
        if (window.CarStage && window.CarStage.setObstacleDistance) {
          window.CarStage.setObstacleDistance(distCm);
        }
        return;
      }

      if (distCm < 2) {
        distText.textContent = `${distCm} cm (< 2 cm vùng mù)`;
        onewayEl.textContent = "< 58 µs";
        echoEl.textContent = "Nhiễu hồi âm";
        alertEl.textContent = "Vùng mù (<2 cm)";
        alertEl.style.color = "#f87171";

        svg.innerHTML = `
          <rect x="14" y="26" width="42" height="64" rx="5" fill="#2563eb" stroke="#93c5fd" stroke-width="1.5" />
          <circle cx="48" cy="44" r="9" fill="#f3e9e1" /><circle cx="48" cy="44" r="4" fill="#2d2522" />
          <circle cx="48" cy="72" r="9" fill="#f3e9e1" /><circle cx="48" cy="72" r="4" fill="#2d2522" />
          <text x="26" y="48" fill="#fff" font-size="12" font-weight="700">T</text>
          <text x="26" y="76" fill="#fff" font-size="12" font-weight="700">R</text>
          <rect x="64" y="14" width="14" height="88" rx="3" fill="#dc2626" stroke="#fca5a5" stroke-width="1.5" />
          <text x="215" y="54" fill="#f87171" font-size="12" font-weight="700" text-anchor="middle">Vùng mù (&lt; 2 cm): Nhiễu dư chấn đầu phát</text>
          <text x="215" y="74" fill="#cbd5e1" font-size="10.5" text-anchor="middle">Datasheet Min = 2 cm · Không đo chính xác</text>
        `;

        formulaEl.innerHTML = `<code>Datasheet Min = 2 cm → Quá sát, đầu thu bị nhiễu dư chấn đầu phát</code>`;
        if (window.CarStage && window.CarStage.setObstacleDistance) {
          window.CarStage.setObstacleDistance(distCm);
        }
        return;
      }

      const oneWayUs = Math.round(distCm / 0.0343);
      const echoUs = oneWayUs * 2;
      distText.textContent = `${distCm} cm`;
      onewayEl.textContent = `${oneWayUs} µs`;
      echoEl.textContent = `${echoUs} µs`;

      if (distCm < 15) {
        alertEl.textContent = "Sắp va chạm! Cần rẽ";
        alertEl.style.color = "#f87171";
      } else {
        alertEl.textContent = "An toàn đi tiếp";
        alertEl.style.color = "#4ade80";
      }

      const wallX = 76 + ((distCm - 2) / 398) * 255;
      const midX = (62 + wallX) / 2;
      svg.innerHTML = `
        <!-- Sensor block -->
        <rect x="14" y="26" width="42" height="64" rx="5" fill="#2563eb" stroke="#93c5fd" stroke-width="1.5" />
        <circle cx="48" cy="44" r="9" fill="#f3e9e1" /><circle cx="48" cy="44" r="4" fill="#2d2522" />
        <circle cx="48" cy="72" r="9" fill="#f3e9e1" /><circle cx="48" cy="72" r="4" fill="#2d2522" />
        <text x="26" y="48" fill="#fff" font-size="12" font-weight="700">T</text>
        <text x="26" y="76" fill="#fff" font-size="12" font-weight="700">R</text>
        <!-- Outgoing wave -->
        <line x1="62" y1="44" x2="${wallX - 6}" y2="44" stroke="#ecc77f" stroke-width="2.2" stroke-dasharray="6 4" />
        <polygon points="${wallX - 4},44 ${wallX - 12},39 ${wallX - 12},49" fill="#ecc77f" />
        <!-- Reflected wave -->
        <line x1="${wallX - 6}" y1="72" x2="64" y2="72" stroke="#9fcbdc" stroke-width="2.2" stroke-dasharray="6 4" />
        <polygon points="60,72 68,67 68,77" fill="#9fcbdc" />
        <!-- Wall -->
        <rect x="${wallX}" y="14" width="14" height="88" rx="3" fill="#a39389" stroke="#f3e9e1" stroke-width="1.5" />
        <text x="${midX}" y="35" fill="#ecc77f" font-size="12" text-anchor="middle">Đi: ${oneWayUs} µs</text>
        <text x="${midX}" y="92" fill="#9fcbdc" font-size="12" text-anchor="middle">Về: ${oneWayUs} µs</text>
      `;

      formulaEl.innerHTML = `<code>d = ${echoUs} × 0.0343 / 2 = <strong>${((echoUs * 0.0343) / 2).toFixed(1)} cm</strong></code>`;
      if (window.CarStage && window.CarStage.setObstacleDistance) {
        window.CarStage.setObstacleDistance(distCm);
      }
    }

    slider.addEventListener("input", (e) => {
      distCm = Number(e.target.value);
      update();
    });
    container.querySelector("#btn-preset-20").addEventListener("click", () => {
      distCm = 20;
      slider.value = "20";
      update();
    });
    container.querySelector("#btn-preset-over").addEventListener("click", () => {
      distCm = 420;
      slider.value = "420";
      update();
    });
    update();
  }

  // 3. L298N H-BRIDGE CONTROLLER
  function renderL298nSim(container) {
    const state = { in1: 1, in2: 0, in3: 1, in4: 0, ena: 150, enb: 150 };

    container.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <h4>Bảng điều khiển Cầu H L298N (Đồng bộ bánh xe)</h4>
        </div>
        <div class="chip-row" id="l298n-presets">
          <button class="chip-btn is-active" data-preset="forward">Tiến</button>
          <button class="chip-btn" data-preset="backward">Lùi</button>
          <button class="chip-btn" data-preset="left">Rẽ Trái</button>
          <button class="chip-btn" data-preset="right">Rẽ Phải</button>
          <button class="chip-btn" data-preset="stop">Dừng</button>
        </div>
        <div class="hbridge-grid">
          <div class="motor-panel">
            <div class="motor-title">Kênh A (Motor Trái: OUT1–2)</div>
            <div class="pin-toggles">
              <button class="pin-toggle" data-pin="in1">IN1 (D8): <span>1</span></button>
              <button class="pin-toggle" data-pin="in2">IN2 (D9): <span>0</span></button>
            </div>
            <label>ENA (D5 PWM): <strong id="ena-val">150</strong></label>
            <input id="ena-slider" type="range" min="0" max="255" value="150" />
            <div class="motor-state" id="motor-a-state">Quay Tiến</div>
          </div>
          <div class="motor-panel">
            <div class="motor-title">Kênh B (Motor Phải: OUT3–4)</div>
            <div class="pin-toggles">
              <button class="pin-toggle" data-pin="in3">IN3 (D10): <span>1</span></button>
              <button class="pin-toggle" data-pin="in4">IN4 (D11): <span>0</span></button>
            </div>
            <label>ENB (D6 PWM): <strong id="enb-val">150</strong></label>
            <input id="enb-slider" type="range" min="0" max="255" value="150" />
            <div class="motor-state" id="motor-b-state">Quay Tiến</div>
          </div>
        </div>
      </div>
    `;

    function describeMotor(a, b, en) {
      if (en === 0 || a === b) return { label: "Đứng yên (0)", dir: 0 };
      if (a === 1 && b === 0) return { label: `Quay Tiến (${Math.round((en / 255) * 100)}%)`, dir: 1 };
      return { label: `Quay Lùi (${Math.round((en / 255) * 100)}%)`, dir: -1 };
    }

    function sync() {
      container.querySelectorAll(".pin-toggle").forEach((btn) => {
        const key = btn.dataset.pin;
        const val = state[key];
        btn.classList.toggle("is-high", val === 1);
        btn.querySelector("span").textContent = val ? "HIGH (1)" : "LOW (0)";
      });
      container.querySelector("#ena-val").textContent = state.ena;
      container.querySelector("#enb-val").textContent = state.enb;
      container.querySelector("#ena-slider").value = state.ena;
      container.querySelector("#enb-slider").value = state.enb;

      const mA = describeMotor(state.in1, state.in2, state.ena);
      const mB = describeMotor(state.in3, state.in4, state.enb);
      container.querySelector("#motor-a-state").textContent = mA.label;
      container.querySelector("#motor-b-state").textContent = mB.label;

      if (window.CarStage) {
        window.CarStage.setWheelMotion(mA.dir * state.ena, mB.dir * state.enb);
      }
    }

    container.querySelectorAll(".pin-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = btn.dataset.pin;
        state[p] = state[p] ? 0 : 1;
        sync();
      });
    });

    container.querySelector("#ena-slider").addEventListener("input", (e) => {
      state.ena = Number(e.target.value);
      sync();
    });
    container.querySelector("#enb-slider").addEventListener("input", (e) => {
      state.enb = Number(e.target.value);
      sync();
    });

    const presets = {
      forward: { in1: 1, in2: 0, in3: 1, in4: 0, ena: 160, enb: 160 },
      backward: { in1: 0, in2: 1, in3: 0, in4: 1, ena: 150, enb: 150 },
      left: { in1: 0, in2: 1, in3: 1, in4: 0, ena: 145, enb: 145 },
      right: { in1: 1, in2: 0, in3: 0, in4: 1, ena: 145, enb: 145 },
      stop: { in1: 0, in2: 0, in3: 0, in4: 0, ena: 0, enb: 0 }
    };

    container.querySelectorAll("#l298n-presets .chip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        container.querySelectorAll("#l298n-presets .chip-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        Object.assign(state, presets[btn.dataset.preset]);
        sync();
      });
    });

    sync();
  }

  // 4. MECHANICS & DRIVE CODE SYNC
  function renderMechanicsSim(container) {
    const commands = {
      tien: {
        label: "tien(150)",
        left: 150,
        right: 150,
        snippet: `analogWrite(ENA, 150); analogWrite(ENB, 150);\ndigitalWrite(IN1, 1); digitalWrite(IN2, 0);\ndigitalWrite(IN3, 1); digitalWrite(IN4, 0);`
      },
      lui: {
        label: "lui(140)",
        left: -140,
        right: -140,
        snippet: `analogWrite(ENA, 140); analogWrite(ENB, 140);\ndigitalWrite(IN1, 0); digitalWrite(IN2, 1);\ndigitalWrite(IN3, 0); digitalWrite(IN4, 1);`
      },
      reTrai: {
        label: "reTrai(140)",
        left: -140,
        right: 140,
        snippet: `// Bánh trái lùi, bánh phải tiến -> Xoay trái tại chỗ\ndigitalWrite(IN1, 0); digitalWrite(IN2, 1);\ndigitalWrite(IN3, 1); digitalWrite(IN4, 0);`
      },
      rePhai: {
        label: "rePhai(140)",
        left: 140,
        right: -140,
        snippet: `// Bánh trái tiến, bánh phải lùi -> Xoay phải tại chỗ\ndigitalWrite(IN1, 1); digitalWrite(IN2, 0);\ndigitalWrite(IN3, 0); digitalWrite(IN4, 1);`
      },
      dung: {
        label: "dung()",
        left: 0,
        right: 0,
        snippet: `analogWrite(ENA, 0); analogWrite(ENB, 0);`
      }
    };

    container.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <h4>Thử nghiệm Lái Vi Sai (Slide 32–33, 37)</h4>
        </div>
        <div class="chip-row" id="drive-btns">
          <button class="chip-btn is-active" data-cmd="tien">tien()</button>
          <button class="chip-btn" data-cmd="lui">lui()</button>
          <button class="chip-btn" data-cmd="reTrai">reTrai()</button>
          <button class="chip-btn" data-cmd="rePhai">rePhai()</button>
          <button class="chip-btn" data-cmd="dung">dung()</button>
        </div>
        <p class="sim-note">Nhìn hai bánh xe trên mô hình bên trái — chúng đang quay theo lệnh <strong id="drive-cmd-name">tien(150)</strong>:</p>
        <pre class="code-mini"><code id="drive-code-preview"></code></pre>
        <div class="sim-footer-row" style="margin-top:10px">
          <button type="button" id="btn-drive-3d-launch" class="btn-primary">▶ Tự lái trực tiếp trên Xe 3D</button>
        </div>
        <div class="sim-divider"></div>
        <div class="checklist-box">
          <strong>Checklist hoàn thiện xe (Slide 33):</strong>
          <label><input type="checkbox" checked /> Cân chỉnh tốc độ 2 motor để xe đi thẳng không bị lệch</label>
          <label><input type="checkbox" /> Căn thời gian <code>delay()</code> quay góc vuông 90° chuẩn</label>
          <label><input type="checkbox" /> Bó gọn dây Jumper, decor xe gọn không che cảm biến</label>
        </div>
      </div>
    `;

    function applyCmd(key) {
      const cmd = commands[key];
      container.querySelectorAll("#drive-btns .chip-btn").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.cmd === key);
      });
      container.querySelector("#drive-cmd-name").textContent = cmd.label;
      container.querySelector("#drive-code-preview").textContent = cmd.snippet;
      if (window.CarStage) window.CarStage.setWheelMotion(cmd.left, cmd.right);
    }

    container.querySelectorAll("#drive-btns .chip-btn").forEach((b) => {
      b.addEventListener("click", () => applyCmd(b.dataset.cmd));
    });
    const launch3dBtn = container.querySelector("#btn-drive-3d-launch");
    if (launch3dBtn) {
      launch3dBtn.addEventListener("click", () => {
        if (window.MazeBotApp && window.MazeBotApp.openLive3DSim) {
          window.MazeBotApp.openLive3DSim("manual");
        }
      });
    }
    applyCmd("tien");
  }

  // 5. POWER & WIRING VERIFIER
  function renderPowerSim(container) {
    const pState = { batteryOn: true, jumper5V: true, commonGnd: true };

    container.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <h4>Kiểm tra Mạch Nguồn & Chung Mass (Slide 15, 29)</h4>
        </div>
        <div class="power-switches">
          <button class="pin-toggle is-high" data-sw="batteryOn">Công tắc Pin 18650 (7.4V): <span>BẬT</span></button>
          <button class="pin-toggle is-high" data-sw="jumper5V">Jumper 5V trên L298N: <span>GẮN</span></button>
          <button class="pin-toggle is-high" data-sw="commonGnd">Dây nối chung GND: <span>ĐÃ NỐI</span></button>
        </div>
        <div class="power-flow" id="power-flow-status"></div>
      </div>
    `;

    function renderStatus() {
      container.querySelectorAll(".power-switches .pin-toggle").forEach((btn) => {
        const k = btn.dataset.sw;
        const on = pState[k];
        btn.classList.toggle("is-high", on);
        if (k === "batteryOn") btn.querySelector("span").textContent = on ? "BẬT" : "TẮT";
        if (k === "jumper5V") btn.querySelector("span").textContent = on ? "GẮN" : "THÁO";
        if (k === "commonGnd") btn.querySelector("span").textContent = on ? "ĐÃ NỐI" : "BỊ NGẮT";
      });

      const flowEl = container.querySelector("#power-flow-status");
      if (window.CarStage && window.CarStage.setPowerState) {
        window.CarStage.setPowerState(pState);
      }
      if (!pState.batteryOn) {
        flowEl.innerHTML = `<div class="status-alert is-warn">Pin đang TẮT: Cả L298N và Arduino đều không có nguồn (trừ khi Arduino cắm USB).</div>`;
      } else if (!pState.commonGnd) {
        flowEl.innerHTML = `<div class="status-alert is-danger">LỖI NGUY HIỂM: Mất dây GND chung! Motor sẽ đứng im hoặc chạy giật loạn do thiếu điểm tham chiếu 0V.</div>`;
      } else if (!pState.jumper5V) {
        flowEl.innerHTML = `<div class="status-alert is-warn">Đã tháo Jumper 5V: L298N có 7.4V cho Motor, nhưng mạch 78M05 ngắt nên không cấp 5V cho Arduino (phải nuôi Arduino riêng).</div>`;
      } else {
        flowEl.innerHTML = `
          <div class="status-alert is-ok">Mạch chuẩn: Pin 7.4V → L298N (Motor) → Ổn áp 78M05 → 5V → Arduino Uno + 3× HC-SR04. Chung GND ổn định!</div>
        `;
      }
    }

    container.querySelectorAll(".power-switches .pin-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.sw;
        pState[k] = !pState[k];
        renderStatus();
      });
    });

    renderStatus();
  }

  // 6. MAZE WALL-FOLLOWING ARENA (2D Canvas)
  function renderMazeSim(container) {
    let rule = "left";
    let running = true;
    let wallThresh = 24;
    let simRaf = null;

    container.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <h4>Sân Mê Cung Mô phỏng Bám tường (Slide 13, 30)</h4>
          <button type="button" id="btn-maze-3d-launch" class="chip-btn is-active">▶ Chạy trên Xe 3D</button>
        </div>
        <div class="maze-toolbar">
          <div class="chip-row">
            <button class="chip-btn is-active" data-rule="left">Bám tường Trái</button>
            <button class="chip-btn" data-rule="right">Bám tường Phải</button>
          </div>
          <div class="chip-row">
            <button id="maze-toggle" class="btn-primary">Tạm dừng</button>
            <button id="maze-reset" class="chip-btn">Chạy lại</button>
          </div>
        </div>
        <div class="sim-control-row">
          <label for="maze-thresh">Ngưỡng phát hiện tường: <strong id="maze-thresh-val">24 px</strong></label>
          <input id="maze-thresh" type="range" min="16" max="36" value="24" />
        </div>
        <canvas id="maze-canvas" width="380" height="240" class="maze-canvas"></canvas>
        <div class="metrics-grid">
          <div class="metric-pill"><span>Mắt Trái</span><strong id="m-left">--</strong></div>
          <div class="metric-pill"><span>Mắt Trước</span><strong id="m-front">--</strong></div>
          <div class="metric-pill"><span>Mắt Phải</span><strong id="m-right">--</strong></div>
        </div>
        <div class="formula-box" id="maze-decision">Đang khởi động...</div>
      </div>
    `;

    const canvas = container.querySelector("#maze-canvas");
    const ctx = canvas.getContext("2d");
    const mLeftEl = container.querySelector("#m-left");
    const mFrontEl = container.querySelector("#m-front");
    const mRightEl = container.querySelector("#m-right");
    const decisionEl = container.querySelector("#maze-decision");

    // Simple maze walls (segments: [x1, y1, x2, y2])
    const walls = [
      // Outer boundary
      [10, 10, 370, 10],
      [370, 10, 370, 230],
      [370, 230, 10, 230],
      [10, 230, 10, 10],
      // Inner maze walls
      [10, 82, 190, 82],
      [120, 152, 300, 152],
      [255, 10, 255, 95],
      [190, 82, 190, 120]
    ];

    const goal = { x: 325, y: 46, r: 16 };
    const bot = { x: 46, y: 46, angle: 0, speed: 1.35 };

    function resetBot() {
      bot.x = 46;
      bot.y = 46;
      bot.angle = 0;
    }

    function raycast(ox, oy, ang, maxDist = 110) {
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      let best = maxDist;
      for (const [x1, y1, x2, y2] of walls) {
        const sx = x2 - x1;
        const sy = y2 - y1;
        const denom = dx * sy - dy * sx;
        if (Math.abs(denom) < 1e-6) continue;
        const qpx = x1 - ox;
        const qpy = y1 - oy;
        const t = (qpx * sy - qpy * sx) / denom;
        const u = (qpx * dy - qpy * dx) / denom;
        if (t > 0 && t < best && u >= 0 && u <= 1) {
          best = t;
        }
      }
      return best;
    }

    function step() {
      const dFront = raycast(bot.x, bot.y, bot.angle);
      const dLeft = raycast(bot.x, bot.y, bot.angle - Math.PI / 2);
      const dRight = raycast(bot.x, bot.y, bot.angle + Math.PI / 2);

      mLeftEl.textContent = `${Math.round(dLeft)} cm`;
      mFrontEl.textContent = `${Math.round(dFront)} cm`;
      mRightEl.textContent = `${Math.round(dRight)} cm`;

      const distGoal = Math.hypot(bot.x - goal.x, bot.y - goal.y);
      if (distGoal < goal.r + 6) {
        decisionEl.textContent = "ĐÃ TỚI ĐÍCH! (Bấm Chạy lại để thử chiến lược khác)";
        running = false;
        container.querySelector("#maze-toggle").textContent = "Tiếp tục";
      } else if (running) {
        const openGap = wallThresh + 20;
        let msg = "Đi thẳng";
        if (rule === "left") {
          if (dFront < wallThresh) {
            bot.angle += 0.095;
            msg = "Phía trước có tường → Rẽ phải";
          } else if (dLeft > openGap) {
            bot.angle -= 0.045;
            bot.x += Math.cos(bot.angle) * bot.speed * 0.85;
            bot.y += Math.sin(bot.angle) * bot.speed * 0.85;
            msg = "Bên trái trống → Bám cua trái";
          } else {
            if (dLeft < wallThresh - 5) bot.angle += 0.025;
            else if (dLeft > wallThresh + 5) bot.angle -= 0.02;
            bot.x += Math.cos(bot.angle) * bot.speed;
            bot.y += Math.sin(bot.angle) * bot.speed;
            msg = "Bám song song tường trái → Đi thẳng";
          }
        } else {
          if (dFront < wallThresh) {
            bot.angle -= 0.095;
            msg = "Phía trước có tường → Rẽ trái";
          } else if (dRight > openGap) {
            bot.angle += 0.045;
            bot.x += Math.cos(bot.angle) * bot.speed * 0.85;
            bot.y += Math.sin(bot.angle) * bot.speed * 0.85;
            msg = "Bên phải trống → Bám cua phải";
          } else {
            if (dRight < wallThresh - 5) bot.angle -= 0.025;
            else if (dRight > wallThresh + 5) bot.angle += 0.02;
            bot.x += Math.cos(bot.angle) * bot.speed;
            bot.y += Math.sin(bot.angle) * bot.speed;
            msg = "Bám song song tường phải → Đi thẳng";
          }
        }
        decisionEl.textContent = msg;
      }

      // Draw
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#231c19";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Start & Goal
      ctx.fillStyle = "rgba(158, 217, 164, 0.22)";
      ctx.beginPath();
      ctx.arc(46, 46, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#9ed9a4";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("START", 46, 50);

      ctx.fillStyle = "rgba(232, 134, 90, 0.25)";
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#e8865a";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#f5bd9c";
      ctx.fillText("GOAL", goal.x, goal.y + 4);

      // Walls
      ctx.strokeStyle = "#a39389";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (const [x1, y1, x2, y2] of walls) {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
      ctx.stroke();

      // Sensor rays
      const rays = [
        { ang: bot.angle, len: dFront, color: "#ee9468" },
        { ang: bot.angle - Math.PI / 2, len: dLeft, color: "#9ed9a4" },
        { ang: bot.angle + Math.PI / 2, len: dRight, color: "#9fcbdc" }
      ];
      for (const r of rays) {
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(bot.x, bot.y);
        ctx.lineTo(bot.x + Math.cos(r.ang) * Math.min(r.len, 65), bot.y + Math.sin(r.ang) * Math.min(r.len, 65));
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Robot body
      ctx.save();
      ctx.translate(bot.x, bot.y);
      ctx.rotate(bot.angle);
      ctx.fillStyle = "#06b6d4";
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-11, -8, 22, 16, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.fillRect(7, -4, 4, 8);
      ctx.restore();

      simRaf = requestAnimationFrame(step);
    }

    container.querySelectorAll("[data-rule]").forEach((btn) => {
      btn.addEventListener("click", () => {
        container.querySelectorAll("[data-rule]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        rule = btn.dataset.rule;
        resetBot();
        running = true;
        container.querySelector("#maze-toggle").textContent = "Tạm dừng";
      });
    });

    container.querySelector("#maze-toggle").addEventListener("click", (e) => {
      running = !running;
      e.target.textContent = running ? "Tạm dừng" : "Tiếp tục";
    });

    container.querySelector("#maze-reset").addEventListener("click", () => {
      resetBot();
      running = true;
      container.querySelector("#maze-toggle").textContent = "Tạm dừng";
    });

    container.querySelector("#maze-thresh").addEventListener("input", (e) => {
      wallThresh = Number(e.target.value);
      container.querySelector("#maze-thresh-val").textContent = `${wallThresh} px`;
    });
    const maze3dBtn = container.querySelector("#btn-maze-3d-launch");
    if (maze3dBtn) {
      maze3dBtn.addEventListener("click", () => {
        if (window.MazeBotApp && window.MazeBotApp.openLive3DSim) {
          window.MazeBotApp.openLive3DSim("auto", rule);
        }
      });
    }

    simRaf = requestAnimationFrame(step);
    activeCleanup = () => {
      if (simRaf) cancelAnimationFrame(simRaf);
    };
  }

  return { render, cleanup };
})();
