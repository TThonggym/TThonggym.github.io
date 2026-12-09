import * as THREE from '/vendor/three/three.module.min.js';
import { GLTFLoader } from '/vendor/three/GLTFLoader.js';
import { OrbitControls } from '/vendor/three/OrbitControls.js';

const MODEL_URL = '/media/anatomy3d/muscles.glb';
const TENDON_IDS = new Set(['epicranial-aponeurosis', 'linea-alba', 'calcaneal-tendon']);

const MESH_VI_LABELS = {
  'pectoralis-major': 'Cơ ngực lớn (Pectoralis major)',
  'pectoralis-minor': 'Cơ ngực bé (Pectoralis minor)',
  'serratus-anterior': 'Cơ răng cưa trước (Serratus anterior)',
  'deltoid': 'Cơ delta vai (Deltoid)',
  'supraspinatus': 'Cơ trên gai (Supraspinatus)',
  'infraspinatus': 'Cơ dưới gai (Infraspinatus)',
  'teres-minor': 'Cơ tròn bé (Teres minor)',
  'teres-major': 'Cơ tròn lớn (Teres major)',
  'latissimus-dorsi': 'Cơ lưng rộng / Xô (Latissimus dorsi)',
  'trapezius': 'Cơ thang (Trapezius)',
  'rhomboid-major': 'Cơ thoi lớn (Rhomboid major)',
  'rhomboid-minor': 'Cơ thoi bé (Rhomboid minor)',
  'iliocostalis': 'Cơ chậu sườn (Iliocostalis)',
  'longissimus': 'Cơ dài lưng (Longissimus)',
  'spinalis': 'Cơ gai sống (Spinalis)',
  'biceps-brachii': 'Cơ nhị đầu cánh tay (Biceps brachii)',
  'brachialis': 'Cơ cánh tay (Brachialis)',
  'coracobrachialis': 'Cơ quạ cánh tay (Coracobrachialis)',
  'brachioradialis': 'Cơ cánh tay quay (Brachioradialis)',
  'triceps-brachii': 'Cơ tam đầu cánh tay (Triceps brachii)',
  'anconeus': 'Cơ khuỷu (Anconeus)',
  'pronator-teres': 'Cơ sấp tròn (Pronator teres)',
  'flexor-carpi-radialis': 'Cơ gấp cổ tay quay (Flexor carpi radialis)',
  'extensor-carpi-ulnaris': 'Cơ duỗi cổ tay trụ (Extensor carpi ulnaris)',
  'rectus-abdominis': 'Cơ thẳng bụng / 6 múi (Rectus abdominis)',
  'pyramidalis': 'Cơ tháp bụng (Pyramidalis)',
  'external-oblique': 'Cơ chéo bụng ngoài (External oblique)',
  'internal-oblique': 'Cơ chéo bụng trong (Internal oblique)',
  'transversus-abdominis': 'Cơ ngang bụng (Transversus abdominis)',
  'quadratus-lumborum': 'Cơ vuông thắt lưng (Quadratus lumborum)',
  'iliacus': 'Cơ chậu (Iliacus)',
  'psoas-major': 'Cơ thắt lưng lớn (Psoas major)',
  'gluteus-maximus': 'Cơ mông lớn (Gluteus maximus)',
  'gluteus-medius': 'Cơ mông nhỡ (Gluteus medius)',
  'gluteus-minimus': 'Cơ mông bé (Gluteus minimus)',
  'rectus-femoris': 'Cơ thẳng đùi (Rectus femoris)',
  'vastus-lateralis': 'Cơ rộng ngoài đùi (Vastus lateralis)',
  'vastus-medialis': 'Cơ rộng trong đùi (Vastus medialis)',
  'vastus-intermedius': 'Cơ rộng giữa đùi (Vastus intermedius)',
  'sartorius': 'Cơ may (Sartorius)',
  'adductor-magnus': 'Cơ khép lớn (Adductor magnus)',
  'adductor-longus': 'Cơ khép dài (Adductor longus)',
  'gracilis': 'Cơ thon (Gracilis)',
  'biceps-femoris': 'Cơ nhị đầu đùi sau (Biceps femoris)',
  'semitendinosus': 'Cơ bán gân đùi sau (Semitendinosus)',
  'semimembranosus': 'Cơ bán màng đùi sau (Semimembranosus)',
  'gastrocnemius': 'Cơ sinh đôi bắp chân (Gastrocnemius)',
  'soleus': 'Cơ dép bắp chân (Soleus)',
  'tibialis-anterior': 'Cơ chày trước (Tibialis anterior)',
  'tibialis-posterior': 'Cơ chày sau (Tibialis posterior)',
  'fibularis-longus': 'Cơ mác dài (Fibularis longus)',
  'calcaneal-tendon': 'Gân gót Achilles (Calcaneal tendon)',
  'linea-alba': 'Đường trắng giữa bụng (Linea alba)',
  'sternocleidomastoid': 'Cơ ức đòn chũm (Sternocleidomastoid)',
};

