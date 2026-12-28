import * as THREE from 'three';

export function initCosmicScene(canvas) {
  if (!canvas) return null;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, canvas.clientWidth / canvas.clientHeight, 0.1, 200);
  camera.position.set(0, 0, 14);

  // Particle Globe (1800 points) -> morphs into sweeping wave on scroll
  const count = 1800;
  const globePos = new Float32Array(count * 3);
  const wavePos = new Float32Array(count * 3);
  const currentPos = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const cCyan = new THREE.Color(0x0ea5e9);
  const cBlue = new THREE.Color(0x2563eb);
  const cGold = new THREE.Color(0xf59e0b);

  for (let i = 0; i < count; i++) {
    // Fibonacci sphere
    const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 4.2 + (Math.random() - 0.5) * 0.22;

    const gx = r * Math.sin(phi) * Math.cos(theta);
    const gy = r * Math.cos(phi);
    const gz = r * Math.sin(phi) * Math.sin(theta);

    globePos[i * 3] = gx;
    globePos[i * 3 + 1] = gy;
    globePos[i * 3 + 2] = gz;

    // Sweeping wing-like wave target
    const wx = ((i / count) - 0.5) * 22;
    const wy = Math.sin(wx * 0.45) * 2.4 + (Math.random() - 0.5) * 2.2;
    const wz = Math.cos(wx * 0.3) * 3.0 + (Math.random() - 0.5) * 2.0;

    wavePos[i * 3] = wx;
    wavePos[i * 3 + 1] = wy;
    wavePos[i * 3 + 2] = wz;

    currentPos[i * 3] = gx;
    currentPos[i * 3 + 1] = gy;
    currentPos[i * 3 + 2] = gz;

    const pick = i % 11 === 0 ? cGold : i % 2 === 0 ? cCyan : cBlue;
    colors[i * 3] = pick.r;
    colors[i * 3 + 1] = pick.g;
    colors[i * 3 + 2] = pick.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(currentPos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.095,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  // Subtle orbital ring
  const ringGeo = new THREE.RingGeometry(4.85, 4.9, 64);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.25,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2.4;
  scene.add(ring);

  let morphTarget = 0;
  let mouseX = 0;
  let mouseY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  function setScrollProgress(p) {
    // p in [0..1] for Act 1
    morphTarget = THREE.MathUtils.clamp((p - 0.12) * 2.2, 0, 1);
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w > 0 && h > 0) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  }
  window.addEventListener('resize', resize);

  let morphCurrent = 0;
  function animate(now) {
    requestAnimationFrame(animate);
    const t = now * 0.0004;

    morphCurrent = THREE.MathUtils.lerp(morphCurrent, morphTarget, 0.06);
    const posAttr = geo.getAttribute('position');
    for (let i = 0; i < count * 3; i++) {
      posAttr.array[i] = THREE.MathUtils.lerp(globePos[i], wavePos[i], morphCurrent);
    }
    posAttr.needsUpdate = true;

    const isMobile = window.innerWidth <= 900;
    const heroOffset = isMobile ? 0 : 3.6;
    const heroY = isMobile ? -2.25 : 0;
    const heroScale = isMobile ? 0.66 : 1;
    const curOffset = THREE.MathUtils.lerp(heroOffset, 0, morphCurrent);
    const curY = THREE.MathUtils.lerp(heroY, 0, morphCurrent);
    const curScale = THREE.MathUtils.lerp(heroScale, 1, morphCurrent);
    points.position.set(curOffset, curY, 0);
    ring.position.set(curOffset, curY, 0);
    points.scale.setScalar(curScale);
    ring.scale.setScalar(curScale);

    points.rotation.y = t + mouseX * 0.25;
    points.rotation.x = mouseY * 0.15;
    ring.rotation.z = t * 0.8;
    ring.material.opacity = 0.28 * (1 - morphCurrent);

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  return { setScrollProgress };
}
