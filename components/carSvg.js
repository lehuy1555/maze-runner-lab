window.CarStage = (function () {
  let rootEl = null;
  let onSelectCb = null;
  let onHoverCb = null;
  let leftWheelAnim = null;
  let rightWheelAnim = null;
  let wheelPhaseL = 0;
  let wheelPhaseR = 0;
  let speedL = 0;
  let speedR = 0;
  let rafId = null;

  function createSvgMarkup() {
    return `
      <svg id="robot-svg" viewBox="0 0 920 520" class="robot-svg" role="img" aria-label="Giải phẫu xe Robot dò mê cung">
        <defs>
          <filter id="glow-accent" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#cf7b57" flood-opacity="0.55" />
          </filter>
          <linearGradient id="chassisGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f2e2d4" stop-opacity="0.96" />
            <stop offset="100%" stop-color="#e5cfbe" stop-opacity="0.96" />
          </linearGradient>
          <linearGradient id="chassisDarkGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#2c2623" stop-opacity="0.95" />
            <stop offset="100%" stop-color="#211c19" stop-opacity="0.96" />
          </linearGradient>
          <linearGradient id="cell18650" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#5b8def" />
            <stop offset="50%" stop-color="#3b6fd8" />
            <stop offset="100%" stop-color="#244b9e" />
          </linearGradient>
          <linearGradient id="heatsinkGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#9ca3af" />
            <stop offset="50%" stop-color="#e5e7eb" />
            <stop offset="100%" stop-color="#6b7280" />
          </linearGradient>
          <!-- Isometric Diamond Grid matching OS Visualized -->
          <pattern id="isoGrid" width="56" height="32.33" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 56 16.165 L 28 32.33 L 0 16.165 Z" fill="none" stroke="var(--iso-grid)" stroke-width="1"/>
          </pattern>
          <radialGradient id="stageFade" cx="50%" cy="50%" r="52%">
            <stop offset="60%" stop-color="white" stop-opacity="1"/>
            <stop offset="100%" stop-color="white" stop-opacity="0"/>
          </radialGradient>
          <mask id="isoMask">
            <rect x="0" y="0" width="920" height="520" fill="url(#stageFade)" />
          </mask>
        </defs>

        <!-- Isometric grid background faded at edges -->
        <rect x="0" y="0" width="920" height="520" fill="url(#isoGrid)" mask="url(#isoMask)" />

        <!-- Orientation indicator -->
        <g class="stage-guides" opacity="0.8">
          <path d="M 110 265 L 68 265 M 80 256 L 68 265 L 80 274" stroke="var(--ink-muted)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="56" y="246" fill="var(--ink-muted)" font-size="12" font-weight="650" text-anchor="middle">HƯỚNG TIẾN</text>
        </g>

        <!-- Exploded guide lines -->
        <g class="exploded-guides">
          <line x1="255" y1="265" x2="165" y2="265" stroke="#16a34a" stroke-dasharray="4 4" stroke-width="1.6" />
          <line x1="485" y1="265" x2="485" y2="180" stroke="#0e7490" stroke-dasharray="4 4" stroke-width="1.6" />
          <line x1="635" y1="265" x2="660" y2="335" stroke="#cf7b57" stroke-dasharray="4 4" stroke-width="1.6" />
          <line x1="765" y1="265" x2="800" y2="205" stroke="#dc2626" stroke-dasharray="4 4" stroke-width="1.6" />
        </g>

        <!-- MODULE 6: MAZE / SENSOR SWEEP ZONE -->
        <g class="module-group" data-module="maze" tabindex="0" role="button" aria-label="Thuật toán Mê cung và BTVN">
          <g class="sensor-beams" id="sensor-beams">
            <path d="M 218 265 L 118 228 L 118 302 Z" fill="rgba(207, 123, 87, 0.16)" stroke="rgba(207, 123, 87, 0.6)" stroke-dasharray="5 4" stroke-width="1.5" />
            <path d="M 184 252 A 36 36 0 0 1 184 278" fill="none" stroke="#cf7b57" stroke-width="2" />
            <path d="M 162 244 A 58 58 0 0 1 162 286" fill="none" stroke="#cf7b57" stroke-width="1.6" />
            <path d="M 295 162 L 258 72 L 332 72 Z" fill="rgba(22, 163, 74, 0.12)" stroke="rgba(22, 163, 74, 0.5)" stroke-dasharray="5 4" stroke-width="1.4" />
            <path d="M 295 368 L 258 458 L 332 458 Z" fill="rgba(22, 163, 74, 0.12)" stroke="rgba(22, 163, 74, 0.5)" stroke-dasharray="5 4" stroke-width="1.4" />
          </g>
          <g transform="translate(88, 66)" class="maze-pill-node">
            <rect x="0" y="0" width="174" height="46" rx="12" fill="var(--surface)" stroke="#cf7b57" stroke-width="1.8" />
            <circle cx="22" cy="23" r="7" fill="#cf7b57" />
            <text x="38" y="20" fill="var(--ink-strong)" font-size="12" font-weight="700">MÊ CUNG & BTVN</text>
            <text x="38" y="36" fill="var(--ink-muted)" font-size="12">Thuật toán bám tường</text>
          </g>
        </g>

        <!-- MODULE 4: MECHANICS, CHASSIS, MOTORS, WHEELS & CASTER -->
        <g class="module-group" data-module="mechanics" tabindex="0" role="button" aria-label="Truyền động và Cơ khí Khung xe">
          <!-- Left DC Motor + Gearbox (top) -->
          <g transform="translate(540, 108)">
            <rect x="0" y="14" width="66" height="30" rx="5" fill="#eab308" stroke="#a16207" stroke-width="1.5" />
            <rect x="66" y="17" width="38" height="24" rx="4" fill="#d6d3d1" stroke="#78716c" stroke-width="1.2" />
            <rect x="-12" y="-36" width="118" height="40" rx="10" fill="#2d2522" stroke="#574a44" stroke-width="2" />
            <g id="wheel-tread-left">
              <g class="tread-strip">
                <line x1="-8" y1="-34" x2="-8" y2="2" stroke="#665851" stroke-width="4" />
                <line x1="12" y1="-34" x2="12" y2="2" stroke="#665851" stroke-width="4" />
                <line x1="32" y1="-34" x2="32" y2="2" stroke="#665851" stroke-width="4" />
                <line x1="52" y1="-34" x2="52" y2="2" stroke="#665851" stroke-width="4" />
                <line x1="72" y1="-34" x2="72" y2="2" stroke="#665851" stroke-width="4" />
                <line x1="92" y1="-34" x2="92" y2="2" stroke="#665851" stroke-width="4" />
                <line x1="112" y1="-34" x2="112" y2="2" stroke="#665851" stroke-width="4" />
              </g>
            </g>
            <text x="47" y="-12" fill="#f3e9e1" font-size="12" font-weight="600" text-anchor="middle">Bánh Trái</text>
          </g>

          <!-- Right DC Motor + Gearbox (bottom) -->
          <g transform="translate(540, 382)">
            <rect x="0" y="-4" width="66" height="30" rx="5" fill="#eab308" stroke="#a16207" stroke-width="1.5" />
            <rect x="66" y="-1" width="38" height="24" rx="4" fill="#d6d3d1" stroke="#78716c" stroke-width="1.2" />
            <rect x="-12" y="34" width="118" height="40" rx="10" fill="#2d2522" stroke="#574a44" stroke-width="2" />
            <g id="wheel-tread-right">
              <g class="tread-strip">
                <line x1="-8" y1="36" x2="-8" y2="72" stroke="#665851" stroke-width="4" />
                <line x1="12" y1="36" x2="12" y2="72" stroke="#665851" stroke-width="4" />
                <line x1="32" y1="36" x2="32" y2="72" stroke="#665851" stroke-width="4" />
                <line x1="52" y1="36" x2="52" y2="72" stroke="#665851" stroke-width="4" />
                <line x1="72" y1="36" x2="72" y2="72" stroke="#665851" stroke-width="4" />
                <line x1="92" y1="36" x2="92" y2="72" stroke="#665851" stroke-width="4" />
                <line x1="112" y1="36" x2="112" y2="72" stroke="#665851" stroke-width="4" />
              </g>
            </g>
            <text x="47" y="58" fill="#f3e9e1" font-size="12" font-weight="600" text-anchor="middle">Bánh Phải</text>
          </g>

          <!-- Main Chassis Plate (adapts via surface-sunken & card-line) -->
          <path class="chassis-plate" d="M 255 156 L 785 156 Q 825 156 825 196 L 825 334 Q 825 374 785 374 L 255 374 Q 210 374 200 322 L 200 208 Q 210 156 255 156 Z"
            fill="var(--surface-sunken)" stroke="var(--accent)" stroke-width="2.5" />
          <g class="chassis-details">
            <rect x="330" y="172" width="42" height="8" rx="4" fill="var(--bg)" stroke="var(--card-line)" />
            <rect x="330" y="350" width="42" height="8" rx="4" fill="var(--bg)" stroke="var(--card-line)" />
            <rect x="490" y="172" width="50" height="8" rx="4" fill="var(--bg)" stroke="var(--card-line)" />
            <rect x="490" y="350" width="50" height="8" rx="4" fill="var(--bg)" stroke="var(--card-line)" />
            <!-- Brass Standoffs -->
            <circle cx="388" cy="192" r="6.5" fill="#d97706" stroke="#fde68a" stroke-width="1.5" />
            <circle cx="388" cy="338" r="6.5" fill="#d97706" stroke="#fde68a" stroke-width="1.5" />
            <circle cx="536" cy="192" r="6.5" fill="#d97706" stroke="#fde68a" stroke-width="1.5" />
            <circle cx="536" cy="338" r="6.5" fill="#d97706" stroke="#fde68a" stroke-width="1.5" />
            <!-- Caster wheel -->
            <circle cx="242" cy="265" r="16" fill="#57534e" stroke="#a8a29e" stroke-width="1.5" stroke-dasharray="3 2" />
            <circle cx="242" cy="265" r="7" fill="#f5f5f4" />
            <text x="435" y="398" fill="var(--accent-ink)" font-size="12" font-weight="650" text-anchor="middle">Khung xe + Cọc đồng + Motor DC</text>
          </g>
        </g>

        <!-- WIRING HARNESS LAYER -->
        <g class="wiring-layer" id="wiring-layer">
          <path class="wire wire-power" data-wire-for="power l298n" d="M 730 220 C 705 220, 705 212, 682 212" />
          <path class="wire wire-5v" data-wire-for="power l298n arduino ultrasonic" d="M 682 232 C 705 232, 705 322, 725 322" />
          <path class="wire wire-5v" data-wire-for="power arduino" d="M 725 335 C 620 360, 520 356, 470 330" />
          <path class="wire wire-5v" data-wire-for="power ultrasonic" d="M 725 342 C 540 374, 340 352, 232 292" />
          <path class="wire wire-gnd" data-wire-for="power l298n arduino ultrasonic" d="M 730 245 L 682 245 L 540 342 L 455 330" />
          <path class="wire wire-sig" data-wire-for="arduino l298n" d="M 520 210 C 555 210, 555 226, 588 226" />
          <path class="wire wire-sig" data-wire-for="arduino l298n" d="M 520 224 C 555 224, 555 244, 588 244" />
          <path class="wire wire-sig" data-wire-for="arduino l298n" d="M 520 238 C 555 238, 555 262, 588 262" />
          <path class="wire wire-sig" data-wire-for="arduino l298n" d="M 520 252 C 555 252, 555 280, 588 280" />
          <path class="wire wire-motor" data-wire-for="l298n mechanics" d="M 632 200 L 632 145 L 590 145" />
          <path class="wire wire-motor" data-wire-for="l298n mechanics" d="M 632 330 L 632 385 L 590 385" />
          <path class="wire wire-sensor" data-wire-for="arduino ultrasonic" d="M 382 248 C 325 248, 285 260, 232 260" />
          <path class="wire wire-sensor" data-wire-for="arduino ultrasonic" d="M 412 206 C 365 186, 330 186, 295 186" />
          <path class="wire wire-sensor" data-wire-for="arduino ultrasonic" d="M 412 324 C 365 344, 330 344, 295 344" />
        </g>

        <!-- MODULE 5: POWER (18650 + BREADBOARD) -->
        <g class="module-group" data-module="power" tabindex="0" role="button" aria-label="Nguồn Pin 18650 và Breadboard">
          <g class="layer-power-body" transform="translate(722, 186)">
            <rect x="0" y="0" width="84" height="96" rx="8" fill="#2d2522" stroke="#574a44" stroke-width="2" />
            <rect x="8" y="10" width="68" height="32" rx="6" fill="url(#cell18650)" stroke="#93c5fd" stroke-width="1" />
            <rect x="74" y="19" width="5" height="14" rx="2" fill="#e2e8f0" />
            <text x="42" y="30" fill="#eff6ff" font-size="12" font-weight="700" text-anchor="middle">18650</text>
            <rect x="8" y="52" width="68" height="32" rx="6" fill="url(#cell18650)" stroke="#93c5fd" stroke-width="1" />
            <rect x="4" y="61" width="5" height="14" rx="2" fill="#e2e8f0" />
            <text x="42" y="72" fill="#eff6ff" font-size="12" font-weight="700" text-anchor="middle">18650</text>
            <g transform="translate(4, 108)">
              <rect x="0" y="0" width="76" height="50" rx="5" fill="#fef6f0" stroke="#c4b5a9" stroke-width="1.5" />
              <line x1="6" y1="8" x2="70" y2="8" stroke="#dc2626" stroke-width="2" />
              <line x1="6" y1="42" x2="70" y2="42" stroke="#2563eb" stroke-width="2" />
              <rect x="8" y="23" width="60" height="4" rx="1" fill="#d6d3d1" />
              <circle cx="14" cy="16" r="1.5" fill="#44403c" /><circle cx="24" cy="16" r="1.5" fill="#44403c" />
              <circle cx="34" cy="16" r="1.5" fill="#44403c" /><circle cx="44" cy="16" r="1.5" fill="#44403c" />
              <circle cx="54" cy="16" r="1.5" fill="#44403c" /><circle cx="64" cy="16" r="1.5" fill="#44403c" />
              <circle cx="14" cy="34" r="1.5" fill="#44403c" /><circle cx="24" cy="34" r="1.5" fill="#44403c" />
              <circle cx="34" cy="34" r="1.5" fill="#44403c" /><circle cx="44" cy="34" r="1.5" fill="#44403c" />
              <circle cx="54" cy="34" r="1.5" fill="#44403c" /><circle cx="64" cy="34" r="1.5" fill="#44403c" />
            </g>
            <text x="42" y="176" fill="var(--ink-strong)" font-size="12" font-weight="650" text-anchor="middle">Pin & Breadboard</text>
          </g>
        </g>

        <!-- MODULE 3: L298N MOTOR DRIVER -->
        <g class="module-group" data-module="l298n" tabindex="0" role="button" aria-label="Mạch cầu H L298N">
          <g class="layer-l298n-body" transform="translate(585, 200)">
            <rect x="0" y="0" width="96" height="130" rx="7" fill="#b91c1c" stroke="#f87171" stroke-width="2" />
            <rect x="34" y="20" width="48" height="44" rx="3" fill="url(#heatsinkGrad)" stroke="#475569" stroke-width="1.2" />
            <line x1="42" y1="20" x2="42" y2="64" stroke="#64748b" stroke-width="2" />
            <line x1="54" y1="20" x2="54" y2="64" stroke="#64748b" stroke-width="2" />
            <line x1="66" y1="20" x2="66" y2="64" stroke="#64748b" stroke-width="2" />
            <rect x="14" y="24" width="14" height="16" rx="2" fill="#1e293b" />
            <circle cx="21" cy="54" r="8" fill="#0f172a" stroke="#cbd5e1" stroke-width="1.5" />
            <rect x="20" y="-4" width="32" height="14" rx="2" fill="#0284c7" stroke="#bae6fd" stroke-width="1" />
            <rect x="20" y="120" width="32" height="14" rx="2" fill="#0284c7" stroke="#bae6fd" stroke-width="1" />
            <rect x="84" y="24" width="16" height="48" rx="2" fill="#0284c7" stroke="#bae6fd" stroke-width="1" />
            <rect x="6" y="72" width="14" height="42" rx="2" fill="#111827" />
            <circle cx="13" cy="78" r="2" fill="#facc15" /><circle cx="13" cy="85" r="2" fill="#facc15" />
            <circle cx="13" cy="92" r="2" fill="#facc15" /><circle cx="13" cy="99" r="2" fill="#facc15" />
            <circle cx="13" cy="106" r="2" fill="#facc15" />
            <circle cx="68" cy="102" r="4" fill="#ef4444" stroke="#fecaca" stroke-width="1" />
            <text x="52" y="88" fill="#fef2f2" font-size="12" font-weight="700" text-anchor="middle">L298N</text>
          </g>
        </g>

        <!-- MODULE 1: ARDUINO UNO R3 -->
        <g class="module-group" data-module="arduino" tabindex="0" role="button" aria-label="Arduino Uno R3">
          <g class="layer-arduino-body" transform="translate(382, 200)">
            <rect x="0" y="0" width="152" height="130" rx="8" fill="#0e7490" stroke="#22d3ee" stroke-width="2" />
            <rect x="-10" y="20" width="34" height="28" rx="3" fill="#e2e8f0" stroke="#475569" stroke-width="1.5" />
            <rect x="-8" y="86" width="30" height="24" rx="3" fill="#1e293b" stroke="#64748b" stroke-width="1.2" />
            <rect x="52" y="54" width="64" height="24" rx="3" fill="#0f172a" stroke="#475569" stroke-width="1.2" />
            <text x="84" y="70" fill="#e2e8f0" font-size="12" font-family="monospace" text-anchor="middle">UNO R3</text>
            <rect x="28" y="6" width="112" height="12" rx="2" fill="#0f172a" />
            <text x="84" y="30" fill="#ecfeff" font-size="12" text-anchor="middle">Digital & PWM (~)</text>
            <rect x="34" y="112" width="106" height="12" rx="2" fill="#0f172a" />
            <text x="87" y="106" fill="#ecfeff" font-size="12" text-anchor="middle">Power & A0–A5</text>
            <circle id="uno-led-tx" cx="44" cy="40" r="4.5" fill="#10b981" />
            <circle id="uno-led-pin11" cx="122" cy="40" r="5" fill="#334155" stroke="#94a3b8" stroke-width="1" />
            <circle cx="14" cy="12" r="5" fill="#e2e8f0" stroke="#ef4444" stroke-width="1.5" />
          </g>
        </g>

        <!-- MODULE 2: 3x ULTRASONIC HC-SR04 -->
        <g class="module-group" data-module="ultrasonic" tabindex="0" role="button" aria-label="3 Cảm biến siêu âm HC-SR04">
          <g class="layer-sensor-body">
            <g transform="translate(212, 224)">
              <rect x="0" y="0" width="22" height="82" rx="4" fill="#2563eb" stroke="#93c5fd" stroke-width="1.8" />
              <circle cx="6" cy="20" r="13" fill="#f1f5f9" stroke="#475569" stroke-width="2" />
              <circle cx="6" cy="20" r="7" fill="#1e293b" />
              <circle cx="6" cy="62" r="13" fill="#f1f5f9" stroke="#475569" stroke-width="2" />
              <circle cx="6" cy="62" r="7" fill="#1e293b" />
            </g>
            <g transform="translate(254, 152)">
              <rect x="0" y="0" width="82" height="22" rx="4" fill="#2563eb" stroke="#93c5fd" stroke-width="1.8" />
              <circle cx="20" cy="6" r="13" fill="#f1f5f9" stroke="#475569" stroke-width="2" />
              <circle cx="20" cy="6" r="7" fill="#1e293b" />
              <circle cx="62" cy="6" r="13" fill="#f1f5f9" stroke="#475569" stroke-width="2" />
              <circle cx="62" cy="6" r="7" fill="#1e293b" />
            </g>
            <g transform="translate(254, 356)">
              <rect x="0" y="0" width="82" height="22" rx="4" fill="#2563eb" stroke="#93c5fd" stroke-width="1.8" />
              <circle cx="20" cy="16" r="13" fill="#f1f5f9" stroke="#475569" stroke-width="2" />
              <circle cx="20" cy="16" r="7" fill="#1e293b" />
              <circle cx="62" cy="16" r="13" fill="#f1f5f9" stroke="#475569" stroke-width="2" />
              <circle cx="62" cy="16" r="7" fill="#1e293b" />
            </g>
            <text x="150" y="346" fill="var(--ink-strong)" font-size="12" font-weight="650" text-anchor="middle">3× HC-SR04</text>
          </g>
        </g>

        <!-- Numbered Badges -->
        <g class="callout-pins">
          <g class="pin-badge" data-module-pin="arduino" transform="translate(458, 186)">
            <circle r="12" fill="#cf7b57" stroke="#fef6f0" stroke-width="2" />
            <text y="4" fill="#ffffff" font-size="12" font-weight="800" text-anchor="middle">1</text>
          </g>
          <g class="pin-badge" data-module-pin="ultrasonic" transform="translate(194, 210)">
            <circle r="12" fill="#3c7440" stroke="#fef6f0" stroke-width="2" />
            <text y="4" fill="#ffffff" font-size="12" font-weight="800" text-anchor="middle">2</text>
          </g>
          <g class="pin-badge" data-module-pin="l298n" transform="translate(633, 186)">
            <circle r="12" fill="#b45309" stroke="#fef6f0" stroke-width="2" />
            <text y="4" fill="#ffffff" font-size="12" font-weight="800" text-anchor="middle">3</text>
          </g>
          <g class="pin-badge" data-module-pin="mechanics" transform="translate(668, 92)">
            <circle r="12" fill="#36628c" stroke="#fef6f0" stroke-width="2" />
            <text y="4" fill="#ffffff" font-size="12" font-weight="800" text-anchor="middle">4</text>
          </g>
          <g class="pin-badge" data-module-pin="power" transform="translate(764, 172)">
            <circle r="12" fill="#ab3f35" stroke="#fef6f0" stroke-width="2" />
            <text y="4" fill="#ffffff" font-size="12" font-weight="800" text-anchor="middle">5</text>
          </g>
          <g class="pin-badge" data-module-pin="maze" transform="translate(88, 66)">
            <circle r="12" fill="#64539f" stroke="#fef6f0" stroke-width="2" />
            <text y="4" fill="#ffffff" font-size="12" font-weight="800" text-anchor="middle">6</text>
          </g>
        </g>
      </svg>
    `;
  }

  function animateWheels() {
    if (speedL !== 0 || speedR !== 0) {
      wheelPhaseL = (wheelPhaseL - speedL * 0.035) % 20;
      wheelPhaseR = (wheelPhaseR - speedR * 0.035) % 20;
      if (leftWheelAnim) leftWheelAnim.setAttribute("transform", `translate(${wheelPhaseL.toFixed(2)}, 0)`);
      if (rightWheelAnim) rightWheelAnim.setAttribute("transform", `translate(${wheelPhaseR.toFixed(2)}, 0)`);
    }
    rafId = requestAnimationFrame(animateWheels);
  }

  function init(container, { onSelect, onHover }) {
    rootEl = container;
    onSelectCb = onSelect;
    onHoverCb = onHover;
    rootEl.innerHTML = createSvgMarkup();

    leftWheelAnim = rootEl.querySelector("#wheel-tread-left .tread-strip");
    rightWheelAnim = rootEl.querySelector("#wheel-tread-right .tread-strip");

    const groups = rootEl.querySelectorAll(".module-group");
    groups.forEach((g) => {
      const modId = g.getAttribute("data-module");
      g.addEventListener("mouseenter", (e) => {
        setHoveredModule(modId);
        if (onHoverCb) onHoverCb(modId, e);
      });
      g.addEventListener("mousemove", (e) => {
        if (onHoverCb) onHoverCb(modId, e);
      });
      g.addEventListener("mouseleave", () => {
        setHoveredModule(null);
        if (onHoverCb) onHoverCb(null, null);
      });
      g.addEventListener("click", (e) => {
        e.stopPropagation();
        if (onSelectCb) onSelectCb(modId);
      });
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (onSelectCb) onSelectCb(modId);
        }
      });
    });

    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(animateWheels);
  }

  function setHoveredModule(modId) {
    if (!rootEl) return;
    const svg = rootEl.querySelector("#robot-svg");
    if (!svg) return;
    svg.dataset.hovered = modId || "";
    rootEl.querySelectorAll(".module-group").forEach((g) => {
      g.classList.toggle("is-hovered", g.getAttribute("data-module") === modId);
    });
    updateWireHighlights();
  }

  function setActiveModule(modId) {
    if (!rootEl) return;
    const svg = rootEl.querySelector("#robot-svg");
    if (!svg) return;
    svg.dataset.active = modId || "";
    rootEl.querySelectorAll(".module-group").forEach((g) => {
      g.classList.toggle("is-active", g.getAttribute("data-module") === modId);
    });
    rootEl.querySelectorAll(".pin-badge").forEach((p) => {
      p.classList.toggle("is-active", p.getAttribute("data-module-pin") === modId);
    });
    updateWireHighlights();
  }

  function updateWireHighlights() {
    if (!rootEl) return;
    const svg = rootEl.querySelector("#robot-svg");
    const target = svg.dataset.hovered || svg.dataset.active || "";
    rootEl.querySelectorAll(".wire").forEach((w) => {
      const owners = (w.getAttribute("data-wire-for") || "").split(" ");
      w.classList.toggle("is-lit", Boolean(target && owners.includes(target)));
    });
  }

  function setLayerMode(mode) {
    if (!rootEl) return;
    const svg = rootEl.querySelector("#robot-svg");
    if (svg) svg.dataset.layer = mode;
  }

  function setWheelMotion(left, right) {
    speedL = left;
    speedR = right;
  }

  function setLedState(isOn) {
    if (!rootEl) return;
    const led = rootEl.querySelector("#uno-led-pin11");
    if (!led) return;
    led.setAttribute("fill", isOn ? "#facc15" : "#334155");
  }

  return {
    init,
    setHoveredModule,
    setActiveModule,
    setLayerMode,
    setWheelMotion,
    setLedState
  };
})();
