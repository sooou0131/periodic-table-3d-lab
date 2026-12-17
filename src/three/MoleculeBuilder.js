import * as THREE from 'three';
import { getElementCPKColor } from '../utils/chemistry.js';
import { getElementByZ } from '../data/elements-index.js';

function getAtomVisualRadius(z, spaceFilling = false) {
  const el = getElementByZ(z);
  const pm = el?.atomicRadius || 120;
  const base = z === 1 ? 0.28 : THREE.MathUtils.clamp(0.30 + (pm - 40) * 0.0014, 0.32, 0.56);
  return spaceFilling ? base * 2.25 : base;
}

function addAtom(group, z, pos, spaceFilling, usedZSet) {
  usedZSet.add(z);
  const color = getElementCPKColor(z);
  const radius = getAtomVisualRadius(z, spaceFilling);
  const geo = new THREE.SphereGeometry(radius, 24, 18);
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: 0.24,
    metalness: 0.22,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(pos[0], pos[1], pos[2]);
  group.add(mesh);
  return mesh;
}

function addBond(group, p1, p2, order = 1, isCoord = false) {
  const v1 = new THREE.Vector3(...p1);
  const v2 = new THREE.Vector3(...p2);
  const dir = v2.clone().sub(v1);
  const len = dir.length();
  if (len < 1e-4) return;
  const normDir = dir.clone().normalize();
  const mid = v1.clone().add(v2).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normDir);

  if (order === 0) return;

  if (isCoord) {
    // 配位結合：ゴールドの軸＋中心に向かって方向を示す矢印コーン
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.3,
      roughness: 0.28,
      metalness: 0.35,
    });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, len, 12), mat);
    shaft.quaternion.copy(quat);
    shaft.position.copy(mid);
    group.add(shaft);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 14), mat);
    cone.quaternion.copy(quat);
    // 配位子(p2)→中心(p1)へ矢印が向くか、指定方向(p1→p2)に向くかを呼び出し規約で統一：
    // 本関数では p2(配位子) -> p1(中心金属) へ矢印が向くため逆向きにする
    const revQuat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      normDir.clone().negate()
    );
    cone.quaternion.copy(revQuat);
    cone.position.copy(v1).addScaledVector(normDir, len * 0.42);
    group.add(cone);
    return;
  }

  if (order === 1.5 || order === 1.33 || order === 'resonant') {
    const perp = getPerpVector(normDir);
    const matSolid = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 });
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, len, 10), matSolid);
    c1.quaternion.copy(quat);
    c1.position.copy(mid).addScaledVector(perp, 0.075);
    group.add(c1);

    const geoDash = new THREE.BufferGeometry().setFromPoints([
      v1.clone().addScaledVector(perp, -0.075),
      v2.clone().addScaledVector(perp, -0.075),
    ]);
    const matDash = new THREE.LineDashedMaterial({ color: 0x93c5fd, dashSize: 0.14, gapSize: 0.09 });
    const dashLine = new THREE.Line(geoDash, matDash);
    dashLine.computeLineDistances();
    group.add(dashLine);
    return;
  }

  const perp = getPerpVector(normDir);
  const offsets = order === 3 ? [-0.11, 0, 0.11] : order === 2 ? [-0.08, 0.08] : [0];
  const rad = order > 1 ? 0.048 : 0.068;
  const mat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.32, metalness: 0.15 });

  for (const off of offsets) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 12), mat);
    cyl.quaternion.copy(quat);
    cyl.position.copy(mid).addScaledVector(perp, off);
    group.add(cyl);
  }
}

function addIonicDash(group, p1, p2, colorHex = 0x94a3b8) {
  const geo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(...p1),
    new THREE.Vector3(...p2),
  ]);
  const mat = new THREE.LineDashedMaterial({
    color: colorHex,
    dashSize: 0.13,
    gapSize: 0.09,
    transparent: true,
    opacity: 0.72,
  });
  const line = new THREE.Line(geo, mat);
  line.computeLineDistances();
  group.add(line);
}

function addLonePairLobe(group, origin, dirVec) {
  const dir = dirVec.clone().normalize();
  const lobeGroup = new THREE.Group();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

  const lobeGeo = new THREE.SphereGeometry(0.42, 18, 14);
  lobeGeo.scale(0.68, 1.25, 0.68);
  const lobeMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xd97706,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });
  const lobeMesh = new THREE.Mesh(lobeGeo, lobeMat);
  lobeMesh.quaternion.copy(quat);
  lobeMesh.position.copy(new THREE.Vector3(...origin)).addScaledVector(dir, 0.78);
  lobeGroup.add(lobeMesh);

  // 非共有電子対の2電子点
  const perp = getPerpVector(dir);
  const dotGeo = new THREE.SphereGeometry(0.065, 10, 10);
  const dotMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  for (const s of [-0.13, 0.13]) {
    const d = new THREE.Mesh(dotGeo, dotMat);
    d.position.copy(new THREE.Vector3(...origin)).addScaledVector(dir, 0.85).addScaledVector(perp, s);
    lobeGroup.add(d);
  }
  group.add(lobeGroup);
}

