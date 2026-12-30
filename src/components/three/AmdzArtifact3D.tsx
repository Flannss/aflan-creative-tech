import React, { useEffect, useRef } from 'react';
import {
  ACESFilmicToneMapping,
  AmbientLight,
  CanvasTexture,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Path,
  PerspectiveCamera,
  PointLight,
  RepeatWrapping,
  Scene,
  Shape,
  SRGBColorSpace,
  TorusGeometry,
  WebGLRenderer,
} from 'three';

export type ArtifactPrincipleKey = 'A' | 'M' | 'D' | 'Z';

interface AmdzArtifact3DProps {
  activePrinciple?: ArtifactPrincipleKey;
  onContextLost?: () => void;
}

const PRINCIPLE_YAW_OFFSETS: Record<ArtifactPrincipleKey, number> = {
  A: 0,
  M: 0.42,
  D: -0.42,
  Z: 0.84,
};

/**
 * Generates a 256×256 procedural brushed-grain roughness CanvasTexture (0 external images, crisp fillRect streaks).
 */
function createProceduralBrushedTexture(isMetal: boolean): CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = isMetal ? '#7a7a7a' : '#b8b8b8';
    ctx.fillRect(0, 0, size, size);

    // Deterministic LCG for crisp repeatable brushed-metal & satin-walnut micro-grain
    let seed = isMetal ? 4219 : 9187;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const streakCount = isMetal ? 420 : 280;
    for (let i = 0; i < streakCount; i += 1) {
      const y = Math.floor(nextRand() * size);
      const x = Math.floor(nextRand() * size);
      const w = 18 + Math.floor(nextRand() * (isMetal ? 120 : 72));
      const shade = isMetal
        ? Math.floor(92 + nextRand() * 78)
        : Math.floor(150 + nextRand() * 64);
      const alpha = isMetal ? 0.16 + nextRand() * 0.22 : 0.12 + nextRand() * 0.18;
      ctx.fillStyle = `rgba(${shade},${shade},${shade},${alpha.toFixed(2)})`;
      ctx.fillRect(x, y, w, 1);
      if (x + w > size) {
        ctx.fillRect(0, y, x + w - size, 1);
      }
    }
  }

  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(isMetal ? 2.2 : 1.6, isMetal ? 2.2 : 1.6);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Chamfered architectural plinth shape centered at (0, 0).
 */
function createArchitecturalPlinthShape(halfSize: number, chamfer: number): Shape {
  const s = new Shape();
  const h = halfSize;
  const c = chamfer;
  s.moveTo(-h + c, -h);
  s.lineTo(h - c, -h);
  s.lineTo(h, -h + c);
  s.lineTo(h, h - c);
  s.lineTo(h - c, h);
  s.lineTo(-h + c, h);
  s.lineTo(-h, h - c);
  s.lineTo(-h, -h + c);
  s.closePath();
  return s;
}

/**
 * Extruded geometric `A` Monogram shape echoing `MonogramMark.tsx` (with triangular upper cutout).
 */
function createMonogramAShape(): Shape {
  const s = new Shape();
  // Outer silhouette of the architectural A
  s.moveTo(-0.62, -0.66);
  s.lineTo(-0.09, 0.72);
  s.lineTo(0.09, 0.72);
  s.lineTo(0.62, -0.66);
  s.lineTo(0.39, -0.66);
  s.lineTo(0.24, -0.24);
  s.lineTo(-0.24, -0.24);
  s.lineTo(-0.39, -0.66);
  s.closePath();

  // Upper triangular negative-space cutout
  const hole = new Path();
  hole.moveTo(-0.16, -0.04);
  hole.lineTo(0.16, -0.04);
  hole.lineTo(0, 0.42);
  hole.closePath();
  s.holes.push(hole);

  return s;
}

/**
 * Small registration diamond seated beneath the `A` crossbar.
 */
function createDiamondShape(radius: number): Shape {
  const s = new Shape();
  s.moveTo(0, radius);
  s.lineTo(radius, 0);
  s.lineTo(0, -radius);
  s.lineTo(-radius, 0);
  s.closePath();
  return s;
}

