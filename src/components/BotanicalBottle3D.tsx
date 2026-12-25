import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCw } from 'lucide-react';
import type { VesselType } from '../shared/types';

interface BotanicalBottle3DProps {
  name: string;
  categoryLabel: string;
  size: string;
  phRange?: string;
  vesselType: VesselType;
  vesselTint?: string;
  liquidTint?: string;
  accentHex?: string;
  theme?: 'dark' | 'light';
  fallbackImageUrl?: string;
  className?: string;
}

type CameraPreset = 'front' | 'quarter' | 'crown';

const PRESET_OFFSETS: Record<CameraPreset, THREE.Vector3> = {
  front: new THREE.Vector3(0, 1.55, 6.7),
  quarter: new THREE.Vector3(2.3, 2.0, 6.1),
  crown: new THREE.Vector3(1.8, 4.1, 4.8),
};

// Reusable scratch vectors outside animation/event loops
const _targetPos = new THREE.Vector3();

function tryGetWebGlContext(canvas: HTMLCanvasElement): {
  gl: WebGL2RenderingContext | WebGLRenderingContext;
  isSoftwareGl: boolean;
} | null {
  const attrs: WebGLContextAttributes = {
    alpha: true,
    antialias: true,
    depth: true,
    stencil: false,
    powerPreference: 'default',
    failIfMajorPerformanceCaveat: false,
  };

  let gl: WebGL2RenderingContext | WebGLRenderingContext | null = null;
  try {
    gl =
      (canvas.getContext('webgl2', attrs) as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl', attrs) as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl', attrs) as WebGLRenderingContext | null);
  } catch {
    return null;
  }

  if (!gl) return null;

  try {
    if (gl.isContextLost()) return null;
    if (!gl.getParameter(gl.VERSION)) return null;

    const baseRenderer = String(gl.getParameter(gl.RENDERER) || '');
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const unmasked = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '') : '';
    const gpu = unmasked || baseRenderer;

    if (/Disabled/i.test(baseRenderer) || /Disabled/i.test(unmasked)) {
      return null;
    }

    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { gl, isSoftwareGl };
  } catch {
    return null;
  }
}

