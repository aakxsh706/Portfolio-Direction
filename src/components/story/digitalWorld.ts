import * as THREE from "three";

/**
 * The world behind the desktop: a circuit-board floor, server racks with
 * blinking status lights, a CPU-shaped gateway, a neural network sending
 * signals overhead and a glowing core with orbiting rings. It has a fixed
 * cool grade (it is a film set, not a themed surface).
 */

const PALETTE = {
  fog: new THREE.Color("#0b0d10"),
  board: new THREE.Color("#11151a"),
  chip: new THREE.Color("#2a333d"),
  grid: new THREE.Color("#5d6f82"),
  core: new THREE.Color("#e7eef5"),
  light: new THREE.Color("#5d6f82"),
  sky: new THREE.Color("#171c22"),
  ground: new THREE.Color("#0b0d10"),
  accent: new THREE.Color("#e7eef5"),
};

function gatewayGeometry() {
  const w = 6;
  const h = 7.2;
  const c = 0.9;
  const ow = 2.8;
  const oh = 4.6;
  const oc = 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0);
  shape.lineTo(-w / 2, h - c);
  shape.lineTo(-w / 2 + c, h);
  shape.lineTo(w / 2 - c, h);
  shape.lineTo(w / 2, h - c);
  shape.lineTo(w / 2, 0);
  shape.lineTo(-w / 2, 0);
  const hole = new THREE.Path();
  hole.moveTo(-ow / 2, 0);
  hole.lineTo(-ow / 2, oh - oc);
  hole.lineTo(-ow / 2 + oc, oh);
  hole.lineTo(ow / 2 - oc, oh);
  hole.lineTo(ow / 2, oh - oc);
  hole.lineTo(ow / 2, 0);
  hole.lineTo(-ow / 2, 0);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.1, bevelEnabled: false });
  geo.translate(0, 0, -0.55);
  return { geo, w, h, c };
}

function haloTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,0.9)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.35)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function along(pts: THREE.Vector3[], lengths: number[], total: number, s: number, out: THREE.Vector3) {
  let d = s * total;
  for (let i = 0; i < lengths.length; i++) {
    if (d <= lengths[i]) return out.lerpVectors(pts[i], pts[i + 1], d / lengths[i]);
    d -= lengths[i];
  }
  return out.copy(pts[pts.length - 1]);
}

export type DigitalWorld = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** p: 0 → 1 flight from outside the gateway, through it, toward the core */
  place: (p: number, pointer: { x: number; y: number }) => void;
  update: (t: number, dt: number) => void;
  dispose: () => void;
};

