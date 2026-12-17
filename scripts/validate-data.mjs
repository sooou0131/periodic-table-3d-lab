import { ELEMENTS } from '../src/data/elements-index.js';
import { COMPOUNDS_DB, getCompoundsForElement } from '../src/data/compounds-db.js';
import {
  FLAME_COLORS_LIST,
  PRECIPITATION_MATRIX,
  SCOP_ALLOTROPES,
} from '../src/data/inorganic-guide-data.js';

const VALID_TEMPLATES = new Set([
  'diatomic',
  'linear',
  'bent',
  'trigonal_planar',
  'trigonal_pyramidal',
  'tetrahedral',
  'square_planar',
  'trigonal_bipyramidal',
  'octahedral',
  't_shaped',
  'peroxide',
  'ethane_like',
  'ethene_like',
  'ethyne_like',
  'benzene_ring',
  'oxyacid_tetra',
  'oxyacid_planar',
  'dichromate',
  'dimer_bridge',
  'oxide_cage',
  'lattice_nacl',
  'lattice_cscl',
  'lattice_zns',
  'lattice_caf2',
  'lattice_rutile',
  'lattice_sio2',
  'lattice_corundum',
  'lattice_layered',
  'lattice_perovskite',
  'lattice_alloy',
]);

let errors = 0;
function fail(msg) {
  console.error(`❌ ERROR: ${msg}`);
  errors += 1;
}

console.log('=== 元素3Dラボ データ整合性チェック開始 ===');

// 1. 全118元素連続チェック
if (ELEMENTS.length !== 118) {
  fail(`Expected 118 elements, found ${ELEMENTS.length}`);
}

for (let i = 0; i < 118; i++) {
  const expectedZ = i + 1;
  const el = ELEMENTS[i];
  if (!el || el.z !== expectedZ) {
    fail(`Element at index ${i} should have z=${expectedZ}, got ${el?.z}`);
    continue;
  }

  // 電子殻合計 == Z
  const shellSum = (el.shells || []).reduce((acc, n) => acc + n, 0);
  if (shellSum !== el.z) {
    fail(`Z=${el.z} (${el.symbol}): shells sum=${shellSum} != ${el.z} [${el.shells}]`);
  }

  // 貴ガスの価電子数 === 0
  if (el.group === 18 && el.valenceElectrons !== 0) {
    fail(`Z=${el.z} (${el.symbol}): noble gas must have valenceElectrons=0, got ${el.valenceElectrons}`);
  }

  // 必須解説テキスト非空チェック
  if (!el.summary || !el.appearance || !Array.isArray(el.highlights) || el.highlights.length === 0) {
    fail(`Z=${el.z} (${el.symbol}): missing summary/appearance/highlights`);
  }
  if (!Array.isArray(el.examPoints) || el.examPoints.length === 0) {
    fail(`Z=${el.z} (${el.symbol}): missing examPoints`);
  }
  if (!el.production || !el.uses || !el.mnemonic) {
    fail(`Z=${el.z} (${el.symbol}): missing production/uses/mnemonic`);
  }

  // 化合物が全118元素すべてに最低1つ紐づくか
  const comps = getCompoundsForElement(el.z);
  if (comps.length === 0) {
    fail(`Z=${el.z} (${el.symbol}): has 0 linked compounds`);
  }
}

// 2. 化合物データベースチェック
const seenIds = new Set();
for (const c of COMPOUNDS_DB) {
  if (!c.id || seenIds.has(c.id)) {
    fail(`Duplicate or missing compound id: ${c.id}`);
  }
  seenIds.add(c.id);

  if (!c.formula || !c.nameJa || !c.geometry || !c.bondType || !c.bondExplanation) {
    fail(`Compound ${c.id}: missing required metadata`);
  }
  if (!c.structuralSpec || !c.structuralSpec.kind) {
    fail(`Compound ${c.id}: missing structuralSpec`);
  }
  if (!c.model3d || !VALID_TEMPLATES.has(c.model3d.template)) {
    fail(`Compound ${c.id}: invalid model3d template "${c.model3d?.template}"`);
  }
  for (const ez of c.elements || []) {
    if (ez < 1 || ez > 118) {
      fail(`Compound ${c.id}: invalid element z=${ez}`);
    }
  }
}

// 3. 無機化学ガイド参照Zチェック
for (const f of FLAME_COLORS_LIST) {
  if (f.z < 1 || f.z > 118) fail(`Invalid Z in FLAME_COLORS_LIST: ${f.z}`);
}
for (const p of PRECIPITATION_MATRIX) {
  if (p.z < 1 || p.z > 118) fail(`Invalid Z in PRECIPITATION_MATRIX: ${p.z}`);
}
for (const s of SCOP_ALLOTROPES) {
  if (s.elementZ < 1 || s.elementZ > 118) fail(`Invalid Z in SCOP_ALLOTROPES: ${s.elementZ}`);
}

console.log(`検証対象: 元素 ${ELEMENTS.length}件 / 化合物・化学種 ${COMPOUNDS_DB.length}件`);

if (errors > 0) {
  console.error(`\n検証失敗: ${errors} 個のエラーが見つかりました。`);
  process.exit(1);
} else {
  console.log('✅ 全118元素・電子殻・価電子・解説・化合物・3Dテンプレート整合性 100% PASS!');
}
