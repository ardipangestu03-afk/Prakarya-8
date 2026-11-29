import * as THREE from 'three';
import {
  createBananaLeafTexture,
  createBarkTexture,
  createMeshStrainerTexture,
  createPeanutShellTexture,
  createTaroFleshTexture,
  createTempeTexture,
  createWoodTexture,
} from './textures';

export interface BuiltModelResult {
  group: THREE.Group;
  animatedParts: { mesh: THREE.Object3D; mode: 'spinY' | 'steamRise' | 'bob' }[];
  inspectableParts: THREE.Object3D[];
}

function tagPart(
  obj: THREE.Object3D,
  label: string,
  detail: string,
  explodeOffset: [number, number, number] = [0, 0, 0]
) {
  obj.userData.partLabel = label;
  obj.userData.partDetail = detail;
  obj.userData.basePos = obj.position.clone();
  obj.userData.explodeOffset = new THREE.Vector3(...explodeOffset);
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.userData.partLabel = label;
      child.userData.partDetail = detail;
    }
  });
  return obj;
}

function makeCeramicBowl(radius = 0.95, height = 0.48, color = 0xfaf7f0): THREE.Mesh {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(radius * 0.48, 0.0),
    new THREE.Vector2(radius * 0.52, 0.05),
    new THREE.Vector2(radius * 0.85, height * 0.48),
    new THREE.Vector2(radius, height),
    new THREE.Vector2(radius - 0.06, height),
    new THREE.Vector2(radius * 0.78, height * 0.5),
    new THREE.Vector2(radius * 0.44, 0.08),
    new THREE.Vector2(0.0, 0.08),
  ];
  const geo = new THREE.LatheGeometry(pts, 36);
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.18,
    metalness: 0.04,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  return new THREE.Mesh(geo, mat);
}

function makeSeedPod(
  length = 1.4,
  radius = 0.22,
  color = 0x5c8d36,
  roughness = 0.58
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-length / 2, 0.08, 0),
    new THREE.Vector3(-length / 6, 0.02, 0.03),
    new THREE.Vector3(length / 6, 0.03, -0.02),
    new THREE.Vector3(length / 2, 0.12, 0),
  ]);
  const geo = new THREE.TubeGeometry(curve, 24, radius, 14, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const t = Math.abs(x) / (length / 2);
    const taper = Math.max(0.22, 1 - Math.pow(t, 2.2) * 0.82);
    const wave = 1 + 0.14 * Math.sin(x * 7.5);
    pos.setY(i, pos.getY(i) * taper * wave);
    pos.setZ(i, pos.getZ(i) * taper * wave);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.02 });
  return new THREE.Mesh(geo, mat);
}

