/* =================================================================
   hero.js — premium constellation network for the hero background
   - sparse SQUARE tile nodes (not round dots — avoids the "pimple" look)
   - delicate lines drawn ONLY between NEARBY nodes, so it reads as an
     elegant geometric constellation instead of a dense grid
   - two-tone (purple / cyan, hint of pink) vertex colors that follow theme
   - gentle drift + slow rotation + subtle cursor parallax
   - auto-disabled for reduced-motion users
   ================================================================= */
import * as THREE from "three";

(function () {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas) return;

  // Respect users who prefer less motion.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    canvas.style.display = "none";
    return;
  }

  const scene = new THREE.Scene();
  const getSize = () => ({ w: window.innerWidth, h: window.innerHeight });
  let { w: W, h: H } = getSize();
  const camera = new THREE.PerspectiveCamera(70, W / H, 0.1, 1000);
  camera.position.z = 60;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H, false);

  // ---- Square tile sprite (crisp blocks, NOT round glowing dots) ----
  function makeSprite() {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const r = 12; // gentle corner rounding so tiles read as refined blocks
    g.beginPath();
    g.moveTo(r, 0);
    g.arcTo(64, 0, 64, 64, r);
    g.arcTo(64, 64, 0, 64, r);
    g.arcTo(0, 64, 0, 0, r);
    g.arcTo(0, 0, 64, 0, r);
    g.closePath();
    // subtle diagonal gradient gives the tile a faint glossy, 3D feel
    const grd = g.createLinearGradient(0, 0, 64, 64);
    grd.addColorStop(0.0, "rgba(255,255,255,1)");
    grd.addColorStop(1.0, "rgba(255,255,255,0.68)");
    g.fillStyle = grd;
    g.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }
  const sprite = makeSprite();

  // ---- Theme-aware two-tone palette ----
  const isDark = () => document.documentElement.getAttribute("data-theme") !== "light";
  const palette = () =>
    isDark()
      ? [new THREE.Color(0xb39bff), new THREE.Color(0x4fe3f0), new THREE.Color(0xff9ecb)]
      : [new THREE.Color(0x7c5cff), new THREE.Color(0x12b8d6), new THREE.Color(0xff8fc4)];
  const blend = () => (isDark() ? THREE.AdditiveBlending : THREE.NormalBlending);

  // ---- Sparse star field ----
  const COUNT = W < 700 ? 48 : 92;
  const SPREAD_X = 190;
  const SPREAD_Y = 118;
  const LINK_DIST = 23; // only genuinely close stars get a connecting line

  const positions = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const velocities = [];
  const connected = []; // only a fraction of nodes are wired into the web
  let pal = palette();

  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * SPREAD_X;
    positions[i * 3 + 1] = (Math.random() - 0.5) * SPREAD_Y;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
    const r = Math.random();
    const col = r < 0.62 ? pal[0] : r < 0.9 ? pal[1] : pal[2];
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
    velocities.push({
      x: (Math.random() - 0.5) * 0.018,
      y: (Math.random() - 0.5) * 0.014,
      bob: Math.random() * Math.PI * 2,
    });
    // ~52% of nodes stay UNconnected (lone tiles) so the web reads sparser
    connected.push(Math.random() < 0.48);
  }

  // ---- Star points ----
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const pMat = new THREE.PointsMaterial({
    size: 2.6,
    map: sprite,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    opacity: 0.95,
    sizeAttenuation: true,
  });

  // ---- Constellation lines (rebuilt each frame for nearby pairs only) ----
  const maxSeg = (COUNT * (COUNT - 1)) / 2;
  const lPos = new Float32Array(maxSeg * 2 * 3);
  const lCol = new Float32Array(maxSeg * 2 * 3);
  const lGeo = new THREE.BufferGeometry();
  lGeo.setAttribute("position", new THREE.BufferAttribute(lPos, 3));
  lGeo.setAttribute("color", new THREE.BufferAttribute(lCol, 3));
  const lMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });

  function applyBlending() {
    const b = blend();
    pMat.blending = b;
    lMat.blending = b;
    pMat.needsUpdate = true;
    lMat.needsUpdate = true;
  }
  applyBlending();

  const points = new THREE.Points(pGeo, pMat);
  const lines = new THREE.LineSegments(lGeo, lMat);
  const group = new THREE.Group();
  group.add(points);
  group.add(lines);
  scene.add(group);

  const lineDim = 0.65; // lines are dimmer than the stars they connect

  // ---- Mouse parallax ----
  const mouse = { x: 0, y: 0 };
  window.addEventListener("mousemove", (e) => {
    mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // ---- Animate ----
  const pos = pGeo.attributes.position.array;
  const colArr = pGeo.attributes.color.array;
  let t = 0;
  function animate() {
    t += 0.008;
    for (let i = 0; i < COUNT; i++) {
      const v = velocities[i];
      pos[i * 3] += v.x;
      pos[i * 3 + 1] += v.y + Math.sin(t + v.bob) * 0.006;
      if (pos[i * 3] > SPREAD_X / 2 || pos[i * 3] < -SPREAD_X / 2) v.x *= -1;
      if (pos[i * 3 + 1] > SPREAD_Y / 2 || pos[i * 3 + 1] < -SPREAD_Y / 2) v.y *= -1;
    }
    pGeo.attributes.position.needsUpdate = true;

    // Rebuild only the segments between nearby stars.
    let s = 0;
    const ld2 = LINK_DIST * LINK_DIST;
    for (let i = 0; i < COUNT; i++) {
      if (!connected[i]) continue; // lone tiles never draw lines
      const ix = pos[i * 3], iy = pos[i * 3 + 1], iz = pos[i * 3 + 2];
      for (let j = i + 1; j < COUNT; j++) {
        if (!connected[j]) continue; // lone tiles never draw lines
        const dx = ix - pos[j * 3];
        const dy = iy - pos[j * 3 + 1];
        const dz = iz - pos[j * 3 + 2];
        if (dx * dx + dy * dy + dz * dz < ld2) {
          const o = s * 6;
          lPos[o] = ix; lPos[o + 1] = iy; lPos[o + 2] = iz;
          lPos[o + 3] = pos[j * 3]; lPos[o + 4] = pos[j * 3 + 1]; lPos[o + 5] = pos[j * 3 + 2];
          lCol[o] = colArr[i * 3] * lineDim; lCol[o + 1] = colArr[i * 3 + 1] * lineDim; lCol[o + 2] = colArr[i * 3 + 2] * lineDim;
          lCol[o + 3] = colArr[j * 3] * lineDim; lCol[o + 4] = colArr[j * 3 + 1] * lineDim; lCol[o + 5] = colArr[j * 3 + 2] * lineDim;
          s++;
        }
      }
    }
    lGeo.setDrawRange(0, s * 2);
    lGeo.attributes.position.needsUpdate = true;
    lGeo.attributes.color.needsUpdate = true;

    group.rotation.y += 0.0003;

    camera.position.x += (mouse.x * 4 - camera.position.x) * 0.04;
    camera.position.y += (-mouse.y * 3 - camera.position.y) * 0.04;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();

  // ---- Recolor + re-blend on theme change ----
  const observer = new MutationObserver(() => {
    pal = palette();
    for (let i = 0; i < COUNT; i++) {
      const r = Math.random();
      const col = r < 0.62 ? pal[0] : r < 0.9 ? pal[1] : pal[2];
      colArr[i * 3] = col.r; colArr[i * 3 + 1] = col.g; colArr[i * 3 + 2] = col.b;
    }
    pGeo.attributes.color.needsUpdate = true;
    applyBlending();
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  // ---- Resize ----
  function resize() {
    const { w, h } = getSize();
    W = w; H = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  window.addEventListener("resize", resize);
})();