const VIEW_DIRECTIONS = {
  anterior: new THREE.Vector3(0, 0.06, 1).normalize(),
  posterior: new THREE.Vector3(0, 0.06, -1).normalize(),
  'front-lateral': new THREE.Vector3(0.56, 0.09, 0.82).normalize(),
  'rear-lateral': new THREE.Vector3(0.56, 0.09, -0.82).normalize(),
  lateral: new THREE.Vector3(1, 0.06, 0.14).normalize(),
};

let cachedBasePromise = null;

function formatMeshName(id) {
  if (MESH_VI_LABELS[id]) return MESH_VI_LABELS[id];
  return id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function sampleMeshPoints(mesh, stride = 12) {
  const pos = mesh.geometry?.getAttribute('position');
  if (!pos) return [];
  const pts = [];
  for (let i = 0; i < pos.count; i += stride) {
    pts.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld));
  }
  return pts;
}

function loadBaseModel() {
  if (cachedBasePromise) return cachedBasePromise;
  cachedBasePromise = (async () => {
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(MODEL_URL);
    const root = gltf.scene;
    root.updateMatrixWorld(true);

    const meshPoints = new Map();
    const allPoints = [];
    root.traverse((obj) => {
      if (!obj.isMesh) return;
      const id = obj.userData?.structureId || obj.name;
      const pts = sampleMeshPoints(obj, 12);
      if (pts.length > 0) {
        meshPoints.set(id, pts);
        for (let i = 0; i < pts.length; i += 2) allPoints.push(pts[i]);
      }
    });

    const box = new THREE.Box3().setFromObject(root);
    const radius = box.getSize(new THREE.Vector3()).length() / 2 || 2;
    return { root, meshPoints, allPoints, radius };
  })().catch((err) => {
    cachedBasePromise = null;
    throw err;
  });
  return cachedBasePromise;
}

function framingCenter(points) {
  return new THREE.Box3().setFromPoints(points).getCenter(new THREE.Vector3());
}

function fitDistance(points, center, direction, fovDeg, aspect, fill = 0.62) {
  const forward = direction.clone().normalize();
  const right = new THREE.Vector3(0, 1, 0).cross(forward);
  if (right.lengthSq() < 1e-8) right.set(1, 0, 0);
  right.normalize();
  const up = forward.clone().cross(right).normalize();
  const tanV = Math.tan((fovDeg * Math.PI) / 360) * fill;
  const tanH = tanV * Math.max(0.5, aspect);
  const offset = new THREE.Vector3();
  let distance = 0;
  for (const pt of points) {
    offset.subVectors(pt, center);
    distance = Math.max(
      distance,
      offset.dot(forward) + Math.max(Math.abs(offset.dot(right)) / tanH, Math.abs(offset.dot(up)) / tanV),
    );
  }
  return distance;
}

function smoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function cycleEnvelope(u) {
  if (u < 0.42) return { t: smoothstep(u / 0.42), stage: 0 };
  if (u < 0.58) return { t: 1, stage: 1 };
  if (u < 0.88) return { t: 1 - smoothstep((u - 0.58) / 0.30), stage: 2 };
  return { t: 0, stage: 2 };
}

/**
 * Mounts the Interactive 3D Écorché Muscle Viewer (muscles.glb) + optional 3D Posture Plate switcher.
 */
