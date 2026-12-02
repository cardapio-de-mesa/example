import { createRoot, extend, useFrame, useThree } from '@react-three/fiber';
import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import {
  AmbientLight, BufferAttribute, BufferGeometry, CircleGeometry, Color, CylinderGeometry,
  DirectionalLight, Group, InstancedMesh, LatheGeometry, MathUtils, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, PMREMGenerator,
  ShaderMaterial, SphereGeometry, TorusGeometry, Vector3,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import { bottleMouth, canMouth, ClearGlass, Container, drinks, fruitMouth, Studio, toDrinkKey } from './drink-meshes';
import type { DrinkKey } from './drink-meshes';

extend({
  AmbientLight, BufferAttribute, BufferGeometry, CircleGeometry, Color, CylinderGeometry, DirectionalLight,
  Group, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  MeshStandardMaterial, PlaneGeometry, ShaderMaterial, SphereGeometry, TorusGeometry,
});

const glassX = .72;
const baseHeight = .212;
const loopDuration = 6.5;
const radialCount = 16;
const ringCount = 36;
const splashCount = 32;

function lerp(from: number, to: number, value: number) {
  return from + (to - from) * value;
}

function smooth(time: number, start: number, end: number) {
  return MathUtils.smoothstep(time, start, end);
}

function tubeGeometry() {
  const result = new BufferGeometry();
  result.setAttribute('position', new BufferAttribute(new Float32Array(ringCount * radialCount * 3), 3));
  const index = [];
  for (let ring = 0; ring < ringCount - 1; ring++) {
    for (let side = 0; side < radialCount; side++) {
      const a = ring * radialCount + side;
      const b = ring * radialCount + (side + 1) % radialCount;
      index.push(a, b, a + radialCount, b, b + radialCount, a + radialCount);
    }
  }
  result.setIndex(index);
  return result;
}

function pourPath(target: Vector3, mouth: Vector3, y: number, fraction: number, time: number) {
  const t = Math.min(1, fraction);
  target.set(
    lerp(mouth.x, glassX - .065, t) + .045 * Math.sin(t * Math.PI),
    lerp(mouth.y, y, t * (.24 + .76 * t)),
    lerp(mouth.z, .025, t) + .026 * Math.sin(16 * t - 12 * time) * Math.sin(Math.PI * t),
  );
  return target;
}

function shapeStream(geometry: BufferGeometry, mouth: Vector3, targetY: number, reach: number, strength: number, time: number, sample: Vector3) {
  const position = geometry.getAttribute('position');
  for (let ring = 0; ring < ringCount; ring++) {
    const progress = ring / (ringCount - 1);
    const wave = 1 + .18 * Math.sin(36 * progress - 28 * time) + .09 * Math.cos(progress * 63 - time * 38);
    const radius = (.052 - .024 * progress) * wave * strength;
    const center = pourPath(sample, mouth, targetY, progress * reach, time);
    for (let side = 0; side < radialCount; side++) {
      const theta = Math.PI * 2 * side / radialCount;
      position.setXYZ(ring * radialCount + side, center.x + Math.cos(theta) * radius, center.y, center.z + Math.sin(theta) * radius * .8);
    }
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
}

class StageBoundary extends Component<{ host: HTMLElement; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { delete this.props.host.dataset.rendered; }
  render() { return this.state.failed ? null : this.props.children; }
}

function Reflections() {
  const { camera, gl, scene, invalidate } = useThree();
  useLayoutEffect(() => {
    camera.lookAt(-.16, 1.76, 0);
    scene.environmentIntensity = .70;
    const room = new RoomEnvironment();
    const generator = new PMREMGenerator(gl);
    const environment = generator.fromScene(room, .045);
    scene.environment = environment.texture;
    room.dispose();
    generator.dispose();
    invalidate();
    return () => {
      scene.environment = null;
      environment.dispose();
    };
  }, [camera, gl, invalidate, scene]);
  return null;
}

function PourScene({ kind, host, shouldPlay, captureTime }: {
  kind: DrinkKey;
  host: HTMLElement;
  shouldPlay: () => boolean;
  captureTime: () => number | undefined;
}) {
  const container = useRef<Group>(null);
  const fruitShape = useRef<Group>(null);
  const liquid = useRef<Mesh>(null);
  const cap = useRef<Mesh>(null);
  const stream = useRef<Mesh>(null);
  const drops = useRef<InstancedMesh>(null);
  const ripple = useRef<Mesh>(null);
  const simulatedTime = useRef(0);
  const tube = useMemo(tubeGeometry, []);
  const scratch = useMemo(() => ({ mouth: new Vector3(), sample: new Vector3(), drop: new Object3D() }), []);
  const model = drinks[kind];
  const orange = model.type === 'orange';
  const water = model.type === 'water';
  useEffect(() => () => tube.dispose(), [tube]);

  useFrame((_, delta) => {
    const actor = container.current;
    const fill = liquid.current;
    if (!actor || !fill || !stream.current || !drops.current || !ripple.current) return;
    if (shouldPlay()) simulatedTime.current = (simulatedTime.current + Math.min(delta, .05)) % loopDuration;
    const time = captureTime() ?? simulatedTime.current;
    const lean = smooth(time, .48, 1.46) * (1 - smooth(time, 4.17, 5.12));
    const squeeze = (start: number, peak: number, end: number) => smooth(time, start, peak) * (1 - smooth(time, peak, end));
    const pulse = orange ? Math.max(squeeze(1.22, 1.83, 2.45), .90 * squeeze(2.47, 3.18, 4.08)) : 1;
    const liquidIn = smooth(time, 1.34, 1.60) * (1 - smooth(time, 3.78, 4.08)) * pulse;
    const arriving = smooth(time, 1.37, 1.66);
    const amount = orange
      ? .43 * smooth(time, 1.48, 2.48) + .57 * smooth(time, 2.73, 4.12)
      : smooth(time, 1.52, 4.12);
    const level = Math.max(.012, 1.37 * amount);
    const height = baseHeight + level;
    const width = .378 + .0306 * (level / 1.36);

    if (orange) {
      actor.position.set(lerp(-.66, .43, lean), lerp(2.84, 2.88, lean) - .19 * pulse, .14);
      actor.rotation.set(-.07 + .06 * pulse, -.16, lerp(.38, -.25, lean));
      fruitShape.current?.scale.set(1 - .24 * pulse, 1 - .40 * pulse, 1 + .15 * pulse);
    } else {
      const bottle = model.type !== 'can';
      actor.position.set(lerp(-1.12, .31, lean), lerp(bottle ? (water ? 2.31 : 2.46) : 2.02, 2.63, lean), .05);
      actor.rotation.set(.08 * lean, -.11 * lean, -lean * 1.89);
      actor.scale.setScalar(bottle ? .87 : .99);
    }
    const origin = model.type === 'can' ? canMouth : orange ? fruitMouth : bottleMouth;
    scratch.mouth.copy(origin);
    (orange ? fruitShape.current ?? actor : actor).localToWorld(scratch.mouth);

    fill.position.set(glassX, baseHeight + level / 2, 0);
    fill.scale.set(width, level, width);
    fill.visible = level > .017;
    if (cap.current) {
      cap.current.position.set(glassX, height, 0);
      cap.current.scale.set(width, water ? .011 : Math.min(orange ? .027 : .060, level * .07), width);
      cap.current.visible = level > .075;
    }

    stream.current.visible = liquidIn > .035;
    if (stream.current.visible) {
      shapeStream(tube, scratch.mouth, height + .012, arriving, Math.max(.16, liquidIn) * (orange ? .76 : 1), time, scratch.sample);
    }

    const foamStrength = liquidIn;
    for (let i = 0; i < splashCount; i++) {
      const phase = (time * (i < 6 ? 2.0 : 2.65) + i * .177) % 1;
      if (i < 6) {
        pourPath(scratch.drop.position, scratch.mouth, height, phase * arriving, time);
        scratch.drop.position.x += .065 * Math.sin(i * 11.89) * phase;
        scratch.drop.position.z += .10 * Math.cos(i * 4.01) * phase;
      } else {
        const radial = i * 2.399;
        const spread = .10 + .24 * phase;
        scratch.drop.position.set(glassX - .048 + Math.cos(radial) * spread,
          height + Math.sin(phase * Math.PI) * (.21 + (i % 4) * .043), Math.sin(radial) * spread);
      }
      const size = (.010 + (i % 5) * .003) * foamStrength * (1 - .72 * phase);
      scratch.drop.scale.set(size, size * (i < 6 ? 1.7 : 1.1), size);
      scratch.drop.updateMatrix();
      drops.current.setMatrixAt(i, scratch.drop.matrix);
    }
    drops.current.visible = foamStrength > .06;
    drops.current.instanceMatrix.needsUpdate = true;
    const rippleScale = .32 + .32 * ((time * 1.8) % 1);
    ripple.current.visible = liquidIn > .11 && arriving > .6;
    ripple.current.position.set(glassX - .04, height + .018, 0);
    ripple.current.scale.setScalar(rippleScale);
    host.dataset.frame = time.toFixed(3);
    host.dataset.fill = level.toFixed(3);
    host.dataset.pouring = String(stream.current.visible);
    if (!host.dataset.rendered) host.dataset.rendered = 'true';
  });

  return (
    <>
      <group ref={container}>
        <group ref={fruitShape}><Container kind={kind} /></group>
      </group>
      <mesh ref={liquid} visible={false} renderOrder={water ? 1 : 0}>
        <cylinderGeometry args={[1, .92, 1, 64]} />
        {water
          ? <meshPhysicalMaterial color="#a4b9ac" roughness={.07} envMapIntensity={.7}
            clearcoat={.5} transparent opacity={.11} depthWrite={false} />
          : <meshPhysicalMaterial color={model.liquid} roughness={orange ? .35 : .19} clearcoat={.65}
            clearcoatRoughness={.16} transmission={orange ? 0 : .23} thickness={.55}
            attenuationColor={model.liquid} attenuationDistance={.37} />}
      </mesh>
      {(model.foam || water) && <mesh ref={cap} visible={false} renderOrder={water ? 2 : 0}>
        <cylinderGeometry args={[.997, .986, 1, 64]} />
        {water
          ? <meshPhysicalMaterial color="#bdd8de" roughness={.08} envMapIntensity={.65}
            transparent opacity={.42} depthWrite={false} />
          : <meshPhysicalMaterial color={model.foam ?? undefined} roughness={.7} clearcoat={.2} />}
      </mesh>}
      <mesh ref={stream} geometry={tube} frustumCulled={false} visible={false}>
        <meshPhysicalMaterial color={water ? '#d4e3de' : model.stream}
          roughness={.16} clearcoat={.9} metalness={water ? .12 : .01}
          transparent={water} opacity={water ? .57 : 1} depthWrite={!water} />
      </mesh>
      <instancedMesh ref={drops} args={[undefined, undefined, splashCount]} frustumCulled={false} visible={false}>
        <sphereGeometry args={[1, 9, 6]} />
        <meshPhysicalMaterial color={model.foam ?? '#daedf0'} roughness={.22} clearcoat={.73} />
      </instancedMesh>
      <mesh ref={ripple} rotation={[Math.PI / 2, 0, 0]} visible={false}>
        <torusGeometry args={[.43, .016, 6, 32]} />
        <meshStandardMaterial color={model.foam ?? '#ebfbff'} transparent opacity={.30} depthWrite={false} />
      </mesh>
    </>
  );
}

export async function mountDrinkStage(host: HTMLElement, initial: string, capture = false) {
  const canvas = document.createElement('canvas');
  host.append(canvas);
  const root = createRoot(canvas);
  let kind = toDrinkKey(initial);
  let playing = false;
  let time: number | undefined;
  let disposed = false;
  let frameMode: ((mode: 'always' | 'demand') => void) | undefined;
  let repaint: (() => void) | undefined;
  const showStill = () => { delete host.dataset.rendered; };
  const restored = () => { repaint?.(); };
  canvas.addEventListener('webglcontextlost', showStill);
  canvas.addEventListener('webglcontextrestored', restored);

  function size() {
    const { width, height, top, left } = host.getBoundingClientRect();
    return { width, height, top, left };
  }

  function render() {
    root.render(
      <>
        <Reflections />
        <StageBoundary key={kind} host={host}>
          <Suspense fallback={null}>
            <Studio glassX={glassX} />
            <ClearGlass x={glassX} />
            <PourScene kind={kind} host={host} shouldPlay={() => playing} captureTime={() => time} />
          </Suspense>
        </StageBoundary>
      </>,
    );
    repaint?.();
  }

  try {
    await root.configure({
      size: size(),
      frameloop: 'demand',
      dpr: capture ? 1 : [1, 1.35],
      gl: { antialias: true, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: capture },
      camera: { position: [.72, 2.7, 7.55], fov: 33, near: .05, far: 65 },
      onCreated: (state) => {
        state.gl.transmissionResolutionScale = .5;
        frameMode = state.setFrameloop;
        repaint = state.invalidate;
        frameMode(playing ? 'always' : 'demand');
      },
    });
    render();
  } catch (error) {
    root.unmount();
    canvas.remove();
    throw error;
  }

  const observer = new ResizeObserver(() => {
    if (!disposed) void root.configure({ size: size() }).catch(showStill);
  });
  observer.observe(host);

  return {
    seek(seconds: number) {
      if (!capture) return;
      time = MathUtils.clamp(seconds, 0, loopDuration);
      repaint?.();
    },
    play(enabled: boolean) {
      if (enabled === playing) return;
      playing = enabled;
      frameMode?.(enabled ? 'always' : 'demand');
      if (enabled) repaint?.();
    },
    select(value: string) {
      const next = toDrinkKey(value);
      if (next === kind) return;
      kind = next;
      showStill();
      render();
    },
    dispose() {
      disposed = true;
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', showStill);
      canvas.removeEventListener('webglcontextrestored', restored);
      root.unmount();
      canvas.remove();
      showStill();
    },
  };
}

