/**
 * 化合物データの SVG 構造式仕様 (structuralSpec) 生成ヘルパー
 * すべての化合物で正確な結合次数・非共有電子対・配位矢印・イオン括弧を描画可能にする
 */

export function specDiatomic(a, b, order = 1, note = '', lpA = 0, lpB = 0) {
  return {
    kind: 'molecule',
    nodes: [
      { id: 'a', label: a, x: 75, y: 65, lonePairs: lpA },
      { id: 'b', label: b, x: 165, y: 65, lonePairs: lpB },
    ],
    bonds: [{ from: 'a', to: 'b', order }],
    note,
  };
}

export function specLinear(left, center, right, ord1 = 1, ord2 = 1, note = '', lpL = 0, lpR = 0, lpC = 0) {
  return {
    kind: 'molecule',
    nodes: [
      { id: 'l', label: left, x: 50, y: 65, lonePairs: lpL },
      { id: 'c', label: center, x: 120, y: 65, lonePairs: lpC },
      { id: 'r', label: right, x: 190, y: 65, lonePairs: lpR },
    ],
    bonds: [
      { from: 'l', to: 'c', order: ord1 },
      { from: 'c', to: 'r', order: ord2 },
    ],
    note,
  };
}

export function specBent(left, center, right, ord1 = 1, ord2 = 1, note = '', lpC = 2, lpL = 0, lpR = 0) {
  return {
    kind: 'molecule',
    nodes: [
      { id: 'c', label: center, x: 120, y: 42, lonePairs: lpC },
      { id: 'l', label: left, x: 64, y: 92, lonePairs: lpL },
      { id: 'r', label: right, x: 176, y: 92, lonePairs: lpR },
    ],
    bonds: [
      { from: 'c', to: 'l', order: ord1 },
      { from: 'c', to: 'r', order: ord2 },
    ],
    note,
  };
}

export function specTrigonalPlanar(center, top, bl, br, ordT = 1, ordBL = 1, ordBR = 1, note = '', charge = '') {
  return {
    kind: charge ? 'complex' : 'molecule',
    charge,
    nodes: [
      { id: 'c', label: center, x: 120, y: 68 },
      { id: 't', label: top, x: 120, y: 24 },
      { id: 'bl', label: bl, x: 66, y: 100 },
      { id: 'br', label: br, x: 174, y: 100 },
    ],
    bonds: [
      { from: 'c', to: 't', order: ordT },
      { from: 'c', to: 'bl', order: ordBL },
      { from: 'c', to: 'br', order: ordBR },
    ],
    note,
  };
}

export function specPyramidal(center, l1, l2, l3, note = '', lpC = 1) {
  return {
    kind: 'molecule',
    nodes: [
      { id: 'c', label: center, x: 120, y: 42, lonePairs: lpC },
      { id: 'l1', label: l1, x: 64, y: 94 },
      { id: 'l2', label: l2, x: 120, y: 102 },
      { id: 'l3', label: l3, x: 176, y: 94 },
    ],
    bonds: [
      { from: 'c', to: 'l1', order: 1 },
      { from: 'c', to: 'l2', order: 1 },
      { from: 'c', to: 'l3', order: 1 },
    ],
    note,
  };
}

export function specTetrahedral(center, top, left, right, bottom, orders = [1, 1, 1, 1], note = '', charge = '') {
  return {
    kind: charge ? 'complex' : 'molecule',
    charge,
    nodes: [
      { id: 'c', label: center, x: 120, y: 65 },
      { id: 't', label: top, x: 120, y: 20 },
      { id: 'l', label: left, x: 62, y: 65 },
      { id: 'r', label: right, x: 178, y: 65 },
      { id: 'b', label: bottom, x: 120, y: 110 },
    ],
    bonds: [
      { from: 'c', to: 't', order: orders[0] },
      { from: 'c', to: 'l', order: orders[1] },
      { from: 'c', to: 'r', order: orders[2] },
      { from: 'c', to: 'b', order: orders[3] },
    ],
    note,
  };
}

export function specSquarePlanar(center, tl, tr, bl, br, orders = ['coord', 'coord', 'coord', 'coord'], note = '', charge = '') {
  return {
    kind: 'complex',
    charge,
    nodes: [
      { id: 'c', label: center, x: 120, y: 65 },
      { id: 'tl', label: tl, x: 62, y: 26 },
      { id: 'tr', label: tr, x: 178, y: 26 },
      { id: 'bl', label: bl, x: 62, y: 104 },
      { id: 'br', label: br, x: 178, y: 104 },
    ],
    bonds: [
      { from: 'tl', to: 'c', order: orders[0] },
      { from: 'tr', to: 'c', order: orders[1] },
      { from: 'bl', to: 'c', order: orders[2] },
      { from: 'br', to: 'c', order: orders[3] },
    ],
    note,
  };
}

export function specOctahedral(center, axT, axB, eq1, eq2, eq3, eq4, orders = [1, 1, 1, 1, 1, 1], note = '', charge = '') {
  return {
    kind: charge ? 'complex' : 'molecule',
    charge,
    nodes: [
      { id: 'c', label: center, x: 120, y: 65 },
      { id: 't', label: axT, x: 120, y: 18 },
      { id: 'b', label: axB, x: 120, y: 112 },
      { id: 'e1', label: eq1, x: 52, y: 42 },
      { id: 'e2', label: eq2, x: 188, y: 42 },
      { id: 'e3', label: eq3, x: 52, y: 88 },
      { id: 'e4', label: eq4, x: 188, y: 88 },
    ],
    bonds: [
      { from: 't', to: 'c', order: orders[0] },
      { from: 'b', to: 'c', order: orders[1] },
      { from: 'e1', to: 'c', order: orders[2] },
      { from: 'e2', to: 'c', order: orders[3] },
      { from: 'e3', to: 'c', order: orders[4] },
      { from: 'e4', to: 'c', order: orders[5] },
    ],
    note,
  };
}

export function specIonic(cation, anion, ratioText, latticeLabel, note = '') {
  return {
    kind: 'ionic',
    cation,
    anion,
    ratioText,
    latticeLabel,
    note,
  };
}

export function specNetwork(center, ligand, coordDesc, note = '') {
  return {
    kind: 'network',
    center,
    ligand,
    coordDesc,
    note,
  };
}