export function buildProceduralModel(
  id: string,
  maxAnisotropy = 4
): BuiltModelResult {
  const root = new THREE.Group();
  const animatedParts: BuiltModelResult['animatedParts'] = [];
  const inspectableParts: THREE.Object3D[] = [];

  const addInspectable = (
    obj: THREE.Object3D,
    label: string,
    detail: string,
    offset: [number, number, number] = [0, 0, 0]
  ) => {
    tagPart(obj, label, detail, offset);
    root.add(obj);
    inspectableParts.push(obj);
    return obj;
  };

  switch (id) {
    // 1. BERAS
    case 'beras': {
      const bowl = makeCeramicBowl(0.95, 0.52, 0xf3efe4);
      addInspectable(bowl, 'Mangkuk Saji Keramik', 'Wadah penyimpanan bersih untuk bulir beras kering.', [0, -0.1, 0]);

      // Rice mound core
      const moundGeo = new THREE.SphereGeometry(0.84, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2);
      moundGeo.scale(1, 0.45, 1);
      const moundMat = new THREE.MeshStandardMaterial({ color: 0xfbf8f1, roughness: 0.55 });
      const mound = new THREE.Mesh(moundGeo, moundMat);
      mound.position.y = 0.34;
      addInspectable(mound, 'Tumpukan Beras Putih', 'Butiran kaya karbohidrat (pati ±78 g/100 g).', [0, 0.35, 0]);

      // Instanced rice grains on top & scattered beside bowl
      const grainGeo = new THREE.CapsuleGeometry(0.028, 0.075, 4, 8);
      const grainMat = new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.35, metalness: 0.03 });
      const count = 90;
      const grains = new THREE.InstancedMesh(grainGeo, grainMat, count);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < count; i++) {
        if (i < 72) {
          const r = Math.sqrt((i + 1) / 72) * 0.72;
          const a = i * 2.39996;
          dummy.position.set(
            Math.cos(a) * r,
            0.38 + (1 - r / 0.85) * 0.32,
            Math.sin(a) * r
          );
          dummy.rotation.set(Math.PI / 2 + (i % 5) * 0.15, a, (i % 3) * 0.4);
        } else {
          const idx = i - 72;
          dummy.position.set(1.05 + (idx % 4) * 0.1, 0.03, -0.3 + Math.floor(idx / 4) * 0.12);
          dummy.rotation.set(Math.PI / 2, idx * 0.8, 0.2);
        }
        const s = 0.9 + (i % 4) * 0.06;
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        grains.setMatrixAt(i, dummy.matrix);
      }
      grains.instanceMatrix.needsUpdate = true;
      grains.computeBoundingSphere();
      addInspectable(grains, 'Butir Beras (Endosperma)', 'Butiran lonjong kaya pati; kulit arinya menyimpan Vitamin B1.', [0, 0.7, 0]);

      // Golden paddy stalk beside bowl
      const stalkGroup = new THREE.Group();
      const stemCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.05, 0.03, 0.35),
        new THREE.Vector3(-0.95, 0.55, 0.2),
        new THREE.Vector3(-0.65, 1.05, 0.0),
        new THREE.Vector3(-0.25, 1.25, -0.15),
      ]);
      const stem = new THREE.Mesh(
        new THREE.TubeGeometry(stemCurve, 20, 0.025, 8, false),
        new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.7 })
      );
      stalkGroup.add(stem);
      const huskMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.55 });
      for (let i = 0; i < 12; i++) {
        const t = 0.45 + (i / 12) * 0.55;
        const pt = stemCurve.getPoint(t);
        const husk = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.08, 4, 8), huskMat);
        husk.position.copy(pt).add(new THREE.Vector3((i % 2 === 0 ? 1 : -1) * 0.05, -0.02, 0.03));
        husk.rotation.z = i % 2 === 0 ? -0.6 : 0.6;
        stalkGroup.add(husk);
      }
      addInspectable(stalkGroup, 'Malai Bulir Padi', 'Tanaman serealia Oryza sativa sebelum digiling melepas sekam.', [-0.45, 0.35, 0]);
      break;
    }

    // 2. JAGUNG
    case 'jagung': {
      const cobGroup = new THREE.Group();
      const cobGeo = new THREE.CylinderGeometry(0.24, 0.34, 1.85, 20);
      const cobMesh = new THREE.Mesh(
        cobGeo,
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 })
      );
      cobMesh.rotation.z = Math.PI / 2.25;
      cobMesh.position.set(0, 0.42, 0);
      cobGroup.add(cobMesh);
      addInspectable(cobGroup, 'Tongkol Jagung', 'Sumbu tengah tempat menempelnya ratusan biji jagung manis.', [0, 0, 0]);

      // Instanced kernels
      const rows = 14;
      const cols = 16;
      const kernelGeo = new THREE.SphereGeometry(0.068, 10, 8);
      kernelGeo.scale(0.95, 0.85, 1.15);
      const kernelMat = new THREE.MeshPhysicalMaterial({
        color: 0xfacc15,
        roughness: 0.24,
        clearcoat: 0.4,
      });
      const kernels = new THREE.InstancedMesh(kernelGeo, kernelMat, rows * cols);
      const dummy = new THREE.Object3D();
      const axisDir = new THREE.Vector3(-Math.cos(Math.PI / 2.25), Math.sin(Math.PI / 2.25), 0);
      // Wait: cylinder rotated z by PI/2.25 has local Y along (-sin, cos, 0)
      const localY = new THREE.Vector3(-Math.sin(Math.PI / 2.25), Math.cos(Math.PI / 2.25), 0).normalize();
      const perp1 = new THREE.Vector3(localY.y, -localY.x, 0).normalize();
      const perp2 = new THREE.Vector3(0, 0, 1);

      let idx = 0;
      for (let c = 0; c < cols; c++) {
        const yOff = -0.78 + (c / (cols - 1)) * 1.54;
        const tNorm = (c / (cols - 1));
        const rBase = 0.34 * (1 - tNorm) + 0.24 * tNorm + 0.025;
        for (let r = 0; r < rows; r++) {
          const angle = (r / rows) * Math.PI * 2 + (c % 2) * 0.2;
          dummy.position
            .set(0, 0.42, 0)
            .addScaledVector(localY, yOff)
            .addScaledVector(perp1, Math.cos(angle) * rBase)
            .addScaledVector(perp2, Math.sin(angle) * rBase);
          dummy.rotation.set(0, angle, 0);
          dummy.updateMatrix();
          kernels.setMatrixAt(idx, dummy.matrix);
          const tone = new THREE.Color().setHSL(0.12 + (idx % 5) * 0.005, 0.92, 0.52 + (idx % 3) * 0.03);
          kernels.setColorAt(idx, tone);
          idx++;
        }
      }
      kernels.instanceMatrix.needsUpdate = true;
      if (kernels.instanceColor) kernels.instanceColor.needsUpdate = true;
      kernels.computeBoundingSphere();
      addInspectable(kernels, 'Biji Jagung Kuning', 'Kaya karbohidrat, serat pangan, dan beta-karoten (Vitamin A).', [0, 0.32, 0.35]);

      // Husk leaves (kelobot)
      const huskGroup = new THREE.Group();
      const leafMat = new THREE.MeshStandardMaterial({
        color: 0x4d7c0f,
        roughness: 0.68,
        side: THREE.DoubleSide,
      });
      for (let h = 0; h < 3; h++) {
        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.quadraticCurveTo(0.32, 0.55, 0.14, 1.35);
        shape.quadraticCurveTo(0, 1.48, -0.14, 1.35);
        shape.quadraticCurveTo(-0.32, 0.55, 0, 0);
        const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: false });
        const leaf = new THREE.Mesh(geo, leafMat);
        leaf.position.set(0.68, 0.2, (h - 1) * 0.18);
        leaf.rotation.set((h - 1) * 0.35, (h - 1) * 0.25, 1.25);
        huskGroup.add(leaf);
      }
      addInspectable(huskGroup, 'Kelobot (Daun Pembungkus)', 'Pelindung alami biji jagung dari serangga dan kekeringan.', [0.35, -0.25, -0.35]);

      // Corn silk (rambut jagung)
      const silkGroup = new THREE.Group();
      const silkMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 });
      for (let s = 0; s < 6; s++) {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.85, 0.54, 0),
          new THREE.Vector3(-1.05, 0.58 + (s % 3) * 0.06, (s - 2.5) * 0.05),
          new THREE.Vector3(-1.24, 0.42 + s * 0.03, (s - 2.5) * 0.09),
        ]);
        const strand = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.012, 6, false), silkMat);
        silkGroup.add(strand);
      }
      addInspectable(silkGroup, 'Rambut Jagung', 'Serabut ujung tongkol tempat penyerbukan tiap bakal biji.', [-0.35, 0.18, 0]);
      void axisDir;
      break;
    }

    // 3. GANDUM
    case 'gandum': {
      const stalkMat = new THREE.MeshStandardMaterial({ color: 0xd9a036, roughness: 0.72 });
      const huskMat = new THREE.MeshStandardMaterial({ color: 0xe6b85c, roughness: 0.55 });
      const awnMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.65 });

      for (let s = 0; s < 3; s++) {
        const stalk = new THREE.Group();
        const xBase = (s - 1) * 0.38;
        const tilt = (s - 1) * 0.14;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.04, 1.25, 10), stalkMat);
        stem.position.set(xBase, 0.62, s * 0.08 - 0.08);
        stem.rotation.z = tilt;
        stalk.add(stem);

        const headGroup = new THREE.Group();
        headGroup.position.set(xBase - Math.sin(tilt) * 0.65, 1.25, s * 0.08 - 0.08);
        headGroup.rotation.z = tilt * 1.1;

        for (let k = 0; k < 14; k++) {
          const side = k % 2 === 0 ? 1 : -1;
          const y = (k * 0.065);
          const spikelet = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.1, 4, 8), huskMat);
          spikelet.position.set(side * 0.065, y, (k % 3 - 1) * 0.03);
          spikelet.rotation.z = -side * 0.42;
          headGroup.add(spikelet);

          const awn = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.008, 0.32, 5), awnMat);
          awn.position.set(side * 0.12, y + 0.18, (k % 3 - 1) * 0.03);
          awn.rotation.z = -side * 0.22;
          headGroup.add(awn);
        }
        stalk.add(headGroup);
        addInspectable(
          stalk,
          `Tangkai & Bulir Gandum ${s + 1}`,
          'Bulir gandum mengandung protein gluten pembentuk elastisitas adonan tepung terigu.',
          [(s - 1) * 0.3, s === 1 ? 0.25 : 0, 0]
        );
      }

      // Base mound of milled wheat flour
      const flour = new THREE.Mesh(
        new THREE.ConeGeometry(0.68, 0.28, 28),
        new THREE.MeshStandardMaterial({ color: 0xfbf6ea, roughness: 0.92 })
      );
      flour.position.set(0.55, 0.14, 0.35);
      addInspectable(flour, 'Tepung Terigu (Hasil Penepungan)', 'Produk setengah jadi dari penggilingan biji gandum.', [0.3, 0, 0.25]);
      break;
    }

    // 4. SORGUM
    case 'sorgum': {
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.075, 1.2, 12),
        new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.68 })
      );
      stem.position.y = 0.6;
      addInspectable(stem, 'Batang Sorgum', 'Batang kokoh tahan kekeringan, bahkan nira batangnya dapat dijadikan sirup.', [0, -0.15, 0]);

      // Ribbon leaves
      const leafGroup = new THREE.Group();
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.65, side: THREE.DoubleSide });
      for (let i = 0; i < 2; i++) {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.45 + i * 0.25, 0),
          new THREE.Vector3((i === 0 ? 1 : -1) * 0.45, 0.65 + i * 0.25, 0.1),
          new THREE.Vector3((i === 0 ? 1 : -1) * 0.85, 0.35 + i * 0.2, 0.15),
        ]);
        const leaf = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.045, 4, false), leafMat);
        leaf.scale.set(1, 0.28, 1.4);
        leafGroup.add(leaf);
      }
      addInspectable(leafGroup, 'Daun Pita Sorgum', 'Menopang fotosintesis di iklim kering.', [-0.3, 0, 0.2]);

      // Dense sorghum panicle (InstancedMesh)
      const grainGeo = new THREE.SphereGeometry(0.058, 10, 8);
      const grainMat = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.05 });
      const count = 135;
      const panicle = new THREE.InstancedMesh(grainGeo, grainMat, count);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < count; i++) {
        const t = i / count;
        const y = 1.12 + t * 0.85;
        const rad = Math.sin(t * Math.PI) * 0.28 + 0.04;
        const angle = i * 2.39996;
        dummy.position.set(Math.cos(angle) * rad, y, Math.sin(angle) * rad);
        const s = 0.85 + (i % 4) * 0.1;
        dummy.scale.set(s, s * 1.05, s);
        dummy.updateMatrix();
        panicle.setMatrixAt(i, dummy.matrix);
        const col = new THREE.Color().setHSL(0.06 + (i % 3) * 0.02, 0.65, 0.35 + (i % 4) * 0.04);
        panicle.setColorAt(i, col);
      }
      panicle.instanceMatrix.needsUpdate = true;
      if (panicle.instanceColor) panicle.instanceColor.needsUpdate = true;
      panicle.computeBoundingSphere();
      addInspectable(panicle, 'Malai Biji Sorgum', 'Biji bulat bebas gluten kaya karbohidrat, zat besi, dan antioksidan.', [0, 0.4, 0]);
      break;
    }

    // 5. SINGKONG (with Cross-Section Exploded Layers!)
    case 'singkong': {
      const barkTex = createBarkTexture('#7C4A2D', '#4A2B18', 0, maxAnisotropy);
      const outerMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.88 });
      const innerSkinMat = new THREE.MeshStandardMaterial({ color: 0xf4c7c3, roughness: 0.65 });
      const fleshMat = new THREE.MeshStandardMaterial({ color: 0xfcf9ee, roughness: 0.58 });
      const coreMat = new THREE.MeshStandardMaterial({ color: 0xe6dec3, roughness: 0.75 });

      // Main whole cassava root
      const wholeGeo = new THREE.CylinderGeometry(0.24, 0.36, 1.7, 24);
      wholeGeo.rotateZ(Math.PI / 2);
      const wholeRoot = new THREE.Mesh(wholeGeo, outerMat);
      wholeRoot.position.set(-0.2, 0.36, -0.35);
      wholeRoot.rotation.y = 0.2;
      addInspectable(wholeRoot, 'Kulit Luar Cokelat', 'Lapisan pelindung kasar bersisik yang wajib dikupas bersih sebelum diolah.', [-0.25, 0, -0.25]);

      // Cross-section piece in front (multi-layer)
      const sliceOuter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.55, 24),
        outerMat
      );
      sliceOuter.rotation.z = Math.PI / 2;
      sliceOuter.position.set(0.35, 0.34, 0.42);
      addInspectable(sliceOuter, 'Potongan Kulit Luar', 'Lapisan epidermis cokelat gelap pada umbi akar singkong.', [0.2, 0, 0.25]);

      const innerSkin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.285, 0.285, 0.57, 24),
        innerSkinMat
      );
      innerSkin.rotation.z = Math.PI / 2;
      innerSkin.position.set(0.35, 0.34, 0.42);
      addInspectable(innerSkin, 'Kulit Ari Dalam (Korteks)', 'Lapisan tipis putih kemerahan yang mudah terlepas saat dikupas.', [0.2, 0.22, 0.25]);

      const flesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.255, 0.255, 0.59, 24),
        fleshMat
      );
      flesh.rotation.z = Math.PI / 2;
      flesh.position.set(0.35, 0.34, 0.42);
      addInspectable(flesh, 'Daging Umbi Putih Berpati', 'Bagian utama yang diolah menjadi getuk, keripik, tapioka, dan mocaf.', [0.2, 0.48, 0.25]);

      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.64, 12),
        coreMat
      );
      core.rotation.z = Math.PI / 2;
      core.position.set(0.35, 0.34, 0.42);
      addInspectable(core, 'Sumbu Serat Tengah', 'Serat keras di pusat umbi yang dibuang setelah singkong dikukus untuk getuk.', [0.2, 0.72, 0.25]);
      break;
    }

    // 6. UBI JALAR
    case 'ubi_jalar': {
      const skinTex = createBarkTexture('#7E22CE', '#581C87', 0, maxAnisotropy);
      const skinMat = new THREE.MeshStandardMaterial({ map: skinTex, roughness: 0.62 });
      const fleshMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 });

      const pts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.16, 0.2),
        new THREE.Vector2(0.42, 0.75),
        new THREE.Vector2(0.38, 1.3),
        new THREE.Vector2(0.12, 1.68),
        new THREE.Vector2(0.0, 1.8),
      ];
      const wholeGeo = new THREE.LatheGeometry(pts, 28);
      wholeGeo.rotateZ(Math.PI / 2);
      const wholeUbi = new THREE.Mesh(wholeGeo, skinMat);
      wholeUbi.position.set(0.75, 0.42, -0.3);
      wholeUbi.rotation.y = -0.2;
      addInspectable(wholeUbi, 'Ubi Jalar Utuh (Kulit Ungu)', 'Bentuk lonjong meruncing di kedua ujung dengan kulit tipis.', [-0.2, 0, -0.25]);

      // Half cut sweet potato showing rich orange/purple flesh
      const halfSkin = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
        skinMat
      );
      halfSkin.scale.set(1.5, 0.7, 0.85);
      halfSkin.rotation.x = Math.PI;
      halfSkin.position.set(-0.2, 0.34, 0.48);
      addInspectable(halfSkin, 'Belahan Kulit Ubi Jalar', 'Kaya antosianin pada varietas ubi ungu.', [0, -0.1, 0.35]);

      const cutPlane = new THREE.Mesh(
        new THREE.CircleGeometry(0.41, 24),
        fleshMat
      );
      cutPlane.scale.set(1.48, 0.84, 1);
      cutPlane.rotation.x = -Math.PI / 2;
      cutPlane.position.set(-0.2, 0.35, 0.48);
      addInspectable(cutPlane, 'Daging Ubi Jingga (Beta-Karoten)', 'Mengandung provitamin A tinggi, serat, dan manis alami.', [0, 0.32, 0.35]);
      break;
    }

    // 7. KENTANG
    case 'kentang': {
      const potatoTex = createBarkTexture('#C9A05D', '#8C6A34', 0, maxAnisotropy);
      const skinMat = new THREE.MeshStandardMaterial({ map: potatoTex, roughness: 0.72 });
      const fleshMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.5 });

      const mainGeo = new THREE.SphereGeometry(0.56, 28, 20);
      mainGeo.scale(1.35, 0.82, 1.0);
      const mainPotato = new THREE.Mesh(mainGeo, skinMat);
      mainPotato.position.set(-0.25, 0.46, -0.18);
      addInspectable(mainPotato, 'Umbi Batang Kentang', 'Kulit cokelat kekuningan tipis berkadar kalium dan vitamin C tinggi.', [-0.25, 0, -0.1]);

      // Potato eyes (mata tunas)
      const eyesGroup = new THREE.Group();
      const eyeMat = new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.8 });
      const eyeCoords: [number, number, number][] = [
        [-0.5, 0.75, 0.15],
        [-0.05, 0.86, -0.25],
        [0.25, 0.68, 0.25],
      ];
      eyeCoords.forEach(([x, y, z]) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
        eye.position.set(x, y, z);
        eyesGroup.add(eye);
      });
      addInspectable(eyesGroup, 'Mata Tunas Kentang', 'Ciri khas umbi batang sebagai titik tumbuh tunas baru.', [-0.25, 0.25, -0.1]);

      // Sliced potato piece
      const slice = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 0.16, 24),
        [skinMat, fleshMat, fleshMat]
      );
      slice.scale.set(1.2, 1, 0.9);
      slice.position.set(0.68, 0.09, 0.35);
      addInspectable(slice, 'Irisan Daging Kentang', 'Daging berwarna kuning pucat dengan pati lembut untuk perkedel & kentang goreng.', [0.35, 0.25, 0.25]);
      break;
    }

    // 8. TALAS
    case 'talas': {
      const taroBark = createBarkTexture('#6B4423', '#3E2510', 6, maxAnisotropy);
      const taroFlesh = createTaroFleshTexture(maxAnisotropy);
      const skinMat = new THREE.MeshStandardMaterial({ map: taroBark, roughness: 0.9 });
      const fleshMat = new THREE.MeshStandardMaterial({ map: taroFlesh, roughness: 0.58 });

      const bodyGeo = new THREE.CylinderGeometry(0.4, 0.52, 1.35, 24);
      const body = new THREE.Mesh(bodyGeo, [skinMat, fleshMat, skinMat]);
      body.position.set(0, 0.68, 0);
      addInspectable(body, 'Umbi Talas Bercincin', 'Kulit berserat cokelat dengan garis cincin ruas melingkar.', [0, -0.1, 0]);

      // Top cut stem base
      const stemCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.38, 0.24, 18),
        new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.7 })
      );
      stemCap.position.set(0, 1.46, 0);
      addInspectable(stemCap, 'Pangkal Pelepah Talas', 'Bagian sambungan tangkai daun; getah mentah mengandung kalsium oksalat.', [0, 0.45, 0]);

      // Cross-section slice
      const slice = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 0.18, 24),
        [skinMat, fleshMat, fleshMat]
      );
      slice.position.set(0.75, 0.09, 0.38);
      addInspectable(slice, 'Daging Talas Berbintik Ungu', 'Kaya karbohidrat mudah cerna, serat pangan, dan kalium.', [0.42, 0.25, 0.28]);
      break;
    }

    // 9. KACANG TANAH
    case 'kacang_tanah': {
      const shellTex = createPeanutShellTexture(maxAnisotropy);
      const shellMat = new THREE.MeshStandardMaterial({ map: shellTex, roughness: 0.85 });
      const redSkinMat = new THREE.MeshStandardMaterial({ color: 0xa83232, roughness: 0.42 });

      // Double-waisted peanut pod
      const podGroup = new THREE.Group();
      const bulb1 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), shellMat);
      bulb1.scale.set(1.25, 0.9, 0.9);
      bulb1.position.set(-0.34, 0.3, -0.2);
      const bulb2 = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 16), shellMat);
      bulb2.scale.set(1.2, 0.88, 0.88);
      bulb2.position.set(0.34, 0.3, -0.2);
      const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 14), shellMat);
      waist.rotation.z = Math.PI / 2;
      waist.position.set(0, 0.3, -0.2);
      podGroup.add(bulb1, bulb2, waist);
      addInspectable(podGroup, 'Polong Kacang Tanah Utuh', 'Kulit polong keras berpola jaring yang berkembang di bawah tanah.', [0, 0, -0.3]);

      // Open half-shell + 2 red-skinned seeds
      const openShell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.26, 1.1, 18, 1, false, 0, Math.PI),
        shellMat
      );
      openShell.rotation.z = Math.PI / 2;
      openShell.rotation.x = Math.PI / 2;
      openShell.position.set(0, 0.22, 0.42);
      addInspectable(openShell, 'Cangkang Polong Terbuka', 'Melindungi 2–3 biji kacang tanah di dalamnya.', [0, -0.1, 0.3]);

      for (let i = 0; i < 2; i++) {
        const seed = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 14), redSkinMat);
        seed.scale.set(1.25, 0.9, 0.9);
        seed.position.set(i === 0 ? -0.25 : 0.25, 0.26, 0.42);
        addInspectable(seed, `Biji Berkulit Ari Merah ${i + 1}`, 'Sumber protein nabati (±25 g), lemak tak jenuh, dan Vitamin E.', [i === 0 ? -0.25 : 0.25, 0.35, 0.35]);
      }
      break;
    }

    // 10. KACANG HIJAU
    case 'kacang_hijau': {
      const pod = makeSeedPod(1.6, 0.14, 0x3f6212, 0.62);
      pod.position.set(0, 0.18, -0.35);
      addInspectable(pod, 'Polong Kacang Hijau', 'Polong memanjang tempat tumbuhnya 8–12 biji kacang hijau.', [0, 0.2, -0.35]);

      const greenMat = new THREE.MeshPhysicalMaterial({
        color: 0x3f8f29,
        roughness: 0.22,
        clearcoat: 0.55,
      });
      const hilumMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.6 });

      const seedsGroup = new THREE.Group();
      for (let i = 0; i < 7; i++) {
        const bean = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), greenMat);
        body.scale.set(1.18, 0.95, 0.95);
        const hilum = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.04), hilumMat);
        hilum.position.set(0, 0.14, 0);
        bean.add(body, hilum);
        const angle = (i / 7) * Math.PI * 2;
        const rad = i === 0 ? 0 : 0.46;
        bean.position.set(Math.cos(angle) * rad, 0.16, 0.32 + Math.sin(angle) * rad * 0.65);
        bean.rotation.y = i * 0.9;
        seedsGroup.add(bean);
      }
      addInspectable(seedsGroup, 'Biji Kacang Hijau & Hilum Putih', 'Biji bulat hijau mengilap kaya protein (±24 g), folat, serat, dan zat besi.', [0, 0.32, 0.2]);
      break;
    }

    // 11. KEDELAI
    case 'kedelai': {
      const pod = makeSeedPod(1.45, 0.22, 0x84a93c, 0.78);
      pod.position.set(0, 0.22, -0.38);
      addInspectable(pod, 'Polong Kedelai Berbulu Halus', 'Polong famili Fabaceae tempat terbentuknya biji kedelai.', [0, 0.22, -0.35]);

      const soyMat = new THREE.MeshStandardMaterial({ color: 0xeac764, roughness: 0.35 });
      const hilumMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.7 });

      for (let i = 0; i < 4; i++) {
        const soy = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), soyMat);
        body.scale.set(1.22, 0.95, 0.88);
        const hilum = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.05), hilumMat);
        hilum.position.set(0, 0.175, 0);
        soy.add(body, hilum);
        soy.position.set(-0.6 + i * 0.42, 0.2, 0.34 + (i % 2) * 0.14);
        soy.rotation.y = i * 0.5;
        addInspectable(soy, `Biji Kedelai ${i + 1}`, 'Mengandung protein nabati tertinggi (±35–40%), bahan baku tempe, tahu, dan susu kedelai.', [(i - 1.5) * 0.25, 0.25, 0.2]);
      }
      break;
    }

    // 12. KACANG MERAH
    case 'kacang_merah': {
      const bowl = makeCeramicBowl(0.9, 0.45, 0xf3eee6);
      addInspectable(bowl, 'Mangkuk Kacang Merah', 'Wadah saji keramik untuk biji kacang merah kering.', [0, -0.1, 0]);

      const redMat = new THREE.MeshPhysicalMaterial({
        color: 0x7f1d1d,
        roughness: 0.22,
        clearcoat: 0.6,
      });

      const beansGroup = new THREE.Group();
      for (let i = 0; i < 8; i++) {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.16, 0, 0.05),
          new THREE.Vector3(0, 0, -0.05),
          new THREE.Vector3(0.16, 0, 0.05),
        ]);
        const kidney = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.095, 10, false), redMat);
        const cap1 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), redMat);
        cap1.position.set(-0.16, 0, 0.05);
        const cap2 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), redMat);
        cap2.position.set(0.16, 0, 0.05);
        const bean = new THREE.Group();
        bean.add(kidney, cap1, cap2);

        const a = (i / 8) * Math.PI * 2;
        const r = i < 2 ? 0.14 : 0.42;
        bean.position.set(Math.cos(a) * r, 0.22 + (i % 3) * 0.06, Math.sin(a) * r);
        bean.rotation.set((i % 3) * 0.4, a, 0.2);
        beansGroup.add(bean);
      }
      addInspectable(beansGroup, 'Biji Kacang Merah (Bentuk Ginjal)', 'Kaya protein nabati, serat larut, folat, dan zat besi pencegah anemia.', [0, 0.45, 0]);
      break;
    }

    // 13. PANCI REBUS
    case 'panci': {
      const steelMat = new THREE.MeshPhysicalMaterial({
        color: 0xd1d5db,
        metalness: 0.92,
        roughness: 0.18,
        anisotropy: 0.7,
        side: THREE.DoubleSide,
      });
      const handleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        roughness: 0.08,
        metalness: 0.05,
        transparent: true,
        opacity: 0.42,
        clearcoat: 1.0,
      });

      const bodyPts = [
        new THREE.Vector2(0.0, 0.02),
        new THREE.Vector2(0.74, 0.02),
        new THREE.Vector2(0.76, 1.05),
        new THREE.Vector2(0.82, 1.08),
        new THREE.Vector2(0.72, 1.08),
        new THREE.Vector2(0.70, 0.07),
        new THREE.Vector2(0.0, 0.07),
      ];
      const body = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 36), steelMat);
      addInspectable(body, 'Badan Panci Stainless', 'Baja tahan karat menghantarkan panas merata untuk teknik boiling & stewing.', [0, 0, 0]);

      const handles = new THREE.Group();
      for (const side of [-1, 1]) {
        const h = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 10, 20, Math.PI), handleMat);
        h.position.set(side * 0.77, 0.85, 0);
        h.rotation.z = -side * (Math.PI / 2);
        handles.add(h);
      }
      addInspectable(handles, 'Pegangan Samping Anti-Panas', 'Selalu arahkan pegangan sejajar kompor atau ke dalam demi keselamatan K3.', [0, 0.15, 0]);

      const lidGroup = new THREE.Group();
      const lidGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.78, 0.08, 32), glassMat);
      lidGlass.position.y = 1.12;
      const lidRim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.025, 10, 32), steelMat);
      lidRim.rotation.x = Math.PI / 2;
      lidRim.position.y = 1.1;
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.07, 0.12, 18), handleMat);
      knob.position.y = 1.22;
      lidGroup.add(lidGlass, lidRim, knob);
      addInspectable(lidGroup, 'Tutup Kaca & Kenop', 'Memantau proses mendidih tanpa sering membuka tutup sehingga hemat energi.', [0, 0.65, 0]);
      break;
    }

    // 14. WAJAN CEKUNG (WOK)
    case 'wajan': {
      const wokMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        metalness: 0.78,
        roughness: 0.34,
        side: THREE.DoubleSide,
      });
      const woodTex = createWoodTexture(maxAnisotropy);
      const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.75 });

      const wokPts = [
        new THREE.Vector2(0.0, 0.06),
        new THREE.Vector2(0.35, 0.08),
        new THREE.Vector2(0.82, 0.36),
        new THREE.Vector2(1.02, 0.62),
        new THREE.Vector2(0.98, 0.64),
        new THREE.Vector2(0.78, 0.39),
        new THREE.Vector2(0.33, 0.11),
        new THREE.Vector2(0.0, 0.09),
      ];
      const wokBody = new THREE.Mesh(new THREE.LatheGeometry(wokPts, 36), wokMat);
      addInspectable(wokBody, 'Mangkuk Wajan Cekung', 'Bentuk cekung hemat minyak sekaligus ideal untuk teknik deep frying bakwan jagung.', [0, 0, 0]);

      const oilPool = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.35, 0.15, 28),
        new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.1, transparent: true, opacity: 0.55 })
      );
      oilPool.position.y = 0.24;
      addInspectable(oilPool, 'Zona Minyak Panas (170–185°C)', 'Volume minyak harus cukup untuk merendam bahan pada teknik deep frying.', [0, 0.38, 0]);

      const handleGroup = new THREE.Group();
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.32, 12), wokMat);
      neck.rotation.z = -Math.PI / 2.6;
      neck.position.set(1.08, 0.68, 0);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.52, 16), woodMat);
      grip.rotation.z = -Math.PI / 2.6;
      grip.position.set(1.42, 0.8, 0);
      handleGroup.add(neck, grip);
      addInspectable(handleGroup, 'Gagang Kayu Ergonomis', 'Isolator panas alami agar tangan aman saat mengaduk atau menumis.', [0.35, 0.15, 0]);
      break;
    }

    // 15. KUKUSAN (DANDANG)
    case 'kukusan': {
      const aluMat = new THREE.MeshPhysicalMaterial({
        color: 0xdbe2e9,
        metalness: 0.88,
        roughness: 0.22,
        anisotropy: 0.6,
        side: THREE.DoubleSide,
      });
      const knobMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });

      const bottomPot = new THREE.Mesh(
        new THREE.LatheGeometry([
          new THREE.Vector2(0, 0.02),
          new THREE.Vector2(0.75, 0.02),
          new THREE.Vector2(0.78, 0.72),
          new THREE.Vector2(0.74, 0.72),
          new THREE.Vector2(0.72, 0.07),
          new THREE.Vector2(0, 0.07),
        ], 32),
        aluMat
      );
      addInspectable(bottomPot, 'Ruang Air Pemanas (Bawah)', 'Diisi air mendidih ±100°C sebagai sumber uap panas.', [0, -0.15, 0]);

      const steamerTray = new THREE.Group();
      const upperRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.79, 0.78, 0.58, 32, 1, true),
        aluMat
      );
      upperRing.position.y = 1.0;
      const perforatedPlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.75, 0.03, 28),
        new THREE.MeshStandardMaterial({ map: createMeshStrainerTexture(maxAnisotropy), metalness: 0.75, roughness: 0.3 })
      );
      perforatedPlate.position.y = 0.74;
      steamerTray.add(upperRing, perforatedPlate);
      addInspectable(steamerTray, 'Sarangan Berlubang (Tingkat Atas)', 'Tempat meletakkan singkong atau kelapa parut agar matang oleh uap.', [0, 0.35, 0]);

      const lid = new THREE.Group();
      const dome = new THREE.Mesh(
        new THREE.ConeGeometry(0.82, 0.34, 32),
        aluMat
      );
      dome.position.y = 1.46;
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.12, 16), knobMat);
      knob.position.y = 1.66;
      lid.add(dome, knob);
      addInspectable(lid, 'Tutup Kerucut Pengunci Uap', 'Buka tutup menjauh dari wajah agar terhindar dari uap 100°C (K3).', [0, 0.82, 0]);

      // Animated steam puffs
      const steamGroup = new THREE.Group();
      const steamMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, roughness: 1 });
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.11 + i * 0.02, 10, 10), steamMat);
        puff.position.set((i - 1.5) * 0.18, 0.9 + i * 0.16, (i % 2 - 0.5) * 0.14);
        steamGroup.add(puff);
      }
      root.add(steamGroup);
      animatedParts.push({ mesh: steamGroup, mode: 'steamRise' });
      break;
    }

    // 16. PISAU DAPUR
    case 'pisau': {
      const bladeMat = new THREE.MeshPhysicalMaterial({
        color: 0xe2e8f0,
        metalness: 0.95,
        roughness: 0.12,
        anisotropy: 0.85,
      });
      const woodMat = new THREE.MeshStandardMaterial({ map: createWoodTexture(maxAnisotropy), roughness: 0.72 });
      const rivetMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 });

      const bladeShape = new THREE.Shape();
      bladeShape.moveTo(0, 0);
      bladeShape.lineTo(1.25, 0.02);
      bladeShape.quadraticCurveTo(1.42, 0.12, 1.45, 0.28);
      bladeShape.lineTo(0, 0.32);
      bladeShape.closePath();

      const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
        depth: 0.03,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 2,
      });
      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      blade.position.set(-0.2, 0.24, -0.015);
      addInspectable(blade, 'Bilah Baja Tahan Karat', 'Sisi tajam untuk mengupas dan memotong; selalu gunakan teknik jari menekuk (claw grip).', [0.35, 0.12, 0]);

      const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.3, 0.09), rivetMat);
      bolster.position.set(-0.26, 0.4, 0);
      addInspectable(bolster, 'Bolster Penyeimbang', 'Pembatas aman antara tangan pada gagang dan bilah tajam.', [0, 0.22, 0]);

      const handleGroup = new THREE.Group();
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.22, 0.12), woodMat);
      grip.position.set(-0.7, 0.42, 0);
      handleGroup.add(grip);
      for (let i = 0; i < 3; i++) {
        const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.135, 10), rivetMat);
        rivet.rotation.x = Math.PI / 2;
        rivet.position.set(-0.46 - i * 0.22, 0.42, 0);
        handleGroup.add(rivet);
      }
      addInspectable(handleGroup, 'Gagang Kayu & Paku Keling', 'Pegangan ergonomis yang harus selalu dijaga tetap kering saat memotong.', [-0.35, 0, 0]);
      break;
    }

    // 17. BLENDER
    case 'blender': {
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.35, metalness: 0.15 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });
      const jarMat = new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        roughness: 0.08,
        transparent: true,
        opacity: 0.42,
        clearcoat: 1.0,
      });
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.14 });

      const motorBase = new THREE.Group();
      const baseCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.58, 28), baseMat);
      baseCyl.position.y = 0.29;
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 18), darkMat);
      dial.rotation.x = Math.PI / 2;
      dial.position.set(0, 0.28, 0.49);
      motorBase.add(baseCyl, dial);
      addInspectable(motorBase, 'Dudukan Motor Elektrik', 'Pastikan tangan kering saat menekan tombol kecepatan atau menyambungkan steker (K3).', [0, -0.15, 0]);

      const bladeGroup = new THREE.Group();
      bladeGroup.position.set(0, 0.66, 0);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 12), bladeMat);
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.02, 0.07), bladeMat);
      b1.rotation.z = 0.15;
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.02, 0.46), bladeMat);
      b2.rotation.x = -0.15;
      bladeGroup.add(hub, b1, b2);
      addInspectable(bladeGroup, 'Pisau Silang Berkecepatan Tinggi', 'Melumatkan kacang hijau rebus atau bumbu hingga halus merata.', [0, 0.25, 0]);
      animatedParts.push({ mesh: bladeGroup, mode: 'spinY' });

      const jarGroup = new THREE.Group();
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 0.96, 28, 1, true), jarMat);
      jar.position.y = 1.06;
      const jarHandleCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.44, 1.42, 0),
        new THREE.Vector3(0.7, 1.25, 0),
        new THREE.Vector3(0.66, 0.85, 0),
        new THREE.Vector3(0.38, 0.72, 0),
      ]);
      const jarHandle = new THREE.Mesh(new THREE.TubeGeometry(jarHandleCurve, 16, 0.045, 8, false), darkMat);
      jarGroup.add(jar, jarHandle);
      addInspectable(jarGroup, 'Tabung (Jar) Berskala', 'Wadah takar transparan; jangan diisi penuh cairan mendidih.', [0, 0.55, 0]);

      const lidGroup = new THREE.Group();
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.08, 28), darkMat);
      lid.position.y = 1.57;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.12, 18), jarMat);
      cap.position.y = 1.64;
      lidGroup.add(lid, cap);
      addInspectable(lidGroup, 'Tutup Rapat & Penutup Takar', 'Mengunci isi jar agar tidak memercik saat pisau berputar.', [0, 0.95, 0]);
      break;
    }

    // 18. ALAT PENYARING
    case 'penyaring': {
      const steelMat = new THREE.MeshPhysicalMaterial({ color: 0xd1d5db, metalness: 0.9, roughness: 0.2 });
      const meshMat = new THREE.MeshStandardMaterial({
        map: createMeshStrainerTexture(maxAnisotropy),
        roughness: 0.45,
        metalness: 0.6,
        side: THREE.DoubleSide,
      });

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.04, 12, 36), steelMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(-0.2, 0.36, 0);
      addInspectable(rim, 'Bingkai Cincin Penyaring', 'Menjaga bentuk saringan kokoh saat diletakkan di atas panci atau gelas.', [0, 0.1, 0]);

      const bowlMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.6, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
        meshMat
      );
      bowlMesh.rotation.x = Math.PI;
      bowlMesh.scale.y = 0.52;
      bowlMesh.position.set(-0.2, 0.36, 0);
      addInspectable(bowlMesh, 'Jaring Kawat Halus', 'Memisahkan ampas kulit ari kacang hijau atau gumpalan tepung.', [0, -0.1, 0]);

      const handleGroup = new THREE.Group();
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.95, 12), steelMat);
      handle.rotation.z = Math.PI / 2;
      handle.position.set(0.88, 0.36, 0);
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 8, 16, Math.PI), steelMat);
      hook.rotation.x = Math.PI / 2;
      hook.position.set(-0.88, 0.36, 0);
      handleGroup.add(handle, hook);
      addInspectable(handleGroup, 'Gagang Panjang & Kait Penahan', 'Menjaga jarak aman tangan dari cairan rebusan panas.', [0.25, 0, 0]);
      break;
    }

    // 19. BAKWAN JAGUNG
    case 'bakwan_jagung': {
      const plate = makeCeramicBowl(1.12, 0.22, 0xfafaf9);
      addInspectable(plate, 'Piring Saji Bersih', 'Penyajian higienis setelah ditiriskan di atas tisu penyerap minyak.', [0, -0.1, 0]);

      const fritterMat = new THREE.MeshStandardMaterial({ color: 0xc2781a, roughness: 0.78 });
      const kernelMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
      const scallionMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5 });

      const positions: [number, number, number, number][] = [
        [-0.36, 0.24, 0.2, 0.1],
        [0.38, 0.24, 0.12, -0.12],
        [0.02, 0.38, -0.22, 0.2],
      ];
      positions.forEach(([x, y, z, rot], idx) => {
        const piece = new THREE.Group();
        const pattyGeo = new THREE.CylinderGeometry(0.42, 0.46, 0.14, 18);
        const pos = pattyGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const vx = pos.getX(i);
          const vz = pos.getZ(i);
          const ripple = 1 + 0.12 * Math.sin(vx * 8 + idx) * Math.cos(vz * 8);
          pos.setX(i, vx * ripple);
          pos.setZ(i, vz * ripple);
        }
        pattyGeo.computeVertexNormals();
        piece.add(new THREE.Mesh(pattyGeo, fritterMat));

        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          const r = 0.15 + (k % 2) * 0.16;
          const kern = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), kernelMat);
          kern.position.set(Math.cos(a) * r, 0.075, Math.sin(a) * r);
          piece.add(kern);
        }
        for (let s = 0; s < 4; s++) {
          const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.03), scallionMat);
          leaf.position.set((s - 1.5) * 0.14, 0.08, (s % 2 - 0.5) * 0.18);
          leaf.rotation.y = s * 0.9;
          piece.add(leaf);
        }
        piece.position.set(x, y, z);
        piece.rotation.z = rot;
        addInspectable(
          piece,
          `Bakwan Jagung Renyah ${idx + 1}`,
          'Hasil teknik deep frying berwarna kuning keemasan, renyah di luar dan manis jagung di dalam.',
          [x * 0.4, 0.2 + idx * 0.12, z * 0.4]
        );
      });
      break;
    }

    // 20. GETUK LINDRI
    case 'getuk_lindri': {
      const leafMat = new THREE.MeshStandardMaterial({
        map: createBananaLeafTexture(maxAnisotropy),
        roughness: 0.55,
        side: THREE.DoubleSide,
      });
      const leafBase = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.04, 32), leafMat);
      leafBase.position.y = 0.02;
      addInspectable(leafBase, 'Alas Daun Pisang Bersih', 'Memberi aroma alami serta tampilan kuliner tradisional yang higienis.', [0, -0.1, 0]);

      const colors = [0x16a34a, 0xeab308, 0xec4899];
      const names = ['Lapis Hijau Pandan', 'Lapis Kuning', 'Lapis Merah Muda'];
      for (let i = 0; i < 3; i++) {
        const block = new THREE.Group();
        const mat = new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.68 });
        // Ribbed noodles bundle look
        for (let r = -2; r <= 2; r++) {
          const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.88, 10), mat);
          strand.rotation.z = Math.PI / 2;
          strand.position.set(0, 0, r * 0.09);
          block.add(strand);
        }
        block.position.set((i - 1) * 0.12, 0.12 + i * 0.11, (i - 1) * 0.1);
        block.rotation.y = i * 0.12;
        addInspectable(
          block,
          `Getuk Lindri ${names[i]}`,
          'Singkong kukus yang dihaluskan hangat lalu dicetak berulir.',
          [(i - 1) * 0.25, 0.15 + i * 0.15, 0]
        );
      }

      // Steamed grated coconut topping
      const coconutGroup = new THREE.Group();
      const cocoMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.85 });
      for (let c = 0; c < 18; c++) {
        const flake = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 0.03), cocoMat);
        flake.position.set(((c * 29) % 7 - 3) * 0.1, 0.41 + (c % 2) * 0.02, ((c * 17) % 5 - 2) * 0.08);
        flake.rotation.y = c * 0.8;
        coconutGroup.add(flake);
      }
      addInspectable(coconutGroup, 'Taburan Kelapa Parut Kukus', 'Dikukus bersama garam dan daun pandan agar gurih serta tidak cepat basi.', [0, 0.55, 0]);
      break;
    }

    // 21. TEMPE
    case 'tempe': {
      const boardMat = new THREE.MeshStandardMaterial({ map: createWoodTexture(maxAnisotropy), roughness: 0.78 });
      const tempeMat = new THREE.MeshStandardMaterial({ map: createTempeTexture(maxAnisotropy), roughness: 0.82 });

      const board = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 1.3), boardMat);
      board.position.y = 0.05;
      addInspectable(board, 'Talenan Kayu Bersih', 'Alas terpisah khusus untuk memotong bahan olahan nabati.', [0, -0.1, 0]);

      const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 0.72), tempeMat);
      mainBlock.position.set(-0.28, 0.28, 0);
      addInspectable(mainBlock, 'Balok Tempe Kedelai', 'Hasil fermentasi kedelai dengan Rhizopus oligosporus yang kaya protein mudah cerna.', [-0.25, 0.2, 0]);

      for (let s = 0; s < 2; s++) {
        const slice = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.35, 0.7), tempeMat);
        slice.position.set(0.38 + s * 0.22, 0.275, 0.05 * s);
        slice.rotation.z = -0.18 - s * 0.12;
        addInspectable(slice, `Irisan Tempe ${s + 1}`, 'Tampak biji kedelai terikat padat oleh benang miselium putih bersih.', [0.35 + s * 0.15, 0.18, 0.1]);
      }
      break;
    }

    // 22. SARI KACANG HIJAU JAHE
    case 'sari_kacang_hijau': {
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xf0fdf4,
        roughness: 0.08,
        transparent: true,
        opacity: 0.42,
        clearcoat: 1.0,
      });
      const liquidMat = new THREE.MeshPhysicalMaterial({
        color: 0x7c9a5e,
        roughness: 0.22,
        clearcoat: 0.45,
      });

      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.38, 1.48, 32, 1, true), glassMat);
      glass.position.y = 0.74;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.09, 32), glassMat);
      base.position.y = 0.045;
      const glassGroup = new THREE.Group();
      glassGroup.add(glass, base);
      addInspectable(glassGroup, 'Gelas Saji Higienis', 'Wadah bening bersih memperlihatkan tekstur minuman yang lembut tanpa endapan kasar.', [0, -0.1, 0]);

      const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.35, 1.12, 28), liquidMat);
      liquid.position.y = 0.65;
      addInspectable(liquid, 'Sari Kacang Hijau Tersaring', 'Hasil perebusan (boiling), penghalusan, dan penyaringan kacang hijau + gula merah.', [0, 0.3, 0]);

      const garnish = new THREE.Group();
      const pandan = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 1.35, 0.025),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55 })
      );
      pandan.position.set(0.18, 0.92, 0.05);
      pandan.rotation.z = -0.22;
      const ginger = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.14, 0.22, 6, 12),
        new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.72 })
      );
      ginger.rotation.z = Math.PI / 2;
      ginger.position.set(0.68, 0.14, 0.36);
      garnish.add(pandan, ginger);
      addInspectable(garnish, 'Daun Pandan & Rimpang Jahe', 'Menghilangkan bau langu serta memberi aroma wangi dan efek hangat.', [0.35, 0.2, 0.2]);
      break;
    }

    default: {
      const fallbackGroup = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.3, 24), new THREE.MeshStandardMaterial({ color: 0x15803d }));
      base.position.y = 0.15;
      fallbackGroup.add(base);
      addInspectable(fallbackGroup, 'Model Pangan', 'Objek pembelajaran Prakarya.', [0, 0, 0]);
    }
  }

  return { group: root, animatedParts, inspectableParts };
}
