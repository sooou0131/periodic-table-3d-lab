import * as THREE from 'three';

function addAtomMesh(group, pos, radius, colorHex, metalness = 0.35, roughness = 0.28) {
  const geo = new THREE.SphereGeometry(radius, 22, 18);
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    metalness,
    roughness,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(pos[0], pos[1], pos[2]);
  group.add(mesh);
  return mesh;
}

function addBondCylinder(group, p1, p2, radius = 0.055, colorHex = 0xcbd5e1, order = 1) {
  const v1 = new THREE.Vector3(...p1);
  const v2 = new THREE.Vector3(...p2);
  const dir = v2.clone().sub(v1);
  const len = dir.length();
  if (len < 1e-4) return;
  const mid = v1.clone().add(v2).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );

  // 垂直オフセットベクトル計算
  const perp = new THREE.Vector3(1, 0, 0);
  if (Math.abs(dir.clone().normalize().dot(perp)) > 0.9) {
    perp.set(0, 0, 1);
  }
  perp.crossVectors(dir, perp).normalize();

  const offsets = order === 3
    ? [-0.11, 0, 0.11]
    : order === 2
      ? [-0.075, 0.075]
      : [0];

  const rad = order > 1 ? radius * 0.65 : radius;
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35, metalness: 0.2 });

  for (const off of offsets) {
    const geo = new THREE.CylinderGeometry(rad, rad, len, 12);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.quaternion.copy(quat);
    mesh.position.copy(mid).addScaledVector(perp, off);
    group.add(mesh);
  }
}

function addDashedLine(group, p1, p2, colorHex = 0x64748b) {
  const geo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(...p1),
    new THREE.Vector3(...p2),
  ]);
  const mat = new THREE.LineDashedMaterial({
    color: colorHex,
    dashSize: 0.14,
    gapSize: 0.1,
    transparent: true,
    opacity: 0.6,
  });
  const line = new THREE.Line(geo, mat);
  line.computeLineDistances();
  group.add(line);
}

function addBoxFrame(group, sx, sy, sz, colorHex = 0x475569) {
  const box = new THREE.BoxGeometry(sx, sy, sz);
  const edges = new THREE.EdgesGeometry(box);
  const line = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.55 })
  );
  group.add(line);
  box.dispose();
}

function generateC60Vertices() {
  const phi = (1 + Math.sqrt(5)) / 2;
  const raw = [];
  const signs2 = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const signs3 = [
    [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1],
    [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1],
  ];
  const evenPerms = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];

  for (const [s1, s2] of signs2) {
    for (const p of evenPerms) {
      const base = [0, s1 * 1, s2 * 3 * phi];
      raw.push([base[p[0]], base[p[1]], base[p[2]]]);
    }
  }
  for (const [s1, s2, s3] of signs3) {
    for (const p of evenPerms) {
      const base = [s1 * 2, s2 * (1 + 2 * phi), s3 * phi];
      raw.push([base[p[0]], base[p[1]], base[p[2]]]);
      const base2 = [s1 * 1, s2 * (2 + phi), s3 * 2 * phi];
      raw.push([base2[p[0]], base2[p[1]], base2[p[2]]]);
    }
  }
  // 座標重複排除＆スケール調整
  const uniq = [];
  for (const v of raw) {
    if (!uniq.some((u) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]) < 1e-3)) {
      uniq.push([v[0] * 0.44, v[1] * 0.44, v[2] * 0.44]);
    }
  }
  return uniq;
}

/**
 * 元素の単体結晶構造・同素体・分子3Dビルダー
 */
