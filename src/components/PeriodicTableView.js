import { ELEMENTS } from '../data/elements-index.js';
import { CATEGORY_INFO, FILTER_GROUPS } from '../data/categories-meta.js';
import { escapeHTML, getStateAtTemp, kelvinToCelsius, STATE_LABELS_JA } from '../utils/chemistry.js';

const SHELL_LETTERS = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'];

function matchesFilter(el, filterId) {
  if (filterId === 'all') return true;
  if (filterId === 'typical') return Boolean(el.isTypical);
  if (filterId === 'transition-all') return !el.isTypical;
  return (el.tags || []).includes(filterId) || el.category === filterId;
}

function matchesQuery(el, q) {
  if (!q) return true;
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return (
    String(el.z) === s ||
    el.symbol.toLowerCase().includes(s) ||
    el.nameJa.toLowerCase().includes(s) ||
    el.nameEn.toLowerCase().includes(s) ||
    (el.summary || '').toLowerCase().includes(s) ||
    (el.uses || '').toLowerCase().includes(s) ||
    (el.highlights || []).some((h) => h.toLowerCase().includes(s))
  );
}

function lerpHex(ratio, cLow, cHigh) {
  const t = Math.max(0, Math.min(1, ratio));
  const r = Math.round(cLow[0] + (cHigh[0] - cLow[0]) * t);
  const g = Math.round(cLow[1] + (cHigh[1] - cLow[1]) * t);
  const b = Math.round(cLow[2] + (cHigh[2] - cLow[2]) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

export class PeriodicTableView {
  constructor(rootEl, { onOpenElement, isMastered, getTheme }) {
    this.rootEl = rootEl;
    this.onOpenElement = onOpenElement;
    this.isMastered = isMastered;
    this.getTheme = getTheme;

    this.state = {
      search: '',
      filterId: 'all',
      vizMode: 'category', // category | temperature | electronegativity | ionizationEnergy | atomicRadius | density | meltK | block
      tempK: 298,
    };
  }

  render() {
    const isDark = this.getTheme() === 'dark';
    const activeFilterMeta = FILTER_GROUPS.find((f) => f.id === this.state.filterId) || FILTER_GROUPS[0];

    const matchedCount = ELEMENTS.filter(
      (el) => matchesFilter(el, this.state.filterId) && matchesQuery(el, this.state.search)
    ).length;

    const groupHeaders = Array.from({ length: 18 }, (_, i) => {
      const g = i + 1;
      const isTyp = g <= 2 || g >= 12;
      const typTag = g === 12 ? '典型※' : isTyp ? '典型' : '遷移';
      return `<div class="pt-group-header"><span>${g}族</span><span class="pt-group-sub">${typTag}</span></div>`;
    }).join('');

    const periodLabels = Array.from({ length: 7 }, (_, i) => {
      const p = i + 1;
      return `<div class="pt-period-label" style="grid-column: 1; grid-row: ${p + 1};"><span>${p}</span><span class="pt-period-shell">${SHELL_LETTERS[i]}殻</span></div>`;
    }).join('');

    const mainTiles = ELEMENTS.filter((el) => el.fBlockPos === null)
      .map((el) => this.renderTileHTML(el, el.group + 1, el.period + 1, isDark))
      .join('');

    const fPlaceholders = `
      <div class="pt-f-placeholder" style="grid-row: 7;"><span>57–71</span><span>ランタノイド</span></div>
      <div class="pt-f-placeholder" style="grid-row: 8;"><span>89–103</span><span>アクチノイド</span></div>
    `;

    const lanthTiles = ELEMENTS.filter((el) => el.category === 'lanthanide')
      .map((el) => this.renderTileHTML(el, el.fBlockPos + 3, 10, isDark))
      .join('');

    const actTiles = ELEMENTS.filter((el) => el.category === 'actinide')
      .map((el) => this.renderTileHTML(el, el.fBlockPos + 3, 11, isDark))
      .join('');

    const categoryLegend = Object.values(CATEGORY_INFO)
      .map((cat) => {
        const swatch = isDark ? cat.colorDark : cat.colorLight;
        return `
          <button type="button" class="filter-chip legend-item" data-legend-cat="${cat.id}">
            <span class="legend-swatch" style="background-color:${swatch};"></span>
            <span>${escapeHTML(cat.nameJa)}</span>
          </button>
        `;
      })
      .join('');

    const cTemp = kelvinToCelsius(this.state.tempK);

    this.rootEl.innerHTML = `
      <section class="pt-view" aria-label="周期表インタラクティブ探索">
        <div class="page-hero">
          <div>
            <h1>全118元素 3D周期表ラボ</h1>
            <p class="page-hero-sub">元素をタップすると、3D原子・電子軌道・単体結晶・同素体・化合物（組成式/構造式/立体形状/結合）の学習シミュレーションが開きます。</p>
          </div>
          <div class="pt-quick-links">
            <a href="#/inorganic" class="btn btn-teal btn-sm" id="hero-inorganic-btn">無機化学・化学基礎ガイド</a>
            <a href="#/flashcards" class="btn btn-primary btn-sm" id="hero-flashcards-btn">暗記フラッシュカード＆テスト</a>
          </div>
        </div>

        <div class="pt-controls-panel">
          <div class="pt-top-controls">
            <div class="search-box">
              <input
                type="search"
                id="pt-search-input"
                class="search-input"
                value="${escapeHTML(this.state.search)}"
                placeholder="元素番号・記号・日本語名・英語名・特徴で検索（例: 29, Cu, 不動態, 半導体, リチウム）"
                aria-label="元素を検索"
              />
              ${this.state.search ? '<button type="button" id="pt-search-clear" class="search-clear-btn" aria-label="検索をクリア">×</button>' : ''}
            </div>

            <div class="viz-mode-group">
              <label for="pt-viz-select" style="font-size:0.84rem;font-weight:700;color:var(--text-secondary);">表示モード:</label>
              <select id="pt-viz-select" class="viz-select">
                <option value="category" ${this.state.vizMode === 'category' ? 'selected' : ''}>分類カラー（標準）</option>
                <option value="temperature" ${this.state.vizMode === 'temperature' ? 'selected' : ''}>温度シミュレーター (状態変化)</option>
                <option value="electronegativity" ${this.state.vizMode === 'electronegativity' ? 'selected' : ''}>電気陰性度 (周期律)</option>
                <option value="ionizationEnergy" ${this.state.vizMode === 'ionizationEnergy' ? 'selected' : ''}>第1イオン化エネルギー</option>
                <option value="atomicRadius" ${this.state.vizMode === 'atomicRadius' ? 'selected' : ''}>原子半径 (pm)</option>
                <option value="density" ${this.state.vizMode === 'density' ? 'selected' : ''}>密度 (g/cm³)</option>
                <option value="meltK" ${this.state.vizMode === 'meltK' ? 'selected' : ''}>融点 (K)</option>
                <option value="block" ${this.state.vizMode === 'block' ? 'selected' : ''}>電子ブロック (s / p / d / f)</option>
              </select>
            </div>
          </div>

          ${this.state.vizMode === 'temperature' ? `
            <div class="temp-sim-bar" id="temp-sim-bar">
              <span class="temp-readout" id="temp-readout">${this.state.tempK} K (${cTemp} ℃)</span>
              <input type="range" id="pt-temp-slider" class="temp-slider" min="0" max="6000" step="1" value="${this.state.tempK}" aria-label="温度Kスライダー" />
              <div class="temp-presets">
                <button type="button" class="btn btn-sm" data-temp-preset="0">0 K</button>
                <button type="button" class="btn btn-sm" data-temp-preset="77">77 K (液体N₂)</button>
                <button type="button" class="btn btn-sm" data-temp-preset="273">273 K (0℃)</button>
                <button type="button" class="btn btn-sm" data-temp-preset="298">298 K (常温25℃)</button>
                <button type="button" class="btn btn-sm" data-temp-preset="373">373 K (100℃)</button>
                <button type="button" class="btn btn-sm" data-temp-preset="1000">1000 K</button>
                <button type="button" class="btn btn-sm" data-temp-preset="3000">3000 K</button>
              </div>
            </div>
          ` : ''}

          <div class="filter-chips-scroll" id="pt-filter-chips" role="group" aria-label="元素分類ハイライト">
            ${FILTER_GROUPS.map((fg) => `
              <button
                type="button"
                class="filter-chip ${this.state.filterId === fg.id ? 'is-active' : ''}"
                data-filter-id="${fg.id}"
                id="filter-chip-${fg.id}"
              >${escapeHTML(fg.label)}</button>
            `).join('')}
          </div>

          <div class="filter-info-banner">
            <div>
              <strong>${escapeHTML(activeFilterMeta.label)}：</strong>
              <span>${escapeHTML(activeFilterMeta.description)}</span>
            </div>
            <span class="chip-tag">該当 ${matchedCount} / 118 元素</span>
          </div>
        </div>

        <div class="pt-scroll-wrapper">
          <div class="pt-grid" id="pt-grid">
            <div class="pt-group-header">周期</div>
            ${groupHeaders}
            ${periodLabels}
            ${mainTiles}
            ${fPlaceholders}
            <div class="pt-band-spacer" style="grid-row: 9;"></div>
            <div class="pt-f-label" style="grid-row: 10;">ランタノイド (3族・4f)</div>
            ${lanthTiles}
            <div class="pt-f-label" style="grid-row: 11;">アクチノイド (3族・5f)</div>
            ${actTiles}
          </div>
        </div>

        <div class="pt-legend-bar" aria-label="元素分類凡例">
          ${categoryLegend}
        </div>

        <div class="pt-quick-strip">
          <div>
            <strong>よく学習される重要元素（タップで3Dシミュレーションへ）：</strong>
          </div>
          <div class="pt-quick-links">
            ${[1, 6, 7, 8, 11, 13, 14, 15, 16, 17, 20, 26, 29, 30, 47, 53, 54, 78, 79, 80, 82, 92, 113, 118]
              .map((z) => {
                const el = ELEMENTS[z - 1];
                return `<a href="#/element/${z}" class="element-link-chip">${el.z} ${el.symbol} ${el.nameJa}</a>`;
              })
              .join('')}
          </div>
        </div>
      </section>
    `;

    this.bindEvents();
  }

  renderTileHTML(el, col, row, isDark) {
    const matched = matchesFilter(el, this.state.filterId) && matchesQuery(el, this.state.search);
    const mastered = this.isMastered(el.z);
    const cat = CATEGORY_INFO[el.category] || CATEGORY_INFO.nonmetal;

    let tileBg = isDark ? cat.bgDark : cat.bgLight;
    let tileAccent = isDark ? cat.colorDark : cat.colorLight;
    let metricText = typeof el.atomicMass === 'number' ? el.atomicMass.toFixed(el.atomicMass < 10 ? 3 : 2) : el.atomicMass;

    if (this.state.vizMode === 'temperature') {
      const st = getStateAtTemp(el, this.state.tempK);
      tileBg = `var(--state-${st}-bg)`;
      tileAccent = `var(--state-${st}-fg)`;
      metricText = STATE_LABELS_JA[st] || st;
    } else if (this.state.vizMode === 'electronegativity') {
      if (el.electronegativity != null) {
        const ratio = (el.electronegativity - 0.7) / (3.98 - 0.7);
        tileBg = isDark
          ? lerpHex(ratio, [20, 45, 70], [217, 119, 6])
          : lerpHex(ratio, [239, 246, 255], [245, 158, 11]);
        tileAccent = isDark ? '#F8FAFC' : '#181C20';
        metricText = `χ=${el.electronegativity.toFixed(2)}`;
      } else {
        tileBg = 'var(--bg-subtle)';
        metricText = '—';
      }
    } else if (this.state.vizMode === 'ionizationEnergy') {
      if (el.ionizationEnergy != null) {
        const ratio = (el.ionizationEnergy - 370) / (2372 - 370);
        tileBg = isDark
          ? lerpHex(ratio, [20, 45, 65], [13, 148, 136])
          : lerpHex(ratio, [240, 253, 250], [20, 184, 166]);
        tileAccent = isDark ? '#F8FAFC' : '#181C20';
        metricText = `${Math.round(el.ionizationEnergy)} kJ`;
      } else {
        metricText = '—';
      }
    } else if (this.state.vizMode === 'atomicRadius') {
      if (el.atomicRadius != null) {
        const ratio = (el.atomicRadius - 31) / (348 - 31);
        tileBg = isDark
          ? lerpHex(ratio, [30, 41, 59], [37, 99, 235])
          : lerpHex(ratio, [239, 246, 255], [59, 130, 246]);
        tileAccent = isDark ? '#F8FAFC' : '#181C20';
        metricText = `${el.atomicRadius} pm`;
      } else {
        metricText = '—';
      }
    } else if (this.state.vizMode === 'density') {
      if (el.density != null) {
        const ratio = Math.log10(Math.max(el.density, 0.0001) * 10000 + 1) / Math.log10(280001);
        tileBg = isDark
          ? lerpHex(ratio, [25, 35, 50], [180, 83, 9])
          : lerpHex(ratio, [255, 251, 235], [245, 158, 11]);
        tileAccent = isDark ? '#F8FAFC' : '#181C20';
        metricText = el.density < 0.01 ? el.density.toFixed(4) : el.density.toFixed(2);
      } else {
        metricText = '—';
      }
    } else if (this.state.vizMode === 'meltK') {
      if (el.meltK != null) {
        const ratio = Math.min(el.meltK / 3850, 1);
        tileBg = isDark
          ? lerpHex(ratio, [20, 40, 68], [220, 38, 38])
          : lerpHex(ratio, [241, 245, 249], [239, 68, 68]);
        tileAccent = isDark ? '#F8FAFC' : '#181C20';
        metricText = `${Math.round(el.meltK)} K`;
      } else {
        metricText = '—';
      }
    } else if (this.state.vizMode === 'block') {
      const blockPalette = {
        s: isDark ? ['rgba(220,38,38,0.24)', '#F87171'] : ['#FEE2E2', '#B91C1C'],
        p: isDark ? ['rgba(20,184,166,0.24)', '#2DD4BF'] : ['#CCFBF1', '#0F766E'],
        d: isDark ? ['rgba(37,99,235,0.24)', '#60A5FA'] : ['#DBEAFE', '#1D4ED8'],
        f: isDark ? ['rgba(217,119,6,0.24)', '#FBBF24'] : ['#FEF3C7', '#B45309'],
      };
      const [bg, fg] = blockPalette[el.block] || blockPalette.s;
      tileBg = bg;
      tileAccent = fg;
      metricText = `${el.block}-block`;
    }

    return `
      <button
        type="button"
        id="el-tile-${el.z}"
        class="el-tile ${matched ? '' : 'is-dimmed'} ${mastered ? 'is-mastered' : ''}"
        data-z="${el.z}"
        style="grid-column:${col};grid-row:${row};--tile-bg:${tileBg};--tile-accent:${tileAccent};"
        title="${el.z} ${el.symbol} ${el.nameJa} (${el.nameEn}) — クリックで3D学習"
      >
        <div class="el-tile-top">
          <span>${el.z}</span>
          <span>価${el.valenceElectrons}</span>
        </div>
        <div class="el-tile-symbol">${escapeHTML(el.symbol)}</div>
        <div class="el-tile-name">${escapeHTML(el.nameJa)}</div>
        <div class="el-tile-metric">${escapeHTML(String(metricText))}</div>
      </button>
    `;
  }

  bindEvents() {
    const searchInput = this.rootEl.querySelector('#pt-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const cursor = e.target.selectionStart;
        this.state.search = e.target.value;
        this.render();
        const nextInput = this.rootEl.querySelector('#pt-search-input');
        if (nextInput) {
          nextInput.focus();
          try {
            nextInput.setSelectionRange(cursor, cursor);
          } catch {}
        }
      });
    }

    const clearBtn = this.rootEl.querySelector('#pt-search-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        this.state.search = '';
        this.render();
      });
    }

    const vizSelect = this.rootEl.querySelector('#pt-viz-select');
    if (vizSelect) {
      vizSelect.addEventListener('change', (e) => {
        this.state.vizMode = e.target.value;
        this.render();
      });
    }

    const tempSlider = this.rootEl.querySelector('#pt-temp-slider');
    if (tempSlider) {
      tempSlider.addEventListener('input', (e) => {
        this.state.tempK = Number(e.target.value);
        this.updateTemperatureTilesOnly();
      });
    }

    this.rootEl.querySelectorAll('[data-temp-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.tempK = Number(btn.dataset.tempPreset);
        this.render();
      });
    });

    this.rootEl.querySelectorAll('[data-filter-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.filterId = btn.dataset.filterId;
        this.render();
      });
    });

    this.rootEl.querySelectorAll('[data-legend-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.legendCat;
        this.state.filterId = this.state.filterId === cat ? 'all' : cat;
        this.render();
      });
    });

    const grid = this.rootEl.querySelector('#pt-grid');
    if (grid) {
      grid.addEventListener('click', (e) => {
        const tile = e.target.closest('.el-tile');
        if (tile && tile.dataset.z) {
          this.onOpenElement(Number(tile.dataset.z));
        }
      });
    }
  }

  updateTemperatureTilesOnly() {
    const readout = this.rootEl.querySelector('#temp-readout');
    if (readout) {
      readout.textContent = `${this.state.tempK} K (${kelvinToCelsius(this.state.tempK)} ℃)`;
    }
    this.rootEl.querySelectorAll('.el-tile').forEach((tile) => {
      const z = Number(tile.dataset.z);
      const el = ELEMENTS[z - 1];
      if (!el) return;
      const st = getStateAtTemp(el, this.state.tempK);
      tile.style.setProperty('--tile-bg', `var(--state-${st}-bg)`);
      tile.style.setProperty('--tile-accent', `var(--state-${st}-fg)`);
      const metricEl = tile.querySelector('.el-tile-metric');
      if (metricEl) metricEl.textContent = STATE_LABELS_JA[st] || st;
    });
  }
}
