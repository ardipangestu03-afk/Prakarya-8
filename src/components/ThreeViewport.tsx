import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildProceduralModel, type BuiltModelResult } from '../three/models';
import { createContactShadowTexture } from '../three/textures';

export type CameraPreset = 'isometric' | 'front' | 'top' | 'side';

interface ThreeViewportProps {
  modelId: string;
  explodeFactor?: number;
  autoRotate?: boolean;
  cameraPreset?: CameraPreset;
  cameraRequestKey?: number;
  heightClass?: string;
  onPartSelect?: (part: { label: string; detail: string } | null) => void;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
}

const PRESET_POSITIONS: Record<CameraPreset, [number, number, number]> = {
  isometric: [2.75, 2.05, 3.05],
  front: [0.0, 1.15, 3.65],
  top: [0.01, 3.95, 0.35],
  side: [3.65, 1.15, 0.0],
};

function detectSoftwareGl(): { supported: boolean; isSoftware: boolean } {
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) return { supported: false, isSoftware: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return {
      supported: true,
      isSoftware: /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu),
    };
  } catch {
    return { supported: false, isSoftware: true };
  }
}

// Module-scope scratch objects (zero GC in loop)
const _targetPos = new THREE.Vector3();

export default function ThreeViewport({
  modelId,
  explodeFactor = 0,
  autoRotate = true,
  cameraPreset = 'isometric',
  cameraRequestKey = 0,
  heightClass = 'h-full w-full',
  onPartSelect,
  fallbackTitle = 'Pratinjau 3D Pangan',
  fallbackSubtitle = 'Perangkat Anda menggunakan mode grafis standar tanpa WebGL.',
}: ThreeViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  // Refs to pass dynamic props to stable Three.js loop without re-mounting renderer
  const explodeTargetRef = useRef(explodeFactor);
  explodeTargetRef.current = explodeFactor;

  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  const onPartSelectRef = useRef(onPartSelect);
  onPartSelectRef.current = onPartSelect;

  const sceneRefs = useRef<{
    scene: THREE.Scene;
    modelContainer: THREE.Group;
    built: BuiltModelResult | null;
    maxAnisotropy: number;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    camTransitionActive: boolean;
    camGoal: THREE.Vector3;
    currentExplode: number;
  } | null>(null);

  // Initialize WebGL Scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { supported, isSoftware } = detectSoftwareGl();
    if (!supported) {
      setWebglError(true);
      return;
    }

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 260);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftware,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftware ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftware;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(0xf4f2eb);
    scene.background = bgColor;
    scene.fog = new THREE.Fog(bgColor, 8, 20);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(...PRESET_POSITIONS[cameraPreset]);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftware;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 0.55, 0);
    controls.minDistance = 1.65;
    controls.maxDistance = 7.2;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.enablePan = true;

    // Studio 3-point warm/cool lighting rig
    const hemi = new THREE.HemisphereLight(0xeef6ff, 0xd6cfc2, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.2);
    keyLight.position.set(3.5, 5.8, 3.8);
    keyLight.castShadow = !isSoftware;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -2.4;
    keyLight.shadow.camera.right = 2.4;
    keyLight.shadow.camera.top = 2.4;
    keyLight.shadow.camera.bottom = -2.4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.9);
    rimLight.position.set(-4, 3, -3.5);
    scene.add(rimLight);

    // Subtle circular studio plinth & contact shadow
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.82, 0.08, 48),
      new THREE.MeshStandardMaterial({ color: 0xeae5d9, roughness: 0.78, metalness: 0.02 })
    );
    plinth.position.y = -0.04;
    plinth.receiveShadow = true;
    scene.add(plinth);

    const shadowTex = createContactShadowTexture();
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 2.6),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.004;
    scene.add(contactShadow);

    const modelContainer = new THREE.Group();
    scene.add(modelContainer);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const built = buildProceduralModel(modelId, maxAnisotropy);
    modelContainer.add(built.group);

    if (!isSoftware) {
      renderer.compile(scene, camera);
    }

    const state = {
      scene,
      modelContainer,
      built,
      maxAnisotropy,
      camera,
      controls,
      camTransitionActive: false,
      camGoal: new THREE.Vector3(...PRESET_POSITIONS[cameraPreset]),
      currentExplode: explodeTargetRef.current,
    };
    sceneRefs.current = state;

    const cancelTransition = () => {
      state.camTransitionActive = false;
    };
    controls.addEventListener('start', cancelTransition);

    // Pointer click raycasting for sub-part inspection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6 || !state.built) return; // Dragging camera, not clicking
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(state.built.inspectableParts, true);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        if (hitObj.userData.partLabel) {
          onPartSelectRef.current?.({
            label: String(hitObj.userData.partLabel),
            detail: String(hitObj.userData.partDetail || ''),
          });
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // ResizeObserver for responsive container
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 100);
        const h = Math.max(entry.contentRect.height, 100);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // Animation loop with software WebGL afterDraw pacing
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick(now: number) {
      if (disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = now * 0.001;

      controls.autoRotate = autoRotateRef.current && !isSoftware && !state.camTransitionActive;
      controls.autoRotateSpeed = 1.1;

      if (state.camTransitionActive) {
        const alpha = 1 - Math.exp(-6.5 * dt);
        camera.position.lerp(state.camGoal, alpha);
        if (camera.position.distanceTo(state.camGoal) < 0.02) {
          camera.position.copy(state.camGoal);
          state.camTransitionActive = false;
        }
      }

      // Smooth damped exploded view
      state.currentExplode = THREE.MathUtils.damp(
        state.currentExplode,
        explodeTargetRef.current,
        8,
        dt
      );
      if (state.built) {
        for (const part of state.built.inspectableParts) {
          const base = part.userData.basePos as THREE.Vector3 | undefined;
          const off = part.userData.explodeOffset as THREE.Vector3 | undefined;
          if (base && off) {
            _targetPos.copy(base).addScaledVector(off, state.currentExplode);
            part.position.copy(_targetPos);
          }
        }
        for (const anim of state.built.animatedParts) {
          if (anim.mode === 'spinY') {
            anim.mesh.rotation.y += dt * 7.5;
          } else if (anim.mode === 'steamRise') {
            anim.mesh.children.forEach((puff, idx) => {
              const cycle = (elapsed * 0.65 + idx * 0.25) % 1;
              puff.position.y = 0.85 + cycle * 0.85;
              const s = 0.7 + cycle * 0.6;
              puff.scale.setScalar(s);
            });
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftware) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', cancelTransition);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      envTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
      sceneRefs.current = null;
    };
  }, []);

  // Swap 3D model when modelId changes without recreating WebGLRenderer
  useEffect(() => {
    const s = sceneRefs.current;
    if (!s) return;

    while (s.modelContainer.children.length > 0) {
      const old = s.modelContainer.children[0];
      old.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      s.modelContainer.remove(old);
    }

    const built = buildProceduralModel(modelId, s.maxAnisotropy);
    s.modelContainer.add(built.group);
    s.built = built;
    s.currentExplode = 0;
  }, [modelId]);

  // Smooth camera preset transition
  useEffect(() => {
    const s = sceneRefs.current;
    if (!s) return;
    s.camGoal.set(...PRESET_POSITIONS[cameraPreset]);
    s.camTransitionActive = true;
  }, [cameraPreset, cameraRequestKey]);

  if (webglError) {
    return (
      <div
        className={`${heightClass} flex flex-col items-center justify-center rounded-xl border border-[#E4E0D4] bg-[#F3F1EA] p-6 text-center`}
      >
        <svg viewBox="0 0 120 120" className="h-24 w-24 text-emerald-700" aria-hidden="true">
          <circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="6 4" />
          <ellipse cx="60" cy="60" rx="22" ry="38" fill="none" stroke="#D97706" strokeWidth="2.5" />
          <line x1="16" y1="60" x2="104" y2="60" stroke="#15803D" strokeWidth="2" />
        </svg>
        <p className="mt-3 font-display text-lg font-semibold text-stone-900">{fallbackTitle}</p>
        <p className="mt-1 max-w-sm text-sm text-stone-600">{fallbackSubtitle}</p>
      </div>
    );
  }

  return <div ref={mountRef} className={`${heightClass} relative overflow-hidden`} />;
}
