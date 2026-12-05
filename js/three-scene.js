/**
 * Cinematic Deep Teal, Copper & Champagne Three.js 3D Hero Stage
 * ---------------------------------------------------------------------------
 * - Architectural translucent teal & copper depth planes + sculpted metallic ring
 * - Smooth pointer parallax + scroll camera dolly
 * - Automatically pauses via IntersectionObserver & visibilitychange
 * - Scales down geometry & pixel ratio on mobile / low-power Android devices
 * - Respects prefers-reduced-motion (renders crisp static frame)
 */

export async function initHeroThreeScene(canvas) {
  if (!canvas) return null;

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const isLowPower =
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
    window.innerWidth < 768;

  let THREE;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
  } catch {
    return null;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isLowPower,
      powerPreference: isLowPower ? 'low-power' : 'high-performance'
    });
  } catch {
    return null;
  }

  const maxDpr = isLowPower ? 1.2 : 1.75;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 11);

  // Cinematic 3-point lighting (Warm Champagne key + Deep Teal fill + Copper rim)
  const ambientLight = new THREE.AmbientLight(0xd6c5a7, 0.85);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xf0ede4, 1.4);
  keyLight.position.set(5, 6, 7);
  scene.add(keyLight);

  const copperLight = new THREE.PointLight(0xb88d63, 2.2, 18);
  copperLight.position.set(-4, -2, 4);
  scene.add(copperLight);

  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  // 1. Architectural Forest-Teal & Muted-Teal Depth Panels
  const panelMatA = new THREE.MeshPhysicalMaterial({
    color: 0x285653,
    transparent: true,
    opacity: 0.45,
    roughness: 0.3,
    metalness: 0.15,
    side: THREE.DoubleSide
  });
  const panelMatB = new THREE.MeshPhysicalMaterial({
    color: 0x47736c,
    transparent: true,
    opacity: 0.28,
    roughness: 0.4,
    metalness: 0.1,
    side: THREE.DoubleSide
  });

  const panelA = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 5.2), panelMatA);
  panelA.position.set(3.15, 0.25, -2.2);
  panelA.rotation.set(0.08, -0.32, -0.05);
  stageGroup.add(panelA);

  const panelB = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.8), panelMatB);
  panelB.position.set(4.35, -0.75, -3.4);
  panelB.rotation.set(-0.06, -0.22, 0.08);
  stageGroup.add(panelB);

  // 2. Sculpted Warm Copper Architectural Dual Rings & 3D Geometric Accents
  const copperRingMat = new THREE.MeshStandardMaterial({
    color: 0xb88d63,
    transparent: true,
    opacity: 0.48,
    roughness: 0.24,
    metalness: 0.72
  });
  const copperRing = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.032, 16, 72), copperRingMat);
  copperRing.position.set(2.85, 0.1, -3.1);
  copperRing.rotation.set(0.6, 0.45, 0.15);
  stageGroup.add(copperRing);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.02, 14, 64),
    new THREE.MeshStandardMaterial({
      color: 0xd6c5a7,
      transparent: true,
      opacity: 0.34,
      roughness: 0.3,
      metalness: 0.6
    })
  );
  innerRing.position.set(2.85, 0.1, -2.5);
  innerRing.rotation.set(-0.4, 0.65, 0.2);
  stageGroup.add(innerRing);

  const leftPrismMat = new THREE.MeshStandardMaterial({
    color: 0xd6c5a7,
    wireframe: true,
    transparent: true,
    opacity: 0.2
  });
  const leftPrism = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 0), leftPrismMat);
  leftPrism.position.set(-4.1, 1.85, -2.8);
  stageGroup.add(leftPrism);

  const floatingCube = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.95, 0.95),
    new THREE.MeshPhysicalMaterial({
      color: 0x47736c,
      transparent: true,
      opacity: 0.32,
      roughness: 0.25,
      metalness: 0.25
    })
  );
  floatingCube.position.set(-3.2, -1.75, -2.4);
  stageGroup.add(floatingCube);

  // 3. Subtle Champagne Bokeh Dust Particles
  const particleCount = isLowPower ? 32 : 68;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1.5;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xd6c5a7,
    size: isLowPower ? 0.055 : 0.045,
    transparent: true,
    opacity: 0.42
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  stageGroup.add(particles);

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const width = parent.clientWidth || window.innerWidth;
    const height = parent.clientHeight || 620;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }
  resize();

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const onPointerMove = (e) => {
    if (reducedMotion || isLowPower) return;
    pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', resize, { passive: true });

  let isVisible = true;
  let rafId = null;
  const clock = new THREE.Clock();

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = Boolean(entries[0]?.isIntersecting);
      if (isVisible && !reducedMotion && !document.hidden && !rafId) {
        clock.getDelta();
        rafId = requestAnimationFrame(renderFrame);
      }
    },
    { threshold: 0.04 }
  );
  observer.observe(canvas);

  const onVisibilityChange = () => {
    if (!document.hidden && isVisible && !reducedMotion && !rafId) {
      clock.getDelta();
      rafId = requestAnimationFrame(renderFrame);
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  function renderFrame() {
    rafId = null;
    if (!isVisible || document.hidden) return;

    const t = clock.getElapsedTime();
    pointer.x += (pointer.targetX - pointer.x) * 0.05;
    pointer.y += (pointer.targetY - pointer.y) * 0.05;

    const scrollProgress = Math.min(window.scrollY / 900, 1);

    stageGroup.rotation.y = pointer.x * 0.16;
    stageGroup.rotation.x = -pointer.y * 0.1 + scrollProgress * 0.15;
    camera.position.z = 11 - scrollProgress * 1.1;

    panelA.position.y = 0.25 + Math.sin(t * 0.65) * 0.15;
    panelB.position.y = -0.75 + Math.cos(t * 0.55) * 0.12;
    copperRing.rotation.z = 0.15 + t * 0.09;
    copperRing.rotation.y = 0.45 + Math.sin(t * 0.4) * 0.12;
    innerRing.rotation.z = -t * 0.11;
    innerRing.rotation.x = -0.4 + Math.cos(t * 0.45) * 0.12;
    leftPrism.rotation.x = t * 0.14;
    leftPrism.rotation.y = t * 0.2;
    floatingCube.rotation.x = t * 0.16;
    floatingCube.rotation.y = -t * 0.18;
    floatingCube.position.y = -1.75 + Math.sin(t * 0.7) * 0.18;
    particles.rotation.y = t * 0.025;

    renderer.render(scene, camera);
    if (!reducedMotion) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  renderer.render(scene, camera);
  if (!reducedMotion) {
    rafId = requestAnimationFrame(renderFrame);
  }

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    observer.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    renderer.dispose();
  };
}
