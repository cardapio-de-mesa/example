import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useLoader } from '@react-three/fiber';
import {
  CanvasTexture,
  Color,
  InstancedMesh,
  Object3D,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
} from 'three';
import type { Texture } from 'three';

import colaCan from '../../restaurants/donquiloxote/products/drink-textures/cola-can.webp?url';
import guaranaCan from '../../restaurants/donquiloxote/products/drink-textures/guarana-can.webp?url';
import colaBottle from '../../restaurants/donquiloxote/products/drink-textures/cola-bottle.webp?url';
import waterBottle from '../../restaurants/donquiloxote/products/drink-textures/water-bottle.webp?url';
import orangePulp from '../../restaurants/donquiloxote/products/drink-textures/orange-pulp.webp?url';
import studioPlate from '../../restaurants/donquiloxote/products/drink-textures/studio-walnut.webp?url';

export const drinks = {
  'cola-can': { type: 'can', label: colaCan, shell: '#be1418', liquid: '#301307', stream: '#74401e', foam: '#c28b51', patch: 0.34 },
  'guarana-can': { type: 'can', label: guaranaCan, shell: '#0e762c', liquid: '#9a480c', stream: '#ba742e', foam: '#dca55d', patch: 0.34 },
  'cola-bottle': { type: 'bottle', label: colaBottle, shell: '#441a0b', band: '#cf1519', liquid: '#301307', stream: '#74401e', foam: '#c28b51', patch: 0.29 },
  'water-bottle': { type: 'water', label: waterBottle, shell: '#d2e0ed', band: '#175298', liquid: '#d9edf0', stream: '#d9edf0', foam: null, patch: 0.34 },
  orange: { type: 'orange', label: orangePulp, shell: '#f3780a', liquid: '#f18206', stream: '#f7a01a', foam: '#efa22d', patch: 1 },
} as const;

export type DrinkKey = keyof typeof drinks;
export function toDrinkKey(value: string): DrinkKey {
  return Object.hasOwn(drinks, value) ? value as DrinkKey : 'cola-can';
}

const lathe = (points: [number, number][]) => points.map(([radius, y]) => new Vector2(radius, y));
const canBody = lathe([
  [0, -2.03], [.42, -2.03], [.49, -2.00], [.52, -1.95], [.52, -1.86],
  [.525, -1.79], [.525, -.27], [.514, -.20], [.477, -.10], [.477, -.053], [0, -.053],
]);
const colaShape = lathe([
  [0, -2.81], [.30, -2.81], [.44, -2.79], [.51, -2.71], [.55, -2.55],
  [.54, -2.42], [.49, -2.17], [.48, -2.01], [.51, -1.79], [.55, -1.63],
  [.55, -1.00], [.52, -.82], [.45, -.66], [.34, -.49], [.25, -.36],
  [.18, -.26], [.166, -.19], [.166, -.073], [.171, -.028], [.148, -.018],
  [.125, -.034], [.122, -.18],
]);
const waterShape = lathe([
  [0,-2.64], [.35,-2.64], [.50,-2.61], [.53,-2.55], [.53,-2.44],
  [.49,-2.37], [.52,-2.31], [.50,-2.24], [.52,-2.17], [.49,-2.10],
  [.51,-2.03], [.49,-1.94], [.51,-1.87], [.49,-1.78], [.515,-1.70],
  [.52,-1.59], [.535,-1.55], [.52,-1.50], [.52,-1.03], [.535,-.99],
  [.52,-.94], [.50,-.83], [.47,-.73], [.40,-.64], [.32,-.56],
  [.23,-.46], [.185,-.36], [.171,-.29], [.171,-.065], [.169,-.031],
  [.146,-.027], [.126,-.049], [.124,-.28],
]);
const glass = lathe([
  [0,.025], [.31,.025], [.385,.041], [.423,.073], [.434,.12],
  [.439,.205], [.484,1.655], [.49,1.78], [.487,1.805], [.470,1.807],
  [.463,1.784], [.452,1.53], [.415,.264], [.387,.200], [0,.20],
]).map((point) => new Vector2(point.x * .9, point.y));

