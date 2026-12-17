import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * Three.js シーン管理クラス
 * カメラ・OrbitControls・照明・リサイズ・リソース破棄・一時停止/速度制御を一元管理する
 */
export class SceneManager {
  constructor(container, { studioMode = 'dark' } = {}) {
    this.container = container;
    this.studioMode = studioMode;
    this.paused = false;
    this.speed = 1.0;
    this.elapsed = 0;
    this.tickCallback = null;
    this.rafId = null;
    this.lastTime = performance.now();
    this.webglOk = false;

    this.scene = new THREE.Scene();
    this.contentGroup = new THREE.Group();
    this.scene.add(this.contentGroup);

    this.applyStudioBackground(studioMode);

    const width = Math.max(container.clientWidth || 560, 280);
    const height = Math.max(container.clientHeight || 420, 260);

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 200);
    this.defaultCamPos = new THREE.Vector3(0, 3.2, 10.5);
    this.camera.position.copy(this.defaultCamPos);

    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(width, height);
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.12;
      this.container.appendChild(this.renderer.domElement);
      this.webglOk = true;
    } catch (err) {
      this.webglOk = false;
      this.renderWebGLFallback(err);
      return;
    }

    // 3点照明＋環境光
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.9);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(6, 9, 8);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
    fillLight.position.set(-7, -3, 5);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfef3c7, 0.5);
    rimLight.position.set(0, 5, -9);
    this.scene.add(rimLight);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 36;
    this.controls.enablePan = true;

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    this.startLoop();
  }

  renderWebGLFallback(err) {
    const fallback = document.createElement('div');
    fallback.className = 'webgl-fallback';
    fallback.innerHTML = `
      <p><strong>3Dビューアを初期化できませんでした</strong></p>
      <p>お使いのブラウザ環境で WebGL が無効になっています (${err?.message || 'WebGL unavailable'})。右側の解説・SVG構造式はすべてご利用いただけます。</p>
    `;
    this.container.appendChild(fallback);
  }

  applyStudioBackground(mode) {
    this.studioMode = mode;
    this.scene.background = new THREE.Color(mode === 'light' ? 0xeae6dd : 0x0d1526);
  }

  setStudioMode(mode) {
    this.applyStudioBackground(mode);
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
  }

  setSpeed(speed) {
    this.speed = Number(speed) || 1.0;
  }

  setCameraPreset(posVec = [0, 3.2, 10.5], targetVec = [0, 0, 0]) {
    if (!this.webglOk) return;
    this.defaultCamPos.set(posVec[0], posVec[1], posVec[2]);
    this.camera.position.copy(this.defaultCamPos);
    this.controls.target.set(targetVec[0], targetVec[1], targetVec[2]);
    this.controls.update();
  }

  resetCamera() {
    if (!this.webglOk) return;
    this.camera.position.copy(this.defaultCamPos);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  setTick(fn) {
    this.tickCallback = fn;
  }

  clearContent() {
    this.tickCallback = null;
    disposeObjectTree(this.contentGroup);
    while (this.contentGroup.children.length > 0) {
      this.contentGroup.remove(this.contentGroup.children[0]);
    }
  }

  handleResize() {
    if (!this.webglOk || !this.container) return;
    const width = Math.max(this.container.clientWidth || 300, 200);
    const height = Math.max(this.container.clientHeight || 260, 200);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  startLoop() {
    const step = (now) => {
      this.rafId = requestAnimationFrame(step);
      const rawDt = Math.min((now - this.lastTime) / 1000, 0.08);
      this.lastTime = now;

      if (!this.paused) {
        const dt = rawDt * this.speed;
        this.elapsed += dt;
        if (this.tickCallback) {
          this.tickCallback(dt, this.elapsed);
        }
      }

      if (this.controls) {
        this.controls.update();
      }
      if (this.renderer) {
        this.renderer.render(this.scene, this.camera);
      }
    };
    this.rafId = requestAnimationFrame(step);
  }

  destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    this.clearContent();
    if (this.controls) {
      this.controls.dispose();
    }
    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement && this.renderer.domElement.parentNode) {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      }
    }
  }
}

export function disposeObjectTree(root) {
  root.traverse((obj) => {
    if (obj.geometry) {
      obj.geometry.dispose();
    }
    if (obj.material) {
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      } else {
        if (obj.material.map) obj.material.map.dispose();
        obj.material.dispose();
      }
    }
  });
}

/**
 * 外部画像を使わずにプログラム生成するソフトラジアル発光スプライトテクスチャ
 */
export function createGlowSpriteTexture(hexColor = '#ffffff') {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.28, hexColor);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