function createApothecaryLabelTexture(
  name: string,
  categoryLabel: string,
  size: string,
  phRange: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Warm pearl-lavender apothecary paper (prevents glare washout)
  ctx.fillStyle = '#EFEAF6';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle horizontal fiber lines
  ctx.strokeStyle = 'rgba(83, 52, 127, 0.045)';
  ctx.lineWidth = 1;
  for (let y = 0; y < canvas.height; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Fine inner border framing the front face (centered at u = 0.5)
  const fx = 280;
  const fw = 464;
  ctx.strokeStyle = '#53347F';
  ctx.lineWidth = 4;
  ctx.strokeRect(fx, 44, fw, canvas.height - 88);
  ctx.strokeStyle = '#D99714';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(fx + 10, 54, fw - 20, canvas.height - 108);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#53347F';
  ctx.font = '600 22px Georgia, serif';
  ctx.fillText('VANYA EARTH', 512, 118);

  ctx.fillStyle = '#8351CE';
  ctx.font = '500 13px sans-serif';
  ctx.fillText(categoryLabel.toUpperCase() + '  ·  ' + phRange.toUpperCase(), 512, 152);

  // Gold hairline divider
  ctx.strokeStyle = '#D99714';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(432, 178);
  ctx.lineTo(592, 178);
  ctx.stroke();

  // Product title wrapped cleanly across max 2 lines
  ctx.fillStyle = '#1E1035';
  ctx.font = '700 34px Georgia, serif';
  const words = name.split(' ');
  let line1 = '';
  let line2 = '';
  for (const w of words) {
    if ((line1 + ' ' + w).trim().length <= 18 && !line2) {
      line1 = (line1 + ' ' + w).trim();
    } else {
      line2 = (line2 + ' ' + w).trim();
    }
  }
  if (line2) {
    ctx.fillText(line1, 512, 244);
    ctx.fillText(line2, 512, 286);
  } else {
    ctx.fillText(line1, 512, 266);
  }

  ctx.fillStyle = '#57534E';
  ctx.font = '400 15px sans-serif';
  ctx.fillText('Physiological Alkaline Formulation', 512, 344);
  ctx.fillText('Vegan · Sulfate-Free · Violet Glass', 512, 370);

  ctx.fillStyle = '#1E1035';
  ctx.font = '600 14px sans-serif';
  ctx.fillText(size, 512, 424);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.48,
  );
  grad.addColorStop(0, 'rgba(18, 8, 34, 0.52)');
  grad.addColorStop(0.55, 'rgba(18, 8, 34, 0.22)');
  grad.addColorStop(1, 'rgba(18, 8, 34, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function buildVesselGroup(
  props: {
    name: string;
    categoryLabel: string;
    size: string;
    phRange: string;
    vesselType: VesselType;
    vesselTint: string;
    liquidTint: string;
    accentHex: string;
  },
  isSoftwareGl: boolean,
  maxAnisotropy: number,
): { group: THREE.Group; droplets: THREE.Group; disposables: Array<{ dispose: () => void }> } {
  const group = new THREE.Group();
  const droplets = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(props.vesselTint),
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 1.0,
    transmission: isSoftwareGl ? 0 : 0.62,
    transparent: true,
    opacity: isSoftwareGl ? 0.86 : 0.96,
    ior: 1.54,
    thickness: 0.55,
    attenuationColor: new THREE.Color(props.vesselTint),
    attenuationDistance: 1.2,
  });
  disposables.push(glassMat);

  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(props.liquidTint),
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.8,
  });
  disposables.push(liquidMat);

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xdca43b,
    metalness: 0.94,
    roughness: 0.22,
  });
  disposables.push(goldMat);

  const matteCapMat = new THREE.MeshStandardMaterial({
    color: 0x1a1226,
    metalness: 0.18,
    roughness: 0.72,
  });
  disposables.push(matteCapMat);

  const labelTex = createApothecaryLabelTexture(
    props.name,
    props.categoryLabel,
    props.size,
    props.phRange,
    maxAnisotropy,
  );
  disposables.push(labelTex);

  const labelMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: labelTex,
    roughness: 0.96,
    metalness: 0.0,
    envMapIntensity: 0.18,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  disposables.push(labelMat);

  if (props.vesselType === 'pump') {
    // Apothecary pump bottle profile via LatheGeometry
    const profile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.58, 0.0),
      new THREE.Vector2(0.66, 0.06),
      new THREE.Vector2(0.68, 0.16),
      new THREE.Vector2(0.68, 1.56),
      new THREE.Vector2(0.64, 1.76),
      new THREE.Vector2(0.46, 1.98),
      new THREE.Vector2(0.24, 2.08),
      new THREE.Vector2(0.24, 2.28),
      new THREE.Vector2(0.18, 2.28),
    ];
    const bodyGeo = new THREE.LatheGeometry(profile, 40);
    const body = new THREE.Mesh(bodyGeo, glassMat);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    disposables.push(bodyGeo);

    // Inner liquid column
    const innerGeo = new THREE.CylinderGeometry(0.59, 0.59, 1.48, 32);
    const inner = new THREE.Mesh(innerGeo, liquidMat);
    inner.position.y = 0.84;
    group.add(inner);
    disposables.push(innerGeo);

    // Paper apothecary wrap label facing +Z
    const labelGeo = new THREE.CylinderGeometry(0.688, 0.688, 0.92, 48, 1, true, Math.PI, Math.PI * 2);
    const label = new THREE.Mesh(labelGeo, labelMat);
    label.position.y = 0.92;
    group.add(label);
    disposables.push(labelGeo);

    // Ribbed gold collar ring
    const collarGeo = new THREE.CylinderGeometry(0.27, 0.28, 0.26, 36);
    const collar = new THREE.Mesh(collarGeo, goldMat);
    collar.position.y = 2.34;
    collar.castShadow = true;
    group.add(collar);
    disposables.push(collarGeo);

    // Matte obsidian neck & plunger stem
    const neckGeo = new THREE.CylinderGeometry(0.16, 0.18, 0.2, 28);
    const neck = new THREE.Mesh(neckGeo, matteCapMat);
    neck.position.y = 2.54;
    group.add(neck);
    disposables.push(neckGeo);

    // Pump head cap
    const headGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.14, 28);
    const head = new THREE.Mesh(headGeo, goldMat);
    head.position.y = 2.68;
    group.add(head);
    disposables.push(headGeo);

    // Graceful curved dispenser spout
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 2.68, 0.08),
      new THREE.Vector3(0.0, 2.68, 0.42),
      new THREE.Vector3(0.0, 2.61, 0.62),
      new THREE.Vector3(0.0, 2.50, 0.66),
    ]);
    const spoutGeo = new THREE.TubeGeometry(curve, 18, 0.045, 12, false);
    const spout = new THREE.Mesh(spoutGeo, goldMat);
    spout.castShadow = true;
    group.add(spout);
    disposables.push(spoutGeo);
  } else if (props.vesselType === 'dropper') {
    // Sculpted elixir dropper bottle
    const profile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.56, 0.0),
      new THREE.Vector2(0.66, 0.07),
      new THREE.Vector2(0.68, 0.18),
      new THREE.Vector2(0.68, 1.24),
      new THREE.Vector2(0.62, 1.48),
      new THREE.Vector2(0.42, 1.7),
      new THREE.Vector2(0.24, 1.78),
      new THREE.Vector2(0.24, 1.98),
      new THREE.Vector2(0.18, 1.98),
    ];
    const bodyGeo = new THREE.LatheGeometry(profile, 40);
    const body = new THREE.Mesh(bodyGeo, glassMat);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    disposables.push(bodyGeo);

    // Glowing golden botanical nectar core
    const innerGeo = new THREE.CylinderGeometry(0.58, 0.58, 1.18, 32);
    const inner = new THREE.Mesh(innerGeo, liquidMat);
    inner.position.y = 0.68;
    group.add(inner);
    disposables.push(innerGeo);

    // Apothecary label centered facing +Z
    const labelGeo = new THREE.CylinderGeometry(0.688, 0.688, 0.78, 48, 1, true, Math.PI, Math.PI * 2);
    const label = new THREE.Mesh(labelGeo, labelMat);
    label.position.y = 0.74;
    group.add(label);
    disposables.push(labelGeo);

    // Heavy brushed gold collar
    const collarGeo = new THREE.CylinderGeometry(0.28, 0.29, 0.34, 36);
    const collar = new THREE.Mesh(collarGeo, goldMat);
    collar.position.y = 2.04;
    collar.castShadow = true;
    group.add(collar);
    disposables.push(collarGeo);

    // Subtle matte trim ring
    const ringGeo = new THREE.TorusGeometry(0.285, 0.018, 10, 32);
    const ring = new THREE.Mesh(ringGeo, matteCapMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.9;
    group.add(ring);
    disposables.push(ringGeo);

    // Dropper squeeze bulb
    const bulbGeo = new THREE.CapsuleGeometry(0.155, 0.28, 12, 24);
    const bulb = new THREE.Mesh(bulbGeo, matteCapMat);
    bulb.position.y = 2.42;
    bulb.castShadow = true;
    group.add(bulb);
    disposables.push(bulbGeo);
  } else {
    // Wide violet glass apothecary jar (Bathing Salt / Conditioners)
    const profile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.76, 0.0),
      new THREE.Vector2(0.86, 0.08),
      new THREE.Vector2(0.88, 0.2),
      new THREE.Vector2(0.88, 1.18),
      new THREE.Vector2(0.82, 1.32),
      new THREE.Vector2(0.74, 1.38),
      new THREE.Vector2(0.74, 1.5),
      new THREE.Vector2(0.66, 1.5),
    ];
    const bodyGeo = new THREE.LatheGeometry(profile, 44);
    const body = new THREE.Mesh(bodyGeo, glassMat);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    disposables.push(bodyGeo);

    // Inner bath salt crystals / botanical cream mass
    const fillGeo = new THREE.CylinderGeometry(0.77, 0.77, 1.02, 32);
    const fillMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(props.liquidTint),
      roughness: 0.78,
      metalness: 0.05,
    });
    const fill = new THREE.Mesh(fillGeo, fillMat);
    fill.position.y = 0.62;
    group.add(fill);
    disposables.push(fillGeo, fillMat);

    // Wrap label centered facing +Z
    const labelGeo = new THREE.CylinderGeometry(0.888, 0.888, 0.72, 48, 1, true, Math.PI, Math.PI * 2);
    const label = new THREE.Mesh(labelGeo, labelMat);
    label.position.y = 0.72;
    group.add(label);
    disposables.push(labelGeo);

    // Lid trim ring in brushed gold
    const rimGeo = new THREE.TorusGeometry(0.8, 0.028, 12, 44);
    const rim = new THREE.Mesh(rimGeo, goldMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 1.44;
    group.add(rim);
    disposables.push(rimGeo);

    // Wide matte apothecary lid
    const lidGeo = new THREE.CylinderGeometry(0.83, 0.83, 0.24, 44);
    const lid = new THREE.Mesh(lidGeo, matteCapMat);
    lid.position.y = 1.58;
    lid.castShadow = true;
    group.add(lid);
    disposables.push(lidGeo);

    // Brushed gold lid medallion disc
    const discGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.03, 36);
    const disc = new THREE.Mesh(discGeo, goldMat);
    disc.position.y = 1.71;
    group.add(disc);
    disposables.push(discGeo);
  }

  // Orbiting translucent botanical oil / water droplets around the vessel
  const dropGeo = new THREE.SphereGeometry(0.065, 16, 16);
  const dropMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(props.accentHex),
    roughness: 0.05,
    metalness: 0.35,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.82,
  });
  disposables.push(dropGeo, dropMat);

  const dropConfigs = [
    { x: -1.25, y: 0.95, z: 0.45, s: 1.15 },
    { x: 1.32, y: 1.42, z: -0.35, s: 0.85 },
    { x: 1.15, y: 0.58, z: 0.72, s: 1.35 },
    { x: -1.1, y: 1.88, z: -0.5, s: 0.72 },
    { x: 0.72, y: 2.38, z: 0.55, s: 0.65 },
    { x: -0.78, y: 0.42, z: 1.05, s: 0.9 },
  ];
  for (const cfg of dropConfigs) {
    const mesh = new THREE.Mesh(dropGeo, dropMat);
    mesh.position.set(cfg.x, cfg.y, cfg.z);
    mesh.scale.setScalar(cfg.s);
    droplets.add(mesh);
  }

  return { group, droplets, disposables };
}

