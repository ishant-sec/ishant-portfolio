import * as THREE from 'three';

const ROOM_VIEWS = {
  overview: { pos: [7.5, 4.8, 8.2], target: [0, 1.5, 0] },
  cyberhunter: { pos: [2.2, 2.5, 2.0], target: [-2.4, 1.8, -3.2] },
  games: { pos: [1.5, 2.6, 1.2], target: [2.4, 2.2, -3.4] },
  web: { pos: [-1.2, 2.8, 2.8], target: [-4.2, 2.2, -1.2] },
  about: { pos: [-2.0, 2.4, 3.6], target: [0.5, 1.4, 0.8] },
};

export function initStudioScene(canvas) {
  if (!canvas) return null;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f172a);

  const camera = new THREE.PerspectiveCamera(48, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(...ROOM_VIEWS.overview.pos);

  // Lights (Day vs Night interpolation)
  const ambient = new THREE.AmbientLight(0xfde68a, 0.45);
  scene.add(ambient);

  const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.2);
  sunLight.position.set(6, 9, 6);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  scene.add(sunLight);

  const lampLight = new THREE.PointLight(0xf97316, 2.2, 12);
  lampLight.position.set(-2.0, 2.6, -2.8);
  scene.add(lampLight);

  // Room Geometry
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.2, 9),
    new THREE.MeshStandardMaterial({ color: 0x785032, roughness: 0.75 })
  );
  floor.position.y = -0.1;
  floor.receiveShadow = true;
  scene.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.85 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 5.5, 0.25), wallMat);
  backWall.position.set(0, 2.75, -4.4);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 5.5, 9), wallMat);
  leftWall.position.set(-4.9, 2.75, 0);
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  // Golden-Hour Window on Back Wall
  const windowFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 2.2, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a })
  );
  windowFrame.position.set(0.2, 2.8, -4.25);
  scene.add(windowFrame);

  const windowGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 1.9),
    new THREE.MeshBasicMaterial({ color: 0xfb923c })
  );
  windowGlow.position.set(0.2, 2.8, -4.18);
  scene.add(windowGlow);

  // Desk + Glowing Monitor (CyberHunter station)
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x926239, roughness: 0.6 });
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 1.4), woodMat);
  deskTop.position.set(-2.4, 1.15, -3.3);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  scene.add(deskTop);

  const legGeo = new THREE.BoxGeometry(0.12, 1.15, 0.12);
  for (const lx of [-3.9, -0.9]) {
    for (const lz of [-3.85, -2.75]) {
      const leg = new THREE.Mesh(legGeo, new THREE.MeshStandardMaterial({ color: 0x1e293b }));
      leg.position.set(lx, 0.57, lz);
      leg.castShadow = true;
      scene.add(leg);
    }
  }

  // Monitor
  const monitor = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.9, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x0284c7, emissiveIntensity: 0.45 })
  );
  monitor.position.set(-2.4, 1.85, -3.55);
  monitor.castShadow = true;
  scene.add(monitor);

  // Red Hardcover Book on Desk
  const book = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.1, 0.75),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 })
  );
  book.position.set(-1.3, 1.27, -3.1);
  book.rotation.y = 0.25;
  book.castShadow = true;
  scene.add(book);

  // Desk Lamp
  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.35, 12),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.5 })
  );
  lampShade.position.set(-3.4, 1.85, -3.4);
  scene.add(lampShade);

  // Trophy / Awards Shelf (Right Back Wall)
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.6), woodMat);
  shelf.position.set(2.6, 2.1, -3.95);
  shelf.castShadow = true;
  scene.add(shelf);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 });
  for (let i = 0; i < 3; i++) {
    const trophy = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.42, 12), goldMat);
    trophy.position.set(1.8 + i * 0.75, 2.38, -3.95);
    trophy.castShadow = true;
    scene.add(trophy);
  }

  // Tall Bookshelf on Left Wall
  const shelfFrame = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.8, 2.2), woodMat);
  shelfFrame.position.set(-4.4, 1.9, -1.2);
  shelfFrame.castShadow = true;
  scene.add(shelfFrame);

  const bookColors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0x06b6d4];
  for (let row = 0; row < 3; row++) {
    for (let b = 0; b < 5; b++) {
      const bk = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.55, 0.18),
        new THREE.MeshStandardMaterial({ color: bookColors[(row + b) % bookColors.length] })
      );
      bk.position.set(-4.2, 0.8 + row * 1.0, -1.8 + b * 0.28);
      scene.add(bk);
    }
  }

  // Lounge Rug + Coffee Table + Armchair
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.03, 2.6),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.9 })
  );
  rug.position.set(1.0, 0.02, 0.8);
  rug.receiveShadow = true;
  scene.add(rug);

  const table = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.1, 20), woodMat);
  table.position.set(1.0, 0.65, 0.8);
  table.castShadow = true;
  scene.add(table);

  const chair = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.85, 1.0),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 })
  );
  chair.position.set(2.5, 0.43, 0.8);
  chair.castShadow = true;
  scene.add(chair);

  let desiredPos = new THREE.Vector3(...ROOM_VIEWS.overview.pos);
  let desiredTarget = new THREE.Vector3(...ROOM_VIEWS.overview.target);
  const currentTarget = new THREE.Vector3(...ROOM_VIEWS.overview.target);
  let isDaylight = true;

  function setView(viewKey) {
    const v = ROOM_VIEWS[viewKey] || ROOM_VIEWS.overview;
    desiredPos.set(...v.pos);
    desiredTarget.set(...v.target);
  }

  function toggleDaylight() {
    isDaylight = !isDaylight;
    return isDaylight;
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

  function animate() {
    requestAnimationFrame(animate);
    camera.position.lerp(desiredPos, 0.06);
    currentTarget.lerp(desiredTarget, 0.06);
    camera.lookAt(currentTarget);

    // Smooth day/night lighting
    const targetSun = isDaylight ? 1.5 : 0.25;
    const targetLamp = isDaylight ? 0.8 : 3.2;
    sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, targetSun, 0.05);
    lampLight.intensity = THREE.MathUtils.lerp(lampLight.intensity, targetLamp, 0.05);
    ambient.intensity = THREE.MathUtils.lerp(ambient.intensity, isDaylight ? 0.65 : 0.25, 0.05);
    windowGlow.material.color.lerp(new THREE.Color(isDaylight ? 0xfef08a : 0xf97316), 0.05);

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  return { setView, toggleDaylight };
}

// Note: Raycasting helper attached via initStudioScene return if needed
