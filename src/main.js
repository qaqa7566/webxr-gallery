import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { XRControllerModelFactory } from 'three/addons/webxr/XRControllerModelFactory.js';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { createRoom, ROOM } from './room.js';
import { createExhibits } from './exhibits.js';
import { isBenchmark, createBenchmark } from './benchmark.js';

// ---------- Renderer, scene, camera ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.xr.enabled = true;
document.body.appendChild(renderer.domElement);
document.body.appendChild(VRButton.createButton(renderer));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1b1d22);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.05, 100);
camera.position.set(0, 1.6, 3);

// The "player" group. In VR we move this group (teleport / snap turn)
// instead of the camera, because the headset controls the camera itself.
const player = new THREE.Group();
player.add(camera);
scene.add(player);

// ---------- World ----------
const { floor } = createRoom(scene);
const { grabbables } = createExhibits(scene);

// ---------- Desktop controls (mouse + WASD) ----------
const desktopControls = new PointerLockControls(camera, document.body);
const overlay = document.getElementById('overlay');
overlay.addEventListener('click', () => desktopControls.lock());
desktopControls.addEventListener('lock', () => (overlay.style.display = 'none'));
desktopControls.addEventListener('unlock', () => (overlay.style.display = ''));

const keys = new Set();
window.addEventListener('keydown', (e) => keys.add(e.code));
window.addEventListener('keyup', (e) => keys.delete(e.code));

function updateDesktop(dt) {
  if (!desktopControls.isLocked) return;
  const speed = 2.5 * dt;
  if (keys.has('KeyW')) desktopControls.moveForward(speed);
  if (keys.has('KeyS')) desktopControls.moveForward(-speed);
  if (keys.has('KeyD')) desktopControls.moveRight(speed);
  if (keys.has('KeyA')) desktopControls.moveRight(-speed);
  // keep the player inside the room
  const m = 0.4;
  camera.position.x = THREE.MathUtils.clamp(camera.position.x, -ROOM.width / 2 + m, ROOM.width / 2 - m);
  camera.position.z = THREE.MathUtils.clamp(camera.position.z, -ROOM.depth / 2 + m, ROOM.depth / 2 - m);
}

// ---------- VR controllers ----------
const raycaster = new THREE.Raycaster();
const tempMatrix = new THREE.Matrix4();
const controllerModelFactory = new XRControllerModelFactory();

// Ring that shows where you will teleport
const teleportMarker = new THREE.Mesh(
  new THREE.RingGeometry(0.18, 0.25, 32).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: 0x4fc3f7 })
);
teleportMarker.visible = false;
scene.add(teleportMarker);

const controllers = [0, 1].map((i) => {
  const controller = renderer.xr.getController(i);
  controller.userData = { grabbed: null, aiming: false };

  // laser pointer line
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]),
    new THREE.LineBasicMaterial({ color: 0xffffff })
  );
  line.scale.z = 5;
  controller.add(line);

  controller.addEventListener('selectstart', onSelectStart);
  controller.addEventListener('selectend', onSelectEnd);
  controller.addEventListener('connected', (e) => (controller.userData.gamepad = e.data.gamepad));
  controller.addEventListener('disconnected', () => (controller.userData.gamepad = null));
  player.add(controller);

  const grip = renderer.xr.getControllerGrip(i);
  grip.add(controllerModelFactory.createControllerModel(grip));
  player.add(grip);

  return controller;
});

function intersect(controller, objects) {
  tempMatrix.identity().extractRotation(controller.matrixWorld);
  raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
  raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMatrix);
  return raycaster.intersectObjects(objects, true);
}

function grabbableRoot(object) {
  while (object && !grabbables.includes(object)) object = object.parent;
  return object;
}

// Trigger pressed: grab an object if pointing at one, otherwise start aiming a teleport.
function onSelectStart(event) {
  const controller = event.target;
  const hit = intersect(controller, grabbables)[0];
  if (hit) {
    const obj = grabbableRoot(hit.object);
    controller.attach(obj); // keeps its world position while following the controller
    controller.userData.grabbed = obj;
  } else {
    controller.userData.aiming = true;
  }
}

// Trigger released: drop the object, or teleport to the marker.
function onSelectEnd(event) {
  const controller = event.target;
  if (controller.userData.grabbed) {
    scene.attach(controller.userData.grabbed);
    controller.userData.grabbed = null;
  } else if (controller.userData.aiming && teleportMarker.visible) {
    // Move the player so the user's head ends up over the marker
    const head = new THREE.Vector3();
    camera.getWorldPosition(head);
    player.position.x += teleportMarker.position.x - head.x;
    player.position.z += teleportMarker.position.z - head.z;
  }
  controller.userData.aiming = false;
  teleportMarker.visible = false;
}

// Snap turn with the thumbstick
let snapReady = true;
function updateSnapTurn() {
  for (const c of controllers) {
    const axes = c.userData.gamepad?.axes;
    if (!axes || axes.length < 4) continue;
    const x = axes[2];
    if (Math.abs(x) > 0.7 && snapReady) {
      // rotate around the head, not the room origin
      const head = new THREE.Vector3();
      camera.getWorldPosition(head);
      const angle = (x > 0 ? -1 : 1) * THREE.MathUtils.degToRad(45);
      player.position.sub(head).applyAxisAngle(new THREE.Vector3(0, 1, 0), angle).add(head);
      player.rotateY(angle);
      snapReady = false;
    } else if (Math.abs(x) < 0.3) {
      snapReady = true;
    }
  }
}

function updateTeleportAim() {
  for (const c of controllers) {
    if (!c.userData.aiming) continue;
    const hit = intersect(c, [floor])[0];
    teleportMarker.visible = !!hit;
    if (hit) teleportMarker.position.copy(hit.point).setY(0.01);
  }
}

// When entering VR, start where the desktop camera was standing
renderer.xr.addEventListener('sessionstart', () => {
  player.position.set(camera.position.x, 0, camera.position.z);
});
renderer.xr.addEventListener('sessionend', () => {
  player.position.set(0, 0, 0);
  player.rotation.set(0, 0, 0);
  camera.position.set(0, 1.6, 3);
});

// ---------- Benchmark mode (add ?benchmark to the URL) ----------
const bench = isBenchmark() ? createBenchmark({ renderer, camera }) : null;
if (bench) overlay.style.display = 'none';

// ---------- Loop ----------
const clock = new THREE.Clock();
renderer.setAnimationLoop((time) => {
  const dt = clock.getDelta();
  if (renderer.xr.isPresenting) {
    updateTeleportAim();
    updateSnapTurn();
  } else {
    updateDesktop(dt);
  }
  for (const g of grabbables) if (g.userData.spin && !controllers.some((c) => c.userData.grabbed === g)) g.rotation.y += dt * 0.5;
  if (bench) bench.beforeRender(time);
  renderer.render(scene, camera);
  if (bench) bench.afterRender();
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
