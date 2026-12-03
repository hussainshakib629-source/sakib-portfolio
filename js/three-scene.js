/**
 * Minimalist Sage Green & Ivory Three.js 3D Hero Stage
 * ---------------------------------------------------------------------------
 * - Tasteful architectural glass planes & gentle organic floating geometry
 * - Pointer parallax + scroll depth modulation
 * - IntersectionObserver pauses rendering when offscreen
 * - Visibilitychange pauses rendering when tab is backgrounded
 * - Scales pixel ratio & mesh count down on low-powered / Android devices
 * - Respects prefers-reduced-motion (renders single crisp static frame)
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
    return null; // Graceful static fallback when offline/blocked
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
    return null; // WebGL unavailable
  }

  const maxDpr = isLowPower ? 1.25 : 1.75;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  // Soft studio lighting matching Ivory & Sage
  const ambientLight = new THREE.AmbientLight(0xf8faf6, 1.45);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xdce8dc, 1.35);
  keyLight.position.set(4, 5, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x526d59, 0.65);
  rimLight.position.set(-5, -3, 3);
  scene.add(rimLight);

  const group = new THREE.Group();
  scene.add(group);

  // Layered translucent sage architectural glass planes (subtle editorial depth)
  const planeMat1 = new THREE.MeshPhysicalMaterial({
    color: 0xdce8dc,
    transparent: true,
    opacity: 0.42,
    roughness: 0.35,
    metalness: 0.02,
    side: THREE.DoubleSide
  });
  const planeMat2 = new THREE.MeshPhysicalMaterial({
    color: 0x91aa91,
    transparent: true,
    opacity: 0.22,
    roughness: 0.45,
    metalness: 0.04,
    side: THREE.DoubleSide
  });

  const frameA = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.4), planeMat1);
  frameA.position.set(3.2, 0.3, -1.6);
  frameA.rotation.set(0.08, -0.24, -0.06);
  group.add(frameA);

  const frameB = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.2), planeMat2);
  frameB.position.set(4.1, -0.7, -2.6);
  frameB.rotation.set(-0.06, -0.18, 0.08);
  group.add(frameB);

  // Minimalist sculpted sage torus ring + smooth icosahedron accents
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x526d59,
    transparent: true,
    opacity: 0.18,
    roughness: 0.35,
    metalness: 0.15
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.035, 16, 64), ringMat);
  ring.position.set(-3.4, 1.65, -2.2);
  ring.rotation.set(0.55, 0.4, 0.2);
  group.add(ring);

  const orbMat = new THREE.MeshStandardMaterial({
    color: 0x91aa91,
    transparent: true,
    opacity: 0.24,
    roughness: 0.4,
    metalness: 0.08
  });
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), orbMat);
  orb.position.set(1.3, 2.35, -2.0);
  group.add(orb);

  // Subtle ambient botanical dust particles (low count on mobile)
  const particleCount = isLowPower ? 28 : 55;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 5 - 1.5;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x526d59,
    size: isLowPower ? 0.055 : 0.048,
    transparent: true,
    opacity: 0.28
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  group.add(particles);

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const width = parent.clientWidth || window.innerWidth;
    const height = parent.clientHeight || 560;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }
  resize();

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const onPointerMove = (e) => {
    if (reducedMotion) return;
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
    { threshold: 0.05 }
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

    const elapsed = clock.getElapsedTime();
    pointer.x += (pointer.targetX - pointer.x) * 0.045;
    pointer.y += (pointer.targetY - pointer.y) * 0.045;

    const scrollFactor = Math.min(window.scrollY / 900, 1);

    group.rotation.y = pointer.x * 0.14;
    group.rotation.x = -pointer.y * 0.09 + scrollFactor * 0.14;
    group.position.y = -scrollFactor * 0.7;

    frameA.position.y = 0.3 + Math.sin(elapsed * 0.7) * 0.14;
    frameB.position.y = -0.7 + Math.cos(elapsed * 0.6) * 0.12;
    ring.rotation.z = 0.2 + elapsed * 0.08;
    orb.rotation.y = elapsed * 0.18;
    orb.position.y = 2.35 + Math.sin(elapsed * 0.85) * 0.16;
    particles.rotation.y = elapsed * 0.025;

    renderer.render(scene, camera);
    if (!reducedMotion) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  // Initial render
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
