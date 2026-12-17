import {
  getElementByZ,
  getElementCompounds,
  getElementsInSameGroup,
  getElementsInSamePeriod,
} from '../data/elements-index.js';
import { CATEGORY_INFO } from '../data/categories-meta.js';
import {
  escapeHTML,
  formatFormulaHTML,
  formatEquationHTML,
  formatElectronConfigHTML,
  formatTemp,
  STATE_LABELS_JA,
  getElementCPKColor,
} from '../utils/chemistry.js';
import { SceneManager } from '../three/SceneManager.js';
import { buildBohrAtomScene } from '../three/BohrAtomBuilder.js';
import { buildOrbitalCloudScene, ORBITAL_TYPES, getDefaultOrbitalForElement } from '../three/OrbitalCloudBuilder.js';
import { buildCrystalStructureScene } from '../three/CrystalStructureBuilder.js';
import { buildCompoundScene } from '../three/MoleculeBuilder.js';
import { renderStructuralFormulaSVG } from './StructuralFormulaSVG.js';

const SHELL_NAMES = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'];

export class ElementLabView {
  constructor(rootEl, { z, onNavigateElement, onBackToTable, isMastered, toggleMastered }) {
    this.rootEl = rootEl;
    this.z = Number(z) || 6;
    this.onNavigateElement = onNavigateElement;
    this.onBackToTable = onBackToTable;
    this.isMastered = isMastered;
    this.toggleMastered = toggleMastered;

    this.sceneManager = null;
    this.simState = {
      simMode: 'bohr', // bohr | orbital | crystal | compound
      infoTab: 'overview', // overview | highlights | compounds | reactions | trends
      paused: false,
      speed: 1.0,
      studioMode: 'dark',
      tilt3D: true,
      activeIonFormula: null,
      flameActive: false,
      orbitalType: null,
      allotropeId: null,
      compoundId: null,
      spaceFilling: false,
      showLonePairs: true,
      showDipole: true,
      trendScope: 'period', // period | group
      trendMetric: 'ionizationEnergy', // ionizationEnergy | electronegativity | atomicRadius
    };
  }

  render() {
    const el = getElementByZ(this.z) || getElementByZ(6);
    this.z = el.z;
    const compounds = getElementCompounds(el.z);
    if (!this.simState.compoundId || !compounds.some((c) => c.id === this.simState.compoundId)) {
      this.simState.compoundId = compounds[0]?.id || null;
    }
    if (!this.simState.orbitalType) {
      this.simState.orbitalType = getDefaultOrbitalForElement(el);
    }
    const allotropes = el.allotropes || [{ id: el.crystalStructure, nameJa: el.crystalStructure, note: '' }];
    if (!this.simState.allotropeId || !allotropes.some((a) => a.id === this.simState.allotropeId)) {
      this.simState.allotropeId = allotropes[0].id;
    }

    const cat = CATEGORY_INFO[el.category] || CATEGORY_INFO.nonmetal;
    const mastered = this.isMastered(el.z);
    const prevEl = el.z > 1 ? getElementByZ(el.z - 1) : null;
    const nextEl = el.z < 118 ? getElementByZ(el.z + 1) : null;

    this.rootEl.innerHTML = `
      <section class="lab-view" aria-label="${escapeHTML(el.nameJa)} 3D学習ラボ">
        <div class="lab-header-bar">
          <div class="lab-identity">
            <div class="lab-symbol-badge" style="border-color:${el.cpkColor};">
              <span class="z-num">${el.z}</span>
              <span class="sym-main">${escapeHTML(el.symbol)}</span>
            </div>
            <div class="lab-title-block">
              <h1>${escapeHTML(el.nameJa)} <span style="font-weight:400;color:var(--text-secondary);font-size:0.8em;">(${escapeHTML(el.nameEn)})</span></h1>
              <div class="lab-subtitle-meta">
                <span class="chip-tag">${escapeHTML(cat.nameJa)}</span>
                <span class="chip-tag">${el.period}周期 ${el.group}族 (${el.block}ブロック)</span>
                <span class="chip-tag">${el.isTypical ? '典型元素' : '遷移元素'}${el.group12Note ? ' ※12族' : ''}</span>
                <span class="chip-tag">価電子数: ${el.valenceElectrons}</span>
              </div>
            </div>
          </div>

          <div class="lab-nav-actions">
            <button type="button" id="lab-prev-btn" class="btn btn-sm" ${prevEl ? '' : 'disabled'}>
              ← ${prevEl ? `${prevEl.z} ${prevEl.symbol}` : '最初'}
            </button>
            <button type="button" id="lab-next-btn" class="btn btn-sm" ${nextEl ? '' : 'disabled'}>
              ${nextEl ? `${nextEl.z} ${nextEl.symbol}` : '最後'} →
            </button>
            <button type="button" id="lab-mastered-btn" class="btn btn-sm ${mastered ? 'btn-teal is-active' : ''}">
              ${mastered ? '✓ 学習済み' : '学習済みにする'}
            </button>
            <button type="button" id="lab-back-btn" class="btn btn-sm">周期表へ戻る</button>
          </div>
        </div>

        <div class="lab-workspace">
          <!-- Left 3D Stage -->
          <div class="lab-stage-column">
            <div class="lab-mode-tabs" role="tablist" aria-label="3Dシミュレーションモード">
              <button type="button" id="mode-btn-bohr" class="lab-mode-btn ${this.simState.simMode === 'bohr' ? 'is-active' : ''}" data-sim-mode="bohr">① ボーア原子</button>
              <button type="button" id="mode-btn-orbital" class="lab-mode-btn ${this.simState.simMode === 'orbital' ? 'is-active' : ''}" data-sim-mode="orbital">② 量子軌道</button>
              <button type="button" id="mode-btn-crystal" class="lab-mode-btn ${this.simState.simMode === 'crystal' ? 'is-active' : ''}" data-sim-mode="crystal">③ 単体結晶</button>
              <button type="button" id="mode-btn-compound" class="lab-mode-btn ${this.simState.simMode === 'compound' ? 'is-active' : ''}" data-sim-mode="compound">④ 化合物3D</button>
            </div>

            <div class="lab-canvas-shell">
              <div id="three-canvas-host" class="lab-canvas-host"></div>
              <div class="lab-canvas-overlay-top">
                <span class="canvas-badge" id="canvas-mode-caption"></span>
                <span class="canvas-badge">ドラッグ回転 / スクロール拡大</span>
              </div>
              <div class="lab-canvas-legend" id="canvas-legend-strip"></div>
            </div>

            <div class="lab-sim-controls" id="lab-sim-controls"></div>
          </div>

          <!-- Right 5-Tab Info Panel -->
          <div class="lab-info-column">
            <div class="info-tabs-bar" role="tablist" aria-label="元素詳細解説タブ">
              <button type="button" id="tab-btn-overview" class="info-tab-btn ${this.simState.infoTab === 'overview' ? 'is-active' : ''}" data-info-tab="overview">基本・電子構造</button>
              <button type="button" id="tab-btn-highlights" class="info-tab-btn ${this.simState.infoTab === 'highlights' ? 'is-active' : ''}" data-info-tab="highlights">特徴・重要点</button>
              <button type="button" id="tab-btn-compounds" class="info-tab-btn ${this.simState.infoTab === 'compounds' ? 'is-active' : ''}" data-info-tab="compounds">化合物 (${compounds.length})</button>
              <button type="button" id="tab-btn-reactions" class="info-tab-btn ${this.simState.infoTab === 'reactions' ? 'is-active' : ''}" data-info-tab="reactions">結晶・反応式</button>
              <button type="button" id="tab-btn-trends" class="info-tab-btn ${this.simState.infoTab === 'trends' ? 'is-active' : ''}" data-info-tab="trends">周期律グラフ</button>
            </div>
            <div id="info-tab-body" class="info-tab-body"></div>
          </div>
        </div>
      </section>
    `;

    this.initOrUpdateScene(el, compounds, allotropes);
    this.renderSimControls(el, compounds, allotropes);
    this.renderInfoTabContent(el, compounds, allotropes);
    this.bindHeaderEvents(prevEl, nextEl);
  }

