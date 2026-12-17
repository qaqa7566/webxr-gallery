import * as THREE from 'three';

// Room size in meters (WebXR uses 1 unit = 1 meter)
export const ROOM = { width: 10, depth: 12, height: 4 };

export function createRoom(scene) {
  const { width, depth, height } = ROOM;

  // Lights
  scene.add(new THREE.HemisphereLight(0xffffff, 0x444455, 1.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.position.set(3, 6, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -width / 2;
  sun.shadow.camera.right = width / 2;
  sun.shadow.camera.top = depth / 2;
  sun.shadow.camera.bottom = -depth / 2;
  scene.add(sun);

  // Floor (checker texture drawn on a canvas, so no image files are needed)
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: checkerTexture(width, depth), roughness: 0.8 })
  );
  floor.receiveShadow = true;
  floor.name = 'floor';
  scene.add(floor);

  // Walls
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xece8e1, roughness: 0.95 });
  const walls = [
    { w: width, pos: [0, height / 2, -depth / 2], rot: 0 },
    { w: width, pos: [0, height / 2, depth / 2], rot: Math.PI },
    { w: depth, pos: [-width / 2, height / 2, 0], rot: Math.PI / 2 },
    { w: depth, pos: [width / 2, height / 2, 0], rot: -Math.PI / 2 },
  ];
  for (const { w, pos, rot } of walls) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, height), wallMat);
    wall.position.set(...pos);
    wall.rotation.y = rot;
    wall.receiveShadow = true;
    scene.add(wall);
  }

  // Ceiling
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xd9d6d0 })
  );
  ceiling.position.y = height;
  scene.add(ceiling);

  return { floor };
}

function checkerTexture(width, depth) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#8a6f55';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#7a614a';
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillRect(64, 64, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(width, depth);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
