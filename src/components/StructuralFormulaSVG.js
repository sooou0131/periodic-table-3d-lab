import { escapeHTML } from '../utils/chemistry.js';

/**
 * 化合物の structuralSpec から鮮明なSVG構造式を生成する（画像アセット不使用）
 */
export function renderStructuralFormulaSVG(compound) {
  const spec = compound?.structuralSpec;
  if (!spec) {
    return `<div class="svg-empty">${escapeHTML(compound?.structuralText || '')}</div>`;
  }

  if (spec.kind === 'ionic') {
    return renderIonicGridSVG(spec);
  }
  if (spec.kind === 'network') {
    return renderNetworkSVG(spec);
  }

  // molecule or complex
  const nodes = spec.nodes || [];
  const bonds = spec.bonds || [];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const uid = escapeHTML(compound.id || 'mol');

  let svgParts = [];

  // 錯イオン・分子イオンの角括弧
  if (spec.kind === 'complex' || spec.charge) {
    svgParts.push(`
      <path d="M 24 14 L 16 14 L 16 116 L 24 116" fill="none" stroke="currentColor" stroke-width="1.8" opacity="0.65"/>
      <path d="M 212 14 L 220 14 L 220 116 L 212 116" fill="none" stroke="currentColor" stroke-width="1.8" opacity="0.65"/>
    `);
    if (spec.charge) {
      svgParts.push(`
        <text x="224" y="24" font-family="var(--font-mono)" font-size="12" font-weight="700" fill="var(--accent-amber)">${escapeHTML(spec.charge)}</text>
      `);
    }
  }

  // 矢印マーカー定義（配位結合用）
  const defs = `
    <defs>
      <marker id="coord-arrow-${uid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-amber)"/>
      </marker>
    </defs>
  `;

  // 結合線描画
  for (const b of bonds) {
    const n1 = nodeMap.get(b.from);
    const n2 = nodeMap.get(b.to);
    if (!n1 || !n2) continue;

    const dx = n2.x - n1.x;
    const dy = n2.y - n1.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const px = -uy;
    const py = ux;

    // テキストに重ならないよう両端を少し縮める
    const pad1 = 15;
    const pad2 = 15;
    const x1 = n1.x + ux * pad1;
    const y1 = n1.y + uy * pad1;
    const x2 = n2.x - ux * pad2;
    const y2 = n2.y - uy * pad2;

    if (b.order === 'coord') {
      svgParts.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--accent-amber)" stroke-width="2" marker-end="url(#coord-arrow-${uid})" />`);
    } else if (b.order === 'ionic') {
      svgParts.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--text-muted)" stroke-width="1.6" stroke-dasharray="4 3" />`);
    } else if (b.order === 'resonant') {
      svgParts.push(`<line x1="${(x1 + px * 2.5).toFixed(1)}" y1="${(y1 + py * 2.5).toFixed(1)}" x2="${(x2 + px * 2.5).toFixed(1)}" y2="${(y2 + py * 2.5).toFixed(1)}" stroke="currentColor" stroke-width="1.8" />`);
      svgParts.push(`<line x1="${(x1 - px * 2.5).toFixed(1)}" y1="${(y1 - py * 2.5).toFixed(1)}" x2="${(x2 - px * 2.5).toFixed(1)}" y2="${(y2 - py * 2.5).toFixed(1)}" stroke="var(--accent-primary)" stroke-width="1.6" stroke-dasharray="4 3" />`);
    } else if (b.order === 2) {
      svgParts.push(`<line x1="${(x1 + px * 2.8).toFixed(1)}" y1="${(y1 + py * 2.8).toFixed(1)}" x2="${(x2 + px * 2.8).toFixed(1)}" y2="${(y2 + py * 2.8).toFixed(1)}" stroke="currentColor" stroke-width="1.8" />`);
      svgParts.push(`<line x1="${(x1 - px * 2.8).toFixed(1)}" y1="${(y1 - py * 2.8).toFixed(1)}" x2="${(x2 - px * 2.8).toFixed(1)}" y2="${(y2 - py * 2.8).toFixed(1)}" stroke="currentColor" stroke-width="1.8" />`);
    } else if (b.order === 3) {
      svgParts.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="currentColor" stroke-width="1.6" />`);
      svgParts.push(`<line x1="${(x1 + px * 4.2).toFixed(1)}" y1="${(y1 + py * 4.2).toFixed(1)}" x2="${(x2 + px * 4.2).toFixed(1)}" y2="${(y2 + py * 4.2).toFixed(1)}" stroke="currentColor" stroke-width="1.6" />`);
      svgParts.push(`<line x1="${(x1 - px * 4.2).toFixed(1)}" y1="${(y1 - py * 4.2).toFixed(1)}" x2="${(x2 - px * 4.2).toFixed(1)}" y2="${(y2 - py * 4.2).toFixed(1)}" stroke="currentColor" stroke-width="1.6" />`);
    } else {
      svgParts.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="currentColor" stroke-width="1.9" />`);
    }
  }

  // 原子ラベル＆非共有電子対の点
  for (const n of nodes) {
    const fontSize = n.label.length > 3 ? 10.5 : 13;
    svgParts.push(`
      <circle cx="${n.x}" cy="${n.y}" r="13" fill="var(--bg-surface)" stroke="var(--border-subtle)" stroke-width="1"/>
      <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" font-family="var(--font-mono)" font-size="${fontSize}" font-weight="700" fill="var(--text-primary)">${escapeHTML(n.label)}</text>
    `);

    const lp = n.lonePairs || 0;
    if (lp > 0) {
      if (lp === 2 && n.x === 120 && n.y < 60) {
        // 折れ線中心上の2組は左右上方に4ドット(2組)配置
        svgParts.push(`<circle cx="${n.x - 10}" cy="${n.y - 16}" r="1.9" fill="var(--accent-amber)"/>`);
        svgParts.push(`<circle cx="${n.x - 4}" cy="${n.y - 17}" r="1.9" fill="var(--accent-amber)"/>`);
        svgParts.push(`<circle cx="${n.x + 4}" cy="${n.y - 17}" r="1.9" fill="var(--accent-amber)"/>`);
        svgParts.push(`<circle cx="${n.x + 10}" cy="${n.y - 16}" r="1.9" fill="var(--accent-amber)"/>`);
      } else {
        const offsets = lp === 1
          ? [[0, -17]]
          : lp === 2
            ? [[-7, -17], [7, -17]]
            : lp === 3
              ? [[0, -17], [17, 0], [0, 17]]
              : [[0, -17], [17, 0], [0, 17], [-17, 0]];
        offsets.forEach(([ox, oy]) => {
          const isVert = Math.abs(ox) > Math.abs(oy);
          const dx1 = isVert ? 0 : -2.2;
          const dy1 = isVert ? -2.2 : 0;
          svgParts.push(`<circle cx="${n.x + ox + dx1}" cy="${n.y + oy + dy1}" r="1.9" fill="var(--accent-amber)"/>`);
          svgParts.push(`<circle cx="${n.x + ox - dx1}" cy="${n.y + oy - dy1}" r="1.9" fill="var(--accent-amber)"/>`);
        });
      }
    }
  }

  return `
    <svg viewBox="0 0 240 132" width="232" height="128" role="img" aria-label="${escapeHTML(compound.nameJa)}の構造式">
      ${defs}
      ${svgParts.join('\n')}
    </svg>
    <div class="svg-caption">${escapeHTML(spec.note || '')}</div>
  `;
}

