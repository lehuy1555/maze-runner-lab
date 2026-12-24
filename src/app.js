(function () {
  const DATA = window.MAZEBOT_DATA;
  const WIRES = window.MAZEBOT_WIRES || [];
  const STORAGE_KEY = "mazebot_visualized_progress_v2";
  const THEME_KEY = "mazebot_visualized_theme_v1";

  const STEPS = [
    { id: "theory", num: 1, short: "Lý thuyết", title: "Cấu tạo & Nguyên lý", kindClass: "kind--concept", kindLabel: "Khái niệm" },
    { id: "sim", num: 2, short: "Mô phỏng", title: "Thực hành tương tác", kindClass: "kind--how", kindLabel: "Mô phỏng" },
    { id: "code", num: 3, short: "Đấu dây & Code", title: "Sơ đồ chân & Sketch", kindClass: "kind--code", kindLabel: "Code" },
    { id: "quiz", num: 4, short: "Quiz", title: "Kiểm tra nhanh", kindClass: "kind--quiz", kindLabel: "Kiểm tra" }
  ];

  let activeModuleId = DATA.modules[0].id;
  let openAccordionId = DATA.modules[0].id;
  let activeStep = "theory";
  let activeLayer = "assembly";
  let activeSubpartId = null;
  let selectedWireId = null;
  let popoverMode = "subpart"; // subpart | wire
  let popoverOpen = false;
  let autoRotateOn = false;
  let showAllWiresList = false;
  let liveSimActive = false;
  let liveSimModeUi = "auto";
  let liveSimTabUi = "ctrl";
  let liveSimRuleUi = "left";
  let liveAntiStuckUi = false;
  const pressedDriveKeys = new Set();
  let progress = loadProgress();
  let lastProjectedPins = [];
  let lastProjectedWire = null;

  // DOM refs
  const appShellEl = document.getElementById("app-shell");
  const tocEl = document.getElementById("sidebar-toc");
  const sidebarEl = document.getElementById("sidebar");
  const backdropEl = document.getElementById("sidebar-backdrop");
  const stageWrapEl = document.getElementById("stage-3d-wrap");
  const carContainerEl = document.getElementById("car-container");
  const hotspotsLayerEl = document.getElementById("hotspots-layer");
  const wirePinsLayerEl = document.getElementById("wire-pins-layer");
  const liveSimHudEl = document.getElementById("live-sim-hud");
  const liveSimBtnEl = document.getElementById("btn-live-sim");
  const liveSimRulesEl = document.getElementById("live-sim-rules");
  const liveSimDpadEl = document.getElementById("live-sim-dpad");
  const simAntiStuckBtnEl = document.getElementById("btn-sim-anti-stuck");
  const simAntiStuckSecEl = document.getElementById("live-sim-antistuck-sec");
  const simSubtabsEl = document.getElementById("live-sim-subtabs");
  const simTabCtrlEl = document.getElementById("sim-tab-ctrl");
  const simTabAdvEl = document.getElementById("sim-tab-adv");
  const simSensorCfgPanelEl = document.getElementById("live-sim-sensor-cfg");
  const simLeftEl = document.getElementById("sim-d-left");
  const simFrontEl = document.getElementById("sim-d-front");
  const simRightEl = document.getElementById("sim-d-right");
  const simStatusEl = document.getElementById("sim-status-text");
  const calloutSvgEl = document.getElementById("callout-svg");
  const popoverEl = document.getElementById("anatomy-popover");
  const popBadgeEl = document.getElementById("pop-badge");
  const popTitleEl = document.getElementById("pop-title");
  const popPhotoBtnEl = document.getElementById("btn-pop-photo");
  const popImgEl = document.getElementById("pop-img");
  const popWireRouteEl = document.getElementById("pop-wire-route");
  const popWireBarEl = document.getElementById("pop-wire-bar");
  const popWireFromEl = document.getElementById("pop-wire-from");
  const popWireToEl = document.getElementById("pop-wire-to");
  const popDescEl = document.getElementById("pop-desc");
  const popSpecEl = document.getElementById("pop-spec");
  const popStepIdxEl = document.getElementById("pop-step-idx");
  const lightboxEl = document.getElementById("image-lightbox");
  const lightboxImgEl = document.getElementById("lightbox-img");
  const lightboxCapEl = document.getElementById("lightbox-caption");
  const lessonModalEl = document.getElementById("lesson-modal");
  const lmTagEl = document.getElementById("lm-tag");
  const lmSlidesEl = document.getElementById("lm-slides");
  const lmTitleEl = document.getElementById("lm-title");
  const lmTopicsEl = document.getElementById("lm-topics");
  const lmBodyEl = document.getElementById("lm-body");
  const lmCounterEl = document.getElementById("lm-counter");
  const btnLmPrevEl = document.getElementById("btn-lm-prev");
  const btnLmNextEl = document.getElementById("btn-lm-next");
  const btnCloseLessonModalEl = document.getElementById("btn-close-lesson-modal");
  const LESSONS = window.MAZEBOT_LESSONS || {};
  let lessonDeck = [];
  let lessonDeckIdx = 0;
  const lessonTitleEl = document.getElementById("lesson-title");
  const lessonSummaryEl = document.getElementById("lesson-summary");
  const crumbModuleEl = document.getElementById("crumb-module");
  const stepCounterEl = document.getElementById("step-counter");
  const stepKindBadgeEl = document.getElementById("step-kind-badge");
  const stepKindLabelEl = document.getElementById("step-kind-label");
  const stepTitleEl = document.getElementById("step-title");
  const stepBodyEl = document.getElementById("step-body");
  const learnCountEl = document.getElementById("learn-count");
  const learnListEl = document.getElementById("learn-list");
  const lessonbarMetaEl = document.getElementById("lessonbar-meta");
  const lessonbarNameEl = document.getElementById("lessonbar-name");
  const stepperEl = document.getElementById("stepper");
  const btnPrevEl = document.getElementById("btn-prev-step");
  const btnNextEl = document.getElementById("btn-next-step");
  const progressTextEl = document.getElementById("progress-text");
  const progressFillEl = document.getElementById("progress-fill");
  const tooltipEl = document.getElementById("hover-tooltip");
  const searchModalEl = document.getElementById("search-modal");
  const searchInputEl = document.getElementById("search-input");
  const searchResultsEl = document.getElementById("search-results");

  function trackClarity(eventName, tags) {
    if (typeof window.clarity !== "function") return;
    try {
      if (tags) {
        Object.entries(tags).forEach(([k, v]) => {
          if (v !== undefined && v !== null) window.clarity("set", k, String(v));
        });
      }
      if (eventName) window.clarity("event", eventName);
    } catch (_) {}
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { visitedSteps: {}, completed: [], quizAnswers: {} };
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {}
  }

  function initTheme() {
    let theme = "light";
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") theme = saved;
    } catch (_) {}
    applyTheme(theme);
  }

  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    if (window.CarStage && window.CarStage.setTheme) {
      window.CarStage.setTheme(theme);
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (_) {}
  }

  function getModule(id) {
    return DATA.modules.find((m) => m.id === id) || DATA.modules[0];
  }

  function markStepVisited(modId, stepId) {
    if (!progress.visitedSteps[modId]) progress.visitedSteps[modId] = [];
    if (!progress.visitedSteps[modId].includes(stepId)) {
      progress.visitedSteps[modId].push(stepId);
      saveProgress();
    }
  }

  function renderHotspotButtons() {
    const mod = getModule(activeModuleId);
    const subparts = mod.subparts || [];
    hotspotsLayerEl.innerHTML = subparts
      .map(
        (sp) => `
      <button class="hotspot-pin ${sp.id === activeSubpartId && popoverOpen ? "is-active" : ""}"
              type="button" data-subpart="${sp.id}" title="${sp.name}">
        ${sp.num}
      </button>
    `
      )
      .join("");

    hotspotsLayerEl.querySelectorAll(".hotspot-pin").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        selectSubpart(btn.dataset.subpart, true);
      });
    });
  }

  function updateProjectedHotspots(projected) {
    lastProjectedPins = projected;
    if (hotspotsLayerEl) {
      hotspotsLayerEl.classList.toggle("is-hidden", popoverOpen);
    }
    const buttons = hotspotsLayerEl.querySelectorAll(".hotspot-pin");
    projected.forEach((p, idx) => {
      const btn = buttons[idx];
      if (!btn) return;
      if (!p.visible) {
        btn.style.display = "none";
      } else {
        btn.style.display = "inline-flex";
        btn.style.left = `${p.x.toFixed(1)}px`;
        btn.style.top = `${p.y.toFixed(1)}px`;
      }
    });
    if (popoverOpen && popoverMode === "subpart" && activeSubpartId) {
      positionPopoverNearTarget(lastProjectedPins.find((p) => p.id === activeSubpartId), "#cf7b57");
    }
  }

  function renderWirePinBadges(proj) {
    if (!wirePinsLayerEl) return;
    if (!proj) {
      wirePinsLayerEl.innerHTML = "";
      return;
    }
    const wObj = WIRES.find((w) => w.id === proj.wireId);
    if (!wObj) {
      wirePinsLayerEl.innerHTML = "";
      return;
    }
    const badges = [];
    let sx = proj.startPin ? proj.startPin.x : 0;
    let sy = proj.startPin ? proj.startPin.y : 0;
    let ex = proj.endPin ? proj.endPin.x : 0;
    let ey = proj.endPin ? proj.endPin.y : 0;
    if (proj.startPin && proj.startPin.visible && proj.endPin && proj.endPin.visible) {
      if (Math.abs(sx - ex) < 110 && Math.abs(sy - ey) < 28) {
        sy -= 28;
      }
    }
    if (proj.startPin && proj.startPin.visible) {
      badges.push(`
        <div class="wire-pin-badge" style="left:${sx.toFixed(1)}px;top:${sy.toFixed(1)}px;border-color:${wObj.colorHex}">
          <span class="wire-pin-badge__dot" style="background:${wObj.colorHex}"></span>
          <span class="wire-pin-badge__tag">TỪ</span>
          <span>${escapeHtml(wObj.fromLabel)}</span>
        </div>
      `);
    }
    if (proj.endPin && proj.endPin.visible) {
      badges.push(`
        <div class="wire-pin-badge" style="left:${ex.toFixed(1)}px;top:${ey.toFixed(1)}px;border-color:${wObj.colorHex}">
          <span class="wire-pin-badge__dot" style="background:${wObj.colorHex}"></span>
          <span class="wire-pin-badge__tag">ĐẾN</span>
          <span>${escapeHtml(wObj.toLabel)}</span>
        </div>
      `);
    }
    wirePinsLayerEl.innerHTML = badges.join("");
  }

  function updateProjectedWirePoint(proj) {
    lastProjectedWire = proj;
    renderWirePinBadges(proj);
    if (proj && proj.isSelected && popoverOpen && popoverMode === "wire" && selectedWireId && proj.wireId === selectedWireId) {
      const wObj = WIRES.find((w) => w.id === selectedWireId);
      positionPopoverNearTarget(proj, wObj ? wObj.colorHex : "#cf7b57");
    }
  }

  function positionPopoverNearTarget(targetPt, lineColor = "#cf7b57") {
    if (!targetPt || !targetPt.visible || !stageWrapEl) {
      if (calloutSvgEl) calloutSvgEl.innerHTML = "";
      return;
    }

    const wrapW = stageWrapEl.clientWidth;
    const wrapH = stageWrapEl.clientHeight;
    const popW = popoverEl.offsetWidth || 232;
    const popH = popoverEl.offsetHeight || 225;

    let left = 12;
    let top = 12;
    let dockedLeft = true;

    if (wrapW < 540) {
      dockedLeft = targetPt.x > wrapW * 0.5;
      left = dockedLeft ? 10 : Math.max(10, wrapW - popW - 10);
      top = 10;
    } else {
      dockedLeft = targetPt.x >= wrapW * 0.45;
      left = dockedLeft ? 12 : Math.max(12, wrapW - popW - 12);
      top = Math.max(12, Math.min(targetPt.y - popH * 0.42, wrapH - popH - 54));
    }

    popoverEl.style.left = `${left.toFixed(0)}px`;
    popoverEl.style.top = `${top.toFixed(0)}px`;

    if (calloutSvgEl) {
      const anchorX = dockedLeft ? left + popW : left;
      const anchorY = Math.min(top + 48, top + popH * 0.45);
      const elbowX = dockedLeft ? anchorX + 26 : anchorX - 26;
      calloutSvgEl.innerHTML = `
        <path d="M ${anchorX.toFixed(1)} ${anchorY.toFixed(1)} L ${elbowX.toFixed(1)} ${anchorY.toFixed(1)} L ${targetPt.x.toFixed(1)} ${targetPt.y.toFixed(1)}"
              fill="none" stroke="${lineColor}" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="${anchorX.toFixed(1)}" cy="${anchorY.toFixed(1)}" r="3.8" fill="${lineColor}" />
        <circle cx="${targetPt.x.toFixed(1)}" cy="${targetPt.y.toFixed(1)}" r="4.2" fill="${lineColor}" stroke="#fff" stroke-width="1.2" />
      `;
    }
  }

  function selectSubpart(subId, openPop = true) {
    const mod = getModule(activeModuleId);
    const subparts = mod.subparts || [];
    const idx = subparts.findIndex((s) => s.id === subId);
    if (idx === -1) return;

    selectedWireId = null;
    if (window.CarStage && window.CarStage.selectWire) window.CarStage.selectWire(null);
    popoverMode = "subpart";

    const sp = subparts[idx];
    activeSubpartId = sp.id;
    popoverOpen = openPop;
    if (popoverOpen && window.CarStage) {
      if (window.CarStage.setActiveModule) window.CarStage.setActiveModule(activeModuleId, false, true);
      if (window.CarStage.setFocusedSubpart) window.CarStage.setFocusedSubpart(sp.id);
    }

    hotspotsLayerEl.classList.toggle("is-hidden", popoverOpen);
    hotspotsLayerEl.querySelectorAll(".hotspot-pin").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.subpart === sp.id && popoverOpen);
    });
    stepBodyEl.querySelectorAll(".subpart-chip").forEach((c) => {
      c.classList.toggle("is-active", c.dataset.subpart === sp.id && popoverOpen);
    });

    if (popoverOpen) {
      if (popPhotoBtnEl) popPhotoBtnEl.style.display = "block";
      if (popWireRouteEl) popWireRouteEl.style.display = "none";
      popBadgeEl.textContent = sp.badge;
      popBadgeEl.style.background = "";
      popBadgeEl.style.color = "";
      popTitleEl.textContent = `${sp.num}. ${sp.name}`;
      if (popImgEl) {
        popImgEl.src = sp.photo || "";
        popImgEl.alt = sp.name;
      }
      popDescEl.textContent = sp.shortDesc;
      popSpecEl.textContent = sp.spec;
      popStepIdxEl.textContent = `${idx + 1} / ${subparts.length}`;
      popoverEl.classList.add("is-open");
      popoverEl.setAttribute("aria-hidden", "false");
      positionPopoverNearTarget(lastProjectedPins.find((p) => p.id === sp.id), "#cf7b57");
      syncExitFocusButton();
    } else {
      closePopover();
    }
  }

  function selectWire(wireId) {
    const idx = WIRES.findIndex((w) => w.id === wireId);
    if (idx === -1) return;
    const w = WIRES[idx];
    selectedWireId = w.id;
    popoverMode = "wire";
    popoverOpen = true;

    if (window.CarStage) {
      if (window.CarStage.setHoveredWire) window.CarStage.setHoveredWire(null);
      if (window.CarStage.selectWire) window.CarStage.selectWire(w.id);
    }

    hotspotsLayerEl.classList.add("is-hidden");
    hotspotsLayerEl.querySelectorAll(".hotspot-pin").forEach((b) => b.classList.remove("is-active"));
    stepBodyEl.querySelectorAll(".wire-item-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.wireId === w.id);
    });

    if (popPhotoBtnEl) popPhotoBtnEl.style.display = "none";
    if (popWireRouteEl) popWireRouteEl.style.display = "block";
    if (popWireBarEl) popWireBarEl.style.background = w.colorHex;
    if (popWireFromEl) popWireFromEl.textContent = w.fromLabel;
    if (popWireToEl) popWireToEl.textContent = w.toLabel;

    popBadgeEl.textContent = `${w.id} · ${w.colorName}`;
    popBadgeEl.style.background = w.colorHex;
    popBadgeEl.style.color = "#ffffff";
    popTitleEl.textContent = w.name;
    popDescEl.textContent = w.role;
    popSpecEl.textContent = w.codeHint;
    popStepIdxEl.textContent = `${idx + 1} / ${WIRES.length}`;

    popoverEl.classList.add("is-open");
    popoverEl.setAttribute("aria-hidden", "false");
    if (lastProjectedWire && lastProjectedWire.wireId === w.id) {
      positionPopoverNearTarget(lastProjectedWire, w.colorHex);
    }
    syncExitFocusButton();
  }

  const exitFocusBtnEl = document.getElementById("btn-exit-focus");

  function syncExitFocusButton() {
    if (!exitFocusBtnEl || !window.CarStage || !window.CarStage.getDebugSnapshot) return;
    const snap = window.CarStage.getDebugSnapshot();
    const isIsolated = Boolean(popoverOpen || snap.focusedModuleId || snap.selectedWireId);
    exitFocusBtnEl.hidden = !isIsolated;
  }

  function closePopover(opts = {}) {
    const clearIsolation = Boolean(opts && opts.clearIsolation === true);
    popoverOpen = false;
    selectedWireId = null;
    if (window.CarStage) {
      if (clearIsolation && window.CarStage.clearFocus) {
        window.CarStage.clearFocus();
      } else {
        if (window.CarStage.selectWire) window.CarStage.selectWire(null);
        if (window.CarStage.setFocusedSubpart) window.CarStage.setFocusedSubpart(null);
      }
    }
    popoverEl.classList.remove("is-open");
    popoverEl.setAttribute("aria-hidden", "true");
    if (calloutSvgEl) calloutSvgEl.innerHTML = "";
    if (wirePinsLayerEl) wirePinsLayerEl.innerHTML = "";
    hotspotsLayerEl.classList.remove("is-hidden");
    hotspotsLayerEl.querySelectorAll(".hotspot-pin").forEach((b) => b.classList.remove("is-active"));
    stepBodyEl.querySelectorAll(".subpart-chip").forEach((c) => c.classList.remove("is-active"));
    stepBodyEl.querySelectorAll(".wire-item-btn").forEach((btn) => btn.classList.remove("is-active"));
    syncExitFocusButton();
  }

  function exitFocusMode() {
    closePopover({ clearIsolation: true });
  }

  function stepPopover(delta) {
    if (popoverMode === "wire") {
      if (!WIRES.length) return;
      const curIdx = Math.max(0, WIRES.findIndex((w) => w.id === selectedWireId));
      const nextIdx = (curIdx + delta + WIRES.length) % WIRES.length;
      selectWire(WIRES[nextIdx].id);
      return;
    }
    const mod = getModule(activeModuleId);
    const subparts = mod.subparts || [];
    if (!subparts.length) return;
    const curIdx = Math.max(0, subparts.findIndex((s) => s.id === activeSubpartId));
    const nextIdx = (curIdx + delta + subparts.length) % subparts.length;
    selectSubpart(subparts[nextIdx].id, true);
  }

  function renderSidebar() {
    tocEl.innerHTML = DATA.modules
      .map((m) => {
        const isOpen = m.id === openAccordionId;
        const isCurrentMod = m.id === activeModuleId;
        const visitedCount = (progress.visitedSteps[m.id] || []).length;
        const isDone = progress.completed.includes(m.id);
        return `
          <div class="toc-group ${isOpen ? "is-open" : ""}" data-mod="${m.id}">
            <button class="toc-chap ${isCurrentMod ? "is-current" : ""}" type="button" data-chap="${m.id}">
              <span class="toc-chap__chev">▶</span>
              <span class="toc-chap__label">0${m.order}. ${m.shortName}</span>
              <span class="toc-chap__stat">${isDone ? "✓" : `${visitedCount}/4`}</span>
            </button>
            <div class="toc-steps">
              ${STEPS.map((st) => {
                const isCur = isCurrentMod && activeStep === st.id;
                const isStepDone = (progress.visitedSteps[m.id] || []).includes(st.id);
                return `
                  <button class="toc-step ${isCur ? "is-current" : ""} ${isStepDone ? "is-done" : ""}" type="button" data-toc-mod="${m.id}" data-toc-step="${st.id}">
                    <span class="toc-mark">${isStepDone ? "✓" : ""}</span>
                    <span>${st.num}. ${st.short}</span>
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        `;
      })
      .join("");

    tocEl.querySelectorAll("[data-chap]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.chap;
        const snap = window.CarStage && window.CarStage.getDebugSnapshot ? window.CarStage.getDebugSnapshot() : null;
        const alreadyFocused = snap && snap.focusedModuleId === id;
        if (openAccordionId === id && activeModuleId === id && alreadyFocused) {
          openAccordionId = null;
          renderSidebar();
        } else {
          openAccordionId = id;
          selectModuleAndStep(id, activeStep, { flyCamera: true, openFirstSubpart: true, isolate: true });
        }
      });
    });

    tocEl.querySelectorAll("[data-toc-mod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectModuleAndStep(btn.dataset.tocMod, btn.dataset.tocStep, { flyCamera: true, openFirstSubpart: false, isolate: true });
        closeMobileSidebar();
      });
    });

    const doneCount = progress.completed.length;
    progressTextEl.textContent = `${doneCount} / ${DATA.modules.length}`;
    progressFillEl.style.width = `${(doneCount / DATA.modules.length) * 100}%`;
  }

  function renderHeaderNav() {
    document.querySelectorAll(".topnav__item").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.step === activeStep);
    });
  }

  function renderCenterHeader(mod) {
    lessonTitleEl.textContent = mod.name;
    lessonSummaryEl.textContent = mod.summary;
    crumbModuleEl.textContent = `0${mod.order}. ${mod.shortName}`;
  }

  function renderStepCard(mod) {
    const stepMeta = STEPS.find((s) => s.id === activeStep) || STEPS[0];
    stepCounterEl.textContent = `Bước ${stepMeta.num} / ${STEPS.length}`;
    stepKindBadgeEl.className = `kind ${stepMeta.kindClass}`;
    stepKindLabelEl.textContent = stepMeta.kindLabel;
    stepTitleEl.textContent = `${mod.shortName}: ${stepMeta.title}`;

    if (activeStep !== "sim") {
      window.ModuleSimulators.cleanup();
    }

    if (activeStep === "theory") {
      const subparts = mod.subparts || [];
      const gallery = mod.visualGallery || [];
      const cards = mod.visualCards || [];
      const lessonCards = (LESSONS[mod.id] && LESSONS[mod.id].cards) || [];
      const unifiedGridHtml =
        cards.length || gallery.length
          ? `<div class="visual-gallery">
              ${cards
                .map((c, cIdx) => {
                  const thumb = lessonCards[cIdx]?.images?.[0]?.src || "";
                  return `
                <button class="gallery-card gallery-card--featured" type="button" data-card-idx="${cIdx}" title="Bấm để mở trang bài giảng chi tiết">
                  ${thumb ? `<img src="${thumb}" alt="${escapeHtml(c.title)}" loading="lazy" decoding="async" />` : ""}
                  <span class="gallery-card__tag">${c.tag}</span>
                  <span class="gallery-card__cap">${c.title}</span>
                  <span class="gallery-card__cta">Mở bài giảng ↗</span>
                </button>`;
                })
                .join("")}
              ${gallery
                .map(
                  (g, gIdx) => `
                <button class="gallery-card" type="button" data-gallery-idx="${gIdx}" title="Bấm để mở trang giảng chi tiết">
                  <img src="${g.img}" alt="${escapeHtml(g.title)}" loading="lazy" decoding="async" />
                  <span class="gallery-card__cap">${g.title}</span>
                  <span class="gallery-card__cta">Mở bài giảng ↗</span>
                </button>`
                )
                .join("")}
            </div>`
          : "";

      const overviewHtml =
        Array.isArray(mod.overviewPoints) && mod.overviewPoints.length
          ? `<div class="mod-overview-box">
              <div class="mod-overview-box__title">Tóm tắt cốt lõi cần nắm</div>
              <ul class="mod-overview-list">${mod.overviewPoints.map((pt) => `<li>${pt}</li>`).join("")}</ul>
            </div>`
          : "";
      const galleryHeadHtml = cards.length
        ? `<div class="gallery-section-head"><span>Bài giảng chuyên sâu (${cards.length} chủ đề)</span><small>Bấm thẻ để mở trang học</small></div>`
        : "";

      stepBodyEl.innerHTML = `
        ${mod.visualDiagram ? `<div class="blk-diagram">${mod.visualDiagram}</div>` : ""}
        ${overviewHtml}
        ${galleryHeadHtml}
        ${unifiedGridHtml}
        ${
          subparts.length
            ? `<div class="subpart-chips">
                ${subparts
                  .map(
                    (sp) => `
                  <button class="subpart-chip ${sp.id === activeSubpartId && popoverOpen ? "is-active" : ""}" type="button" data-subpart="${sp.id}">
                    <span class="subpart-chip__num">${sp.num}</span>
                    <span>${sp.name}</span>
                  </button>`
                  )
                  .join("")}
              </div>`
            : ""
        }
        ${
          mod.pitfall
            ? `<div class="blk-callout"><strong>${mod.pitfall.title}</strong>${mod.pitfall.text}</div>`
            : ""
        }
      `;

      stepBodyEl.querySelectorAll(".subpart-chip").forEach((chip) => {
        chip.addEventListener("click", () => selectSubpart(chip.dataset.subpart, true));
      });
      stepBodyEl.querySelectorAll("[data-card-idx]").forEach((cardBtn) => {
        cardBtn.addEventListener("click", () => openLessonModal(mod.id, "cards", Number(cardBtn.dataset.cardIdx)));
      });
      stepBodyEl.querySelectorAll("[data-gallery-idx]").forEach((cardBtn) => {
        cardBtn.addEventListener("click", () => openLessonModal(mod.id, "gallery", Number(cardBtn.dataset.galleryIdx)));
      });
    } else if (activeStep === "sim") {
      window.ModuleSimulators.render(mod.id, stepBodyEl);
    } else if (activeStep === "code") {
      const modWires = showAllWiresList
        ? WIRES
        : WIRES.filter((w) => w.moduleId === mod.id || (mod.id === "arduino" && ["l298n", "ultrasonic", "power"].includes(w.moduleId) && w.num >= 5));
      stepBodyEl.innerHTML = `
        ${
          mod.wiringDiagramImg
            ? `<button class="wiring-diagram-card" id="btn-wiring-img" type="button">
                <img src="${mod.wiringDiagramImg.img}" alt="${mod.wiringDiagramImg.caption}" loading="lazy" decoding="async" />
                <span>${mod.wiringDiagramImg.caption} (Bấm để phóng to)</span>
              </button>`
            : ""
        }
        <div class="wire-list-head">
          <span>Dây nối 3D (${modWires.length}/${WIRES.length} sợi — rà/bấm để làm đậm & xem chân)</span>
          <button id="btn-toggle-all-wires" class="pop-nav-btn" type="button">${showAllWiresList ? "Lọc theo module" : "Xem đủ 28 dây"}</button>
        </div>
        <div class="wire-color-legend" aria-label="Quy ước màu dây">
          <span class="wire-legend-chip"><span class="wire-legend-dot" style="background:#dc2626"></span>Đỏ = Dương (+V)</span>
          <span class="wire-legend-chip"><span class="wire-legend-dot" style="background:#18181b"></span>Đen = Âm (GND)</span>
          <span class="wire-legend-chip"><span class="wire-legend-dot" style="background:linear-gradient(135deg,#06b6d4,#eab308)"></span>Màu khác = Tín hiệu / Motor</span>
        </div>
        <div class="wire-list">
          ${modWires
            .map(
              (w) => `
            <button class="wire-item-btn ${selectedWireId === w.id ? "is-active" : ""}" type="button" data-wire-id="${w.id}">
              <span class="wire-swatch" style="background:${w.colorHex}"></span>
              <span class="wire-item-btn__main">
                <span class="wire-item-btn__title">${w.id}. ${w.name} (${w.colorName})</span>
                <span class="wire-item-btn__route">${w.fromLabel} ➔ ${w.toLabel}</span>
              </span>
            </button>`
            )
            .join("")}
        </div>
        <div class="code-block-wrap">
          <div class="code-toolbar">
            <span>Arduino C++</span>
            <button id="btn-copy-code" type="button">Sao chép</button>
          </div>
          <pre><code>${escapeHtml(mod.code)}</code></pre>
        </div>
      `;
      stepBodyEl.querySelectorAll(".wire-item-btn").forEach((btn) => {
        btn.addEventListener("click", () => selectWire(btn.dataset.wireId));
        btn.addEventListener("mouseenter", () => {
          if (window.CarStage && window.CarStage.setHoveredWire) window.CarStage.setHoveredWire(btn.dataset.wireId);
        });
        btn.addEventListener("mouseleave", () => {
          if (window.CarStage && window.CarStage.setHoveredWire) window.CarStage.setHoveredWire(null);
        });
      });
      const toggleWiresBtn = stepBodyEl.querySelector("#btn-toggle-all-wires");
      if (toggleWiresBtn) {
        toggleWiresBtn.addEventListener("click", () => {
          showAllWiresList = !showAllWiresList;
          renderStepCard(mod);
        });
      }
      const wireBtn = stepBodyEl.querySelector("#btn-wiring-img");
      if (wireBtn && mod.wiringDiagramImg) {
        wireBtn.addEventListener("click", () =>
          openLightbox(mod.wiringDiagramImg.img, mod.wiringDiagramImg.caption)
        );
      }
      const copyBtn = stepBodyEl.querySelector("#btn-copy-code");
      copyBtn.addEventListener("click", () => {
        navigator.clipboard?.writeText(mod.code);
        copyBtn.textContent = "Đã chép!";
        setTimeout(() => {
          copyBtn.textContent = "Sao chép";
        }, 1500);
      });
    } else if (activeStep === "quiz") {
      renderQuiz(mod);
    }

    stepBodyEl.scrollTop = 0;
  }

  function renderQuiz(mod) {
    const saved = progress.quizAnswers[mod.id] || {};
    stepBodyEl.innerHTML = mod.quiz
      .map((item, qIdx) => {
        const chosen = saved[qIdx];
        const isAnswered = chosen !== undefined;
        return `
          <div class="quiz-item" data-qidx="${qIdx}">
            <p class="quiz-q">Câu ${qIdx + 1}: ${item.q}</p>
            <div class="quiz-opts">
              ${item.options
                .map((opt, oIdx) => {
                  let cls = "quiz-opt-btn";
                  if (isAnswered) {
                    if (oIdx === item.answer) cls += " is-correct";
                    else if (oIdx === chosen) cls += " is-wrong";
                  }
                  return `<button class="${cls}" type="button" data-qidx="${qIdx}" data-oidx="${oIdx}">${opt}</button>`;
                })
                .join("")}
            </div>
            ${isAnswered ? `<div class="quiz-explain">${item.explain}</div>` : ""}
          </div>
        `;
      })
      .join("");

    stepBodyEl.querySelectorAll(".quiz-opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qIdx = Number(btn.dataset.qidx);
        const oIdx = Number(btn.dataset.oidx);
        const isCorrect = mod.quiz[qIdx] && oIdx === mod.quiz[qIdx].answer;
        trackClarity("quiz_answer", { module: mod.id, correct: isCorrect ? "yes" : "no" });
        if (!progress.quizAnswers[mod.id]) progress.quizAnswers[mod.id] = {};
        progress.quizAnswers[mod.id][qIdx] = oIdx;

        const allCorrect = mod.quiz.every((q, idx) => progress.quizAnswers[mod.id][idx] === q.answer);
        if (allCorrect && !progress.completed.includes(mod.id)) {
          progress.completed.push(mod.id);
        }
        saveProgress();
        renderSidebar();
        renderLearnCard(mod);
        renderQuiz(mod);
      });
    });
  }

  function renderLearnCard(mod) {
    if (!learnCountEl || !learnListEl) return;
    const visited = progress.visitedSteps[mod.id] || [];
    const goals = [
      { id: "theory", text: `Hiểu cấu tạo & nguyên lý ${mod.shortName}` },
      { id: "sim", text: `Thực hành trên trình mô phỏng trực quan` },
      { id: "code", text: `Nắm sơ đồ đấu dây & code Arduino` },
      { id: "quiz", text: `Vượt qua bài kiểm tra nhanh` }
    ];

    const doneCount = goals.filter((g) => {
      if (g.id === "quiz") return progress.completed.includes(mod.id);
      return visited.includes(g.id);
    }).length;

    learnCountEl.textContent = `${doneCount}/4`;
    learnListEl.innerHTML = goals
      .map((g) => {
        const isDone = g.id === "quiz" ? progress.completed.includes(mod.id) : visited.includes(g.id);
        return `
          <li class="learn-card__item ${isDone ? "is-done" : ""}">
            <span class="learn-card__check">${isDone ? "✓" : ""}</span>
            <span>${g.text}</span>
          </li>
        `;
      })
      .join("");
  }

  function renderLessonBar(mod) {
    lessonbarMetaEl.textContent = `Module ${mod.order} / ${DATA.modules.length}`;
    lessonbarNameEl.textContent = mod.shortName;

    const curIdx = STEPS.findIndex((s) => s.id === activeStep);
    stepperEl.innerHTML = STEPS.map((st, idx) => {
      const cls = idx === curIdx ? "is-active" : idx < curIdx ? "is-done" : "";
      return `
        <button class="stepper__step ${cls}" type="button" data-step-pill="${st.id}">
          <span>${st.num}</span>
          <span class="stepper__step-label">${st.short}</span>
        </button>
      `;
    }).join("");

    stepperEl.querySelectorAll("[data-step-pill]").forEach((btn) => {
      btn.addEventListener("click", () => selectModuleAndStep(activeModuleId, btn.dataset.stepPill, { flyCamera: false }));
    });

    const modIdx = DATA.modules.findIndex((m) => m.id === activeModuleId);
    btnPrevEl.disabled = modIdx === 0 && curIdx === 0;
    const isLastAll = modIdx === DATA.modules.length - 1 && curIdx === STEPS.length - 1;
    btnNextEl.querySelector(".btn__label").textContent = isLastAll ? "Hoàn tất" : curIdx === STEPS.length - 1 ? "Module kế" : "Tiếp theo";
    btnNextEl.disabled = isLastAll;
  }

  function selectModuleAndStep(modId, stepId, opts = {}) {
    if (liveSimActive) {
      stopLiveSim();
    }
    const modChanged = modId !== activeModuleId;
    activeModuleId = modId;
    openAccordionId = modId;
    activeStep = stepId || "theory";
    markStepVisited(activeModuleId, activeStep);
    trackClarity("view_module_step", { module: activeModuleId, step: activeStep });

    const mod = getModule(activeModuleId);
    if (modChanged) {
      activeSubpartId = mod.subparts && mod.subparts[0] ? mod.subparts[0].id : null;
      popoverOpen = Boolean(opts.openFirstSubpart);
    }

    const shouldFly = opts.flyCamera !== undefined ? opts.flyCamera : modChanged;
    const isolate = opts.isolate !== undefined ? opts.isolate : modChanged;
    window.CarStage.setActiveModule(activeModuleId, shouldFly, isolate);

    renderHeaderNav();
    renderSidebar();
    renderCenterHeader(mod);
    renderHotspotButtons();
    if (popoverOpen && activeSubpartId) {
      selectSubpart(activeSubpartId, true);
    } else {
      closePopover();
    }
    renderStepCard(mod);
    renderLearnCard(mod);
    renderLessonBar(mod);
    syncExitFocusButton();
  }

  function stepRelative(delta) {
    const modIdx = DATA.modules.findIndex((m) => m.id === activeModuleId);
    const stepIdx = STEPS.findIndex((s) => s.id === activeStep);
    let nextStepIdx = stepIdx + delta;
    let nextModIdx = modIdx;

    if (nextStepIdx >= STEPS.length) {
      if (modIdx < DATA.modules.length - 1) {
        nextModIdx = modIdx + 1;
        nextStepIdx = 0;
      } else {
        return;
      }
    } else if (nextStepIdx < 0) {
      if (modIdx > 0) {
        nextModIdx = modIdx - 1;
        nextStepIdx = STEPS.length - 1;
      } else {
        return;
      }
    }
    selectModuleAndStep(DATA.modules[nextModIdx].id, STEPS[nextStepIdx].id, {
      flyCamera: nextModIdx !== modIdx,
      openFirstSubpart: nextModIdx !== modIdx
    });
  }

  // Tooltip
  function showWireTooltip(wireId, event) {
    if (!wireId || !event || window.innerWidth <= 1080) {
      hideTooltip();
      return;
    }
    const w = WIRES.find((item) => item.id === wireId);
    if (!w) return;
    tooltipEl.innerHTML = `
      <strong style="display:flex;align-items:center;gap:6px;">
        <span style="width:10px;height:10px;border-radius:50%;background:${w.colorHex};display:inline-block;"></span>
        ${w.id}. ${w.name}
      </strong>
      <span>${w.fromLabel} ➔ ${w.toLabel}</span>
      <div>Màu: ${w.colorName} • Click để xem chi tiết dây</div>
    `;
    tooltipEl.style.display = "block";
    tooltipEl.setAttribute("aria-hidden", "false");
    positionTooltip(event);
  }

  function showTooltip(modId, event) {
    if (!modId || !event || window.innerWidth <= 1080) {
      hideTooltip();
      return;
    }
    const mod = getModule(modId);
    tooltipEl.innerHTML = `
      <strong>0${mod.order}. ${mod.name}</strong>
      <span>Module ${mod.order}</span>
      <div>Click để phóng to & giải phẫu chi tiết</div>
    `;
    tooltipEl.style.display = "block";
    tooltipEl.setAttribute("aria-hidden", "false");
    positionTooltip(event);
  }

  function positionTooltip(event) {
    const pad = 16;
    const rect = tooltipEl.getBoundingClientRect();
    let left = event.clientX + 16;
    let top = event.clientY + 16;
    if (left + rect.width + pad > window.innerWidth) left = event.clientX - rect.width - 16;
    if (top + rect.height + pad > window.innerHeight) top = event.clientY - rect.height - 16;
    tooltipEl.style.left = `${Math.max(8, left)}px`;
    tooltipEl.style.top = `${Math.max(8, top)}px`;
  }

  function hideTooltip() {
    tooltipEl.style.display = "none";
    tooltipEl.setAttribute("aria-hidden", "true");
  }

  // Search Modal
  function openSearch() {
    searchModalEl.classList.add("is-open");
    searchModalEl.setAttribute("aria-hidden", "false");
    searchInputEl.value = "";
    renderSearchResults("");
    setTimeout(() => searchInputEl.focus(), 40);
  }

  function closeSearch() {
    searchModalEl.classList.remove("is-open");
    searchModalEl.setAttribute("aria-hidden", "true");
  }

  function renderSearchResults(query) {
    const q = query.trim().toLowerCase();
    const items = [];
    DATA.modules.forEach((m) => {
      const lessonHay = (LESSONS[m.id] && Array.isArray(LESSONS[m.id].cards))
        ? LESSONS[m.id].cards
            .map((c) => [
              c.title || "",
              c.tag || "",
              c.analogy || "",
              (c.bullets || []).join(" "),
              c.deepDive ? `${c.deepDive.title || ""} ${(c.deepDive.steps || []).map((s) => `${s.head} ${s.body}`).join(" ")}` : "",
              (c.codeExplain || []).map((ce) => `${ce.code} ${ce.desc}`).join(" ")
            ].join(" "))
            .join(" ")
        : "";
      const hay = [
        m.name,
        m.shortName,
        m.subtitle,
        m.summary,
        (m.overviewPoints || []).join(" "),
        m.code,
        (m.subparts || []).map((s) => s.name + " " + s.shortDesc).join(" "),
        (m.visualCards || []).map((c) => c.title + " " + c.desc).join(" "),
        (m.visualGallery || []).map((g) => g.title + " " + g.caption).join(" "),
        m.pitfall ? m.pitfall.title + " " + m.pitfall.text : "",
        lessonHay
      ]
        .join(" ")
        .toLowerCase();
      if (!q || hay.includes(q)) {
        items.push({ mod: m, hint: m.subtitle });
      }
    });

    if (items.length === 0) {
      searchResultsEl.innerHTML = `<div style="padding:14px;color:var(--ink-muted);font-size:13px;">Không tìm thấy chủ đề phù hợp với "${escapeHtml(query)}".</div>`;
      return;
    }

    searchResultsEl.innerHTML = items
      .map(
        (it) => `
      <button class="search-result-item" type="button" data-search-mod="${it.mod.id}">
        <div>
          <strong>0${it.mod.order}. ${it.mod.name}</strong>
          <span>${it.hint}</span>
        </div>
        <span>Module ${it.mod.order}</span>
      </button>
    `
      )
      .join("");

    searchResultsEl.querySelectorAll("[data-search-mod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectModuleAndStep(btn.dataset.searchMod, "theory", { flyCamera: true, openFirstSubpart: true, isolate: true });
        closeSearch();
      });
    });
  }

  let lessonWidgetCleanup = null;

  function mountLessonWidget(widgetType, container) {
    if (lessonWidgetCleanup) {
      lessonWidgetCleanup();
      lessonWidgetCleanup = null;
    }
    if (!container) return;
    if (widgetType === "signals") {
      let digBits = [1, 0, 1, 1, 0, 1, 0, 0];
      let digAuto = false;
      let digTick = 0;
      let analogMode = "dc";
      let analogRaw = 620;
      const ANA_SAMPLES = 40;
      const anaHistory = Array(ANA_SAMPLES).fill(analogRaw);
      let wavePhase = 0;
      let pwmVal = 140;

      container.innerHTML = `
        <div class="lm-widget-title">
          <span>Thí nghiệm 3 loại sóng trực tiếp</span>
        </div>
        <div class="sim-control-row">
          <div class="sig-control-head">
            <span>Digital (0V / 5V): <strong id="lm-sig-dig-txt">10110100</strong></span>
            <div class="sig-mini-group">
              <button type="button" class="sig-mini-btn" data-digpreset="alt">1010</button>
              <button type="button" class="sig-mini-btn" data-digpreset="high">HIGH 5V</button>
              <button type="button" class="sig-mini-btn" data-digpreset="low">LOW 0V</button>
              <button type="button" class="sig-mini-btn" id="lm-sig-dig-clock">Clock</button>
            </div>
          </div>
          <div class="sig-bit-row" id="lm-sig-bit-row">
            ${digBits
              .map(
                (b, i) =>
                  `<button type="button" class="sig-bit-btn${b ? " is-high" : ""}" data-bit="${i}">${b}</button>`
              )
              .join("")}
          </div>
        </div>
        <div class="sim-control-row">
          <div class="sig-control-head">
            <label for="lm-sig-ana">Analog <code>analogRead()</code>: <strong id="lm-sig-ana-txt">620 / 1023 (3.03V)</strong></label>
            <div class="sig-mini-group">
              <button type="button" class="sig-mini-btn is-active" data-anamode="dc">Mức áp (Biến trở)</button>
              <button type="button" class="sig-mini-btn" data-anamode="sine">Sóng Sin 0–5V</button>
            </div>
          </div>
          <input id="lm-sig-ana" type="range" min="0" max="1023" value="620" />
        </div>
        <div class="sim-control-row">
          <label for="lm-sig-pwm">PWM <code>analogWrite(~)</code>: <strong id="lm-sig-pwm-txt">140 / 255 (54.9% · 2.75V tb)</strong></label>
          <input id="lm-sig-pwm" type="range" min="0" max="255" value="140" />
        </div>
        <svg id="lm-sig-svg" viewBox="0 0 364 168" class="wave-svg"></svg>
      `;

      const digTxt = container.querySelector("#lm-sig-dig-txt");
      const digClockBtn = container.querySelector("#lm-sig-dig-clock");
      const bitBtns = Array.from(container.querySelectorAll("[data-bit]"));
      const digPresetBtns = Array.from(container.querySelectorAll("[data-digpreset]"));
      const anaModeBtns = Array.from(container.querySelectorAll("[data-anamode]"));
      const anaIn = container.querySelector("#lm-sig-ana");
      const anaTxt = container.querySelector("#lm-sig-ana-txt");
      const pwmIn = container.querySelector("#lm-sig-pwm");
      const pwmTxt = container.querySelector("#lm-sig-pwm-txt");
      const svg = container.querySelector("#lm-sig-svg");

      function syncDigButtons() {
        bitBtns.forEach((btn, i) => {
          const val = digBits[i];
          btn.textContent = String(val);
          btn.classList.toggle("is-high", val === 1);
        });
      }

      function draw() {
        const x0 = 78;
        const wTotal = 272;
        const x1 = x0 + wTotal;

        // 1. Digital text & step square wave (yHigh = 16, yLow = 44)
        const bitStr = digBits.join("");
        const highCount = digBits.reduce((acc, b) => acc + b, 0);
        digTxt.textContent =
          highCount === 8
            ? `${bitStr} (HIGH 5V)`
            : highCount === 0
              ? `${bitStr} (LOW 0V)`
              : `${bitStr} (${highCount}/8 HIGH)`;

        const slotW = wTotal / 8;
        let digPath = `M ${x0} ${digBits[0] ? 16 : 44}`;
        let digBitLabels = "";
        for (let i = 0; i < 8; i++) {
          const sx = x0 + i * slotW;
          const ex = sx + slotW;
          const yCur = digBits[i] ? 16 : 44;
          if (i > 0 && digBits[i] !== digBits[i - 1]) {
            digPath += ` L ${sx.toFixed(1)} ${yCur}`;
          }
          digPath += ` L ${ex.toFixed(1)} ${yCur}`;
          const col = digBits[i] ? "#4ade80" : "#9ca3af";
          digBitLabels += `<text x="${(sx + slotW * 0.5).toFixed(1)}" y="11" fill="${col}" font-size="9" font-weight="700" text-anchor="middle">${digBits[i]}</text>`;
        }

        // 2. Analog waveform (yHigh = 70 = 5V, yMid = 84 = 2.5V, yLow = 98 = 0V)
        let anaPath = "";
        let lastAnaY = 84;
        if (analogMode === "dc") {
          const anaV = (analogRaw / 1023) * 5;
          anaTxt.textContent = `${analogRaw} / 1023 (${anaV.toFixed(2)}V)`;
          for (let i = 0; i < ANA_SAMPLES; i++) {
            const px = x0 + (i / (ANA_SAMPLES - 1)) * wTotal;
            const py = 98 - (anaHistory[i] / 1023) * 28;
            anaPath += `${i === 0 ? "M" : " L"} ${px.toFixed(1)} ${py.toFixed(1)}`;
            lastAnaY = py;
          }
        } else {
          const ampV = (analogRaw / 1023) * 2.5;
          const pts = 56;
          let liveV = 2.5;
          for (let i = 0; i < pts; i++) {
            const t = i / (pts - 1);
            const v = 2.5 + ampV * Math.sin(t * Math.PI * 4 - wavePhase);
            const px = x0 + t * wTotal;
            const py = 98 - (v / 5) * 28;
            anaPath += `${i === 0 ? "M" : " L"} ${px.toFixed(1)} ${py.toFixed(1)}`;
            lastAnaY = py;
            liveV = v;
          }
          const liveRaw = Math.max(0, Math.min(1023, Math.round((liveV / 5) * 1023)));
          anaTxt.textContent = `${liveRaw} / 1023 (${liveV.toFixed(2)}V · Biên độ ±${ampV.toFixed(2)}V)`;
        }

        // 3. PWM waveform (yHigh = 124 = 5V, yLow = 152 = 0V)
        const duty = (pwmVal / 255) * 100;
        const pwmV = (pwmVal / 255) * 5;
        pwmTxt.textContent = `${pwmVal} / 255 (${duty.toFixed(1)}% · ${pwmV.toFixed(2)}V tb)`;

        const periodW = wTotal / 3;
        const hiW = (pwmVal / 255) * periodW;
        let pD = `M ${x0} ${pwmVal === 0 ? 152 : 124}`;
        for (let i = 0; i < 3; i++) {
          const px0 = x0 + i * periodW;
          if (pwmVal === 0) {
            pD += ` L ${(px0 + periodW).toFixed(1)} 152`;
          } else if (pwmVal === 255) {
            pD += ` L ${(px0 + periodW).toFixed(1)} 124`;
          } else {
            pD += ` L ${(px0 + hiW).toFixed(1)} 124 L ${(px0 + hiW).toFixed(1)} 152 L ${(px0 + periodW).toFixed(1)} 152`;
            if (i < 2) pD += ` L ${(px0 + periodW).toFixed(1)} 124`;
          }
        }
        const avgY = 152 - (pwmVal / 255) * 28;

        svg.innerHTML = `
          <text x="8" y="33" fill="#9ed9a4" font-size="10.5" font-weight="700">DIGITAL</text>
          <text x="54" y="19" fill="rgba(243,233,225,0.55)" font-size="8.5">5V</text>
          <text x="54" y="46" fill="rgba(243,233,225,0.55)" font-size="8.5">0V</text>
          <line x1="${x0}" y1="16" x2="${x1}" y2="16" stroke="rgba(243,233,225,0.08)" stroke-dasharray="2 3" />
          <line x1="${x0}" y1="44" x2="${x1}" y2="44" stroke="rgba(243,233,225,0.08)" stroke-dasharray="2 3" />
          ${digBitLabels}
          <path d="${digPath}" stroke="#4ade80" stroke-width="2.5" fill="none" stroke-linejoin="miter" />
          <line x1="${x0}" y1="56" x2="${x1}" y2="56" stroke="rgba(243,233,225,0.14)" />

          <text x="8" y="87" fill="#9fcbdc" font-size="10.5" font-weight="700">ANALOG</text>
          <text x="54" y="73" fill="rgba(243,233,225,0.55)" font-size="8.5">5V</text>
          <text x="54" y="100" fill="rgba(243,233,225,0.55)" font-size="8.5">0V</text>
          <line x1="${x0}" y1="70" x2="${x1}" y2="70" stroke="rgba(243,233,225,0.08)" stroke-dasharray="2 3" />
          <line x1="${x0}" y1="84" x2="${x1}" y2="84" stroke="rgba(243,233,225,0.12)" stroke-dasharray="3 3" />
          <line x1="${x0}" y1="98" x2="${x1}" y2="98" stroke="rgba(243,233,225,0.08)" stroke-dasharray="2 3" />
          <path d="${anaPath}" stroke="#38bdf8" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="${x1}" cy="${lastAnaY.toFixed(1)}" r="3.5" fill="#38bdf8" />
          <line x1="${x0}" y1="110" x2="${x1}" y2="110" stroke="rgba(243,233,225,0.14)" />

          <text x="8" y="141" fill="#f3b98f" font-size="10.5" font-weight="700">PWM (~)</text>
          <text x="54" y="127" fill="rgba(243,233,225,0.55)" font-size="8.5">5V</text>
          <text x="54" y="154" fill="rgba(243,233,225,0.55)" font-size="8.5">0V</text>
          <line x1="${x0}" y1="${avgY.toFixed(1)}" x2="${x1}" y2="${avgY.toFixed(1)}" stroke="#facc15" stroke-width="1.3" stroke-dasharray="4 3" />
          <path d="${pD}" stroke="#e8865a" stroke-width="2.5" fill="none" stroke-linejoin="round" />
        `;
      }

      bitBtns.forEach((btn, i) => {
        btn.addEventListener("click", () => {
          digBits[i] = digBits[i] ? 0 : 1;
          syncDigButtons();
          draw();
        });
      });

      digPresetBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = btn.dataset.digpreset;
          if (p === "alt") digBits = [1, 0, 1, 0, 1, 0, 1, 0];
          else if (p === "high") digBits = [1, 1, 1, 1, 1, 1, 1, 1];
          else if (p === "low") digBits = [0, 0, 0, 0, 0, 0, 0, 0];
          syncDigButtons();
          draw();
        });
      });

      digClockBtn.addEventListener("click", () => {
        digAuto = !digAuto;
        digClockBtn.classList.toggle("is-active", digAuto);
        draw();
      });

      anaModeBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          analogMode = btn.dataset.anamode;
          anaModeBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
          if (analogMode === "dc") anaHistory.fill(analogRaw);
          draw();
        });
      });

      anaIn.addEventListener("input", (e) => {
        analogRaw = Number(e.target.value);
        if (analogMode === "dc") {
          anaHistory.shift();
          anaHistory.push(analogRaw);
        }
        draw();
      });

      pwmIn.addEventListener("input", (e) => {
        pwmVal = Number(e.target.value);
        draw();
      });

      const sigTimer = setInterval(() => {
        wavePhase += 0.16;
        if (analogMode === "dc") {
          anaHistory.shift();
          anaHistory.push(analogRaw);
        }
        if (digAuto) {
          digTick++;
          if (digTick % 4 === 0) {
            const first = digBits.shift();
            digBits.push(first);
            syncDigButtons();
          }
        }
        draw();
      }, 110);

      lessonWidgetCleanup = () => clearInterval(sigTimer);
      draw();
    } else if (widgetType === "ultrasonic") {
      let dCm = 20;
      container.innerHTML = `
        <div class="lm-widget-title"><span>Máy tính thời gian Echo HC-SR04</span><strong id="lm-us-warn">An toàn</strong></div>
        <div class="sim-control-row">
          <label for="lm-us-sl">Cự ly vật cản: <strong id="lm-us-cm">20 cm</strong></label>
          <input id="lm-us-sl" type="range" min="3" max="80" value="20" />
        </div>
        <div class="formula-box" id="lm-us-res"></div>
      `;
      const sl = container.querySelector("#lm-us-sl");
      const cmEl = container.querySelector("#lm-us-cm");
      const warnEl = container.querySelector("#lm-us-warn");
      const resEl = container.querySelector("#lm-us-res");
      function upd() {
        const oneWay = Math.round(dCm / 0.0343);
        const total = oneWay * 2;
        cmEl.textContent = `${dCm} cm`;
        warnEl.textContent = dCm < 15 ? "⚠ Gần (<15 cm) → Rẽ!" : "✓ An toàn";
        warnEl.style.color = dCm < 15 ? "#dc2626" : "#16a34a";
        resEl.innerHTML = `Đi: <b>${oneWay} µs</b> + Về: <b>${oneWay} µs</b> = <code>${total} µs</code> → <code>${total} × 0.0343 / 2 = <b>${dCm}.0 cm</b></code>`;
      }
      sl.addEventListener("input", (e) => {
        dCm = Number(e.target.value);
        upd();
      });
      upd();
    } else if (widgetType === "led_breadboard") {
      let ledOn = false;
      let blinkCount = 0;
      let delayMs = 350;
      let running = false;
      let timerId = null;

      container.innerHTML = `
        <div class="lm-widget-title">
          <span>Mô phỏng Breadboard + LED (Chân D11)</span>
          <strong id="lm-bb-count">Nháy: 0 / 5</strong>
        </div>
        <div class="chip-row">
          <button type="button" class="sig-mini-btn is-active" id="lm-bb-run5">▶ Chạy 5 lần (setup)</button>
          <button type="button" class="sig-mini-btn" id="lm-bb-toggle">Bật/Tắt D11</button>
          <button type="button" class="sig-mini-btn" id="lm-bb-reset">↺ Đặt lại</button>
        </div>
        <div class="sim-control-row">
          <label for="lm-bb-delay">Tốc độ delay(): <strong id="lm-bb-delay-txt">350 ms</strong></label>
          <input id="lm-bb-delay" type="range" min="150" max="700" step="25" value="350" />
        </div>
        <svg id="lm-bb-svg" viewBox="0 0 380 210" class="bb-svg" aria-label="Mô phỏng Arduino Uno nối Breadboard và LED chân D11"></svg>
        <div class="bb-status-line" id="lm-bb-status">Sẵn sàng: D11 (LOW) → LED tắt</div>
      `;

      const svgEl = container.querySelector("#lm-bb-svg");
      const countEl = container.querySelector("#lm-bb-count");
      const statusEl = container.querySelector("#lm-bb-status");
      const runBtn = container.querySelector("#lm-bb-run5");
      const toggleBtn = container.querySelector("#lm-bb-toggle");
      const resetBtn = container.querySelector("#lm-bb-reset");
      const delayIn = container.querySelector("#lm-bb-delay");
      const delayTxt = container.querySelector("#lm-bb-delay-txt");

      function renderBoard() {
        const glowOp = ledOn ? "0.85" : "0";
        const domeFill = ledOn ? "#ff4d4d" : "#7f1d1d";
        const domeStroke = ledOn ? "#fca5a5" : "#450a0a";
        const pin11Col = ledOn ? "#fb923c" : "#52525b";
        const unoLedL = ledOn ? "#facc15" : "#4b5563";
        const flowAnim = ledOn
          ? `<circle r="3.2" fill="#fef08a"><animateMotion dur="0.7s" repeatCount="indefinite" path="M 118 76 C 146 76, 148 97.5, 203.5 97.5" /></circle>
             <circle r="3" fill="#38bdf8"><animateMotion dur="0.8s" repeatCount="indefinite" path="M 308.5 141.5 C 308.5 178, 148 178, 118 148" /></circle>`
          : "";

        let holes = "";
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 11; c++) {
            holes += `<rect x="${186 + c * 15}" y="${56 + r * 13}" width="5" height="5" rx="1" fill="#334155" opacity="0.7"/>`;
            holes += `<rect x="${186 + c * 15}" y="${126 + r * 13}" width="5" height="5" rx="1" fill="#334155" opacity="0.7"/>`;
          }
        }

        svgEl.innerHTML = `
          <defs>
            <radialGradient id="bb-led-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ff3b30" stop-opacity="0.95"/>
              <stop offset="45%" stop-color="#ef4444" stop-opacity="0.48"/>
              <stop offset="100%" stop-color="#ef4444" stop-opacity="0"/>
            </radialGradient>
          </defs>

          <!-- Arduino Uno R3 -->
          <rect x="14" y="34" width="114" height="148" rx="8" fill="#0f6d8c" stroke="#38bdf8" stroke-width="1.2"/>
          <rect x="28" y="24" width="32" height="22" rx="2" fill="#94a3b8"/>
          <rect x="34" y="88" width="26" height="62" rx="2" fill="#1e293b"/>
          <text x="48" y="70" fill="#e0f2fe" font-size="11" font-weight="800" text-anchor="middle">UNO R3</text>
          <text x="47" y="166" fill="#bae6fd" font-size="8" text-anchor="middle">ATmega328P</text>
          <!-- Uno on-board L LED -->
          <circle cx="88" cy="60" r="4" fill="${unoLedL}"/>
          <text x="88" y="51" fill="#e2e8f0" font-size="7.5" text-anchor="middle">L</text>
          <!-- Digital Header -->
          <rect x="108" y="48" width="14" height="114" rx="2" fill="#18181b"/>
          <circle cx="115" cy="76" r="4.2" fill="${pin11Col}" stroke="#fff" stroke-width="0.9"/>
          <text x="102" y="79" fill="#fed7aa" font-size="9" font-weight="700" text-anchor="end">D11~</text>
          <circle cx="115" cy="148" r="4.2" fill="#18181b" stroke="#94a3b8" stroke-width="1"/>
          <text x="102" y="151" fill="#cbd5e1" font-size="9" font-weight="700" text-anchor="end">GND</text>

          <!-- Mini Breadboard -->
          <rect x="172" y="34" width="194" height="156" rx="7" fill="#f5f5f4" stroke="#d6d3d1" stroke-width="1.4"/>
          <line x1="180" y1="45" x2="358" y2="45" stroke="#ef4444" stroke-width="2"/>
          <line x1="180" y1="181" x2="358" y2="181" stroke="#2563eb" stroke-width="2"/>
          <rect x="178" y="114" width="182" height="8" fill="#e7e5e4"/>
          ${holes}
          <text x="268" y="199" fill="#a8a29e" font-size="8.5" text-anchor="middle">Breadboard · D11 → R220Ω → LED (+) → GND</text>

          <!-- Jumper D11 -> Resistor (distinct holes on shared vertical strip) -->
          <path d="M 118 76 C 146 76, 148 97.5, 203.5 97.5" stroke="${ledOn ? "#f97316" : "#c2410c"}" stroke-width="3.2" fill="none" stroke-linecap="round"/>

          <!-- 220 Ohm Resistor (Red-Red-Brown-Gold) -->
          <circle cx="203.5" cy="97.5" r="2.8" fill="#f97316" stroke="#18181b" stroke-width="0.9"/>
          <line x1="203.5" y1="110.5" x2="218" y2="110.5" stroke="#cbd5e1" stroke-width="2.2"/>
          <circle cx="203.5" cy="110.5" r="2.4" fill="#cbd5e1" stroke="#334155" stroke-width="0.8"/>
          <rect x="218" y="102.5" width="38" height="16" rx="6" fill="#d6b48c" stroke="#92410e" stroke-width="0.9"/>
          <rect x="224" y="102.5" width="4" height="16" fill="#dc2626"/>
          <rect x="231" y="102.5" width="4" height="16" fill="#dc2626"/>
          <rect x="238" y="102.5" width="4" height="16" fill="#78350f"/>
          <rect x="247" y="102.5" width="3.5" height="16" fill="#eab308"/>
          <line x1="256" y1="110.5" x2="278.5" y2="110.5" stroke="#cbd5e1" stroke-width="2.2"/>
          <circle cx="278.5" cy="110.5" r="2.4" fill="#cbd5e1" stroke="#334155" stroke-width="0.8"/>
          <text x="237" y="96" fill="#57534e" font-size="8.5" font-weight="700" text-anchor="middle">220 Ω</text>

          <!-- Jumper Resistor -> LED Anode (distinct holes) -->
          <line x1="278.5" y1="97.5" x2="278.5" y2="86" stroke="#cbd5e1" stroke-width="2.4"/>
          <circle cx="278.5" cy="97.5" r="2.4" fill="#cbd5e1" stroke="#334155" stroke-width="0.8"/>
          <line x1="308.5" y1="128.5" x2="308.5" y2="86" stroke="#94a3b8" stroke-width="2.4"/>
          <circle cx="308.5" cy="128.5" r="2.4" fill="#94a3b8" stroke="#334155" stroke-width="0.8"/>

          <!-- Return GND Wire -->
          <circle cx="308.5" cy="141.5" r="2.8" fill="#18181b" stroke="#94a3b8" stroke-width="0.9"/>
          <path d="M 308.5 141.5 C 308.5 178, 148 178, 118 148" stroke="#18181b" stroke-width="3.2" fill="none" stroke-linecap="round"/>

          <!-- Red 5mm LED + Glow -->
          <circle cx="293.5" cy="74" r="36" fill="url(#bb-led-glow)" opacity="${glowOp}"/>
          <path d="M 278.5 86 L 278.5 70 A 15 15 0 0 1 308.5 70 L 308.5 86 Z" fill="${domeFill}" stroke="${domeStroke}" stroke-width="1.4"/>
          <rect x="275.5" y="84" width="36" height="4" rx="1.5" fill="${domeFill}"/>
          <text x="272" y="99" fill="#dc2626" font-size="8.5" font-weight="800" text-anchor="end">+</text>
          <text x="316" y="99" fill="#334155" font-size="8.5" font-weight="800">−</text>
          ${flowAnim}
        `;
      }

      function stopTimer() {
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
        running = false;
      }

      function updateReadout(msg) {
        countEl.textContent = `Nháy: ${blinkCount} / 5`;
        if (msg) statusEl.textContent = msg;
        renderBoard();
      }

      runBtn.addEventListener("click", () => {
        stopTimer();
        blinkCount = 0;
        ledOn = false;
        running = true;
        let phase = 0;
        updateReadout("Bắt đầu setup() → for (i = 0; i < 5; i++)");
        timerId = setInterval(() => {
          if (phase % 2 === 0) {
            ledOn = true;
            blinkCount++;
            updateReadout(`digitalWrite(11, HIGH); // Lần ${blinkCount}/5 — Dòng D11 → R220 → LED → GND`);
          } else {
            ledOn = false;
            if (blinkCount >= 5) {
              stopTimer();
              updateReadout("Hoàn tất 5 lần trong setup() → loop() đứng yên!");
              return;
            }
            updateReadout(`digitalWrite(11, LOW); // Tắt giữa nhịp (${blinkCount}/5)`);
          }
          phase++;
        }, delayMs);
      });

      toggleBtn.addEventListener("click", () => {
        stopTimer();
        ledOn = !ledOn;
        updateReadout(ledOn ? "digitalWrite(11, HIGH); // LED SÁNG (5V)" : "digitalWrite(11, LOW); // LED TẮT (0V)");
      });

      resetBtn.addEventListener("click", () => {
        stopTimer();
        ledOn = false;
        blinkCount = 0;
        updateReadout("Sẵn sàng: D11 (LOW) → LED tắt");
      });

      delayIn.addEventListener("input", (e) => {
        delayMs = Number(e.target.value);
        delayTxt.textContent = `${delayMs} ms`;
      });

      lessonWidgetCleanup = stopTimer;
      renderBoard();
    } else if (widgetType === "breadboard_xray") {
      let xrayOn = true;
      let activeZone = "row"; // "power" | "row" | "trench" | "led"
      let selectedHit = "row-L-3";

      container.innerHTML = `
        <div class="lm-widget-title">
          <span>Cấu trúc thanh đồng bên trong Breadboard</span>
          <button type="button" class="bbx-btn is-active" id="lm-bbx-xray-btn">⚡ X-Ray thanh đồng: BẬT</button>
        </div>
        <div class="bbx-controls">
          <button type="button" class="bbx-btn" data-bbx-zone="power">Thanh nguồn +/− (Dọc)</button>
          <button type="button" class="bbx-btn is-active" data-bbx-zone="row">Hàng 5 lỗ a–e (Ngang)</button>
          <button type="button" class="bbx-btn" data-bbx-zone="trench">Rãnh giữa (Cách điện)</button>
          <button type="button" class="bbx-btn" data-bbx-zone="led">Cắm LED Đúng vs Sai</button>
        </div>
        <div class="bbx-stage">
          <svg id="lm-bbx-svg" viewBox="0 0 264 225" class="bbx-svg" aria-label="Sơ đồ cấu trúc kẹp đồng bên trong Breadboard"></svg>
          <div class="bbx-photos">
            <button type="button" class="bbx-photo-card" data-bbx-zoom="./assets/slides/breadboard_clip.png" data-bbx-cap="Thanh kẹp kim loại 5 lỗ thực tế bên trong Breadboard">
              <img src="./assets/slides/breadboard_clip.png" alt="Thanh kẹp kim loại 5 lỗ thực tế" loading="lazy" decoding="async" />
              <span>Thanh kẹp kim loại 5 lỗ thực tế</span>
            </button>
            <button type="button" class="bbx-photo-card" data-bbx-zoom="./assets/slides/breadboard_back.jpg" data-bbx-cap="Mặt sau Breadboard lộ các thanh nối nguồn và hàng 5 lỗ">
              <img src="./assets/slides/breadboard_back.jpg" alt="Mặt sau Breadboard lộ thanh nối" loading="lazy" decoding="async" />
              <span>Mặt sau Breadboard lộ thanh nối</span>
            </button>
          </div>
        </div>
        <div id="lm-bbx-info" class="bbx-info"></div>
      `;

      const xrayBtn = container.querySelector("#lm-bbx-xray-btn");
      const zoneBtns = Array.from(container.querySelectorAll("[data-bbx-zone]"));
      const svgEl = container.querySelector("#lm-bbx-svg");
      const infoEl = container.querySelector("#lm-bbx-info");
      container.querySelectorAll("[data-bbx-zoom]").forEach((card) => {
        card.addEventListener("click", () => {
          openLightbox(card.dataset.bbxZoom, card.dataset.bbxCap);
        });
      });

      const rowYs = [52, 72, 92, 112, 132, 152, 172, 192];
      const leftColsX = [60, 74, 88, 102, 116];   // a..e
      const rightColsX = [148, 162, 176, 190, 204]; // f..j
      const leftColLabels = ["a", "b", "c", "d", "e"];
      const rightColLabels = ["f", "g", "h", "i", "j"];

      function renderBbx() {
        xrayBtn.classList.toggle("is-active", xrayOn);
        xrayBtn.textContent = xrayOn ? "⚡ X-Ray thanh đồng: BẬT" : "👁 Xem vỏ nhựa ngoài";
        zoneBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.bbxZone === activeZone));

        const railBus = (x, color, id, isHi) => {
          const op = xrayOn ? (isHi ? 0.96 : 0.42) : 0;
          const stroke = isHi ? "#fde047" : "none";
          return `<rect data-bbx-hit="${id}" x="${x - 5}" y="44" width="10" height="156" rx="4"
            fill="${color}" fill-opacity="${op}" stroke="${stroke}" stroke-width="${isHi ? 2 : 0}"
            style="cursor:pointer" />`;
        };

        const rowBus = (xs, y, id, isHi, customFill) => {
          const op = xrayOn ? (isHi ? 0.96 : 0.45) : 0;
          const fill = customFill || (isHi ? "#fbbf24" : "#d97706");
          const stroke = isHi ? "#fef08a" : "none";
          return `<rect data-bbx-hit="${id}" x="${xs[0] - 6}" y="${y - 6}" width="${xs[4] - xs[0] + 12}" height="12" rx="4"
            fill="${fill}" fill-opacity="${op}" stroke="${stroke}" stroke-width="${isHi ? 2 : 0}"
            style="cursor:pointer" />`;
        };

        const holes = (x, ys, hitId, hi) =>
          ys
            .map(
              (y) => `<rect data-bbx-hit="${hitId}" x="${x - 2.6}" y="${y - 2.6}" width="5.2" height="5.2" rx="1"
                fill="${hi ? "#1e1b18" : "#2e2a27"}" stroke="${hi ? "#fde047" : "#a8a29e"}" stroke-width="${hi ? 1.1 : 0.6}"
                style="cursor:pointer" />`
            )
            .join("");

        let barsSvg = "";
        let holesSvg = "";
        let labelsSvg = "";
        let overlaySvg = "";

        const hiLPos = activeZone === "power" || selectedHit === "rail-l-pos";
        const hiLNeg = activeZone === "power" || selectedHit === "rail-l-neg";
        const hiRPos = activeZone === "power" || selectedHit === "rail-r-pos";
        const hiRNeg = activeZone === "power" || selectedHit === "rail-r-neg";

        barsSvg += railBus(27, "#ef4444", "rail-l-pos", hiLPos);
        barsSvg += railBus(41, "#3b82f6", "rail-l-neg", hiLNeg);
        barsSvg += railBus(223, "#ef4444", "rail-r-pos", hiRPos);
        barsSvg += railBus(237, "#3b82f6", "rail-r-neg", hiRNeg);

        holesSvg += holes(27, rowYs, "rail-l-pos", hiLPos);
        holesSvg += holes(41, rowYs, "rail-l-neg", hiLNeg);
        holesSvg += holes(223, rowYs, "rail-r-pos", hiRPos);
        holesSvg += holes(237, rowYs, "rail-r-neg", hiRNeg);

        rowYs.forEach((y, ri) => {
          const rNum = ri + 1;
          const idL = `row-L-${rNum}`;
          const idR = `row-R-${rNum}`;
          const isLedBad = activeZone === "led" && rNum === 6;
          const isLedGood = activeZone === "led" && (rNum === 2 || rNum === 3);
          const hiL =
            (activeZone === "row" && rNum === 3) ||
            (activeZone !== "power" && activeZone !== "trench" && activeZone !== "led" && selectedHit === idL) ||
            isLedBad ||
            isLedGood;
          const hiR =
            (activeZone !== "power" && activeZone !== "trench" && activeZone !== "led" && selectedHit === idR);

          barsSvg += rowBus(leftColsX, y, idL, hiL, isLedBad ? "#ef4444" : isLedGood ? "#22c55e" : null);
          barsSvg += rowBus(rightColsX, y, idR, hiR, null);

          leftColsX.forEach((x) => {
            holesSvg += `<rect data-bbx-hit="${idL}" x="${x - 2.6}" y="${y - 2.6}" width="5.2" height="5.2" rx="1"
              fill="#262220" stroke="${hiL ? "#fef08a" : "#9ca3af"}" stroke-width="${hiL ? 1 : 0.6}" style="cursor:pointer" />`;
          });
          rightColsX.forEach((x) => {
            holesSvg += `<rect data-bbx-hit="${idR}" x="${x - 2.6}" y="${y - 2.6}" width="5.2" height="5.2" rx="1"
              fill="#262220" stroke="${hiR ? "#fef08a" : "#9ca3af"}" stroke-width="${hiR ? 1 : 0.6}" style="cursor:pointer" />`;
          });

          labelsSvg += `<text x="51" y="${y + 3}" fill="#6b7280" font-size="6.8" font-weight="700" text-anchor="end">${rNum}</text>`;
          labelsSvg += `<text x="213" y="${y + 3}" fill="#6b7280" font-size="6.8" font-weight="700" text-anchor="start">${rNum}</text>`;
        });

        leftColLabels.forEach((lbl, i) => {
          labelsSvg += `<text x="${leftColsX[i]}" y="39" fill="#4b5563" font-size="7" font-weight="700" text-anchor="middle">${lbl}</text>`;
        });
        rightColLabels.forEach((lbl, i) => {
          labelsSvg += `<text x="${rightColsX[i]}" y="39" fill="#4b5563" font-size="7" font-weight="700" text-anchor="middle">${lbl}</text>`;
        });

        const hiTrench = activeZone === "trench" || selectedHit === "trench";
        const trenchRect = `<rect data-bbx-hit="trench" x="126" y="42" width="12" height="160" rx="2"
          fill="${hiTrench ? "#0ea5e9" : "#d6cfc7"}" fill-opacity="${hiTrench ? 0.65 : 0.9}"
          stroke="${hiTrench ? "#38bdf8" : "#a8a29e"}" stroke-width="${hiTrench ? 1.8 : 0.8}" style="cursor:pointer" />`;

        if (activeZone === "led") {
          overlaySvg = `
            <!-- LED ĐÚNG: 2 chân ở 2 hàng khác nhau (Hàng 2 và Hàng 3) -->
            <line x1="88" y1="72" x2="88" y2="92" stroke="#16a34a" stroke-width="2" stroke-dasharray="2 2"/>
            <circle cx="88" cy="82" r="9.5" fill="#22c55e" stroke="#14532d" stroke-width="1.6"/>
            <circle cx="88" cy="72" r="3" fill="#fef08a" stroke="#166534" stroke-width="1"/>
            <circle cx="88" cy="92" r="3" fill="#fef08a" stroke="#166534" stroke-width="1"/>
            <rect x="103" y="73" width="44" height="16" rx="4" fill="#14532d" fill-opacity="0.92"/>
            <text x="125" y="83.5" fill="#86efac" font-size="7" font-weight="800" text-anchor="middle">✓ ĐÚNG</text>

            <!-- LED SAI: 2 chân cùng 1 hàng 6 (b & d) -> chập ngắn mạch -->
            <line x1="74" y1="152" x2="102" y2="152" stroke="#ef4444" stroke-width="2.5"/>
            <circle cx="88" cy="142" r="9.5" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.6"/>
            <circle cx="74" cy="152" r="3" fill="#fecaca" stroke="#991b1b" stroke-width="1"/>
            <circle cx="102" cy="152" r="3" fill="#fecaca" stroke="#991b1b" stroke-width="1"/>
            <rect x="64" y="164" width="54" height="15" rx="4" fill="#7f1d1d" fill-opacity="0.94"/>
            <text x="91" y="174" fill="#fecaca" font-size="6.8" font-weight="800" text-anchor="middle">✕ NGẮN MẠCH</text>
          `;
        }

        svgEl.innerHTML = `
          <!-- Nền vỏ nhựa Breadboard (dọc) -->
          <rect x="14" y="12" width="236" height="202" rx="10" fill="#f7f3ee" stroke="#cbd5e1" stroke-width="1.6"/>
          <text x="132" y="25" fill="#334155" font-size="8.5" font-weight="800" text-anchor="middle">BREADBOARD (NHÌN XUYÊN LỚP ĐỒNG)</text>
          <text x="27" y="38" fill="#dc2626" font-size="9" font-weight="900" text-anchor="middle">+</text>
          <text x="41" y="38" fill="#2563eb" font-size="9" font-weight="900" text-anchor="middle">−</text>
          <text x="223" y="38" fill="#dc2626" font-size="9" font-weight="900" text-anchor="middle">+</text>
          <text x="237" y="38" fill="#2563eb" font-size="9" font-weight="900" text-anchor="middle">−</text>

          <!-- Vạch màu in sẵn dọc 2 biên nguồn -->
          <line x1="21" y1="45" x2="21" y2="199" stroke="#ef4444" stroke-width="1.6" stroke-opacity="0.75"/>
          <line x1="47" y1="45" x2="47" y2="199" stroke="#3b82f6" stroke-width="1.6" stroke-opacity="0.75"/>
          <line x1="217" y1="45" x2="217" y2="199" stroke="#ef4444" stroke-width="1.6" stroke-opacity="0.75"/>
          <line x1="243" y1="45" x2="243" y2="199" stroke="#3b82f6" stroke-width="1.6" stroke-opacity="0.75"/>

          ${trenchRect}
          ${barsSvg}
          ${holesSvg}
          ${labelsSvg}
          <text x="132" y="122" fill="${hiTrench ? "#ffffff" : "#6b7280"}" font-size="6.4" font-weight="800" text-anchor="middle"
            transform="rotate(-90 132 122)">RÃNH CÁCH ĐIỆN</text>
          ${overlaySvg}
        `;

        if (activeZone === "power") {
          infoEl.innerHTML = `<strong>Thanh nguồn (+/−):</strong> Toàn bộ các lỗ trên cùng 1 cột <b>+ Đỏ</b> hoặc <b>− Xanh</b> đều nối thông <b>dọc</b>. Dùng để chia 5V và GND chung cho cả xe.`;
        } else if (activeZone === "trench") {
          infoEl.innerHTML = `<strong>Rãnh cách điện giữa:</strong> Tách rời hoàn toàn nửa trái (<code>a–e</code>) và nửa phải (<code>f–j</code>) để cắm IC hoặc tách 2 cực linh kiện.`;
        } else if (activeZone === "led") {
          infoEl.innerHTML = `<strong>Quy tắc cắm LED:</strong> Cắm 2 chân vào <b>2 hàng khác nhau</b> (Hàng 2 & 3 = ✓ ĐÚNG). Nếu cắm chung 1 hàng (Hàng 6 = ✕ NGẮN MẠCH), thanh đồng nối tắt 2 chân LED!`;
        } else if (selectedHit.startsWith("row-")) {
          const [, side, num] = selectedHit.split("-");
          const cols = side === "L" ? "a–e" : "f–j";
          infoEl.innerHTML = `<strong>Hàng ${num} (${cols}):</strong> 5 lỗ nằm ngang <code>${num}${cols[0]} → ${num}${cols[2]}</code> được nối thông nhau bởi 1 thanh kẹp đồng chung.`;
        } else if (selectedHit.startsWith("rail-")) {
          const isPos = selectedHit.endsWith("pos");
          infoEl.innerHTML = `<strong>Cột nguồn ${isPos ? "+ (Đỏ)" : "− (Xanh)"}:</strong> Các lỗ dọc cột này nối thông suốt từ trên xuống dưới để chia nguồn <b>${isPos ? "+5V" : "GND"}</b>.`;
        } else {
          infoEl.innerHTML = `Bấm vào bất kỳ lỗ hoặc thanh nào trên Breadboard để xem các lỗ nào đang nối thông với nhau.`;
        }

        svgEl.querySelectorAll("[data-bbx-hit]").forEach((node) => {
          node.addEventListener("click", () => {
            const hit = node.getAttribute("data-bbx-hit");
            selectedHit = hit;
            if (hit.startsWith("rail-")) activeZone = "power";
            else if (hit === "trench") activeZone = "trench";
            else activeZone = "custom";
            renderBbx();
          });
        });
      }

      xrayBtn.addEventListener("click", () => {
        xrayOn = !xrayOn;
        renderBbx();
      });

      zoneBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          activeZone = btn.dataset.bbxZone;
          xrayOn = true;
          if (activeZone === "row") selectedHit = "row-L-3";
          renderBbx();
        });
      });

      renderBbx();
    } else if (widgetType === "hbridge") {
      const stageMount = container.stageEl || container;
      const ctrlMount = container.ctrlEl || container;
      const state = {
        ENA: 155,
        IN1: 1,
        IN2: 0,
        IN3: 1,
        IN4: 0,
        ENB: 155,
        openPwmPin: null,
      };
      const pinMeta = [
        { key: "ENA", uno: "D5~", kind: "pwm", role: "PWM chỉnh tốc Motor Trái (OUT1–OUT2)." },
        { key: "IN1", uno: "D8", kind: "dig", role: "Chiều Motor Trái: (1,0) Tiến · (0,1) Lùi." },
        { key: "IN2", uno: "D9", kind: "dig", role: "Chiều đối xứng Motor Trái (cùng IN1)." },
        { key: "IN3", uno: "D10", kind: "dig", role: "Chiều Motor Phải: (1,0) Tiến · (0,1) Lùi." },
        { key: "IN4", uno: "D11", kind: "dig", role: "Chiều đối xứng Motor Phải (cùng IN3)." },
        { key: "ENB", uno: "D6~", kind: "pwm", role: "PWM chỉnh tốc Motor Phải (OUT3–OUT4)." },
      ];

      stageMount.innerHTML = `
        <div class="lm-widget-title">
          <span>Mô phỏng 3D 2 Bánh · Uno · L298N · Pin</span>
          <strong id="lm-hb-state">Tiến thẳng</strong>
        </div>
        <div class="hb3d-stage" id="lm-hb3d-stage">
          <span class="hb3d-hint">Kéo để xoay góc nhìn</span>
        </div>
        <div class="hb-summary-row">
          <span id="lm-hb-left-sum">Trái: Tiến 61%</span>
          <span id="lm-hb-right-sum">Phải: Tiến 61%</span>
        </div>
      `;

      ctrlMount.innerHTML = `
        <div class="lm-widget-title">
          <span>Bo mạch Driver L298N (Bấm IN1–4 đổi HIGH/LOW · Bấm ENA/ENB kéo 0–255)</span>
        </div>
        <div class="l298-pcb-board">
          <span class="l298-pcb-hole tl"></span><span class="l298-pcb-hole tr"></span>
          <span class="l298-pcb-hole bl"></span><span class="l298-pcb-hole br"></span>
          <div class="l298-pcb-middle">
            <div class="l298-term l298-term--side" id="lm-hb-term-left">
              <div class="l298-screw-row">
                <i class="l298-screw"></i>
                <strong>OUT1</strong>
              </div>
              <div class="l298-screw-row">
                <i class="l298-screw"></i>
                <strong>OUT2</strong>
              </div>
              <span id="lm-hb-outL">Trái: Tiến 61%</span>
            </div>

            <div class="l298-core">
              <div class="l298-ic-row">
                <div class="l298-diodes"><i></i><i></i><i></i><i></i></div>
                <div class="l298-heatsink"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
                <div class="l298-diodes"><i></i><i></i><i></i><i></i></div>
              </div>
              <div class="l298-core__meta">
                <i class="l298-cap" title="Tụ lọc nguồn 220µF"></i>
                <span class="l298-ic-label">L298N</span>
                <i class="l298-cap" title="Tụ lọc nguồn 220µF"></i>
                <i class="l298-reg" title="IC ổn áp 78M05"></i>
                <i class="l298-pwr-led" title="LED báo nguồn"></i>
              </div>
            </div>

            <div class="l298-term l298-term--side" id="lm-hb-term-right">
              <div class="l298-screw-row">
                <strong>OUT3</strong>
                <i class="l298-screw"></i>
              </div>
              <div class="l298-screw-row">
                <strong>OUT4</strong>
                <i class="l298-screw"></i>
              </div>
              <span id="lm-hb-outR">Phải: Tiến 61%</span>
            </div>
          </div>

          <div class="l298-pcb-bottom">
            <div class="l298-pwr-bar">
              <span class="l298-pwr-chip">
                <i class="l298-screw l298-screw--sm"></i>12V
                <i class="l298-screw l298-screw--sm"></i>GND
                <i class="l298-screw l298-screw--sm"></i>5V
              </span>
              <span class="l298-jumper-tag">Jumper 5V: GẮN</span>
            </div>
            <div class="hb-pin-row" id="lm-hb-pin-row">
              ${pinMeta
                .map((p) => {
                  const popSide = p.key === "ENA" ? "left" : "right";
                  const pwmPop =
                    p.kind === "pwm"
                      ? `<div class="hb-pwm-pop hb-pwm-pop--${popSide}" data-hbpop="${p.key}" hidden>
                          <div class="hb-pwm-pop__title">${p.key} <span>${p.uno}</span></div>
                          <div class="hb-pwm-pop__val"><b data-hbval="${p.key}">${state[p.key]}</b><small data-hbpct="${p.key}">${Math.round((state[p.key] / 255) * 100)}%</small></div>
                          <span class="hb-pwm-pop__edge">255</span>
                          <input type="range" class="hb-pwm-vslider" data-hbslider="${p.key}" min="0" max="255" value="${state[p.key]}" aria-label="PWM ${p.key}" />
                          <span class="hb-pwm-pop__edge">0</span>
                        </div>`
                      : "";
                  return `<div class="hb-pin-slot">${pwmPop}<button type="button" class="hb-pin-btn" data-hbpin="${p.key}" title="${p.role}"><i class="l298-pin-dot"></i><strong>${p.key}</strong><span>${p.uno}</span><em>--</em></button></div>`;
                })
                .join("")}
            </div>
          </div>
        </div>
        <div class="chip-row">
          <button type="button" class="sig-mini-btn" data-hbpreset="fwd">▲ Tiến</button>
          <button type="button" class="sig-mini-btn" data-hbpreset="rev">▼ Lùi</button>
          <button type="button" class="sig-mini-btn" data-hbpreset="left">◀ Xoay Trái</button>
          <button type="button" class="sig-mini-btn" data-hbpreset="right">▶ Xoay Phải</button>
          <button type="button" class="sig-mini-btn" data-hbpreset="stop">■ Dừng</button>
        </div>
      `;

      const stageEl = stageMount.querySelector("#lm-hb3d-stage");
      const pinBtns = Array.from(ctrlMount.querySelectorAll("[data-hbpin]"));
      const pwmPops = Array.from(ctrlMount.querySelectorAll("[data-hbpop]"));
      const pwmSliders = Array.from(ctrlMount.querySelectorAll("[data-hbslider]"));
      const topStateEl = stageMount.querySelector("#lm-hb-state");
      const leftSumEl = stageMount.querySelector("#lm-hb-left-sum");
      const rightSumEl = stageMount.querySelector("#lm-hb-right-sum");
      const outLEl = ctrlMount.querySelector("#lm-hb-outL");
      const outREl = ctrlMount.querySelector("#lm-hb-outR");

      function getMotorDir(inA, inB, en) {
        if (en === 0 || inA === inB) return 0;
        return inA === 1 ? 1 : -1;
      }

      function syncPinBoard() {
        pinBtns.forEach((btn) => {
          const k = btn.dataset.hbpin;
          const isPwm = k === "ENA" || k === "ENB";
          const val = state[k];
          btn.classList.toggle("is-selected", isPwm && state.openPwmPin === k);
          btn.classList.toggle("is-pwm", isPwm && val > 0);
          btn.classList.toggle("is-high", !isPwm && val === 1);
          btn.querySelector("em").textContent = isPwm ? String(val) : val ? "HIGH" : "LOW";
        });

        pwmPops.forEach((pop) => {
          const k = pop.dataset.hbpop;
          pop.hidden = state.openPwmPin !== k;
          const vEl = pop.querySelector(`[data-hbval="${k}"]`);
          const pEl = pop.querySelector(`[data-hbpct="${k}"]`);
          const sEl = pop.querySelector(`[data-hbslider="${k}"]`);
          if (vEl) vEl.textContent = String(state[k]);
          if (pEl) pEl.textContent = `${Math.round((state[k] / 255) * 100)}%`;
          if (sEl && Number(sEl.value) !== state[k]) sEl.value = String(state[k]);
        });

        const dirL = getMotorDir(state.IN1, state.IN2, state.ENA);
        const dirR = getMotorDir(state.IN3, state.IN4, state.ENB);
        const pctL = Math.round((state.ENA / 255) * 100);
        const pctR = Math.round((state.ENB / 255) * 100);
        const txtL = `Trái: ${dirL > 0 ? `Tiến ${pctL}%` : dirL < 0 ? `Lùi ${pctL}%` : "Dừng"}`;
        const txtR = `Phải: ${dirR > 0 ? `Tiến ${pctR}%` : dirR < 0 ? `Lùi ${pctR}%` : "Dừng"}`;
        leftSumEl.textContent = txtL;
        rightSumEl.textContent = txtR;
        if (outLEl) outLEl.textContent = txtL;
        if (outREl) outREl.textContent = txtR;
        topStateEl.textContent =
          dirL > 0 && dirR > 0
            ? "Tiến thẳng"
            : dirL < 0 && dirR < 0
              ? "Lùi thẳng"
              : dirL < dirR
                ? "Xoay Trái"
                : dirL > dirR
                  ? "Xoay Phải"
                  : "Dừng / Phanh";
      }

      pinBtns.forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const k = btn.dataset.hbpin;
          if (k === "ENA" || k === "ENB") {
            state.openPwmPin = state.openPwmPin === k ? null : k;
          } else {
            state[k] = state[k] ? 0 : 1;
            state.openPwmPin = null;
          }
          syncPinBoard();
        });
      });

      pwmSliders.forEach((slider) => {
        slider.addEventListener("input", (e) => {
          const k = slider.dataset.hbslider;
          state[k] = Number(e.target.value);
          syncPinBoard();
        });
        slider.addEventListener("click", (e) => e.stopPropagation());
      });

      pwmPops.forEach((pop) => {
        pop.addEventListener("click", (e) => e.stopPropagation());
      });

      ctrlMount.addEventListener("click", (e) => {
        if (!e.target.closest(".hb-pin-slot")) {
          if (state.openPwmPin !== null) {
            state.openPwmPin = null;
            syncPinBoard();
          }
        }
      });

      ctrlMount.querySelectorAll("[data-hbpreset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = btn.dataset.hbpreset;
          if (p === "fwd") Object.assign(state, { IN1: 1, IN2: 0, IN3: 1, IN4: 0, ENA: 180, ENB: 180 });
          else if (p === "rev") Object.assign(state, { IN1: 0, IN2: 1, IN3: 0, IN4: 1, ENA: 180, ENB: 180 });
          else if (p === "left") Object.assign(state, { IN1: 0, IN2: 1, IN3: 1, IN4: 0, ENA: 170, ENB: 170 });
          else if (p === "right") Object.assign(state, { IN1: 1, IN2: 0, IN3: 0, IN4: 1, ENA: 170, ENB: 170 });
          else if (p === "stop") Object.assign(state, { IN1: 0, IN2: 0, IN3: 0, IN4: 0, ENA: 0, ENB: 0 });
          state.openPwmPin = null;
          syncPinBoard();
        });
      });

      syncPinBoard();

      // Upgraded compact 3D 2-Wheel + Uno + L298N + Battery rig
      let rafMini = null;
      let miniRenderer = null;
      if (window.THREE && stageEl) {
        try {
          const THREE = window.THREE;
          const isDark = document.documentElement.getAttribute("data-theme") === "dark";
          const w = Math.max(280, stageEl.clientWidth || 520);
          const h = 280;
          miniRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
          miniRenderer.setSize(w, h);
          miniRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
          miniRenderer.setClearColor(isDark ? 0x1c1917 : 0xf5ede5, 1);
          miniRenderer.domElement.style.width = "100%";
          miniRenderer.domElement.style.height = "100%";
          miniRenderer.domElement.style.display = "block";
          stageEl.insertBefore(miniRenderer.domElement, stageEl.firstChild);

          const miniScene = new THREE.Scene();
          const miniCam = new THREE.PerspectiveCamera(36, w / h, 0.1, 60);
          let lastMiniW = w;
          const syncMiniSize = () => {
            if (!miniRenderer || !stageEl) return;
            const cw = stageEl.clientWidth;
            if (cw > 10 && Math.abs(cw - lastMiniW) > 1) {
              lastMiniW = cw;
              miniCam.aspect = cw / h;
              miniCam.updateProjectionMatrix();
              miniRenderer.setSize(cw, h, false);
            }
          };
          const rig = new THREE.Group();
          miniScene.add(rig);

          miniScene.add(new THREE.HemisphereLight(0xffffff, isDark ? 0x3b332e : 0xd6c7b8, 0.92));
          const keyLight = new THREE.DirectionalLight(0xfff7ed, 0.92);
          keyLight.position.set(5, 9, 6);
          miniScene.add(keyLight);
          const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.35);
          rimLight.position.set(-6, 5, -5);
          miniScene.add(rimLight);

          const grid = new THREE.GridHelper(12, 12, isDark ? 0x57534e : 0xcab8a7, isDark ? 0x2d2623 : 0xe5d8cb);
          grid.position.y = -0.62;
          miniScene.add(grid);

          // Acrylic Chassis + 4 brass standoffs
          const plate = new THREE.Mesh(
            new THREE.BoxGeometry(3.85, 0.08, 3.0),
            new THREE.MeshStandardMaterial({
              color: isDark ? 0x44403c : 0xe7e5e4,
              roughness: 0.3,
              transparent: true,
              opacity: isDark ? 0.58 : 0.72,
            })
          );
          plate.position.y = -0.04;
          rig.add(plate);
          [[-1.65, -1.2], [1.65, -1.2], [-1.65, 1.2], [1.65, 1.2]].forEach(([sx, sz]) => {
            const st = new THREE.Mesh(
              new THREE.CylinderGeometry(0.055, 0.055, 0.34, 8),
              new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.78, roughness: 0.3 })
            );
            st.position.set(sx, 0.17, sz);
            rig.add(st);
          });

          // Detailed L298N Red Driver (center)
          const l298 = new THREE.Mesh(
            new THREE.BoxGeometry(1.26, 0.09, 1.26),
            new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.34 })
          );
          l298.position.set(0, 0.05, 0.25);
          rig.add(l298);
          // 4 gold corner mounting holes
          [[-0.55, -0.30], [0.55, -0.30], [-0.55, 0.80], [0.55, 0.80]].forEach(([hx, hz]) => {
            const mHole = new THREE.Mesh(
              new THREE.CylinderGeometry(0.045, 0.045, 0.10, 10),
              new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.8, roughness: 0.28 })
            );
            mHole.position.set(hx, 0.055, hz);
            rig.add(mHole);
          });
          // IC body behind heatsink + 7 black anodized fins
          const l298Ic = new THREE.Mesh(
            new THREE.BoxGeometry(0.56, 0.34, 0.12),
            new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55 })
          );
          l298Ic.position.set(0, 0.26, 0.34);
          rig.add(l298Ic);
          const hsBack = new THREE.Mesh(
            new THREE.BoxGeometry(0.58, 0.46, 0.12),
            new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.72, roughness: 0.3 })
          );
          hsBack.position.set(0, 0.31, 0.22);
          rig.add(hsBack);
          for (let f = 0; f < 7; f++) {
            const fin = new THREE.Mesh(
              new THREE.BoxGeometry(0.036, 0.46, 0.24),
              new THREE.MeshStandardMaterial({ color: 0x3f3f46, metalness: 0.74, roughness: 0.28 })
            );
            fin.position.set(-0.24 + f * 0.08, 0.31, 0.06);
            rig.add(fin);
          }
          // 8 axial flyback diodes (4 left, 4 right)
          for (let d = 0; d < 4; d++) {
            [-0.36, 0.36].forEach((dx) => {
              const diode = new THREE.Mesh(
                new THREE.CylinderGeometry(0.025, 0.025, 0.11, 8),
                new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5 })
              );
              diode.rotation.z = Math.PI / 2;
              diode.position.set(dx, 0.12, 0.02 + d * 0.11);
              rig.add(diode);
            });
          }
          // 2 electrolytic capacitors (black body + metallic silver top)
          [-0.22, 0.22].forEach((cx) => {
            const capBody = new THREE.Mesh(
              new THREE.CylinderGeometry(0.105, 0.105, 0.24, 16),
              new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45 })
            );
            capBody.position.set(cx, 0.21, 0.54);
            rig.add(capBody);
            const capTop = new THREE.Mesh(
              new THREE.CylinderGeometry(0.098, 0.098, 0.025, 16),
              new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.2 })
            );
            capTop.position.set(cx, 0.335, 0.54);
            rig.add(capTop);
          });
          // 78M05 regulator + yellow 5V jumper
          const reg78 = new THREE.Mesh(
            new THREE.BoxGeometry(0.16, 0.08, 0.14),
            new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45 })
          );
          reg78.position.set(-0.02, 0.13, 0.60);
          rig.add(reg78);
          const jmp5v = new THREE.Mesh(
            new THREE.BoxGeometry(0.09, 0.15, 0.11),
            new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
          );
          jmp5v.position.set(-0.42, 0.16, 0.56);
          rig.add(jmp5v);

          // 3 blue screw terminal blocks with metallic screw heads
          function addMiniTerminal(tx, tz, tw, td, screws, alongZ) {
            const tb = new THREE.Mesh(
              new THREE.BoxGeometry(tw, 0.20, td),
              new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.38 })
            );
            tb.position.set(tx, 0.19, tz);
            rig.add(tb);
            for (let s = 0; s < screws; s++) {
              const scr = new THREE.Mesh(
                new THREE.CylinderGeometry(0.044, 0.044, 0.03, 10),
                new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.18 })
              );
              if (alongZ) {
                scr.position.set(tx, 0.30, tz - (td * 0.28) + (s * td * 0.56) / Math.max(1, screws - 1));
              } else {
                scr.position.set(tx - (tw * 0.31) + (s * tw * 0.62) / Math.max(1, screws - 1), 0.30, tz);
              }
              rig.add(scr);
            }
          }
          addMiniTerminal(-0.56, 0.22, 0.19, 0.44, 2, true);  // Left OUT1-2
          addMiniTerminal(0.56, 0.22, 0.19, 0.44, 2, true);   // Right OUT3-4
          addMiniTerminal(-0.28, 0.77, 0.48, 0.19, 3, false); // Front 12V/GND/5V

          const pwrLed = new THREE.Mesh(
            new THREE.BoxGeometry(0.075, 0.055, 0.075),
            new THREE.MeshBasicMaterial({ color: 0xef4444 })
          );
          pwrLed.position.set(0.42, 0.12, 0.56);
          rig.add(pwrLed);
          // Black 6-pin base + 6 gold header pins
          const hdrBase = new THREE.Mesh(
            new THREE.BoxGeometry(0.56, 0.10, 0.10),
            new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55 })
          );
          hdrBase.position.set(0.285, 0.12, 0.77);
          rig.add(hdrBase);
          for (let hp = 0; hp < 6; hp++) {
            const pin = new THREE.Mesh(
              new THREE.BoxGeometry(0.032, 0.13, 0.032),
              new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.88, roughness: 0.22 })
            );
            pin.position.set(0.06 + hp * 0.09, 0.20, 0.77);
            rig.add(pin);
          }

          // Detailed Arduino Uno R3 (rear-left)
          const uno = new THREE.Mesh(
            new THREE.BoxGeometry(1.32, 0.08, 0.98),
            new THREE.MeshStandardMaterial({ color: 0x0f6d8c, roughness: 0.36 })
          );
          uno.position.set(-0.92, 0.09, -0.82);
          rig.add(uno);
          const usb = new THREE.Mesh(
            new THREE.BoxGeometry(0.30, 0.22, 0.26),
            new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.2 })
          );
          usb.position.set(-1.42, 0.22, -1.0);
          rig.add(usb);
          const dcJack = new THREE.Mesh(
            new THREE.BoxGeometry(0.32, 0.20, 0.22),
            new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55 })
          );
          dcJack.position.set(-1.41, 0.21, -0.58);
          rig.add(dcJack);
          const resetBtn = new THREE.Mesh(
            new THREE.CylinderGeometry(0.048, 0.048, 0.05, 10),
            new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38 })
          );
          resetBtn.position.set(-1.38, 0.16, -1.21);
          rig.add(resetBtn);
          const xtal = new THREE.Mesh(
            new THREE.BoxGeometry(0.20, 0.07, 0.08),
            new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.18 })
          );
          xtal.position.set(-1.14, 0.16, -0.82);
          rig.add(xtal);
          const mcu = new THREE.Mesh(
            new THREE.BoxGeometry(0.62, 0.09, 0.18),
            new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5 })
          );
          mcu.position.set(-0.78, 0.17, -0.68);
          rig.add(mcu);
          const icsp = new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 0.10, 0.18),
            new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.28 })
          );
          icsp.position.set(-0.34, 0.16, -0.82);
          rig.add(icsp);
          const unoLed = new THREE.Mesh(
            new THREE.BoxGeometry(0.07, 0.05, 0.07),
            new THREE.MeshBasicMaterial({ color: 0x22c55e })
          );
          unoLed.position.set(-0.42, 0.15, -1.1);
          rig.add(unoLed);
          const txLed = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, 0.05, 0.06),
            new THREE.MeshBasicMaterial({ color: 0xf59e0b })
          );
          txLed.position.set(-0.56, 0.15, -1.1);
          rig.add(txLed);
          [-1.22, -0.44].forEach((hz) => {
            const hdr = new THREE.Mesh(
              new THREE.BoxGeometry(0.95, 0.11, 0.09),
              new THREE.MeshStandardMaterial({ color: 0x18181b })
            );
            hdr.position.set(-0.82, 0.17, hz);
            rig.add(hdr);
          });

          // 2x 18650 Battery Pack (rear-right) + caps & rocker switch
          const holder = new THREE.Mesh(
            new THREE.BoxGeometry(1.24, 0.16, 0.78),
            new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 })
          );
          holder.position.set(0.96, 0.08, -0.84);
          rig.add(holder);
          [-0.18, 0.18].forEach((bz) => {
            const cell = new THREE.Mesh(
              new THREE.CylinderGeometry(0.15, 0.15, 1.04, 20),
              new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.3, metalness: 0.18 })
            );
            cell.rotation.z = Math.PI / 2;
            cell.position.set(0.96, 0.22, -0.84 + bz);
            rig.add(cell);
            const capPos = new THREE.Mesh(
              new THREE.CylinderGeometry(0.09, 0.09, 0.04, 12),
              new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.18 })
            );
            capPos.rotation.z = Math.PI / 2;
            capPos.position.set(0.42, 0.22, -0.84 + bz);
            rig.add(capPos);
            const capNeg = new THREE.Mesh(
              new THREE.CylinderGeometry(0.075, 0.075, 0.05, 10),
              new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.25 })
            );
            capNeg.rotation.z = Math.PI / 2;
            capNeg.position.set(1.50, 0.22, -0.84 + bz);
            rig.add(capNeg);
          });
          const rockerSw = new THREE.Mesh(
            new THREE.BoxGeometry(0.16, 0.12, 0.14),
            new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
          );
          rockerSw.position.set(1.48, 0.14, -0.40);
          rig.add(rockerSw);

          // Caster support ball underneath rear-center of acrylic plate
          const casterMount = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.18, 0.18, 12),
            new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.3 })
          );
          casterMount.position.set(0, -0.17, -1.05);
          rig.add(casterMount);
          const casterBall = new THREE.Mesh(
            new THREE.SphereGeometry(0.14, 16, 12),
            new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.15 })
          );
          casterBall.position.set(0, -0.32, -1.05);
          rig.add(casterBall);

          // 2 TT Motors + Copper Solder Tabs + Treaded Wheels
          function makeWheelRig(side) {
            const motor = new THREE.Mesh(
              new THREE.BoxGeometry(0.46, 0.32, 0.78),
              new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38 })
            );
            motor.position.set(side * 1.50, 0.10, 0.28);
            rig.add(motor);
            const can = new THREE.Mesh(
              new THREE.CylinderGeometry(0.14, 0.14, 0.32, 14),
              new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.22 })
            );
            can.rotation.x = Math.PI / 2;
            can.position.set(side * 1.50, 0.10, -0.22);
            rig.add(can);
            // Copper solder tabs on inner side of motor
            [-0.08, 0.08].forEach((oz) => {
              const tab = new THREE.Mesh(
                new THREE.BoxGeometry(0.10, 0.03, 0.05),
                new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.28 })
              );
              tab.position.set(side * 1.28, 0.12, 0.22 + oz);
              rig.add(tab);
            });
            // White axle shaft
            const axle = new THREE.Mesh(
              new THREE.CylinderGeometry(0.06, 0.06, 0.34, 10),
              new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
            );
            axle.rotation.z = Math.PI / 2;
            axle.position.set(side * 1.82, 0.10, 0.28);
            rig.add(axle);

            const wGrp = new THREE.Group();
            wGrp.position.set(side * 2.08, 0.10, 0.28);
            const tire = new THREE.Mesh(
              new THREE.CylinderGeometry(0.62, 0.62, 0.32, 24),
              new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.88 })
            );
            tire.rotation.z = Math.PI / 2;
            wGrp.add(tire);
            for (let t = 0; t < 12; t++) {
              const ang = (t / 12) * Math.PI * 2;
              const lug = new THREE.Mesh(
                new THREE.BoxGeometry(0.34, 0.08, 0.12),
                new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.9 })
              );
              lug.position.set(0, Math.cos(ang) * 0.62, Math.sin(ang) * 0.62);
              lug.rotation.x = ang;
              wGrp.add(lug);
            }
            const hub = new THREE.Mesh(
              new THREE.CylinderGeometry(0.34, 0.34, 0.35, 16),
              new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35 })
            );
            hub.rotation.z = Math.PI / 2;
            wGrp.add(hub);
            const spoke1 = new THREE.Mesh(
              new THREE.BoxGeometry(0.38, 0.10, 0.62),
              new THREE.MeshBasicMaterial({ color: 0xfef08a })
            );
            wGrp.add(spoke1);
            const spoke2 = new THREE.Mesh(
              new THREE.BoxGeometry(0.38, 0.62, 0.10),
              new THREE.MeshBasicMaterial({ color: 0xfef08a })
            );
            wGrp.add(spoke2);
            const hubBolt = new THREE.Mesh(
              new THREE.CylinderGeometry(0.08, 0.08, 0.40, 12),
              new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 })
            );
            hubBolt.rotation.z = Math.PI / 2;
            wGrp.add(hubBolt);
            rig.add(wGrp);
            return wGrp;
          }
          const wheelL = makeWheelRig(-1);
          const wheelR = makeWheelRig(1);

          // Bold 3D Direction Arrows beside each wheel
          function makeDirArrow(side) {
            const aGrp = new THREE.Group();
            aGrp.position.set(side * 2.66, 0.24, 0.28);
            const mat = new THREE.MeshBasicMaterial({ color: 0x16a34a });
            const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.05, 14), mat);
            shaft.rotation.x = Math.PI / 2;
            aGrp.add(shaft);
            const cone = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.56, 16), mat);
            cone.rotation.x = Math.PI / 2;
            cone.position.z = 0.74;
            aGrp.add(cone);
            rig.add(aGrp);
            return { grp: aGrp, mat };
          }
          const arrowL = makeDirArrow(-1);
          const arrowR = makeDirArrow(1);

          function addTube(pts, col, r = 0.025) {
            const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
            rig.add(
              new THREE.Mesh(
                new THREE.TubeGeometry(curve, 18, r, 6, false),
                new THREE.MeshBasicMaterial({ color: col })
              )
            );
          }
          // 2 battery power wires (Red +7.4V, Black GND) -> L298N power terminal
          addTube([[0.42, 0.22, -0.66], [0.76, 0.56, 0.10], [-0.43, 0.30, 0.77]], 0xdc2626, 0.032);
          addTube([[1.50, 0.22, -1.02], [0.95, 0.62, 0.28], [-0.28, 0.30, 0.77]], 0x18181b, 0.032);
          // 2 logic power wires (Red +5V, Black GND) L298N -> Arduino Uno
          addTube([[-0.13, 0.30, 0.77], [-0.72, 0.44, 0.20], [-0.95, 0.22, -0.44]], 0xdc2626, 0.024);
          addTube([[-0.28, 0.30, 0.77], [-0.82, 0.40, 0.12], [-0.84, 0.22, -0.44]], 0x18181b, 0.024);
          // All 6 logic wires Uno -> L298N (ENA, IN1, IN2, IN3, IN4, ENB)
          addTube([[-1.04, 0.20, -1.22], [-0.70, 0.42, 0.05], [0.06, 0.26, 0.77]], 0xf97316); // ENA
          addTube([[-0.92, 0.20, -1.22], [-0.52, 0.46, 0.08], [0.15, 0.26, 0.77]], 0x06b6d4); // IN1
          addTube([[-0.80, 0.20, -1.22], [-0.36, 0.49, 0.12], [0.24, 0.26, 0.77]], 0x38bdf8); // IN2
          addTube([[-0.68, 0.20, -1.22], [-0.18, 0.52, 0.16], [0.33, 0.26, 0.77]], 0xa855f7); // IN3
          addTube([[-0.56, 0.20, -1.22], [0.02, 0.50, 0.19], [0.42, 0.26, 0.77]], 0xec4899);  // IN4
          addTube([[-0.44, 0.20, -1.22], [0.22, 0.47, 0.22], [0.51, 0.26, 0.77]], 0x22c55e);  // ENB
          // 2 motor wires per side (OUT1/OUT2 -> Left TT Motor, OUT3/OUT4 -> Right TT Motor)
          addTube([[-0.56, 0.30, 0.10], [-0.94, 0.30, 0.11], [-1.28, 0.13, 0.14]], 0xfacc15); // OUT1
          addTube([[-0.56, 0.30, 0.34], [-0.94, 0.26, 0.33], [-1.28, 0.13, 0.30]], 0xf59e0b); // OUT2
          addTube([[0.56, 0.30, 0.10], [0.94, 0.30, 0.11], [1.28, 0.13, 0.14]], 0x34d399);    // OUT3
          addTube([[0.56, 0.30, 0.34], [0.94, 0.26, 0.33], [1.28, 0.13, 0.30]], 0x10b981);    // OUT4

          let camYaw = 0.28;
          let dragging = false;
          let lastX = 0;
          miniRenderer.domElement.addEventListener("pointerdown", (e) => {
            dragging = true;
            lastX = e.clientX;
          });
          window.addEventListener("pointerup", () => {
            dragging = false;
          });
          window.addEventListener("pointermove", (e) => {
            if (!dragging) return;
            camYaw -= (e.clientX - lastX) * 0.012;
            lastX = e.clientX;
          });

          let prevT = performance.now() * 0.001;
          function tickMini() {
            rafMini = requestAnimationFrame(tickMini);
            const now = performance.now() * 0.001;
            const dt = Math.min(0.05, now - prevT);
            prevT = now;

            const dirL = getMotorDir(state.IN1, state.IN2, state.ENA);
            const dirR = getMotorDir(state.IN3, state.IN4, state.ENB);
            wheelL.rotation.x += dirL * (state.ENA / 255) * 6.5 * dt;
            wheelR.rotation.x += dirR * (state.ENB / 255) * 6.5 * dt;

            const pulse = Math.sin(now * 6) * 0.12;
            if (dirL === 0) arrowL.grp.visible = false;
            else {
              arrowL.grp.visible = true;
              arrowL.grp.rotation.y = dirL > 0 ? 0 : Math.PI;
              arrowL.mat.color.setHex(dirL > 0 ? 0x16a34a : 0xdc2626);
              arrowL.grp.position.z = 0.28 + dirL * pulse;
            }
            if (dirR === 0) arrowR.grp.visible = false;
            else {
              arrowR.grp.visible = true;
              arrowR.grp.rotation.y = dirR > 0 ? 0 : Math.PI;
              arrowR.mat.color.setHex(dirR > 0 ? 0x16a34a : 0xdc2626);
              arrowR.grp.position.z = 0.28 + dirR * pulse;
            }

            syncMiniSize();
            miniCam.position.set(Math.sin(camYaw) * 6.6, 4.4, Math.cos(camYaw) * 6.6);
            miniCam.lookAt(0, 0.12, 0.08);
            miniRenderer.render(miniScene, miniCam);
          }
          tickMini();
        } catch (_err) {
          stageEl.innerHTML = `<div style="padding:18px;color:#fca5a5;font-size:12px;">Không thể khởi tạo 3D WebGL cho mô hình cầu H.</div>`;
        }
      }

      lessonWidgetCleanup = () => {
        if (rafMini) cancelAnimationFrame(rafMini);
        if (miniRenderer) {
          miniRenderer.dispose();
          miniRenderer = null;
        }
      };
    } else if (widgetType === "power") {
      const p = { batt: true, jmp: true, gnd: true };
      container.innerHTML = `
        <div class="lm-widget-title"><span>Kiểm tra nhanh công tắc nguồn & Mass</span></div>
        <div class="power-switches">
          <button type="button" class="pin-toggle is-high" data-pw="batt">Pin 18650 (7.4V): <span>BẬT</span></button>
          <button type="button" class="pin-toggle is-high" data-pw="jmp">Jumper 5V (78M05): <span>GẮN</span></button>
          <button type="button" class="pin-toggle is-high" data-pw="gnd">Dây GND chung: <span>ĐÃ NỐI</span></button>
        </div>
        <div id="lm-pw-msg"></div>
      `;
      function upd() {
        container.querySelectorAll("[data-pw]").forEach((b) => {
          const k = b.dataset.pw;
          b.classList.toggle("is-high", p[k]);
          if (k === "batt") b.querySelector("span").textContent = p.batt ? "BẬT" : "TẮT";
          if (k === "jmp") b.querySelector("span").textContent = p.jmp ? "GẮN" : "THÁO";
          if (k === "gnd") b.querySelector("span").textContent = p.gnd ? "ĐÃ NỐI" : "NGẮT";
        });
        const m = container.querySelector("#lm-pw-msg");
        if (!p.batt) m.innerHTML = `<div class="status-alert is-warn">Pin TẮT: Cả xe mất nguồn chính.</div>`;
        else if (!p.gnd) m.innerHTML = `<div class="status-alert is-danger">Mất GND chung → Motor giật loạn / đứng im!</div>`;
        else if (!p.jmp) m.innerHTML = `<div class="status-alert is-warn">Tháo Jumper 5V → Ngõ 5V ngắt, phải nuôi Uno riêng.</div>`;
        else m.innerHTML = `<div class="status-alert is-ok">Mạch chuẩn: 7.4V → L298N → 5V → Uno & 3× HC-SR04.</div>`;
      }
      container.querySelectorAll("[data-pw]").forEach((b) => {
        b.addEventListener("click", () => {
          p[b.dataset.pw] = !p[b.dataset.pw];
          upd();
        });
      });
      upd();
    } else if (widgetType === "diff_drive") {
      let vL = 180;
      let vR = 180;
      container.innerHTML = `
        <div class="lm-widget-title">
          <span>Mô phỏng Lái vi sai 2 bánh</span>
          <strong id="lm-dd-mode">Đi thẳng</strong>
        </div>
        <div class="sim-control-row">
          <label for="lm-dd-vl">PWM Bánh Trái (<code>vL</code>): <strong id="lm-dd-vl-txt">+180 (Tiến)</strong></label>
          <input id="lm-dd-vl" type="range" min="-255" max="255" step="5" value="180" />
        </div>
        <div class="sim-control-row">
          <label for="lm-dd-vr">PWM Bánh Phải (<code>vR</code>): <strong id="lm-dd-vr-txt">+180 (Tiến)</strong></label>
          <input id="lm-dd-vr" type="range" min="-255" max="255" step="5" value="180" />
        </div>
        <div class="chip-row">
          <button type="button" class="sig-mini-btn" data-ddpreset="180,180">▲ Thẳng</button>
          <button type="button" class="sig-mini-btn" data-ddpreset="80,190">↰ Cua Trái</button>
          <button type="button" class="sig-mini-btn" data-ddpreset="190,80">↱ Cua Phải</button>
          <button type="button" class="sig-mini-btn" data-ddpreset="-160,160">↺ Xoay Trái</button>
          <button type="button" class="sig-mini-btn" data-ddpreset="160,-160">↻ Xoay Phải</button>
        </div>
        <svg id="lm-diff-svg" viewBox="0 0 380 176" class="diff-svg" aria-label="Mô phỏng lái vi sai 2 bánh"></svg>
        <div class="bb-status-line" id="lm-dd-code"></div>
      `;
      const slL = container.querySelector("#lm-dd-vl");
      const slR = container.querySelector("#lm-dd-vr");
      const txtL = container.querySelector("#lm-dd-vl-txt");
      const txtR = container.querySelector("#lm-dd-vr-txt");
      const modeEl = container.querySelector("#lm-dd-mode");
      const svgEl = container.querySelector("#lm-diff-svg");
      const codeEl = container.querySelector("#lm-dd-code");

      function renderDiff() {
        const fmt = (v) => (v > 0 ? `+${v} (Tiến)` : v < 0 ? `${v} (Lùi)` : "0 (Dừng)");
        txtL.textContent = fmt(vL);
        txtR.textContent = fmt(vR);
        slL.value = String(vL);
        slR.value = String(vR);

        const diff = vR - vL; // >0 turns left, <0 turns right
        const avg = (vL + vR) / 2;
        let label = "Dừng";
        if (Math.abs(vL) < 5 && Math.abs(vR) < 5) label = "Dừng yên";
        else if (Math.abs(diff) <= 10) label = avg > 0 ? "Đi thẳng Tiến" : "Đi thẳng Lùi";
        else if (Math.abs(avg) <= 20) label = diff > 0 ? "Xoay tại chỗ Trái" : "Xoay tại chỗ Phải";
        else label = diff > 0 ? (avg > 0 ? "Cua mềm sang Trái" : "Lùi cua Trái") : (avg > 0 ? "Cua mềm sang Phải" : "Lùi cua Phải");
        modeEl.textContent = label;

        const cx = 190;
        const cy = 104;
        const arrowLen = (v) => (v / 255) * 44;
        const lLen = arrowLen(vL);
        const rLen = arrowLen(vR);
        const lCol = vL >= 0 ? "#4ade80" : "#f87171";
        const rCol = vR >= 0 ? "#4ade80" : "#f87171";

        let pathSvg = "";
        if (Math.abs(vL) < 5 && Math.abs(vR) < 5) {
          pathSvg = `<text x="190" y="34" fill="#a8a29e" font-size="10" text-anchor="middle">2 bánh đứng yên</text>`;
        } else if (Math.abs(diff) <= 10) {
          const yEnd = avg > 0 ? 22 : 162;
          pathSvg = `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${yEnd}" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#arw-dd)"/>`;
        } else if (Math.abs(avg) <= 20) {
          const dir = diff > 0 ? "↺" : "↻";
          pathSvg = `
            <circle cx="${cx}" cy="${cy}" r="52" fill="none" stroke="#facc15" stroke-width="2" stroke-dasharray="5 4"/>
            <text x="${cx}" y="38" fill="#fde047" font-size="11" font-weight="800" text-anchor="middle">Tâm quay ở giữa xe (${dir})</text>
          `;
        } else {
          const bend = Math.max(-95, Math.min(95, -(diff / 255) * 115));
          const yEnd = avg > 0 ? 24 : 160;
          pathSvg = `<path d="M ${cx} ${cy} Q ${cx} ${(cy + yEnd) / 2} ${cx + bend} ${yEnd}" fill="none" stroke="#38bdf8" stroke-width="2.6" stroke-dasharray="5 4" marker-end="url(#arw-dd)"/>`;
        }

        const drawVec = (x, len, col) => {
          if (Math.abs(len) < 3) return "";
          return `<line x1="${x}" y1="${cy}" x2="${x}" y2="${cy - len}" stroke="${col}" stroke-width="4" stroke-linecap="round"/>
                  <circle cx="${x}" cy="${cy - len}" r="3.8" fill="${col}"/>`;
        };

        svgEl.innerHTML = `
          <defs>
            <marker id="arw-dd" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
              <path d="M0,0 L7,3.5 L0,7 z" fill="#38bdf8"/>
            </marker>
          </defs>
          ${pathSvg}
          <!-- Khung xe nhìn từ trên xuống -->
          <rect x="${cx - 34}" y="${cy - 36}" width="68" height="72" rx="12" fill="#2c2522" stroke="#cbd5e1" stroke-width="1.6"/>
          <circle cx="${cx}" cy="${cy - 26}" r="5" fill="#94a3b8"/>
          <text x="${cx}" y="${cy - 9}" fill="#e2e8f0" font-size="7.5" font-weight="700" text-anchor="middle">MŨI XE</text>
          <!-- 2 bánh xe -->
          <rect x="${cx - 48}" y="${cy - 18}" width="12" height="36" rx="4" fill="#18181b" stroke="#facc15" stroke-width="1.3"/>
          <rect x="${cx + 36}" y="${cy - 18}" width="12" height="36" rx="4" fill="#18181b" stroke="#facc15" stroke-width="1.3"/>
          ${drawVec(cx - 58, lLen, lCol)}
          ${drawVec(cx + 58, rLen, rCol)}
          <text x="${cx - 72}" y="${cy + 4}" fill="${lCol}" font-size="8.5" font-weight="700" text-anchor="end">vL=${vL}</text>
          <text x="${cx + 72}" y="${cy + 4}" fill="${rCol}" font-size="8.5" font-weight="700" text-anchor="start">vR=${vR}</text>
        `;

        const in1 = vL >= 0 ? 1 : 0;
        const in2 = vL >= 0 ? 0 : 1;
        const in3 = vR >= 0 ? 1 : 0;
        const in4 = vR >= 0 ? 0 : 1;
        codeEl.textContent = `ENA=${Math.abs(vL)} (IN1=${in1},IN2=${in2}) | ENB=${Math.abs(vR)} (IN3=${in3},IN4=${in4})`;
      }

      slL.addEventListener("input", (e) => { vL = Number(e.target.value); renderDiff(); });
      slR.addEventListener("input", (e) => { vR = Number(e.target.value); renderDiff(); });
      container.querySelectorAll("[data-ddpreset]").forEach((b) => {
        b.addEventListener("click", () => {
          const [pl, pr] = b.dataset.ddpreset.split(",").map(Number);
          vL = pl;
          vR = pr;
          renderDiff();
        });
      });
      renderDiff();
    } else if (widgetType === "power_drop") {
      let vBat = 7.8;
      let underLoad = false;
      container.innerHTML = `
        <div class="lm-widget-title">
          <span>Mô phỏng Sụt áp thực tế qua L298N</span>
          <strong id="lm-pd-badge">Ổn định</strong>
        </div>
        <div class="sim-control-row">
          <label for="lm-pd-vbat">Điện áp Pin 2S 18650: <strong id="lm-pd-vbat-txt">7.8 V</strong></label>
          <input id="lm-pd-vbat" type="range" min="5.6" max="8.4" step="0.1" value="7.8" />
        </div>
        <div class="pdrop-load-row">
          <button type="button" class="pdrop-load-btn is-active" data-pdload="0">Nhấc bánh (Không tải)</button>
          <button type="button" class="pdrop-load-btn" data-pdload="1">Đặt xuống sàn (Có tải)</button>
        </div>
        <svg id="lm-pd-svg" viewBox="0 0 380 120" class="pdrop-svg" aria-label="Sơ đồ sụt áp L298N"></svg>
        <div id="lm-pd-msg"></div>
      `;
      const slV = container.querySelector("#lm-pd-vbat");
      const txtV = container.querySelector("#lm-pd-vbat-txt");
      const badge = container.querySelector("#lm-pd-badge");
      const svgEl = container.querySelector("#lm-pd-svg");
      const msgEl = container.querySelector("#lm-pd-msg");
      const loadBtns = Array.from(container.querySelectorAll("[data-pdload]"));

      function renderDrop() {
        txtV.textContent = `${vBat.toFixed(1)} V`;
        const sag = underLoad ? 0.6 : 0.0;
        const vIn = Math.max(4.5, vBat - sag);
        const l298Drop = underLoad ? 2.1 : 1.8;
        const vMotor = Math.max(0, vIn - l298Drop);
        const vUno = vIn >= 6.8 ? 5.0 : Math.max(3.6, vIn - 1.8);
        const motorCol = vMotor >= 4.8 ? "#4ade80" : vMotor >= 3.8 ? "#facc15" : "#f87171";
        const unoCol = vUno >= 4.8 ? "#4ade80" : "#f87171";

        loadBtns.forEach((b) => b.classList.toggle("is-active", (b.dataset.pdload === "1") === underLoad));
        svgEl.innerHTML = `
          <defs><marker id="arw-pd" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#f3b98f"/></marker></defs>
          <rect x="8" y="28" width="84" height="62" rx="8" fill="#312724" stroke="#ef4444" stroke-width="1.5"/>
          <text x="50" y="52" fill="#fca5a5" font-size="9.5" font-weight="800" text-anchor="middle">Pin 2S</text>
          <text x="50" y="72" fill="#ffffff" font-size="13" font-weight="800" text-anchor="middle">${vIn.toFixed(1)} V</text>
          <line x1="92" y1="59" x2="118" y2="59" stroke="#f3b98f" stroke-width="1.8" marker-end="url(#arw-pd)"/>
          <rect x="120" y="22" width="114" height="74" rx="8" fill="#3f1e1e" stroke="#f87171" stroke-width="1.5"/>
          <text x="177" y="45" fill="#fecaca" font-size="9.5" font-weight="800" text-anchor="middle">Cầu H L298N</text>
          <text x="177" y="64" fill="#fde047" font-size="10.5" font-weight="700" text-anchor="middle">−${l298Drop.toFixed(1)} V sụt áp</text>
          <text x="177" y="81" fill="#cbd5e1" font-size="8.2" text-anchor="middle">${underLoad ? "Chịu tải sàn (kéo dòng lớn)" : "Chạy không tải"}</text>
          <line x1="234" y1="44" x2="262" y2="36" stroke="#f3b98f" stroke-width="1.7" marker-end="url(#arw-pd)"/>
          <line x1="234" y1="74" x2="262" y2="82" stroke="#f3b98f" stroke-width="1.7" marker-end="url(#arw-pd)"/>
          <rect x="264" y="14" width="108" height="42" rx="7" fill="#1e2b22" stroke="${motorCol}" stroke-width="1.5"/>
          <text x="318" y="31" fill="#cbd5e1" font-size="8.6" font-weight="700" text-anchor="middle">Áp tới Motor TT</text>
          <text x="318" y="47" fill="${motorCol}" font-size="12" font-weight="800" text-anchor="middle">${vMotor.toFixed(1)} V</text>
          <rect x="264" y="64" width="108" height="42" rx="7" fill="#1e2731" stroke="${unoCol}" stroke-width="1.5"/>
          <text x="318" y="81" fill="#cbd5e1" font-size="8.6" font-weight="700" text-anchor="middle">78M05 nuôi Uno</text>
          <text x="318" y="97" fill="${unoCol}" font-size="12" font-weight="800" text-anchor="middle">${vUno.toFixed(1)} V</text>
        `;

        if (vUno < 4.7) {
          badge.textContent = "Nguy cơ reset Uno!";
          msgEl.innerHTML = `<div class="status-alert is-danger">Pin quá yếu! Áp vào tụt còn ${vIn.toFixed(1)}V → 78M05 không giữ nổi 5V, Uno dễ tự reset và xe đứng im.</div>`;
        } else if (vMotor < 4.5) {
          badge.textContent = "Xe chạy yếu";
          msgEl.innerHTML = `<div class="status-alert is-warn">Motor chỉ nhận ${vMotor.toFixed(1)}V (sau sụt áp L298N). Nhấc bánh có thể quay, nhưng đặt xuống sàn dễ kẹt hoặc rẽ thiếu lực!</div>`;
        } else {
          badge.textContent = "Đủ khỏe";
          msgEl.innerHTML = `<div class="status-alert is-ok">Tốt: Motor nhận ${vMotor.toFixed(1)}V khỏe và 78M05 giữ chuẩn 5.0V cho Uno &amp; 3× HC-SR04.</div>`;
        }
      }

      slV.addEventListener("input", (e) => { vBat = Number(e.target.value); renderDrop(); });
      loadBtns.forEach((b) => b.addEventListener("click", () => { underLoad = b.dataset.pdload === "1"; renderDrop(); }));
      renderDrop();
    } else if (widgetType === "maze") {
      let dL = 12;
      let dF = 40;
      let dR = 14;
      container.innerHTML = `
        <div class="lm-widget-title"><span>Thử điều kiện rẽ Bám tường Trái</span></div>
        <div class="sim-control-row"><label>Trái: <strong id="lm-mz-l">12 cm</strong></label><input id="lm-mz-sl-l" type="range" min="4" max="50" value="12" /></div>
        <div class="sim-control-row"><label>Trước: <strong id="lm-mz-f">40 cm</strong></label><input id="lm-mz-sl-f" type="range" min="4" max="50" value="40" /></div>
        <div class="sim-control-row"><label>Phải: <strong id="lm-mz-r">14 cm</strong></label><input id="lm-mz-sl-r" type="range" min="4" max="50" value="14" /></div>
        <div class="status-alert is-ok" id="lm-mz-out"></div>
      `;
      function upd() {
        container.querySelector("#lm-mz-l").textContent = `${dL} cm`;
        container.querySelector("#lm-mz-f").textContent = `${dF} cm`;
        container.querySelector("#lm-mz-r").textContent = `${dR} cm`;
        const out = container.querySelector("#lm-mz-out");
        if (dL > 28) out.textContent = "Nhánh 1: trai > 28 cm → RẼ TRÁI bám góc mở!";
        else if (dF < 15) out.textContent = dR > 28 ? "Nhánh 2: truoc < 15 cm & phải trống → RẼ PHẢI 90°" : "Nhánh 2b: Kín 3 phía → QUAY ĐẦU 180°";
        else if (dL < 9) out.textContent = "Nhánh 3: Hơi sát tường trái (<9 cm) → Dạt phải nhẹ";
        else if (dL > 15) out.textContent = "Nhánh 3: Hơi xa tường trái (>15 cm) → Ép trái nhẹ";
        else out.textContent = "Nhánh 3: Đẹp giữa hành lang → ĐI THẲNG!";
      }
      container.querySelector("#lm-mz-sl-l").addEventListener("input", (e) => { dL = Number(e.target.value); upd(); });
      container.querySelector("#lm-mz-sl-f").addEventListener("input", (e) => { dF = Number(e.target.value); upd(); });
      container.querySelector("#lm-mz-sl-r").addEventListener("input", (e) => { dR = Number(e.target.value); upd(); });
      upd();
    }
  }

  function renderLessonDiagram(kind) {
    if (!kind) return "";
    const specs = {
      arduino_flow: {
        cap: "Sơ đồ luồng chạy 4 phần của chương trình Arduino",
        svg: `<svg viewBox="0 0 380 148" aria-label="Sơ đồ cấu trúc Arduino">
          <defs><marker id="arw-a" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 z" fill="#f3b98f"/></marker></defs>
          <rect x="8" y="18" width="82" height="54" rx="8" fill="#312724" stroke="#38bdf8" stroke-width="1.5"/>
          <text x="49" y="38" fill="#7dd3fc" font-size="10.5" font-weight="800" text-anchor="middle">1. Khai báo</text>
          <text x="49" y="54" fill="#cbd5e1" font-size="8.8" text-anchor="middle">const int / biến</text>
          <line x1="90" y1="45" x2="105" y2="45" stroke="#f3b98f" stroke-width="1.8" marker-end="url(#arw-a)"/>
          <rect x="107" y="18" width="90" height="54" rx="8" fill="#312724" stroke="#4ade80" stroke-width="1.5"/>
          <text x="152" y="38" fill="#86efac" font-size="10.5" font-weight="800" text-anchor="middle">2. setup()</text>
          <text x="152" y="54" fill="#cbd5e1" font-size="8.8" text-anchor="middle">Chạy đúng 1 lần</text>
          <line x1="197" y1="45" x2="212" y2="45" stroke="#f3b98f" stroke-width="1.8" marker-end="url(#arw-a)"/>
          <rect x="214" y="18" width="156" height="54" rx="8" fill="#3f271e" stroke="#f97316" stroke-width="1.7"/>
          <text x="292" y="38" fill="#fdba74" font-size="10.5" font-weight="800" text-anchor="middle">3. loop() ↻ Vô tận</text>
          <text x="292" y="54" fill="#f3e9e1" font-size="8.8" text-anchor="middle">Sense → Process → React</text>
          <path d="M 358 72 L 358 84 L 226 84 L 226 73" fill="none" stroke="#f97316" stroke-width="1.4" stroke-dasharray="3 2" marker-end="url(#arw-a)"/>
          <rect x="96" y="96" width="190" height="40" rx="8" fill="#2d2633" stroke="#a855f7" stroke-width="1.5"/>
          <text x="191" y="114" fill="#d8b4fe" font-size="10" font-weight="800" text-anchor="middle">4. Hàm con tự viết (Function)</text>
          <text x="191" y="127" fill="#cbd5e1" font-size="8.5" text-anchor="middle">readDistanceCm() · motorLeft() · diThang()</text>
          <path d="M 286 96 L 286 73" fill="none" stroke="#c084fc" stroke-width="1.4" marker-end="url(#arw-a)"/>
        </svg>`
      },
      ide_upload: {
        cap: "Quy trình 4 bước biên dịch & nạp code xuống Uno R3",
        svg: `<svg viewBox="0 0 380 112" aria-label="Quy trình nạp code IDE">
          <defs><marker id="arw-i" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 z" fill="#f3b98f"/></marker></defs>
          <rect x="6" y="22" width="82" height="62" rx="8" fill="#312724" stroke="#facc15" stroke-width="1.4"/>
          <text x="47" y="46" fill="#fde047" font-size="10" font-weight="800" text-anchor="middle">1. Driver</text>
          <text x="47" y="63" fill="#e2e8f0" font-size="8.8" text-anchor="middle">Cài CH340</text>
          <line x1="88" y1="53" x2="100" y2="53" stroke="#f3b98f" stroke-width="1.8" marker-end="url(#arw-i)"/>
          <rect x="102" y="22" width="82" height="62" rx="8" fill="#312724" stroke="#38bdf8" stroke-width="1.4"/>
          <text x="143" y="46" fill="#7dd3fc" font-size="10" font-weight="800" text-anchor="middle">2. Chọn cổng</text>
          <text x="143" y="63" fill="#e2e8f0" font-size="8.8" text-anchor="middle">Uno + COM</text>
          <line x1="184" y1="53" x2="196" y2="53" stroke="#f3b98f" stroke-width="1.8" marker-end="url(#arw-i)"/>
          <rect x="198" y="22" width="82" height="62" rx="8" fill="#312724" stroke="#4ade80" stroke-width="1.4"/>
          <text x="239" y="46" fill="#86efac" font-size="10" font-weight="800" text-anchor="middle">3. Verify ✓</text>
          <text x="239" y="63" fill="#e2e8f0" font-size="8.8" text-anchor="middle">Ctrl + R</text>
          <line x1="280" y1="53" x2="292" y2="53" stroke="#f3b98f" stroke-width="1.8" marker-end="url(#arw-i)"/>
          <rect x="294" y="22" width="80" height="62" rx="8" fill="#3f271e" stroke="#f97316" stroke-width="1.6"/>
          <text x="334" y="46" fill="#fdba74" font-size="10" font-weight="800" text-anchor="middle">4. Upload ➔</text>
          <text x="334" y="63" fill="#e2e8f0" font-size="8.8" text-anchor="middle">Ctrl + U</text>
        </svg>`
      },
      uno_arch: {
        cap: "Kiến trúc khối bên trong Arduino Uno R3",
        svg: `<svg viewBox="0 0 380 132" aria-label="Kiến trúc Arduino Uno">
          <defs>
            <marker id="arw-u" markerWidth="6.5" markerHeight="6.5" refX="5.8" refY="3.25" orient="auto"><path d="M0,0 L6.5,3.25 L0,6.5 z" fill="#f3b98f"/></marker>
            <marker id="arw-u-start" markerWidth="6.5" markerHeight="6.5" refX="0.7" refY="3.25" orient="auto"><path d="M6.5,0 L0,3.25 L6.5,6.5 z" fill="#f3b98f"/></marker>
          </defs>
          <rect x="8" y="18" width="90" height="42" rx="7" fill="#312724" stroke="#ef4444" stroke-width="1.4"/>
          <text x="53" y="36" fill="#fca5a5" font-size="9.5" font-weight="800" text-anchor="middle">VIN / Jack DC</text>
          <text x="53" y="50" fill="#cbd5e1" font-size="8.5" text-anchor="middle">7–12V (Pin)</text>
          <rect x="8" y="72" width="90" height="42" rx="7" fill="#312724" stroke="#38bdf8" stroke-width="1.4"/>
          <text x="53" y="90" fill="#7dd3fc" font-size="9.5" font-weight="800" text-anchor="middle">USB-B + CH340</text>
          <text x="53" y="104" fill="#cbd5e1" font-size="8.5" text-anchor="middle">Nạp code &amp; Serial</text>
          <line x1="98" y1="39" x2="122" y2="55" stroke="#f3b98f" stroke-width="1.5" marker-end="url(#arw-u)"/>
          <line x1="100" y1="92" x2="122" y2="76" stroke="#f3b98f" stroke-width="1.5" marker-start="url(#arw-u-start)" marker-end="url(#arw-u)"/>
          <rect x="124" y="34" width="112" height="62" rx="9" fill="#1e3a4c" stroke="#38bdf8" stroke-width="1.7"/>
          <text x="180" y="56" fill="#e0f2fe" font-size="10.5" font-weight="800" text-anchor="middle">ATmega328P</text>
          <text x="180" y="72" fill="#bae6fd" font-size="8.6" text-anchor="middle">16 MHz · 32 KB Flash</text>
          <text x="180" y="85" fill="#93c5fd" font-size="8.2" text-anchor="middle">Ổn áp 5V / 3.3V</text>
          <line x1="238" y1="45" x2="262" y2="30" stroke="#f3b98f" stroke-width="1.5" marker-start="url(#arw-u-start)" marker-end="url(#arw-u)"/>
          <line x1="236" y1="65" x2="262" y2="65" stroke="#f3b98f" stroke-width="1.5" marker-end="url(#arw-u)"/>
          <line x1="264" y1="102" x2="238" y2="85" stroke="#f3b98f" stroke-width="1.5" marker-end="url(#arw-u)"/>
          <rect x="264" y="14" width="108" height="28" rx="6" fill="#312724" stroke="#4ade80" stroke-width="1.3"/>
          <text x="318" y="32" fill="#86efac" font-size="9" font-weight="700" text-anchor="middle">Digital D0–D13</text>
          <rect x="264" y="51" width="108" height="28" rx="6" fill="#312724" stroke="#f97316" stroke-width="1.3"/>
          <text x="318" y="69" fill="#fdba74" font-size="9" font-weight="700" text-anchor="middle">PWM (~) 3,5,6,9,10,11</text>
          <rect x="264" y="88" width="108" height="28" rx="6" fill="#312724" stroke="#38bdf8" stroke-width="1.3"/>
          <text x="318" y="106" fill="#7dd3fc" font-size="9" font-weight="700" text-anchor="middle">Analog In A0–A5</text>
        </svg>`
      },
      pulsein_timing: {
        cap: "Giản đồ xung kích Trig & đo độ rộng Echo bằng pulseIn()",
        svg: `<svg viewBox="0 0 380 140" aria-label="Giản đồ xung pulseIn">
          <text x="10" y="34" fill="#fdba74" font-size="9.5" font-weight="800">TRIG</text>
          <path d="M 52 38 L 76 38 L 76 16 L 96 16 L 96 38 L 366 38" fill="none" stroke="#f97316" stroke-width="2.2"/>
          <text x="86" y="11" fill="#fed7aa" font-size="8.2" font-weight="700" text-anchor="middle">10 µs</text>
          <text x="10" y="72" fill="#7dd3fc" font-size="9.5" font-weight="800">40kHz</text>
          <path d="M 104 72 L 108 58 L 112 72 L 116 58 L 120 72 L 124 58 L 128 72 L 132 58 L 136 72 L 140 58 L 144 72" fill="none" stroke="#38bdf8" stroke-width="1.8"/>
          <text x="126" y="84" fill="#93c5fd" font-size="7.8" text-anchor="middle">8 xung</text>
          <text x="10" y="114" fill="#86efac" font-size="9.5" font-weight="800">ECHO</text>
          <path d="M 52 118 L 152 118 L 152 94 L 272 94 L 272 118 L 366 118" fill="none" stroke="#4ade80" stroke-width="2.4"/>
          <text x="212" y="108" fill="#bbf7d0" font-size="8.5" font-weight="700" text-anchor="middle">pulseIn() đo (µs)</text>
          <line x1="272" y1="88" x2="362" y2="88" stroke="#f59e0b" stroke-width="1.4" stroke-dasharray="3 3"/>
          <text x="317" y="83" fill="#fcd34d" font-size="7.8" text-anchor="middle">Timeout 38 ms → 0</text>
          <text x="212" y="133" fill="#e2e8f0" font-size="8.5" text-anchor="middle">d = (duration × 0.0343) / 2   |   nếu 0 → trả 400 cm</text>
        </svg>`
      },
      power_tree: {
        cap: "Sơ đồ phân phối nguồn & đường Mass chung (GND)",
        svg: `<svg viewBox="0 0 380 128" aria-label="Sơ đồ nguồn 2 tầng">
          <defs><marker id="arw-p" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 z" fill="#fca5a5"/></marker></defs>
          <rect x="8" y="20" width="84" height="50" rx="8" fill="#312724" stroke="#ef4444" stroke-width="1.5"/>
          <text x="50" y="40" fill="#fca5a5" font-size="9.5" font-weight="800" text-anchor="middle">2× 18650</text>
          <text x="50" y="55" fill="#e2e8f0" font-size="8.5" text-anchor="middle">7.4V – 8.4V</text>
          <line x1="92" y1="45" x2="108" y2="45" stroke="#ef4444" stroke-width="1.8" marker-end="url(#arw-p)"/>
          <rect x="110" y="20" width="76" height="50" rx="8" fill="#312724" stroke="#facc15" stroke-width="1.4"/>
          <text x="148" y="40" fill="#fde047" font-size="9.5" font-weight="800" text-anchor="middle">Công tắc</text>
          <text x="148" y="55" fill="#cbd5e1" font-size="8.5" text-anchor="middle">Bật / Tắt</text>
          <line x1="186" y1="45" x2="202" y2="45" stroke="#ef4444" stroke-width="1.8" marker-end="url(#arw-p)"/>
          <rect x="204" y="14" width="84" height="62" rx="8" fill="#3f1e1e" stroke="#f87171" stroke-width="1.5"/>
          <text x="246" y="34" fill="#fecaca" font-size="9.5" font-weight="800" text-anchor="middle">L298N</text>
          <text x="246" y="48" fill="#cbd5e1" font-size="8.2" text-anchor="middle">Cọc 12V → Motor</text>
          <text x="246" y="62" fill="#86efac" font-size="8.2" text-anchor="middle">78M05 → 5V</text>
          <line x1="288" y1="45" x2="302" y2="45" stroke="#4ade80" stroke-width="1.8" marker-end="url(#arw-p)"/>
          <rect x="304" y="18" width="68" height="54" rx="8" fill="#1e3a4c" stroke="#38bdf8" stroke-width="1.4"/>
          <text x="338" y="39" fill="#e0f2fe" font-size="9" font-weight="800" text-anchor="middle">Uno + 3×</text>
          <text x="338" y="54" fill="#bae6fd" font-size="8.2" text-anchor="middle">HC-SR04</text>
          <rect x="8" y="88" width="364" height="28" rx="6" fill="#18181b" stroke="#64748b" stroke-width="1.3"/>
          <text x="190" y="106" fill="#e2e8f0" font-size="9.2" font-weight="700" text-anchor="middle">ĐƯỜNG MASS CHUNG (GND 0V): Pin (−) = L298N GND = Uno GND</text>
        </svg>`
      },
      chassis_layers: {
        cap: "Mặt cắt bố trí 2 tầng cơ khí & khe đi dây trên MazeBot",
        svg: `<svg viewBox="0 0 380 140" aria-label="Cấu trúc 2 tầng khung xe">
          <!-- Tầng 2 -->
          <rect x="38" y="20" width="304" height="12" rx="4" fill="#cbd5e1" fill-opacity="0.32" stroke="#94a3b8" stroke-width="1.3"/>
          <rect x="64" y="6" width="94" height="22" rx="5" fill="#1e3a4c" stroke="#38bdf8" stroke-width="1.4"/>
          <text x="111" y="20" fill="#e0f2fe" font-size="8.6" font-weight="800" text-anchor="middle">Breadboard 400</text>
          <rect x="206" y="4" width="114" height="24" rx="5" fill="#0f5132" stroke="#4ade80" stroke-width="1.4"/>
          <text x="263" y="19" fill="#dcfce7" font-size="8.6" font-weight="800" text-anchor="middle">Arduino Uno R3</text>
          <!-- Cọc đồng M3 -->
          <rect x="52" y="32" width="10" height="44" rx="2" fill="#b45309" stroke="#facc15" stroke-width="0.9"/>
          <rect x="318" y="32" width="10" height="44" rx="2" fill="#b45309" stroke="#facc15" stroke-width="0.9"/>
          <text x="190" y="57" fill="#fde68a" font-size="8.5" font-weight="700" text-anchor="middle">Khoảng hở 35–40 mm: Luồn dây qua khe giữa</text>
          <!-- Tầng 1 -->
          <rect x="38" y="76" width="304" height="12" rx="4" fill="#cbd5e1" fill-opacity="0.32" stroke="#94a3b8" stroke-width="1.3"/>
          <rect x="18" y="56" width="32" height="24" rx="4" fill="#1d4ed8" stroke="#93c5fd" stroke-width="1.2"/>
          <text x="34" y="71" fill="#dbeafe" font-size="7.2" font-weight="800" text-anchor="middle">SR04</text>
          <rect x="78" y="52" width="90" height="24" rx="5" fill="#1e293b" stroke="#60a5fa" stroke-width="1.4"/>
          <text x="123" y="67" fill="#bfdbfe" font-size="8.4" font-weight="800" text-anchor="middle">2× Pin 18650</text>
          <rect x="210" y="52" width="98" height="24" rx="5" fill="#7f1d1d" stroke="#f87171" stroke-width="1.4"/>
          <text x="259" y="67" fill="#fecaca" font-size="8.4" font-weight="800" text-anchor="middle">Driver L298N</text>
          <!-- Bánh & Caster -->
          <circle cx="96" cy="108" r="18" fill="#18181b" stroke="#facc15" stroke-width="2.4"/>
          <text x="96" y="111" fill="#fef08a" font-size="7.2" font-weight="800" text-anchor="middle">TT</text>
          <circle cx="282" cy="108" r="12" fill="#475569" stroke="#cbd5e1" stroke-width="1.6"/>
          <text x="282" y="111" fill="#f8fafc" font-size="6.4" font-weight="700" text-anchor="middle">Caster</text>
          <line x1="16" y1="126" x2="364" y2="126" stroke="#64748b" stroke-width="1.6"/>
          <text x="190" y="137" fill="#cbd5e1" font-size="8" text-anchor="middle">Trọng tâm dồn xuống Tầng 1 → xe bám sàn &amp; cua không lật</text>
        </svg>`
      },
      tmount_assembly: {
        cap: "So sánh lắp gá chữ T chuẩn vs lắp lệch gây trôi xe",
        svg: `<svg viewBox="0 0 380 128" aria-label="So sánh lắp gá chữ T">
          <rect x="8" y="10" width="176" height="108" rx="8" fill="#1b2c21" stroke="#4ade80" stroke-width="1.5"/>
          <text x="96" y="28" fill="#86efac" font-size="9.5" font-weight="800" text-anchor="middle">✓ LẮP CHUẨN (SONG SONG 0°)</text>
          <rect x="58" y="42" width="76" height="44" rx="8" fill="#334155" stroke="#cbd5e1" stroke-width="1.3"/>
          <rect x="44" y="48" width="11" height="32" rx="3" fill="#18181b" stroke="#facc15" stroke-width="1.4"/>
          <rect x="137" y="48" width="11" height="32" rx="3" fill="#18181b" stroke="#facc15" stroke-width="1.4"/>
          <text x="96" y="104" fill="#dcfce7" font-size="8.2" text-anchor="middle">Cùng PWM → xe chạy thẳng tắp</text>
          <rect x="196" y="10" width="176" height="108" rx="8" fill="#311d1d" stroke="#f87171" stroke-width="1.5"/>
          <text x="284" y="28" fill="#fca5a5" font-size="9.5" font-weight="800" text-anchor="middle">✕ SIẾT LỆCH ỐC GÁ CHỮ T</text>
          <rect x="246" y="42" width="76" height="44" rx="8" fill="#334155" stroke="#cbd5e1" stroke-width="1.3"/>
          <rect x="232" y="48" width="11" height="32" rx="3" fill="#18181b" stroke="#f87171" stroke-width="1.4" transform="rotate(-11 237 64)"/>
          <rect x="325" y="48" width="11" height="32" rx="3" fill="#18181b" stroke="#facc15" stroke-width="1.4"/>
          <text x="284" y="104" fill="#fecaca" font-size="8.2" text-anchor="middle">Bánh xéo → xe tự dạt 1 bên</text>
        </svg>`
      },
      tt_gearbox: {
        cap: "Nguyên lý hộp số giảm tốc 1:48 bên trong Motor TT vàng",
        svg: `<svg viewBox="0 0 380 122" aria-label="Hộp số giảm tốc 1:48">
          <defs><marker id="arw-g" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 z" fill="#facc15"/></marker></defs>
          <rect x="8" y="24" width="102" height="62" rx="8" fill="#312724" stroke="#94a3b8" stroke-width="1.4"/>
          <text x="59" y="46" fill="#e2e8f0" font-size="9.4" font-weight="800" text-anchor="middle">Lõi Motor DC</text>
          <text x="59" y="61" fill="#fde047" font-size="8.4" text-anchor="middle">Quay rất nhanh</text>
          <text x="59" y="75" fill="#cbd5e1" font-size="8" text-anchor="middle">Lực kéo yếu</text>
          <line x1="110" y1="55" x2="132" y2="55" stroke="#facc15" stroke-width="2" marker-end="url(#arw-g)"/>
          <rect x="134" y="18" width="112" height="74" rx="8" fill="#423215" stroke="#facc15" stroke-width="1.6"/>
          <text x="190" y="40" fill="#fef08a" font-size="9.5" font-weight="800" text-anchor="middle">Hộp số nhựa 1:48</text>
          <circle cx="164" cy="64" r="10" fill="none" stroke="#fde047" stroke-width="2" stroke-dasharray="3 2"/>
          <circle cx="188" cy="64" r="14" fill="none" stroke="#facc15" stroke-width="2" stroke-dasharray="4 2"/>
          <circle cx="218" cy="64" r="12" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="3 2"/>
          <line x1="246" y1="55" x2="268" y2="55" stroke="#facc15" stroke-width="2" marker-end="url(#arw-g)"/>
          <rect x="270" y="24" width="102" height="62" rx="8" fill="#1b2c21" stroke="#4ade80" stroke-width="1.5"/>
          <text x="321" y="46" fill="#86efac" font-size="9.4" font-weight="800" text-anchor="middle">Trục ra Bánh xe</text>
          <text x="321" y="61" fill="#dcfce7" font-size="8.4" text-anchor="middle">Tốc độ ÷ 48</text>
          <text x="321" y="75" fill="#4ade80" font-size="8.3" font-weight="700" text-anchor="middle">Mô-men kéo × 48</text>
          <text x="190" y="111" fill="#cbd5e1" font-size="8.2" text-anchor="middle">Nhờ 1:48, xe đề-pa khỏe từ 0 mà không cần hộp số rời</text>
        </svg>`
      },
      wall_flowchart: {
        cap: "Lưu đồ if / else chuẩn cho thuật toán Bám tường Trái (Gợi ý BTVN 3)",
        svg: `<svg viewBox="0 0 380 148" aria-label="Lưu đồ quyết định bám tường trái">
          <defs><marker id="arw-wf" markerWidth="6.5" markerHeight="6.5" refX="5.5" refY="3.25" orient="auto"><path d="M0,0 L6.5,3.25 L0,6.5 z" fill="#f3b98f"/></marker></defs>
          <rect x="8" y="12" width="104" height="36" rx="7" fill="#1e3a4c" stroke="#38bdf8" stroke-width="1.4"/>
          <text x="60" y="34" fill="#e0f2fe" font-size="9" font-weight="800" text-anchor="middle">Đọc dF &amp; dL (cm)</text>
          <line x1="112" y1="30" x2="132" y2="30" stroke="#f3b98f" stroke-width="1.6" marker-end="url(#arw-wf)"/>
          <rect x="134" y="10" width="112" height="40" rx="7" fill="#312724" stroke="#f97316" stroke-width="1.5"/>
          <text x="190" y="28" fill="#fdba74" font-size="8.8" font-weight="800" text-anchor="middle">dF &lt; 15 cm?</text>
          <text x="190" y="42" fill="#cbd5e1" font-size="7.8" text-anchor="middle">(Gặp tường trước)</text>
          <line x1="246" y1="30" x2="270" y2="30" stroke="#4ade80" stroke-width="1.6" marker-end="url(#arw-wf)"/>
          <text x="258" y="23" fill="#86efac" font-size="7.5" font-weight="700" text-anchor="middle">Đúng</text>
          <rect x="272" y="12" width="100" height="36" rx="7" fill="#3f271e" stroke="#f97316" stroke-width="1.4"/>
          <text x="322" y="34" fill="#fed7aa" font-size="8.8" font-weight="800" text-anchor="middle">Rẽ Phải 90°</text>
          <line x1="190" y1="50" x2="190" y2="66" stroke="#f87171" stroke-width="1.5" marker-end="url(#arw-wf)"/>
          <text x="204" y="61" fill="#fca5a5" font-size="7.5" font-weight="700">Sai</text>
          <rect x="134" y="68" width="112" height="38" rx="7" fill="#312724" stroke="#facc15" stroke-width="1.5"/>
          <text x="190" y="85" fill="#fde047" font-size="8.8" font-weight="800" text-anchor="middle">dL &gt; 28 cm?</text>
          <text x="190" y="99" fill="#cbd5e1" font-size="7.8" text-anchor="middle">(Bên Trái mở lối)</text>
          <line x1="246" y1="87" x2="270" y2="87" stroke="#4ade80" stroke-width="1.6" marker-end="url(#arw-wf)"/>
          <text x="258" y="80" fill="#86efac" font-size="7.5" font-weight="700" text-anchor="middle">Đúng</text>
          <rect x="272" y="69" width="100" height="36" rx="7" fill="#1b2c21" stroke="#4ade80" stroke-width="1.4"/>
          <text x="322" y="91" fill="#dcfce7" font-size="8.8" font-weight="800" text-anchor="middle">Bám cua Trái</text>
          <line x1="190" y1="106" x2="190" y2="117" stroke="#f87171" stroke-width="1.5" marker-end="url(#arw-wf)"/>
          <rect x="44" y="118" width="292" height="24" rx="6" fill="#231c19" stroke="#38bdf8" stroke-width="1.3"/>
          <text x="190" y="133" fill="#bae6fd" font-size="8.4" font-weight="700" text-anchor="middle">Sai → Giữ dL ≈ 12 cm: dL&lt;9 dạt Phải · dL&gt;15 ép Trái · còn lại Tiến</text>
        </svg>`
      },
      maze_algo: {
        cap: "So sánh 3 cách tìm đường trong mê cung (từ dễ đến khó)",
        svg: `<svg viewBox="0 0 380 120" aria-label="So sánh thuật toán mê cung">
          <rect x="8" y="18" width="114" height="82" rx="8" fill="#312724" stroke="#f97316" stroke-width="1.5"/>
          <text x="65" y="40" fill="#fdba74" font-size="10" font-weight="800" text-anchor="middle">Bám Trái / Phải</text>
          <text x="65" y="58" fill="#e2e8f0" font-size="8.5" text-anchor="middle">Chỉ dùng 2 cảm biến</text>
          <text x="65" y="73" fill="#cbd5e1" font-size="8.2" text-anchor="middle">Tắt bên đối diện</text>
          <text x="65" y="88" fill="#fbbf24" font-size="8" text-anchor="middle">Dễ code nhất</text>
          <rect x="133" y="18" width="114" height="82" rx="8" fill="#312724" stroke="#4ade80" stroke-width="1.5"/>
          <text x="190" y="40" fill="#86efac" font-size="10" font-weight="800" text-anchor="middle">Bám Thẳng</text>
          <text x="190" y="58" fill="#e2e8f0" font-size="8.5" text-anchor="middle">Dùng cả 3 cảm biến</text>
          <text x="190" y="73" fill="#cbd5e1" font-size="8.2" text-anchor="middle">So sánh Phải − Trái</text>
          <text x="190" y="88" fill="#4ade80" font-size="8" text-anchor="middle">Đi thẳng ít lắc xe</text>
          <rect x="258" y="18" width="114" height="82" rx="8" fill="#1e2d3b" stroke="#38bdf8" stroke-width="1.6"/>
          <text x="315" y="40" fill="#7dd3fc" font-size="10" font-weight="800" text-anchor="middle">Khám phá mù</text>
          <text x="315" y="58" fill="#e2e8f0" font-size="8.5" text-anchor="middle">Tự đánh dấu ô mới</text>
          <text x="315" y="73" fill="#cbd5e1" font-size="8.2" text-anchor="middle">Không biết trước đích</text>
          <text x="315" y="88" fill="#38bdf8" font-size="8" text-anchor="middle">Tìm vùng chưa đi qua</text>
        </svg>`
      },
      code_grammar_map: {
        cap: "Giải phẫu câu lệnh Arduino cho người chưa từng học code",
        svg: `<svg viewBox="0 0 380 148" aria-label="Giải phẫu câu lệnh Arduino">
          <!-- Box 1: Variable -->
          <rect x="8" y="10" width="364" height="58" rx="9" fill="#1e293b" stroke="#38bdf8" stroke-width="1.4"/>
          <text x="18" y="27" fill="#7dd3fc" font-size="8.5" font-weight="800">1. CHIẾC HỘP CẤT SỐ (BIẾN)</text>
          <rect x="18" y="34" width="44" height="24" rx="5" fill="#0f766e"/>
          <text x="40" y="50" fill="#fff" font-size="10" font-weight="800" font-family="monospace" text-anchor="middle">int</text>
          <rect x="68" y="34" width="66" height="24" rx="5" fill="#1d4ed8"/>
          <text x="101" y="50" fill="#fff" font-size="10" font-weight="800" font-family="monospace" text-anchor="middle">tocDo</text>
          <rect x="140" y="34" width="58" height="24" rx="5" fill="#b45309"/>
          <text x="169" y="50" fill="#fff" font-size="10" font-weight="800" font-family="monospace" text-anchor="middle">= 150</text>
          <rect x="204" y="34" width="22" height="24" rx="5" fill="#b91c1c"/>
          <text x="215" y="50" fill="#fff" font-size="11.5" font-weight="900" font-family="monospace" text-anchor="middle">;</text>
          <text x="234" y="43" fill="#e2e8f0" font-size="7.5">int: số nguyên · tocDo: tên hộp</text>
          <text x="234" y="55" fill="#fcd34d" font-size="7.5">= 150: cất số · ; kết thúc dòng</text>

          <!-- Box 2: If / Else -->
          <rect x="8" y="78" width="364" height="60" rx="9" fill="#2d221c" stroke="#f97316" stroke-width="1.4"/>
          <text x="20" y="95" fill="#fdba74" font-size="8.5" font-weight="800">2. CÂU HỎI NẾU / NGƯỢC LẠI (IF / ELSE)</text>
          <text x="20" y="116" fill="#fde047" font-size="9.5" font-weight="800" font-family="monospace">if</text>
          <rect x="38" y="102" width="74" height="20" rx="4" fill="#3f2e16" stroke="#facc15" stroke-width="1"/>
          <text x="75" y="116" fill="#fef08a" font-size="9" font-weight="700" font-family="monospace" text-anchor="middle">(cm &lt; 15)</text>
          <rect x="118" y="102" width="84" height="20" rx="4" fill="#1b3a28" stroke="#4ade80" stroke-width="1"/>
          <text x="160" y="116" fill="#86efac" font-size="8.5" font-weight="700" font-family="monospace" text-anchor="middle">{ dungLai(); }</text>
          <text x="210" y="116" fill="#fb923c" font-size="9.5" font-weight="800" font-family="monospace">else</text>
          <rect x="242" y="102" width="88" height="20" rx="4" fill="#1e3a4c" stroke="#38bdf8" stroke-width="1"/>
          <text x="286" y="116" fill="#bae6fd" font-size="8.5" font-weight="700" font-family="monospace" text-anchor="middle">{ diThang(); }</text>
          <text x="190" y="132" fill="#cbd5e1" font-size="7.6" text-anchor="middle">( ... ) là câu hỏi Đúng/Sai   |   { ... } là khung gom các lệnh đi chung</text>
        </svg>`
      },
      io_perspective: {
        cap: "Quy tắc “TÔI LÀ UNO” — Không bao giờ nhầm INPUT và OUTPUT",
        svg: `<svg viewBox="0 0 380 128" aria-label="Quy tắc Tôi là Uno INPUT và OUTPUT">
          <defs>
            <marker id="arw-io-in" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 z" fill="#4ade80"/></marker>
            <marker id="arw-io-out" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 z" fill="#f97316"/></marker>
          </defs>
          <!-- Left: INPUT -->
          <rect x="8" y="20" width="114" height="74" rx="8" fill="#1b2c21" stroke="#4ade80" stroke-width="1.5"/>
          <text x="65" y="40" fill="#86efac" font-size="9.2" font-weight="800" text-anchor="middle">INPUT (VÀO)</text>
          <text x="65" y="55" fill="#dcfce7" font-size="7.9" text-anchor="middle">Uno lắng nghe tin báo</text>
          <text x="65" y="70" fill="#fde047" font-size="7.8" font-weight="700" text-anchor="middle">Chân Echo (HC-SR04)</text>
          <text x="65" y="83" fill="#cbd5e1" font-size="7.2" text-anchor="middle">pinMode(echo, INPUT);</text>
          <line x1="122" y1="57" x2="144" y2="57" stroke="#4ade80" stroke-width="2.4" marker-end="url(#arw-io-in)"/>

          <!-- Center: UNO -->
          <rect x="146" y="16" width="88" height="82" rx="10" fill="#0f6d8c" stroke="#38bdf8" stroke-width="1.8"/>
          <text x="190" y="45" fill="#ffffff" font-size="10.5" font-weight="900" text-anchor="middle">TÔI LÀ</text>
          <text x="190" y="61" fill="#fde047" font-size="12" font-weight="900" text-anchor="middle">UNO R3</text>
          <text x="190" y="79" fill="#e0f2fe" font-size="7.8" text-anchor="middle">(Bộ não xe)</text>

          <!-- Right: OUTPUT -->
          <line x1="234" y1="57" x2="256" y2="57" stroke="#f97316" stroke-width="2.4" marker-end="url(#arw-io-out)"/>
          <rect x="258" y="14" width="114" height="86" rx="8" fill="#3f271e" stroke="#f97316" stroke-width="1.5"/>
          <text x="315" y="34" fill="#fdba74" font-size="9.2" font-weight="800" text-anchor="middle">OUTPUT (RA)</text>
          <text x="315" y="48" fill="#fed7aa" font-size="7.9" text-anchor="middle">Uno phát lệnh ra ngoài</text>
          <text x="315" y="63" fill="#fde047" font-size="7.7" font-weight="700" text-anchor="middle">Đèn LED · Chân Trig</text>
          <text x="315" y="75" fill="#fde047" font-size="7.7" font-weight="700" text-anchor="middle">IN1–IN4 · ENA / ENB</text>
          <text x="315" y="90" fill="#cbd5e1" font-size="7.1" text-anchor="middle">pinMode(..., OUTPUT);</text>

          <text x="190" y="117" fill="#cbd5e1" font-size="7.8" text-anchor="middle">Mẹo nhớ: Tín hiệu CHẠY VÀO Uno → INPUT  |  Uno GỬI LỆNH ĐI → OUTPUT</text>
        </svg>`
      },
      serial_debug_flow: {
        cap: "Luồng dữ liệu chẩn đoán từ Arduino Uno lên Serial Monitor (9600 baud)",
        svg: `<svg viewBox="0 0 380 124" aria-label="Luồng dữ liệu Serial Monitor Debug">
          <defs><marker id="arw-sd" markerWidth="6.5" markerHeight="6.5" refX="5.5" refY="3.25" orient="auto"><path d="M0,0 L6.5,3.25 L0,6.5 z" fill="#38bdf8"/></marker></defs>
          <rect x="8" y="20" width="90" height="58" rx="8" fill="#1e3a4c" stroke="#38bdf8" stroke-width="1.5"/>
          <text x="53" y="41" fill="#e0f2fe" font-size="9.2" font-weight="800" text-anchor="middle">ATmega328P</text>
          <text x="53" y="56" fill="#bae6fd" font-size="7.8" text-anchor="middle">Serial.print()</text>
          <text x="53" y="69" fill="#7dd3fc" font-size="7.4" text-anchor="middle">Chân D1 (TX)</text>
          <line x1="98" y1="49" x2="116" y2="49" stroke="#38bdf8" stroke-width="1.8" marker-end="url(#arw-sd)"/>
          <rect x="118" y="20" width="84" height="58" rx="8" fill="#312724" stroke="#facc15" stroke-width="1.4"/>
          <text x="160" y="41" fill="#fde047" font-size="9" font-weight="800" text-anchor="middle">CH340</text>
          <text x="160" y="56" fill="#e2e8f0" font-size="7.8" text-anchor="middle">USB-UART</text>
          <text x="160" y="69" fill="#cbd5e1" font-size="7.4" text-anchor="middle">9600 baud</text>
          <line x1="202" y1="49" x2="220" y2="49" stroke="#38bdf8" stroke-width="1.8" marker-end="url(#arw-sd)"/>
          <rect x="222" y="14" width="150" height="70" rx="8" fill="#111827" stroke="#4ade80" stroke-width="1.5"/>
          <text x="297" y="30" fill="#86efac" font-size="8.4" font-weight="800" text-anchor="middle">Serial Monitor (Ctrl+Shift+M)</text>
          <text x="234" y="47" fill="#e2e8f0" font-size="7.8" font-family="monospace">L:12.4 | F:46.0 | R:13.1</text>
          <text x="234" y="60" fill="#fcd34d" font-size="7.6" font-family="monospace">-> DI THANG (PWM 150)</text>
          <text x="234" y="74" fill="#94a3b8" font-size="7.2" font-family="monospace">L:31.2 | F:38.5 -> RE TRAI</text>
          <text x="190" y="109" fill="#cbd5e1" font-size="8" text-anchor="middle">Khớp đúng 9600 baud trên code &amp; màn hình để không bị chữ lạ</text>
        </svg>`
      },
      hcsr04_anatomy: {
        cap: "Giải phẫu mặt cắt & vùng đo chuẩn theo Datasheet HC-SR04",
        svg: `<svg viewBox="0 0 380 128" aria-label="Giải phẫu và vùng đo HC-SR04">
          <rect x="10" y="24" width="44" height="76" rx="6" fill="#1d4ed8" stroke="#93c5fd" stroke-width="1.4"/>
          <circle cx="32" cy="44" r="11" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>
          <text x="32" y="47" fill="#0f172a" font-size="8.5" font-weight="900" text-anchor="middle">T</text>
          <circle cx="32" cy="80" r="11" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>
          <text x="32" y="83" fill="#0f172a" font-size="8.5" font-weight="900" text-anchor="middle">R</text>
          <rect x="56" y="28" width="28" height="68" rx="4" fill="#7f1d1d" fill-opacity="0.72" stroke="#f87171" stroke-width="1.1"/>
          <text x="70" y="59" fill="#fecaca" font-size="6.8" font-weight="800" text-anchor="middle">MÙ</text>
          <text x="70" y="70" fill="#fca5a5" font-size="6.4" text-anchor="middle">&lt;2cm</text>
          <polygon points="84,56 300,18 300,106 84,68" fill="#38bdf8" fill-opacity="0.16" stroke="#38bdf8" stroke-width="1.3" stroke-dasharray="4 3"/>
          <text x="192" y="52" fill="#e0f2fe" font-size="9.5" font-weight="800" text-anchor="middle">Vùng đo chuẩn: 2 – 400 cm</text>
          <text x="192" y="68" fill="#7dd3fc" font-size="8.2" text-anchor="middle">Sóng 40 kHz · Góc nón ~15°</text>
          <text x="192" y="82" fill="#bae6fd" font-size="7.6" text-anchor="middle">VCC 5V · Trig (OUT) · Echo (IN) · GND</text>
          <rect x="304" y="24" width="66" height="76" rx="6" fill="#423215" stroke="#facc15" stroke-width="1.3"/>
          <text x="337" y="54" fill="#fde047" font-size="8" font-weight="800" text-anchor="middle">&gt; 400 cm</text>
          <text x="337" y="68" fill="#fef08a" font-size="7.1" text-anchor="middle">Timeout 38ms</text>
          <text x="337" y="81" fill="#fbbf24" font-size="7.1" text-anchor="middle">Trả về 0</text>
          <text x="190" y="118" fill="#cbd5e1" font-size="7.8" text-anchor="middle">T phát 8 xung áp điện → gặp vách phẳng dội lại vào R</text>
        </svg>`
      },
      sensor_3array: {
        cap: "Bố trí 3 mắt ±42° trên mũi xe & quy tắc phát tuần tự cách 30 ms",
        svg: `<svg viewBox="0 0 380 144" aria-label="Bố trí 3 cảm biến HC-SR04 chống nhiễu chéo">
          <polygon points="190,62 190,10 220,10 190,62" fill="#38bdf8" fill-opacity="0"/>
          <!-- Left cone (-42 deg) -->
          <polygon points="154,78 52,18 96,10" fill="#4ade80" fill-opacity="0.2" stroke="#4ade80" stroke-width="1.2"/>
          <text x="86" y="48" fill="#86efac" font-size="8.2" font-weight="800" text-anchor="middle">Trái (−42°)</text>
          <text x="86" y="60" fill="#dcfce7" font-size="7.3" text-anchor="middle">D2 / A1 · #1</text>
          <!-- Front cone (0 deg) -->
          <polygon points="190,68 164,8 216,8" fill="#38bdf8" fill-opacity="0.22" stroke="#38bdf8" stroke-width="1.2"/>
          <text x="190" y="25" fill="#7dd3fc" font-size="8.2" font-weight="800" text-anchor="middle">Trước (0°)</text>
          <text x="190" y="37" fill="#e0f2fe" font-size="7.3" text-anchor="middle">D3 / A0 · #2</text>
          <!-- Right cone (+42 deg) -->
          <polygon points="226,78 328,18 284,10" fill="#f97316" fill-opacity="0.2" stroke="#f97316" stroke-width="1.2"/>
          <text x="294" y="48" fill="#fdba74" font-size="8.2" font-weight="800" text-anchor="middle">Phải (+42°)</text>
          <text x="294" y="60" fill="#fed7aa" font-size="7.3" text-anchor="middle">D4 / A2 · #3</text>
          <!-- Car body -->
          <rect x="148" y="68" width="84" height="52" rx="14" fill="#2c2522" stroke="#cbd5e1" stroke-width="1.5"/>
          <text x="190" y="97" fill="#f3e9e1" font-size="8.6" font-weight="800" text-anchor="middle">MŨI XE</text>
          <rect x="136" y="84" width="10" height="24" rx="3" fill="#18181b" stroke="#facc15" stroke-width="1.2"/>
          <rect x="234" y="84" width="10" height="24" rx="3" fill="#18181b" stroke="#facc15" stroke-width="1.2"/>
          <text x="190" y="136" fill="#fde68a" font-size="8" font-weight="700" text-anchor="middle">Đo lần lượt #1 → delay(30) → #2 → delay(30) → #3 (tránh nhiễu chéo)</text>
        </svg>`
      },
      hbridge_4switches: {
        cap: "Cơ chế đảo chiều dòng điện qua 4 khóa bán dẫn (S1–S4) trong Cầu H",
        svg: `<svg viewBox="0 0 380 132" aria-label="Nguyên lý 4 khóa Cầu H L298N">
          <!-- Left: Forward -->
          <rect x="8" y="8" width="176" height="114" rx="8" fill="#1b2c21" stroke="#4ade80" stroke-width="1.4"/>
          <text x="96" y="25" fill="#86efac" font-size="8.8" font-weight="800" text-anchor="middle">IN=(1,0): QUAY TIẾN (S1+S4)</text>
          <line x1="56" y1="36" x2="136" y2="36" stroke="#ef4444" stroke-width="2"/>
          <text x="96" y="33" fill="#fca5a5" font-size="6.8" text-anchor="middle">+7.4V</text>
          <line x1="56" y1="36" x2="56" y2="66" stroke="#4ade80" stroke-width="2.4"/>
          <circle cx="56" cy="51" r="6" fill="#22c55e"/><text x="41" y="54" fill="#86efac" font-size="7" font-weight="700">S1</text>
          <rect x="74" y="54" width="44" height="24" rx="5" fill="#0f172a" stroke="#facc15" stroke-width="1.3"/>
          <text x="96" y="69" fill="#fde047" font-size="8" font-weight="800" text-anchor="middle">M →</text>
          <line x1="56" y1="66" x2="74" y2="66" stroke="#4ade80" stroke-width="2.4"/>
          <line x1="118" y1="66" x2="136" y2="66" stroke="#4ade80" stroke-width="2.4"/>
          <line x1="136" y1="66" x2="136" y2="96" stroke="#4ade80" stroke-width="2.4"/>
          <circle cx="136" cy="81" r="6" fill="#22c55e"/><text x="150" y="84" fill="#86efac" font-size="7" font-weight="700">S4</text>
          <line x1="56" y1="96" x2="136" y2="96" stroke="#94a3b8" stroke-width="2"/>
          <text x="96" y="109" fill="#cbd5e1" font-size="7.2" text-anchor="middle">GND · Dòng chảy Trái → Phải</text>
          <!-- Right: Reverse -->
          <rect x="196" y="8" width="176" height="114" rx="8" fill="#311d1d" stroke="#f87171" stroke-width="1.4"/>
          <text x="284" y="25" fill="#fca5a5" font-size="8.8" font-weight="800" text-anchor="middle">IN=(0,1): QUAY LÙI (S2+S3)</text>
          <line x1="244" y1="36" x2="324" y2="36" stroke="#ef4444" stroke-width="2"/>
          <text x="284" y="33" fill="#fca5a5" font-size="6.8" text-anchor="middle">+7.4V</text>
          <line x1="324" y1="36" x2="324" y2="66" stroke="#f97316" stroke-width="2.4"/>
          <circle cx="324" cy="51" r="6" fill="#f97316"/><text x="339" y="54" fill="#fdba74" font-size="7" font-weight="700">S2</text>
          <rect x="262" y="54" width="44" height="24" rx="5" fill="#0f172a" stroke="#facc15" stroke-width="1.3"/>
          <text x="284" y="69" fill="#fde047" font-size="8" font-weight="800" text-anchor="middle">← M</text>
          <line x1="306" y1="66" x2="324" y2="66" stroke="#f97316" stroke-width="2.4"/>
          <line x1="244" y1="66" x2="262" y2="66" stroke="#f97316" stroke-width="2.4"/>
          <line x1="244" y1="66" x2="244" y2="96" stroke="#f97316" stroke-width="2.4"/>
          <circle cx="244" cy="81" r="6" fill="#f97316"/><text x="229" y="84" fill="#fdba74" font-size="7" font-weight="700">S3</text>
          <line x1="244" y1="96" x2="324" y2="96" stroke="#94a3b8" stroke-width="2"/>
          <text x="284" y="109" fill="#cbd5e1" font-size="7.2" text-anchor="middle">GND · Dòng chảy Phải → Trái</text>
        </svg>`
      },
      motor_trim_calib: {
        cap: "Chỉnh 2 bánh chạy thẳng đều bằng cách giảm nhẹ bên bánh quay nhanh hơn",
        svg: `<svg viewBox="0 0 380 124" aria-label="Hiệu chỉnh 2 bánh chạy thẳng">
          <rect x="8" y="10" width="176" height="104" rx="8" fill="#311d1d" stroke="#f87171" stroke-width="1.4"/>
          <text x="96" y="28" fill="#fca5a5" font-size="8.8" font-weight="800" text-anchor="middle">CHƯA CHỈNH (150 / 150)</text>
          <path d="M 96 94 Q 96 58 142 36" fill="none" stroke="#f87171" stroke-width="2.5" stroke-dasharray="4 3"/>
          <rect x="80" y="86" width="32" height="16" rx="4" fill="#2c2522" stroke="#cbd5e1" stroke-width="1.2"/>
          <text x="48" y="64" fill="#fecaca" font-size="7.6" text-anchor="middle">Trái nhanh hơn</text>
          <text x="96" y="109" fill="#fecaca" font-size="7.4" text-anchor="middle">Xe tự cong sang phải</text>
          <rect x="196" y="10" width="176" height="104" rx="8" fill="#1b2c21" stroke="#4ade80" stroke-width="1.4"/>
          <text x="284" y="28" fill="#86efac" font-size="8.8" font-weight="800" text-anchor="middle">ĐÃ TRỪ BỚT 10 (140 / 150)</text>
          <line x1="284" y1="90" x2="284" y2="35" stroke="#4ade80" stroke-width="2.6" stroke-dasharray="4 3"/>
          <rect x="268" y="86" width="32" height="16" rx="4" fill="#2c2522" stroke="#cbd5e1" stroke-width="1.2"/>
          <text x="334" y="64" fill="#dcfce7" font-size="7.6" text-anchor="middle">L:140 · R:150</text>
          <text x="284" y="109" fill="#dcfce7" font-size="7.4" text-anchor="middle">Xe đi thẳng tắp hành lang</text>
        </svg>`
      },
      common_gnd_loop: {
        cap: "Vì sao bắt buộc nối chung Mass (GND 0V) giữa Pin – L298N – Uno",
        svg: `<svg viewBox="0 0 380 124" aria-label="Sơ đồ vòng kín Mass chung GND">
          <rect x="8" y="10" width="176" height="104" rx="8" fill="#1b2c21" stroke="#4ade80" stroke-width="1.4"/>
          <text x="96" y="27" fill="#86efac" font-size="8.6" font-weight="800" text-anchor="middle">✓ CÓ DÂY GND CHUNG</text>
          <rect x="20" y="42" width="54" height="36" rx="6" fill="#0f6d8c" stroke="#38bdf8" stroke-width="1.2"/>
          <text x="47" y="63" fill="#e0f2fe" font-size="8" font-weight="800" text-anchor="middle">Uno</text>
          <rect x="118" y="42" width="54" height="36" rx="6" fill="#7f1d1d" stroke="#f87171" stroke-width="1.2"/>
          <text x="145" y="63" fill="#fecaca" font-size="8" font-weight="800" text-anchor="middle">L298N</text>
          <line x1="74" y1="52" x2="118" y2="52" stroke="#facc15" stroke-width="2"/>
          <text x="96" y="47" fill="#fde047" font-size="6.8" text-anchor="middle">PWM 5V</text>
          <line x1="74" y1="70" x2="118" y2="70" stroke="#94a3b8" stroke-width="2.4"/>
          <text x="96" y="84" fill="#dcfce7" font-size="7" font-weight="700" text-anchor="middle">GND 0V chung</text>
          <text x="96" y="104" fill="#86efac" font-size="7.4" text-anchor="middle">Mạch khép kín → hiểu đúng 5V</text>

          <rect x="196" y="10" width="176" height="104" rx="8" fill="#311d1d" stroke="#f87171" stroke-width="1.4"/>
          <text x="284" y="27" fill="#fca5a5" font-size="8.6" font-weight="800" text-anchor="middle">✕ THIẾU DÂY GND CHUNG</text>
          <rect x="208" y="42" width="54" height="36" rx="6" fill="#0f6d8c" stroke="#38bdf8" stroke-width="1.2"/>
          <text x="235" y="63" fill="#e0f2fe" font-size="8" font-weight="800" text-anchor="middle">Uno</text>
          <rect x="306" y="42" width="54" height="36" rx="6" fill="#7f1d1d" stroke="#f87171" stroke-width="1.2"/>
          <text x="333" y="63" fill="#fecaca" font-size="8" font-weight="800" text-anchor="middle">L298N</text>
          <line x1="262" y1="52" x2="306" y2="52" stroke="#facc15" stroke-width="2"/>
          <line x1="262" y1="70" x2="278" y2="70" stroke="#f87171" stroke-width="2" stroke-dasharray="3 2"/>
          <line x1="290" y1="70" x2="306" y2="70" stroke="#f87171" stroke-width="2" stroke-dasharray="3 2"/>
          <text x="284" y="74" fill="#ef4444" font-size="11" font-weight="900" text-anchor="middle">✕</text>
          <text x="284" y="104" fill="#fecaca" font-size="7.4" text-anchor="middle">Áp trôi → motor đứng / giật loạn</text>
        </svg>`
      },
      dupont_3types: {
        cap: "Phân biệt 3 loại dây Dupont & đúng vị trí cắm trên xe MazeBot",
        svg: `<svg viewBox="0 0 380 124" aria-label="3 loại dây jumper Dupont">
          <!-- M-M -->
          <rect x="8" y="12" width="364" height="30" rx="6" fill="#312724" stroke="#f97316" stroke-width="1.2"/>
          <line x1="20" y1="27" x2="40" y2="27" stroke="#e2e8f0" stroke-width="2.6"/>
          <rect x="40" y="21" width="14" height="12" rx="2" fill="#18181b"/>
          <line x1="54" y1="27" x2="108" y2="27" stroke="#f97316" stroke-width="3.2"/>
          <rect x="108" y="21" width="14" height="12" rx="2" fill="#18181b"/>
          <line x1="122" y1="27" x2="142" y2="27" stroke="#e2e8f0" stroke-width="2.6"/>
          <text x="156" y="31" fill="#fdba74" font-size="8.4" font-weight="800">Đực – Đực (M-M):</text>
          <text x="242" y="31" fill="#e2e8f0" font-size="7.9">Breadboard ↔ lỗ cái Uno R3</text>
          <!-- M-F -->
          <rect x="8" y="48" width="364" height="30" rx="6" fill="#312724" stroke="#38bdf8" stroke-width="1.2"/>
          <line x1="20" y1="63" x2="40" y2="63" stroke="#e2e8f0" stroke-width="2.6"/>
          <rect x="40" y="57" width="14" height="12" rx="2" fill="#18181b"/>
          <line x1="54" y1="63" x2="112" y2="63" stroke="#38bdf8" stroke-width="3.2"/>
          <rect x="112" y="57" width="18" height="12" rx="2" fill="#18181b" stroke="#94a3b8" stroke-width="1"/>
          <circle cx="126" cy="63" r="2.2" fill="#0f172a"/>
          <text x="156" y="67" fill="#7dd3fc" font-size="8.4" font-weight="800">Đực – Cái (M-F):</text>
          <text x="242" y="67" fill="#e2e8f0" font-size="7.9">Uno / BB ↔ chân kim L298N, SR04</text>
          <!-- F-F -->
          <rect x="8" y="84" width="364" height="30" rx="6" fill="#312724" stroke="#4ade80" stroke-width="1.2"/>
          <rect x="30" y="93" width="18" height="12" rx="2" fill="#18181b" stroke="#94a3b8" stroke-width="1"/>
          <line x1="48" y1="99" x2="112" y2="99" stroke="#4ade80" stroke-width="3.2"/>
          <rect x="112" y="93" width="18" height="12" rx="2" fill="#18181b" stroke="#94a3b8" stroke-width="1"/>
          <text x="156" y="103" fill="#86efac" font-size="8.4" font-weight="800">Cái – Cái (F-F):</text>
          <text x="242" y="103" fill="#e2e8f0" font-size="7.9">Nối 2 chân kim đực trực tiếp</text>
        </svg>`
      },
      maze_5cases: {
        cap: "5 tình huống hình học cơ bản trong mê cung & phản ứng Bám tường Trái",
        svg: `<svg viewBox="0 0 380 120" aria-label="5 tình huống hình học mê cung">
          <!-- 1 -->
          <rect x="6" y="10" width="68" height="98" rx="7" fill="#2c2522" stroke="#64748b" stroke-width="1.2"/>
          <line x1="20" y1="22" x2="20" y2="70" stroke="#f3e9e1" stroke-width="3"/>
          <line x1="60" y1="22" x2="60" y2="70" stroke="#f3e9e1" stroke-width="3"/>
          <line x1="40" y1="68" x2="40" y2="26" stroke="#4ade80" stroke-width="2" stroke-dasharray="3 2"/>
          <text x="40" y="84" fill="#86efac" font-size="7.3" font-weight="800" text-anchor="middle">1. Hành lang</text>
          <text x="40" y="96" fill="#cbd5e1" font-size="6.8" text-anchor="middle">Đi thẳng</text>
          <!-- 2 -->
          <rect x="81" y="10" width="68" height="98" rx="7" fill="#2c2522" stroke="#64748b" stroke-width="1.2"/>
          <polyline points="95,70 95,24 135,24" fill="none" stroke="#f3e9e1" stroke-width="3"/>
          <line x1="135" y1="48" x2="135" y2="70" stroke="#f3e9e1" stroke-width="3"/>
          <polyline points="115,68 115,38 136,38" fill="none" stroke="#f97316" stroke-width="2" stroke-dasharray="3 2"/>
          <text x="115" y="84" fill="#fdba74" font-size="7.3" font-weight="800" text-anchor="middle">2. Cua phải</text>
          <text x="115" y="96" fill="#cbd5e1" font-size="6.8" text-anchor="middle">dF&lt;15 → Phải</text>
          <!-- 3 -->
          <rect x="156" y="10" width="68" height="98" rx="7" fill="#2c2522" stroke="#64748b" stroke-width="1.2"/>
          <line x1="170" y1="24" x2="210" y2="24" stroke="#f3e9e1" stroke-width="3"/>
          <line x1="170" y1="48" x2="170" y2="70" stroke="#f3e9e1" stroke-width="3"/>
          <line x1="210" y1="48" x2="210" y2="70" stroke="#f3e9e1" stroke-width="3"/>
          <polyline points="190,68 190,38 168,38" fill="none" stroke="#4ade80" stroke-width="2" stroke-dasharray="3 2"/>
          <text x="190" y="84" fill="#86efac" font-size="7.3" font-weight="800" text-anchor="middle">3. Ngã ba T</text>
          <text x="190" y="96" fill="#cbd5e1" font-size="6.8" text-anchor="middle">dL&gt;28 → Trái</text>
          <!-- 4 -->
          <rect x="231" y="10" width="68" height="98" rx="7" fill="#2c2522" stroke="#64748b" stroke-width="1.2"/>
          <line x1="245" y1="24" x2="255" y2="24" stroke="#f3e9e1" stroke-width="3"/>
          <line x1="275" y1="24" x2="285" y2="24" stroke="#f3e9e1" stroke-width="3"/>
          <line x1="245" y1="50" x2="245" y2="70" stroke="#f3e9e1" stroke-width="3"/>
          <line x1="285" y1="50" x2="285" y2="70" stroke="#f3e9e1" stroke-width="3"/>
          <polyline points="265,68 265,38 244,38" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="3 2"/>
          <text x="265" y="84" fill="#7dd3fc" font-size="7.3" font-weight="800" text-anchor="middle">4. Ngã tư</text>
          <text x="265" y="96" fill="#cbd5e1" font-size="6.8" text-anchor="middle">Ưu tiên Trái</text>
          <!-- 5 -->
          <rect x="306" y="10" width="68" height="98" rx="7" fill="#2c2522" stroke="#64748b" stroke-width="1.2"/>
          <polyline points="320,70 320,24 360,24 360,70" fill="none" stroke="#f3e9e1" stroke-width="3"/>
          <path d="M 334 68 L 334 40 A 6 6 0 0 1 346 40 L 346 68" fill="none" stroke="#f87171" stroke-width="2" stroke-dasharray="3 2"/>
          <text x="340" y="84" fill="#fca5a5" font-size="7.3" font-weight="800" text-anchor="middle">5. Ngõ cụt</text>
          <text x="340" y="96" fill="#cbd5e1" font-size="6.8" text-anchor="middle">Quay đầu 180°</text>
        </svg>`
      }
    };
    const spec = specs[kind];
    if (!spec) return "";
    return `<div class="lm-diagram-card"><div class="lm-diagram-card__cap">${spec.cap}</div>${spec.svg}</div>`;
  }

  function formatKeyPointCards(bullets) {
    if (!bullets || !bullets.length) return "";
    return `<div class="lm-kp-grid">${bullets
      .map((raw, idx) => {
        const num = String(idx + 1).padStart(2, "0");
        const colonIdx = raw.indexOf(":");
        const dashIdx = raw.indexOf(" — ");
        let splitAt = -1;
        let skip = 1;
        if (dashIdx > 0 && dashIdx <= 44) {
          splitAt = dashIdx;
          skip = 3;
        } else if (colonIdx > 0 && colonIdx <= 44) {
          splitAt = colonIdx;
          skip = 1;
        }
        if (splitAt > 0) {
          const head = raw.slice(0, splitAt).trim();
          const body = raw.slice(splitAt + skip).trim();
          return `<div class="lm-kp-card"><div class="lm-kp-head"><span class="lm-kp-num">${num}</span><span>${head}</span></div><div class="lm-kp-body">${body}</div></div>`;
        }
        return `<div class="lm-kp-card"><div class="lm-kp-head"><span class="lm-kp-num">${num}</span><span>Ý chính</span></div><div class="lm-kp-body">${raw}</div></div>`;
      })
      .join("")}</div>`;
  }

  function renderDeepDive(deepDive) {
    if (!deepDive || !Array.isArray(deepDive.steps) || !deepDive.steps.length) return "";
    return `<div class="lm-deepdive">
      <div class="lm-deepdive__title">${deepDive.title || "Giải thích chi tiết từng bước"}</div>
      <div class="lm-step-list">
        ${deepDive.steps
          .map(
            (st, idx) => `<div class="lm-step-item">
              <span class="lm-step-num">${idx + 1}</span>
              <div class="lm-step-content"><strong>${st.head || ""}</strong><span>${st.body || ""}</span></div>
            </div>`
          )
          .join("")}
      </div>
    </div>`;
  }

  function renderCodeExplain(rows) {
    if (!Array.isArray(rows) || !rows.length) return "";
    return `<div class="lm-code-explain">
      <div class="lm-code-explain__head">Giải nghĩa từng dòng lệnh &amp; hàm chính</div>
      ${rows
        .map(
          (r) => `<div class="lm-code-explain__row">
            <code>${escapeHtml(r.code || "")}</code>
            <span>${r.desc || ""}</span>
          </div>`
        )
        .join("")}
    </div>`;
  }

  function renderLessonModalItem() {
    if (!lessonModalEl || !lessonDeck.length) return;
    const item = lessonDeck[lessonDeckIdx];
    lmTagEl.textContent = item.tag || "Bài giảng";
    lmSlidesEl.textContent = ""; lmSlidesEl.hidden = true;
    lmTitleEl.textContent = item.title || "";
    lmCounterEl.textContent = `${lessonDeckIdx + 1} / ${lessonDeck.length}`;
    if (btnLmPrevEl) btnLmPrevEl.disabled = lessonDeckIdx === 0;
    if (btnLmNextEl) btnLmNextEl.disabled = lessonDeckIdx === lessonDeck.length - 1;

    if (lmTopicsEl) {
      lmTopicsEl.innerHTML = lessonDeck
        .map(
          (it, idx) => `<button type="button" class="lm-topic-pill${idx === lessonDeckIdx ? " is-active" : ""}" data-lm-topic="${idx}" role="tab" aria-selected="${idx === lessonDeckIdx ? "true" : "false"}">${idx + 1}. ${it.navLabel || it.tag || "Bài"}</button>`
        )
        .join("");
      lmTopicsEl.querySelectorAll("[data-lm-topic]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextIdx = Number(btn.dataset.lmTopic);
          if (nextIdx === lessonDeckIdx || nextIdx < 0 || nextIdx >= lessonDeck.length) return;
          lessonDeckIdx = nextIdx;
          renderLessonModalItem();
          trackClarity("open_lesson", { module: activeModuleId, lesson: (lessonDeck[lessonDeckIdx] && lessonDeck[lessonDeckIdx].title) || "" });
        });
      });
      const activePill = lmTopicsEl.querySelector(".lm-topic-pill.is-active");
      if (activePill && activePill.scrollIntoView) {
        activePill.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
      }
    }

    const isPureHero = Boolean((item.largeImage && !item.diagram && !item.widget) || ((item.images || []).length === 1 && !item.widget && !item.diagram));
    const isLargeWithDiagram = Boolean(item.largeImage && (item.diagram || item.widget));
    const imgGridCls = isPureHero ? " lm-img-grid--hero" : isLargeWithDiagram ? " lm-img-grid--large" : "";
    const imagesHtml = (item.images || []).length
      ? `<div class="lm-img-grid${imgGridCls}">
          ${item.images
            .map(
              (im, idx) => `
            <button type="button" class="lm-img-card" data-lm-img="${idx}" title="Bấm để phóng to ảnh">
              <img src="${im.src}" alt="${escapeHtml(im.caption)}" loading="lazy" decoding="async" />
              <span>${im.caption}</span>
            </button>`
            )
            .join("")}
        </div>`
      : "";

    const qrHtml = (item.qrLinks || []).length
      ? `<div class="lm-qr-grid">
          ${item.qrLinks
            .map(
              (q, qi) => `
            <div class="lm-qr-card">
              <button type="button" class="lm-qr-img-btn" data-lm-qr="${qi}" title="Bấm để phóng to mã QR">
                <img src="${q.img}" alt="${escapeHtml(q.title)}" loading="lazy" decoding="async" />
              </button>
              <div class="lm-qr-meta">
                <strong>${q.title}</strong>
                <span>${q.note}</span>
                <a href="${q.url}" target="_blank" rel="noopener">Mở link tải ↗</a>
              </div>
            </div>`
            )
            .join("")}
        </div>`
      : "";

    const diagramHtml = renderLessonDiagram(item.diagram);
    const widgetHtml = item.widget ? `<div class="lm-widget-box" id="lm-widget-box"></div>` : "";
    const analogyHtml = item.analogy
      ? `<div class="lm-analogy"><strong>Ý chính dễ nhớ</strong>${item.analogy}</div>`
      : "";
    const bulletsHtml = formatKeyPointCards(item.bullets);
    const deepDiveHtml = renderDeepDive(item.deepDive);
    const tableHtml = item.compareTable
      ? `<div class="lm-table-wrap"><table class="lm-table">
          <thead><tr>${item.compareTable.headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
          <tbody>${item.compareTable.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>
        </table></div>`
      : "";
    const hasTabs = Array.isArray(item.codeTabs) && item.codeTabs.length > 0;
    const codeHtml = hasTabs
      ? `<div class="lm-code-wrap">
          <div class="code-toolbar">
            <div class="lm-code-tabs">
              ${item.codeTabs
                .map(
                  (ct, ti) =>
                    `<button type="button" class="lm-code-tab${ti === 0 ? " is-active" : ""}" data-codetab="${ti}">${ct.label}</button>`
                )
                .join("")}
            </div>
            <button type="button" id="btn-lm-copy">Sao chép</button>
          </div>
          <div class="lm-code-note" id="lm-code-note">${item.codeTabs[0].note || ""}</div>
          <pre><code id="lm-code-pre">${escapeHtml(item.codeTabs[0].code)}</code></pre>
        </div>`
      : item.code
        ? `<div class="lm-code-wrap">
            <div class="code-toolbar"><span>Code minh họa</span><button type="button" id="btn-lm-copy">Sao chép</button></div>
            <pre><code id="lm-code-pre">${escapeHtml(item.code)}</code></pre>
          </div>`
        : "";
    const codeExplainHtml = renderCodeExplain(item.codeExplain);
    const calloutHtml = item.callout
      ? `<div class="lm-callout"><strong>${item.callout.title}</strong>${item.callout.text}</div>`
      : "";

    if (item.widget === "hbridge") {
      lmBodyEl.innerHTML = `
        <div class="lm-col">
          <div class="lm-widget-box" id="lm-hb3d-mount"></div>
          ${diagramHtml}
          ${imagesHtml}
        </div>
        <div class="lm-col">
          ${analogyHtml}
          ${bulletsHtml}
          ${deepDiveHtml}
          <div class="lm-widget-box" id="lm-hbctrl-mount"></div>
          ${tableHtml}
          ${codeHtml}
          ${codeExplainHtml}
          ${calloutHtml}
        </div>
      `;
      lmBodyEl.scrollTop = 0;
      mountLessonWidget("hbridge", {
        stageEl: lmBodyEl.querySelector("#lm-hb3d-mount"),
        ctrlEl: lmBodyEl.querySelector("#lm-hbctrl-mount"),
      });
    } else {
      lmBodyEl.innerHTML = `
        <div class="lm-col">
          ${imagesHtml}
          ${diagramHtml}
          ${qrHtml}
          ${widgetHtml}
        </div>
        <div class="lm-col">
          ${analogyHtml}
          ${bulletsHtml}
          ${deepDiveHtml}
          ${tableHtml}
          ${codeHtml}
          ${codeExplainHtml}
          ${calloutHtml}
        </div>
      `;
      lmBodyEl.scrollTop = 0;

      if (item.widget) {
        mountLessonWidget(item.widget, lmBodyEl.querySelector("#lm-widget-box"));
      }
    }
    lmBodyEl.querySelectorAll("[data-lm-img]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const im = item.images[Number(btn.dataset.lmImg)];
        if (im) openLightbox(im.src, `${item.title} — ${im.caption}`);
      });
    });
    lmBodyEl.querySelectorAll("[data-lm-qr]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = item.qrLinks[Number(btn.dataset.lmQr)];
        if (q) openLightbox(q.img, `${q.title} — ${q.url}`);
      });
    });
    let activeCodeText = hasTabs ? item.codeTabs[0].code : item.code || "";
    if (hasTabs) {
      const tabBtns = Array.from(lmBodyEl.querySelectorAll("[data-codetab]"));
      const noteEl = lmBodyEl.querySelector("#lm-code-note");
      const preEl = lmBodyEl.querySelector("#lm-code-pre");
      tabBtns.forEach((tb) => {
        tb.addEventListener("click", () => {
          const ti = Number(tb.dataset.codetab);
          const ct = item.codeTabs[ti];
          if (!ct) return;
          activeCodeText = ct.code;
          tabBtns.forEach((b) => b.classList.toggle("is-active", b === tb));
          if (noteEl) noteEl.textContent = ct.note || "";
          if (preEl) preEl.textContent = ct.code;
        });
      });
    }
    const cpBtn = lmBodyEl.querySelector("#btn-lm-copy");
    if (cpBtn && activeCodeText) {
      cpBtn.addEventListener("click", () => {
        navigator.clipboard?.writeText(activeCodeText);
        cpBtn.textContent = "Đã chép!";
        setTimeout(() => {
          cpBtn.textContent = "Sao chép";
        }, 1400);
      });
    }
  }

  function openLessonModal(modId, kind, idx) {
    const pack = LESSONS[modId];
    if (!pack || !lessonModalEl) return;
    const cards = (pack.cards || []).map((c) => ({ ...c }));
    const gallery = (pack.gallery || []).map((g) => ({ ...g }));
    lessonDeck = [...cards, ...gallery];
    lessonDeckIdx = kind === "gallery" ? cards.length + (idx || 0) : idx || 0;
    if (lessonDeckIdx < 0 || lessonDeckIdx >= lessonDeck.length) lessonDeckIdx = 0;
    renderLessonModalItem();
    lessonModalEl.classList.add("is-open");
    lessonModalEl.setAttribute("aria-hidden", "false");
    if (window.CarStage && window.CarStage.setPaused) window.CarStage.setPaused(true);
    trackClarity("open_lesson", { module: modId, lesson: (lessonDeck[lessonDeckIdx] && lessonDeck[lessonDeckIdx].title) || "" });
  }

  function closeLessonModal() {
    if (lessonWidgetCleanup) {
      lessonWidgetCleanup();
      lessonWidgetCleanup = null;
    }
    if (!lessonModalEl) return;
    lessonModalEl.classList.remove("is-open");
    lessonModalEl.setAttribute("aria-hidden", "true");
    if (window.CarStage && window.CarStage.setPaused) window.CarStage.setPaused(false);
  }

  function stepLessonModal(delta) {
    const next = lessonDeckIdx + delta;
    if (next < 0 || next >= lessonDeck.length) return;
    lessonDeckIdx = next;
    renderLessonModalItem();
  }

  function openLightbox(src, caption) {
    if (!lightboxEl) return;
    lightboxImgEl.src = src;
    lightboxImgEl.alt = caption || "";
    lightboxCapEl.textContent = caption || "";
    lightboxEl.classList.add("is-open");
    lightboxEl.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    if (!lightboxEl) return;
    lightboxEl.classList.remove("is-open");
    lightboxEl.setAttribute("aria-hidden", "true");
  }

  function closeMobileSidebar() {
    sidebarEl.classList.remove("is-open");
    backdropEl.classList.remove("is-open");
  }

  function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // Event Bindings
  document.querySelectorAll(".topnav__item").forEach((btn) => {
    btn.addEventListener("click", () => selectModuleAndStep(activeModuleId, btn.dataset.step, { flyCamera: false }));
  });

  document.querySelectorAll(".layer-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeLayer = btn.dataset.layer;
      document.querySelectorAll(".layer-btn").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.layer === activeLayer);
      });
      window.CarStage.setLayerMode(activeLayer);
    });
  });

  document.getElementById("btn-cam-overview").addEventListener("click", () => {
    if (liveSimActive) stopLiveSim();
    exitFocusMode();
    window.CarStage.resetOverview();
    syncExitFocusButton();
  });

  document.getElementById("btn-cam-autorotate").addEventListener("click", (e) => {
    autoRotateOn = !autoRotateOn;
    e.target.classList.toggle("is-active", autoRotateOn);
    window.CarStage.setAutoRotate(autoRotateOn);
  });

  const btnClosePopEl = document.getElementById("btn-close-pop");
  btnClosePopEl.title = "Đóng & bỏ làm mờ (Esc)";
  btnClosePopEl.addEventListener("click", exitFocusMode);
  if (exitFocusBtnEl) exitFocusBtnEl.addEventListener("click", exitFocusMode);
  document.getElementById("btn-pop-prev").addEventListener("click", () => stepPopover(-1));
  document.getElementById("btn-pop-next").addEventListener("click", () => stepPopover(1));
  document.getElementById("btn-pop-photo").addEventListener("click", () => {
    const mod = getModule(activeModuleId);
    const sp = (mod.subparts || []).find((s) => s.id === activeSubpartId);
    if (sp && sp.photo) openLightbox(sp.photo, `${sp.name} — ${sp.shortDesc}`);
  });
  document.getElementById("btn-close-lightbox").addEventListener("click", closeLightbox);
  lightboxEl.addEventListener("click", (e) => {
    if (e.target === lightboxEl) closeLightbox();
  });
  if (btnCloseLessonModalEl) btnCloseLessonModalEl.addEventListener("click", closeLessonModal);
  if (lessonModalEl) {
    lessonModalEl.addEventListener("click", (e) => {
      if (e.target === lessonModalEl) closeLessonModal();
    });
  }
  if (btnLmPrevEl) btnLmPrevEl.addEventListener("click", () => stepLessonModal(-1));
  if (btnLmNextEl) btnLmNextEl.addEventListener("click", () => stepLessonModal(1));

  btnPrevEl.addEventListener("click", () => stepRelative(-1));
  btnNextEl.addEventListener("click", () => stepRelative(1));

  document.getElementById("btn-theme-toggle").addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    applyTheme(isDark ? "light" : "dark");
  });

  document.getElementById("btn-search").addEventListener("click", openSearch);
  document.getElementById("btn-close-search").addEventListener("click", closeSearch);
  searchModalEl.addEventListener("click", (e) => {
    if (e.target === searchModalEl) closeSearch();
  });
  searchInputEl.addEventListener("input", (e) => renderSearchResults(e.target.value));

  document.getElementById("btn-mobile-menu").addEventListener("click", () => {
    sidebarEl.classList.toggle("is-open");
    backdropEl.classList.toggle("is-open");
  });
  backdropEl.addEventListener("click", closeMobileSidebar);

  function syncLiveSimHud() {
    if (appShellEl) appShellEl.classList.toggle("is-sim-view", liveSimActive);
    if (liveSimHudEl) liveSimHudEl.hidden = !liveSimActive;
    if (liveSimBtnEl) {
      liveSimBtnEl.classList.toggle("is-active", liveSimActive);
      liveSimBtnEl.innerHTML = liveSimActive
        ? `<span>■ Thoát Giả lập 3D</span><small>Quay về chế độ giải phẫu</small>`
        : `<span>▶ Giả lập Xe 3D</span><small>Sa bàn Mê cung &amp; Cài đặt</small>`;
    }
    if (simSubtabsEl) simSubtabsEl.hidden = false;
    if (simTabCtrlEl) simTabCtrlEl.hidden = liveSimTabUi !== "ctrl";
    if (simTabAdvEl) simTabAdvEl.hidden = liveSimTabUi !== "adv";
    if (liveSimRulesEl) liveSimRulesEl.hidden = false;
    if (simSensorCfgPanelEl) simSensorCfgPanelEl.hidden = false;
    if (simAntiStuckSecEl) simAntiStuckSecEl.hidden = false;
    if (liveSimDpadEl) liveSimDpadEl.hidden = liveSimModeUi !== "manual";
    if (simAntiStuckBtnEl) {
      simAntiStuckBtnEl.classList.toggle("is-active", liveAntiStuckUi);
      simAntiStuckBtnEl.innerHTML = `<span>↩ Tự lùi chống kẹt</span><em class="sim-switch-pill">${liveAntiStuckUi ? "BẬT" : "TẮT"}</em>`;
    }
    if (liveSimHudEl) {
      liveSimHudEl.querySelectorAll("[data-sim-mode]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.simMode === liveSimModeUi);
      });
      liveSimHudEl.querySelectorAll("[data-sim-tab]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.simTab === liveSimTabUi);
      });
      liveSimHudEl.querySelectorAll("[data-sim-rule]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.simRule === liveSimRuleUi);
      });
    }
    setTimeout(() => {
      if (window.CarStage && window.CarStage.resize) window.CarStage.resize();
    }, 60);
  }

  function updateLiveSimTelemetry(tele) {
    if (!tele) return;
    if (simLeftEl) simLeftEl.textContent = tele.leftOff ? "TẮT" : `${tele.leftCm} cm`;
    if (simFrontEl) simFrontEl.textContent = `${tele.frontCm} cm`;
    if (simRightEl) simRightEl.textContent = tele.rightOff ? "TẮT" : `${tele.rightCm} cm`;
    if (simStatusEl) simStatusEl.textContent = tele.action || "";
  }

  function startLiveSim(mode = "auto", rule = liveSimRuleUi) {
    liveSimActive = true;
    liveSimModeUi = mode || "auto";
    liveSimRuleUi = rule || "left";
    exitFocusMode();
    if (window.CarStage && window.CarStage.setLiveSimMode) {
      window.CarStage.setLiveSimMode(liveSimModeUi, { rule: liveSimRuleUi, antiStuck: liveAntiStuckUi });
    }
    syncLiveSimHud();
    trackClarity("start_live_sim", { sim_mode: liveSimModeUi, sim_rule: liveSimRuleUi });
  }

  function stopLiveSim() {
    if (!liveSimActive) return;
    liveSimActive = false;
    pressedDriveKeys.clear();
    if (window.CarStage && window.CarStage.setLiveSimMode) {
      window.CarStage.setLiveSimMode("off");
    }
    syncLiveSimHud();
    trackClarity("start_live_sim", { sim_mode: liveSimModeUi, sim_rule: liveSimRuleUi });
  }

  function updateManualDriveFromKeys() {
    if (!liveSimActive || liveSimModeUi !== "manual" || !window.CarStage || !window.CarStage.setManualDrive) return;
    let fwd = 0;
    let turn = 0;
    if (pressedDriveKeys.has("KeyW") || pressedDriveKeys.has("ArrowUp")) fwd += 1;
    if (pressedDriveKeys.has("KeyS") || pressedDriveKeys.has("ArrowDown")) fwd -= 1;
    if (pressedDriveKeys.has("KeyA") || pressedDriveKeys.has("ArrowLeft")) turn += 1;
    if (pressedDriveKeys.has("KeyD") || pressedDriveKeys.has("ArrowRight")) turn -= 1;
    window.CarStage.setManualDrive(fwd, turn);
  }

  if (liveSimBtnEl) {
    liveSimBtnEl.addEventListener("click", () => {
      if (liveSimActive) stopLiveSim();
      else startLiveSim(liveSimModeUi, liveSimRuleUi);
    });
  }
  if (liveSimHudEl) {
    liveSimHudEl.querySelectorAll("[data-sim-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        liveSimModeUi = btn.dataset.simMode;
        if (window.CarStage && window.CarStage.setLiveSimMode) {
          window.CarStage.setLiveSimMode(liveSimModeUi, { rule: liveSimRuleUi });
        }
        syncLiveSimHud();
        trackClarity("sim_mode_change", { sim_mode: liveSimModeUi });
      });
    });
    liveSimHudEl.querySelectorAll("[data-sim-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        liveSimTabUi = btn.dataset.simTab;
        syncLiveSimHud();
      });
    });
    liveSimHudEl.querySelectorAll("[data-sim-rule]").forEach((btn) => {
      btn.addEventListener("click", () => {
        liveSimRuleUi = btn.dataset.simRule;
        if (window.CarStage && window.CarStage.setLiveSimMode) {
          window.CarStage.setLiveSimMode(liveSimModeUi, { rule: liveSimRuleUi });
        }
        syncLiveSimHud();
        trackClarity("sim_rule_change", { sim_rule: liveSimRuleUi });
      });
    });
    const simResetBtn = document.getElementById("btn-sim-reset");
    if (simSensorCfgPanelEl) {
      const cfgL = document.getElementById("cfg-turn-left");
      const cfgF = document.getElementById("cfg-turn-front");
      const cfgR = document.getElementById("cfg-turn-right");
      const cfgOpenF = document.getElementById("cfg-open-front");
      const cfgOpenS = document.getElementById("cfg-open-side");
      const cfgStuck = document.getElementById("cfg-stuck-delay");
      const cfgRev = document.getElementById("cfg-rev-dur");
      const cfgTimeout = document.getElementById("cfg-sensor-timeout");
      const valL = document.getElementById("cfg-turn-left-val");
      const valF = document.getElementById("cfg-turn-front-val");
      const valR = document.getElementById("cfg-turn-right-val");
      const valOpenF = document.getElementById("cfg-open-front-val");
      const valOpenS = document.getElementById("cfg-open-side-val");
      const valStuck = document.getElementById("cfg-stuck-delay-val");
      const valRev = document.getElementById("cfg-rev-dur-val");
      const valTimeout = document.getElementById("cfg-sensor-timeout-val");
      const pushCfg = () => {
        const leftCm = Number(cfgL ? cfgL.value : 32);
        const frontCm = Number(cfgF ? cfgF.value : 46);
        const rightCm = Number(cfgR ? cfgR.value : 32);
        const openFrontCm = Number(cfgOpenF ? cfgOpenF.value : 75);
        const openSideCm = Number(cfgOpenS ? cfgOpenS.value : 62);
        const stuckDelay = Number(cfgStuck ? cfgStuck.value : 1.0);
        const revDur = Number(cfgRev ? cfgRev.value : 1.2);
        const timeoutMs = Number(cfgTimeout ? cfgTimeout.value : 24);
        const maxCmApprox = Math.round((timeoutMs * 1000) / 58.2);
        if (valL) valL.textContent = `${leftCm} cm`;
        if (valF) valF.textContent = `${frontCm} cm`;
        if (valR) valR.textContent = `${rightCm} cm`;
        if (valOpenF) valOpenF.textContent = `${openFrontCm} cm`;
        if (valOpenS) valOpenS.textContent = `${openSideCm} cm`;
        if (valStuck) valStuck.textContent = `${stuckDelay.toFixed(1)} s`;
        if (valRev) valRev.textContent = `${revDur.toFixed(1)} s`;
        if (valTimeout) valTimeout.textContent = `${timeoutMs} ms · ~${maxCmApprox} cm`;
        if (window.CarStage && window.CarStage.setSensorThresholds) {
          window.CarStage.setSensorThresholds({
            leftCm,
            frontCm,
            rightCm,
            openFrontCm,
            openSideCm,
            stuckDelay,
            revDur,
            timeoutMs
          });
        }
      };
      [cfgL, cfgF, cfgR, cfgOpenF, cfgOpenS, cfgStuck, cfgRev, cfgTimeout].forEach((el) => el && el.addEventListener("input", pushCfg));
      const cfgDefaultBtn = document.getElementById("btn-sim-cfg-default");
      if (cfgDefaultBtn) {
        cfgDefaultBtn.addEventListener("click", () => {
          if (cfgL) cfgL.value = "32";
          if (cfgF) cfgF.value = "46";
          if (cfgR) cfgR.value = "32";
          if (cfgOpenF) cfgOpenF.value = "75";
          if (cfgOpenS) cfgOpenS.value = "62";
          if (cfgStuck) cfgStuck.value = "1.0";
          if (cfgRev) cfgRev.value = "1.2";
          if (cfgTimeout) cfgTimeout.value = "24";
          pushCfg();
        });
      }
    }
    if (simAntiStuckBtnEl) {
      simAntiStuckBtnEl.addEventListener("click", () => {
        liveAntiStuckUi = !liveAntiStuckUi;
        if (window.CarStage && window.CarStage.setAntiStuck) {
          window.CarStage.setAntiStuck(liveAntiStuckUi);
        }
        syncLiveSimHud();
      });
    }
    if (simResetBtn) {
      simResetBtn.addEventListener("click", () => {
        if (window.CarStage && window.CarStage.resetLiveSimPose) window.CarStage.resetLiveSimPose();
      });
    }
    const simCloseBtn = document.getElementById("btn-sim-close");
    if (simCloseBtn) {
      simCloseBtn.addEventListener("click", stopLiveSim);
    }
    liveSimHudEl.querySelectorAll(".dpad-btn").forEach((btn) => {
      const parts = (btn.dataset.drive || "0,0").split(",").map(Number);
      const send = (f, t) => {
        if (window.CarStage && window.CarStage.setManualDrive) window.CarStage.setManualDrive(f, t);
      };
      btn.addEventListener("pointerdown", () => send(parts[0], parts[1]));
      btn.addEventListener("pointerup", () => send(0, 0));
      btn.addEventListener("pointerleave", () => send(0, 0));
    });
  }

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (searchModalEl.classList.contains("is-open")) closeSearch();
      else openSearch();
      return;
    }
    if (e.key === "Escape") {
      if (lightboxEl && lightboxEl.classList.contains("is-open")) {
        closeLightbox();
        return;
      }
      if (lessonModalEl && lessonModalEl.classList.contains("is-open")) {
        closeLessonModal();
        return;
      }
      if (searchModalEl && searchModalEl.classList.contains("is-open")) {
        closeSearch();
        return;
      }
      if (sidebarEl && sidebarEl.classList.contains("is-open")) {
        closeMobileSidebar();
        return;
      }
      if (liveSimActive) {
        stopLiveSim();
        return;
      }
      const snap = window.CarStage && window.CarStage.getDebugSnapshot ? window.CarStage.getDebugSnapshot() : null;
      const hadFocus = Boolean(popoverOpen || (snap && (snap.focusedModuleId || snap.selectedWireId)));
      exitFocusMode();
      if (!hadFocus && window.CarStage && window.CarStage.resetOverview) {
        window.CarStage.resetOverview();
      }
      return;
    }
    if (document.activeElement && ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
    if (liveSimActive && liveSimModeUi === "manual" && ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
      pressedDriveKeys.add(e.code);
      updateManualDriveFromKeys();
      return;
    }
    if (lessonModalEl && lessonModalEl.classList.contains("is-open")) {
      if (e.key === "ArrowRight") {
        stepLessonModal(1);
        return;
      }
      if (e.key === "ArrowLeft") {
        stepLessonModal(-1);
        return;
      }
    }
    if (e.key === "ArrowRight") stepRelative(1);
    if (e.key === "ArrowLeft") stepRelative(-1);
  });

  document.addEventListener("keyup", (e) => {
    if (pressedDriveKeys.has(e.code)) {
      pressedDriveKeys.delete(e.code);
      updateManualDriveFromKeys();
    }
  });

  // Boot: paint UI shell & lesson cards immediately, defer heavy WebGL 3D init to next frame for faster LCP!
  initTheme();
  selectModuleAndStep(activeModuleId, activeStep, { flyCamera: false, openFirstSubpart: false, isolate: false });
  const initThemeName = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  requestAnimationFrame(() => {
    if (!window.CarStage || !window.CarStage.init) return;
    window.CarStage.init(carContainerEl, {
      onSelect: (modId) => {
        hideTooltip();
        if (liveSimActive) stopLiveSim();
        selectModuleAndStep(modId, activeStep, { flyCamera: true, openFirstSubpart: true, isolate: true });
      },
      onHover: (modId, e) => showTooltip(modId, e),
      onProjectHotspots: updateProjectedHotspots,
      onSelectWire: (wireId) => {
        hideTooltip();
        selectWire(wireId);
      },
      onHoverWire: (wireId, e) => showWireTooltip(wireId, e),
      onProjectWirePoint: updateProjectedWirePoint,
      onClearSelection: () => exitFocusMode(),
      onSimTelemetry: updateLiveSimTelemetry
    });
    window.CarStage.setTheme(initThemeName);
    window.CarStage.setActiveModule(activeModuleId, false, false);
    window.CarStage.resetOverview();
  });
  window.MazeBotApp = {
    openLive3DSim: (mode, rule) => startLiveSim(mode, rule)
  };
})();