export function mountMotionPlayer(containerEl, exercise) {
  const canvas = containerEl.querySelector('#motion-canvas');
  const plateImg = containerEl.querySelector('#anatomy3d-plate-img');
  const loadingEl = containerEl.querySelector('#anatomy3d-loading');
  const badgeEl = containerEl.querySelector('#motion-phase-badge');
  const cueEl = containerEl.querySelector('#motion-cue-text');
  const pickedEl = containerEl.querySelector('#anatomy3d-picked-label');

  const btnPlay = containerEl.querySelector('#btn-motion-play');
  const btnSpeed = containerEl.querySelector('#btn-motion-speed');
  const btnXray = containerEl.querySelector('#btn-3d-xray');
  const btnModeModel = containerEl.querySelector('#btn-3d-mode-model');
  const btnModePlate = containerEl.querySelector('#btn-3d-mode-plate');
  const camButtons = Array.from(containerEl.querySelectorAll('[data-cam-view]'));

  const anatomy = exercise.anatomy3d || {
    archetype: 'bench_press',
    isometric: false,
    plate: null,
    cameraView: 'front-lateral',
    primaryMeshIds: ['pectoralis-major'],
    secondaryMeshIds: ['deltoid', 'triceps-brachii'],
    phases: [
      'Pha hạ kiểm soát kéo giãn sợi cơ chính.',
      'Giữ ổn định khớp và bả vai ở điểm cuối biên độ.',
      'Pha phát lực siết mạnh cơ mục tiêu.',
    ],
    muscles: [],
  };

  const primarySet = new Set(anatomy.primaryMeshIds || []);
  const secondarySet = new Set(anatomy.secondaryMeshIds || []);
  const cues = anatomy.phases || [];

  let disposed = false;
  let playing = true;
  let speed = 1;
  let xray = false;
  let mode = 'model';
  let progress = 0;
  let lastTs = performance.now();
  let lastStage = -1;
  let rafId = 0;

  let renderer = null;
  let scene = null;
  let camera = null;
  let controls = null;
  let resizeObserver = null;
  let modelClone = null;
  let baseData = null;
  let activeViewKey = anatomy.cameraView || 'front-lateral';
  const mountMaterials = [];
  const primaryMats = [];
  const secondaryMats = [];
  const passiveMats = [];

  const setPickedText = (text) => {
    if (pickedEl) pickedEl.textContent = text;
  };

  const applyViewMode = (nextMode) => {
    if (nextMode === 'plate' && !anatomy.plate) return;
    mode = nextMode;
    if (btnModeModel) btnModeModel.classList.toggle('active', mode === 'model');
    if (btnModePlate) btnModePlate.classList.toggle('active', mode === 'plate');
    if (canvas) canvas.hidden = mode !== 'model';
    if (plateImg) plateImg.hidden = mode !== 'plate';
    if (loadingEl && mode === 'plate') loadingEl.hidden = true;
    for (const b of camButtons) b.disabled = mode !== 'model';
    if (btnXray) btnXray.disabled = mode !== 'model';
  };

  const applyMaterialsState = () => {
    for (const { mat, isTendon } of passiveMats) {
      if (xray) {
        mat.color.set(isTendon ? '#e2e8f0' : '#7b8798');
        mat.transparent = true;
        mat.opacity = isTendon ? 0.28 : 0.20;
        mat.depthWrite = false;
      } else {
        mat.color.set(isTendon ? '#eef2f7' : '#a3aab6');
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
      }
      mat.needsUpdate = true;
    }
  };

  const frameCamera = (viewKey) => {
    if (!camera || !controls || !baseData || !canvas) return;
    const isReset = viewKey === 'reset';
    const targetView = isReset ? (anatomy.cameraView || 'front-lateral') : viewKey;
    activeViewKey = targetView;

    const dir = VIEW_DIRECTIONS[targetView] || VIEW_DIRECTIONS['front-lateral'];
    const aspect = (canvas.clientWidth || 520) / Math.max(1, canvas.clientHeight || 320);

    const focusPoints = [];
    for (const id of [...primarySet, ...secondarySet]) {
      const pts = baseData.meshPoints.get(id);
      if (pts) focusPoints.push(...pts);
    }

    const bodyCenter = framingCenter(baseData.allPoints);
    const fullDist = fitDistance(baseData.allPoints, bodyCenter, dir, camera.fov, aspect, 0.80);

    const pts = focusPoints.length > 0 ? focusPoints : baseData.allPoints;
    const target = framingCenter(pts);
    const regionDist = fitDistance(pts, target, dir, camera.fov, aspect, 0.56);
    const dist = (targetView === 'anterior' || targetView === 'posterior') && focusPoints.length === 0
      ? fullDist
      : Math.max(regionDist, fullDist * 0.44);

    controls.reset();
    controls.target.copy(target);
    camera.position.copy(dir).multiplyScalar(dist).add(target);
    camera.lookAt(target);
    controls.update();

    for (const b of camButtons) {
      b.classList.toggle('active', b.dataset.camView === targetView);
    }
  };

  const onPlayClick = () => {
    playing = !playing;
    if (btnPlay) btnPlay.textContent = playing ? 'Tạm dừng' : 'Phát tiếp';
  };
  const onSpeedClick = () => {
    speed = speed === 1 ? 0.5 : (speed === 0.5 ? 1.5 : 1);
    if (btnSpeed) btnSpeed.textContent = speed === 0.5 ? '0.5x (Soi form)' : `${speed}x`;
  };
  const onXrayClick = () => {
    xray = !xray;
    if (btnXray) btnXray.classList.toggle('active', xray);
    applyMaterialsState();
  };
  const onModeModelClick = () => applyViewMode('model');
  const onModePlateClick = () => applyViewMode('plate');
  const onCamClick = (e) => {
    const view = e.currentTarget.dataset.camView;
    if (mode !== 'model') applyViewMode('model');
    frameCamera(view);
  };

  btnPlay?.addEventListener('click', onPlayClick);
  btnSpeed?.addEventListener('click', onSpeedClick);
  btnXray?.addEventListener('click', onXrayClick);
  btnModeModel?.addEventListener('click', onModeModelClick);
  btnModePlate?.addEventListener('click', onModePlateClick);
  for (const b of camButtons) b.addEventListener('click', onCamClick);

  let pointerDownPt = null;
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  const onPointerDown = (e) => {
    pointerDownPt = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e) => {
    if (!pointerDownPt || !camera || !modelClone || mode !== 'model') return;
    const moved = Math.hypot(e.clientX - pointerDownPt.x, e.clientY - pointerDownPt.y);
    pointerDownPt = null;
    if (moved > 5) return;

    const rect = canvas.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(modelClone.children, true);
    const hit = hits.find((h) => h.object.isMesh && h.object.visible);
    if (hit) {
      const id = hit.object.userData?.structureId || hit.object.name;
      setPickedText(`Đang chọn: ${formatMeshName(id)}`);
    }
  };

  const onContextLost = (e) => {
    e.preventDefault();
    if (anatomy.plate) {
      applyViewMode('plate');
      setPickedText('WebGL tạm gián đoạn — đang hiển thị Ảnh 3D tư thế');
    }
  };

  if (canvas) {
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('webglcontextlost', onContextLost);
  }

  async function init3D() {
    if (!canvas) return;
    try {
      const w = canvas.clientWidth || 520;
      const h = canvas.clientHeight || 320;
      const isMobile = window.innerWidth <= 768;
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: isMobile ? 'default' : 'high-performance',
      });
      renderer.setPixelRatio(Math.min(isMobile ? 1.5 : 2, window.devicePixelRatio || 1));
      renderer.setSize(w, h, false);
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(35, w / Math.max(1, h), 0.05, 100);

      // Attach studio three-point lighting to the camera so sculpted muscle fibres read crisply from every angle.
      scene.add(new THREE.AmbientLight(0xffffff, 0.58));
      scene.add(new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.88));
      const keyLight = new THREE.DirectionalLight(0xfffaf2, 2.35);
      keyLight.position.set(-2.8, 3.6, 5.2);
      const fillLight = new THREE.DirectionalLight(0xdbeafe, 1.05);
      fillLight.position.set(3.4, -1.0, 4.0);
      const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.25);
      rimLight.position.set(0.2, 3.6, -5.0);
      camera.add(keyLight, fillLight, rimLight);
      scene.add(camera);

      baseData = await loadBaseModel();
      if (disposed) return;

      modelClone = baseData.root.clone(true);
      modelClone.traverse((obj) => {
        if (!obj.isMesh) return;
        const id = obj.userData?.structureId || obj.name;
        const isTendon = TENDON_IDS.has(id);
        const isPrimary = primarySet.has(id);
        const isSecondary = !isPrimary && secondarySet.has(id);

        const mat = new THREE.MeshStandardMaterial({
          color: isPrimary ? '#ff3b1f' : isSecondary ? '#f59e0b' : (isTendon ? '#eef2f7' : '#a3aab6'),
          emissive: isPrimary ? '#ff2a00' : isSecondary ? '#d97706' : '#000000',
          emissiveIntensity: isPrimary ? 0.35 : isSecondary ? 0.16 : 0,
          roughness: isPrimary ? 0.33 : isTendon ? 0.34 : 0.44,
          metalness: isPrimary ? 0.10 : isTendon ? 0.04 : 0.12,
        });
        obj.material = mat;
        mountMaterials.push(mat);
        if (isPrimary) primaryMats.push(mat);
        else if (isSecondary) secondaryMats.push(mat);
        else passiveMats.push({ mat, isTendon });
      });
      scene.add(modelClone);

      controls = new OrbitControls(camera, canvas);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.enablePan = true;
      controls.screenSpacePanning = true;
      controls.minDistance = baseData.radius * 0.16;
      controls.maxDistance = baseData.radius * 4.8;
      controls.rotateSpeed = 0.72;
      controls.zoomSpeed = 0.85;

      frameCamera(activeViewKey);
      if (loadingEl) loadingEl.hidden = true;

      resizeObserver = new ResizeObserver(() => {
        if (!renderer || !camera || !canvas) return;
        const rw = canvas.clientWidth || 520;
        const rh = canvas.clientHeight || 320;
        if (rw > 0 && rh > 0) {
          camera.aspect = rw / rh;
          camera.updateProjectionMatrix();
          renderer.setSize(rw, rh, false);
        }
      });
      resizeObserver.observe(canvas.parentElement || canvas);
    } catch (err) {
      console.warn('[3D Viewer fallback]', err);
      if (loadingEl) {
        loadingEl.textContent = 'Không khởi tạo được WebGL 3D trên trình duyệt này.';
      }
      if (anatomy.plate) {
        applyViewMode('plate');
      }
    }
  }

  applyViewMode('model');
  void init3D();

  const animate = (now) => {
    if (disposed) return;
    if (document.hidden) {
      lastTs = now;
      rafId = requestAnimationFrame(animate);
      return;
    }
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    if (playing) {
      progress = (progress + (dt * speed) / 3.6) % 1;
    }

    const { t, stage } = cycleEnvelope(progress);
    const pulse = anatomy.isometric ? (0.55 + 0.45 * Math.sin(progress * Math.PI * 2)) : t;

    if (mode === 'model' && renderer && scene && camera) {
      const pInt = 0.18 + 0.56 * pulse;
      const sInt = 0.08 + 0.24 * pulse;
      for (const m of primaryMats) m.emissiveIntensity = pInt;
      for (const m of secondaryMats) m.emissiveIntensity = sInt;
      controls?.update();
      renderer.render(scene, camera);
    } else if (mode === 'plate' && plateImg) {
      plateImg.style.filter = `contrast(${(1 + 0.06 * pulse).toFixed(3)}) saturate(${(1.02 + 0.14 * pulse).toFixed(3)})`;
    }

    if (stage !== lastStage) {
      lastStage = stage;
      const stageNames = anatomy.isometric
        ? ['SIẾT TĨNH CƠ LÕI', 'GIỮ TRỤC THÂN', 'THỞ ĐỀU ỔN ĐỊNH']
        : ['PHA HẠ / GIÃN', 'GIỮ ĐIỂM ĐÁY', 'PHA PHÁT LỰC'];
      if (badgeEl) badgeEl.textContent = stageNames[stage] || stageNames[0];
      if (cueEl) cueEl.textContent = cues[stage] || cues[0] || '';
    }

    rafId = requestAnimationFrame(animate);
  };

  rafId = requestAnimationFrame(animate);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    resizeObserver?.disconnect();
    btnPlay?.removeEventListener('click', onPlayClick);
    btnSpeed?.removeEventListener('click', onSpeedClick);
    btnXray?.removeEventListener('click', onXrayClick);
    btnModeModel?.removeEventListener('click', onModeModelClick);
    btnModePlate?.removeEventListener('click', onModePlateClick);
    for (const b of camButtons) b.removeEventListener('click', onCamClick);
    if (canvas) {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
    }
    controls?.dispose();
    for (const m of mountMaterials) m.dispose();
    renderer?.dispose();
  };
}