function addDipoleVector(group, dirArr) {
  if (!dirArr) return;
  const dir = new THREE.Vector3(...dirArr);
  if (dir.lengthSq() < 1e-4) return;
  dir.normalize();
  const arrow = new THREE.ArrowHelper(dir, dir.clone().multiplyScalar(-1.55), 3.1, 0x38bdf8, 0.42, 0.24);
  group.add(arrow);
}

function getPerpVector(dir) {
  const p = new THREE.Vector3(1, 0, 0);
  if (Math.abs(dir.dot(p)) > 0.9) p.set(0, 0, 1);
  return new THREE.Vector3().crossVectors(dir, p).normalize();
}

function addUnitBox(group, sx, sy, sz) {
  const box = new THREE.BoxGeometry(sx, sy, sz);
  const edges = new THREE.EdgesGeometry(box);
  const line = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.5 })
  );
  group.add(line);
  box.dispose();
}

/**
 * 化合物の3Dモデル／イオン結晶格子をThree.jsシーンに構築する
 * @returns {number[]} 登場する原子番号の配列（凡例表示用）
 */
export function buildCompoundScene(sceneManager, compound, options = {}) {
  const {
    spaceFilling = false,
    showLonePairs = true,
    showDipole = false,
  } = options;

  sceneManager.clearContent();
  const root = sceneManager.contentGroup;
  const molGroup = new THREE.Group();
  root.add(molGroup);

  const usedZSet = new Set();
  const spec = compound?.model3d || { template: 'diatomic', atoms: [1, 1], order: 1 };
  const t = spec.template;

  sceneManager.setCameraPreset([3.4, 2.5, 5.0], [0, 0, 0]);

  if (t === 'diatomic') {
    const [zA, zB] = spec.atoms || [1, 17];
    const order = spec.order ?? 1;
    const isCoord = Boolean(spec.coordBonds?.[0]);
    const dist = order === 0 ? 1.45 : 0.95;
    addAtom(molGroup, zA, [-dist, 0, 0], spaceFilling, usedZSet);
    addAtom(molGroup, zB, [dist, 0, 0], spaceFilling, usedZSet);
    if (!spaceFilling && order > 0) {
      addBond(molGroup, [dist, 0, 0], [-dist, 0, 0], order, isCoord);
    }
    if (showDipole && spec.dipole) addDipoleVector(molGroup, spec.dipole);
  } else if (t === 'linear') {
    const cZ = spec.center;
    const [l1, l2] = spec.ligands || [8, 8];
    const orders = spec.orders || [1, 1];
    const coords = spec.coordBonds || [false, false];
    const d = 1.65;
    addAtom(molGroup, cZ, [0, 0, 0], spaceFilling, usedZSet);
    addAtom(molGroup, l1, [-d, 0, 0], spaceFilling, usedZSet);
    addAtom(molGroup, l2, [d, 0, 0], spaceFilling, usedZSet);
    if (!spaceFilling) {
      addBond(molGroup, [0, 0, 0], [-d, 0, 0], orders[0], coords[0]);
      addBond(molGroup, [0, 0, 0], [d, 0, 0], orders[1], coords[1]);
    }
    if (showLonePairs && spec.lonePairs === 3) {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        addLonePairLobe(molGroup, [0, 0, 0], new THREE.Vector3(0, Math.cos(a), Math.sin(a)));
      }
    }
    if (showDipole && spec.dipole) addDipoleVector(molGroup, spec.dipole);
  } else if (t === 'bent') {
    const cZ = spec.center;
    const [l1, l2] = spec.ligands || [1, 1];
    const ang = ((spec.angleDeg || 104.5) * Math.PI) / 180;
    const orders = spec.orders || [1, 1];
    const L = 1.55;
    const pC = [0, 0.35, 0];
    const pL = [-Math.sin(ang / 2) * L, 0.35 - Math.cos(ang / 2) * L, 0];
    const pR = [Math.sin(ang / 2) * L, 0.35 - Math.cos(ang / 2) * L, 0];
    addAtom(molGroup, cZ, pC, spaceFilling, usedZSet);
    addAtom(molGroup, l1, pL, spaceFilling, usedZSet);
    addAtom(molGroup, l2, pR, spaceFilling, usedZSet);
    if (!spaceFilling) {
      addBond(molGroup, pC, pL, orders[0]);
      addBond(molGroup, pC, pR, orders[1]);
    }
    if (showLonePairs) {
      const lpCount = spec.lonePairs ?? 2;
      if (lpCount === 1) {
        addLonePairLobe(molGroup, pC, new THREE.Vector3(0, 1, 0));
      } else if (lpCount >= 2) {
        addLonePairLobe(molGroup, pC, new THREE.Vector3(0, 0.75, 0.65));
        addLonePairLobe(molGroup, pC, new THREE.Vector3(0, 0.75, -0.65));
      }
    }
    if (showDipole && spec.dipole) addDipoleVector(molGroup, spec.dipole);
  } else if (t === 'trigonal_planar') {
    const cZ = spec.center;
    const ligs = spec.ligands || [9, 9, 9];
    const orders = spec.orders || [1, 1, 1];
    const R = 1.65;
    addAtom(molGroup, cZ, [0, 0, 0], spaceFilling, usedZSet);
    ligs.forEach((lz, i) => {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
      const p = [Math.cos(a) * R, Math.sin(a) * R, 0];
      addAtom(molGroup, lz, p, spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, [0, 0, 0], p, orders[i] ?? 1);
    });
  } else if (t === 'trigonal_pyramidal') {
    const cZ = spec.center;
    const ligs = spec.ligands || [1, 1, 1];
    const ang = ((spec.angleDeg || 107) * Math.PI) / 180;
    const L = 1.58;
    const pC = [0, 0.4, 0];
    // 対称C3v錐角: sin(theta/2) と平面射影関係から計算
    const sinHalf = Math.sin(ang / 2);
    const rHoriz = Math.min((2 / Math.sqrt(3)) * sinHalf * L, L * 0.94);
    const dy = -Math.sqrt(Math.max(L * L - rHoriz * rHoriz, 0.1));
    addAtom(molGroup, cZ, pC, spaceFilling, usedZSet);
    ligs.forEach((lz, i) => {
      const th = (i / 3) * Math.PI * 2;
      const p = [Math.cos(th) * rHoriz, pC[1] + dy, Math.sin(th) * rHoriz];
      addAtom(molGroup, lz, p, spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, pC, p, 1);
    });
    if (showLonePairs) {
      addLonePairLobe(molGroup, pC, new THREE.Vector3(0, 1, 0));
    }
    if (showDipole && spec.dipole) addDipoleVector(molGroup, spec.dipole);
  } else if (t === 'tetrahedral') {
    const cZ = spec.center;
    const ligs = spec.ligands || [1, 1, 1, 1];
    const orders = spec.orders || [1, 1, 1, 1];
    const coords = spec.coordBonds || [false, false, false, false];
    const s = 1.05;
    const dirs = [[0, 1.78, 0], [1.68, -0.58, 0], [-0.84, -0.58, 1.45], [-0.84, -0.58, -1.45]];
    addAtom(molGroup, cZ, [0, 0, 0], spaceFilling, usedZSet);
    ligs.forEach((lz, i) => {
      const p = dirs[i].map((v) => v * s);
      addAtom(molGroup, lz, p, spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, [0, 0, 0], p, orders[i] ?? 1, Boolean(coords[i]));
    });
  } else if (t === 'square_planar') {
    const cZ = spec.center;
    const ligs = spec.ligands || [9, 9, 9, 9];
    const coords = spec.coordBonds || [false, false, false, false];
    const R = 1.75;
    const pts = [[R, 0, 0], [0, 0, R], [-R, 0, 0], [0, 0, -R]];
    addAtom(molGroup, cZ, [0, 0, 0], spaceFilling, usedZSet);
    ligs.forEach((lz, i) => {
      addAtom(molGroup, lz, pts[i], spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, [0, 0, 0], pts[i], 1, Boolean(coords[i]));
    });
    if (showLonePairs && spec.lonePairs === 2) {
      addLonePairLobe(molGroup, [0, 0, 0], new THREE.Vector3(0, 1, 0));
      addLonePairLobe(molGroup, [0, 0, 0], new THREE.Vector3(0, -1, 0));
    }
    if (showDipole && spec.dipole) addDipoleVector(molGroup, spec.dipole);
  } else if (t === 'trigonal_bipyramidal') {
    const cZ = spec.center;
    const ligs = spec.ligands || [17, 17, 17, 17, 17];
    const pts = [
      [0, 1.85, 0],
      [0, -1.85, 0],
      [1.75, 0, 0],
      [-0.875, 0, 1.515],
      [-0.875, 0, -1.515],
    ];
    addAtom(molGroup, cZ, [0, 0, 0], spaceFilling, usedZSet);
    ligs.forEach((lz, i) => {
      addAtom(molGroup, lz, pts[i], spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, [0, 0, 0], pts[i], 1);
    });
  } else if (t === 't_shaped') {
    const cZ = spec.center;
    const ligs = spec.ligands || [9, 9, 9];
    const pts = [[0, 1.75, 0], [0, -1.75, 0], [1.7, 0, 0]];
    addAtom(molGroup, cZ, [0, 0, 0], spaceFilling, usedZSet);
    ligs.forEach((lz, i) => {
      addAtom(molGroup, lz, pts[i], spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, [0, 0, 0], pts[i], 1);
    });
    if (showLonePairs) {
      addLonePairLobe(molGroup, [0, 0, 0], new THREE.Vector3(-0.6, 0, 0.8));
      addLonePairLobe(molGroup, [0, 0, 0], new THREE.Vector3(-0.6, 0, -0.8));
    }
  } else if (t === 'octahedral') {
    const cZ = spec.center;
    const ligs = spec.ligands || [9, 9, 9, 9, 9, 9];
    const coords = spec.coordBonds || [false, false, false, false, false, false];
    const R = 1.78;
    const pts = [[0, R, 0], [0, -R, 0], [R, 0, 0], [-R, 0, 0], [0, 0, R], [0, 0, -R]];
    addAtom(molGroup, cZ, [0, 0, 0], spaceFilling, usedZSet);
    ligs.forEach((lz, i) => {
      addAtom(molGroup, lz, pts[i], spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, [0, 0, 0], pts[i], 1, Boolean(coords[i]));
    });
  } else if (t === 'peroxide') {
    const [h1, o1, o2, h2] = spec.atoms || [1, 8, 8, 1];
    const pO1 = [-0.72, 0, 0];
    const pO2 = [0.72, 0, 0];
    const pH1 = [-1.25, 0.95, 0.35];
    const pH2 = [1.25, -0.75, 0.72];
    addAtom(molGroup, o1, pO1, spaceFilling, usedZSet);
    addAtom(molGroup, o2, pO2, spaceFilling, usedZSet);
    addAtom(molGroup, h1, pH1, spaceFilling, usedZSet);
    addAtom(molGroup, h2, pH2, spaceFilling, usedZSet);
    if (!spaceFilling) {
      addBond(molGroup, pO1, pO2, 1);
      addBond(molGroup, pO1, pH1, 1);
      addBond(molGroup, pO2, pH2, 1);
    }
    if (showLonePairs) {
      addLonePairLobe(molGroup, pO1, new THREE.Vector3(0, -0.9, -0.6));
      addLonePairLobe(molGroup, pO2, new THREE.Vector3(0, 0.9, -0.6));
    }
  } else if (t === 'ethane_like') {
    const [c1, c2] = spec.centers || [6, 6];
    const p1 = [-0.82, 0, 0];
    const p2 = [0.82, 0, 0];
    addAtom(molGroup, c1, p1, spaceFilling, usedZSet);
    addAtom(molGroup, c2, p2, spaceFilling, usedZSet);
    if (!spaceFilling) addBond(molGroup, p1, p2, 1);
    // 左炭素に3つのH
    for (let i = 0; i < 3; i++) {
      const th = (i / 3) * Math.PI * 2;
      const ph = [-1.45, Math.cos(th) * 0.95, Math.sin(th) * 0.95];
      addAtom(molGroup, 1, ph, spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, p1, ph, 1);
    }
    // 右炭素に2つのH + (エタノールならO-H)
    for (let i = 0; i < 2; i++) {
      const th = (i / 3) * Math.PI * 2 + Math.PI / 3;
      const ph = [1.45, Math.cos(th) * 0.95, Math.sin(th) * 0.95];
      addAtom(molGroup, 1, ph, spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, p2, ph, 1);
    }
    const th3 = (2 / 3) * Math.PI * 2 + Math.PI / 3;
    if (spec.ohEnd) {
      const pO = [1.58, Math.cos(th3) * 1.15, Math.sin(th3) * 1.15];
      const pH = [2.42, Math.cos(th3) * 1.38 + 0.45, Math.sin(th3) * 1.15];
      addAtom(molGroup, 8, pO, spaceFilling, usedZSet);
      addAtom(molGroup, 1, pH, spaceFilling, usedZSet);
      if (!spaceFilling) {
        addBond(molGroup, p2, pO, 1);
        addBond(molGroup, pO, pH, 1);
      }
    } else {
      const ph3 = [1.45, Math.cos(th3) * 0.95, Math.sin(th3) * 0.95];
      addAtom(molGroup, 1, ph3, spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, p2, ph3, 1);
    }
  } else if (t === 'ethene_like') {
    const [c1, c2] = spec.centers || [6, 6];
    const outerZ = spec.outer || 1;
    const centerOrder = spec.centerOrder ?? 2;
    const p1 = [-0.75, 0, 0];
    const p2 = [0.75, 0, 0];
    const outers = [
      [-1.58, 1.05, 0],
      [-1.58, -1.05, 0],
      [1.58, 1.05, 0],
      [1.58, -1.05, 0],
    ];
    addAtom(molGroup, c1, p1, spaceFilling, usedZSet);
    addAtom(molGroup, c2, p2, spaceFilling, usedZSet);
    if (!spaceFilling) addBond(molGroup, p1, p2, centerOrder);
    outers.forEach((po, i) => {
      addAtom(molGroup, outerZ, po, spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, i < 2 ? p1 : p2, po, outerZ === 8 ? 1.5 : 1);
    });
  } else if (t === 'ethyne_like') {
    const [a1, c1, c2, a2] = spec.atoms || [1, 6, 6, 1];
    const ord = spec.centerOrder ?? 3;
    const pts = [[-2.0, 0, 0], [-0.7, 0, 0], [0.7, 0, 0], [2.0, 0, 0]];
    addAtom(molGroup, a1, pts[0], spaceFilling, usedZSet);
    addAtom(molGroup, c1, pts[1], spaceFilling, usedZSet);
    addAtom(molGroup, c2, pts[2], spaceFilling, usedZSet);
    addAtom(molGroup, a2, pts[3], spaceFilling, usedZSet);
    if (!spaceFilling) {
      addBond(molGroup, pts[0], pts[1], 1);
      addBond(molGroup, pts[1], pts[2], ord);
      addBond(molGroup, pts[2], pts[3], 1);
    }
  } else if (t === 'benzene_ring') {
    const Rc = 1.48;
    const Rh = 2.52;
    const cPts = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pc = [Math.cos(a) * Rc, 0, Math.sin(a) * Rc];
      const ph = [Math.cos(a) * Rh, 0, Math.sin(a) * Rh];
      cPts.push(pc);
      addAtom(molGroup, 6, pc, spaceFilling, usedZSet);
      addAtom(molGroup, 1, ph, spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, pc, ph, 1);
    }
    if (!spaceFilling) {
      for (let i = 0; i < 6; i++) {
        addBond(molGroup, cPts[i], cPts[(i + 1) % 6], 1.5);
      }
    }
    sceneManager.setCameraPreset([0, 4.8, 3.6], [0, 0, 0]);
  } else if (t === 'oxyacid_tetra') {
    const cZ = spec.center;
    const oxos = spec.oxos || [];
    const ohs = spec.ohs || [];
    const dirs = [[0, 1.65, 0], [1.55, -0.55, 0], [-0.78, -0.55, 1.35], [-0.78, -0.55, -1.35]];
    addAtom(molGroup, cZ, [0, 0, 0], spaceFilling, usedZSet);
    let idx = 0;
    for (const oZ of oxos) {
      const p = dirs[idx++];
      addAtom(molGroup, oZ, p, spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, [0, 0, 0], p, 2);
    }
    for (const [oZ, hZ] of ohs) {
      const pO = dirs[idx++];
      const vO = new THREE.Vector3(...pO).normalize();
      const perp = getPerpVector(vO);
      const pH = new THREE.Vector3(...pO).addScaledVector(perp, 0.72).addScaledVector(vO, 0.45).toArray();
      addAtom(molGroup, oZ, pO, spaceFilling, usedZSet);
      addAtom(molGroup, hZ, pH, spaceFilling, usedZSet);
      if (!spaceFilling) {
        addBond(molGroup, [0, 0, 0], pO, 1);
        addBond(molGroup, pO, pH, 1);
      }
    }
  } else if (t === 'oxyacid_planar') {
    const cZ = spec.center;
    const oxos = spec.oxos || [];
    const ohs = spec.ohs || (spec.oh ? [spec.oh] : []);
    const total = oxos.length + ohs.length + (spec.methyl ? 1 : 0);
    const R = 1.55;
    addAtom(molGroup, cZ, [0, 0, 0], spaceFilling, usedZSet);
    let idx = 0;
    const posAt = (k) => {
      const a = (k / total) * Math.PI * 2 + Math.PI / 2;
      return [Math.cos(a) * R, Math.sin(a) * R, 0];
    };
    for (const oZ of oxos) {
      const p = posAt(idx++);
      addAtom(molGroup, oZ, p, spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, [0, 0, 0], p, 2);
    }
    for (const [oZ, hZ] of ohs) {
      const pO = posAt(idx++);
      const pH = [pO[0] * 1.55 + 0.35, pO[1] * 1.55 - 0.25, 0];
      addAtom(molGroup, oZ, pO, spaceFilling, usedZSet);
      addAtom(molGroup, hZ, pH, spaceFilling, usedZSet);
      if (!spaceFilling) {
        addBond(molGroup, [0, 0, 0], pO, 1);
        addBond(molGroup, pO, pH, 1);
      }
    }
    if (spec.methyl) {
      const pM = posAt(idx++);
      addAtom(molGroup, spec.methyl, pM, spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, [0, 0, 0], pM, 1);
      for (let h = 0; h < 3; h++) {
        const th = (h / 3) * Math.PI * 2;
        const ph = [pM[0] - 0.72, pM[1] + Math.cos(th) * 0.75, Math.sin(th) * 0.75];
        addAtom(molGroup, 1, ph, spaceFilling, usedZSet);
        if (!spaceFilling) addBond(molGroup, pM, ph, 1);
      }
    }
  } else if (t === 'dichromate') {
    const mZ = spec.metal || 24;
    const oZ = spec.oxo || 8;
    const pBridge = [0, 0.35, 0];
    const pM1 = [-1.42, -0.15, 0];
    const pM2 = [1.42, -0.15, 0];
    addAtom(molGroup, oZ, pBridge, spaceFilling, usedZSet);
    addAtom(molGroup, mZ, pM1, spaceFilling, usedZSet);
    addAtom(molGroup, mZ, pM2, spaceFilling, usedZSet);
    if (!spaceFilling) {
      addBond(molGroup, pM1, pBridge, 1);
      addBond(molGroup, pM2, pBridge, 1);
    }
    const offsL = [[-1.1, 1.1, 0], [-0.95, -0.8, 1.05], [-0.95, -0.8, -1.05]];
    const offsR = [[1.1, 1.1, 0], [0.95, -0.8, 1.05], [0.95, -0.8, -1.05]];
    offsL.forEach((o) => {
      const p = [pM1[0] + o[0], pM1[1] + o[1], pM1[2] + o[2]];
      addAtom(molGroup, oZ, p, spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, pM1, p, 2);
    });
    offsR.forEach((o) => {
      const p = [pM2[0] + o[0], pM2[1] + o[1], pM2[2] + o[2]];
      addAtom(molGroup, oZ, p, spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, pM2, p, 2);
    });
    sceneManager.setCameraPreset([0, 2.8, 6.2], [0, 0, 0]);
  } else if (t === 'dimer_bridge') {
    const cZ = spec.center || 13;
    const lZ = spec.ligand || 17;
    const m1 = [-1.15, 0, 0];
    const m2 = [1.15, 0, 0];
    const b1 = [0, 1.05, 0];
    const b2 = [0, -1.05, 0];
    const terms = [
      [-2.35, 0, 1.08],
      [-2.35, 0, -1.08],
      [2.35, 0, 1.08],
      [2.35, 0, -1.08],
    ];
    addAtom(molGroup, cZ, m1, spaceFilling, usedZSet);
    addAtom(molGroup, cZ, m2, spaceFilling, usedZSet);
    addAtom(molGroup, lZ, b1, spaceFilling, usedZSet);
    addAtom(molGroup, lZ, b2, spaceFilling, usedZSet);
    if (!spaceFilling) {
      addBond(molGroup, m1, b1, 1);
      addBond(molGroup, m1, b2, 1, true);
      addBond(molGroup, m2, b2, 1);
      addBond(molGroup, m2, b1, 1, true);
    }
    terms.forEach((pt, idx) => {
      addAtom(molGroup, lZ, pt, spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, idx < 2 ? m1 : m2, pt, 1);
    });
    sceneManager.setCameraPreset([0, 2.8, 6.4], [0, 0, 0]);
  } else if (t === 'oxide_cage') {
    const coreZ = spec.core || 15;
    const outZ = spec.outer || 8;
    const s = 1.25;
    const cores = [[s, s, s], [s, -s, -s], [-s, s, -s], [-s, -s, s]];
    for (const c of cores) {
      addAtom(molGroup, coreZ, c, spaceFilling, usedZSet);
      // 末端 =O (P₄O₁₀の場合)
      if (coreZ === 15) {
        const pOut = c.map((v) => v * 1.68);
        addAtom(molGroup, outZ, pOut, spaceFilling, usedZSet);
        if (!spaceFilling) addBond(molGroup, c, pOut, 2);
      }
    }
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        const mid = [
          (cores[i][0] + cores[j][0]) * 0.65,
          (cores[i][1] + cores[j][1]) * 0.65,
          (cores[i][2] + cores[j][2]) * 0.65,
        ];
        addAtom(molGroup, outZ, mid, spaceFilling, usedZSet);
        if (!spaceFilling) {
          addBond(molGroup, cores[i], mid, 1);
          addBond(molGroup, cores[j], mid, 1);
        }
      }
    }
    sceneManager.setCameraPreset([4.2, 3.2, 5.4], [0, 0, 0]);
  } else if (t === 'lattice_nacl') {
    const cat = spec.cation;
    const ani = spec.anion;
    const step = 1.15;
    addUnitBox(molGroup, step * 2, step * 2, step * 2);
    for (let ix = -1; ix <= 1; ix++) {
      for (let iy = -1; iy <= 1; iy++) {
        for (let iz = -1; iz <= 1; iz++) {
          const sum = Math.abs(ix + iy + iz);
          const z = sum % 2 === 0 ? ani : cat;
          const p = [ix * step, iy * step, iz * step];
          addAtom(molGroup, z, p, spaceFilling, usedZSet);
        }
      }
    }
    if (!spaceFilling) {
      for (let i = -1; i <= 1; i++) {
        addIonicDash(molGroup, [-step, i * step, 0], [step, i * step, 0]);
        addIonicDash(molGroup, [i * step, -step, 0], [i * step, step, 0]);
      }
    }
    sceneManager.setCameraPreset([4.5, 3.5, 5.6], [0, 0, 0]);
  } else if (t === 'lattice_cscl') {
    const cat = spec.cation;
    const ani = spec.anion;
    const h = 1.15;
    addUnitBox(molGroup, h * 2, h * 2, h * 2);
    addAtom(molGroup, cat, [0, 0, 0], spaceFilling, usedZSet);
    for (const x of [-h, h]) {
      for (const y of [-h, h]) {
        for (const z of [-h, h]) {
          addAtom(molGroup, ani, [x, y, z], spaceFilling, usedZSet);
          if (!spaceFilling) addIonicDash(molGroup, [0, 0, 0], [x, y, z]);
        }
      }
    }
    sceneManager.setCameraPreset([4.2, 3.2, 5.2], [0, 0, 0]);
  } else if (t === 'lattice_zns') {
    const cat = spec.cation;
    const ani = spec.anion;
    const L = 1.35;
    addUnitBox(molGroup, L * 2, L * 2, L * 2);
    const anions = [
      [-L, -L, -L], [L, L, -L], [L, -L, L], [-L, L, L],
      [L, L, L], [-L, -L, L], [-L, L, -L], [L, -L, -L],
      [L, 0, 0], [-L, 0, 0], [0, L, 0], [0, -L, 0], [0, 0, L], [0, 0, -L],
    ];
    const cations = [
      [-L * 0.5, -L * 0.5, -L * 0.5],
      [L * 0.5, L * 0.5, -L * 0.5],
      [L * 0.5, -L * 0.5, L * 0.5],
      [-L * 0.5, L * 0.5, L * 0.5],
    ];
    anions.forEach((p) => addAtom(molGroup, ani, p, spaceFilling, usedZSet));
    cations.forEach((pc) => {
      addAtom(molGroup, cat, pc, spaceFilling, usedZSet);
      if (!spaceFilling) {
        anions.forEach((pa) => {
          const d = Math.hypot(pc[0] - pa[0], pc[1] - pa[1], pc[2] - pa[2]);
          if (d < L * 0.96) addBond(molGroup, pc, pa, 1);
        });
      }
    });
    sceneManager.setCameraPreset([4.4, 3.3, 5.4], [0, 0, 0]);
  } else if (t === 'lattice_caf2') {
    const cat = spec.cation;
    const ani = spec.anion;
    const L = 1.45;
    addUnitBox(molGroup, L * 2, L * 2, L * 2);
    const cations = [
      [-L, -L, -L], [L, L, -L], [L, -L, L], [-L, L, L],
      [L, L, L], [-L, -L, L], [-L, L, -L], [L, -L, -L],
      [L, 0, 0], [-L, 0, 0], [0, L, 0], [0, -L, 0], [0, 0, L], [0, 0, -L],
    ];
    cations.forEach((p) => addAtom(molGroup, cat, p, spaceFilling, usedZSet));
    for (const sx of [-0.5, 0.5]) {
      for (const sy of [-0.5, 0.5]) {
        for (const sz of [-0.5, 0.5]) {
          const pa = [sx * L, sy * L, sz * L];
          addAtom(molGroup, ani, pa, spaceFilling, usedZSet);
          if (!spaceFilling) {
            cations.forEach((pc) => {
              const d = Math.hypot(pa[0] - pc[0], pa[1] - pc[1], pa[2] - pc[2]);
              if (d < L * 0.96) addIonicDash(molGroup, pa, pc);
            });
          }
        }
      }
    }
    sceneManager.setCameraPreset([4.6, 3.4, 5.6], [0, 0, 0]);
  } else if (t === 'lattice_rutile') {
    const cat = spec.cation;
    const ani = spec.anion;
    const a = 2.4;
    const c = 1.7;
    addUnitBox(molGroup, a, c, a);
    const hx = a / 2;
    const hy = c / 2;
    const catPts = [
      [0, 0, 0],
      [-hx, -hy, -hx], [hx, -hy, -hx], [-hx, hy, -hx], [hx, hy, -hx],
      [-hx, -hy, hx], [hx, -hy, hx], [-hx, hy, hx], [hx, hy, hx],
    ];
    catPts.forEach((p) => addAtom(molGroup, cat, p, spaceFilling, usedZSet));
    const u = 0.72;
    const aniPts = [[u, 0, u], [-u, 0, -u], [hx - u, hy, -hx + u], [-hx + u, hy, hx - u]];
    aniPts.forEach((p) => {
      addAtom(molGroup, ani, p, spaceFilling, usedZSet);
      if (!spaceFilling) addIonicDash(molGroup, [0, 0, 0], p);
    });
    sceneManager.setCameraPreset([4.2, 3.2, 5.2], [0, 0, 0]);
  } else if (t === 'lattice_sio2') {
    const center = spec.center || 14;
    const ani = spec.anion || 8;
    const L = 1.45;
    const cores = [
      [0, 0, 0],
      [1.45, 1.45, 1.45],
      [-1.45, -1.45, 1.45],
      [1.45, -1.45, -1.45],
      [-1.45, 1.45, -1.45],
    ];
    cores.forEach((pc, idx) => {
      addAtom(molGroup, center, pc, spaceFilling, usedZSet);
      if (idx > 0) {
        const midO = [pc[0] * 0.5, pc[1] * 0.5, pc[2] * 0.5];
        addAtom(molGroup, ani, midO, spaceFilling, usedZSet);
        if (!spaceFilling) {
          addBond(molGroup, [0, 0, 0], midO, 1);
          addBond(molGroup, midO, pc, 1);
        }
      }
    });
    // 外向きOキャップ
    for (let i = 1; i < cores.length; i++) {
      const pc = cores[i];
      const outO = [pc[0] * 1.45, pc[1] * 1.45, pc[2] * 1.45];
      addAtom(molGroup, ani, outO, spaceFilling, usedZSet);
      if (!spaceFilling) addBond(molGroup, pc, outO, 1);
    }
    sceneManager.setCameraPreset([4.4, 3.4, 5.4], [0, 0, 0]);
  } else if (t === 'lattice_corundum' || t === 'lattice_perovskite') {
    const cat = spec.cation || spec.b;
    const ani = spec.anion || spec.x;
    const aZ = spec.a;
    const L = 1.5;
    addUnitBox(molGroup, L * 2, L * 2, L * 2);
    if (aZ) {
      for (const x of [-L, L]) {
        for (const y of [-L, L]) {
          for (const z of [-L, L]) {
            addAtom(molGroup, aZ, [x, y, z], spaceFilling, usedZSet);
          }
        }
      }
      addAtom(molGroup, cat, [0, 0, 0], spaceFilling, usedZSet);
      const oct = [[L, 0, 0], [-L, 0, 0], [0, L, 0], [0, -L, 0], [0, 0, L], [0, 0, -L]];
      oct.forEach((p) => {
        addAtom(molGroup, ani, p, spaceFilling, usedZSet);
        if (!spaceFilling) addBond(molGroup, [0, 0, 0], p, 1);
      });
    } else {
      addAtom(molGroup, cat, [0, 0.55, 0], spaceFilling, usedZSet);
      addAtom(molGroup, cat, [0, -0.55, 0], spaceFilling, usedZSet);
      for (let i = 0; i < 6; i++) {
        const th = (i / 6) * Math.PI * 2;
        const p = [Math.cos(th) * 1.45, i % 2 === 0 ? 0.35 : -0.35, Math.sin(th) * 1.45];
        addAtom(molGroup, ani, p, spaceFilling, usedZSet);
        if (!spaceFilling) {
          addIonicDash(molGroup, [0, 0.55, 0], p);
          addIonicDash(molGroup, [0, -0.55, 0], p);
        }
      }
    }
    sceneManager.setCameraPreset([4.2, 3.2, 5.2], [0, 0, 0]);
  } else if (t === 'lattice_layered') {
    const cat = spec.cation;
    const ani = spec.anion;
    for (const ly of [-1.05, 1.05]) {
      const ptsCat = [[0, ly, 0], [-1.35, ly, 0], [1.35, ly, 0], [0, ly, 1.35], [0, ly, -1.35]];
      ptsCat.forEach((p) => addAtom(molGroup, cat, p, spaceFilling, usedZSet));
      for (const dy of [-0.45, 0.45]) {
        [[-0.7, ly + dy, -0.7], [0.7, ly + dy, 0.7], [-0.7, ly + dy, 0.7], [0.7, ly + dy, -0.7]].forEach((pa) => {
          addAtom(molGroup, ani, pa, spaceFilling, usedZSet);
          if (!spaceFilling) addBond(molGroup, [0, ly, 0], pa, 1);
        });
      }
    }
    sceneManager.setCameraPreset([4.5, 3.2, 5.5], [0, 0, 0]);
  } else if (t === 'lattice_alloy') {
    const zA = spec.a;
    const zB = spec.b;
    const zC = spec.c;
    const L = 1.35;
    addUnitBox(molGroup, L * 2, L * 2, L * 2);
    for (const x of [-L, L]) {
      for (const y of [-L, L]) {
        for (const z of [-L, L]) {
          addAtom(molGroup, zA, [x, y, z], spaceFilling, usedZSet);
        }
      }
    }
    const faces = [[L, 0, 0], [-L, 0, 0], [0, L, 0], [0, -L, 0], [0, 0, L], [0, 0, -L]];
    faces.forEach((p) => addAtom(molGroup, zB, p, spaceFilling, usedZSet));
    addAtom(molGroup, zC || zB, [0, 0, 0], spaceFilling, usedZSet);
    sceneManager.setCameraPreset([4.4, 3.2, 5.2], [0, 0, 0]);
  } else {
    // 安全フォールバック
    addAtom(molGroup, compound.elements?.[0] || 6, [0, 0, 0], spaceFilling, usedZSet);
  }

  sceneManager.setTick((dt) => {
    molGroup.rotation.y += dt * 0.36;
  });

  return Array.from(usedZSet);
}