function renderIonicGridSVG(spec) {
  // イオン結晶格子模式図
  const pts = [
    [45, 36, true], [85, 36, false], [125, 36, true],
    [45, 72, false], [85, 72, true], [125, 72, false],
    [45, 108, true], [85, 108, false], [125, 108, true],
  ];
  const gridLines = `
    <line x1="45" y1="36" x2="125" y2="36" stroke="var(--border-strong)" stroke-dasharray="3 3"/>
    <line x1="45" y1="72" x2="125" y2="72" stroke="var(--border-strong)" stroke-dasharray="3 3"/>
    <line x1="45" y1="108" x2="125" y2="108" stroke="var(--border-strong)" stroke-dasharray="3 3"/>
    <line x1="45" y1="36" x2="45" y2="108" stroke="var(--border-strong)" stroke-dasharray="3 3"/>
    <line x1="85" y1="36" x2="85" y2="108" stroke="var(--border-strong)" stroke-dasharray="3 3"/>
    <line x1="125" y1="36" x2="125" y2="108" stroke="var(--border-strong)" stroke-dasharray="3 3"/>
  `;
  const circles = pts
    .map(([x, y, isCat]) => {
      const fill = isCat ? 'var(--accent-primary-soft)' : 'var(--accent-amber-soft)';
      const stroke = isCat ? 'var(--accent-primary)' : 'var(--accent-amber)';
      const txt = isCat ? '+' : '−';
      return `
        <circle cx="${x}" cy="${y}" r="11" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
        <text x="${x}" y="${y + 4}" text-anchor="middle" font-family="var(--font-mono)" font-size="11" font-weight="700" fill="var(--text-primary)">${txt}</text>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 240 132" width="232" height="128" role="img" aria-label="イオン結晶模式図">
      ${gridLines}
      ${circles}
      <text x="148" y="42" font-family="var(--font-mono)" font-size="11" font-weight="700" fill="var(--accent-primary)">陽: ${escapeHTML(spec.cation)}</text>
      <text x="148" y="64" font-family="var(--font-mono)" font-size="11" font-weight="700" fill="var(--accent-amber)">陰: ${escapeHTML(spec.anion)}</text>
      <text x="148" y="88" font-family="var(--font-mono)" font-size="10.5" fill="var(--text-secondary)">組成比 ${escapeHTML(spec.ratioText || '')}</text>
      <text x="148" y="108" font-size="9.5" fill="var(--text-muted)">分子なし・規則配列</text>
    </svg>
    <div class="svg-caption">${escapeHTML(spec.latticeLabel || spec.note || '')}</div>
  `;
}

function renderNetworkSVG(spec) {
  return `
    <svg viewBox="0 0 240 132" width="232" height="128" role="img" aria-label="共有結合網目構造図">
      <line x1="120" y1="62" x2="120" y2="22" stroke="currentColor" stroke-width="2"/>
      <line x1="120" y1="62" x2="72" y2="86" stroke="currentColor" stroke-width="2"/>
      <line x1="120" y1="62" x2="168" y2="86" stroke="currentColor" stroke-width="2"/>
      <line x1="120" y1="62" x2="120" y2="108" stroke="currentColor" stroke-width="2"/>
      <line x1="72" y1="86" x2="38" y2="108" stroke="var(--text-muted)" stroke-width="1.5" stroke-dasharray="3 3"/>
      <line x1="168" y1="86" x2="202" y2="108" stroke="var(--text-muted)" stroke-width="1.5" stroke-dasharray="3 3"/>
      <line x1="120" y1="22" x2="86" y2="12" stroke="var(--text-muted)" stroke-width="1.5" stroke-dasharray="3 3"/>
      <line x1="120" y1="22" x2="154" y2="12" stroke="var(--text-muted)" stroke-width="1.5" stroke-dasharray="3 3"/>

      <circle cx="120" cy="62" r="14" fill="var(--accent-teal-soft)" stroke="var(--accent-teal)" stroke-width="1.6"/>
      <text x="120" y="66" text-anchor="middle" font-family="var(--font-mono)" font-size="11.5" font-weight="700" fill="var(--text-primary)">${escapeHTML(spec.center)}</text>

      <circle cx="120" cy="22" r="11" fill="var(--bg-surface)" stroke="var(--border-strong)"/>
      <text x="120" y="26" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" font-weight="700" fill="var(--text-primary)">${escapeHTML(spec.ligand)}</text>

      <circle cx="72" cy="86" r="11" fill="var(--bg-surface)" stroke="var(--border-strong)"/>
      <text x="72" y="90" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" font-weight="700" fill="var(--text-primary)">${escapeHTML(spec.ligand)}</text>

      <circle cx="168" cy="86" r="11" fill="var(--bg-surface)" stroke="var(--border-strong)"/>
      <text x="168" y="90" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" font-weight="700" fill="var(--text-primary)">${escapeHTML(spec.ligand)}</text>

      <circle cx="120" cy="108" r="11" fill="var(--bg-surface)" stroke="var(--border-strong)"/>
      <text x="120" y="112" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" font-weight="700" fill="var(--text-primary)">${escapeHTML(spec.ligand)}</text>
    </svg>
    <div class="svg-caption">${escapeHTML(spec.coordDesc || spec.note || '')}</div>
  `;
}
