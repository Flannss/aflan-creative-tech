import React, { useEffect, useRef } from 'react';
import {
  ACESFilmicToneMapping,
  AmbientLight,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  Path,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  RepeatWrapping,
  Scene,
  Shape,
  SRGBColorSpace,
  TorusGeometry,
  WebGLRenderer,
  type WebGLRenderTarget,
} from 'three';

export type ArtifactPrincipleKey = 'A' | 'M' | 'D' | 'Z';

interface AmdzArtifact3DProps {
  activePrinciple?: ArtifactPrincipleKey;
  autoSpin?: boolean;
  resetNonce?: number;
  onContextLost?: () => void;
}

const PRINCIPLE_YAW_OFFSETS: Record<ArtifactPrincipleKey, number> = {
  A: 0,
  M: 0.45,
  D: -0.45,
  Z: 0.9,
};

const REST_YAW = -0.32;
const REST_PITCH = 0.14;

/**
 * Generates a 256×256 procedural brushed-metal / satin-walnut roughness & micro-bump CanvasTexture.
 */
function createProceduralBrushedTexture(isMetal: boolean): CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = isMetal ? '#727272' : '#b2b2b2';
    ctx.fillRect(0, 0, size, size);

    let seed = isMetal ? 4219 : 9187;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const streakCount = isMetal ? 520 : 320;
    for (let i = 0; i < streakCount; i += 1) {
      const y = Math.floor(nextRand() * size);
      const x = Math.floor(nextRand() * size);
      const w = 22 + Math.floor(nextRand() * (isMetal ? 140 : 76));
      const shade = isMetal
        ? Math.floor(86 + nextRand() * 94)
        : Math.floor(148 + nextRand() * 68);
      const alpha = isMetal ? 0.18 + nextRand() * 0.24 : 0.12 + nextRand() * 0.18;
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
  texture.repeat.set(isMetal ? 2.4 : 1.7, isMetal ? 2.4 : 1.7);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Bakes a lightweight procedural Warm Atelier Studio Softbox Environment Map via `PMREMGenerator`.
 * Gives brushed Champagne & Warm Bronze metals realistic moving highlights with zero external HDRIs.
 */
function bakeWarmStudioEnvironment(renderer: WebGLRenderer): WebGLRenderTarget {
  const pmrem = new PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new Scene();
  envScene.background = new Color('#1B120E');

  const panelGeo = new PlaneGeometry(1, 1);

  const panels: Array<{
    color: string;
    scale: [number, number];
    pos: [number, number, number];
    lookAt: [number, number, number];
  }> = [
    // 1. Overhead Warm Ivory Softbox Key
    { color: '#FAF6F0', scale: [7.5, 4.8], pos: [0, 5.2, 2.2], lookAt: [0, 0, 0] },
    // 2. Right Brushed Champagne Rim Strip
    { color: '#E5D0AE', scale: [4.2, 6.8], pos: [5.4, 1.2, 2.6], lookAt: [0, 0, 0] },
    // 3. Left Warm Bronze Fill Strip
    { color: '#C29868', scale: [4.6, 5.8], pos: [-5.6, -0.4, 2.0], lookAt: [0, 0, 0] },
    // 4. Floor Espresso Warm Bounce Card
    { color: '#302119', scale: [9.0, 9.0], pos: [0, -5.2, 0], lookAt: [0, 0, 0] },
    // 5. Rear Champagne Accent Kick
    { color: '#EFE6D8', scale: [5.2, 2.8], pos: [0.5, 2.2, -5.6], lookAt: [0, 0, 0] },
  ];

  const createdMats: MeshBasicMaterial[] = [];
  panels.forEach((p) => {
    const mat = new MeshBasicMaterial({ color: p.color });
    createdMats.push(mat);
    const mesh = new Mesh(panelGeo, mat);
    mesh.scale.set(p.scale[0], p.scale[1], 1);
    mesh.position.set(p.pos[0], p.pos[1], p.pos[2]);
    mesh.lookAt(p.lookAt[0], p.lookAt[1], p.lookAt[2]);
    envScene.add(mesh);
  });

  const envRT = pmrem.fromScene(envScene, 0.035);

  panelGeo.dispose();
  createdMats.forEach((m) => m.dispose());
  pmrem.dispose();

  return envRT;
}

/**
 * Chamfered octagonal architectural bezel plinth shape centered at (0, 0).
 */
function createOctagonalPlinthShape(halfSize: number, chamfer: number): Shape {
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
 * Deeply sculpted geometric `A` Monogram silhouette with triangular upper apex negative space.
 */
function createMonogramAShape(): Shape {
  const s = new Shape();
  s.moveTo(-0.62, -0.66);
  s.lineTo(-0.095, 0.72);
  s.lineTo(0.095, 0.72);
  s.lineTo(0.62, -0.66);
  s.lineTo(0.38, -0.66);
  s.lineTo(0.23, -0.24);
  s.lineTo(-0.23, -0.24);
  s.lineTo(-0.38, -0.66);
  s.closePath();

  const hole = new Path();
  hole.moveTo(-0.165, -0.02);
  hole.lineTo(0.165, -0.02);
  hole.lineTo(0, 0.43);
  hole.closePath();
  s.holes.push(hole);

  return s;
}

/**
 * Museum-Grade Procedural WebGL 3D `AMDZ` Atelier Astrolabe Sculpture:
 * - Procedural warm studio softbox environment baked via `PMREMGenerator` for authentic PBR metallic gleam.
 * - Multi-tier beveled Brushed Champagne `A` crest + satin Dark Walnut octagonal plinth + metallic trim ring
 *   + dual counter-rotating Bronze/Champagne gimbal rings (12 degree-tick pegs) + hovering octahedral diamond core.
 * - `Rime` damped-inertia 360° turntable (`0.93` decay, `2.6s` auto-resume), `touch-action: pan-y`,
 *   `setPixelRatio(Math.min(dpr, 1.5))`, auto-pause offscreen/hidden/scrolling, `webglcontextlost`, & full `.dispose()`.
 */
const AmdzArtifact3D: React.FC<AmdzArtifact3DProps> = ({
  activePrinciple = 'A',
  autoSpin = true,
  resetNonce = 0,
  onContextLost,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const principleYawRef = useRef<number>(PRINCIPLE_YAW_OFFSETS[activePrinciple]);
  const autoSpinRef = useRef<boolean>(autoSpin);
  const nudgePendingRef = useRef<boolean>(false);
  const resetTargetRef = useRef<boolean>(false);

  useEffect(() => {
    principleYawRef.current = PRINCIPLE_YAW_OFFSETS[activePrinciple];
    nudgePendingRef.current = true;
  }, [activePrinciple]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    if (resetNonce > 0) {
      resetTargetRef.current = true;
    }
  }, [resetNonce]);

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
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setClearColor(new Color(0x000000), 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const scene = new Scene();
    const envRT = bakeWarmStudioEnvironment(renderer);
    scene.environment = envRT.texture;

    const camera = new PerspectiveCamera(33, 1, 0.1, 30);
    camera.position.set(0, 0.06, 5.55);

    // Warm 3-Point + Pointer-Reactive Gallery Rim Lighting
    const ambientLight = new AmbientLight('#FAF6F0', 0.42);
    scene.add(ambientLight);

    const keyLight = new DirectionalLight('#FAF6F0', 1.85);
    keyLight.position.set(3.4, 4.4, 4.8);
    scene.add(keyLight);

    const fillLight = new DirectionalLight('#C29868', 0.85);
    fillLight.position.set(-3.8, -1.8, 2.8);
    scene.add(fillLight);

    const rimPointLight = new PointLight('#E5D0AE', 5.8, 13, 1.4);
    rimPointLight.position.set(2.0, 1.8, 2.8);
    scene.add(rimPointLight);

    // Procedural Brushed & Satin Textures
    const walnutGrainTex = createProceduralBrushedTexture(false);
    const champagneBrushedTex = createProceduralBrushedTexture(true);

    // PBR Materials Illuminated by Warm PMREM Environment
    const walnutPlinthMat = new MeshStandardMaterial({
      color: '#1E1410',
      roughness: 0.62,
      metalness: 0.24,
      roughnessMap: walnutGrainTex,
      bumpMap: walnutGrainTex,
      bumpScale: 0.008,
      envMapIntensity: 0.85,
    });

    const trimChampagneMat = new MeshStandardMaterial({
      color: '#E5D0AE',
      roughness: 0.26,
      metalness: 0.88,
      roughnessMap: champagneBrushedTex,
      envMapIntensity: 1.35,
    });

    const coreChampagneMat = new MeshStandardMaterial({
      color: '#E5D0AE',
      roughness: 0.24,
      metalness: 0.88,
      roughnessMap: champagneBrushedTex,
      bumpMap: champagneBrushedTex,
      bumpScale: 0.012,
      envMapIntensity: 1.48,
    });

    const bronzeGimbalMat = new MeshStandardMaterial({
      color: '#C29868',
      roughness: 0.28,
      metalness: 0.86,
      roughnessMap: champagneBrushedTex,
      envMapIntensity: 1.35,
    });

    const diamondCoreMat = new MeshStandardMaterial({
      color: '#FAF6F0',
      roughness: 0.14,
      metalness: 0.94,
      envMapIntensity: 1.85,
    });

    // Multi-Layer Procedural Sculpture Geometries
    const plinthGeo = new ExtrudeGeometry(createOctagonalPlinthShape(0.95, 0.28), {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.055,
      bevelSegments: 4,
    });
    plinthGeo.center();

    const trimOuterShape = createOctagonalPlinthShape(0.84, 0.24);
    const trimInnerHole = new Path(
      createOctagonalPlinthShape(0.79, 0.22).getPoints(16),
    );
    trimOuterShape.holes.push(trimInnerHole);
    const trimGeo = new ExtrudeGeometry(trimOuterShape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 3,
    });
    trimGeo.center();

    const monogramGeo = new ExtrudeGeometry(createMonogramAShape(), {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.042,
      bevelSize: 0.03,
      bevelSegments: 5,
    });
    monogramGeo.center();

    const diamondCoreGeo = new OctahedronGeometry(0.135, 0);
    const outerGimbalGeo = new TorusGeometry(1.54, 0.026, 20, 96);
    const innerGimbalGeo = new TorusGeometry(1.34, 0.016, 18, 96);
    const degreeTickGeo = new CylinderGeometry(0.015, 0.015, 0.095, 8);

    // Assemble Atelier Astrolabe Sculpture
    const rootGroup = new Group();
    scene.add(rootGroup);

    const plinthMesh = new Mesh(plinthGeo, walnutPlinthMat);
    plinthMesh.position.set(0, 0, -0.09);
    rootGroup.add(plinthMesh);

    const frontTrim = new Mesh(trimGeo, trimChampagneMat);
    frontTrim.position.set(0, 0, 0.095);
    rootGroup.add(frontTrim);

    const backTrim = new Mesh(trimGeo, bronzeGimbalMat);
    backTrim.position.set(0, 0, -0.275);
    rootGroup.add(backTrim);

    // Floating slightly proud of the recessed octagonal plinth
    const frontMonogram = new Mesh(monogramGeo, coreChampagneMat);
    frontMonogram.position.set(0, 0.04, 0.2);
    rootGroup.add(frontMonogram);

    const backMonogram = new Mesh(monogramGeo, bronzeGimbalMat);
    backMonogram.position.set(0, 0.04, -0.34);
    backMonogram.rotation.y = Math.PI;
    rootGroup.add(backMonogram);

    // Tiny faceted octahedral diamond hovering inside the apex of the `A`
    const diamondCoreMesh = new Mesh(diamondCoreGeo, diamondCoreMat);
    diamondCoreMesh.position.set(0, 0.16, 0.24);
    rootGroup.add(diamondCoreMesh);

    // Outer Gimbal Ring (+28° tilt) with 12 Procedural Micro Degree-Tick Pegs
    const outerGimbalGroup = new Group();
    outerGimbalGroup.rotation.set(0.49, -0.24, 0.18);
    rootGroup.add(outerGimbalGroup);

    const outerGimbalRing = new Mesh(outerGimbalGeo, bronzeGimbalMat);
    outerGimbalGroup.add(outerGimbalRing);

    const tickRadius = 1.54;
    for (let i = 0; i < 12; i += 1) {
      const angle = (i / 12) * Math.PI * 2;
      const tick = new Mesh(degreeTickGeo, i % 3 === 0 ? coreChampagneMat : bronzeGimbalMat);
      tick.position.set(Math.cos(angle) * tickRadius, Math.sin(angle) * tickRadius, 0);
      tick.rotation.z = angle - Math.PI / 2;
      if (i % 3 === 0) {
        tick.scale.set(1.25, 1.35, 1.25);
      }
      outerGimbalGroup.add(tick);
    }

    // Inner Counter-Rotating Champagne Meridian Gimbal Ring (-28° tilt)
    const innerGimbalGroup = new Group();
    innerGimbalGroup.rotation.set(-0.49, 0.32, -0.16);
    rootGroup.add(innerGimbalGroup);

    const innerGimbalRing = new Mesh(innerGimbalGeo, trimChampagneMat);
    innerGimbalGroup.add(innerGimbalRing);

    // Interactive State & Turntable Inertia
    let rotY = REST_YAW;
    let rotX = REST_PITCH;
    let velY = 0;
    let velX = 0;
    let pointerLightTargetX = 2.0;
    let pointerLightTargetY = 1.8;

    let isDragging = false;
    let activePointerId: number | null = null;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let lastReleaseTime = performance.now() - 2600;
    let elapsedSec = 0;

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
      elapsedSec += dt;
      const frames = dt * 60;

      if (!isDragging) {
        if (resetTargetRef.current) {
          rotY += (REST_YAW - rotY) * (1 - Math.pow(0.84, frames));
          rotX += (REST_PITCH - rotX) * (1 - Math.pow(0.84, frames));
          velY *= Math.pow(0.8, frames);
          velX *= Math.pow(0.8, frames);
          if (Math.abs(rotY - REST_YAW) < 0.004 && Math.abs(rotX - REST_PITCH) < 0.004) {
            rotY = REST_YAW;
            rotX = REST_PITCH;
            velY = 0;
            velX = 0;
            resetTargetRef.current = false;
            lastReleaseTime = now;
          }
        } else {
          if (nudgePendingRef.current) {
            const targetYaw = REST_YAW + principleYawRef.current;
            velY += (targetYaw - rotY) * 0.018;
            nudgePendingRef.current = false;
          }

          rotY += velY * frames;
          rotX += velX * frames;
          const decay = Math.pow(0.93, frames);
          velY *= decay;
          velX *= decay;

          // `Rime` turntable behavior: wait 2.6 seconds after release before resuming calm drift
          const msSinceRelease = now - lastReleaseTime;
          if (autoSpinRef.current && msSinceRelease >= 2600) {
            const ramp = Math.min(1, (msSinceRelease - 2600) / 1200);
            rotY += 0.0028 * ramp * frames;
            rotX += (REST_PITCH - rotX) * 0.025 * frames;
          }
        }
      }

      rotX = Math.max(-0.48, Math.min(0.48, rotX));

      rootGroup.rotation.y = rotY;
      rootGroup.rotation.x = rotX;

      // Counter-rotating gimbal rings + octahedral diamond core breath
      const ringSpeed = autoSpinRef.current || isDragging ? 1 : 0.25;
      outerGimbalGroup.rotation.z += 0.0024 * ringSpeed * frames;
      innerGimbalGroup.rotation.z -= 0.0032 * ringSpeed * frames;
      innerGimbalGroup.rotation.y += 0.0014 * ringSpeed * frames;

      diamondCoreMesh.rotation.y += 0.012 * frames;
      diamondCoreMesh.rotation.x += 0.005 * frames;
      diamondCoreMesh.position.y = 0.16 + Math.sin(elapsedSec * 1.6) * 0.022;

      // Smooth pointer-reactive specular rim light across metallic bevels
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

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      resetTargetRef.current = false;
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
        pointerLightTargetX = nx * 4.8;
        pointerLightTargetY = -ny * 4.2;
      }

      if (!isDragging || activePointerId !== e.pointerId) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      const deltaY = dx * 0.011;
      const deltaX = dy * 0.008;
      rotY += deltaY;
      rotX = Math.max(-0.48, Math.min(0.48, rotX + deltaX));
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
      pointerLightTargetX = 2.0;
      pointerLightTargetY = 1.8;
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

      scene.environment = null;
      envRT.dispose();

      plinthGeo.dispose();
      trimGeo.dispose();
      monogramGeo.dispose();
      diamondCoreGeo.dispose();
      outerGimbalGeo.dispose();
      innerGimbalGeo.dispose();
      degreeTickGeo.dispose();

      walnutPlinthMat.dispose();
      trimChampagneMat.dispose();
      coreChampagneMat.dispose();
      bronzeGimbalMat.dispose();
      diamondCoreMat.dispose();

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
      aria-label="Patung astrolabe 3D AMDZ interaktif — geser horizontal untuk memutar 360 derajat"
      className="relative w-full h-full cursor-grab active:cursor-grabbing select-none"
    />
  );
};

export { AmdzArtifact3D };
export default AmdzArtifact3D;
