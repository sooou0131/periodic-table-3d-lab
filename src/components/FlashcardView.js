import { ELEMENTS, getElementByZ } from '../data/elements-index.js';
import { COMPOUNDS_DB } from '../data/compounds-db.js';
import { FLASHCARD_DECKS, MNEMONIC_LIST, SPECIAL_COLOR_CARDS } from '../data/flashcard-decks.js';
import { FLAME_COLORS_LIST } from '../data/inorganic-guide-data.js';
import { escapeHTML, formatFormulaHTML } from '../utils/chemistry.js';

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export class FlashcardView {
  constructor(rootEl, { onOpenElement, getWeakCards, setCardWeak, markMastered }) {
    this.rootEl = rootEl;
    this.onOpenElement = onOpenElement;
    this.getWeakCards = getWeakCards;
    this.setCardWeak = setCardWeak;
    this.markMastered = markMastered;

    this.mode = 'cards'; // cards | drill | quiz | mnemonics
    this.deckId = 'elem-1-20';
    this.direction = 'sym-to-name'; // sym-to-name | name-to-sym | z-to-all | feature-to-el
    this.showMnemonic = true;
    this.isFlipped = false;
    this.cardIndex = 0;
    this.cards = [];

    // Drill state
    this.drillRange = '1-20'; // 1-20 | 1-36 | group-1-2 | group-17-18 | all-118
    this.drillPromptType = 'symbol'; // symbol | nameJa
    this.drillAnswers = {};
    this.drillChecked = false;

    // Quiz state
    this.quizCategory = 'all'; // all | symbols | groups | flames | compounds
    this.quizScore = 0;
    this.quizTotal = 0;
    this.quizStreak = 0;
    this.currentQuestion = null;
    this.quizChoiceSelected = null;

    this.keydownHandler = (e) => this.handleKeydown(e);
    window.addEventListener('keydown', this.keydownHandler);

    this.buildDeckCards();
    this.generateNextQuestion();
  }

  buildDeckCards() {
    const deck = FLASHCARD_DECKS.find((d) => d.id === this.deckId) || FLASHCARD_DECKS[0];
    if (deck.special === 'colors') {
      this.cards = SPECIAL_COLOR_CARDS.map((c) => ({
        id: c.id,
        z: null,
        kicker: '炎色反応・沈殿・イオンの色',
        front: c.front,
        hint: '色・溶解性・確認方法を思い出そう',
        back: c.back,
        backSub: c.sub,
        mnemonic: '',
      }));
    } else if (deck.special === 'compounds') {
      this.cards = COMPOUNDS_DB.slice(0, 60).map((c) => ({
        id: `cmp-${c.id}`,
        z: c.primaryElements[0] || c.elements[0],
        kicker: '化合物 組成・立体形状・結合方法',
        front: `${c.nameJa} (${c.formula}) の立体形状と結合は？`,
        hint: `構成元素: ${c.elements.length}種 / 極性分類: ${c.polarityLabel}`,
        back: `${c.geometry} ／ ${c.bondType}`,
        backSub: c.bondExplanation,
        mnemonic: c.properties,
      }));
    } else {
      let list = [];
      if (deck.special === 'weak') {
        const weakSet = this.getWeakCards();
        list = ELEMENTS.filter((el) => weakSet.has(`el-${el.z}`));
        if (list.length === 0) {
          list = ELEMENTS.slice(0, 20);
        }
      } else {
        list = ELEMENTS.filter(deck.filter);
      }

      this.cards = list.map((el) => this.elementToCard(el));
    }

    this.cardIndex = 0;
    this.isFlipped = false;
  }

  elementToCard(el) {
    const commonBackSub = `電子配置 [${el.shells.join(', ')}] / 価電子 ${el.valenceElectrons} / ${el.period}周期 ${el.group}族 (${el.isTypical ? '典型' : '遷移'}) — ${el.summary}`;
    if (this.direction === 'name-to-sym') {
      return {
        id: `el-${el.z}`,
        z: el.z,
        kicker: `原子番号 ${el.z} / 日本語名 → 元素記号`,
        front: el.nameJa,
        hint: `${el.period}周期・${el.group}族 (${el.nameEn})`,
        back: `${el.symbol} (Z=${el.z})`,
        backSub: commonBackSub,
        mnemonic: el.mnemonic,
      };
    }
    if (this.direction === 'z-to-all') {
      return {
        id: `el-${el.z}`,
        z: el.z,
        kicker: `原子番号 → 元素記号・名称・電子殻`,
        front: `原子番号 ${el.z}`,
        hint: `${el.period}周期 ${el.group}族`,
        back: `${el.symbol} ： ${el.nameJa} (${el.nameEn})`,
        backSub: commonBackSub,
        mnemonic: el.mnemonic,
      };
    }
    if (this.direction === 'feature-to-el') {
      return {
        id: `el-${el.z}`,
        z: el.z,
        kicker: `特徴・性質 → 元素名`,
        front: el.highlights?.[0] || el.summary,
        hint: `電子殻数: ${el.shells.length}殻 / 価電子: ${el.valenceElectrons}`,
        back: `${el.z} ${el.symbol} (${el.nameJa})`,
        backSub: commonBackSub,
        mnemonic: el.mnemonic,
      };
    }
    // default sym-to-name
    return {
      id: `el-${el.z}`,
      z: el.z,
      kicker: `元素記号 → 日本語名・番号・性質`,
      front: el.symbol,
      hint: `原子番号 ${el.z} / ${el.period}周期 ${el.group}族`,
      back: `${el.nameJa} (${el.nameEn})`,
      backSub: commonBackSub,
      mnemonic: el.mnemonic,
    };
  }

  render() {
    this.rootEl.innerHTML = `
      <section class="flashcards-view" aria-label="周期表フラッシュカードと暗記テスト">
        <div class="page-hero">
          <div>
            <h1>周期表 フラッシュカード＆暗記テスト</h1>
            <p class="page-hero-sub">全118元素・族別・炎色反応・化合物形状の3Dフラッシュカード、周期表穴埋めドリル、4択クイズ、語呂合わせ大全を収録。</p>
          </div>
          <a href="#/table" class="btn btn-sm">← 周期表へ戻る</a>
        </div>

        <div class="fc-mode-bar" role="tablist">
          <button type="button" id="fc-mode-cards" class="guide-tab-btn ${this.mode === 'cards' ? 'is-active' : ''}" data-fc-mode="cards">1. 3Dフラッシュカード</button>
          <button type="button" id="fc-mode-drill" class="guide-tab-btn ${this.mode === 'drill' ? 'is-active' : ''}" data-fc-mode="drill">2. 周期表 穴埋めドリル</button>
          <button type="button" id="fc-mode-quiz" class="guide-tab-btn ${this.mode === 'quiz' ? 'is-active' : ''}" data-fc-mode="quiz">3. 4択スピードクイズ</button>
          <button type="button" id="fc-mode-mnemonics" class="guide-tab-btn ${this.mode === 'mnemonics' ? 'is-active' : ''}" data-fc-mode="mnemonics">4. 語呂合わせ暗記大全</button>
        </div>

        <div id="fc-body-host"></div>
      </section>
    `;

    this.renderBody();
    this.bindTopEvents();
  }

  renderBody() {
    const host = this.rootEl.querySelector('#fc-body-host');
    if (!host) return;

    if (this.mode === 'cards') {
      this.renderCardsMode(host);
    } else if (this.mode === 'drill') {
      this.renderDrillMode(host);
    } else if (this.mode === 'quiz') {
      this.renderQuizMode(host);
    } else if (this.mode === 'mnemonics') {
      this.renderMnemonicsMode(host);
    }
  }

  renderCardsMode(host) {
    const card = this.cards[this.cardIndex] || this.cards[0];
    const deck = FLASHCARD_DECKS.find((d) => d.id === this.deckId);
    const weakSet = this.getWeakCards();

    host.innerHTML = `
      <div class="fc-workspace">
        <aside class="fc-deck-sidebar" aria-label="デッキ選択">
          <div style="font-weight:700;font-size:0.86rem;margin-bottom:0.25rem;">学習デッキ (${FLASHCARD_DECKS.length}種)</div>
          ${FLASHCARD_DECKS.map((d) => `
            <button type="button" id="deck-btn-${d.id}" class="fc-deck-btn ${this.deckId === d.id ? 'is-active' : ''}" data-deck-id="${d.id}">
              <span class="fc-deck-title">${escapeHTML(d.title)}</span>
              <span class="fc-deck-desc">${escapeHTML(d.desc)}</span>
            </button>
          `).join('')}
        </aside>

        <div class="fc-stage">
          <div class="fc-toolbar">
            <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
              <span class="chip-tag">${escapeHTML(deck?.title || '')}</span>
              <span class="chip-tag" style="font-family:var(--font-mono);">${this.cardIndex + 1} / ${this.cards.length}</span>
            </div>

            <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
              <select id="fc-dir-select" class="viz-select" aria-label="出題方向">
                <option value="sym-to-name" ${this.direction === 'sym-to-name' ? 'selected' : ''}>記号 → 日本語名</option>
                <option value="name-to-sym" ${this.direction === 'name-to-sym' ? 'selected' : ''}>日本語名 → 記号</option>
                <option value="z-to-all" ${this.direction === 'z-to-all' ? 'selected' : ''}>原子番号 → 記号・名称</option>
                <option value="feature-to-el" ${this.direction === 'feature-to-el' ? 'selected' : ''}>特徴 → 元素名</option>
              </select>
              <button type="button" id="fc-shuffle-btn" class="btn btn-sm">シャッフル</button>
              <button type="button" id="fc-mnemonic-btn" class="btn btn-sm ${this.showMnemonic ? 'is-active' : ''}">語呂ヒント</button>
            </div>
          </div>

          <div class="fc-card-perspective" id="fc-card-flip-box" role="button" tabindex="0" aria-label="カードをめくる (Spaceキー)">
            <div class="fc-card-inner ${this.isFlipped ? 'is-flipped' : ''}">
              <div class="fc-card-face fc-card-front">
                <span class="fc-front-kicker">${escapeHTML(card.kicker)}</span>
                <div class="fc-main-prompt">${escapeHTML(card.front)}</div>
                <div class="fc-sub-hint">${escapeHTML(card.hint)}</div>
                <span class="chip-tag">クリックまたは Space キーで答えを見る</span>
              </div>
              <div class="fc-card-face fc-card-back">
                <span class="fc-front-kicker">解答・詳細</span>
                <div class="fc-main-prompt" style="color:var(--accent-primary);font-size:clamp(1.2rem,2.4vw,1.8rem);">${escapeHTML(card.back)}</div>
                <div class="fc-sub-hint">${escapeHTML(card.backSub)}</div>
                ${this.showMnemonic && card.mnemonic ? `<div class="chip-tag" style="white-space:normal;text-align:left;">💡 ${escapeHTML(card.mnemonic)}</div>` : ''}
                ${card.z ? `<button type="button" id="fc-open-3d-btn" class="btn btn-sm btn-teal">この元素を3Dラボで開く</button>` : ''}
              </div>
            </div>
          </div>

          <div class="fc-actions-row">
            <button type="button" id="fc-prev-btn" class="btn btn-sm">← 前へ</button>
            <button type="button" id="fc-again-btn" class="btn btn-sm" style="border-color:var(--accent-amber);color:var(--accent-amber);">
              ${weakSet.has(card.id) ? '★ 要復習中' : 'もう一度 (苦手登録)'}
            </button>
            <button type="button" id="fc-gotit-btn" class="btn btn-sm btn-primary">覚えた！ → 次へ</button>
            <button type="button" id="fc-next-btn" class="btn btn-sm">次へ →</button>
          </div>
        </div>
      </div>
    `;

    host.querySelectorAll('[data-deck-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.deckId = btn.dataset.deckId;
        this.buildDeckCards();
        this.renderBody();
      });
    });

    host.querySelector('#fc-dir-select')?.addEventListener('change', (e) => {
      this.direction = e.target.value;
      this.buildDeckCards();
      this.renderBody();
    });

    host.querySelector('#fc-shuffle-btn')?.addEventListener('click', () => {
      this.cards = shuffleArray(this.cards);
      this.cardIndex = 0;
      this.isFlipped = false;
      this.renderBody();
    });

    host.querySelector('#fc-mnemonic-btn')?.addEventListener('click', () => {
      this.showMnemonic = !this.showMnemonic;
      this.renderBody();
    });

    host.querySelector('#fc-card-flip-box')?.addEventListener('click', (e) => {
      if (e.target.closest('#fc-open-3d-btn')) return;
      this.isFlipped = !this.isFlipped;
      host.querySelector('.fc-card-inner')?.classList.toggle('is-flipped', this.isFlipped);
    });

    host.querySelector('#fc-open-3d-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (card.z) this.onOpenElement(card.z);
    });

    host.querySelector('#fc-prev-btn')?.addEventListener('click', () => {
      this.cardIndex = (this.cardIndex - 1 + this.cards.length) % this.cards.length;
      this.isFlipped = false;
      this.renderBody();
    });

    host.querySelector('#fc-next-btn')?.addEventListener('click', () => {
      this.cardIndex = (this.cardIndex + 1) % this.cards.length;
      this.isFlipped = false;
      this.renderBody();
    });

    host.querySelector('#fc-again-btn')?.addEventListener('click', () => {
      this.setCardWeak(card.id, true);
      this.cardIndex = (this.cardIndex + 1) % this.cards.length;
      this.isFlipped = false;
      this.renderBody();
    });

    host.querySelector('#fc-gotit-btn')?.addEventListener('click', () => {
      this.setCardWeak(card.id, false);
      if (card.z) this.markMastered(card.z);
      this.cardIndex = (this.cardIndex + 1) % this.cards.length;
      this.isFlipped = false;
      this.renderBody();
    });
  }

  getDrillElements() {
    if (this.drillRange === '1-20') return ELEMENTS.filter((e) => e.z <= 20);
    if (this.drillRange === '1-36') return ELEMENTS.filter((e) => e.z <= 36);
    if (this.drillRange === 'group-1-2') return ELEMENTS.filter((e) => e.group === 1 || e.group === 2);
    if (this.drillRange === 'group-17-18') return ELEMENTS.filter((e) => e.group === 17 || e.group === 18);
    return ELEMENTS;
  }

  renderDrillMode(host) {
    const targetEls = this.getDrillElements();
    let correctCount = 0;
    if (this.drillChecked) {
      targetEls.forEach((el) => {
        const ans = (this.drillAnswers[el.z] || '').trim().toLowerCase();
        const expected = this.drillPromptType === 'symbol' ? el.symbol.toLowerCase() : el.nameJa;
        if (ans === expected) correctCount++;
      });
    }

    const useGrid = this.drillRange === '1-20' || this.drillRange === '1-36' || this.drillRange === 'all-118';

    host.innerHTML = `
      <div class="drill-panel">
        <div class="fc-toolbar">
          <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
            <label for="drill-range-select" style="font-size:0.84rem;font-weight:700;">範囲:</label>
            <select id="drill-range-select" class="viz-select">
              <option value="1-20" ${this.drillRange === '1-20' ? 'selected' : ''}>1〜20番 (化学基礎必須)</option>
              <option value="1-36" ${this.drillRange === '1-36' ? 'selected' : ''}>1〜36番 (第4周期まで)</option>
              <option value="group-1-2" ${this.drillRange === 'group-1-2' ? 'selected' : ''}>1族・2族 (アルカリ/土類)</option>
              <option value="group-17-18" ${this.drillRange === 'group-17-18' ? 'selected' : ''}>17族・18族 (ハロゲン/貴ガス)</option>
              <option value="all-118" ${this.drillRange === 'all-118' ? 'selected' : ''}>全118元素チャレンジ</option>
            </select>
            <select id="drill-type-select" class="viz-select">
              <option value="symbol" ${this.drillPromptType === 'symbol' ? 'selected' : ''}>元素記号を入力 (例: Na)</option>
              <option value="nameJa" ${this.drillPromptType === 'nameJa' ? 'selected' : ''}>日本語名を入力 (例: ナトリウム)</option>
            </select>
          </div>

          <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
            ${this.drillChecked ? `<span class="chip-tag" style="color:var(--accent-teal);">正答率: ${correctCount} / ${targetEls.length}</span>` : ''}
            <button type="button" id="drill-check-btn" class="btn btn-sm btn-primary">答え合わせ</button>
            <button type="button" id="drill-reveal-btn" class="btn btn-sm">全解答を表示</button>
            <button type="button" id="drill-clear-btn" class="btn btn-sm">リセット</button>
          </div>
        </div>

        <div class="pt-scroll-wrapper">
          <div class="${useGrid ? 'drill-grid' : 'compare-grid'}" id="drill-cells-wrap">
            ${targetEls.map((el) => {
              const val = this.drillAnswers[el.z] || '';
              const expected = this.drillPromptType === 'symbol' ? el.symbol : el.nameJa;
              const isOk = this.drillChecked && val.trim().toLowerCase() === expected.toLowerCase();
              const isNg = this.drillChecked && !isOk;
              const gridPos = useGrid
                ? el.fBlockPos !== null
                  ? `grid-column:${el.fBlockPos + 2};grid-row:${el.category === 'lanthanide' ? 9 : 10};`
                  : `grid-column:${el.group};grid-row:${el.period};`
                : '';

              return `
                <div class="drill-cell ${isOk ? 'is-correct' : isNg ? 'is-wrong' : ''}" style="${gridPos}">
                  <div class="drill-cell-z">${el.z} (${this.drillPromptType === 'symbol' ? escapeHTML(el.nameJa) : escapeHTML(el.symbol)})</div>
                  <input
                    type="text"
                    class="drill-input"
                    data-drill-z="${el.z}"
                    value="${escapeHTML(val)}"
                    placeholder="${this.drillPromptType === 'symbol' ? '記号' : '元素名'}"
                  />
                  ${isNg ? `<div style="font-size:0.66rem;color:var(--accent-danger);font-weight:700;text-align:center;">答: ${escapeHTML(expected)}</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    host.querySelector('#drill-range-select')?.addEventListener('change', (e) => {
      this.drillRange = e.target.value;
      this.drillChecked = false;
      this.renderBody();
    });
    host.querySelector('#drill-type-select')?.addEventListener('change', (e) => {
      this.drillPromptType = e.target.value;
      this.drillChecked = false;
      this.renderBody();
    });
    host.querySelectorAll('[data-drill-z]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        this.drillAnswers[Number(inp.dataset.drillZ)] = e.target.value;
      });
    });
    host.querySelector('#drill-check-btn')?.addEventListener('click', () => {
      this.drillChecked = true;
      this.renderBody();
    });
    host.querySelector('#drill-reveal-btn')?.addEventListener('click', () => {
      targetEls.forEach((el) => {
        this.drillAnswers[el.z] = this.drillPromptType === 'symbol' ? el.symbol : el.nameJa;
      });
      this.drillChecked = true;
      this.renderBody();
    });
    host.querySelector('#drill-clear-btn')?.addEventListener('click', () => {
      this.drillAnswers = {};
      this.drillChecked = false;
      this.renderBody();
    });
  }

  generateNextQuestion() {
    this.quizChoiceSelected = null;
    const catPool = this.quizCategory === 'all'
      ? ['symbols', 'groups', 'flames', 'compounds']
      : [this.quizCategory];
    const kind = catPool[Math.floor(Math.random() * catPool.length)];

    if (kind === 'flames') {
      const f = FLAME_COLORS_LIST[Math.floor(Math.random() * FLAME_COLORS_LIST.length)];
      const others = shuffleArray(FLAME_COLORS_LIST.filter((x) => x.symbol !== f.symbol)).slice(0, 3);
      const opts = shuffleArray([f, ...others]).map((x) => ({
        label: `${x.colorName} (${x.symbol})`,
        value: x.symbol,
      }));
      this.currentQuestion = {
        prompt: `元素「${getElementByZ(f.z).nameJa} (${f.symbol})」が示す炎色反応の色はどれか？`,
        options: opts,
        correctValue: f.symbol,
        explanation: `${f.symbol} の炎色反応は ${f.colorName} (${f.wl})。語呂: ${f.tip}`,
      };
      return;
    }

    if (kind === 'compounds') {
      const pool = COMPOUNDS_DB.filter((c) => c.geometry && c.bondType);
      const target = pool[Math.floor(Math.random() * pool.length)];
      const others = shuffleArray(pool.filter((c) => c.geometry !== target.geometry)).slice(0, 3);
      const opts = shuffleArray([target, ...others]).map((c) => ({
        label: c.geometry,
        value: c.id,
      }));
      this.currentQuestion = {
        prompt: `「${target.nameJa} (${target.formula})」の立体構造・結晶形状として正しいものはどれか？`,
        options: opts,
        correctValue: target.id,
        explanation: `${target.formula}: ${target.geometry} ／ ${target.bondType} — ${target.bondExplanation}`,
      };
      return;
    }

    if (kind === 'groups') {
      const qTemplates = [
        { p: '18族「貴ガス」の元素に共通する価電子数はいくつ？（Heも含む）', c: '0', o: ['0', '2', '8', '18'], exp: '貴ガス（18族）は閉殻構造で反応しないため、HeもNe〜Ogも「価電子数は 0」と定義されます！' },
        { p: '「常温(25℃)で液体の単体」である2つの元素の組み合わせはどれ？', c: 'Hg と Br₂', o: ['Hg と Br₂', 'Ga と I₂', 'Cs と Cl₂', 'Pb と S₈'], exp: '金属の水銀(Hg)と非金属ハロゲンの臭素(Br₂)の2つだけが常温常圧で液体です。' },
        { p: '冷・濃硝酸(HNO₃)に浸すと表面に酸化被膜ができて「不動態」となる金属4選に入らないものはどれ？', c: 'Cu (銅)', o: ['Cu (銅)', 'Fe (鉄)', 'Al (アルミニウム)', 'Cr (クロム)'], exp: 'Fe, Al, Ni, Crは冷・濃硝酸で不動態化しますが、Cuは普通に溶けて二酸化窒素 NO₂ を発生します！' },
        { p: '酸にも強塩基にも溶ける「両性元素（ああすんなり亜鉛）」に該当しないものは？', c: 'Mg (マグネシウム)', o: ['Mg (マグネシウム)', 'Al (アルミニウム)', 'Sn (スズ)', 'Pb (鉛)'], exp: 'Al, Zn, Sn, Pb（＋Be）が両性元素。Mgは塩基性の典型2族金属です。' },
        { p: '高校化学において「新課程」と「旧課程」で「アルカリ土類金属」への包含が異なる2元素は？', c: 'Be と Mg', o: ['Be と Mg', 'Ca と Sr', 'Ba と Ra', 'Li と Na'], exp: '現行課程では2族すべて(Be〜Ra)をアルカリ土類金属と呼びますが、旧課程ではBeとMgを除外していました。' },
      ];
      const pick = qTemplates[Math.floor(Math.random() * qTemplates.length)];
      this.currentQuestion = {
        prompt: pick.p,
        options: shuffleArray(pick.o).map((v) => ({ label: v, value: v })),
        correctValue: pick.c,
        explanation: pick.exp,
      };
      return;
    }

    // symbols
    const pool = ELEMENTS.slice(0, 54);
    const target = pool[Math.floor(Math.random() * pool.length)];
    const others = shuffleArray(pool.filter((e) => e.z !== target.z)).slice(0, 3);
    const opts = shuffleArray([target, ...others]).map((e) => ({
      label: `${e.symbol} — ${e.nameJa}`,
      value: String(e.z),
    }));
    this.currentQuestion = {
      prompt: `原子番号 ${target.z}（${target.period}周期 ${target.group}族）の元素はどれか？`,
      options: opts,
      correctValue: String(target.z),
      explanation: `${target.z}番は ${target.symbol} (${target.nameJa})。${target.summary}`,
    };
  }

  renderQuizMode(host) {
    const q = this.currentQuestion;
    const answered = this.quizChoiceSelected !== null;

    host.innerHTML = `
      <div class="quiz-card">
        <div class="fc-toolbar">
          <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
            <select id="quiz-cat-select" class="viz-select">
              <option value="all" ${this.quizCategory === 'all' ? 'selected' : ''}>全ジャンル総合</option>
              <option value="symbols" ${this.quizCategory === 'symbols' ? 'selected' : ''}>元素番号・記号</option>
              <option value="groups" ${this.quizCategory === 'groups' ? 'selected' : ''}>族・分類・重要性質</option>
              <option value="flames" ${this.quizCategory === 'flames' ? 'selected' : ''}>炎色反応</option>
              <option value="compounds" ${this.quizCategory === 'compounds' ? 'selected' : ''}>化合物の形状・結合</option>
            </select>
          </div>
          <div style="display:flex;gap:0.45rem;">
            <span class="chip-tag">正解: ${this.quizScore} / ${this.quizTotal}</span>
            <span class="chip-tag" style="color:var(--accent-amber);">連続正解: ${this.quizStreak}</span>
          </div>
        </div>

        <h2 style="margin:0;font-size:1.15rem;">${escapeHTML(q.prompt)}</h2>

        <div class="quiz-options">
          ${q.options.map((opt) => {
            let cls = '';
            if (answered) {
              if (opt.value === q.correctValue) cls = 'is-correct';
              else if (opt.value === this.quizChoiceSelected) cls = 'is-wrong';
            }
            return `
              <button type="button" class="quiz-opt-btn ${cls}" data-quiz-val="${escapeHTML(opt.value)}" ${answered ? 'disabled' : ''}>
                ${escapeHTML(opt.label)}
              </button>
            `;
          }).join('')}
        </div>

        ${answered ? `
          <div class="summary-callout" style="border-left-color:${this.quizChoiceSelected === q.correctValue ? 'var(--accent-teal)' : 'var(--accent-danger)'};">
            <strong>${this.quizChoiceSelected === q.correctValue ? '○ 正解！' : '× 不正解'}</strong> — ${escapeHTML(q.explanation)}
          </div>
          <div style="display:flex;justify-content:flex-end;">
            <button type="button" id="quiz-next-btn" class="btn btn-primary">次の問題へ →</button>
          </div>
        ` : ''}
      </div>
    `;

    host.querySelector('#quiz-cat-select')?.addEventListener('change', (e) => {
      this.quizCategory = e.target.value;
      this.generateNextQuestion();
      this.renderBody();
    });
    host.querySelectorAll('[data-quiz-val]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.quizChoiceSelected !== null) return;
        this.quizChoiceSelected = btn.dataset.quizVal;
        this.quizTotal += 1;
        if (this.quizChoiceSelected === q.correctValue) {
          this.quizScore += 1;
          this.quizStreak += 1;
        } else {
          this.quizStreak = 0;
        }
        this.renderBody();
      });
    });
    host.querySelector('#quiz-next-btn')?.addEventListener('click', () => {
      this.generateNextQuestion();
      this.renderBody();
    });
  }

  renderMnemonicsMode(host) {
    host.innerHTML = `
      <div class="guide-panel">
        <h2>周期表・無機化学 語呂合わせ暗記大全</h2>
        <div class="compare-grid">
          ${MNEMONIC_LIST.map((m) => `
            <div class="compare-card">
              <h3>${escapeHTML(m.title)}</h3>
              <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text-muted);margin-bottom:0.4rem;">${escapeHTML(m.elements)}</div>
              <p style="margin:0 0 0.4rem 0;font-weight:700;font-size:0.9rem;color:var(--accent-primary);">${escapeHTML(m.phrase)}</p>
              <p style="margin:0;font-size:0.82rem;color:var(--text-secondary);">${escapeHTML(m.tip)}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  handleKeydown(e) {
    if (this.mode !== 'cards') return;
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

    if (e.code === 'Space') {
      e.preventDefault();
      this.isFlipped = !this.isFlipped;
      this.rootEl.querySelector('.fc-card-inner')?.classList.toggle('is-flipped', this.isFlipped);
    } else if (e.code === 'ArrowRight') {
      this.cardIndex = (this.cardIndex + 1) % this.cards.length;
      this.isFlipped = false;
      this.renderBody();
    } else if (e.code === 'ArrowLeft') {
      this.cardIndex = (this.cardIndex - 1 + this.cards.length) % this.cards.length;
      this.isFlipped = false;
      this.renderBody();
    }
  }

  bindTopEvents() {
    this.rootEl.querySelectorAll('[data-fc-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.mode = btn.dataset.fcMode;
        this.rootEl.querySelectorAll('[data-fc-mode]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.fcMode === this.mode);
        });
        this.renderBody();
      });
    });
  }

  destroy() {
    window.removeEventListener('keydown', this.keydownHandler);
  }
}