function createTexture(width: number, height: number, render: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (context) render(context);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function seed(index: number) {
  const value = Math.sin(index * 12.9898 + 23.175) * 43758.5453;
  return value - Math.floor(value);
}

function shadowTexture() {
  return createTexture(128, 128, (ctx) => {
    const dark = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    dark.addColorStop(0, '#00000099');
    dark.addColorStop(.38, '#00000066');
    dark.addColorStop(1, '#00000000');
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, 128, 128);
  });
}

function peelTexture() {
  const texture = createTexture(256, 128, (ctx) => {
    ctx.fillStyle = '#cf5608';
    ctx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 14200; i++) {
      const x = seed(i + 21) * 256;
      const y = seed(i + 17532) * 128;
      ctx.fillStyle = i % 3 === 0 ? '#6c230e64' : i % 3 === 1 ? '#ffa94268' : '#98340835';
      ctx.beginPath();
      ctx.arc(x, y, .18 + seed(i + 47207) * .8, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  texture.wrapS = RepeatWrapping;
  return texture;
}

function wrapLabel(image: CanvasImageSource, base: string, patch: number) {
  return createTexture(1024, 512, (context) => {
    context.fillStyle = base;
    context.fillRect(0, 0, 1024, 512);
    const label = document.createElement('canvas');
    label.width = 1024;
    label.height = 512;
    const patchContext = label.getContext('2d');
    if (!patchContext) return;
    const left = (1 - patch) * 512;
    const width = patch * 1024;
    patchContext.drawImage(image, left, 0, width, 512);
    const sides = patchContext.createLinearGradient(left, 0, left + width, 0);
    sides.addColorStop(0, '#0000');
    sides.addColorStop(.07, '#000');
    sides.addColorStop(.93, '#000');
    sides.addColorStop(1, '#0000');
    patchContext.globalCompositeOperation = 'destination-in';
    patchContext.fillStyle = sides;
    patchContext.fillRect(0, 0, 1024, 512);
    context.drawImage(label, 0, 0);
  });
}

const allProfiles = Array.from({ length: 84 }, (_, index) => ({
  angle: Math.PI * 2 * seed(31 + index),
  y: seed(23 + index),
  size: .005 + seed(452 + index) ** 2 * .023,
}));

function Condensation({ bottle, water }: { bottle: boolean; water: boolean }) {
  const ref = useRef<InstancedMesh>(null);
  const tint = useMemo(() => new Color(water ? '#e5f6ff' : '#ffdec5'), [water]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const drop = new Object3D();
    for (const [index, { angle, y, size }] of allProfiles.entries()) {
      const height = bottle ? -2.60 + y * 2.14 : -1.83 + y * 1.59;
      const profile = water ? waterShape : colaShape;
      const boundary = bottle ? profile.findIndex((point) => point.y >= height) : -1;
      const bottom = profile[boundary - 1];
      const top = profile[boundary];
      const radius = bottom && top
        ? bottom.x + (top.x - bottom.x) * (height - bottom.y) / (top.y - bottom.y)
        : .527;
      drop.position.set(Math.sin(angle) * radius, height, Math.cos(angle) * radius);
      drop.scale.set(.86 * size, 1.13 * size, .86 * size);
      drop.updateMatrix();
      mesh.setMatrixAt(index, drop.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [bottle, water]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, allProfiles.length]}>
      <sphereGeometry args={[1, 7, 5]} />
      <meshPhysicalMaterial color={tint} roughness={.10} transparent opacity={.46} metalness={.08} clearcoat={1} />
    </instancedMesh>
  );
}

export function Studio({ glassX }: { glassX: number }) {
  const backdrop = useLoader(TextureLoader, studioPlate);
  backdrop.colorSpace = SRGBColorSpace;
  const shadow = useMemo(shadowTexture, []);
  useEffect(() => () => shadow.dispose(), [shadow]);
  return (
    <>
      <primitive object={backdrop} attach="background" />
      <ambientLight intensity={.22} />
      <directionalLight position={[-3, 5, 4]} intensity={2.1} color="#fff1df" />
      <directionalLight position={[2.8, 3.8, -3]} intensity={2.65} color="#ffc18d" />
      <directionalLight position={[3.3, 3, 3]} intensity={.52} color="#e4edff" />
      <mesh position={[glassX, -.014, .016]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.9, 2.35]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[-1.12, -.015, .05]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.93, 1.54]} />
        <meshBasicMaterial map={shadow} transparent opacity={.72} depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
}

function MetalRing({ radius, y, thickness }: { radius: number; y: number; thickness: number }) {
  return <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, y, 0]}>
    <torusGeometry args={[radius, thickness, 8, 52]} />
    <meshPhysicalMaterial color="#d6d6d2" roughness={.24} metalness={.92} clearcoat={.2} />
  </mesh>;
}

