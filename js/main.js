import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createRohnerVolvo } from './volvo-prototype.js';

// Rohner AG – scroll-driven story. Phase 1 vehicle is modeled in code.
const container = document.querySelector('#scene');
const progressLine = document.querySelector('#progress-fill');
if (!container || !progressLine) throw new Error('3D scene container missing.');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#a5bec5');
scene.fog = new THREE.FogExp2('#a5bec5', 0.013);
const camera = new THREE.PerspectiveCamera(43, innerWidth / innerHeight, 0.1, 200);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.42;
container.replaceChildren(renderer.domElement);

const ambient = new THREE.HemisphereLight(0xe1f0ff, 0x405d41, 2.3);
scene.add(ambient);
const sun = new THREE.DirectionalLight('#fff0d3', 3.2);
sun.position.set(-9, 16, -4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -23;
sun.shadow.camera.right = 23;
sun.shadow.camera.top = 23;
sun.shadow.camera.bottom = -23;
sun.shadow.normalBias = 0.03;
sun.shadow.bias = -0.00008;
scene.add(sun, sun.target);

function material(color, metalness = 0, roughness = 0.9) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness });
}
const soil = material('#53724b'), asphalt = material('#434c4d'),
  laneMark = material('#d6d5c1'), paleGrass = material('#789166'),
  trunk = material('#5f5545'), needles = material('#355944'),
  gravel = material('#a4a198');

function box(parent, size, xyz, surface, castShadow = false) {
  const object = new THREE.Mesh(new THREE.BoxGeometry(...size), surface);
  object.position.set(...xyz);
  object.castShadow = castShadow;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}
box(scene, [260, .18, 260], [0, -.18, 0], soil);
box(scene, [11.2, .065, 180], [0, -.065, 0], asphalt);
for (let z = -86; z <= 86; z += 7) {
  box(scene, [.13, .012, 3], [0, -.025, z], laneMark);
}
for (const x of [-5.45, 5.45]) {
  box(scene, [.14, .015, 180], [x, -.018, 0], laneMark);
}

// Quiet Swiss foothills and conifers; performance friendly and intentionally stylized.
for (let i = 0; i < 22; i++) {
  const z = -89 + i * 8;
  for (const side of [-1, 1]) {
    const x = side * (11 + (i * 7 % 9));
    const height = 3.2 + (i * 13 % 17) / 11;
    const tree = new THREE.Group();
    tree.position.set(x, 0, z + (i * 11 % 5));
    scene.add(tree);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.14, .22, 2.0, 8), trunk);
    stem.position.y = 1.02;
    stem.castShadow = i % 3 === 0;
    tree.add(stem);
    for (let j = 0; j < 3; j++) {
      const crown = new THREE.Mesh(
        new THREE.ConeGeometry(1.9 - j * .3, height * .6, 9),
        needles
      );
      crown.position.y = 2.8 + j * .82;
      crown.castShadow = i % 4 === 0;
      tree.add(crown);
    }
  }
}
for (const side of [-1, 1]) {
  for (let i = 0; i < 6; i++) {
    const hill = new THREE.Mesh(
      new THREE.SphereGeometry(1, 16, 10), i % 2 ? paleGrass : soil
    );
    hill.scale.set(14 + i * 2, 3.6 + i % 3, 11);
    hill.position.set(side * (34 + i * 10), -2.7, -45 + i * 21);
    scene.add(hill);
  }
}

// Work-site detail for the crane chapter.
box(scene, [3.5, .24, 3.0], [8.2, .06, -0.8], gravel);
for (let i = 0; i < 3; i++) {
  box(scene, [1.4, .43, .62], [8.15, .38 + i * .44, -0.8],
    material(i === 2 ? '#c0b39a' : '#bbb8ab'), true);
}
for (const x of [6.8, 9.6]) {
  box(scene, [.12, 1.35, .12], [x, .7, 1.15], material('#d8ac3e'));
}

// Rig allows easy replacement with our eventual Blender GLB.
const vehicle = new THREE.Group();
vehicle.name = 'Rohner vehicle rig';
scene.add(vehicle);
const prototype = createRohnerVolvo();
vehicle.add(prototype.group);
let detailedModel = null;

// Optional: a separately modeled GLB overrides the procedural truck.
// Missing asset is expected until our phase 2 modeling work is finished.
const gltfLoader = new GLTFLoader();
gltfLoader.load('assets/models/rohner-volvo-fh540.glb', (gltf) => {
  const object = gltf.scene;
  const bounds = new THREE.Box3().setFromObject(object);
  const size = bounds.getSize(new THREE.Vector3());
  if (size.lengthSq() < .000001) return;
  const ratio = 7.3 / Math.max(size.z, .0001);
  object.scale.setScalar(ratio);
  bounds.setFromObject(object);
  const center = bounds.getCenter(new THREE.Vector3());
  object.position.set(-center.x, -bounds.min.y, -center.z);
  object.traverse((item) => {
    if (item.isMesh) { item.castShadow = true; item.receiveShadow = true; }
  });
  vehicle.add(object);
  detailedModel = object;
  prototype.group.visible = false;
  console.info('External Rohner GLB model loaded.');
}, undefined, () => {
  console.info('Using self-modeled Volvo FH prototype (no external GLB yet).');
});

function easing(value) {
  value = THREE.MathUtils.clamp(value, 0, 1);
  return value * value * (3 - 2 * value);
}
const tripStart = -11;
function travelAt(t) {
  if (t < .41) return tripStart + 9.5 * easing(t / .41);
  if (t <= .74) return tripStart + 9.5;
  return tripStart + 9.5 + 13.2 * easing((t - .74) / .26);
}

let progress = 0;
function updateProgress() {
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  progress = THREE.MathUtils.clamp(scrollY / max, 0, 1);
  progressLine.style.height = (progress * 100).toFixed(1) + '%';
}
addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

const viewTarget = new THREE.Vector3();
const desiredPosition = new THREE.Vector3();
const clock = new THREE.Clock();
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), .05);
  const t = progress;
  const travelledDistance = travelAt(t) - tripStart;
  vehicle.position.z = tripStart + travelledDistance;
  vehicle.rotation.y = Math.sin(t * Math.PI * 1.25) * .025;
  if (!detailedModel) prototype.update(t, travelledDistance);

  const mobile = innerWidth < 700;
  const atCrane = easing((t - .36) / .16) * (1 - easing((t - .76) / .15));
  desiredPosition.set(
    mobile ? 9.5 : 8.5 + 1.8 * atCrane,
    mobile ? 6.5 : 6.2 + 1.6 * atCrane,
    vehicle.position.z - (mobile ? 13.5 : 12 - 4 * atCrane)
  );
  camera.position.lerp(desiredPosition, 1 - Math.exp(-5 * dt));
  viewTarget.set(mobile ? -0.4 : -1.2,
    2.3 + .6 * atCrane, vehicle.position.z - .4);
  camera.lookAt(viewTarget);

  // Shadow follows the active stop to avoid an enormous shadow map.
  sun.position.z = vehicle.position.z - 4;
  sun.target.position.set(0, 0, vehicle.position.z);
  sun.target.updateMatrixWorld();
  renderer.render(scene, camera);
}
camera.position.set(8.5, 6.2, tripStart - 12);
frame();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  updateProgress();
});
