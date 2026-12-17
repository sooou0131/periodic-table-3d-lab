import {
  GUIDE_SECTIONS,
  FUNDAMENTAL_COMPARISONS,
  ALKALINE_EARTH_COMPARISON,
  SPECIAL_GROUPS_SUMMARY,
  HYDRIDE_BOILING_SERIES,
  PERIODIC_TREND_RULES,
  FOUR_CRYSTAL_TYPES,
  METAL_LATTICE_FORMULAS,
  VSEPR_GEOMETRY_TABLE,
  SCOP_ALLOTROPES,
  FLAME_COLORS_LIST,
  IONIZATION_SERIES,
  PRECIPITATION_MATRIX,
  COMPLEX_IONS_LIST,
  SYSTEMATIC_SEPARATION_STEPS,
  GAS_PREPARATIONS,
  DRYING_AGENT_RULES,
  INDUSTRIAL_PROCESSES,
} from '../data/inorganic-guide-data.js';
import { getElementByZ } from '../data/elements-index.js';
import { escapeHTML, formatFormulaHTML, formatEquationHTML } from '../utils/chemistry.js';

export class InorganicGuideView {
  constructor(rootEl, { onOpenElement }) {
    this.rootEl = rootEl;
    this.onOpenElement = onOpenElement;
    this.activeTab = 'classification';
    this.gasFilter = '';
  }

  render() {
    this.rootEl.innerHTML = `
      <section class="guide-view" aria-label="無機化学・化学基礎 完全マスターガイド">
        <div class="page-hero">
          <div>
            <h1>無機化学・化学基礎 完全マスターガイド</h1>
            <p class="page-hero-sub">典型/遷移、アルカリ土類金属の新旧課程、貴ガス、沸点異常、結晶格子公式、SCOP同素体、炎色、沈殿・錯イオン・気体製法・工業製法まで1冊で網羅。</p>
          </div>
          <a href="#/table" class="btn btn-sm">← 周期表へ戻る</a>
        </div>

        <div class="guide-tabs-bar" role="tablist">
          ${GUIDE_SECTIONS.map((s) => `
            <button
              type="button"
              id="guide-tab-${s.id}"
              class="guide-tab-btn ${this.activeTab === s.id ? 'is-active' : ''}"
              data-guide-tab="${s.id}"
            >${escapeHTML(s.label)}</button>
          `).join('')}
        </div>

        <div id="guide-content-host" class="guide-stack"></div>
      </section>
    `;

    this.renderTabBody();
    this.bindEvents();
  }

  elChip(z) {
    const el = getElementByZ(z);
    if (!el) return '';
    return `<button type="button" class="element-link-chip" data-open-el="${z}">${el.z} ${escapeHTML(el.symbol)} (${escapeHTML(el.nameJa)})</button>`;
  }

