import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { PLANETS_DATA, type PlanetData } from '../data/planets';

export type SceneMode = 'cover' | 'ambient' | 'peta' | 'focus';

export interface SpaceCanvas3DHandle {
  zoom: (dir: number) => void;
  resetCamera: () => void;
}

interface SpaceCanvas3DProps {
  sceneMode: SceneMode;
  planetIndex: number;
  rotationPaused: boolean;
  onSelectPlanetFromOrbit?: (index: number) => void;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createPlanetTexture(planetId: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  if (planetId === 'matahari') {
    const grad = ctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, '#fff7ae');
    grad.addColorStop(0.5, '#ff9f1c');
    grad.addColorStop(1, '#ff5400');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,210,0.35)' : 'rgba(220,38,38,0.28)';
      ctx.beginPath();
      ctx.arc(Math.random() * 512, Math.random() * 256, 4 + Math.random() * 16, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (planetId === 'merkurius') {
    ctx.fillStyle = '#8b8c89';
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 180; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 256;
      const r = 2 + Math.random() * 14;
      ctx.fillStyle = 'rgba(55,58,64,0.45)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(210,210,210,0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  } else if (planetId === 'venus') {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#d97706');
    grad.addColorStop(0.35, '#f59e0b');
    grad.addColorStop(0.65, '#fbbf24');
    grad.addColorStop(1, '#b45309');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(254, 243, 199, 0.25)' : 'rgba(180, 83, 9, 0.22)';
      ctx.fillRect(0, Math.random() * 256, 512, 4 + Math.random() * 14);
    }
  } else if (planetId === 'bumi') {
    ctx.fillStyle = '#0b4f9c';
    ctx.fillRect(0, 0, 512, 256);
    const continents: [number, number, number, number][] = [
      [90, 90, 55, 35],
      [140, 145, 32, 45],
      [260, 75, 70, 42],
      [290, 130, 45, 50],
      [395, 105, 58, 34],
      [430, 165, 35, 22],
    ];
    continents.forEach(([x, y, rx, ry]) => {
      ctx.fillStyle = '#2d8a4e';
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, Math.random() * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#65a30d';
      ctx.beginPath();
      ctx.ellipse(x + 8, y - 5, rx * 0.55, ry * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 20);
    ctx.fillRect(0, 236, 512, 20);
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.ellipse(
        Math.random() * 512,
        25 + Math.random() * 206,
        18 + Math.random() * 35,
        4 + Math.random() * 7,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  } else if (planetId === 'mars') {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#c2410c');
    grad.addColorStop(0.5, '#dc4c2e');
    grad.addColorStop(1, '#9a3412');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(124, 45, 18, 0.35)' : 'rgba(251, 146, 60, 0.25)';
      ctx.beginPath();
      ctx.arc(Math.random() * 512, 18 + Math.random() * 220, 4 + Math.random() * 18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(248, 250, 252, 0.82)';
    ctx.fillRect(0, 0, 512, 12);
    ctx.fillRect(0, 244, 512, 12);
  } else if (planetId === 'jupiter') {
    const bands = ['#d4a373', '#a98467', '#f4e4c1', '#c68b59', '#9c6644', '#ede0d4', '#b07d62', '#d4a373'];
    const bandH = 256 / bands.length;
    bands.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, i * bandH, 512, bandH + 2);
    });
    for (let i = 0; i < 55; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,248,230,0.22)' : 'rgba(120,53,15,0.2)';
      ctx.fillRect(0, Math.random() * 256, 512, 2 + Math.random() * 6);
    }
    ctx.fillStyle = '#c84b31';
    ctx.beginPath();
    ctx.ellipse(310, 152, 34, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f4a261';
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (planetId === 'saturnus') {
    const bands = ['#e9d8a6', '#d8be82', '#f3e7c3', '#c8aa6e', '#e9d8a6', '#d4b87c'];
    const bandH = 256 / bands.length;
    bands.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, i * bandH, 512, bandH + 2);
    });
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = 'rgba(255, 255, 240, 0.18)';
      ctx.fillRect(0, Math.random() * 256, 512, 3 + Math.random() * 5);
    }
  } else if (planetId === 'uranus') {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#67e8f9');
    grad.addColorStop(0.5, '#5eead4');
    grad.addColorStop(1, '#22d3ee');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(0, Math.random() * 256, 512, 4 + Math.random() * 8);
    }
  } else if (planetId === 'neptunus') {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#1d4ed8');
    grad.addColorStop(0.5, '#2563eb');
    grad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(96,165,250,0.28)' : 'rgba(15,23,42,0.22)';
      ctx.fillRect(0, Math.random() * 256, 512, 3 + Math.random() * 7);
    }
    ctx.fillStyle = 'rgba(15, 23, 66, 0.72)';
    ctx.beginPath();
    ctx.ellipse(220, 138, 28, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createRingTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0.0, 'rgba(210,180,120,0.0)');
  grad.addColorStop(0.18, 'rgba(224,200,150,0.75)');
  grad.addColorStop(0.45, 'rgba(245,230,190,0.92)');
  grad.addColorStop(0.58, 'rgba(90,75,50,0.2)');
  grad.addColorStop(0.75, 'rgba(220,195,140,0.8)');
  grad.addColorStop(1.0, 'rgba(210,180,120,0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 32);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export const SpaceCanvas3D = forwardRef<SpaceCanvas3DHandle, SpaceCanvas3DProps>(
  ({ sceneMode, planetIndex, rotationPaused, onSelectPlanetFromOrbit }, ref) => {
    const mountRef = useRef<HTMLDivElement>(null);
    const [contextLost, setContextLost] = useState(false);

    const stateRef = useRef({
      sceneMode,
      planetIndex,
      rotationPaused,
      onSelectPlanetFromOrbit,
    });
    stateRef.current = { sceneMode, planetIndex, rotationPaused, onSelectPlanetFromOrbit };

    const cameraCtrlRef = useRef({
      targetRotX: 0.22,
      targetRotY: 0,
      currentRotX: 0.22,
      currentRotY: 0,
      targetCamZ: 14,
      currentCamZ: 14,
    });

    const threeObjectsRef = useRef<{
      coverGroup?: THREE.Group;
      solarSystemGroup?: THREE.Group;
      focusGroup?: THREE.Group;
      spaceshipGroup?: THREE.Group;
      focusPlanetMesh?: THREE.Group | null;
      planetTextures?: Record<string, THREE.CanvasTexture>;
      ringTexture?: THREE.CanvasTexture;
    }>({});

    const updateFocusPosition = () => {
      const { focusGroup } = threeObjectsRef.current;
      if (!focusGroup) return;
      if (window.innerWidth >= 1024) {
        focusGroup.position.set(-3.1, 0.1, 0);
      } else {
        focusGroup.position.set(0, 2.25, 0);
      }
    };

    const buildPlanetMesh = (
      planet: PlanetData,
      textures: Record<string, THREE.CanvasTexture>,
      ringTex: THREE.CanvasTexture,
      customRadius?: number,
      planetArrayIdx?: number,
    ) => {
      const group = new THREE.Group();
      const r = customRadius || planet.radius3D;
      const geo = new THREE.SphereGeometry(r, 42, 42);
      const mat = new THREE.MeshStandardMaterial({
        map: textures[planet.id],
        roughness: 0.72,
        metalness: 0.08,
      });
      const sphere = new THREE.Mesh(geo, mat);
      sphere.rotation.z = planet.tilt || 0;
      if (typeof planetArrayIdx === 'number') {
        sphere.userData.planetIndex = planetArrayIdx;
      }
      group.add(sphere);
      group.userData.sphere = sphere;

      if (planet.hasRing) {
        const ringGeo = new THREE.RingGeometry(r * 1.32, r * 2.25, 64);
        const pos = ringGeo.attributes.position;
        const v3 = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++) {
          v3.fromBufferAttribute(pos, i);
          ringGeo.attributes.uv.setXY(i, (v3.length() - r * 1.32) / (r * 0.93), 0.5);
        }
        const ringMat = new THREE.MeshBasicMaterial({
          map: ringTex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2 - 0.35;
        ring.rotation.y = 0.2;
        group.add(ring);
      }

      if (planet.hasVerticalRing) {
        const ringGeo = new THREE.RingGeometry(r * 1.35, r * 1.65, 48);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x99f6e4,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.35,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.y = Math.PI / 3;
        ring.rotation.x = 0.15;
        group.add(ring);
      }

      if (planet.hasThinRing) {
        const ringGeo = new THREE.RingGeometry(r * 1.35, r * 1.55, 48);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x93c5fd,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.25,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2 - 0.3;
        group.add(ring);
      }

      return group;
    };

    useImperativeHandle(ref, () => ({
      zoom: (dir: number) => {
        const ctrl = cameraCtrlRef.current;
        if (stateRef.current.sceneMode === 'peta') {
          ctrl.targetCamZ = Math.max(24, Math.min(72, ctrl.targetCamZ + dir * 7));
        } else {
          ctrl.targetCamZ = Math.max(4.8, Math.min(13.5, ctrl.targetCamZ + dir * 1.3));
        }
      },
      resetCamera: () => {
        const ctrl = cameraCtrlRef.current;
        if (stateRef.current.sceneMode === 'peta') {
          ctrl.targetRotX = 0.45;
          ctrl.targetRotY = 0;
          ctrl.targetCamZ = window.innerWidth < 640 ? 54 : 44;
        } else {
          ctrl.targetRotX = 0.18;
          ctrl.targetRotY = 0;
          ctrl.targetCamZ = window.innerWidth < 640 ? 9.5 : 8.2;
        }
      },
    }));

    // Sync sceneMode changes
    useEffect(() => {
      const { coverGroup, solarSystemGroup, focusGroup, spaceshipGroup } = threeObjectsRef.current;
      if (!coverGroup || !solarSystemGroup || !focusGroup || !spaceshipGroup) return;

      coverGroup.visible = sceneMode === 'cover' || sceneMode === 'ambient';
      solarSystemGroup.visible = sceneMode === 'peta';
      focusGroup.visible = sceneMode === 'focus';
      spaceshipGroup.visible = sceneMode === 'cover' || sceneMode === 'peta' || sceneMode === 'ambient';

      const ctrl = cameraCtrlRef.current;
      if (sceneMode === 'peta') {
        ctrl.targetRotX = 0.48;
        ctrl.targetRotY = 0;
        ctrl.targetCamZ = window.innerWidth < 640 ? 54 : 44;
        solarSystemGroup.position.set(0, window.innerWidth < 640 ? 5.5 : 4.5, 0);
      } else if (sceneMode === 'focus') {
        ctrl.targetRotX = 0.18;
        ctrl.targetRotY = 0;
        ctrl.targetCamZ = window.innerWidth < 640 ? 9.5 : 8.2;
        updateFocusPosition();
      } else {
        ctrl.targetCamZ = 14;
      }
    }, [sceneMode]);

    // Rebuild focused planet when planetIndex changes
    useEffect(() => {
      const { focusGroup, planetTextures, ringTexture } = threeObjectsRef.current;
      if (!focusGroup || !planetTextures || !ringTexture) return;

      while (focusGroup.children.length > 0) {
        const child = focusGroup.children[0];
        focusGroup.remove(child);
        child.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.geometry.dispose();
            if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
            else m.material.dispose();
          }
        });
      }

      const planet = PLANETS_DATA[planetIndex] || PLANETS_DATA[0];
      const mesh = buildPlanetMesh(planet, planetTextures, ringTexture, planet.radius3D * 1.05);
      focusGroup.add(mesh);
      threeObjectsRef.current.focusPlanetMesh = mesh;
      updateFocusPosition();
    }, [planetIndex]);

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = detectSoftwareWebGL();
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        52,
        window.innerWidth / window.innerHeight,
        0.1,
        400,
      );
      camera.position.set(0, 1.5, 14);

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x030614, 1);

      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.touchAction = 'none';
      container.appendChild(renderer.domElement);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        setContextLost(true);
      };
      const handleContextRestored = () => {
        setContextLost(false);
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmremGenerator.dispose();

      // 3-point space lighting rig
      const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e1b4b, 0.75);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.4);
      keyLight.position.set(16, 10, 18);
      scene.add(keyLight);

      const rimLight = new THREE.PointLight(0x7b2cbf, 1.4, 140);
      rimLight.position.set(-18, -10, -10);
      scene.add(rimLight);

      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const textures: Record<string, THREE.CanvasTexture> = {
        matahari: createPlanetTexture('matahari', maxAniso),
      };
      PLANETS_DATA.forEach((p) => {
        textures[p.id] = createPlanetTexture(p.id, maxAniso);
      });
      const ringTex = createRingTexture(maxAniso);

      // Starfield
      const starCount = 2600;
      const starGeo = new THREE.BufferGeometry();
      const positions = new Float32Array(starCount * 3);
      const colors = new Float32Array(starCount * 3);
      const palette = [
        new THREE.Color(0xffffff),
        new THREE.Color(0x90e0ef),
        new THREE.Color(0xc77dff),
        new THREE.Color(0xffe5b4),
      ];
      for (let i = 0; i < starCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 240;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 180;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 220;
        const col = palette[i % palette.length];
        colors[i * 3] = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;
      }
      starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const starMat = new THREE.PointsMaterial({
        size: 0.42,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
      });
      const starField = new THREE.Points(starGeo, starMat);
      scene.add(starField);

      // Nebula clouds
      const nebulaGroup = new THREE.Group();
      const nebulaColors = [
        'rgba(123, 44, 191, 0.22)',
        'rgba(0, 180, 216, 0.18)',
        'rgba(59, 130, 246, 0.18)',
        'rgba(157, 78, 221, 0.16)',
      ];
      const nebulaTextures: THREE.CanvasTexture[] = [];
      for (let i = 0; i < 10; i++) {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const ctx = c.getContext('2d')!;
        const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
        g.addColorStop(0, nebulaColors[i % nebulaColors.length]);
        g.addColorStop(1, 'rgba(3, 6, 20, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 256);

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        nebulaTextures.push(tex);
        const mat = new THREE.SpriteMaterial({
          map: tex,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const sprite = new THREE.Sprite(mat);
        sprite.position.set(
          (Math.random() - 0.5) * 90,
          (Math.random() - 0.5) * 50,
          -45 - Math.random() * 45,
        );
        const scale = 32 + Math.random() * 35;
        sprite.scale.set(scale, scale, 1);
        nebulaGroup.add(sprite);
      }
      scene.add(nebulaGroup);

      // Cover group planets
      const coverGroup = new THREE.Group();
      const covEarth = buildPlanetMesh(PLANETS_DATA[2], textures, ringTex, 2.1);
      covEarth.position.set(-6.8, 2.2, -5);
      coverGroup.add(covEarth);

      const covSaturn = buildPlanetMesh(PLANETS_DATA[5], textures, ringTex, 1.75);
      covSaturn.position.set(7.5, -2.2, -7);
      coverGroup.add(covSaturn);

      const covMars = buildPlanetMesh(PLANETS_DATA[3], textures, ringTex, 1.15);
      covMars.position.set(5.5, 4.0, -10);
      coverGroup.add(covMars);
      scene.add(coverGroup);

      // Composite 3D Spaceship (8 distinct parts)
      const spaceshipGroup = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.72,
        roughness: 0.25,
      });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.8, 20), bodyMat);
      spaceshipGroup.add(body);

      const noseMat = new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        metalness: 0.45,
        roughness: 0.35,
      });
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 20), noseMat);
      nose.position.y = 1.26;
      spaceshipGroup.add(nose);

      const cockpitMat = new THREE.MeshStandardMaterial({
        color: 0x00f0ff,
        emissive: 0x00b4d8,
        emissiveIntensity: 0.9,
        roughness: 0.1,
        metalness: 0.2,
      });
      const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), cockpitMat);
      cockpit.position.set(0, 0.38, 0.22);
      spaceshipGroup.add(cockpit);

      const wingGeo = new THREE.BoxGeometry(0.08, 0.65, 0.55);
      const wingMat = new THREE.MeshStandardMaterial({
        color: 0x7b2cbf,
        metalness: 0.5,
        roughness: 0.35,
      });
      for (let i = 0; i < 3; i++) {
        const angle = (i * Math.PI * 2) / 3;
        const wing = new THREE.Mesh(wingGeo, wingMat);
        wing.position.set(Math.sin(angle) * 0.44, -0.58, Math.cos(angle) * 0.44);
        wing.rotation.y = angle;
        spaceshipGroup.add(wing);
      }

      const nozzleMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        metalness: 0.85,
        roughness: 0.3,
      });
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.32, 16), nozzleMat);
      nozzle.position.y = -1.02;
      spaceshipGroup.add(nozzle);

      const flameMat = new THREE.MeshBasicMaterial({
        color: 0xff9e00,
        transparent: true,
        opacity: 0.9,
      });
      const thrustFlame = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.85, 16), flameMat);
      thrustFlame.rotation.x = Math.PI;
      thrustFlame.position.y = -1.55;
      spaceshipGroup.add(thrustFlame);

      spaceshipGroup.rotation.z = -0.55;
      spaceshipGroup.rotation.x = 0.25;
      spaceshipGroup.position.set(0, 3.2, 2);
      scene.add(spaceshipGroup);

      // Solar system 3D group
      const solarSystemGroup = new THREE.Group();
      const sunMesh = new THREE.Mesh(
        new THREE.SphereGeometry(3.2, 36, 36),
        new THREE.MeshBasicMaterial({ map: textures.matahari }),
      );
      solarSystemGroup.add(sunMesh);

      const sunLight = new THREE.PointLight(0xffcf70, 2.2, 120);
      solarSystemGroup.add(sunLight);

      const solarOrbitMeshes: { mesh: THREE.Group; data: PlanetData; angle: number }[] = [];
      const clickableMeshes: THREE.Object3D[] = [];

      PLANETS_DATA.forEach((p, idx) => {
        const orbitRing = new THREE.Mesh(
          new THREE.RingGeometry(p.orbitDist - 0.04, p.orbitDist + 0.04, 96),
          new THREE.MeshBasicMaterial({
            color: 0x00f0ff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.18,
          }),
        );
        orbitRing.rotation.x = Math.PI / 2;
        solarSystemGroup.add(orbitRing);

        const miniRadius = Math.max(0.42, p.radius3D * 0.42);
        const pMesh = buildPlanetMesh(p, textures, ringTex, miniRadius, idx);
        const startAngle = idx * 0.95;
        pMesh.position.set(Math.cos(startAngle) * p.orbitDist, 0, Math.sin(startAngle) * p.orbitDist);
        solarSystemGroup.add(pMesh);
        solarOrbitMeshes.push({ mesh: pMesh, data: p, angle: startAngle });
        if (pMesh.userData.sphere) {
          clickableMeshes.push(pMesh.userData.sphere);
        }
      });
      solarSystemGroup.visible = false;
      scene.add(solarSystemGroup);

      // Focus planet group
      const focusGroup = new THREE.Group();
      focusGroup.visible = false;
      scene.add(focusGroup);

      threeObjectsRef.current = {
        coverGroup,
        solarSystemGroup,
        focusGroup,
        spaceshipGroup,
        planetTextures: textures,
        ringTexture: ringTex,
      };

      // Build initial focus mesh
      const initialPlanet = PLANETS_DATA[stateRef.current.planetIndex] || PLANETS_DATA[0];
      const initialFocusMesh = buildPlanetMesh(
        initialPlanet,
        textures,
        ringTex,
        initialPlanet.radius3D * 1.05,
      );
      focusGroup.add(initialFocusMesh);
      threeObjectsRef.current.focusPlanetMesh = initialFocusMesh;

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      // Pointer drag & click raycasting
      let isDragging = false;
      let dragDistance = 0;
      const prevPointer = { x: 0, y: 0 };
      const raycaster = new THREE.Raycaster();
      const ndcPointer = new THREE.Vector2();

      const onPointerDown = (x: number, y: number) => {
        const mode = stateRef.current.sceneMode;
        if (mode !== 'focus' && mode !== 'peta') return;
        isDragging = true;
        dragDistance = 0;
        prevPointer.x = x;
        prevPointer.y = y;
      };

      const onPointerMove = (x: number, y: number) => {
        if (!isDragging) return;
        const dx = x - prevPointer.x;
        const dy = y - prevPointer.y;
        dragDistance += Math.abs(dx) + Math.abs(dy);
        const ctrl = cameraCtrlRef.current;
        ctrl.targetRotY += dx * 0.008;
        ctrl.targetRotX = Math.max(-1.1, Math.min(1.1, ctrl.targetRotX + dy * 0.006));
        prevPointer.x = x;
        prevPointer.y = y;
      };

      const onPointerUp = (x: number, y: number) => {
        const wasClick = isDragging && dragDistance < 6;
        isDragging = false;
        if (wasClick && stateRef.current.sceneMode === 'peta' && stateRef.current.onSelectPlanetFromOrbit) {
          ndcPointer.x = (x / window.innerWidth) * 2 - 1;
          ndcPointer.y = -(y / window.innerHeight) * 2 + 1;
          raycaster.setFromCamera(ndcPointer, camera);
          const hits = raycaster.intersectObjects(clickableMeshes, false);
          if (hits.length > 0) {
            const pIdx = hits[0].object.userData.planetIndex;
            if (typeof pIdx === 'number') {
              stateRef.current.onSelectPlanetFromOrbit(pIdx);
            }
          }
        }
      };

      const handleMouseDown = (e: MouseEvent) => onPointerDown(e.clientX, e.clientY);
      const handleMouseMove = (e: MouseEvent) => onPointerMove(e.clientX, e.clientY);
      const handleMouseUp = (e: MouseEvent) => onPointerUp(e.clientX, e.clientY);

      const handleTouchStart = (e: TouchEvent) => {
        if (e.touches.length === 1) onPointerDown(e.touches[0].clientX, e.touches[0].clientY);
      };
      const handleTouchMove = (e: TouchEvent) => {
        if (e.touches.length === 1) onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
      };
      const handleTouchEnd = (e: TouchEvent) => {
        if (e.changedTouches.length === 1) {
          onPointerUp(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
        } else {
          isDragging = false;
        }
      };

      const domEl = renderer.domElement;
      domEl.addEventListener('mousedown', handleMouseDown);
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      domEl.addEventListener('touchstart', handleTouchStart, { passive: true });
      window.addEventListener('touchmove', handleTouchMove, { passive: true });
      window.addEventListener('touchend', handleTouchEnd);

      const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        if (stateRef.current.sceneMode === 'focus') {
          updateFocusPosition();
        }
      };
      window.addEventListener('resize', handleResize);

      // Animation loop with THREE.Clock and software-WebGL afterDraw pacing
      const clock = new THREE.Clock();
      let frameId = 0;
      let disposed = false;

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      const tick = () => {
        if (disposed) return;
        const delta = Math.min(clock.getDelta(), 0.1);
        const t = clock.getElapsedTime();
        const dtScale = delta * 60;
        const { sceneMode: mode, planetIndex: pIdx, rotationPaused: paused } = stateRef.current;

        starField.rotation.y += 0.00025 * dtScale;
        starField.rotation.x += 0.00008 * dtScale;

        if (spaceshipGroup.visible) {
          if (mode === 'cover') {
            spaceshipGroup.position.x = Math.cos(t * 0.65) * 4.5;
            spaceshipGroup.position.y = 2.8 + Math.sin(t * 1.4) * 0.65;
            spaceshipGroup.position.z = Math.sin(t * 0.65) * 2.5;
            spaceshipGroup.rotation.y = -t * 0.65;
          } else if (mode === 'peta') {
            spaceshipGroup.position.x = Math.cos(t * 0.45) * 15;
            spaceshipGroup.position.y = 7.5 + Math.sin(t * 1.2) * 1.1;
            spaceshipGroup.position.z = Math.sin(t * 0.45) * 15;
            spaceshipGroup.rotation.y = -t * 0.45;
          } else {
            spaceshipGroup.position.x = Math.cos(t * 0.35) * 8;
            spaceshipGroup.position.y = 3.5 + Math.sin(t * 0.9) * 0.8;
            spaceshipGroup.position.z = -6;
            spaceshipGroup.rotation.y = t * 0.4;
          }
          thrustFlame.scale.y = 0.85 + Math.sin(t * 28) * 0.28;
        }

        if (coverGroup.visible) {
          coverGroup.children.forEach((p, idx) => {
            p.rotation.y += (0.003 + idx * 0.0012) * dtScale;
          });
        }

        const ctrl = cameraCtrlRef.current;
        ctrl.currentCamZ = THREE.MathUtils.damp(ctrl.currentCamZ, ctrl.targetCamZ, 6, delta);
        ctrl.currentRotX = THREE.MathUtils.damp(ctrl.currentRotX, ctrl.targetRotX, 6, delta);
        ctrl.currentRotY = THREE.MathUtils.damp(ctrl.currentRotY, ctrl.targetRotY, 6, delta);
        camera.position.z = ctrl.currentCamZ;

        if (mode === 'peta') {
          solarSystemGroup.rotation.x = ctrl.currentRotX;
          solarSystemGroup.rotation.y = ctrl.currentRotY;
          if (!paused) {
            solarOrbitMeshes.forEach((item) => {
              item.angle += item.data.orbitSpeed * dtScale;
              item.mesh.position.x = Math.cos(item.angle) * item.data.orbitDist;
              item.mesh.position.z = Math.sin(item.angle) * item.data.orbitDist;
              const sp = item.mesh.userData.sphere as THREE.Mesh | undefined;
              if (sp) sp.rotation.y += item.data.rotSpeed * 1.8 * dtScale;
            });
          }
        }

        const activeFocusMesh = threeObjectsRef.current.focusPlanetMesh;
        if (mode === 'focus' && activeFocusMesh) {
          focusGroup.rotation.x = ctrl.currentRotX;
          focusGroup.rotation.y = ctrl.currentRotY;
          const sp = activeFocusMesh.userData.sphere as THREE.Mesh | undefined;
          if (!paused && sp) {
            const speed = PLANETS_DATA[pIdx]?.rotSpeed || 0.006;
            sp.rotation.y += speed * dtScale;
          }
        }

        renderer.render(scene, camera);

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        domEl.removeEventListener('mousedown', handleMouseDown);
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        domEl.removeEventListener('touchstart', handleTouchStart);
        window.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('touchend', handleTouchEnd);
        window.removeEventListener('resize', handleResize);
        domEl.removeEventListener('webglcontextlost', handleContextLost);
        domEl.removeEventListener('webglcontextrestored', handleContextRestored);

        scene.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
            const m = obj as THREE.Mesh;
            m.geometry?.dispose();
            if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
            else m.material?.dispose();
          }
        });
        Object.values(textures).forEach((t) => t.dispose());
        ringTex.dispose();
        nebulaTextures.forEach((t) => t.dispose());
        envTex.dispose();
        renderer.dispose();
        if (domEl.parentNode === container) {
          container.removeChild(domEl);
        }
      };
    }, []);

    return (
      <div
        ref={mountRef}
        aria-label="Visualisasi 3D Galaksi dan Tata Surya"
        className="fixed inset-0 z-0 w-full h-full bg-[#030614]"
      >
        {contextLost && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#030614]/90 text-cyan-200 text-sm">
            Memulihkan tampilan 3D luar angkasa...
          </div>
        )}
      </div>
    );
  },
);

SpaceCanvas3D.displayName = 'SpaceCanvas3D';
