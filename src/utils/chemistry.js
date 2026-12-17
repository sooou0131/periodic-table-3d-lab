/**
 * 化学式・電子配置・温度・3D CPKカラーなどのユーティリティ
 */

export function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * 単一の化学式・イオン式をHTML化する
 * 規約:
 *  - 多原子イオンの価数は `^2-`, `^3+`, `^+`, `^-` または `[...]2+` 形式で記述可能
 *  - 単原子多価イオンの `Fe^3+`, `Cu^2+` にも対応
 *  - `·5H2O` や `·2H2O` の結晶水係数にも対応
 */
export function formatFormulaHTML(raw) {
  if (!raw) return '';
  const text = escapeHTML(String(raw).trim());

  // 結晶水やドット区切り（· または .）で分割して各パートを整形
  const parts = text.split(/(·)/);
  return parts
    .map((part) => {
      if (part === '·') return '&middot;';
      return formatSingleFormulaToken(part);
    })
    .join('');
}

function formatSingleFormulaToken(token) {
  if (!token) return '';

  // 先頭の化学量論係数（例: "5H2O" -> "5" + "H2O", "12H2O"）
  let leadCoeff = '';
  let body = token;
  const leadMatch = body.match(/^(\d+(?:\.\d+)?)(?=[A-Z[(])/);
  if (leadMatch) {
    leadCoeff = leadMatch[1];
    body = body.slice(leadCoeff.length);
  }

  // 明示的キャレット上付き（例: SO4^2-, Fe^3+, Hg2^2+, [Cu(NH3)4]^2+）
  const caretIdx = body.indexOf('^');
  if (caretIdx !== -1) {
    const base = body.slice(0, caretIdx);
    const sup = body.slice(caretIdx + 1);
    return leadCoeff + applySubscripts(base) + `<sup>${sup}</sup>`;
  }

  // 角括弧直後の荷電（例: [Cu(NH3)4]2+, [Ag(NH3)2]+, [Al(OH)4]-）
  const bracketCharge = body.match(/^(\[[^\]]+\])(\d*[+-])$/);
  if (bracketCharge) {
    return leadCoeff + applySubscripts(bracketCharge[1]) + `<sup>${bracketCharge[2]}</sup>`;
  }

  // 末尾の単一符号荷電（例: NH4+, OH-, MnO4-, Cl-, Na+, H+, e-）
  const singleSign = body.match(/^(.+?)([+-])$/);
  if (singleSign && !body.endsWith('--')) {
    return leadCoeff + applySubscripts(singleSign[1]) + `<sup>${singleSign[2]}</sup>`;
  }

  return leadCoeff + applySubscripts(body);
}

function applySubscripts(str) {
  // 元素記号・閉じ括弧・] の直後の数字を下付きにする
  return str.replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>');
}

/**
 * 化学反応式全体をHTML化する
 */
export function formatEquationHTML(eq) {
  if (!eq) return '';
  const normalized = String(eq).replace(/->/g, '→');
  const escaped = escapeHTML(normalized);
  // 矢印や演算子、空白でトークン化しつつ、各化学式トークンをフォーマット
  return escaped
    .split(/(\s+|\s+→\s+|\s+⇄\s+|\s+\+\s+)/)
    .map((seg) => {
      if (!seg || /^\s+$/.test(seg)) return seg;
      if (seg === '+' || seg === '→' || seg === '⇄' || seg === '=') {
        return seg;
      }
      if (seg === 'e-') {
        return 'e<sup>-</sup>';
      }
      // 日本語テキストや括弧注記（(aq), (s), (g), (l), (濃), (希), (赤) 等）および矢印を含む場合
      const stateSuffixMatch = seg.match(
        /^(.+?)((?:[↑↓]|\((?:aq|s|g|l|濃|希|熱|冷|白|黒|黄|青|赤|橙|桃|黄緑|淡桃|淡黄|赤褐|青白|黄色|白色|赤色|橙色|無色|赤橙|緑|青紫|白沈|黒沈|赤褐沈|青白沈|淡黄沈|黄沈|コロイド)\))*)$/
      );
      if (stateSuffixMatch && /[A-Z]/.test(stateSuffixMatch[1]) && !/[^\x00-\x7F]/.test(stateSuffixMatch[1].replace(/·/g, ''))) {
        const mainPart = formatFormulaHTML(stateSuffixMatch[1]);
        const suffix = stateSuffixMatch[2] || '';
        return mainPart + suffix;
      }
      return seg;
    })
    .join('');
}

/**
 * 電子配置テキストをHTML化する（例: "1s2 2s2 2p6" -> "1s<sup>2</sup> 2s<sup>2</sup> 2p<sup>6</sup>"）
 */
export function formatElectronConfigHTML(config) {
  if (!config) return '';
  return escapeHTML(config).replace(/([spdfg])(\d+)/g, '$1<sup>$2</sup>');
}

export function kelvinToCelsius(k) {
  if (k === null || k === undefined || Number.isNaN(k)) return null;
  return Math.round((k - 273.15) * 10) / 10;
}

export function formatTemp(k) {
  if (k === null || k === undefined || Number.isNaN(k)) return 'データなし（短寿命/理論値）';
  const c = kelvinToCelsius(k);
  return `${k.toLocaleString('ja-JP')} K (${c >= 0 ? '' : ''}${c.toLocaleString('ja-JP')} ℃)`;
}

export function getStateAtTemp(el, tempK) {
  if (el.meltK == null && el.boilK == null) {
    return el.stateAtSTP || 'unknown';
  }
  const melt = el.meltK;
  const boil = el.boilK;
  if (boil != null && tempK >= boil) return 'gas';
  if (melt != null && tempK >= melt) {
    if (boil == null) return 'liquid';
    return 'liquid';
  }
  if (melt != null && tempK < melt) return 'solid';
  if (boil != null && tempK < boil) return 'solid';
  return el.stateAtSTP || 'unknown';
}

export const STATE_LABELS_JA = {
  solid: '固体',
  liquid: '液体',
  gas: '気体',
  unknown: '未確定（超重元素）',
};

/**
 * 全118元素の3D球体カラー（CPK準拠＋周期律カラー）と共有結合半径(pm)
 */
const CPK_HEX_BY_Z = {
  1: '#F8FAFC', // H
  2: '#BAE6FD', // He
  3: '#FB7185', // Li
  4: '#84CC16', // Be
  5: '#FBBF24', // B
  6: '#334155', // C
  7: '#3B82F6', // N
  8: '#EF4444', // O
  9: '#4ADE80', // F
  10: '#38BDF8', // Ne
  11: '#F59E0B', // Na
  12: '#65A30D', // Mg
  13: '#94A3B8', // Al
  14: '#D97706', // Si
  15: '#F97316', // P
  16: '#EAB308', // S
  17: '#22C55E', // Cl
  18: '#0EA5E9', // Ar
  19: '#EC4899', // K
  20: '#16A34A', // Ca
  21: '#CBD5E1', // Sc
  22: '#94A3B8', // Ti
  23: '#64748B', // V
  24: '#60A5FA', // Cr
  25: '#FB923C', // Mn
  26: '#EA580C', // Fe
  27: '#2563EB', // Co
  28: '#10B981', // Ni
  29: '#D97706', // Cu
  30: '#64748B', // Zn
  31: '#9CA3AF', // Ga
  32: '#78716C', // Ge
  33: '#A855F7', // As (原子球3D識別用のみ)
  34: '#F59E0B', // Se
  35: '#991B1B', // Br
  36: '#0284C7', // Kr
  37: '#E11D48', // Rb
  38: '#15803D', // Sr
  39: '#94A3B8', // Y
  40: '#38BDF8', // Zr
  41: '#2DD4BF', // Nb
  42: '#14B8A6', // Mo
  43: '#0D9488', // Tc
  44: '#0F766E', // Ru
  45: '#0E7490', // Rh
  46: '#0369A1', // Pd
  47: '#E2E8F0', // Ag
  48: '#FACC15', // Cd
  49: '#71717A', // In
  50: '#6B7280', // Sn
  51: '#8B5CF6', // Sb
  52: '#D97706', // Te
  53: '#6D28D9', // I (ヨウ素固有色: 深紫)
  54: '#06B6D4', // Xe
  55: '#BE123C', // Cs
  56: '#166534', // Ba
  57: '#38BDF8', // La
  58: '#FDE047', // Ce
  59: '#86EFAC', // Pr
  60: '#4ADE80', // Nd
  61: '#34D399', // Pm
  62: '#2DD4BF', // Sm
  63: '#22D3EE', // Eu
  64: '#60A5FA', // Gd
  65: '#93C5FD', // Tb
  66: '#5EEAD4', // Dy
  67: '#2DD4BF', // Ho
  68: '#10B981', // Er
  69: '#059669', // Tm
  70: '#14B8A6', // Yb
  71: '#0D9488', // Lu
  72: '#0EA5E9', // Hf
  73: '#3B82F6', // Ta
  74: '#0284C7', // W
  75: '#2563EB', // Re
  76: '#1D4ED8', // Os
  77: '#1E40AF', // Ir
  78: '#D1D5DB', // Pt
  79: '#FBBF24', // Au
  80: '#9CA3AF', // Hg
  81: '#A16207', // Tl
  82: '#475569', // Pb
  83: '#7E22CE', // Bi
  84: '#CA8A04', // Po
  85: '#57534E', // At
  86: '#0891B2', // Rn
  87: '#9F1239', // Fr
  88: '#14532D', // Ra
  89: '#38BDF8', // Ac
  90: '#0EA5E9', // Th
  91: '#0284C7', // Pa
  92: '#15803D', // U
  93: '#0369A1', // Np
  94: '#0E7490', // Pu
  95: '#0F766E', // Am
  96: '#0D9488', // Cm
  97: '#059669', // Bk
  98: '#10B981', // Cf
  99: '#14B8A6', // Es
  100: '#2DD4BF', // Fm
  101: '#06B6D4', // Md
  102: '#0891B2', // No
  103: '#0E7490', // Lr
  104: '#E11D48', // Rf
  105: '#EA580C', // Db
  106: '#D97706', // Sg
  107: '#CA8A04', // Bh
  108: '#65A30D', // Hs
  109: '#0D9488', // Mt
  110: '#0284C7', // Ds
  111: '#F59E0B', // Rg
  112: '#94A3B8', // Cn
  113: '#64748B', // Nh
  114: '#475569', // Fl
  115: '#0EA5E9', // Mc
  116: '#EAB308', // Lv
  117: '#16A34A', // Ts
  118: '#06B6D4', // Og
};

export function getElementCPKColor(z) {
  return CPK_HEX_BY_Z[z] || '#94A3B8';
}