export function buildCrystalStructureScene(sceneManager, element, allotropeId = null) {
  sceneManager.clearContent();
  const root = sceneManager.contentGroup;

  const structure = allotropeId || element.crystalStructure || 'fcc';
  const color = element.cpkColor || '#94A3B8';
  const isMetal = ['alkali', 'alkaline-earth', 'transition', 'post-transition', 'lanthanide', 'actinide'].includes(element.category);
  const metalness = isMetal ? 0.55 : 0.18;
  const roughness = isMetal ? 0.22 : 0.35;

  const crystalGroup = new THREE.Group();
  root.add(crystalGroup);
  sceneManager.setCameraPreset([4.2, 3.3, 5.2], [0, 0, 0]);

  if (structure === 'bcc') {
    const a = 2.4;
    const h = a / 2;
    addBoxFrame(crystalGroup, a, a, a, 0x64748b);
    const corners = [];
    for (const x of [-h, h]) {
      for (const y of [-h, h]) {
        for (const z of [-h, h]) {
          corners.push([x, y, z]);
          addAtomMesh(crystalGroup, [x, y, z], 0.34, color, metalness, roughness);
        }
      }
    }
    addAtomMesh(crystalGroup, [0, 0, 0], 0.38, '#F59E0B', metalness, roughness);
    for (const c of corners) {
      addBondCylinder(crystalGroup, [0, 0, 0], c, 0.035, 0x94a3b8);
    }
  } else if (structure === 'fcc') {
    const a = 2.6;
    const h = a / 2;
    addBoxFrame(crystalGroup, a, a, a, 0x64748b);
    for (const x of [-h, h]) {
      for (const y of [-h, h]) {
        for (const z of [-h, h]) {
          addAtomMesh(crystalGroup, [x, y, z], 0.32, color, metalness, roughness);
        }
      }
    }
    const faces = [
      [h, 0, 0], [-h, 0, 0],
      [0, h, 0], [0, -h, 0],
      [0, 0, h], [0, 0, -h],
    ];
    for (const f of faces) {
      addAtomMesh(crystalGroup, f, 0.33, '#38BDF8', metalness, roughness);
    }
    // 最隣接面心結合ガイド
    for (let i = 0; i < faces.length; i++) {
      for (let j = i + 1; j < faces.length; j++) {
        const d = Math.hypot(faces[i][0] - faces[j][0], faces[i][1] - faces[j][1], faces[i][2] - faces[j][2]);
        if (d < a * 0.85) addBondCylinder(crystalGroup, faces[i], faces[j], 0.025, 0x475569);
      }
    }
  } else if (structure === 'hcp') {
    const R = 1.45;
    const H = 2.35;
    const topPts = [[0, H / 2, 0]];
    const botPts = [[0, -H / 2, 0]];
    for (let i = 0; i < 6; i++) {
      const th = (i / 6) * Math.PI * 2;
      topPts.push([Math.cos(th) * R, H / 2, Math.sin(th) * R]);
      botPts.push([Math.cos(th) * R, -H / 2, Math.sin(th) * R]);
    }
    for (const p of [...topPts, ...botPts]) {
      addAtomMesh(crystalGroup, p, 0.31, color, metalness, roughness);
    }
    for (let i = 1; i <= 6; i++) {
      const next = i === 6 ? 1 : i + 1;
      addBondCylinder(crystalGroup, topPts[i], topPts[next], 0.03, 0x64748b);
      addBondCylinder(crystalGroup, botPts[i], botPts[next], 0.03, 0x64748b);
      addBondCylinder(crystalGroup, topPts[i], botPts[i], 0.025, 0x475569);
    }
    // 中間B層 3原子
    const midR = R * 0.577;
    for (let k = 0; k < 3; k++) {
      const th = (k / 3) * Math.PI * 2 + Math.PI / 6;
      addAtomMesh(crystalGroup, [Math.cos(th) * midR, 0, Math.sin(th) * midR], 0.33, '#38BDF8', metalness, roughness);
    }
  } else if (structure === 'cubic') {
    const a = 2.2;
    const h = a / 2;
    addBoxFrame(crystalGroup, a, a, a, 0x64748b);
    for (const x of [-h, h]) {
      for (const y of [-h, h]) {
        for (const z of [-h, h]) {
          addAtomMesh(crystalGroup, [x, y, z], 0.42, color, metalness, roughness);
        }
      }
    }
  } else if (structure === 'diamond') {
    // ダイヤモンド型（fcc + 4つの四面体位置）
    const L = 1.45;
    const corners = [
      [-L, -L, -L], [L, L, -L], [L, -L, L], [-L, L, L],
      [L, L, L], [-L, -L, L], [-L, L, -L], [L, -L, -L],
    ];
    const faces = [
      [L, 0, 0], [-L, 0, 0], [0, L, 0], [0, -L, 0], [0, 0, L], [0, 0, -L],
    ];
    const tetras = [
      [-L * 0.5, -L * 0.5, -L * 0.5],
      [L * 0.5, L * 0.5, -L * 0.5],
      [L * 0.5, -L * 0.5, L * 0.5],
      [-L * 0.5, L * 0.5, L * 0.5],
    ];
    addBoxFrame(crystalGroup, L * 2, L * 2, L * 2, 0x475569);
    const allPts = [...corners, ...faces, ...tetras];
    for (const p of allPts) {
      addAtomMesh(crystalGroup, p, 0.25, color, 0.25, 0.22);
    }
    const bondThreshold = L * 0.92;
    for (let i = 0; i < allPts.length; i++) {
      for (let j = i + 1; j < allPts.length; j++) {
        const d = Math.hypot(allPts[i][0] - allPts[j][0], allPts[i][1] - allPts[j][1], allPts[i][2] - allPts[j][2]);
        if (d < bondThreshold) {
          addBondCylinder(crystalGroup, allPts[i], allPts[j], 0.06, 0x94a3b8);
        }
      }
    }
  } else if (structure === 'graphite') {
    // 2層グラフェンシート＋層間点線
    const r = 0.66;
    const dx = Math.sqrt(3) * r;
    const dz = 1.5 * r;
    const layersY = [-0.95, 0.95];
    const layerAtoms = [[], []];

    layersY.forEach((ly, lIdx) => {
      const shiftX = lIdx === 1 ? dx * 0.5 : 0;
      const pts = [];
      for (let row = -1; row <= 1; row++) {
        for (let col = -1; col <= 1; col++) {
          const cx = col * dx + (Math.abs(row) % 2 === 1 ? dx / 2 : 0) + shiftX;
          const cz = row * dz;
          for (let k = 0; k < 6; k++) {
            const ang = (k * Math.PI) / 3 + Math.PI / 6;
            const px = cx + Math.cos(ang) * r;
            const pz = cz + Math.sin(ang) * r;
            if (!pts.some((q) => Math.hypot(q[0] - px, q[2] - pz) < 0.2)) {
              pts.push([px, ly, pz]);
            }
          }
        }
      }
      layerAtoms[lIdx] = pts;
      for (const p of pts) {
        addAtomMesh(crystalGroup, p, 0.22, '#334155', 0.35, 0.25);
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          if (Math.hypot(pts[i][0] - pts[j][0], pts[i][2] - pts[j][2]) < r * 1.15) {
            addBondCylinder(crystalGroup, pts[i], pts[j], 0.055, 0x94a3b8);
          }
        }
      }
    });

    // 層間のファンデルワールス点線
    for (const pTop of layerAtoms[1]) {
      for (const pBot of layerAtoms[0]) {
        if (Math.hypot(pTop[0] - pBot[0], pTop[2] - pBot[2]) < 0.65) {
          addDashedLine(crystalGroup, pTop, pBot, 0x38bdf8);
        }
      }
    }
    sceneManager.setCameraPreset([4.5, 3.6, 5.4], [0, 0, 0]);
  } else if (structure === 'fullerene') {
    const verts = generateC60Vertices();
    for (const v of verts) {
      addAtomMesh(crystalGroup, v, 0.16, '#1E293B', 0.4, 0.2);
    }
    for (let i = 0; i < verts.length; i++) {
      for (let j = i + 1; j < verts.length; j++) {
        const d = Math.hypot(verts[i][0] - verts[j][0], verts[i][1] - verts[j][1], verts[i][2] - verts[j][2]);
        if (d < 1.05) {
          addBondCylinder(crystalGroup, verts[i], verts[j], 0.042, 0x94a3b8);
        }
      }
    }
  } else if (structure === 's8_ring' || structure === 's8_monoclinic') {
    const makeRing = (offsetY = 0, rotY = 0) => {
      const g = new THREE.Group();
      const R = 1.45;
      const pts = [];
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const y = i % 2 === 0 ? 0.36 : -0.36;
        pts.push([Math.cos(ang) * R, y, Math.sin(ang) * R]);
      }
      for (const p of pts) addAtomMesh(g, p, 0.3, '#EAB308', 0.15, 0.3);
      for (let i = 0; i < 8; i++) {
        addBondCylinder(g, pts[i], pts[(i + 1) % 8], 0.075, 0xfef08a);
      }
      g.position.y = offsetY;
      g.rotation.y = rotY;
      return g;
    };
    if (structure === 's8_monoclinic') {
      const r1 = makeRing(-0.75, 0.2);
      r1.rotation.x = 0.45;
      const r2 = makeRing(0.75, 0.7);
      r2.rotation.x = -0.35;
      crystalGroup.add(r1, r2);
    } else {
      crystalGroup.add(makeRing(0, 0));
    }
  } else if (structure === 's_chain') {
    // ゴム状硫黄らせん鎖
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const t = i * 0.85;
      pts.push([Math.cos(t) * 0.65, (i - 7.5) * 0.3, Math.sin(t) * 0.65]);
    }
    for (const p of pts) addAtomMesh(crystalGroup, p, 0.26, '#CA8A04', 0.15, 0.45);
    for (let i = 0; i < pts.length - 1; i++) {
      addBondCylinder(crystalGroup, pts[i], pts[i + 1], 0.065, 0xfde047);
    }
  } else if (structure === 'p4_tetra') {
    const s = 1.15;
    const pts = [
      [s, s, s],
      [s, -s, -s],
      [-s, s, -s],
      [-s, -s, s],
    ];
    for (const p of pts) addAtomMesh(crystalGroup, p, 0.36, '#FACC15', 0.1, 0.35);
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        addBondCylinder(crystalGroup, pts[i], pts[j], 0.075, 0xfef08a);
      }
    }
  } else if (structure === 'p_red') {
    // 赤リンのポリマー鎖
    for (let k = -1; k <= 1; k++) {
      const ox = k * 1.9;
      const pts = [
        [ox - 0.6, 0.65, 0],
        [ox + 0.6, 0.65, 0],
        [ox, -0.5, 0.65],
        [ox, -0.5, -0.65],
      ];
      for (const p of pts) addAtomMesh(crystalGroup, p, 0.27, '#DC2626', 0.15, 0.4);
      addBondCylinder(crystalGroup, pts[0], pts[1], 0.065, 0xf87171);
      addBondCylinder(crystalGroup, pts[0], pts[2], 0.065, 0xf87171);
      addBondCylinder(crystalGroup, pts[0], pts[3], 0.065, 0xf87171);
      addBondCylinder(crystalGroup, pts[1], pts[2], 0.065, 0xf87171);
      addBondCylinder(crystalGroup, pts[1], pts[3], 0.065, 0xf87171);
      addBondCylinder(crystalGroup, pts[2], pts[3], 0.065, 0xf87171);
      if (k < 1) {
        addBondCylinder(crystalGroup, pts[1], [ox + 1.3, 0.65, 0], 0.065, 0xf87171);
      }
    }
  } else if (structure === 'diatomic') {
    const order = element.z === 7 ? 3 : element.z === 8 ? 2 : 1;
    const rad = element.z === 1 ? 0.34 : 0.46;
    const d = element.z === 1 ? 0.72 : 0.96;
    addAtomMesh(crystalGroup, [-d, 0, 0], rad, color, 0.15, 0.3);
    addAtomMesh(crystalGroup, [d, 0, 0], rad, color, 0.15, 0.3);
    addBondCylinder(crystalGroup, [-d, 0, 0], [d, 0, 0], 0.09, 0xe2e8f0, order);
  } else if (structure === 'ozone') {
    const ang = (116.8 * Math.PI) / 180;
    const L = 1.45;
    const pC = [0, 0.45, 0];
    const pL = [-Math.sin(ang / 2) * L, 0.45 - Math.cos(ang / 2) * L, 0];
    const pR = [Math.sin(ang / 2) * L, 0.45 - Math.cos(ang / 2) * L, 0];
    addAtomMesh(crystalGroup, pC, 0.42, '#EF4444', 0.15, 0.25);
    addAtomMesh(crystalGroup, pL, 0.42, '#EF4444', 0.15, 0.25);
    addAtomMesh(crystalGroup, pR, 0.42, '#EF4444', 0.15, 0.25);
    addBondCylinder(crystalGroup, pC, pL, 0.08, 0xfca5a5, 2);
    addBondCylinder(crystalGroup, pC, pR, 0.08, 0xfca5a5, 1);
  } else if (structure === 'monatomic') {
    // 貴ガス単原子分子と閉殻ハロー
    const posList = [[0, 0, 0], [-1.7, 0.9, -0.7], [1.6, -0.8, 0.6], [-1.1, -1.2, 1.1], [1.4, 1.1, -0.9]];
    for (let idx = 0; idx < posList.length; idx++) {
      const p = posList[idx];
      const rad = idx === 0 ? 0.56 : 0.38;
      addAtomMesh(crystalGroup, p, rad, color, 0.25, 0.2);
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(rad * 1.38, 18, 14),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.15, wireframe: true })
      );
      halo.position.set(...p);
      crystalGroup.add(halo);
    }
  } else {
    // orthorhombic, monoclinic, tetragonal, rhombohedral, hexagonal, predicted
    const sx = structure === 'tetragonal' ? 2.1 : 2.3;
    const sy = structure === 'tetragonal' ? 2.8 : 2.1;
    const sz = structure === 'orthorhombic' ? 2.7 : 2.2;
    addBoxFrame(crystalGroup, sx, sy, sz, 0x64748b);
    const hx = sx / 2;
    const hy = sy / 2;
    const hz = sz / 2;
    for (const x of [-hx, hx]) {
      for (const y of [-hy, hy]) {
        for (const z of [-hz, hz]) {
          addAtomMesh(crystalGroup, [x, y, z], 0.32, color, metalness, roughness);
        }
      }
    }
    addAtomMesh(crystalGroup, [0, 0, 0], 0.34, '#38BDF8', metalness, roughness);
    if (structure === 'predicted') {
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(2.3, 0.03, 10, 64),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.55 })
      );
      halo.rotation.x = Math.PI / 2;
      crystalGroup.add(halo);
    }
  }

  sceneManager.setTick((dt) => {
    crystalGroup.rotation.y += dt * 0.32;
  });
}