  initOrUpdateScene(el, compounds, allotropes) {
    const host = this.rootEl.querySelector('#three-canvas-host');
    if (this.sceneManager) {
      this.sceneManager.destroy();
    }
    this.sceneManager = new SceneManager(host, { studioMode: this.simState.studioMode });
    this.sceneManager.setPaused(this.simState.paused);
    this.sceneManager.setSpeed(this.simState.speed);
    this.refresh3DScene(el, compounds, allotropes);
  }

  refresh3DScene(el, compounds, allotropes) {
    if (!this.sceneManager) return;
    const captionEl = this.rootEl.querySelector('#canvas-mode-caption');
    const legendEl = this.rootEl.querySelector('#canvas-legend-strip');
    const mode = this.simState.simMode;

    if (mode === 'bohr') {
      const activeIon = (el.commonIons || []).find((ion) => ion.formula === this.simState.activeIonFormula) || null;
      buildBohrAtomScene(this.sceneManager, el, {
        tilt3D: this.simState.tilt3D,
        activeIon,
        flameActive: this.simState.flameActive,
      });
      if (captionEl) {
        captionEl.textContent = activeIon
          ? `イオン化 3D: ${el.symbol} → ${activeIon.formula}`
          : `ボーア原子モデル: ${el.symbol} (Z=${el.z})`;
      }
      if (legendEl) {
        const isNoble = el.group === 18;
        legendEl.innerHTML = `
          <span class="cpk-legend-pill"><span class="cpk-dot" style="background:#EF4444"></span>陽子 (${el.z})</span>
          <span class="cpk-legend-pill"><span class="cpk-dot" style="background:#94A3B8"></span>中性子</span>
          <span class="cpk-legend-pill"><span class="cpk-dot" style="background:#38BDF8"></span>内殻電子</span>
          <span class="cpk-legend-pill"><span class="cpk-dot" style="background:${isNoble ? '#34D399' : '#FBBF24'}"></span>${isNoble ? '閉殻電子(価電子0)' : '最外殻電子'}</span>
        `;
      }
    } else if (mode === 'orbital') {
      const usedOrb = buildOrbitalCloudScene(this.sceneManager, el, this.simState.orbitalType);
      const orbMeta = ORBITAL_TYPES.find((o) => o.id === usedOrb);
      if (captionEl) {
        captionEl.textContent = `量子電子軌道クラウド: ${orbMeta ? orbMeta.label : usedOrb}`;
      }
      if (legendEl) {
        legendEl.innerHTML = `
          <span class="cpk-legend-pill"><span class="cpk-dot" style="background:#38BDF8"></span>波動関数 正位相 (+)</span>
          <span class="cpk-legend-pill"><span class="cpk-dot" style="background:#FB923C"></span>波動関数 負位相 (−)</span>
        `;
      }
    } else if (mode === 'crystal') {
      buildCrystalStructureScene(this.sceneManager, el, this.simState.allotropeId);
      const allo = allotropes.find((a) => a.id === this.simState.allotropeId) || allotropes[0];
      if (captionEl) {
        captionEl.textContent = `単体構造: ${allo?.nameJa || el.crystalStructure}`;
      }
      if (legendEl) {
        legendEl.innerHTML = `
          <span class="cpk-legend-pill"><span class="cpk-dot" style="background:${el.cpkColor}"></span>${escapeHTML(el.symbol)} (${escapeHTML(el.nameJa)})</span>
        `;
      }
    } else if (mode === 'compound') {
      const comp = compounds.find((c) => c.id === this.simState.compoundId) || compounds[0];
      if (comp) {
        const usedZs = buildCompoundScene(this.sceneManager, comp, {
          spaceFilling: this.simState.spaceFilling,
          showLonePairs: this.simState.showLonePairs,
          showDipole: this.simState.showDipole,
        });
        if (captionEl) {
          captionEl.innerHTML = `${escapeHTML(comp.nameJa)} (${formatFormulaHTML(comp.formula)}) — ${escapeHTML(comp.geometry)}`;
        }
        if (legendEl) {
          const pills = usedZs.map((uz) => {
            const uel = getElementByZ(uz);
            const col = getElementCPKColor(uz);
            return `<span class="cpk-legend-pill"><span class="cpk-dot" style="background:${col}"></span>${uel ? `${uel.symbol} (${uel.nameJa})` : uz}</span>`;
          });
          if (this.simState.showLonePairs) {
            pills.push('<span class="cpk-legend-pill"><span class="cpk-dot" style="background:#FDE047"></span>非共有電子対</span>');
          }
          legendEl.innerHTML = pills.join('');
        }
      }
    }
  }