function Can({ label, color }: { label: Texture; color: string }) {
  return (
    <group rotation-y={Math.PI + .20}>
      <mesh>
        <latheGeometry args={[canBody, 64]} />
        <meshPhysicalMaterial color={color} metalness={.54} roughness={.24} clearcoat={.62} />
      </mesh>
      <mesh position={[0, -1.029, 0]}>
        <cylinderGeometry args={[.527, .527, 1.575, 64, 1, true]} />
        <meshPhysicalMaterial map={label} metalness={.2} roughness={.30} clearcoat={.68} />
      </mesh>
      <mesh position={[0, -.048, 0]}>
        <cylinderGeometry args={[.472, .475, .048, 64]} />
        <meshPhysicalMaterial color="#b9bdbd" metalness={.88} roughness={.29} />
      </mesh>
      <MetalRing radius={.476} y={-.025} thickness={.026} />
      <MetalRing radius={.448} y={-2.006} thickness={.025} />
      <mesh position={[0, -.019, -.245]} rotation={[-Math.PI / 2, 0, 0]} scale={[.8, 1.16, 1]}>
        <circleGeometry args={[.155, 36]} />
        <meshStandardMaterial color="#241510" roughness={.56} metalness={.15} />
      </mesh>
      <mesh position={[0, -.004, .073]} rotation={[-Math.PI / 2, 0, 0]} scale={[.74, 1.3, .8]}>
        <torusGeometry args={[.119, .031, 8, 32]} />
        <meshPhysicalMaterial color="#cfced1" roughness={.26} metalness={.88} />
      </mesh>
      <Condensation bottle={false} water={false} />
    </group>
  );
}