export function BotanicalBottle3D({
  name,
  categoryLabel,
  size,
  phRange = 'pH 7.4–7.8',
  vesselType,
  vesselTint = '#361c5c',
  liquidTint = '#6c48a1',
  accentHex = '#f5b942',
  theme = 'dark',
  fallbackImageUrl,
  className = '',
}: BotanicalBottle3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const presetRef = useRef<CameraPreset>('quarter');
  const autoSpinRef = useRef<boolean>(true);
  const [preset, setPreset] = useState<CameraPreset>('quarter');
  const [autoSpin, setAutoSpin] = useState(true);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);

  const controlsTriggerRef = useRef<{
    setCameraPreset: (next: CameraPreset) => void;
    setAutoSpin: (val: boolean) => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    const glResult = tryGetWebGlContext(canvas);
    if (!glResult) {
      setWebglFailed(true);
      return;
    }

    const { gl, isSoftwareGl } = glResult;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        context: gl,
        antialias: !isSoftwareGl,
        powerPreference: 'default',
        alpha: true,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglFailed(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);

    const bgHex = theme === 'dark' ? 0x17092c : 0xf5f2fa;
    const width = container.clientWidth || 480;
    const height = container.clientHeight || 480;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = theme === 'dark' ? 1.18 : 1.06;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(bgHex, 1);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('data-testid', 'vanya-3d-canvas');
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 8, 18);

    // Mandatory studio environment map for glass & brushed gold
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.copy(PRESET_OFFSETS.quarter);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.96, 0);
    controls.enablePan = false;
    controls.minDistance = 4.0;
    controls.maxDistance = 9.0;
    controls.maxPolarAngle = Math.PI / 2 + 0.04;
    controls.minPolarAngle = 0.25;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.update();

    // Warm/cool balanced 3-point studio rig
    const hemi = new THREE.HemisphereLight(
      theme === 'dark' ? 0xd8c8f5 : 0xfaf8ff,
      theme === 'dark' ? 0x261342 : 0xcfc4e0,
      theme === 'dark' ? 1.05 : 1.2,
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, theme === 'dark' ? 1.65 : 1.45);
    keyLight.position.set(4.5, 6.2, 4.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -3;
      keyLight.shadow.camera.right = 3;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -2;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb69fdc, theme === 'dark' ? 2.1 : 1.4);
    rimLight.position.set(-4.2, 3.4, -3.6);
    scene.add(rimLight);

    // Sculpted circular stone plinth
    const plinthGeo = new THREE.CylinderGeometry(1.72, 1.84, 0.24, 56);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: theme === 'dark' ? 0x25143f : 0xe9e3f2,
      roughness: 0.78,
      metalness: 0.08,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.12;
    plinth.receiveShadow = true;
    scene.add(plinth);

    const plinthRimGeo = new THREE.TorusGeometry(1.72, 0.012, 8, 56);
    const plinthRimMat = new THREE.MeshStandardMaterial({
      color: 0xdca43b,
      metalness: 0.9,
      roughness: 0.28,
    });
    const plinthRim = new THREE.Mesh(plinthRimGeo, plinthRimMat);
    plinthRim.rotation.x = Math.PI / 2;
    plinthRim.position.y = 0.002;
    scene.add(plinthRim);

    // Soft radial contact shadow directly beneath vessel
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(2.3, 2.3);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: theme === 'dark' ? 0.78 : 0.45,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.016;
    scene.add(contactShadow);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);
    const { group: vessel, droplets, disposables } = buildVesselGroup(
      {
        name,
        categoryLabel,
        size,
        phRange,
        vesselType,
        vesselTint,
        liquidTint,
        accentHex,
      },
      isSoftwareGl,
      maxAniso,
    );
    scene.add(vessel);
    scene.add(droplets);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let transitionActive = false;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const delta = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        elapsed += delta;

        if (transitionActive) {
          _targetPos.copy(PRESET_OFFSETS[presetRef.current]);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 6, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 6, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 6, delta);
          if (camera.position.distanceTo(_targetPos) < 0.03) {
            camera.position.copy(_targetPos);
            transitionActive = false;
          }
        }

        if (!isSoftwareGl && autoSpinRef.current) {
          vessel.rotation.y += delta * 0.28;
          droplets.rotation.y -= delta * 0.16;
          droplets.position.y = Math.sin(elapsed * 1.1) * 0.06;
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (renderDirty || transitionActive || (!isSoftwareGl && autoSpinRef.current)) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', () => {
      transitionActive = false;
    });

    controlsTriggerRef.current = {
      setCameraPreset: (next: CameraPreset) => {
        presetRef.current = next;
        transitionActive = true;
        requestRender();
      },
      setAutoSpin: (val: boolean) => {
        autoSpinRef.current = val;
        if (val) requestRender();
      },
    };

    // Initial render
    requestRender();

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      canvas.removeEventListener('webglcontextlost', handleContextLost, false);
      resizeObserver.disconnect();
      controls.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      plinthRimGeo.dispose();
      plinthRimMat.dispose();
      shadowTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      envTarget.dispose();
      for (const d of disposables) {
        d.dispose();
      }
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, [name, categoryLabel, size, phRange, vesselType, vesselTint, liquidTint, accentHex, theme]);

  const handlePreset = (next: CameraPreset) => {
    setPreset(next);
    controlsTriggerRef.current?.setCameraPreset(next);
  };

  const handleSpinToggle = () => {
    const next = !autoSpin;
    setAutoSpin(next);
    controlsTriggerRef.current?.setAutoSpin(next);
  };

  if (webglFailed) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden select-none ${
          theme === 'dark' ? 'bg-plum-night text-lilac-soft' : 'bg-whisper text-plum-deep'
        } ${className}`}
        data-testid="vanya-3d-fallback"
      >
        {fallbackImageUrl ? (
          <>
            <img
              src={fallbackImageUrl}
              alt={name}
              className="h-full w-full object-cover"
            />
            <div
              className={`pointer-events-none absolute inset-0 ${
                theme === 'dark'
                  ? 'bg-gradient-to-t from-plum-night/90 via-plum-night/20 to-plum-night/35'
                  : 'bg-gradient-to-t from-plum-night/70 via-transparent to-transparent'
              }`}
            />
            <div className="pointer-events-none absolute top-4 left-5 text-xs tracking-wide text-white/90">
              {categoryLabel} · {phRange}
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 text-white">
              <p className="font-display text-xl tracking-tight">{name}</p>
              <p className="mt-0.5 text-xs text-white/80">
                {size} · Violet Apothecary Glass
              </p>
            </div>
          </>
        ) : (
          <div className="p-8 text-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 120 180"
              className="mx-auto mb-4 h-36 w-24"
              fill="none"
            >
              <ellipse cx="60" cy="164" rx="34" ry="8" fill={vesselTint} opacity="0.45" />
              {vesselType === 'jar' ? (
                <>
                  <rect x="26" y="72" width="68" height="84" rx="14" fill={vesselTint} stroke={accentHex} strokeWidth="1.5" />
                  <rect x="30" y="54" width="60" height="20" rx="4" fill="#1a1226" />
                  <rect x="36" y="96" width="48" height="36" rx="2" fill="#EFEAF6" />
                </>
              ) : vesselType === 'dropper' ? (
                <>
                  <rect x="34" y="66" width="52" height="90" rx="14" fill={vesselTint} stroke={accentHex} strokeWidth="1.5" />
                  <rect x="48" y="42" width="24" height="24" rx="3" fill="#dca43b" />
                  <rect x="52" y="18" width="16" height="28" rx="8" fill="#1a1226" />
                  <rect x="40" y="96" width="40" height="38" rx="2" fill="#EFEAF6" />
                </>
              ) : (
                <>
                  <rect x="34" y="58" width="52" height="98" rx="14" fill={vesselTint} stroke={accentHex} strokeWidth="1.5" />
                  <rect x="48" y="38" width="24" height="20" rx="3" fill="#dca43b" />
                  <path d="M54 38V24h12v14" stroke="#1a1226" strokeWidth="6" strokeLinecap="round" />
                  <path d="M60 22h24c6 0 10 4 10 10" stroke="#dca43b" strokeWidth="5" strokeLinecap="round" />
                  <rect x="40" y="88" width="40" height="44" rx="2" fill="#EFEAF6" />
                </>
              )}
            </svg>
            <p className="font-display text-xl">{name}</p>
            <p className="mt-1 text-xs opacity-75">
              {categoryLabel} · {size} · {phRange}
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden select-none ${
        theme === 'dark' ? 'bg-plum-night' : 'bg-whisper'
      } ${className}`}
      data-testid="vanya-3d-viewport"
    >
      {/* Dedicated isolated WebGL mount div */}
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Minimal unobtrusive top label */}
      <div
        className={`pointer-events-none absolute top-4 left-5 text-xs tracking-wide ${
          theme === 'dark' ? 'text-lilac-soft/80' : 'text-ink-subtle'
        }`}
      >
        Drag to inspect vessel · {phRange}
      </div>

      {/* Collapsible sleek bottom dock (zero backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 flex flex-col items-center px-3">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          aria-expanded={dockOpen}
          className={`pointer-events-auto mb-1.5 inline-flex items-center gap-1 rounded-t-md px-3 py-1 text-[11px] font-medium transition-colors ${
            theme === 'dark'
              ? 'bg-[#21123b]/95 text-lilac-soft border border-b-0 border-iris-light/25 hover:text-white'
              : 'bg-white/95 text-plum-deep border border-b-0 border-lilac-border hover:bg-mist'
          }`}
        >
          {dockOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
          <span>{dockOpen ? 'Hide Controls' : 'Show Controls'}</span>
        </button>

        {dockOpen && (
          <div
            className={`pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 ${
              theme === 'dark'
                ? 'bg-[#21123b]/95 border-iris-light/25 text-lilac-soft'
                : 'bg-white/95 border-lilac-border text-plum-deep'
            }`}
          >
            {(['front', 'quarter', 'crown'] as CameraPreset[]).map((view) => {
              const active = preset === view;
              return (
                <button
                  key={view}
                  type="button"
                  onClick={() => handlePreset(view)}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                    active
                      ? 'bg-violet-royal text-white'
                      : theme === 'dark'
                        ? 'text-lilac-soft/85 hover:bg-white/10 hover:text-white'
                        : 'text-ink-secondary hover:bg-mist hover:text-plum-deep'
                  }`}
                >
                  {view === 'quarter' ? 'Three-Quarter' : view === 'front' ? 'Front' : 'Crown'}
                </button>
              );
            })}
            <span
              aria-hidden="true"
              className={`mx-1 h-4 w-px ${theme === 'dark' ? 'bg-iris-light/25' : 'bg-lilac-border'}`}
            />
            <button
              type="button"
              onClick={handleSpinToggle}
              aria-pressed={autoSpin}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                autoSpin
                  ? theme === 'dark'
                    ? 'bg-gold/25 text-gold-soft'
                    : 'bg-violet-royal/10 text-violet-royal'
                  : theme === 'dark'
                    ? 'text-lilac-soft/75 hover:bg-white/10'
                    : 'text-ink-muted hover:bg-mist'
              }`}
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>{autoSpin ? 'Auto-Rotate On' : 'Auto-Rotate Off'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
