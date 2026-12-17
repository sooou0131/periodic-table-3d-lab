import './styles/tokens.css';
import './styles/layout.css';
import './styles/periodic-table.css';
import './styles/element-lab.css';
import './styles/inorganic-guide.css';
import './styles/flashcards.css';

import { PeriodicTableView } from './components/PeriodicTableView.js';
import { ElementLabView } from './components/ElementLabView.js';
import { InorganicGuideView } from './components/InorganicGuideView.js';
import { FlashcardView } from './components/FlashcardView.js';

const STORAGE_KEYS = {
  theme: 'pt3d_theme_v1',
  mastered: 'pt3d_mastered_v1',
  weak: 'pt3d_weak_v1',
};

function readStorageJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorageJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

class AppController {
  constructor() {
    this.mainEl = document.getElementById('main-content');
    this.theme = readStorageJSON(STORAGE_KEYS.theme, 'light');
    this.masteredSet = new Set(readStorageJSON(STORAGE_KEYS.mastered, []));
    this.weakSet = new Set(readStorageJSON(STORAGE_KEYS.weak, []));
    this.currentView = null;
    this.lastElementZ = 6; // デフォルト3Dラボリンク先（炭素 C）

    this.applyTheme(this.theme);
    this.updateMasteryPill();
    this.bindGlobalControls();

    window.addEventListener('hashchange', () => this.renderRoute());
    this.renderRoute();
  }

  applyTheme(theme) {
    this.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', this.theme);
    writeStorageJSON(STORAGE_KEYS.theme, this.theme);

    const iconEl = document.getElementById('theme-toggle-icon');
    const labelEl = document.getElementById('theme-toggle-label');
    if (iconEl) iconEl.textContent = this.theme === 'dark' ? '☾' : '☀';
    if (labelEl) labelEl.textContent = this.theme === 'dark' ? 'ダーク' : 'ライト';
  }

  bindGlobalControls() {
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        this.applyTheme(this.theme === 'light' ? 'dark' : 'light');
        if (this.currentView && typeof this.currentView.render === 'function' && !(this.currentView instanceof ElementLabView)) {
          this.currentView.render();
        }
      });
    }
  }

  updateMasteryPill() {
    const countEl = document.getElementById('mastery-count');
    if (countEl) {
      countEl.textContent = `${this.masteredSet.size} / 118`;
    }
  }

  isMastered = (z) => this.masteredSet.has(Number(z));

  markMastered = (z) => {
    this.masteredSet.add(Number(z));
    writeStorageJSON(STORAGE_KEYS.mastered, Array.from(this.masteredSet));
    this.updateMasteryPill();
  };

  toggleMastered = (z) => {
    const num = Number(z);
    if (this.masteredSet.has(num)) {
      this.masteredSet.delete(num);
    } else {
      this.masteredSet.add(num);
    }
    writeStorageJSON(STORAGE_KEYS.mastered, Array.from(this.masteredSet));
    this.updateMasteryPill();
    return this.masteredSet.has(num);
  };

  getWeakCards = () => this.weakSet;

  setCardWeak = (id, isWeak) => {
    if (isWeak) this.weakSet.add(id);
    else this.weakSet.delete(id);
    writeStorageJSON(STORAGE_KEYS.weak, Array.from(this.weakSet));
  };

  navigateTo(hash) {
    if (window.location.hash === hash) {
      this.renderRoute();
    } else {
      window.location.hash = hash;
    }
  }

  openElement = (z) => {
    const clamped = Math.max(1, Math.min(118, Number(z) || 1));
    this.lastElementZ = clamped;
    this.navigateTo(`#/element/${clamped}`);
  };

  updateNavActive(routeName) {
    document.querySelectorAll('.nav-link').forEach((link) => {
      link.classList.toggle('is-active', link.dataset.route === routeName);
    });
    const navLab = document.getElementById('nav-lab');
    if (navLab) {
      navLab.setAttribute('href', `#/element/${this.lastElementZ}`);
    }
  }

  parseHash() {
    const raw = (window.location.hash || '#/table').replace(/^#/, '');
    const parts = raw.split('/').filter(Boolean);
    if (parts[0] === 'element' && parts[1]) {
      const z = Number(parts[1]);
      if (z >= 1 && z <= 118) return { name: 'element', z };
    }
    if (parts[0] === 'inorganic') return { name: 'inorganic' };
    if (parts[0] === 'flashcards') return { name: 'flashcards' };
    return { name: 'table' };
  }

  renderRoute() {
    const route = this.parseHash();

    if (this.currentView && typeof this.currentView.destroy === 'function') {
      this.currentView.destroy();
    }
    this.currentView = null;
    this.updateNavActive(route.name);

    if (route.name === 'element') {
      this.lastElementZ = route.z;
      this.updateNavActive('element');
      this.currentView = new ElementLabView(this.mainEl, {
        z: route.z,
        onNavigateElement: (nextZ) => this.openElement(nextZ),
        onBackToTable: () => this.navigateTo('#/table'),
        isMastered: this.isMastered,
        toggleMastered: this.toggleMastered,
      });
      this.currentView.render();
    } else if (route.name === 'inorganic') {
      this.currentView = new InorganicGuideView(this.mainEl, {
        onOpenElement: (z) => this.openElement(z),
      });
      this.currentView.render();
    } else if (route.name === 'flashcards') {
      this.currentView = new FlashcardView(this.mainEl, {
        onOpenElement: (z) => this.openElement(z),
        getWeakCards: this.getWeakCards,
        setCardWeak: this.setCardWeak,
        markMastered: this.markMastered,
      });
      this.currentView.render();
    } else {
      this.currentView = new PeriodicTableView(this.mainEl, {
        onOpenElement: (z) => this.openElement(z),
        isMastered: this.isMastered,
        getTheme: () => this.theme,
      });
      this.currentView.render();
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

new AppController();
