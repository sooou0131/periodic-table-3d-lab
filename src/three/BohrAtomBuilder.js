import * as THREE from 'three';
import { createGlowSpriteTexture } from './SceneManager.js';

/**
 * 3Dボーア原子モデル＆イオン化アニメーション＆炎色反応/放電ビルダー
 */
export function buildBohrAtomScene(sceneManager, element, options = {}) {
  const {
    tilt3D = true,
    activeIon = null,
    flameActive = false,
  } = options;

  sceneManager.clearContent();
  const root = sceneManager.contentGroup;

  // 表示する電子殻の決定
  const baseShells = element.shells || [1];
  const displayShells = activeIon && Array.isArray(activeIon.targetShells)
    ? (activeIon.targetShells.length ? activeIon.targetShells : [0])
    : baseShells;

  const numShells = Math.max(displayShells.length, 1);
  const camDist = 6.2 + numShells * 1.45;
  sceneManager.setCameraPreset([0, camDist * 0.34, camDist], [0, 0, 0]);

  // 1. 原子核 (陽子 Z個 + 中性子 N個 を InstancedMesh でパッキング)
  const nucleusGroup = new THREE.Group();
  const massNum = typeof element.atomicMass === 'number'
    ? Math.round(element.atomicMass)
    : parseInt(String(element.atomicMass).replace(/\D/g, ''), 10) || element.z * 2;
  const neutrons = Math.max(massNum - element.z, 0);
  const totalNucleons = element.z + neutrons;

  // 最大Z=118 (294核子) でも滑らかに描画できるようInstancedMesh使用
  const nucleonRadius = totalNucleons > 120 ? 0.082 : totalNucleons > 30 ? 0.105 : 0.135;
  const nucleonGeo = new THREE.SphereGeometry(nucleonRadius, 14, 12);
  const nucleonMat = new THREE.MeshStandardMaterial({
    roughness: 0.35,
    metalness: 0.25,
  });
  const nucleusMesh = new THREE.InstancedMesh(nucleonGeo, nucleonMat, totalNucleons);

  const protonColor = new THREE.Color('#EF4444');
  const neutronColor = new THREE.Color('#94A3B8');
  const dummy = new THREE.Object3D();

  // フィボナッチ球体パッキングで均等配置
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < totalNucleons; i++) {
    if (totalNucleons === 1) {
      dummy.position.set(0, 0, 0);
    } else {
      const rScale = Math.cbrt((i + 0.5) / totalNucleons) * Math.cbrt(totalNucleons) * nucleonRadius * 0.92;
      const y = 1 - ((i + 0.5) / totalNucleons) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      dummy.position.set(
        Math.cos(theta) * radiusAtY * rScale,
        y * rScale,
        Math.sin(theta) * radiusAtY * rScale
      );
    }
    dummy.updateMatrix();
    nucleusMesh.setMatrixAt(i, dummy.matrix);
    // 陽子と中性子をバランスよく混在させる
    const isProton = i === 0 || (Math.floor((i * element.z) / totalNucleons) > Math.floor(((i - 1) * element.z) / totalNucleons));
    nucleusMesh.setColorAt(i, isProton ? protonColor : neutronColor);
  }
  nucleusMesh.instanceMatrix.needsUpdate = true;
  if (nucleusMesh.instanceColor) nucleusMesh.instanceColor.needsUpdate = true;
  nucleusGroup.add(nucleusMesh);
  root.add(nucleusGroup);

  // 2. 電子殻リング & 電子
  const shellsGroup = new THREE.Group();
  root.add(shellsGroup);

  const orbitItems = [];
  const baseRadius = 1.25;
  const radiusStep = numShells > 5 ? 0.68 : 0.78;
  const isNoble = element.group === 18;

  const electronGeo = new THREE.SphereGeometry(0.115, 16, 14);
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.2,
  });
  const valenceMat = new THREE.MeshStandardMaterial({
    color: isNoble ? 0x34d399 : 0xfbbf24,
    emissive: isNoble ? 0x059669 : 0xd97706,
    emissiveIntensity: 0.65,
    roughness: 0.2,
    metalness: 0.3,
  });

  // 軌道傾斜プリセット（立体3D配置時）
  const tiltAngles = [
    [0.2, 0.1],
    [-0.55, 0.35],
    [0.65, -0.45],
    [-0.35, -0.65],
    [0.85, 0.5],
    [-0.75, -0.25],
    [0.4, 0.8],
  ];

  const outerShellIndex = displayShells.length - 1;

  displayShells.forEach((eCount, sIdx) => {
    if (eCount <= 0) return;
    const shellRadius = baseRadius + sIdx * radiusStep;
    const shellPivot = new THREE.Group();

    if (tilt3D) {
      const [rx, rz] = tiltAngles[sIdx % tiltAngles.length];
      shellPivot.rotation.set(rx, 0, rz);
    } else {
      shellPivot.rotation.set(Math.PI * 0.44, 0, 0);
    }

    // 軌道リング
    const isOuter = sIdx === outerShellIndex;
    const ringGeo = new THREE.TorusGeometry(shellRadius, isOuter ? 0.022 : 0.015, 10, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: isOuter ? (isNoble ? 0x34d399 : 0xf59e0b) : 0x64748b,
      transparent: true,
      opacity: isOuter ? 0.72 : 0.42,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    shellPivot.add(ringMesh);

    const electronsPivot = new THREE.Group();
    const matToUse = isOuter ? valenceMat : innerMat;

    for (let j = 0; j < eCount; j++) {
      const angle = (j / eCount) * Math.PI * 2;
      const eMesh = new THREE.Mesh(electronGeo, matToUse);
      eMesh.position.set(Math.cos(angle) * shellRadius, Math.sin(angle) * shellRadius, 0);
      electronsPivot.add(eMesh);
    }

    shellPivot.add(electronsPivot);
    shellsGroup.add(shellPivot);

    const speedDir = sIdx % 2 === 0 ? 1 : -1;
    const angularSpeed = speedDir * (1.35 / (1 + sIdx * 0.35));
    orbitItems.push({ pivot: electronsPivot, speed: angularSpeed });
  });

  // 3. イオン化遷移エフェクト（飛散・捕獲電子のアニメーション）
  const ionTransientElectrons = [];
  if (activeIon && activeIon.deltaElectrons !== 0) {
    const count = Math.abs(activeIon.deltaElectrons);
    const isRemoving = activeIon.deltaElectrons < 0;
    const targetR = baseRadius + Math.max(baseShells.length - 1, 0) * radiusStep;
    for (let k = 0; k < count; k++) {
      const angle = (k / count) * Math.PI * 2;
      const transMat = new THREE.MeshStandardMaterial({
        color: isRemoving ? 0xf87171 : 0x34d399,
        emissive: isRemoving ? 0xdc2626 : 0x10b981,
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 1,
      });
      const eMesh = new THREE.Mesh(electronGeo, transMat);
      const dir = new THREE.Vector3(Math.cos(angle), (k % 2 === 0 ? 0.35 : -0.35), Math.sin(angle)).normalize();
      eMesh.position.copy(dir).multiplyScalar(isRemoving ? targetR : targetR + 4.5);
      root.add(eMesh);
      ionTransientElectrons.push({
        mesh: eMesh,
        mat: transMat,
        dir,
        isRemoving,
        startR: isRemoving ? targetR : targetR + 4.5,
        endR: isRemoving ? targetR + 5.2 : targetR,
        age: 0,
      });
    }
  }

  // 4. 炎色反応 / 貴ガス放電の3D発光シミュレーション
  let flamePoints = null;
  let flameVelocities = null;
  const flameEffect = element.flameColor || element.dischargeColor;
  if (flameActive && flameEffect) {
    const particleCount = 180;
    const positions = new Float32Array(particleCount * 3);
    flameVelocities = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const rad = Math.random() * 0.75;
      positions[i * 3] = Math.cos(a) * rad;
      positions[i * 3 + 1] = (Math.random() - 0.35) * 2.4;
      positions[i * 3 + 2] = Math.sin(a) * rad;
      flameVelocities[i * 3] = (Math.random() - 0.5) * 0.45;
      flameVelocities[i * 3 + 1] = 1.1 + Math.random() * 1.9;
      flameVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.45;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const tex = createGlowSpriteTexture(flameEffect.hex);
    const pMat = new THREE.PointsMaterial({
      size: 0.75,
      map: tex,
      color: new THREE.Color(flameEffect.hex),
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    flamePoints = new THREE.Points(pGeo, pMat);
    root.add(flamePoints);

    // 中心炎光ライト
    const flameLight = new THREE.PointLight(new THREE.Color(flameEffect.hex), 2.4, 14);
    root.add(flameLight);
  }

  sceneManager.setTick((dt, elapsed) => {
    nucleusGroup.rotation.y += dt * 0.35;
    nucleusGroup.rotation.x = Math.sin(elapsed * 0.5) * 0.15;

    for (const item of orbitItems) {
      item.pivot.rotation.z += dt * item.speed;
    }

    for (const tr of ionTransientElectrons) {
      tr.age += dt;
      const progress = Math.min(tr.age / 1.4, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currR = THREE.MathUtils.lerp(tr.startR, tr.endR, eased);
      tr.mesh.position.copy(tr.dir).multiplyScalar(currR);
      if (tr.isRemoving) {
        tr.mat.opacity = Math.max(0, 1 - progress);
        tr.mesh.visible = progress < 0.99;
      } else {
        tr.mat.opacity = progress < 0.85 ? 1 : Math.max(0, (1 - progress) * 6);
        tr.mesh.visible = progress < 0.99;
      }
    }

    if (flamePoints && flameVelocities) {
      const posAttr = flamePoints.geometry.getAttribute('position');
      const arr = posAttr.array;
      for (let i = 0; i < arr.length / 3; i++) {
        arr[i * 3] += flameVelocities[i * 3] * dt;
        arr[i * 3 + 1] += flameVelocities[i * 3 + 1] * dt;
        arr[i * 3 + 2] += flameVelocities[i * 3 + 2] * dt;
        if (arr[i * 3 + 1] > 3.2) {
          const a = Math.random() * Math.PI * 2;
          const rad = Math.random() * 0.65;
          arr[i * 3] = Math.cos(a) * rad;
          arr[i * 3 + 1] = -0.5;
          arr[i * 3 + 2] = Math.sin(a) * rad;
        }
      }
      posAttr.needsUpdate = true;
    }
  });
}
