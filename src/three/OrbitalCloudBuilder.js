import * as THREE from 'three';
import { createGlowSpriteTexture } from './SceneManager.js';

export const ORBITAL_TYPES = [
  { id: 's', label: 's 軌道 (球対称)' },
  { id: 'pz', label: 'pz 軌道 (ダンベル・z軸)' },
  { id: 'px', label: 'px 軌道 (ダンベル・x軸)' },
  { id: 'py', label: 'py 軌道 (ダンベル・y軸)' },
  { id: 'dz2', label: 'dz² 軌道 (ドーナツ環付)' },
  { id: 'dx2y2', label: 'dx²-y² 軌道 (軸上四つ葉)' },
  { id: 'dxy', label: 'dxy 軌道 (45°四つ葉)' },
  { id: 'dxz', label: 'dxz 軌道 (xz面四つ葉)' },
  { id: 'dyz', label: 'dyz 軌道 (yz面四つ葉)' },
  { id: 'f', label: 'f 軌道 (8ローブ複雑構造)' },
];

export function getDefaultOrbitalForElement(element) {
  if (element.block === 's') return 's';
  if (element.block === 'p') return 'pz';
  if (element.block === 'd') return 'dz2';
  if (element.block === 'f') return 'f';
  return 's';
}

function evalWavePhase(type, x, y, z, r) {
  if (r < 1e-6) return type === 's' ? 1 : 0;
  const nx = x / r;
  const ny = y / r;
  const nz = z / r;
  // 注意: Three.js の Y軸を量子化学の Z軸（上下主軸）にマッピングすると見やすい
  // ここでは化学の慣例通り画面垂直方向を z (Three.js y), 手前を x (Three.js x), 奥行きを y (Three.js z) に対応させる
  const cx = nx;
  const cy = nz;
  const cz = ny;

  switch (type) {
    case 's':
      return Math.exp(-r * 0.72) * (1 - 0.15 * r);
    case 'pz':
      return cz * r * Math.exp(-r * 0.68);
    case 'px':
      return cx * r * Math.exp(-r * 0.68);
    case 'py':
      return cy * r * Math.exp(-r * 0.68);
    case 'dz2':
      return (3 * cz * cz - 1) * 0.65 * r * r * Math.exp(-r * 0.72);
    case 'dx2y2':
      return (cx * cx - cy * cy) * r * r * Math.exp(-r * 0.72);
    case 'dxy':
      return 2 * cx * cy * r * r * Math.exp(-r * 0.72);
    case 'dxz':
      return 2 * cx * cz * r * r * Math.exp(-r * 0.72);
    case 'dyz':
      return 2 * cy * cz * r * r * Math.exp(-r * 0.72);
    case 'f':
      return cx * cy * cz * 3.8 * r * r * r * Math.exp(-r * 0.78);
    default:
      return Math.exp(-r * 0.7);
  }
}

/**
 * 量子力学電子軌道確率密度クラウド 3D ビルダー
 */
export function buildOrbitalCloudScene(sceneManager, element, orbitalType = null) {
  sceneManager.clearContent();
  const root = sceneManager.contentGroup;

  const activeOrbital = orbitalType || getDefaultOrbitalForElement(element);
  sceneManager.setCameraPreset([4.8, 3.6, 5.8], [0, 0, 0]);

  // 座標軸ガイド（x, y, z軸）
  const axisGroup = new THREE.Group();
  const axisLen = 3.4;
  const makeAxis = (dir, color) => {
    const geo = new THREE.BufferGeometry().setFromPoints([
      dir.clone().multiplyScalar(-axisLen),
      dir.clone().multiplyScalar(axisLen),
    ]);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.32 });
    return new THREE.Line(geo, mat);
  };
  axisGroup.add(makeAxis(new THREE.Vector3(1, 0, 0), 0x94a3b8));
  axisGroup.add(makeAxis(new THREE.Vector3(0, 1, 0), 0xcbd5e1));
  axisGroup.add(makeAxis(new THREE.Vector3(0, 0, 1), 0x94a3b8));
  root.add(axisGroup);

  // 中心核点
  const nucMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 14, 14),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  root.add(nucMesh);

  // モンテカルロ重点サンプリングで電子雲ポイント生成
  const targetCount = 5200;
  const positions = new Float32Array(targetCount * 3);
  const colors = new Float32Array(targetCount * 3);

  const posPhaseColor = new THREE.Color('#38BDF8'); // 正位相 (青系)
  const negPhaseColor = new THREE.Color('#FB923C'); // 負位相 (橙赤系)

  // 最大振幅を見積もる
  let maxDensity = 0.08;
  if (activeOrbital === 's') maxDensity = 0.85;
  else if (activeOrbital.startsWith('p')) maxDensity = 0.28;
  else if (activeOrbital.startsWith('d')) maxDensity = 0.32;
  else if (activeOrbital === 'f') maxDensity = 0.36;

  let collected = 0;
  let attempts = 0;
  const boxBound = 3.5;

  while (collected < targetCount && attempts < targetCount * 45) {
    attempts++;
    const x = (Math.random() * 2 - 1) * boxBound;
    const y = (Math.random() * 2 - 1) * boxBound;
    const z = (Math.random() * 2 - 1) * boxBound;
    const r = Math.sqrt(x * x + y * y + z * z);
    if (r > boxBound) continue;

    const psi = evalWavePhase(activeOrbital, x, y, z, r);
    const prob = psi * psi;
    if (Math.random() * maxDensity < prob) {
      positions[collected * 3] = x;
      positions[collected * 3 + 1] = y;
      positions[collected * 3 + 2] = z;

      const c = psi >= 0 ? posPhaseColor : negPhaseColor;
      colors[collected * 3] = c.r;
      colors[collected * 3 + 1] = c.g;
      colors[collected * 3 + 2] = c.b;
      collected++;
    }
  }

  const cloudGeo = new THREE.BufferGeometry();
  cloudGeo.setAttribute('position', new THREE.BufferAttribute(positions.subarray(0, collected * 3), 3));
  cloudGeo.setAttribute('color', new THREE.BufferAttribute(colors.subarray(0, collected * 3), 3));

  const glowTex = createGlowSpriteTexture('#ffffff');
  const cloudMat = new THREE.PointsMaterial({
    size: 0.145,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const cloudPoints = new THREE.Points(cloudGeo, cloudMat);
  root.add(cloudPoints);

  sceneManager.setTick((dt) => {
    cloudPoints.rotation.y += dt * 0.25;
    axisGroup.rotation.y += dt * 0.25;
  });

  return activeOrbital;
}
