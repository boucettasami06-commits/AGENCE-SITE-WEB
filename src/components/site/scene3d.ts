/**
 * Scène 3D d'un site publié : des objets en relief flottent sur l'en-tête, suivent le curseur
 * et s'écartent au défilement. Formes, matières, nombre et placement dépendent de la graine du site.
 * La bibliothèque 3D n'est chargée qu'ici, après le premier affichage ; tout s'arrête hors écran.
 */
export async function mountScene(canvas: HTMLCanvasElement, o: { accent: string; seed: number }): Promise<() => void> {
  const THREE = await import("three");
  let renderer: import("three").WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch {
    // WebGL indisponible : le site reste tel quel, sans la scène.
    return () => undefined;
  }
  // Générateur reproductible : la même scène à chaque visite du même site.
  let a = (o.seed ^ 0x3d4d51cb) >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
  camera.position.z = 9;
  const accent = new THREE.Color(o.accent);
  const light = accent.clone().lerp(new THREE.Color("#ffffff"), 0.55);
  scene.add(new THREE.HemisphereLight("#ffffff", accent, 1.15));
  const key = new THREE.DirectionalLight("#ffffff", 2.4);
  key.position.set(4, 6, 8);
  scene.add(key);
  const rim = new THREE.PointLight(light, 60, 30);
  rim.position.set(-6, -2, 4);
  scene.add(rim);

  // Famille de formes du site : billes, anneaux, cristaux ou gélules.
  const family = Math.floor(r() * 4);
  const geometries = [
    [new THREE.SphereGeometry(1, 48, 32), new THREE.SphereGeometry(1, 48, 32), new THREE.TorusGeometry(0.8, 0.28, 24, 64)],
    [new THREE.TorusGeometry(0.85, 0.22, 24, 80), new THREE.TorusKnotGeometry(0.62, 0.2, 140, 20), new THREE.TorusGeometry(0.9, 0.08, 16, 80)],
    [new THREE.IcosahedronGeometry(1, 0), new THREE.OctahedronGeometry(1, 0), new THREE.DodecahedronGeometry(0.9, 0)],
    [new THREE.CapsuleGeometry(0.42, 1.1, 12, 32), new THREE.SphereGeometry(0.8, 48, 32), new THREE.CylinderGeometry(0.7, 0.7, 0.18, 64)],
  ][family];
  const faceted = family === 2;
  // Trois matières par site : la couleur du site, sa version claire, et une neutre (verre dépoli ou métal).
  const materials = [
    new THREE.MeshPhysicalMaterial({ color: accent, roughness: 0.22 + r() * 0.3, metalness: 0.15 + r() * 0.5, clearcoat: 1, clearcoatRoughness: 0.2, flatShading: faceted }),
    new THREE.MeshPhysicalMaterial({ color: light, roughness: 0.35, metalness: 0.05, clearcoat: 0.6, flatShading: faceted }),
    r() < 0.5
      ? new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.08, metalness: 0, transmission: 0.9, thickness: 1.2, ior: 1.4, transparent: true, opacity: 0.85, flatShading: faceted })
      : new THREE.MeshPhysicalMaterial({ color: "#e9e4dc", roughness: 0.18, metalness: 0.95, flatShading: faceted }),
  ];
  const wire = r() < 0.3 ? new THREE.MeshBasicMaterial({ color: light, wireframe: true, transparent: true, opacity: 0.55 }) : null;

  // Les objets se tiennent en haut à droite et dans le coin bas : le titre et les boutons restent dégagés.
  const count = 6 + Math.floor(r() * 4);
  const items = Array.from({ length: count }, (_, i) => {
    const mesh = new THREE.Mesh(geometries[i % geometries.length], wire && i % 4 === 3 ? wire : materials[i % materials.length]);
    const s = 0.26 + r() * r() * 1.05;
    mesh.scale.setScalar(s);
    const edge = 1;
    const top = i % 4 !== 3;
    const base = new THREE.Vector3(top ? 2.9 + r() * 2.6 : 4.2 + r() * 1.3, top ? 0.9 + r() * 2.2 : -3 + r() * 0.7, -3.5 + r() * 4.2);
    mesh.position.copy(base);
    mesh.rotation.set(r() * 6, r() * 6, r() * 6);
    scene.add(mesh);
    return { mesh, base, spin: new THREE.Vector3((r() - 0.5) * 0.5, (r() - 0.5) * 0.5, (r() - 0.5) * 0.3), phase: r() * 6.28, depth: 0.35 + s * 0.7, edge };
  });

  let w = 0;
  let h = 0;
  const size = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Écran étroit : la caméra recule pour que les objets restent sur les bords.
    camera.position.z = w < 768 ? 13 : 9;
    camera.updateProjectionMatrix();
  };
  size();

  let mx = 0;
  let my = 0;
  let tx = 0;
  let ty = 0;
  const move = (e: PointerEvent) => {
    tx = (e.clientX / window.innerWidth - 0.5) * 2;
    ty = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("resize", size);

  let raf = 0;
  let last = performance.now();
  let time = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const scroll = window.scrollY / Math.max(1, h);
    // Hors de l'en-tête : plus rien à dessiner.
    if (scroll > 1.05 || !w) return;
    time += dt;
    mx += (tx - mx) * 0.05;
    my += (ty - my) * 0.05;
    for (const it of items) {
      it.mesh.rotation.x += it.spin.x * dt;
      it.mesh.rotation.y += it.spin.y * dt;
      it.mesh.rotation.z += it.spin.z * dt;
      // Flottement, parallaxe au curseur (les objets proches bougent plus), et envol au défilement.
      it.mesh.position.x = it.base.x + Math.sin(time * 0.5 + it.phase) * 0.18 - mx * it.depth * 0.45 + it.edge * scroll * 2.2 * it.depth;
      it.mesh.position.y = it.base.y + Math.cos(time * 0.6 + it.phase) * 0.22 + my * it.depth * 0.6 + scroll * 5 * it.depth;
    }
    camera.rotation.y = -mx * 0.04;
    camera.rotation.x = -my * 0.03;
    renderer.render(scene, camera);
  };
  const vis = () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  document.addEventListener("visibilitychange", vis);
  raf = requestAnimationFrame(frame);
  canvas.setAttribute("data-on", "");

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("resize", size);
    document.removeEventListener("visibilitychange", vis);
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    wire?.dispose();
    renderer.dispose();
    canvas.removeAttribute("data-on");
  };
}