export function createDigitalWorld({ desktop }: { desktop: boolean }): DigitalWorld {
  const P = PALETTE;
  const scene = new THREE.Scene();
  scene.background = P.fog.clone();
  scene.fog = new THREE.Fog(P.fog.clone(), 12, 62);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 200);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const keep = <T extends THREE.BufferGeometry | THREE.Material>(x: T) => {
    if (x instanceof THREE.Material) materials.push(x);
    else geometries.push(x);
    return x;
  };
  const m4 = new THREE.Matrix4();

  // circuit-board floor with a fine etched grid
  const groundGeo = keep(new THREE.PlaneGeometry(150, 150));
  groundGeo.rotateX(-Math.PI / 2);
  const ground = new THREE.Mesh(groundGeo, keep(new THREE.MeshStandardMaterial({ color: P.board, roughness: 0.85, metalness: 0.1 })));
  ground.receiveShadow = true;
  scene.add(ground);
  const grid = new THREE.GridHelper(150, 100, 0xffffff, 0xffffff);
  const gridMat = grid.material as THREE.LineBasicMaterial;
  gridMat.color.copy(P.grid);
  gridMat.transparent = true;
  gridMat.opacity = 0.35;
  grid.position.y = 0.01;
  keep(grid.geometry);
  keep(gridMat);
  scene.add(grid);

  // the gateway chip, its pins and a lit outline
  const chipMat = keep(new THREE.MeshStandardMaterial({ color: P.chip, roughness: 0.55, metalness: 0.35 }));
  const { geo: gateGeo, w: gw, h: gh, c: gc } = gatewayGeometry();
  keep(gateGeo);
  const gate = new THREE.Mesh(gateGeo, chipMat);
  gate.castShadow = true;
  gate.receiveShadow = true;
  scene.add(gate);
  const pinSpots: [number, number, number, number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const y = 0.7 + i * 0.56;
    pinSpots.push([-gw / 2 - 0.25, y, 0.5, 0.16, 0.5], [gw / 2 + 0.25, y, 0.5, 0.16, 0.5]);
  }
  for (let i = 0; i < 7; i++) pinSpots.push([-gw / 2 + gc + 0.35 + (i * (gw - 2 * gc - 0.7)) / 6, gh + 0.25, 0.16, 0.5, 0.5]);
  const pins = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(1, 1, 1)), chipMat, pinSpots.length);
  pinSpots.forEach(([x, y, sx, sy, sz], i) => {
    m4.compose(new THREE.Vector3(x, y, 0), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz));
    pins.setMatrixAt(i, m4);
  });
  scene.add(pins);
  scene.add(new THREE.LineSegments(keep(new THREE.EdgesGeometry(gateGeo, 25)), keep(new THREE.LineBasicMaterial({ color: P.accent, transparent: true, opacity: 0.8 }))));

  // server racks lining the corridor, with faces of status lights
  const rackGeo = keep(new THREE.BoxGeometry(1, 1, 1));
  const racks = [
    { x: -5, z: -7, h: 4.5 },
    { x: 5.4, z: -9, h: 5.5 },
    { x: -7.5, z: -16, h: 7.5 },
    { x: 8, z: -20, h: 6 },
    { x: -5.5, z: -27, h: 9 },
    { x: 6.5, z: -33, h: 10 },
    { x: -9, z: -40, h: 12 },
    { x: 10, z: -46, h: 8 },
    { x: -12, z: -10, h: 6 },
    { x: 12.5, z: -14, h: 7 },
  ];
  const ledSpots: THREE.Vector3[] = [];
  racks.forEach((r) => {
    const mesh = new THREE.Mesh(rackGeo, chipMat);
    mesh.scale.set(1.7, r.h, 1.3);
    mesh.position.set(r.x, r.h / 2, r.z);
    mesh.castShadow = true;
    scene.add(mesh);
    for (let y = 0.5; y < r.h - 0.3; y += 0.42) for (let k = 0; k < 4; k++) ledSpots.push(new THREE.Vector3(r.x - 0.55 + k * 0.32, y, r.z + 0.66));
  });
  const leds = new THREE.InstancedMesh(keep(new THREE.PlaneGeometry(0.16, 0.07)), keep(new THREE.MeshBasicMaterial({ color: 0xffffff })), ledSpots.length);
  ledSpots.forEach((p, i) => {
    m4.makeTranslation(p.x, p.y, p.z);
    leds.setMatrixAt(i, m4);
  });
  const ledOn = new Uint8Array(ledSpots.length).map(() => (Math.random() < 0.45 ? 1 : 0));
  const ledOff = P.chip.clone().lerp(P.accent, 0.15);
  for (let i = 0; i < ledOn.length; i++) leds.setColorAt(i, ledOn[i] ? P.accent : ledOff);
  scene.add(leds);

  // the core: a glowing disc framed by the doorway, orbiting rings and an anamorphic flare
  const core = new THREE.Mesh(keep(new THREE.CircleGeometry(5.2, 64)), keep(new THREE.MeshBasicMaterial({ color: P.core, fog: false })));
  core.position.set(0, 7.2, -78);
  scene.add(core);
  const halo = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: haloTexture(), color: P.light, fog: false, transparent: true, depthWrite: false, opacity: 0.9 })));
  halo.scale.set(44, 44, 1);
  halo.position.copy(core.position).setZ(-79);
  scene.add(halo);
  const flare = new THREE.Sprite(
    keep(new THREE.SpriteMaterial({ map: haloTexture(), color: P.accent, fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 })),
  );
  flare.scale.set(150, 1.6, 1);
  flare.position.copy(core.position).setZ(-77);
  scene.add(flare);
  const ringMat = keep(new THREE.MeshBasicMaterial({ color: P.accent, fog: false, transparent: true, opacity: 0.55 }));
  const rings = [7.5, 9.5, 12].map((radius, i) => {
    const ring = new THREE.Mesh(keep(new THREE.TorusGeometry(radius, 0.05, 8, 128)), ringMat);
    ring.position.copy(core.position);
    ring.rotation.set(1.1 + i * 0.25, i * 0.6, 0);
    scene.add(ring);
    return ring;
  });

  // a neural network above the racks, with signals hopping layer to layer
  const counts = [4, 6, 7, 6, 4];
  const layers = counts.map((c, l) =>
    Array.from({ length: c }, (_, i) => new THREE.Vector3(-20 + l * 10, 12 + (i - (c - 1) / 2) * 2.3, -40 + Math.sin(i * 1.7 + l) * 2)),
  );
  const nodes = new THREE.InstancedMesh(
    keep(new THREE.SphereGeometry(0.17, 16, 12)),
    keep(new THREE.MeshBasicMaterial({ color: P.core, fog: false, transparent: true, opacity: 0.75 })),
    counts.reduce((a, b) => a + b, 0),
  );
  layers.flat().forEach((p, i) => {
    m4.makeTranslation(p.x, p.y, p.z);
    nodes.setMatrixAt(i, m4);
  });
  scene.add(nodes);
  const synapses: [THREE.Vector3, THREE.Vector3][] = [];
  const edgeIndex: number[][] = [];
  layers.slice(0, -1).forEach((layer, l) =>
    layer.forEach((a) => {
      edgeIndex[l] ??= [];
      layers[l + 1].forEach((b) => {
        edgeIndex[l].push(synapses.length);
        synapses.push([a, b]);
      });
    }),
  );
  scene.add(
    new THREE.LineSegments(
      keep(new THREE.BufferGeometry().setFromPoints(synapses.flat())),
      keep(new THREE.LineBasicMaterial({ color: P.light, fog: false, transparent: true, opacity: 0.3 })),
    ),
  );
  const signalCount = desktop ? 36 : 18;
  const signals = Array.from({ length: signalCount }, () => {
    const layer = Math.floor(Math.random() * edgeIndex.length);
    return { layer, edge: edgeIndex[layer][Math.floor(Math.random() * edgeIndex[layer].length)], t: Math.random(), speed: 0.4 + Math.random() * 0.5 };
  });
  const signalPos = new Float32Array(signalCount * 3);
  const signalGeo = keep(new THREE.BufferGeometry());
  signalGeo.setAttribute("position", new THREE.BufferAttribute(signalPos, 3));
  scene.add(new THREE.Points(signalGeo, keep(new THREE.PointsMaterial({ color: P.core, size: 0.4, fog: false, transparent: true, depthWrite: false }))));

  // glowing floor traces converging on the doorway, carrying packets
  const traces = [-1, 1].flatMap((side) =>
    [0, 1, 2].map((k) => [
      new THREE.Vector3(side * (3.2 + k * 1.6), 0.03, 26),
      new THREE.Vector3(side * (3.2 + k * 1.6), 0.03, 12 - k * 1.5),
      new THREE.Vector3(side * (0.45 + k * 0.38), 0.03, 12 - k * 1.5 - (2.75 + k * 1.22)),
      new THREE.Vector3(side * (0.45 + k * 0.38), 0.03, -14),
    ]),
  );
  const traceLines = traces.map((pts) => {
    const lengths = pts.slice(1).map((p, i) => p.distanceTo(pts[i]));
    return { pts, lengths, total: lengths.reduce((a, b) => a + b, 0) };
  });
  scene.add(
    new THREE.LineSegments(
      keep(new THREE.BufferGeometry().setFromPoints(traces.flatMap((pts) => pts.slice(1).flatMap((p, i) => [pts[i], p])))),
      keep(new THREE.LineBasicMaterial({ color: P.accent, transparent: true, opacity: 0.8 })),
    ),
  );
  const packets = traceLines.flatMap((_, i) => [0, 0.5].map((o) => ({ line: i, s: (o + i * 0.13) % 1 })));
  const packetPos = new Float32Array(packets.length * 3);
  const packetGeo = keep(new THREE.BufferGeometry());
  packetGeo.setAttribute("position", new THREE.BufferAttribute(packetPos, 3));
  scene.add(new THREE.Points(packetGeo, keep(new THREE.PointsMaterial({ color: P.core, size: 0.28, transparent: true, depthWrite: false }))));

  // lights: the core glows behind the gateway; a soft fill from the camera side
  scene.add(new THREE.HemisphereLight(P.sky, P.ground, 2.1));
  const key = new THREE.DirectionalLight(P.light, 2.6);
  key.position.set(2, 7, -38);
  key.castShadow = desktop;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 });
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.04;
  scene.add(key);
  const fill = new THREE.DirectionalLight(P.light, 1.1);
  fill.position.set(-6, 5, 30);
  scene.add(fill);

  // drifting bits of data
  const bitCount = desktop ? 520 : 220;
  const bitPos = new Float32Array(bitCount * 3);
  for (let i = 0; i < bitCount; i++) {
    bitPos[i * 3] = (Math.random() - 0.5) * 40;
    bitPos[i * 3 + 1] = Math.random() * 9;
    bitPos[i * 3 + 2] = 14 - Math.random() * 50;
  }
  const bitGeo = keep(new THREE.BufferGeometry());
  bitGeo.setAttribute("position", new THREE.BufferAttribute(bitPos, 3));
  const bits = new THREE.Points(bitGeo, keep(new THREE.PointsMaterial({ color: P.accent, size: 0.06, transparent: true, opacity: 0.6, depthWrite: false })));
  scene.add(bits);

  const look = new THREE.Vector3();
  const place = (p: number, pointer: { x: number; y: number }) => {
    const z = THREE.MathUtils.lerp(23, -9, Math.pow(p, 1.15));
    camera.position.set(pointer.x * 0.9, 2.1 + pointer.y * 0.45 + p * 0.4, z);
    look.set(pointer.x * 0.35, 3.1, z - 22);
    camera.lookAt(look);
  };

  const tmp = new THREE.Vector3();
  const update = (t: number, dt: number) => {
    bits.position.x = Math.sin(t * 0.05) * 1.5;
    bits.position.y = Math.sin(t * 0.3) * 0.15;
    flare.material.opacity = 0.75 + Math.sin(t * 0.7) * 0.15;
    rings.forEach((r, i) => (r.rotation.z = t * (0.12 + i * 0.05) * (i % 2 ? -1 : 1)));

    signals.forEach((s, i) => {
      s.t += dt * s.speed;
      if (s.t >= 1) {
        // hop forward from the node we arrived at, wrapping back to the input layer
        const arrived = synapses[s.edge][1];
        s.layer = (s.layer + 1) % edgeIndex.length;
        const next = edgeIndex[s.layer].filter((e) => synapses[e][0] === arrived);
        const pool = next.length ? next : edgeIndex[s.layer];
        s.edge = pool[Math.floor(Math.random() * pool.length)];
        s.t = 0;
      }
      const [a, b] = synapses[s.edge];
      tmp.lerpVectors(a, b, s.t);
      signalPos.set([tmp.x, tmp.y, tmp.z], i * 3);
    });
    signalGeo.attributes.position.needsUpdate = true;

    packets.forEach((pk, i) => {
      pk.s = (pk.s + dt * 0.12) % 1;
      const tl = traceLines[pk.line];
      along(tl.pts, tl.lengths, tl.total, pk.s, tmp);
      packetPos.set([tmp.x, tmp.y + 0.04, tmp.z], i * 3);
    });
    packetGeo.attributes.position.needsUpdate = true;

    for (let k = 0; k < 3; k++) {
      const i = Math.floor(Math.random() * ledOn.length);
      ledOn[i] ^= 1;
      leds.setColorAt(i, ledOn[i] ? P.accent : ledOff);
    }
    leds.instanceColor!.needsUpdate = true;
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => {
      (m as THREE.SpriteMaterial).map?.dispose();
      m.dispose();
    });
    [pins, leds, nodes].forEach((m) => m.dispose());
  };

  return { scene, camera, place, update, dispose };
}
