import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Rohner AG – Volvo FH / Fassi crane – procedural phase 1 prototype.
// All shapes are authored locally; no paid assets, external models or textures.
// Vehicle faces -Z. This is a visual interpretation, not a manufacturer's CAD.
export function createRohnerVolvo() {
  const group = new THREE.Group();
  group.name = 'Rohner Volvo FH 540 – Phase 1';
  const parts = [];
  const makeMat = (color, metalness = 0, roughness = 0.6, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });

  const paint = makeMat('#064d36', 0.42, 0.24);
  const paintBright = makeMat('#0b6947', 0.32, 0.3);
  const yellow = makeMat('#f3cc2a', 0.28, 0.3);
  const tires = makeMat('#171b1b', 0.06, 0.92);
  const rubber = makeMat('#222728', 0.03, 0.82);
  const matte = makeMat('#20292b', 0.12, 0.62);
  const windows = makeMat('#132d39', 0.28, 0.17, {
    transparent: true, opacity: 0.88, side: THREE.DoubleSide
  });
  const chrome = makeMat('#c5d1cf', 0.85, 0.22);
  const steel = makeMat('#6d7c80', 0.75, 0.4);
  const grilleMat = makeMat('#0d191b', 0.22, 0.58);
  const lamp = makeMat('#f2f4e9', 0.1, 0.22, { emissive: '#fff0cc', emissiveIntensity: 0.28 });
  const amber = makeMat('#efad36', 0.08, 0.32, { emissive: '#9d580b', emissiveIntensity: 0.2 });
  const red = makeMat('#b82e22', 0.05, 0.34, { emissive: '#551007', emissiveIntensity: 0.14 });

  function mesh(parent, geometry, material, x = 0, y = 0, z = 0, shadow = true) {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, y, z);
    object.castShadow = shadow;
    object.receiveShadow = true;
    parent.add(object);
    parts.push(object);
    return object;
  }

  function block(parent, size, position, material, rounding = 0) {
    const [w, h, d] = size;
    const geometry = rounding > 0
      ? new RoundedBoxGeometry(w, h, d, 3, Math.min(rounding, w / 3, h / 3, d / 3))
      : new THREE.BoxGeometry(w, h, d);
    return mesh(parent, geometry, material, ...position);
  }

  function bar(parent, from, to, radius, material, segments = 10) {
    const start = new THREE.Vector3(...from);
    const end = new THREE.Vector3(...to);
    const delta = end.clone().sub(start);
    const object = mesh(parent, new THREE.CylinderGeometry(radius, radius, delta.length(), segments),
      material, ...(start.add(end).multiplyScalar(0.5).toArray()));
    object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
    return object;
  }

  function textMaterial(text, { base = '#064d36', ink = '#f2cc37', size = 76, weight = '800' } = {}) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 1024, 256);
    if (base !== 'transparent') {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, 1024, 256);
    }
    ctx.fillStyle = ink;
    ctx.font = weight + ' ' + size + 'px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 512, 132, 960);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return new THREE.MeshBasicMaterial({
      map: texture, transparent: base === 'transparent',
      side: THREE.DoubleSide, depthWrite: base !== 'transparent'
    });
  }

  function sign(parent, text, w, h, position, rotationY, settings) {
    const plane = mesh(parent, new THREE.PlaneGeometry(w, h),
      textMaterial(text, settings), ...position, false);
    plane.rotation.y = rotationY;
    return plane;
  }

  // Main chassis, axles, tanks, mudguards and hydraulic equipment.
  for (const x of [-0.87, 0.87]) {
    block(group, [0.2, 0.34, 6.55], [x, 1.25, -0.1], steel, 0.05);
  }
  for (const z of [-2.7, -0.7, 0.9, 2.5]) {
    block(group, [1.94, 0.19, 0.22], [0, 1.25, z], matte, 0.025);
  }

  const rolling = [];
  const wheelRadius = 0.54;
  for (const z of [-2.65, 1.11, 2.34]) {
    for (const side of [-1, 1]) {
      const wheel = new THREE.Group();
      wheel.position.set(side * 1.18, 0.57, z);
      group.add(wheel);
      rolling.push(wheel);
      const tire = mesh(wheel, new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.33, 32),
        tires, 0, 0, 0);
      tire.rotation.z = Math.PI / 2;
      const rim = mesh(wheel, new THREE.CylinderGeometry(0.345, 0.345, 0.345, 32),
        chrome, 0, 0, 0);
      rim.rotation.z = Math.PI / 2;
      const disc = mesh(wheel, new THREE.CylinderGeometry(0.18, 0.18, 0.355, 24),
        steel, 0, 0, 0);
      disc.rotation.z = Math.PI / 2;
      const outward = side * 0.18;
      const ring = mesh(wheel, new THREE.TorusGeometry(0.29, 0.027, 9, 30),
        matte, outward, 0, 0);
      ring.rotation.y = Math.PI / 2;
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        const spoke = block(wheel, [0.035, 0.12, 0.055],
          [outward, Math.cos(a) * 0.26, Math.sin(a) * 0.26], matte, 0.01);
        spoke.rotation.x = a;
      }
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const tread = block(wheel, [0.31, 0.04, 0.1],
          [0, Math.cos(a) * 0.532, Math.sin(a) * 0.532], rubber);
        tread.rotation.x = a;
      }
    }
    bar(group, [-0.97, 0.57, z], [0.97, 0.57, z], 0.12, matte);
  }

  for (const side of [-1, 1]) {
    // Rear arches, splash flaps and underfloor tool/storage box.
    for (const z of [1.11, 2.34]) {
      block(group, [0.41, 0.19, 1.25], [side * 1.19, 1.12, z], matte, 0.07);
      block(group, [0.07, 0.75, 0.56], [side * 1.23, 0.43, z + 0.56], rubber, 0.025);
    }
    const tank = mesh(group, new THREE.CylinderGeometry(0.37, 0.37, 1.55, 24),
      chrome, side * 1.05, 0.99, 0.19);
    tank.rotation.x = Math.PI / 2;
    for (const z of [-0.37, 0.75]) {
      block(group, [0.08, 0.8, 0.1], [side * 1.05, 0.98, z], matte, 0.02);
    }
    block(group, [0.33, 0.09, 0.75], [side * 1.33, 0.95, -1.3], chrome, 0.025);
    block(group, [0.35, 0.09, 0.6], [side * 1.32, 0.75, -1.5], steel, 0.02);
  }

  // FH-style curved cab: sculpted roof, windscreen, grille and doors.
  block(group, [2.54, 2.63, 2.45], [0, 2.87, -2.43], paint, 0.26);
  block(group, [2.43, 0.49, 2.36], [0, 4.14, -2.43], paint, 0.2);
  block(group, [2.51, 0.28, 2.42], [0, 1.62, -2.43], paintBright, 0.1);
  block(group, [2.43, 0.36, 0.36], [0, 4.19, -3.52], paint, 0.1);
  block(group, [2.2, 0.14, 0.23], [0, 4.36, -3.36], yellow, 0.05);

  // Dark front screen with framing and wipers.
  const windscreen = block(group, [2.25, 1.03, 0.045], [0, 3.53, -3.679], windows, 0.07);
  windscreen.rotation.x = -0.085;
  block(group, [2.42, 0.09, 0.1], [0, 2.985, -3.678], rubber, 0.025);
  bar(group, [-1.0, 3.1, -3.72], [-0.07, 3.23, -3.73], 0.024, rubber);
  bar(group, [1.0, 3.1, -3.72], [0.08, 3.23, -3.73], 0.024, rubber);

  // Grille slats and Volvo-like diagonal styling (not a licensed model).
  block(group, [2.32, 0.92, 0.105], [0, 2.37, -3.73], grilleMat, 0.1);
  for (let y = 2.1; y < 2.8; y += 0.145) {
    block(group, [2.06, 0.028, 0.04], [0, y, -3.795], steel, 0.01);
  }
  const sash = bar(group, [-0.66, 2.1, -3.83], [0.66, 2.78, -3.83], 0.028, chrome);
  sign(group, 'VOLVO', 0.94, 0.18, [0, 2.93, -3.77], Math.PI, {
    base: 'transparent', ink: '#e9eee7', size: 112
  });
  block(group, [2.48, 0.35, 0.34], [0, 1.73, -3.75], paintBright, 0.075);
  block(group, [2.45, 0.09, 0.1], [0, 1.89, -3.94], yellow, 0.035);
  for (const side of [-1, 1]) {
    block(group, [0.54, 0.48, 0.12], [side * 0.95, 1.99, -3.83], rubber, 0.06);
    block(group, [0.39, 0.11, 0.045], [side * 0.95, 2.12, -3.909], lamp, 0.025);
    block(group, [0.39, 0.10, 0.045], [side * 0.95, 1.9, -3.91], lamp, 0.02);
    block(group, [0.2, 0.09, 0.05], [side * 1.17, 2.02, -3.907], amber, 0.02);
    // Side windows, doors, step lips, painted handles, company lettering.
    block(group, [0.045, 0.86, 1.12], [side * 1.288, 3.49, -2.76], windows, 0.075);
    block(group, [0.05, 1.06, 0.04], [side * 1.29, 2.45, -1.23], rubber);
    block(group, [0.07, 0.08, 0.32], [side * 1.3, 2.71, -2.14], chrome, 0.025);
    block(group, [0.11, 0.16, 2.25], [side * 1.29, 1.94, -2.4], yellow, 0.03);
    const slash = block(group, [0.052, 0.19, 1.92],
      [side * 1.315, 2.24, -2.43], yellow, 0.02);
    slash.rotation.x = -0.22;
    sign(group, 'ROHNER', 1.39, 0.34, [side * 1.32, 2.87, -2.36],
      side * Math.PI / 2, { base: 'transparent', size: 150, ink: '#f3cf30' });
    sign(group, 'FH 540', 0.55, 0.19, [side * 1.321, 2.33, -3.08],
      side * Math.PI / 2, { base: 'transparent', size: 108, ink: '#e5ece8' });
    // Rearview assembly.
    bar(group, [side * 1.27, 3.16, -3.34], [side * 1.64, 3.35, -3.42], 0.04, matte);
    block(group, [0.24, 0.76, 0.24], [side * 1.69, 3.37, -3.43], rubber, 0.065);
    block(group, [0.025, 0.56, 0.17], [side * 1.84, 3.39, -3.43], chrome, 0.02);
    // Roof marker lights.
    block(group, [0.16, 0.085, 0.10], [side * 0.9, 4.41, -3.45], amber, 0.025);
  }
  for (const x of [-0.4, 0.4]) {
    block(group, [0.15, 0.085, 0.12], [x, 4.41, -3.47], amber, 0.025);
  }
  // Rear cab wall, exhaust and fifth-wheel plate.
  block(group, [2.35, 2.2, 0.09], [0, 2.71, -1.18], paintBright, 0.04);
  bar(group, [1.07, 1.56, -0.96], [1.07, 3.87, -0.96], 0.15, chrome, 16);
  block(group, [1.84, 0.17, 1.3], [0, 1.57, 2.02], matte, 0.08);
  const coupling = mesh(group, new THREE.CylinderGeometry(0.62, 0.62, 0.11, 28),
    steel, 0, 1.68, 2.1);

  // Fassi-inspired articulated hydraulic crane behind the cabin.
  const turret = new THREE.Group();
  turret.name = 'Crane swivel';
  turret.position.set(0, 1.69, -0.62);
  group.add(turret);
  block(turret, [1.38, 0.32, 1.25], [0, 0.15, 0], matte, 0.08);
  const pedestal = mesh(turret, new THREE.CylinderGeometry(0.58, 0.68, 0.74, 12),
    matte, 0, 0.56, 0);
  block(turret, [0.89, 0.55, 0.88], [0, 1.05, 0], matte, 0.09);
  sign(turret, 'FASSI F545', 0.93, 0.17, [0, 0.95, -0.455], Math.PI, {
    base: 'transparent', ink: '#ffcd30', size: 90
  });

  const boomBase = new THREE.Group();
  boomBase.position.set(0, 1.19, 0);
  turret.add(boomBase);
  block(boomBase, [0.62, 0.65, 2.77], [0, 0.02, 1.27], matte, 0.08);
  block(boomBase, [0.2, 0.17, 2.06], [0, 0.35, 1.42], yellow, 0.035);
  sign(boomBase, 'FASSI', 1.35, 0.25, [0.325, 0.02, 1.22],
    Math.PI / 2, { base: 'transparent', ink: '#f7cb32', size: 160 });

  const elbow = new THREE.Group();
  elbow.position.set(0, 0, 2.57);
  boomBase.add(elbow);
  block(elbow, [0.49, 0.50, 2.34], [0, 0, 1.09], matte, 0.065);
  block(elbow, [0.38, 0.35, 1.55], [0, 0, 2.45], steel, 0.045);
  block(elbow, [0.32, 0.27, 1.65], [0, 0, 2.79], yellow, 0.025);

  const tip = new THREE.Group();
  tip.position.set(0, 0, 3.6);
  elbow.add(tip);
  const rope = bar(tip, [0, -0.06, 0], [0, -0.8, 0], 0.017, chrome);
  const hook = block(tip, [0.20, 0.30, 0.20], [0, -0.86, 0], yellow, 0.05);
  const hangingLoad = new THREE.Group();
  tip.add(hangingLoad);
  hangingLoad.position.set(0, -1.34, 0);
  block(hangingLoad, [0.72, 0.48, 0.7], [0, 0, 0], steel, 0.05);
  for (const x of [-0.27, 0.27]) {
    bar(tip, [0, -0.75, 0], [x, -1.1, 0], 0.012, yellow);
  }

  // Visible hydraulic rams and hose lines; stage-driven geometry.
  const hydraulics = [];
  function piston(parent, a, b, thickness) {
    const part = new THREE.Group();
    parent.add(part);
    const body = mesh(part, new THREE.CylinderGeometry(thickness, thickness, 1, 12),
      steel, 0, 0, 0);
    const shaft = mesh(part, new THREE.CylinderGeometry(thickness * 0.53, thickness * 0.53, 1, 12),
      chrome, 0, 0, 0);
    hydraulics.push({ part, body, shaft, a, b });
    return part;
  }
  const liftCylinder = piston(turret, () => new THREE.Vector3(0.35, 0.62, 0.32),
    () => {
      const p = new THREE.Vector3(0.36, 0.12, 1.62);
      boomBase.localToWorld(p);
      return turret.worldToLocal(p);
    }, 0.12);
  const extendCylinder = piston(boomBase,
    () => new THREE.Vector3(0.30, 0.19, 1.55),
    () => {
      const p = new THREE.Vector3(0.28, 0.17, 0.80);
      elbow.localToWorld(p);
      return boomBase.worldToLocal(p);
    }, 0.072);

  // Stabilizers: slide out and descend at the crane station.
  const outriggers = [];
  for (const side of [-1, 1]) {
    block(group, [1.8, 0.2, 0.25], [side * 0.45, 1.48, -0.56], matte, 0.03);
    const leg = new THREE.Group();
    leg.position.set(side * 1.22, 1.48, -0.56);
    group.add(leg);
    block(leg, [0.74, 0.17, 0.19], [side * 0.28, 0, 0], yellow, 0.025);
    const vertical = new THREE.Group();
    leg.add(vertical);
    vertical.position.set(side * 0.67, -0.12, 0);
    block(vertical, [0.2, 0.89, 0.19], [0, -0.43, 0], steel, 0.035);
    block(vertical, [0.48, 0.11, 0.43], [0, -0.93, 0], matte, 0.045);
    outriggers.push({ leg, vertical, side });
  }

  // Rear combination lamps and license plate (decorative, no invented registration).
  for (const x of [-0.98, 0.98]) {
    block(group, [0.30, 0.13, 0.09], [x, 1.16, 3.15], red, 0.025);
  }

  const clamp = THREE.MathUtils.clamp;
  function smooth(value, start, end) {
    return THREE.MathUtils.smoothstep(value, start, end);
  }

  // Deterministic animation in scroll progress, including reverse scroll.
  function update(progress, travelledDistance) {
    const deploy = smooth(progress, 0.40, 0.52) *
      (1 - smooth(progress, 0.77, 0.88));
    const lift = smooth(progress, 0.49, 0.64) *
      (1 - smooth(progress, 0.73, 0.87));
    const jib = smooth(progress, 0.53, 0.69) *
      (1 - smooth(progress, 0.73, 0.87));

    for (const wheel of rolling) wheel.rotation.x = -travelledDistance / wheelRadius;
    turret.rotation.y = deploy * 0.24;
    boomBase.rotation.x = -lift * 0.92;
    elbow.rotation.x = -jib * 0.72;
    tip.rotation.x = lift * 0.17;
    hangingLoad.visible = lift > 0.28;
    hangingLoad.rotation.x = lift * 0.06;

    for (const { leg, vertical, side } of outriggers) {
      leg.position.x = side * (1.22 + 0.32 * deploy);
      vertical.position.y = -0.12 - 0.27 * deploy;
    }

    // Cylinders update after transforms; pivot joints remain functional.
    group.updateMatrixWorld(true);
    for (const { part, body, shaft, a, b } of hydraulics) {
      const start = a();
      const end = b();
      const length = start.distanceTo(end);
      part.position.copy(start).add(end).multiplyScalar(0.5);
      part.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize()
      );
      body.scale.y = length * 0.65;
      body.position.y = -length * 0.16;
      shaft.scale.y = length * 0.45;
      shaft.position.y = length * 0.27;
    }
  }

  return { group, update, wheelRadius };
}
