import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const container = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#9db4b8');
scene.fog = new THREE.Fog('#9db4b8', 28, 90);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, .1, 150);
const renderer = new THREE.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.45;
container.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9efff,0x405b44,2.1));
const sun=new THREE.DirectionalLight(0xffe9be,3.1);sun.position.set(-8,17,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-35;sun.shadow.camera.right=35;sun.shadow.camera.top=35;sun.shadow.camera.bottom=-35;scene.add(sun);
const mat=(color,metalness=0,roughness=.65)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
const green=mat('#075039',.35,.32),yellow=mat('#f1c62b',.2,.4),black=mat('#161b1c',.25,.6),glass=mat('#172c33',.15,.15),steel=mat('#9da8a8',.8,.3),road=mat('#3c4544'),grass=mat('#476c49');
function box(parent,w,h,d,x,y,z,material,shadow=true){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);mesh.castShadow=shadow;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
const ground=box(scene,180,.1,180,0,-.12,0,grass,false);
box(scene,11,.035,150,0,-.045,0,road,false);
for(let z=-70;z<70;z+=7)box(scene,.13,.012,3.3,0,-.018,z,mat('#d9d8c2'),false);
for(let z=-65;z<65;z+=12){const x=9+Math.sin(z)*2;const trunk=box(scene,.3,3,.3,x,1.4,z,mat('#584b38'));const crown=new THREE.Mesh(new THREE.ConeGeometry(2.3,6,7),mat('#2e573e'));crown.position.set(x,5,z);scene.add(crown);}
const truck=new THREE.Group();scene.add(truck);
const chassis=box(truck,2.45,.42,6.6,0,1.13,0,black);
box(truck,2.5,2.55,2.3,0,2.5,-2.0,green);
box(truck,2.55,.33,2.5,0,1.45,-2.0,green);
box(truck,2.28,1.0,.055,0,3.08,-3.19,glass);
box(truck,2.15,.17,.075,0,2.17,-3.25,yellow);
box(truck,2.35,.09,.09,0,3.8,-3.15,yellow);
box(truck,1.15,.34,.14,0,4.08,-2.9,yellow);
box(truck,2.4,.22,.16,0,1.5,-3.25,steel);
for(const x of [-1.28,1.28]){box(truck,.16,.35,.33,x,2.9,-2.8,black);box(truck,.09,.65,.5,x,2.9,-1.85,glass);}
const wheels=[];
for(const z of [-2.0,1.15,2.15])for(const x of [-1.32,1.32]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.56,.56,.26,20),black);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.58,z);wheel.castShadow=true;truck.add(wheel);wheels.push(wheel);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.275,20),steel);hub.rotation.z=Math.PI/2;hub.position.copy(wheel.position);hub.position.x+=x>0?.01:-.01;truck.add(hub);}
// Sattelkupplung und Ladekran als bewegliche Prototyp-Geometrie.
box(truck,1.8,.16,1.6,0,1.45,1.9,steel);
const crane=new THREE.Group();crane.position.set(0,1.55,-.45);truck.add(crane);
box(crane,.85,1.4,.85,0,.7,0,black);
const armPivot=new THREE.Group();armPivot.position.set(0,1.3,0);crane.add(armPivot);
const arm=box(armPivot,.5,.52,4.4,0,0,2.15,black);
box(armPivot,.22,.22,3.5,0,.35,2.5,steel);
const boom=new THREE.Group();boom.position.set(0,0,4.25);armPivot.add(boom);
box(boom,.37,.37,3,0,0,1.4,black);
const hook=box(boom,.13,.7,.13,0,-.45,2.85,yellow);
const outriggers=[];
for(const x of [-1,1]){const leg=box(truck,2,.18,.25,x*1.9,1.35,-.25,black);const foot=box(truck,.25,1.25,.25,x*2.85,.67,-.25,steel);outriggers.push([leg,foot]);}
// Kleine Firmenfarb-Akzente am Führerhaus.
for(const x of [-1.26,1.26]){const stripe=box(truck,.035,.18,1.6,x,2.35,-1.95,yellow);stripe.rotation.x=-.16;}
// Optionales, detailliertes Fahrzeugmodell: sobald die Datei vorhanden ist,
// ersetzt sie den geometrischen Prototyp, ohne die Scrollfahrt zu ändern.
// Ausrichtung des Modells: Fahrzeugfront in Richtung -Z, Y nach oben.
const prototypeParts = [...truck.children];
let detailedModelLoaded = false;
const modelLoader = new GLTFLoader();
modelLoader.load(
  'assets/models/rohner-volvo-fh540.glb',
  (gltf) => {
    const model = gltf.scene;
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    if (size.length() === 0) {
      console.warn('Volvo-Modell enthält keine nutzbare Geometrie.');
      return;
    }
    // Einheitliche Länge: passt zum bisherigen LKW-Prototyp.
    const scale = 6.6 / Math.max(size.z, 0.001);
    model.scale.setScalar(scale);
    bounds.setFromObject(model);
    const center = bounds.getCenter(new THREE.Vector3());
    // Fahrzeug auf Strassenhöhe setzen und um den bisherigen Ursprung zentrieren.
    model.position.set(-center.x, -bounds.min.y, -center.z);
    model.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    truck.add(model);
    prototypeParts.forEach((part) => { part.visible = false; });
    detailedModelLoaded = true;
    console.info('Rohner Volvo 3D-Modell geladen.');
  },
  undefined,
  () => {
    console.info('Noch kein Volvo-GLB vorhanden: Der funktionierende Prototyp bleibt sichtbar.');
  }
);
const target=new THREE.Vector3(),desired=new THREE.Vector3();
let progress=0;
function updateProgress(){const max=document.documentElement.scrollHeight-innerHeight;progress=max>0?Math.min(1,Math.max(0,scrollY/max)):0;document.querySelector('#progress-fill').style.height=`${progress*100}%`;}
addEventListener('scroll',updateProgress,{passive:true});updateProgress();
function animate(){requestAnimationFrame(animate);const t=progress;
// Fortschritt der Reise: Fahrzeug bewegt sich auf der Strasse.
truck.position.z=-7+t*17;
truck.rotation.y=Math.sin(t*Math.PI*2)*.08;
if (!detailedModelLoaded) for(const wheel of wheels)wheel.rotation.x=-t*17/.56;
const lift=THREE.MathUtils.smoothstep(t,.47,.68)*(1-THREE.MathUtils.smoothstep(t,.78,.93));
if (!detailedModelLoaded) { armPivot.rotation.x=-lift*.8;boom.rotation.x=-lift*.48;
for(const [leg,foot] of outriggers){leg.scale.x=1+lift*.55;foot.position.y=.67-lift*.15;} }
const mobile=innerWidth<700;
const side=mobile?4.5:8;
desired.set(side, mobile?5.5:6.3,truck.position.z+(mobile?12:13));
camera.position.lerp(desired,.055);
target.set(0,2.0,truck.position.z);
camera.lookAt(target);
renderer.render(scene,camera);
}
camera.position.set(8,6,7);animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