  renderTabBody() {
    const host = this.rootEl.querySelector('#guide-content-host');
    if (!host) return;

    if (this.activeTab === 'classification') {
      host.innerHTML = `
        <div class="guide-panel">
          <h2>基本概念の正確な区別（化学基礎 最頻出ひっかけ対策）</h2>
          <div class="compare-grid">
            ${FUNDAMENTAL_COMPARISONS.map((fc) => `
              <div class="compare-card">
                <h3>${escapeHTML(fc.pair)}</h3>
                <p style="margin:0 0 0.4rem 0;font-size:0.86rem;"><strong>${escapeHTML(fc.leftTitle)}：</strong>${escapeHTML(fc.leftDesc)}<br/><span style="color:var(--text-muted);font-size:0.8rem;">例: ${escapeHTML(fc.leftExamples)}</span></p>
                <p style="margin:0;font-size:0.86rem;"><strong>${escapeHTML(fc.rightTitle)}：</strong>${escapeHTML(fc.rightDesc)}<br/><span style="color:var(--text-muted);font-size:0.8rem;">例: ${escapeHTML(fc.rightExamples)}</span></p>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="guide-panel">
          <h2>アルカリ土類金属：現行（新課程）と旧課程の違い完全比較</h2>
          <p style="margin:0 0 0.7rem 0;font-size:0.88rem;color:var(--text-secondary);">
            現行高校化学では2族すべてをアルカリ土類金属と呼びますが、BeとMgはCa〜Raと化学的性質が大きく異なるため旧課程背景の知識も必須です！
          </p>
          <div class="table-scroll">
            <table class="chem-table">
              <thead>
                <tr><th>比較項目</th><th>現行（新課程：2族すべて）</th><th>旧課程（Ca, Sr, Ba, Raのみ）</th></tr>
              </thead>
              <tbody>
                ${ALKALINE_EARTH_COMPARISON.map((row) => `
                  <tr>
                    <td><strong>${escapeHTML(row.property)}</strong></td>
                    <td>${escapeHTML(row.newCur)}</td>
                    <td>${escapeHTML(row.oldCur)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="guide-panel">
          <h2>重要な族・元素グループ総覧（元素タップで3Dシミュレーションへ）</h2>
          <div class="compare-grid">
            ${SPECIAL_GROUPS_SUMMARY.map((grp) => `
              <div class="compare-card">
                <h3>${escapeHTML(grp.title)}</h3>
                <div style="display:flex;flex-wrap:wrap;gap:0.35rem;margin-bottom:0.55rem;">
                  ${grp.elements.map((z) => this.elChip(z)).join('')}
                </div>
                <p style="margin:0;font-size:0.85rem;color:var(--text-secondary);">${escapeHTML(grp.points)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (this.activeTab === 'periodicity') {
      host.innerHTML = `
        <div class="guide-panel">
          <h2>水素化物の沸点異常（14〜17族比較SVGグラフ：水素結合の証拠）</h2>
          <p style="margin:0 0 0.75rem 0;font-size:0.88rem;color:var(--text-secondary);">
            通常は周期が下がり分子量が大きくなるほどファンデルワールス力が増して沸点が上がりますが、第2周期の <strong>HF, H₂O, NH₃</strong> だけは強固な「分子間水素結合」により異常に高い沸点を示します（CH₄は無極性で水素結合なし！）。
          </p>
          <div class="trend-chart-wrap">
            ${this.renderBoilingChartSVG()}
          </div>
        </div>

        <div class="guide-panel">
          <h2>周期律4大トレンド・等電子イオン半径・例外ルール</h2>
          <div class="compare-grid">
            ${PERIODIC_TREND_RULES.map((r) => `
              <div class="compare-card">
                <h3>${escapeHTML(r.title)}</h3>
                <p style="margin:0 0 0.45rem 0;font-size:0.87rem;">${escapeHTML(r.rule)}</p>
                <p style="margin:0;font-size:0.83rem;color:var(--accent-amber);font-weight:600;">重要例外・具体例：${escapeHTML(r.exceptions)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (this.activeTab === 'bonding') {
      host.innerHTML = `
        <div class="guide-panel">
          <h2>VSEPR則による分子・錯イオンの立体構造と極性判定早見表</h2>
          <div class="table-scroll">
            <table class="chem-table">
              <thead>
                <tr><th>中心原子の電子対</th><th>立体構造（結合角）</th><th>極性</th><th>代表例</th></tr>
              </thead>
              <tbody>
                ${VSEPR_GEOMETRY_TABLE.map((row) => `
                  <tr>
                    <td>${escapeHTML(row.pairs)}</td>
                    <td><strong>${escapeHTML(row.shape)}</strong></td>
                    <td>${escapeHTML(row.polarity)}</td>
                    <td style="font-family:var(--font-mono);font-size:0.82rem;">${escapeHTML(row.examples)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="guide-panel">
          <h2>4大結晶の完全比較表</h2>
          <div class="table-scroll">
            <table class="chem-table">
              <thead>
                <tr><th>結晶の種類</th><th>構成粒子</th><th>結びつける力</th><th>融点・硬さ</th><th>電気伝導性</th><th>代表物質</th></tr>
              </thead>
              <tbody>
                ${FOUR_CRYSTAL_TYPES.map((c) => `
                  <tr>
                    <td><strong>${escapeHTML(c.type)}</strong></td>
                    <td>${escapeHTML(c.particles)}</td>
                    <td>${escapeHTML(c.bond)}</td>
                    <td>${escapeHTML(c.melting)} ／ ${escapeHTML(c.hardness)}</td>
                    <td>${escapeHTML(c.conductivity)}</td>
                    <td style="font-family:var(--font-mono);font-size:0.82rem;">${escapeHTML(c.examples)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="guide-panel">
          <h2>金属結晶・イオン結晶の格子公式（試験計算必須！）</h2>
          <div class="table-scroll">
            <table class="chem-table">
              <thead>
                <tr><th>格子名</th><th>配位数</th><th>単位格子内の数</th><th>格子定数 a と半径 r の式</th><th>充填率 / 半径比</th><th>代表例</th></tr>
              </thead>
              <tbody>
                ${METAL_LATTICE_FORMULAS.map((m) => `
                  <tr>
                    <td><strong>${escapeHTML(m.name)}</strong></td>
                    <td>${escapeHTML(m.coord)}</td>
                    <td>${escapeHTML(m.atomsPerCell)}</td>
                    <td style="font-family:var(--font-mono);font-weight:700;color:var(--accent-primary);">${escapeHTML(m.relation)}</td>
                    <td>${escapeHTML(m.packing)}</td>
                    <td style="font-size:0.82rem;">${escapeHTML(m.examples)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (this.activeTab === 'reactivity') {
      host.innerHTML = `
        <div class="guide-panel">
          <h2>高校重要 同素体 SCOP（硫黄・炭素・酸素・リン）完全比較</h2>
          <div class="compare-grid">
            ${SCOP_ALLOTROPES.map((item) => `
              <div class="compare-card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
                  <h3 style="margin:0;">${escapeHTML(item.name)}</h3>
                  ${this.elChip(item.elementZ)}
                </div>
                <ul class="bullet-list" style="font-size:0.84rem;">
                  ${item.forms.map((f) => `
                    <li><strong>${escapeHTML(f.name)}</strong> [${escapeHTML(f.state)} / CS₂: ${escapeHTML(f.cs2)}] — ${escapeHTML(f.note)}</li>
                  `).join('')}
                </ul>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="guide-panel">
          <h2>炎色反応 7色マスター（「リアカーなきK村 動力借りようとするもくれない 馬力」）</h2>
          <div class="flame-grid">
            ${FLAME_COLORS_LIST.map((f) => `
              <div class="flame-card" data-open-el="${f.z}">
                <div class="flame-color-orb" style="background-color:${f.hex};box-shadow:0 0 10px ${f.hex};"></div>
                <div>
                  <div style="font-weight:700;">${escapeHTML(f.symbol)} — ${escapeHTML(f.colorName)}</div>
                  <div style="font-size:0.78rem;color:var(--text-secondary);">${escapeHTML(f.wl)} / ${escapeHTML(f.tip)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="guide-panel">
          <h2>金属のイオン化傾向（左ほど陽イオンになりやすく反応性が大きい）</h2>
          <div class="ionization-strip">
            ${IONIZATION_SERIES.map((m) => `
              <button type="button" class="ion-step-pill ${m.symbol === 'H₂' ? 'is-h' : ''}" data-open-el="${m.z}">${escapeHTML(m.symbol)}</button>
            `).join('')}
          </div>
          <div class="table-scroll">
            <table class="chem-table">
              <thead>
                <tr><th>元素</th><th>空気との反応</th><th>水との反応</th><th>酸との反応</th><th>特記・不動態・防食</th></tr>
              </thead>
              <tbody>
                ${IONIZATION_SERIES.map((m) => `
                  <tr>
                    <td><button type="button" class="element-link-chip" data-open-el="${m.z}">${escapeHTML(m.symbol)}</button></td>
                    <td>${escapeHTML(m.air)}</td>
                    <td>${escapeHTML(m.water)}</td>
                    <td>${escapeHTML(m.acid)}</td>
                    <td>${escapeHTML(m.note)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (this.activeTab === 'analysis') {
      host.innerHTML = `
        <div class="guide-panel">
          <h2>陽イオンの沈殿生成カラーマトリクス（試薬別）</h2>
          <div class="table-scroll">
            <table class="chem-table">
              <thead>
                <tr>
                  <th>イオン</th><th>Cl⁻ (希HCl)</th><th>SO₄²⁻</th><th>少量 NaOH / NH₃</th><th>過剰 NaOH</th><th>過剰 NH₃</th><th>酸性 H₂S</th><th>塩基性 H₂S</th>
                </tr>
              </thead>
              <tbody>
                ${PRECIPITATION_MATRIX.map((r) => `
                  <tr>
                    <td><button type="button" class="element-link-chip" data-open-el="${r.z}">${formatFormulaHTML(r.ion)}</button></td>
                    <td>${escapeHTML(r.cl)}</td>
                    <td>${escapeHTML(r.so4)}</td>
                    <td>${escapeHTML(r.naohSmall)}</td>
                    <td>${escapeHTML(r.naohExcess)}</td>
                    <td>${escapeHTML(r.nh3Excess)}</td>
                    <td>${escapeHTML(r.h2sAcid)}</td>
                    <td>${escapeHTML(r.h2sBase)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="guide-panel">
          <h2>重要錯イオン一覧（配位数・立体形状・色）</h2>
          <div class="table-scroll">
            <table class="chem-table">
              <thead>
                <tr><th>錯イオン式</th><th>名称</th><th>配位数</th><th>立体構造</th><th>色</th><th>重要ポイント</th></tr>
              </thead>
              <tbody>
                ${COMPLEX_IONS_LIST.map((cx) => `
                  <tr>
                    <td style="font-family:var(--font-mono);font-weight:700;color:var(--accent-primary);">${formatFormulaHTML(cx.formula)}</td>
                    <td>${escapeHTML(cx.name)}</td>
                    <td>${escapeHTML(cx.coord)}</td>
                    <td><strong>${escapeHTML(cx.shape)}</strong></td>
                    <td>${escapeHTML(cx.color)}</td>
                    <td>${escapeHTML(cx.note)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="guide-panel">
          <h2>金属イオンの系統分離フロー（第1属〜第6属）</h2>
          <div class="sep-flow-grid">
            ${SYSTEMATIC_SEPARATION_STEPS.map((st) => `
              <div class="sep-step-card">
                <h3>${escapeHTML(st.group)}</h3>
                <div style="font-size:0.82rem;font-weight:700;color:var(--accent-primary);margin-bottom:0.25rem;">試薬：${escapeHTML(st.reagent)}</div>
                <div style="font-size:0.84rem;color:var(--text-secondary);">${escapeHTML(st.result)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (this.activeTab === 'gases-industry') {
      const q = this.gasFilter.trim().toLowerCase();
      const gases = GAS_PREPARATIONS.filter(
        (g) =>
          !q ||
          g.name.toLowerCase().includes(q) ||
          g.formula.toLowerCase().includes(q) ||
          g.eq.toLowerCase().includes(q) ||
          g.collect.includes(q) ||
          g.drying.toLowerCase().includes(q)
      );

      host.innerHTML = `
        <div class="guide-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.75rem;">
            <h2 style="margin:0;border:none;padding:0;">主要気体12種の実験室製法・捕集法・検出法</h2>
            <input type="search" id="gas-filter-input" class="search-input" style="max-width:260px;" value="${escapeHTML(this.gasFilter)}" placeholder="気体・試薬・捕集法で絞り込み..." />
          </div>
          <div class="table-scroll">
            <table class="chem-table">
              <thead>
                <tr><th>気体</th><th>代表的製法反応式</th><th>捕集法</th><th>使える乾燥剤</th><th>性質</th><th>検出法</th></tr>
              </thead>
              <tbody>
                ${gases.map((g) => `
                  <tr>
                    <td><strong>${formatFormulaHTML(g.formula)}</strong><br/><span style="font-size:0.76rem;color:var(--text-muted);">${escapeHTML(g.name)}</span></td>
                    <td style="font-family:var(--font-mono);font-size:0.8rem;">${formatEquationHTML(g.eq)}</td>
                    <td><strong>${escapeHTML(g.collect)}</strong></td>
                    <td>${escapeHTML(g.drying)}</td>
                    <td>${escapeHTML(g.nature)}</td>
                    <td>${escapeHTML(g.detect)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="guide-panel">
          <h2>乾燥剤の使い分け（NG組み合わせ注意！）</h2>
          <div class="table-scroll">
            <table class="chem-table">
              <thead>
                <tr><th>乾燥剤</th><th>液性・分類</th><th>乾燥できる気体 (○)</th><th>絶対に使ってはいけない気体 (×)</th></tr>
              </thead>
              <tbody>
                ${DRYING_AGENT_RULES.map((d) => `
                  <tr>
                    <td><strong>${escapeHTML(d.agent)}</strong></td>
                    <td>${escapeHTML(d.type)}</td>
                    <td style="color:var(--accent-teal);">${escapeHTML(d.ok)}</td>
                    <td style="color:var(--accent-danger);font-weight:600;">${escapeHTML(d.ng)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="guide-panel">
          <h2>受験必須の8大工業的製法（触媒・反応条件・反応式）</h2>
          <div class="table-scroll">
            <table class="chem-table">
              <thead>
                <tr><th>工業プロセス名</th><th>目的物質</th><th>触媒 / キー条件</th><th>核心反応式</th><th>ポイント</th></tr>
              </thead>
              <tbody>
                ${INDUSTRIAL_PROCESSES.map((p) => `
                  <tr>
                    <td><strong>${escapeHTML(p.name)}</strong></td>
                    <td>${escapeHTML(p.target)}</td>
                    <td>${escapeHTML(p.catalyst)}<br/><span style="font-size:0.78rem;color:var(--text-muted);">${escapeHTML(p.cond)}</span></td>
                    <td style="font-family:var(--font-mono);font-size:0.8rem;">${formatEquationHTML(p.eq)}</td>
                    <td>${escapeHTML(p.note)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      const gasInput = host.querySelector('#gas-filter-input');
      if (gasInput) {
        gasInput.addEventListener('input', (e) => {
          const cur = e.target.selectionStart;
          this.gasFilter = e.target.value;
          this.renderTabBody();
          this.bindDynamicLinks();
          const next = this.rootEl.querySelector('#gas-filter-input');
          if (next) {
            next.focus();
            try {
              next.setSelectionRange(cur, cur);
            } catch {}
          }
        });
      }
    }

    this.bindDynamicLinks();
  }

  renderBoilingChartSVG() {
    const W = 680;
    const H = 290;
    const padL = 54;
    const padR = 40;
    const padT = 26;
    const padB = 38;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const minBp = -180;
    const maxBp = 120;
    const xForPeriod = (p) => padL + ((p - 2) / 3) * plotW;
    const yForBp = (bp) => padT + ((maxBp - bp) / (maxBp - minBp)) * plotH;

    // 水平グリッド線 (-150, -100, -50, 0, 50, 100)
    const ticks = [-150, -100, -50, 0, 50, 100];
    const gridHTML = ticks.map((t) => {
      const y = yForBp(t);
      return `
        <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${t === 0 ? 'var(--border-strong)' : 'var(--border-subtle)'}" stroke-width="${t === 0 ? 1.4 : 1}" stroke-dasharray="${t === 0 ? '' : '3 3'}"/>
        <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-family="var(--font-mono)" font-size="10.5" fill="var(--text-muted)">${t}℃</text>
      `;
    }).join('');

    const xTicks = [2, 3, 4, 5].map((p) => {
      const x = xForPeriod(p);
      return `<text x="${x}" y="${H - 12}" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--text-secondary)">第${p}周期</text>`;
    }).join('');

    const seriesHTML = HYDRIDE_BOILING_SERIES.map((ser) => {
      const ptsStr = ser.points.map((pt) => `${xForPeriod(pt.period).toFixed(1)},${yForBp(pt.bp).toFixed(1)}`).join(' ');
      const circles = ser.points.map((pt) => {
        const cx = xForPeriod(pt.period);
        const cy = yForBp(pt.bp);
        return `
          <circle cx="${cx}" cy="${cy}" r="4.5" fill="${ser.color}" stroke="var(--bg-surface)" stroke-width="1.5"/>
          <text x="${cx + 7}" y="${cy - 6}" font-family="var(--font-mono)" font-size="10.5" font-weight="700" fill="${ser.color}">${escapeHTML(pt.formula)} (${pt.bp}℃)</text>
        `;
      }).join('');
      return `
        <polyline fill="none" stroke="${ser.color}" stroke-width="2.4" points="${ptsStr}"/>
        ${circles}
      `;
    }).join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="14〜17族水素化物の沸点比較グラフ">
        ${gridHTML}
        ${xTicks}
        ${seriesHTML}
      </svg>
    `;
  }

  bindEvents() {
    this.rootEl.querySelectorAll('[data-guide-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.dataset.guideTab;
        this.rootEl.querySelectorAll('[data-guide-tab]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.guideTab === this.activeTab);
        });
        this.renderTabBody();
      });
    });
  }

  bindDynamicLinks() {
    this.rootEl.querySelectorAll('[data-open-el]').forEach((elBtn) => {
      elBtn.addEventListener('click', () => {
        const z = Number(elBtn.dataset.openEl);
        if (z >= 1 && z <= 118) {
          this.onOpenElement(z);
        }
      });
    });
  }
}
