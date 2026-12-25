/**
 * Arknights: Endfield v2.1 — Universal Multi-Scenario Adaptation Controller
 */
import {
  EASINGS,
  runBootCurtain,
  flickerLock,
  revealSectionTitle,
  prefersReducedMotion,
} from '../assets/endfield-motion.js';
import { createMountainModel, renderMountainCropSvg } from '../assets/contours/terrain-engine.js';

const OS_META = {
  macos: {
    label: 'macOS',
    cmdKey: '⌘K',
    altPrev: '⌥Q',
    altNext: '⌥E',
    fontStack: 'UI: Saira (wdth 112%/125%, SIL OFL) + HarmonyOS Sans SC / PingFang SC | Code: SF Mono',
    note: 'macOS：西文/数字/眉标统一由 Saira 可变宽度轴承担（还原官网 Novecento Wide 宽体工业感），中文落至 HarmonyOS Sans SC / Noto Sans SC / 苹方；快捷键采用 ⌘ 键帽。',
  },
  windows: {
    label: 'Windows',
    cmdKey: 'Ctrl+K',
    altPrev: 'Alt+Q',
    altNext: 'Alt+E',
    fontStack: 'UI: Saira (wdth 112%/125%, SIL OFL) + HarmonyOS Sans SC / Microsoft YaHei UI | Code: Cascadia Mono',
    note: 'Windows：同样以 Saira 置于字体链首位确保全平台工业西文与数字一致，中文使用自托管 HarmonyOS Sans SC / 思源黑体（或回落微软雅黑 UI）；键帽自动切换为 Ctrl。',
  },
  ios: {
    label: 'iOS',
    cmdKey: '触控搜索',
    altPrev: '滑动',
    altNext: '滑动',
    fontStack: 'UI: Saira (wdth 112%/125%) + PingFang SC (15px 最小正文) | Code: SF Mono',
    note: 'iOS：打包 32KB Saira 变量子集覆盖英文/编号/数字，中文直接走系统 PingFang SC 兼顾包体与 Dynamic Type；自动隐藏键盘键帽并切换为底部胶囊 Dock。',
  },
  android: {
    label: 'Android',
    cmdKey: '触控搜索',
    altPrev: '滑动',
    altNext: '滑动',
    fontStack: 'UI: Saira (wdth 112%/125%) + HarmonyOS Sans SC / Noto Sans CJK SC (15px 正文)',
    note: 'Android：Saira 承担所有宽体标签与等宽数字，中文走系统 Noto Sans CJK SC / 鸿蒙黑体；48dp 触控热区与低噪等高线适配小屏。',
  },
};

const OPS_NODES = {
  ingest: {
    name: '边缘采集网关 · INGEST-01',
    zone: 'ap-east-1 // EDGE',
    status: 'HEALTHY',
    qps: 4280,
    latency: '11.4 ms',
    cpu: 42,
    mem: 58,
    summary: '采用严格 90° 正交链路连接流处理节点，点击任意节点观察 [ ] 四角瞄准括号平滑锁定当前焦点。',
  },
  transform: {
    name: '流式转换引擎 · STREAM-04',
    zone: 'ap-east-1 // CORE',
    status: 'SCALING',
    qps: 4195,
    latency: '18.2 ms',
    cpu: 74,
    mem: 69,
    summary: '高密度桌面工作台采用“深炭外壳 (#171717) + 白天混凝土工作画布 (#F2F2F2)”同屏双极结构。',
  },
  store: {
    name: '列式时序存储 · TSDB-09',
    zone: 'ap-east-1 // STORAGE',
    status: 'HEALTHY',
    qps: 3910,
    latency: '6.8 ms',
    cpu: 36,
    mem: 81,
    summary: '表头与统计栏采用边界内齐平 -45° 微斜纹，数值强制 tabular-nums 等宽不抖动。',
  },
};

