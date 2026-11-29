import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildProceduralModel } from '../three/models';
import { createContactShadowTexture } from '../three/textures';

interface Hero3DStageProps {
  onSelectGroup?: (id: string) => void;
}

export default function Hero3DStage({ onSelectGroup }: Hero3DStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let isSoftware = false;
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) {
        setWebglFailed(true);
        return;
      }
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftware = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSoftware, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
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

    const scene = new THREE.Scene();
    const bg = new THREE.Color(0xf2efe6);
    scene.background = bg;
    scene.fog = new THREE.Fog(bg, 10, 24);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0.2, 2.75, 5.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftware;
    controls.dampingFactor = 0.05;
    controls.target.set(0, 0.45, 0);
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 8.2;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;

    scene.add(new THREE.HemisphereLight(0xf0f9ff, 0xd6cfc0, 0.75));
    const key = new THREE.DirectionalLight(0xfff4e0, 2.2);
    key.position.set(4, 6, 4);
    key.castShadow = !isSoftware;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -3.4;
    key.shadow.camera.right = 3.4;
    key.shadow.camera.top = 3.4;
    key.shadow.camera.bottom = -3.4;
    key.shadow.bias = -0.0005;
    scene.add(key);

    // Turntable wooden lab stage
    const stageMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(2.75, 2.88, 0.14, 56),
      new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.78 })
    );
    stageMesh.position.y = -0.07;
    stageMesh.receiveShadow = true;
    scene.add(stageMesh);

    const shadowTex = createContactShadowTexture();
    const contactPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 5.2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.36 })
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = 0.004;
    scene.add(contactPlane);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Trio representing Serealia (Jagung), Umbi (Singkong), and Kacang (Kacang Hijau)
    const carousel = new THREE.Group();
    const corn = buildProceduralModel('jagung', maxAnisotropy).group;
    corn.scale.setScalar(0.82);
    corn.position.set(-1.35, 0, 0.55);
    corn.userData.modelId = 'jagung';

    const cassava = buildProceduralModel('singkong', maxAnisotropy).group;
    cassava.scale.setScalar(0.82);
    cassava.position.set(1.25, 0, 0.55);
    cassava.userData.modelId = 'singkong';

    const mung = buildProceduralModel('kacang_hijau', maxAnisotropy).group;
    mung.scale.setScalar(0.9);
    mung.position.set(0.0, 0, -1.05);
    mung.userData.modelId = 'kacang_hijau';

    const rice = buildProceduralModel('beras', maxAnisotropy).group;
    rice.scale.setScalar(0.75);
    rice.position.set(0.0, 0.02, 0.32);
    rice.userData.modelId = 'beras';

    carousel.add(corn, cassava, mung, rice);
    scene.add(carousel);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(carousel.children, true);
      if (hits.length > 0) {
        let cur: THREE.Object3D | null = hits[0].object;
        while (cur && !cur.userData.modelId) {
          cur = cur.parent;
        }
        if (cur?.userData.modelId) {
          onSelectGroup?.(String(cur.userData.modelId));
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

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

    let frameId = 0;
    let disposed = false;
    let last = performance.now();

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
        if (status === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick(now: number) {
      if (disposed) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!isSoftware) {
        carousel.rotation.y += dt * 0.22;
      }
      controls.update();
      renderer.render(scene, camera);
      if (isSoftware) afterDraw(() => tick(performance.now()));
      else frameId = requestAnimationFrame(tick);
    }
    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material?.dispose();
        }
      });
      envTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
    };
  }, [onSelectGroup]);

  if (webglFailed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-[#E4E0D4] bg-[#F2EFE6] p-8 text-center">
        <p className="font-display text-xl font-bold text-stone-900">Laboratorium Pangan Digital</p>
        <p className="mt-2 max-w-sm text-sm text-stone-600">
          Eksplorasi Serealia, Umbi-umbian, dan Kacang-kacangan Kelas VIII.
        </p>
      </div>
    );
  }

  return <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />;
}
