/**
 * ==========================================================================
 * MEZCAL REY CAMPERO — PARTÍCULAS BOTÁNICAS 3D (THREE.JS SOBRE PAPEL CREMA)
 * Fondo completamente transparente (alpha: true) sobre pergamino #F4ECD8:
 *  1) Pequeños pétalos secos de cempasúchil (terracota #C96426 / ocre #C59B43)
 *  2) Semillas y hojas secas del bosque (olivo #637A58 / verde agave #2E4C3E)
 *  3) Caída orgánica muy pausada y respuesta sutil al cursor
 * ==========================================================================
 */

(function () {
  'use strict';

  function initBotanicalPaperScene() {
    const canvas = document.getElementById('scene-3d');
    if (!canvas || typeof THREE === 'undefined') {
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: !isMobile,
        powerPreference: 'low-power'
      });
    } catch (err) {
      canvas.style.display = 'none';
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      110
    );
    camera.position.set(0, 0, 28);

    // Iluminación natural suave de papel bajo luz cálida diurna
    const ambientLight = new THREE.AmbientLight(0xfbf7ee, 0.88);
    scene.add(ambientLight);

    const warmSunLight = new THREE.DirectionalLight(0xfff5e4, 0.65);
    warmSunLight.position.set(8, 16, 18);
    scene.add(warmSunLight);

    // ----------------------------------------------------------------------
    // Geometrías botánicas en 3D (pétalo de cempasúchil y hoja seca)
    // ----------------------------------------------------------------------
    function createPetalGeometry() {
      const shape = new THREE.Shape();
      shape.moveTo(0, -0.26);
      shape.bezierCurveTo(0.18, -0.18, 0.26, 0.06, 0.14, 0.28);
      shape.bezierCurveTo(0.05, 0.33, 0.02, 0.25, 0, 0.29);
      shape.bezierCurveTo(-0.02, 0.25, -0.05, 0.33, -0.14, 0.28);
      shape.bezierCurveTo(-0.26, 0.06, -0.18, -0.18, 0, -0.26);

      const geom = new THREE.ShapeGeometry(shape, 6);
      const pos = geom.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        pos.setZ(i, (x * x) * 0.55 - (y * y) * 0.2);
      }
      geom.computeVertexNormals();
      return geom;
    }

    function createLeafSeedGeometry() {
      const shape = new THREE.Shape();
      shape.moveTo(0, -0.34);
      shape.bezierCurveTo(0.14, -0.12, 0.14, 0.14, 0, 0.34);
      shape.bezierCurveTo(-0.14, 0.14, -0.14, -0.12, 0, -0.34);

      const geom = new THREE.ShapeGeometry(shape, 6);
      const pos = geom.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        pos.setZ(i, Math.sin(y * 3.5) * 0.05);
      }
      geom.computeVertexNormals();
      return geom;
    }

    // ----------------------------------------------------------------------
    // 1. PÉTALOS SECOS DE CEMPASÚCHIL (Terracota y Ocre Envejecido)
    // ----------------------------------------------------------------------
    const petalCount = isMobile ? 22 : 42;
    const petalMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.42
    });
    const petalMesh = new THREE.InstancedMesh(createPetalGeometry(), petalMat, petalCount);
    const petalColors = [
      new THREE.Color(0xc96426), // Naranja cempasúchil / terracota
      new THREE.Color(0xc59b43), // Ocre dorado envejecido
      new THREE.Color(0xd1823b)  // Pétalo seco cálido
    ];

    // ----------------------------------------------------------------------
    // 2. HOJAS Y SEMILLAS DEL BOSQUE (Verde Olivo y Verde Agave)
    // ----------------------------------------------------------------------
    const leafCount = isMobile ? 16 : 32;
    const leafMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.34
    });
    const leafMesh = new THREE.InstancedMesh(createLeafSeedGeometry(), leafMat, leafCount);
    const leafColors = [
      new THREE.Color(0x637a58), // Verde olivo suave
      new THREE.Color(0x2e4c3e), // Verde agave profundo
      new THREE.Color(0x9e8c67)  // Hoja seca de encino
    ];

    const dummy = new THREE.Object3D();

    function populateInstances(mesh, count, palette, speedRange) {
      const items = [];
      for (let i = 0; i < count; i++) {
        const item = {
          x: (Math.random() - 0.5) * 44,
          y: (Math.random() - 0.5) * 34,
          z: (Math.random() - 0.5) * 20 - 2,
          rx: Math.random() * Math.PI * 2,
          ry: Math.random() * Math.PI * 2,
          rz: Math.random() * Math.PI * 2,
          vrx: (Math.random() - 0.5) * 0.009,
          vry: (Math.random() - 0.5) * 0.011,
          vrz: (Math.random() - 0.5) * 0.008,
          fall: speedRange[0] + Math.random() * (speedRange[1] - speedRange[0]),
          swayAmp: 0.25 + Math.random() * 0.55,
          swayFreq: 0.24 + Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2,
          scale: 0.45 + Math.random() * 0.65
        };
        items.push(item);

        dummy.position.set(item.x, item.y, item.z);
        dummy.rotation.set(item.rx, item.ry, item.rz);
        dummy.scale.setScalar(item.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.setColorAt(i, palette[i % palette.length]);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      return items;
    }

    const petalItems = populateInstances(petalMesh, petalCount, petalColors, [0.007, 0.015]);
    const leafItems = populateInstances(leafMesh, leafCount, leafColors, [0.006, 0.013]);

    scene.add(petalMesh);
    scene.add(leafMesh);

    // ----------------------------------------------------------------------
    // Parallax sutil al cursor y scroll
    // ----------------------------------------------------------------------
    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
    let scrollRatio = 0;

    function onPointerMove(e) {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    }

    function onScroll() {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRatio = window.scrollY / maxScroll;
    }

    function onResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    // ----------------------------------------------------------------------
    // Animación pausada
    // ----------------------------------------------------------------------
    const clock = new THREE.Clock();
    let rafId = null;

    function updateGroup(mesh, items, elapsed) {
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        it.y -= it.fall;
        it.x += Math.sin(elapsed * it.swayFreq + it.phase) * 0.008 + pointer.x * 0.004;
        it.rx += it.vrx;
        it.ry += it.vry;
        it.rz += it.vrz;

        if (it.y < -18) {
          it.y = 18;
          it.x = (Math.random() - 0.5) * 44;
        }

        dummy.position.set(
          it.x + Math.cos(elapsed * it.swayFreq + it.phase) * it.swayAmp * 0.3,
          it.y,
          it.z
        );
        dummy.rotation.set(it.rx, it.ry, it.rz);
        dummy.scale.setScalar(it.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }

    function animate() {
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden) return;

      const elapsed = clock.getElapsedTime();

      pointer.x += (pointer.tx - pointer.x) * 0.03;
      pointer.y += (pointer.ty - pointer.y) * 0.03;

      camera.position.x = pointer.x * 1.4;
      camera.position.y = pointer.y * 0.85 - scrollRatio * 2.5;
      camera.lookAt(0, -scrollRatio * 1.2, 0);

      if (!prefersReducedMotion) {
        updateGroup(petalMesh, petalItems, elapsed);
        updateGroup(leafMesh, leafItems, elapsed);
      }

      renderer.render(scene, camera);
    }

    onScroll();
    animate();

    window.addEventListener('beforeunload', function () {
      if (rafId) window.cancelAnimationFrame(rafId);
      renderer.dispose();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBotanicalPaperScene);
  } else {
    initBotanicalPaperScene();
  }
})();