/**
 * Isolated Lazy Procedural WebGL 3D `AMDZ` Architectural Crest:
 * - Strictly 1 WebGL context across the entire SPA, 0 `.glb` files, tree-shaken `three` imports.
 * - Beveled Dark-Walnut plinth + Brushed-Champagne extruded `A` monogram + Warm-Bronze orbital ring.
 * - `Rime` damped-inertia 360° turntable (`0.93` decay, `2.6s` auto-drift resume), `touch-action: pan-y`.
 * - Auto-pauses RAF offscreen (`IntersectionObserver`), on tab hide (`document.hidden`), and during active scroll.
 * - Full `webglcontextlost` recovery hook & strict `.dispose()` unmount lifecycle.
 */
const AmdzArtifact3D: React.FC<AmdzArtifact3DProps> = ({
  activePrinciple = 'A',
  onContextLost,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const principleYawRef = useRef<number>(PRINCIPLE_YAW_OFFSETS[activePrinciple]);
  const nudgePendingRef = useRef<boolean>(false);

  useEffect(() => {
    principleYawRef.current = PRINCIPLE_YAW_OFFSETS[activePrinciple];
    nudgePendingRef.current = true;
  }, [activePrinciple]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onContextLost?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setClearColor(new Color(0x000000), 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const scene = new Scene();
    const camera = new PerspectiveCamera(34, 1, 0.1, 30);
    camera.position.set(0, 0.08, 5.45);

    // Warm 3-Point Atelier Gallery Lighting
    const ambientLight = new AmbientLight('#FAF6F0', 0.92);
    scene.add(ambientLight);

    const keyLight = new DirectionalLight('#E5D0AE', 2.55);
    keyLight.position.set(3.2, 4.2, 4.6);
    scene.add(keyLight);

    const fillLight = new DirectionalLight('#C29868', 1.05);
    fillLight.position.set(-3.6, -2.0, 2.8);
    scene.add(fillLight);

    const rimPointLight = new PointLight('#E5D0AE', 5.2, 12, 1.5);
    rimPointLight.position.set(1.8, 1.6, 2.6);
    scene.add(rimPointLight);

    // Procedural Textures
    const walnutGrainTex = createProceduralBrushedTexture(false);
    const champagneBrushedTex = createProceduralBrushedTexture(true);

    // Materials (Monochrome-Warm Roasted Chocolate × Brushed Champagne × Warm Bronze)
    const plinthMat = new MeshStandardMaterial({
      color: '#241914',
      roughness: 0.72,
      metalness: 0.18,
      roughnessMap: walnutGrainTex,
    });

    const inlayFrameMat = new MeshStandardMaterial({
      color: '#7A5C3E',
      roughness: 0.44,
      metalness: 0.74,
      roughnessMap: champagneBrushedTex,
    });

    const champagneMat = new MeshStandardMaterial({
      color: '#E5D0AE',
      roughness: 0.3,
      metalness: 0.84,
      roughnessMap: champagneBrushedTex,
      emissive: new Color('#302119'),
      emissiveIntensity: 0.18,
    });

    const bronzeRingMat = new MeshStandardMaterial({
      color: '#C29868',
      roughness: 0.34,
      metalness: 0.82,
      roughnessMap: champagneBrushedTex,
    });

    const fineRingMat = new MeshStandardMaterial({
      color: '#E5D0AE',
      roughness: 0.32,
      metalness: 0.78,
      transparent: true,
      opacity: 0.56,
    });

    // Geometries (100% Procedural)
    const plinthGeo = new ExtrudeGeometry(createArchitecturalPlinthShape(0.98, 0.24), {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.05,
      bevelSegments: 4,
    });
    plinthGeo.center();

    const inlayOuterShape = createArchitecturalPlinthShape(0.84, 0.19);
    const inlayInnerHole = new Path(
      createArchitecturalPlinthShape(0.79, 0.17).getPoints(16),
    );
    inlayOuterShape.holes.push(inlayInnerHole);
    const inlayGeo = new ExtrudeGeometry(inlayOuterShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    inlayGeo.center();

    const monogramGeo = new ExtrudeGeometry(createMonogramAShape(), {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.022,
      bevelSegments: 4,
    });
    monogramGeo.center();

    const diamondGeo = new ExtrudeGeometry(createDiamondShape(0.115), {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 3,
    });
    diamondGeo.center();

    const bronzeRingGeo = new TorusGeometry(1.48, 0.024, 18, 96);
    const fineRingGeo = new TorusGeometry(1.64, 0.01, 14, 96);

    // Assemble Crest Hierarchy
    const rootGroup = new Group();
    scene.add(rootGroup);

    const plinthMesh = new Mesh(plinthGeo, plinthMat);
    plinthMesh.position.set(0, 0, -0.06);
    rootGroup.add(plinthMesh);

    const frontInlay = new Mesh(inlayGeo, inlayFrameMat);
    frontInlay.position.set(0, 0, 0.09);
    rootGroup.add(frontInlay);

    const backInlay = new Mesh(inlayGeo, inlayFrameMat);
    backInlay.position.set(0, 0, -0.21);
    rootGroup.add(backInlay);

    const monogramMesh = new Mesh(monogramGeo, champagneMat);
    monogramMesh.position.set(0, 0.04, 0.14);
    rootGroup.add(monogramMesh);

    const backMonogramMesh = new Mesh(monogramGeo, bronzeRingMat);
    backMonogramMesh.position.set(0, 0.04, -0.24);
    backMonogramMesh.rotation.y = Math.PI;
    rootGroup.add(backMonogramMesh);

    const diamondMesh = new Mesh(diamondGeo, bronzeRingMat);
    diamondMesh.position.set(0, -0.46, 0.15);
    rootGroup.add(diamondMesh);

    const orbitalRingMesh = new Mesh(bronzeRingGeo, bronzeRingMat);
    orbitalRingMesh.rotation.set(0.42, -0.28, 0.2);
    rootGroup.add(orbitalRingMesh);

    const outerHaloMesh = new Mesh(fineRingGeo, fineRingMat);
    outerHaloMesh.rotation.set(-0.56, 0.34, -0.15);
    rootGroup.add(outerHaloMesh);

    // Initial sculpted resting angle
    let rotY = -0.26;
    let rotX = 0.12;
    let velY = 0;
    let velX = 0;
    let pointerLightTargetX = 1.8;
    let pointerLightTargetY = 1.6;

    let isDragging = false;
    let activePointerId: number | null = null;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let lastReleaseTime = performance.now() - 2600;

    // Lifecycle & Pause Guards
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let isScrolling = false;
    let isDisposed = false;
    let rafId: number | null = null;
    let scrollTimerId: number | null = null;
    let lastTickMs = 0;

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    syncSize();

    const shouldRunLoop = () =>
      !isDisposed && isVisible && isTabVisible && !isScrolling;

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTickMs = 0;
    };

    const renderFrame = (now: number) => {
      rafId = null;
      if (!shouldRunLoop()) return;

      const dt = Math.min(
        0.05,
        lastTickMs > 0 ? (now - lastTickMs) / 1000 : 1 / 60,
      );
      lastTickMs = now;
      const frames = dt * 60;

      if (!isDragging) {
        // Gentle nudge when principle tab changes
        if (nudgePendingRef.current) {
          const targetYaw = -0.26 + principleYawRef.current;
          velY += (targetYaw - rotY) * 0.018;
          nudgePendingRef.current = false;
        }

        // Damped inertia decay (`0.93` per 60fps step)
        rotY += velY * frames;
        rotX += velX * frames;
        const decay = Math.pow(0.93, frames);
        velY *= decay;
        velX *= decay;

        // `Rime` turntable behavior: wait 2.6 seconds after release before resuming calm drift
        const msSinceRelease = now - lastReleaseTime;
        if (msSinceRelease >= 2600) {
          const ramp = Math.min(1, (msSinceRelease - 2600) / 1200);
          rotY += 0.0026 * ramp * frames;
          rotX += (0.12 - rotX) * 0.025 * frames;
        }
      }

      // Clamp vertical pitch (`±0.45 rad`)
      rotX = Math.max(-0.45, Math.min(0.45, rotX));

      rootGroup.rotation.y = rotY;
      rootGroup.rotation.x = rotX;
      orbitalRingMesh.rotation.z += 0.0018 * frames;
      outerHaloMesh.rotation.z -= 0.0012 * frames;

      // Smooth pointer-reactive specular rim light
      rimPointLight.position.x +=
        (pointerLightTargetX - rimPointLight.position.x) * 0.08 * frames;
      rimPointLight.position.y +=
        (pointerLightTargetY - rimPointLight.position.y) * 0.08 * frames;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (rafId !== null || !shouldRunLoop()) return;
      lastTickMs = 0;
      rafId = window.requestAnimationFrame(renderFrame);
    };

    // Pointer Drag & Specular Light Interaction
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      activePointerId = e.pointerId;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      velY = 0;
      velX = 0;
      container.setPointerCapture(e.pointerId);
      startLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        pointerLightTargetX = nx * 4.4;
        pointerLightTargetY = -ny * 3.8;
      }

      if (!isDragging || activePointerId !== e.pointerId) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      const deltaY = dx * 0.011;
      const deltaX = dy * 0.008;
      rotY += deltaY;
      rotX = Math.max(-0.45, Math.min(0.45, rotX + deltaX));
      velY = deltaY;
      velX = deltaX;
    };

    const endDrag = (e: PointerEvent) => {
      if (!isDragging || activePointerId !== e.pointerId) return;
      isDragging = false;
      activePointerId = null;
      lastReleaseTime = performance.now();
      if (container.hasPointerCapture(e.pointerId)) {
        container.releasePointerCapture(e.pointerId);
      }
    };

    const onPointerLeave = () => {
      pointerLightTargetX = 1.8;
      pointerLightTargetY = 1.6;
    };

    const onContextLostEvent = (e: Event) => {
      e.preventDefault();
      stopLoop();
      onContextLost?.();
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (shouldRunLoop()) startLoop();
      else stopLoop();
    };

    const onWindowScroll = () => {
      isScrolling = true;
      stopLoop();
      if (scrollTimerId !== null) window.clearTimeout(scrollTimerId);
      scrollTimerId = window.setTimeout(() => {
        scrollTimerId = null;
        isScrolling = false;
        if (shouldRunLoop()) startLoop();
      }, 120);
    };

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              isVisible = Boolean(entry?.isIntersecting);
              if (shouldRunLoop()) startLoop();
              else stopLoop();
            },
            { threshold: 0.05 },
          )
        : null;
    intersectionObserver?.observe(container);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            syncSize();
            if (shouldRunLoop()) renderer.render(scene, camera);
          })
        : null;
    resizeObserver?.observe(container);

    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerup', endDrag);
    container.addEventListener('pointercancel', endDrag);
    container.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('webglcontextlost', onContextLostEvent);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('scroll', onWindowScroll, { passive: true });

    // Render initial crisp frame immediately, then run loop
    renderer.render(scene, camera);
    startLoop();

    return () => {
      isDisposed = true;
      stopLoop();
      if (scrollTimerId !== null) window.clearTimeout(scrollTimerId);
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', endDrag);
      container.removeEventListener('pointercancel', endDrag);
      container.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', onContextLostEvent);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('scroll', onWindowScroll);

      plinthGeo.dispose();
      inlayGeo.dispose();
      monogramGeo.dispose();
      diamondGeo.dispose();
      bronzeRingGeo.dispose();
      fineRingGeo.dispose();

      plinthMat.dispose();
      inlayFrameMat.dispose();
      champagneMat.dispose();
      bronzeRingMat.dispose();
      fineRingMat.dispose();

      walnutGrainTex.dispose();
      champagneBrushedTex.dispose();

      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [onContextLost]);

  return (
    <div
      ref={hostRef}
      style={{ touchAction: 'pan-y' }}
      data-cursor-label="Putar"
      role="img"
      aria-label="Monogram arsitektural 3D AMDZ interaktif — geser horizontal untuk memutar 360 derajat"
      className="relative w-full h-full cursor-grab active:cursor-grabbing select-none"
    />
  );
};

export { AmdzArtifact3D };
export default AmdzArtifact3D;