function Bottle({ label, water }: { label: Texture; water: boolean }) {
  return (
    <group rotation-y={Math.PI + .20}>
      <mesh>
        <latheGeometry args={[water ? waterShape : colaShape, 64]} />
        {water
          ? <meshPhysicalMaterial color="#e3f0ff" roughness={.065} envMapIntensity={.54}
            clearcoat={.78} transmission={.98} thickness={.095} ior={1.34} />
          : <meshPhysicalMaterial color="#4f1908" roughness={.18} clearcoat={.92}
            transmission={.38} thickness={.60} attenuationColor="#803815" attenuationDistance={.42} />}
      </mesh>
      <mesh position={[0, water ? -1.275 : -1.319, 0]}>
        <cylinderGeometry args={water ? [.524, .524, .515, 64, 1, true] : [.553, .553, .59, 64, 1, true]} />
        <meshPhysicalMaterial map={label} roughness={.31} metalness={.12} clearcoat={.49} />
      </mesh>
      {[.09, .143, .202].map((y) => <mesh key={y} position={[0, -y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[.176, .014, 7, 48]} />
        <meshPhysicalMaterial color={water ? '#407fac' : '#a43824'} roughness={.21} clearcoat={.59} />
      </mesh>)}
      <mesh position={[0, -.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[.15, .027, 9, 48]} />
        <meshPhysicalMaterial color={water ? '#c5e1ed' : '#984c2e'} roughness={.14} clearcoat={.85} />
      </mesh>
      <Condensation bottle water={water} />
    </group>
  );
}

function Orange({ texture }: { texture: Texture }) {
  const peel = useMemo(peelTexture, []);
  useEffect(() => () => peel.dispose(), [peel]);
  return (
    <group rotation-x={-1.04}>
      <mesh>
        <sphereGeometry args={[.65, 64, 34, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial map={peel} bumpMap={peel} bumpScale={.027} roughness={.76} clearcoat={.14} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -.009, 0]}>
        <circleGeometry args={[.65, 72]} />
        <meshPhysicalMaterial map={texture} bumpMap={texture} bumpScale={.019} roughness={.39} clearcoat={.25} alphaTest={.16} />
      </mesh>
    </group>
  );
}

export function Container({ kind }: { kind: DrinkKey }) {
  const model = drinks[kind];
  const source = useLoader(TextureLoader, model.label);
  const texture = useMemo(() => {
    if (model.type === 'orange') {
      source.colorSpace = SRGBColorSpace;
      source.needsUpdate = true;
      return source;
    }
    return wrapLabel(source.image, 'band' in model ? model.band : model.shell, model.patch);
  }, [source, model]);
  useEffect(() => () => { if (texture !== source) texture.dispose(); }, [source, texture]);
  if (model.type === 'orange') return <Orange texture={texture} />;
  if (model.type === 'can') return <Can label={texture} color={model.shell} />;
  return <Bottle label={texture} water={model.type === 'water'} />;
}

const glassVertex = `
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vHeight;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = -view.xyz;
    vHeight = position.y;
    gl_Position = projectionMatrix * view;
  }
`;

const glassFragment = `
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vHeight;
  void main() {
    vec3 normal = normalize(vNormal);
    float facing = abs(dot(normal, normalize(vView)));
    float edge = pow(1.0 - facing, 2.75);
    float softbox = pow(max(0.0, dot(normal, normalize(vec3(-0.69, 0.05, 0.73)))), 60.0);
    float ribbon = pow(max(0.0, dot(normal, normalize(vec3(0.86, -0.07, 0.48)))), 120.0);
    float foot = 1.0 - smoothstep(0.06, 0.24, vHeight);
    float opacity = clamp(0.011 + 0.21 * edge + 0.46 * softbox + 0.19 * ribbon + 0.18 * foot, 0.0, 0.71);
    vec3 colour = mix(vec3(0.83, 0.90, 0.91), vec3(0.99, 0.88, 0.73), softbox);
    gl_FragColor = vec4(colour, opacity);
    #include <colorspace_fragment>
  }
`;

export function ClearGlass({ x }: { x: number }) {
  return (
    <group position={[x, 0, 0]}>
      <mesh renderOrder={3}>
        <latheGeometry args={[glass, 72]} />
        <shaderMaterial vertexShader={glassVertex} fragmentShader={glassFragment} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.795, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={4}>
        <torusGeometry args={[.431, .012, 9, 64]} />
        <meshPhysicalMaterial color="#f2e7d7" roughness={.10} metalness={.16}
          transparent opacity={.49} depthWrite={false} />
      </mesh>
      <mesh position={[0, .107, 0]} renderOrder={3}>
        <cylinderGeometry args={[.383, .36, .15, 72]} />
        <meshPhysicalMaterial color="#aaa29a" roughness={.09} clearcoat={.85}
          transparent opacity={.24} depthWrite={false} />
      </mesh>
    </group>
  );
}

export const canMouth = new Vector3(-.045, .014, .23);
export const bottleMouth = new Vector3(0, -.021, 0);
export const fruitMouth = new Vector3(0, -.23, .03);