  renderSimControls(el, compounds, allotropes) {
    const box = this.rootEl.querySelector('#lab-sim-controls');
    if (!box) return;

    const mode = this.simState.simMode;
    let modeSpecificHTML = '';
    let noteText = '';

    if (mode === 'bohr') {
      const ions = el.commonIons || [];
      const flameObj = el.flameColor || el.dischargeColor;
      modeSpecificHTML = `
        <div class="sim-row">
          <span class="sim-label">軌道表示:</span>
          <button type="button" id="toggle-tilt-btn" class="btn btn-sm ${this.simState.tilt3D ? 'is-active' : ''}">立体3D</button>
          <button type="button" id="toggle-flat-btn" class="btn btn-sm ${!this.simState.tilt3D ? 'is-active' : ''}">平面ボーア</button>
          ${flameObj ? `
            <button type="button" id="toggle-flame-btn" class="btn btn-sm ${this.simState.flameActive ? 'is-active' : ''}">
              ${el.flameColor ? `🔥 炎色反応 (${escapeHTML(flameObj.nameJa)})` : `⚡ 放電発光 (${escapeHTML(flameObj.nameJa)})`}
            </button>
          ` : ''}
        </div>
        ${ions.length > 0 ? `
          <div class="sim-row">
            <span class="sim-label">イオン化シミュレート:</span>
            <button type="button" class="btn btn-sm ${!this.simState.activeIonFormula ? 'is-active' : ''}" data-ion-formula="">中性原子 ${escapeHTML(el.symbol)}</button>
            ${ions.map((ion) => `
              <button type="button" class="btn btn-sm ${this.simState.activeIonFormula === ion.formula ? 'is-active' : ''}" data-ion-formula="${escapeHTML(ion.formula)}">
                ${formatFormulaHTML(ion.formula)}
              </button>
            `).join('')}
          </div>
        ` : ''}
      `;
      const activeIon = ions.find((i) => i.formula === this.simState.activeIonFormula);
      if (activeIon) {
        noteText = `イオン化解説 (${activeIon.formula})：${activeIon.note}`;
      } else if (this.simState.flameActive && flameObj) {
        noteText = `${flameObj.nameJa} (${flameObj.wavelengthNm})：${flameObj.description}`;
      } else {
        noteText = `電子殻配置 [${el.shells.join(', ')}] ／ 最外殻電子 ${el.outermostElectrons}個 ／ 価電子 ${el.valenceElectrons}個`;
      }
    } else if (mode === 'orbital') {
      modeSpecificHTML = `
        <div class="sim-row">
          <span class="sim-label">軌道を選択:</span>
          <select id="orbital-type-select" class="viz-select">
            ${ORBITAL_TYPES.map((o) => `
              <option value="${o.id}" ${this.simState.orbitalType === o.id ? 'selected' : ''}>${escapeHTML(o.label)}</option>
            `).join('')}
          </select>
        </div>
      `;
      noteText = `電子配置 ${el.electronConfig}。青と橙の2色は波動関数ψの正負の位相を表し、色が変わる境界面が「節（電子の存在確率ゼロの面）」です。`;
    } else if (mode === 'crystal') {
      const allo = allotropes.find((a) => a.id === this.simState.allotropeId) || allotropes[0];
      modeSpecificHTML = `
        <div class="sim-row">
          <span class="sim-label">結晶 / 同素体切替:</span>
          ${allotropes.map((a) => `
            <button type="button" class="btn btn-sm ${this.simState.allotropeId === a.id ? 'is-active' : ''}" data-allotrope-id="${escapeHTML(a.id)}">
              ${escapeHTML(a.nameJa)}
            </button>
          `).join('')}
        </div>
      `;
      noteText = allo?.note || '';
    } else if (mode === 'compound') {
      const comp = compounds.find((c) => c.id === this.simState.compoundId) || compounds[0];
      modeSpecificHTML = `
        <div class="sim-row">
          <span class="sim-label">3D表示する化合物:</span>
          <select id="sim-compound-select" class="viz-select" style="max-width:100%;">
            ${compounds.map((c) => `
              <option value="${escapeHTML(c.id)}" ${comp?.id === c.id ? 'selected' : ''}>
                ${escapeHTML(c.formula)} — ${escapeHTML(c.nameJa)}
              </option>
            `).join('')}
          </select>
        </div>
        <div class="sim-row">
          <button type="button" id="toggle-cpk-btn" class="btn btn-sm ${this.simState.spaceFilling ? 'is-active' : ''}">
            ${this.simState.spaceFilling ? '空間充填 (CPK)' : '球棒モデル'}
          </button>
          <button type="button" id="toggle-lp-btn" class="btn btn-sm ${this.simState.showLonePairs ? 'is-active' : ''}">非共有電子対</button>
          <button type="button" id="toggle-dipole-btn" class="btn btn-sm ${this.simState.showDipole ? 'is-active' : ''}">極性ベクトル</button>
        </div>
      `;
      noteText = comp ? `${comp.geometry} ／ ${comp.bondType}（${comp.polarityLabel}）` : '';
    }

    box.innerHTML = `
      <div class="sim-row">
        <button type="button" id="sim-play-btn" class="btn btn-sm">${this.simState.paused ? '▶ 再生' : '⏸ 停止'}</button>
        <button type="button" id="sim-speed-btn" class="btn btn-sm">速度 ${this.simState.speed}x</button>
        <button type="button" id="sim-reset-cam-btn" class="btn btn-sm">視点リセット</button>
        <button type="button" id="sim-bg-btn" class="btn btn-sm">${this.simState.studioMode === 'dark' ? '背景: 暗室' : '背景: 明室'}</button>
      </div>
      ${modeSpecificHTML}
      <div class="sim-note-box">${escapeHTML(noteText)}</div>
    `;

    // Sim Controls Event Bindings
    const orbSel = box.querySelector('#orbital-type-select');
    if (orbSel) orbSel.value = this.simState.orbitalType;

    const compSel = box.querySelector('#sim-compound-select');
    if (compSel && this.simState.compoundId) compSel.value = this.simState.compoundId;

    box.querySelector('#sim-play-btn')?.addEventListener('click', () => {
      this.simState.paused = !this.simState.paused;
      this.sceneManager?.setPaused(this.simState.paused);
      this.renderSimControls(el, compounds, allotropes);
    });
    box.querySelector('#sim-speed-btn')?.addEventListener('click', () => {
      const speeds = [0.5, 1.0, 2.0];
      const next = speeds[(speeds.indexOf(this.simState.speed) + 1) % speeds.length];
      this.simState.speed = next;
      this.sceneManager?.setSpeed(next);
      this.renderSimControls(el, compounds, allotropes);
    });
    box.querySelector('#sim-reset-cam-btn')?.addEventListener('click', () => {
      this.sceneManager?.resetCamera();
    });
    box.querySelector('#sim-bg-btn')?.addEventListener('click', () => {
      this.simState.studioMode = this.simState.studioMode === 'dark' ? 'light' : 'dark';
      this.sceneManager?.setStudioMode(this.simState.studioMode);
      this.renderSimControls(el, compounds, allotropes);
    });

    box.querySelector('#toggle-tilt-btn')?.addEventListener('click', () => {
      this.simState.tilt3D = true;
      this.refresh3DScene(el, compounds, allotropes);
      this.renderSimControls(el, compounds, allotropes);
    });
    box.querySelector('#toggle-flat-btn')?.addEventListener('click', () => {
      this.simState.tilt3D = false;
      this.refresh3DScene(el, compounds, allotropes);
      this.renderSimControls(el, compounds, allotropes);
    });
    box.querySelector('#toggle-flame-btn')?.addEventListener('click', () => {
      this.simState.flameActive = !this.simState.flameActive;
      this.refresh3DScene(el, compounds, allotropes);
      this.renderSimControls(el, compounds, allotropes);
    });
    box.querySelectorAll('[data-ion-formula]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.simState.activeIonFormula = btn.dataset.ionFormula || null;
        this.refresh3DScene(el, compounds, allotropes);
        this.renderSimControls(el, compounds, allotropes);
      });
    });
    box.querySelector('#orbital-type-select')?.addEventListener('change', (e) => {
      this.simState.orbitalType = e.target.value;
      this.refresh3DScene(el, compounds, allotropes);
      this.renderSimControls(el, compounds, allotropes);
    });
    box.querySelectorAll('[data-allotrope-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.simState.allotropeId = btn.dataset.allotropeId;
        this.refresh3DScene(el, compounds, allotropes);
        this.renderSimControls(el, compounds, allotropes);
      });
    });
    box.querySelector('#sim-compound-select')?.addEventListener('change', (e) => {
      this.simState.compoundId = e.target.value;
      this.refresh3DScene(el, compounds, allotropes);
      this.renderSimControls(el, compounds, allotropes);
      if (this.simState.infoTab === 'compounds') {
        this.renderInfoTabContent(el, compounds, allotropes);
      }
    });
    box.querySelector('#toggle-cpk-btn')?.addEventListener('click', () => {
      this.simState.spaceFilling = !this.simState.spaceFilling;
      this.refresh3DScene(el, compounds, allotropes);
      this.renderSimControls(el, compounds, allotropes);
    });
    box.querySelector('#toggle-lp-btn')?.addEventListener('click', () => {
      this.simState.showLonePairs = !this.simState.showLonePairs;
      this.refresh3DScene(el, compounds, allotropes);
      this.renderSimControls(el, compounds, allotropes);
    });
    box.querySelector('#toggle-dipole-btn')?.addEventListener('click', () => {
      this.simState.showDipole = !this.simState.showDipole;
      this.refresh3DScene(el, compounds, allotropes);
      this.renderSimControls(el, compounds, allotropes);
    });
  }

  renderInfoTabContent(el, compounds, allotropes) {
    const body = this.rootEl.querySelector('#info-tab-body');
    if (!body) return;
    const tab = this.simState.infoTab;

    if (tab === 'overview') {
      const shellsHTML = el.shells
        .map((cnt, idx) => `
          <span class="shell-badge ${idx === el.shells.length - 1 ? 'is-outer' : ''}">
            <strong>${SHELL_NAMES[idx]}殻</strong>: ${cnt}個
          </span>
        `)
        .join('');

      body.innerHTML = `
        <div class="summary-callout">${escapeHTML(el.summary)}</div>

        <div>
          <h2 class="info-section-title">基本物理量・定数</h2>
          <div class="props-grid">
            <div class="prop-cell"><span class="prop-label">原子番号 / 原子量</span><span class="prop-val">${el.z} / ${escapeHTML(String(el.atomicMass))}</span></div>
            <div class="prop-cell"><span class="prop-label">常温(25℃)状態</span><span class="prop-val">${STATE_LABELS_JA[el.stateAtSTP] || '未確定'}</span></div>
            <div class="prop-cell"><span class="prop-label">融点</span><span class="prop-val">${escapeHTML(formatTemp(el.meltK))}</span></div>
            <div class="prop-cell"><span class="prop-label">沸点</span><span class="prop-val">${escapeHTML(formatTemp(el.boilK))}</span></div>
            <div class="prop-cell"><span class="prop-label">密度</span><span class="prop-val">${el.density != null ? `${el.density} g/cm³` : '理論/未測'}</span></div>
            <div class="prop-cell"><span class="prop-label">電気陰性度</span><span class="prop-val">${el.electronegativity != null ? el.electronegativity.toFixed(2) : '— (貴ガス等)'}</span></div>
            <div class="prop-cell"><span class="prop-label">第1イオン化エネルギー</span><span class="prop-val">${el.ionizationEnergy != null ? `${el.ionizationEnergy} kJ/mol` : '—'}</span></div>
            <div class="prop-cell"><span class="prop-label">原子半径</span><span class="prop-val">${el.atomicRadius != null ? `${el.atomicRadius} pm` : '理論予測'}</span></div>
          </div>
        </div>

        <div>
          <h2 class="info-section-title">電子殻配置と価電子数</h2>
          <div class="shells-strip">${shellsHTML}</div>
          <p style="margin:0.55rem 0 0 0;font-size:0.88rem;color:var(--text-secondary);">
            軌道表記: <code style="font-family:var(--font-mono);font-weight:700;">${formatElectronConfigHTML(el.electronConfig)}</code>
            ／ <strong>最外殻電子数: ${el.outermostElectrons}</strong> ／ <strong>価電子数: ${el.valenceElectrons}</strong>
            ${el.group === 18 ? '（18族貴ガスは閉殻のため価電子数 0 ！）' : ''}
          </p>
        </div>

        ${(el.commonIons || []).length > 0 ? `
          <div>
            <h2 class="info-section-title">主な酸化数・代表イオン（クリックで3Dイオン化再生）</h2>
            <p style="margin:0 0 0.45rem 0;font-size:0.86rem;color:var(--text-secondary);">
              とりうる酸化数: ${(el.oxidationStates || []).map((o) => (o > 0 ? `+${o}` : `${o}`)).join(', ')}
            </p>
            <div style="display:flex;flex-direction:column;gap:0.4rem;">
              ${el.commonIons.map((ion) => `
                <div class="prop-cell" style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
                  <div>
                    <strong style="font-family:var(--font-mono);color:var(--accent-primary);">${formatFormulaHTML(ion.formula)}</strong>
                    <span style="font-size:0.83rem;color:var(--text-secondary);margin-left:0.4rem;">${escapeHTML(ion.note)}</span>
                  </div>
                  <button type="button" class="btn btn-sm btn-teal" data-trigger-ion="${escapeHTML(ion.formula)}">3Dイオン化を見る</button>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div>
          <h2 class="info-section-title">主な同位体・発見と語源</h2>
          <ul class="bullet-list">
            ${(el.isotopes || []).map((iso) => `<li><strong>質量数 ${escapeHTML(String(iso.mass))}</strong> (${escapeHTML(iso.abundance)})：${escapeHTML(iso.note)}</li>`).join('')}
          </ul>
          <p style="margin:0.6rem 0 0 0;font-size:0.85rem;color:var(--text-secondary);">
            <strong>発見:</strong> ${el.discovery?.year < 0 ? '有史以前' : `${el.discovery?.year}年`}（${escapeHTML(el.discovery?.discoverer || '')}）
            ／ <strong>語源:</strong> ${escapeHTML(el.discovery?.etymology || '')}
          </p>
        </div>
      `;

      body.querySelectorAll('[data-trigger-ion]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.simState.simMode = 'bohr';
          this.simState.activeIonFormula = btn.dataset.triggerIon;
          this.updateModeButtonsUI();
          this.refresh3DScene(el, compounds, allotropes);
          this.renderSimControls(el, compounds, allotropes);
        });
      });
    } else if (tab === 'highlights') {
      const flameObj = el.flameColor || el.dischargeColor;
      body.innerHTML = `
        <div>
          <h2 class="info-section-title">単体の外観・状態</h2>
          <p style="margin:0;font-size:0.92rem;">${escapeHTML(el.appearance)}</p>
        </div>

        ${flameObj ? `
          <div class="flame-swatch-card">
            <div class="flame-color-orb" style="background-color:${flameObj.hex};box-shadow:0 0 12px ${flameObj.hex};"></div>
            <div>
              <div style="font-weight:700;font-size:0.92rem;">
                ${el.flameColor ? '炎色反応' : '放電管発光色'}：${escapeHTML(flameObj.nameJa)} (${escapeHTML(flameObj.wavelengthNm)})
              </div>
              <div style="font-size:0.84rem;color:var(--text-secondary);">${escapeHTML(flameObj.description)}</div>
            </div>
            <button type="button" id="btn-show-flame-3d" class="btn btn-sm btn-primary" style="margin-left:auto;">3D発光を見る</button>
          </div>
        ` : ''}

        <div>
          <h2 class="info-section-title">特筆すべき特徴（化学的・歴史的トピック）</h2>
          <ul class="bullet-list">
            ${(el.highlights || []).map((h) => `<li>${escapeHTML(h)}</li>`).join('')}
          </ul>
        </div>

        <div class="exam-box">
          <h2 class="info-section-title">化学基礎・無機化学 受験重要ポイント</h2>
          <ul class="bullet-list">
            ${(el.examPoints || []).map((p) => `<li>${escapeHTML(p)}</li>`).join('')}
          </ul>
        </div>

        <div class="props-grid" style="grid-template-columns:1fr;">
          <div class="prop-cell"><span class="prop-label">実験室的・工業的製法 / 合成法</span><span style="font-size:0.88rem;">${escapeHTML(el.production)}</span></div>
          <div class="prop-cell"><span class="prop-label">身近な用途・現代技術</span><span style="font-size:0.88rem;">${escapeHTML(el.uses)}</span></div>
          <div class="prop-cell"><span class="prop-label">暗記のコツ・語呂合わせ</span><span style="font-size:0.88rem;font-weight:600;color:var(--accent-primary);">${escapeHTML(el.mnemonic)}</span></div>
        </div>
      `;

      body.querySelector('#btn-show-flame-3d')?.addEventListener('click', () => {
        this.simState.simMode = 'bohr';
        this.simState.flameActive = true;
        this.updateModeButtonsUI();
        this.refresh3DScene(el, compounds, allotropes);
        this.renderSimControls(el, compounds, allotropes);
      });
    } else if (tab === 'compounds') {
      body.innerHTML = `
        <p style="margin:0;font-size:0.88rem;color:var(--text-secondary);">
          ${escapeHTML(el.nameJa)} (${el.symbol}) を含む代表化合物・関連化学種です。「3Dで見る」を押すと左側の3Dビューアで立体構造・結合・極性を回転観察できます。
        </p>
        ${compounds.map((c) => `
          <article class="compound-card ${this.simState.compoundId === c.id ? 'is-selected' : ''}" id="compound-card-${escapeHTML(c.id)}">
            <div class="compound-card-head">
              <div class="compound-formula-title">
                <span class="compound-formula-big">${formatFormulaHTML(c.formula)}</span>
                <span class="compound-name-ja">${escapeHTML(c.nameJa)}</span>
                ${c.rationalFormula ? `<span class="chip-tag">示性式: ${formatFormulaHTML(c.rationalFormula)}</span>` : ''}
              </div>
              <button type="button" class="btn btn-sm btn-primary" data-compound-id="${escapeHTML(c.id)}">3Dで見る</button>
            </div>

            <div class="compound-layout-grid">
              <div class="svg-formula-box">
                ${renderStructuralFormulaSVG(c)}
              </div>
              <div class="compound-meta-table">
                <div class="compound-meta-row"><span class="meta-k">構造式表記</span><span>${escapeHTML(c.structuralText)}</span></div>
                <div class="compound-meta-row"><span class="meta-k">立体形状</span><span><strong>${escapeHTML(c.geometry)}</strong></span></div>
                <div class="compound-meta-row"><span class="meta-k">極性/分類</span><span>${escapeHTML(c.polarityLabel)}</span></div>
                <div class="compound-meta-row"><span class="meta-k">結合方法</span><span style="color:var(--accent-teal);font-weight:700;">${escapeHTML(c.bondType)}</span></div>
                <div class="compound-meta-row"><span class="meta-k">結合の理由</span><span>${escapeHTML(c.bondExplanation)}</span></div>
                <div class="compound-meta-row"><span class="meta-k">性質・用途</span><span>${escapeHTML(c.properties)}</span></div>
                ${c.reaction ? `<div class="compound-meta-row"><span class="meta-k">代表反応</span><span style="font-family:var(--font-mono);font-size:0.82rem;">${formatEquationHTML(c.reaction)}</span></div>` : ''}
              </div>
            </div>
          </article>
        `).join('')}
      `;

      body.querySelectorAll('[data-compound-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.simState.simMode = 'compound';
          this.simState.compoundId = btn.dataset.compoundId;
          this.updateModeButtonsUI();
          this.refresh3DScene(el, compounds, allotropes);
          this.renderSimControls(el, compounds, allotropes);
          this.renderInfoTabContent(el, compounds, allotropes);
          if (window.innerWidth <= 1024) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
      });
    } else if (tab === 'reactions') {
      body.innerHTML = `
        <div>
          <h2 class="info-section-title">単体の結晶構造・同素体</h2>
          <div style="display:flex;flex-direction:column;gap:0.5rem;">
            ${allotropes.map((a) => `
              <div class="reaction-card" style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
                <div>
                  <strong>${escapeHTML(a.nameJa)}</strong>
                  <div style="font-size:0.85rem;color:var(--text-secondary);">${escapeHTML(a.note)}</div>
                </div>
                <button type="button" class="btn btn-sm btn-teal" data-view-crystal="${escapeHTML(a.id)}">3D結晶で見る</button>
              </div>
            `).join('')}
          </div>
        </div>

        <div>
          <h2 class="info-section-title">覚えておくべき重要反応式</h2>
          <div style="display:flex;flex-direction:column;gap:0.55rem;">
            ${(el.reactions || []).map((r) => `
              <div class="reaction-card">
                <div class="reaction-eq">${formatEquationHTML(r.equation)}</div>
                <div class="reaction-cond">条件: ${escapeHTML(r.condition)}</div>
                <div style="font-size:0.86rem;color:var(--text-secondary);">${escapeHTML(r.description)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      body.querySelectorAll('[data-view-crystal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.simState.simMode = 'crystal';
          this.simState.allotropeId = btn.dataset.viewCrystal;
          this.updateModeButtonsUI();
          this.refresh3DScene(el, compounds, allotropes);
          this.renderSimControls(el, compounds, allotropes);
        });
      });
    } else if (tab === 'trends') {
      const list = this.simState.trendScope === 'group'
        ? getElementsInSameGroup(el.z)
        : getElementsInSamePeriod(el.z);
      const metric = this.simState.trendMetric;
      const metricLabels = {
        ionizationEnergy: '第1イオン化エネルギー (kJ/mol)',
        electronegativity: '電気陰性度 (ポーリング)',
        atomicRadius: '原子半径 (pm)',
      };

      const validVals = list.map((item) => item[metric]).filter((v) => v != null);
      const maxVal = Math.max(...validVals, 1);
      const barW = 34;
      const gap = 8;
      const svgW = Math.max(list.length * (barW + gap) + 40, 320);
      const svgH = 210;

      const bars = list.map((item, idx) => {
        const val = item[metric];
        const x = 24 + idx * (barW + gap);
        const h = val != null ? Math.max((val / maxVal) * 135, 6) : 0;
        const y = 165 - h;
        const isCurrent = item.z === el.z;
        const fill = isCurrent ? 'var(--accent-amber)' : 'var(--accent-primary)';
        return `
          <g class="trend-bar-g" data-jump-z="${item.z}" style="cursor:pointer;">
            ${val != null ? `<rect x="${x}" y="${y.toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" rx="4" fill="${fill}" opacity="${isCurrent ? 1 : 0.72}"/>` : ''}
            <text x="${x + barW / 2}" y="${val != null ? (y - 5).toFixed(1) : 158}" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="var(--text-secondary)">
              ${val != null ? (metric === 'electronegativity' ? val.toFixed(2) : Math.round(val)) : '—'}
            </text>
            <text x="${x + barW / 2}" y="182" text-anchor="middle" font-family="var(--font-mono)" font-size="11" font-weight="700" fill="${isCurrent ? 'var(--accent-amber)' : 'var(--text-primary)'}">
              ${escapeHTML(item.symbol)}
            </text>
            <text x="${x + barW / 2}" y="196" text-anchor="middle" font-family="var(--font-mono)" font-size="9" fill="var(--text-muted)">
              ${item.z}
            </text>
          </g>
        `;
      }).join('');

      body.innerHTML = `
        <div class="sim-row">
          <span class="sim-label">比較範囲:</span>
          <button type="button" class="btn btn-sm ${this.simState.trendScope === 'period' ? 'is-active' : ''}" data-trend-scope="period">同周期 (${el.period}周期)</button>
          <button type="button" class="btn btn-sm ${this.simState.trendScope === 'group' ? 'is-active' : ''}" data-trend-scope="group">同族 (${el.fBlockPos !== null ? 'fブロック' : `${el.group}族`})</button>
          <select id="trend-metric-select" class="viz-select" style="margin-left:auto;">
            <option value="ionizationEnergy" ${metric === 'ionizationEnergy' ? 'selected' : ''}>第1イオン化エネルギー</option>
            <option value="electronegativity" ${metric === 'electronegativity' ? 'selected' : ''}>電気陰性度</option>
            <option value="atomicRadius" ${metric === 'atomicRadius' ? 'selected' : ''}>原子半径</option>
          </select>
        </div>

        <div class="trend-chart-wrap">
          <div style="font-size:0.84rem;font-weight:700;margin-bottom:0.4rem;">${escapeHTML(metricLabels[metric])} — バーをクリックで該当元素へ移動</div>
          <svg viewBox="0 0 ${svgW} ${svgH}" width="${svgW}" height="${svgH}">
            <line x1="16" y1="165" x2="${svgW - 10}" y2="165" stroke="var(--border-strong)" stroke-width="1"/>
            ${bars}
          </svg>
        </div>

        <p style="margin:0;font-size:0.86rem;color:var(--text-secondary);">
          同周期では右に行くほど原子核の正電荷が増えて電子を強く引くため原子半径が縮小し、イオン化エネルギー・電気陰性度が増加します（2族→13族・15族→16族の小さな逆転例外に注意）。同族では下に行くほど電子殻が増えて原子半径が大きくなります。
        </p>
      `;

      body.querySelectorAll('[data-trend-scope]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.simState.trendScope = btn.dataset.trendScope;
          this.renderInfoTabContent(el, compounds, allotropes);
        });
      });
      body.querySelector('#trend-metric-select')?.addEventListener('change', (e) => {
        this.simState.trendMetric = e.target.value;
        this.renderInfoTabContent(el, compounds, allotropes);
      });
      body.querySelectorAll('[data-jump-z]').forEach((g) => {
        g.addEventListener('click', () => {
          this.onNavigateElement(Number(g.dataset.jumpZ));
        });
      });
    }
  }

  updateModeButtonsUI() {
    this.rootEl.querySelectorAll('[data-sim-mode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.simMode === this.simState.simMode);
    });
  }

  bindHeaderEvents(prevEl, nextEl) {
    const el = getElementByZ(this.z);
    const compounds = getElementCompounds(el.z);
    const allotropes = el.allotropes || [{ id: el.crystalStructure, nameJa: el.crystalStructure, note: '' }];

    this.rootEl.querySelector('#lab-prev-btn')?.addEventListener('click', () => {
      if (prevEl) this.onNavigateElement(prevEl.z);
    });
    this.rootEl.querySelector('#lab-next-btn')?.addEventListener('click', () => {
      if (nextEl) this.onNavigateElement(nextEl.z);
    });
    this.rootEl.querySelector('#lab-back-btn')?.addEventListener('click', () => {
      this.onBackToTable();
    });
    this.rootEl.querySelector('#lab-mastered-btn')?.addEventListener('click', () => {
      const nowMastered = this.toggleMastered(this.z);
      const btn = this.rootEl.querySelector('#lab-mastered-btn');
      if (btn) {
        btn.classList.toggle('is-active', nowMastered);
        btn.classList.toggle('btn-teal', nowMastered);
        btn.textContent = nowMastered ? '✓ 学習済み' : '学習済みにする';
      }
    });

    this.rootEl.querySelectorAll('[data-sim-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.simState.simMode = btn.dataset.simMode;
        this.updateModeButtonsUI();
        this.refresh3DScene(el, compounds, allotropes);
        this.renderSimControls(el, compounds, allotropes);
      });
    });

    this.rootEl.querySelectorAll('[data-info-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.simState.infoTab = btn.dataset.infoTab;
        this.rootEl.querySelectorAll('[data-info-tab]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.infoTab === this.simState.infoTab);
        });
        this.renderInfoTabContent(el, compounds, allotropes);
      });
    });
  }

  destroy() {
    if (this.sceneManager) {
      this.sceneManager.destroy();
      this.sceneManager = null;
    }
  }
}