const OPS_SERVICES = [
  { id: 'SVC-101', name: '边缘路由代理', en: 'edge-router', env: 'prod', p99: '11.4ms', rps: '4,280', health: '99.98%' },
  { id: 'SVC-104', name: '实时特征聚合', en: 'feature-stream', env: 'prod', p99: '18.2ms', rps: '3,910', health: '99.91%' },
  { id: 'SVC-208', name: '向量索引构建', en: 'vector-indexer', env: 'staging', p99: '44.6ms', rps: '820', health: '99.40%' },
  { id: 'SVC-312', name: '计费清分任务', en: 'billing-ledger', env: 'prod', p99: '9.1ms', rps: '1,450', health: '100.0%' },
  { id: 'SVC-409', name: '灰度回放沙箱', en: 'canary-replay', env: 'canary', p99: '27.8ms', rps: '310', health: '98.75%' },
];

const RELEASES = [
  {
    ver: 'v2.4.0 // ENGINE',
    title: '冷启动延迟下降 42%，支持全球 18 节点自动调度',
    tag: 'PERFORMANCE',
    body: '通过预热轻量沙箱镜像与正交路由调度算法，边缘函数冷启动 P95 降至 38ms。抽屉展开采用 cubic-bezier(0.22, 1, 0.36, 1) 零回弹阻尼滑入。',
  },
  {
    ver: 'v2.3.2 // SECURITY',
    title: '零信任密钥隔离与多租户合规审计日志上线',
    tag: 'COMPLIANCE',
    body: '支持按区域与环境粒度配置加密边界，所有审计表使用瑞士无框表格与 tabular-nums 等宽时间戳。',
  },
  {
    ver: 'v2.3.0 // SDK',
    title: 'TypeScript / Rust 统一工作流编排 SDK 发布',
    tag: 'DEVELOPER UX',
    body: '一套声明式拓扑同时生成生产管道与实时可观测看板，自动适配桌面端与移动端只读巡检视图。',
  },
];

const PHONE_RECORDS = [
  { id: 'tx1', title: '东京边缘集群月度账单', meta: '今天 14:20 · 自动扣款', amount: '-¥ 1,280.00', cat: 'infra', unread: true },
  { id: 'tx2', title: '智能温控传感阵列固件', meta: '今天 11:05 · OTA v4.2', amount: '已同步', cat: 'device', unread: true },
  { id: 'tx3', title: '团队年度订阅续费', meta: '昨天 19:42 · 企业账户', amount: '-¥ 6,400.00', cat: 'infra', unread: false },
  { id: 'tx4', title: '工业网关电池校准完成', meta: '12-23 · 节点 #08', amount: '98% SOC', cat: 'device', unread: false },
];

function animateNumber(el, from, to, prefix = '', suffix = '', duration = 360) {
  if (!el) return;
  if (prefersReducedMotion()) {
    el.textContent = `${prefix}${to.toLocaleString()}${suffix}`;
    return;
  }
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(from + (to - from) * eased);
    el.textContent = `${prefix}${val.toLocaleString()}${suffix}`;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function initShowcase() {
  const root = document.documentElement;
  const mountain = createMountainModel(202607);
  const curtain = document.getElementById('demo-boot-curtain');
  const toastEl = document.getElementById('ef-toast');
  const toastMsg = document.getElementById('ef-toast-msg');
  let toastTimer = null;

  const showToast = (msg) => {
    if (!toastEl || !toastMsg) return;
    toastMsg.textContent = msg;
    toastEl.classList.add('is-visible');
    flickerLock(toastEl, { duration: 320 });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
  };

  // ---------- 1. Animated Gliding Scenario Tabs ----------
  const scenarioTabs = Array.from(document.querySelectorAll('[data-scenario-tab]'));
  const scenarioPanels = Array.from(document.querySelectorAll('[data-scenario-panel]'));
  const tabGlider = document.getElementById('ctx-tabs-glider');

  const positionGlider = (activeBtn) => {
    if (!tabGlider || !activeBtn) return;
    tabGlider.style.width = `${activeBtn.offsetWidth}px`;
    tabGlider.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
  };

  const activateScenario = (id) => {
    let activeBtn = null;
    scenarioTabs.forEach((btn) => {
      const active = btn.dataset.scenarioTab === id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      if (active) activeBtn = btn;
    });
    positionGlider(activeBtn);
    scenarioPanels.forEach((p) => {
      const active = p.dataset.scenarioPanel === id;
      p.classList.toggle('is-active', active);
      if (active) {
        p.querySelectorAll('.ef-section-title').forEach((el) => revealSectionTitle(el, { replay: true }));
      }
    });
  };

  scenarioTabs.forEach((b) => b.addEventListener('click', () => activateScenario(b.dataset.scenarioTab)));
  window.addEventListener('resize', () => {
    const cur = document.querySelector('[data-scenario-tab].is-active');
    positionGlider(cur);
  });

  // ---------- 2. Global Context Variable Controls (Viewport / OS / Polarity / Domain) ----------
  const deviceLabel = document.getElementById('device-bar-label');
  const osNoteEl = document.getElementById('typo-os-note');
  const osStackEl = document.getElementById('typo-os-stack');

  const syncContextReadouts = () => {
    const vp = root.getAttribute('data-ef-viewport') || 'desktop';
    const os = root.getAttribute('data-ef-os') || 'macos';
    const pol = root.getAttribute('data-ef-polarity') || 'light';
    const dom = root.getAttribute('data-ef-domain') || 'endfield-yellow';
    const meta = OS_META[os] || OS_META.macos;

    if (deviceLabel) {
      const vpW = vp === 'mobile' ? '390px Mobile' : vp === 'tablet' ? '820px Tablet' : 'Desktop Fluid';
      deviceLabel.textContent = `${meta.label} · ${vpW} · ${pol.toUpperCase()} · ${dom}`;
    }
    document.querySelectorAll('[data-os-cmd]').forEach((el) => {
      el.textContent = meta.cmdKey;
    });
    if (osNoteEl) osNoteEl.textContent = meta.note;
    if (osStackEl) osStackEl.textContent = meta.fontStack;
  };

  const bindVarGroup = (attr, selector, onChange) => {
    const btns = Array.from(document.querySelectorAll(selector));
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.val;
        root.setAttribute(attr, val);
        if (attr === 'data-ef-polarity') root.setAttribute('data-theme', val);
        btns.forEach((b) => b.classList.toggle('is-active', b === btn));
        syncContextReadouts();
        onChange?.(val);
      });
    });
  };

  bindVarGroup('data-ef-viewport', '[data-var-viewport]', (v) => {
    showToast(`视口切换 → ${v.toUpperCase()}（布局与字号已自动适配）`);
  });
  bindVarGroup('data-ef-os', '[data-var-os]', (v) => {
    showToast(`系统语境 → ${OS_META[v].label}（字体栈与交互提示已同步）`);
  });
  bindVarGroup('data-ef-polarity', '[data-var-polarity]', (v) => {
    showToast(`昼夜极性 → ${v === 'dark' ? '黑夜深炭 Charcoal' : '白天混凝土 Concrete'}`);
  });
  bindVarGroup('data-ef-domain', '[data-var-domain]', (v) => {
    showToast(`软件主题色 → ${v}（亮底 WCAG AA 墨色自动校准）`);
  });

  // ---------- 3. Procedural Mountain Contours (Hero + Console + Interactive Studio) ----------
  const heroTerrainBox = document.getElementById('hero-terrain-backdrop');
  const opsTerrainBox = document.getElementById('ops-terrain-backdrop');
  const phoneTerrainBox = document.getElementById('phone-terrain-backdrop');
  const studioCanvas = document.getElementById('terrain-studio-canvas');
  const studioCoords = document.getElementById('terrain-studio-coords');

  let cropState = { x: 3.15, y: 2.25, zoom: 2.35, levels: 11 };

  const renderAllTerrains = (animate = false) => {
    if (animate && heroTerrainBox) {
      heroTerrainBox.classList.add('is-swapping');
      setTimeout(() => heroTerrainBox.classList.remove('is-swapping'), 160);
    }
    if (heroTerrainBox) {
      heroTerrainBox.innerHTML = renderMountainCropSvg(mountain, {
        width: 1120,
        height: 460,
        cropX: cropState.x,
        cropY: cropState.y,
        zoom: cropState.zoom,
        levels: cropState.levels,
        cols: 76,
        rows: 36,
        minorOpacity: 0.08,
        majorOpacity: 0.15,
        showTicks: true,
      });
    }
    if (opsTerrainBox) {
      opsTerrainBox.innerHTML = renderMountainCropSvg(mountain, {
        width: 820,
        height: 360,
        cropX: cropState.x + 2.4,
        cropY: cropState.y + 1.7,
        zoom: 2.6,
        levels: 9,
        cols: 62,
        rows: 32,
        minorOpacity: 0.055,
        majorOpacity: 0.11,
      });
    }
    if (phoneTerrainBox) {
      phoneTerrainBox.innerHTML = renderMountainCropSvg(mountain, {
        width: 390,
        height: 150,
        cropX: cropState.x + 4.1,
        cropY: cropState.y + 0.9,
        zoom: 1.9,
        levels: 7,
        cols: 42,
        rows: 20,
        minorOpacity: 0.06,
        majorOpacity: 0.12,
      });
    }
    if (studioCanvas) {
      studioCanvas.innerHTML = renderMountainCropSvg(mountain, {
        width: 660,
        height: 310,
        cropX: cropState.x,
        cropY: cropState.y,
        zoom: cropState.zoom,
        levels: cropState.levels,
        cols: 72,
        rows: 38,
        minorOpacity: 0.14,
        majorOpacity: 0.28,
        showTicks: true,
      });
    }
    if (studioCoords) {
      studioCoords.textContent = `CROP (${cropState.x.toFixed(2)}, ${cropState.y.toFixed(2)}) · ZOOM ${cropState.zoom.toFixed(2)}× · ${cropState.levels} LEVELS`;
    }
  };

  const randomizeCrop = () => {
    cropState.x = +(Math.random() * 14 + 0.5).toFixed(2);
    cropState.y = +(Math.random() * 14 + 0.5).toFixed(2);
    cropState.zoom = +(1.6 + Math.random() * 1.6).toFixed(2);
    syncTerrainSliders();
    renderAllTerrains(true);
    showToast(`已随机截取山体切片 (${cropState.x.toFixed(1)}, ${cropState.y.toFixed(1)})`);
  };

  const slX = document.getElementById('sl-crop-x');
  const slY = document.getElementById('sl-crop-y');
  const slZ = document.getElementById('sl-crop-zoom');
  const slL = document.getElementById('sl-crop-levels');
  const syncTerrainSliders = () => {
    if (slX) slX.value = cropState.x;
    if (slY) slY.value = cropState.y;
    if (slZ) slZ.value = cropState.zoom;
    if (slL) slL.value = cropState.levels;
  };
  [slX, slY, slZ, slL].forEach((sl) => {
    sl?.addEventListener('input', () => {
      cropState.x = parseFloat(slX.value);
      cropState.y = parseFloat(slY.value);
      cropState.zoom = parseFloat(slZ.value);
      cropState.levels = parseInt(slL.value, 10);
      renderAllTerrains(false);
    });
  });

  document.getElementById('hero-random-terrain')?.addEventListener('click', randomizeCrop);
  document.getElementById('lab-random-terrain')?.addEventListener('click', randomizeCrop);

  // ---------- 4. Scenario 01: Web Rail, Billing Switch & Slide-Over Docs Drawer ----------
  const webRail = document.getElementById('web-rail');
  document.getElementById('web-rail-toggle')?.addEventListener('click', () => {
    webRail?.classList.toggle('is-expanded');
  });

  const billingSwitch = document.getElementById('billing-switch');
  const priceNum = document.getElementById('web-price-num');
  const priceNote = document.getElementById('web-price-note');
  let isAnnual = false;
  billingSwitch?.querySelectorAll('button').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const nextAnnual = idx === 1;
      if (nextAnnual === isAnnual) return;
      const oldVal = isAnnual ? 390 : 490;
      const newVal = nextAnnual ? 390 : 490;
      isAnnual = nextAnnual;
      billingSwitch.dataset.index = String(idx);
      billingSwitch.querySelectorAll('button').forEach((b, i) => b.classList.toggle('is-active', i === idx));
      animateNumber(priceNum, oldVal, newVal, '¥ ', '/月');
      if (priceNote) priceNote.textContent = isAnnual ? '按年结算已享 8 折 · 含 18 全球边缘节点' : '按月灵活计费 · 随时升降配无锁定期';
    });
  });

  // Slide-over Drawer
  const scrim = document.getElementById('ef-modal-scrim');
  const drawer = document.getElementById('ef-drawer');
  const openDrawer = (title, tag, body) => {
    document.getElementById('drawer-tag').textContent = tag;
    document.getElementById('drawer-title').textContent = title;
    document.getElementById('drawer-body').textContent = body;
    scrim?.classList.add('is-open');
    drawer?.classList.add('is-open');
  };
  const closeOverlays = () => {
    scrim?.classList.remove('is-open');
    drawer?.classList.remove('is-open');
    cmdk?.classList.remove('is-open');
  };
  document.getElementById('drawer-close')?.addEventListener('click', closeOverlays);
  scrim?.addEventListener('click', closeOverlays);

  const releaseGrid = document.getElementById('web-release-grid');
  if (releaseGrid) {
    releaseGrid.innerHTML = RELEASES.map(
      (r, idx) => `
      <button type="button" class="web-release-card" data-release-idx="${idx}">
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.65rem;">
            <span class="ef-font-mono" style="font-size:0.75rem;color:var(--ef-yellow);">${r.ver}</span>
            <span class="ef-font-mono" style="font-size:0.75rem;color:var(--ef-ink-3);">${r.tag}</span>
          </div>
          <h3 style="margin:0;font-size:1rem;font-weight:700;line-height:1.4;">${r.title}</h3>
        </div>
        <div class="ef-font-mono" style="font-size:0.75rem;color:var(--ef-ink-3);">点击滑出详情抽屉 →</div>
      </button>`,
    ).join('');
    releaseGrid.querySelectorAll('[data-release-idx]').forEach((card) => {
      card.addEventListener('click', () => {
        const r = RELEASES[Number(card.dataset.releaseIdx)];
        openDrawer(r.title, r.ver, r.body);
      });
    });
  }

  document.getElementById('hero-boot-btn')?.addEventListener('click', () => {
    runBootCurtain(curtain, { onComplete: () => showToast('启动黄幕扫屏完成 · 600ms cubic-bezier(1,0,0.7,1)') });
  });

  // ---------- 5. Scenario 02: Desktop Pro Workspace (Command Palette, Nodes, Filter Table) ----------
  const cmdk = document.getElementById('ef-cmdk');
  const cmdkInput = document.getElementById('ef-cmdk-input');
  const openCmdk = () => {
    scrim?.classList.add('is-open');
    cmdk?.classList.add('is-open');
    setTimeout(() => cmdkInput?.focus(), 60);
  };
  document.getElementById('ops-cmdk-btn')?.addEventListener('click', openCmdk);
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCmdk();
    } else if (e.key === 'Escape') {
      closeOverlays();
    }
  });
  document.querySelectorAll('[data-cmdk-action]').forEach((item) => {
    item.addEventListener('click', () => {
      const act = item.dataset.cmdkAction;
      closeOverlays();
      if (act === 'crop') randomizeCrop();
      else if (act === 'dark') document.querySelector('[data-var-polarity][data-val="dark"]')?.click();
      else if (act === 'light') document.querySelector('[data-var-polarity][data-val="light"]')?.click();
      else if (act === 'mobile') document.querySelector('[data-var-viewport][data-val="mobile"]')?.click();
      else if (act === 'desktop') document.querySelector('[data-var-viewport][data-val="desktop"]')?.click();
    });
  });

  // Pipeline node selection with [ ] reticle & animated telemetry bars
  let activeNodeId = 'ingest';
  const renderOpsNode = () => {
    const info = OPS_NODES[activeNodeId];
    if (!info) return;
    document.getElementById('ops-ins-zone').textContent = info.zone;
    document.getElementById('ops-ins-name').textContent = info.name;
    document.getElementById('ops-ins-status').textContent = info.status;
    document.getElementById('ops-ins-summary').textContent = info.summary;
    document.getElementById('ops-ins-cpu-val').textContent = `${info.cpu}%`;
    document.getElementById('ops-ins-mem-val').textContent = `${info.mem}%`;
    document.getElementById('ops-ins-cpu-bar').style.width = `${info.cpu}%`;
    document.getElementById('ops-ins-mem-bar').style.width = `${info.mem}%`;
    animateNumber(document.getElementById('ops-kpi-qps'), 3200, info.qps, '', ' req/s', 280);
    document.querySelectorAll('[data-ops-node]').forEach((btn) => {
      const a = btn.dataset.opsNode === activeNodeId;
      btn.classList.toggle('ef-reticle-brackets', a);
      btn.classList.toggle('ef-schematic-node--active', a);
    });
  };
  document.querySelectorAll('[data-ops-node]').forEach((b) => {
    b.addEventListener('click', () => {
      activeNodeId = b.dataset.opsNode;
      renderOpsNode();
    });
  });
  renderOpsNode();

  // Filterable Swiss Table with staggered row re-entry
  let opsEnv = 'all';
  const renderOpsTable = () => {
    const tbody = document.getElementById('ops-table-body');
    if (!tbody) return;
    const rows = opsEnv === 'all' ? OPS_SERVICES : OPS_SERVICES.filter((r) => r.env === opsEnv);
    tbody.innerHTML = rows
      .map(
        (r, i) => `
        <tr class="ops-row-animate" style="animation-delay:${i * 45}ms">
          <td class="ef-font-mono">${r.id}</td>
          <td><strong>${r.name}</strong> <span class="ef-font-mono" style="font-size:0.75rem;color:var(--ef-ink-3);margin-left:0.35rem;">${r.en}</span></td>
          <td><span class="ef-font-mono" style="font-size:0.75rem;text-transform:uppercase;">${r.env}</span></td>
          <td class="ef-font-mono">${r.p99}</td>
          <td class="ef-font-mono">${r.rps}</td>
          <td class="ef-font-mono" style="color:var(--ef-yellow-ink);font-weight:700;">${r.health}</td>
        </tr>`,
      )
      .join('');
  };
  document.querySelectorAll('[data-ops-env]').forEach((btn) => {
    btn.addEventListener('click', () => {
      opsEnv = btn.dataset.opsEnv;
      document.querySelectorAll('[data-ops-env]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderOpsTable();
    });
  });
  renderOpsTable();

  document.getElementById('ops-deploy-btn')?.addEventListener('click', () => {
    const info = OPS_NODES[activeNodeId];
    showToast(`已下发配置变更至 ${info.name}`);
  });

  // ---------- 6. Scenario 03: Mobile App (Capsule Dock, Switches, Bottom Sheet) ----------
  const phoneDock = document.getElementById('phone-dock');
  const phoneSheet = document.getElementById('phone-sheet');
  const phoneBackdrop = document.getElementById('phone-sheet-backdrop');
  const phoneListEl = document.getElementById('phone-record-list');
  let phoneTab = 'all';

  const openPhoneSheet = (title, meta, amount) => {
    document.getElementById('sheet-title').textContent = title;
    document.getElementById('sheet-meta').textContent = meta;
    document.getElementById('sheet-amount').textContent = amount;
    phoneBackdrop?.classList.add('is-open');
    phoneSheet?.classList.add('is-open');
  };
  const closePhoneSheet = () => {
    phoneBackdrop?.classList.remove('is-open');
    phoneSheet?.classList.remove('is-open');
  };
  phoneBackdrop?.addEventListener('click', closePhoneSheet);
  document.getElementById('sheet-close-btn')?.addEventListener('click', closePhoneSheet);

  const renderPhoneList = () => {
    if (!phoneListEl) return;
    const list = phoneTab === 'all' ? PHONE_RECORDS : PHONE_RECORDS.filter((r) => r.cat === phoneTab);
    phoneListEl.innerHTML = list
      .map(
        (r, i) => `
        <div class="phone-tx-item ops-row-animate" style="animation-delay:${i * 45}ms" data-tx-id="${r.id}">
          <div>
            <div style="display:flex;align-items:center;gap:0.45rem;">
              ${r.unread ? '<span class="ef-badge-diamond"></span>' : ''}
              <strong style="font-size:0.9375rem;">${r.title}</strong>
            </div>
            <div style="font-size:0.75rem;color:var(--ef-ink-3);margin-top:0.2rem;">${r.meta}</div>
          </div>
          <span class="ef-font-mono" style="font-size:0.875rem;font-weight:700;white-space:nowrap;">${r.amount}</span>
        </div>`,
      )
      .join('');
    phoneListEl.querySelectorAll('[data-tx-id]').forEach((item) => {
      item.addEventListener('click', () => {
        const hit = PHONE_RECORDS.find((x) => x.id === item.dataset.txId);
        if (hit) {
          hit.unread = false;
          renderPhoneList();
          openPhoneSheet(hit.title, hit.meta, hit.amount);
        }
      });
    });
  };

  phoneDock?.querySelectorAll('button').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      phoneTab = btn.dataset.phoneTab;
      phoneDock.dataset.index = String(idx);
      phoneDock.querySelectorAll('button').forEach((b, i) => b.classList.toggle('is-active', i === idx));
      renderPhoneList();
    });
  });
  renderPhoneList();

  document.querySelectorAll('.ef-switch').forEach((sw) => {
    sw.addEventListener('click', () => {
      const next = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', String(next));
      showToast(`${sw.dataset.switchLabel}：${next ? '已开启' : '已关闭'}`);
    });
  });

  // ---------- 7. Scenario 04: Motion Lab Replay Triggers ----------
  document.getElementById('lab-btn-curtain')?.addEventListener('click', () => runBootCurtain(curtain));
  document.getElementById('lab-btn-title')?.addEventListener('click', () => {
    revealSectionTitle(document.getElementById('lab-section-title'), { replay: true });
  });
  document.getElementById('lab-btn-race')?.addEventListener('click', () => {
    [
      ['runner-decel', EASINGS.primaryDecel],
      ['runner-snap', EASINGS.uiSnap],
      ['runner-hero', EASINGS.heroScale],
      ['runner-wipe', EASINGS.curtainWipe],
      ['runner-bad', 'cubic-bezier(0.34, 1.56, 0.64, 1)'],
    ].forEach(([id, easing]) => {
      const el = document.getElementById(id);
      if (!el) return;
      const travel = Math.max(40, (el.parentElement?.clientWidth || 240) - el.clientWidth - 6);
      el.style.transition = 'none';
      el.style.transform = 'translateX(0)';
      void el.offsetWidth;
      el.style.transition = prefersReducedMotion() ? 'none' : `transform 720ms ${easing}`;
      requestAnimationFrame(() => {
        el.style.transform = `translateX(${travel}px)`;
      });
    });
  });

  // Boot state
  syncTerrainSliders();
  renderAllTerrains(false);
  syncContextReadouts();
  activateScenario('web');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initShowcase);
} else {
  initShowcase();
}
