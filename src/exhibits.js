import * as THREE from 'three';
import { ROOM } from './room.js';

// ---------------------------------------------------------------
// Edit this list to make the gallery your own!
// Later you can replace `colors` with your own images:
//   new THREE.TextureLoader().load('/images/my-photo.jpg')
// (put the image files in the /public/images folder)
// ---------------------------------------------------------------
const ARTWORKS = [
  { title: 'Sunrise', colors: ['#ff9a8b', '#ff6a88', '#ff99ac'], wall: 'back', x: -2.5 },
  { title: 'Ocean', colors: ['#2193b0', '#6dd5ed', '#b3ecff'], wall: 'back', x: 0 },
  { title: 'Forest', colors: ['#134e5e', '#71b280', '#c9f2c7'], wall: 'back', x: 2.5 },
  { title: 'Night City', colors: ['#141e30', '#243b55', '#f7b733'], wall: 'left', x: -2 },
  { title: 'Lotus', colors: ['#ffafbd', '#ffc3a0', '#fff1e6'], wall: 'left', x: 2 },
  { title: 'Desert', colors: ['#c79081', '#dfa579', '#f6d365'], wall: 'right', x: -2 },
  { title: 'Aurora', colors: ['#0f2027', '#2c5364', '#38ef7d'], wall: 'right', x: 2 },
];

export function createExhibits(scene) {
  for (const art of ARTWORKS) scene.add(createFrame(art));

  // Objects on pedestals that you can pick up in VR
  const grabbables = [];
  const shapes = [
    { geo: new THREE.TorusKnotGeometry(0.15, 0.05, 100, 16), color: 0xe91e63, pos: [-2, 0, 0] },
    { geo: new THREE.IcosahedronGeometry(0.2), color: 0x3f51b5, pos: [0, 0, 1] },
    { geo: new THREE.DodecahedronGeometry(0.2), color: 0xffc107, pos: [2, 0, 0] },
  ];
  for (const { geo, color, pos } of shapes) {
    const pedestal = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 1, 0.5),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 })
    );
    pedestal.position.set(pos[0], 0.5, pos[2]);
    pedestal.castShadow = pedestal.receiveShadow = true;
    scene.add(pedestal);

    const obj = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, metalness: 0.3, roughness: 0.3 }));
    obj.position.set(pos[0], 1.3, pos[2]);
    obj.castShadow = true;
    obj.userData.spin = true;
    scene.add(obj);
    grabbables.push(obj);
  }

  return { grabbables };
}

function createFrame({ title, colors, wall, x }) {
  const group = new THREE.Group();
  const w = 1.6;
  const h = 1.1;

  // Frame border
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.5 })
  );
  frame.castShadow = true;
  group.add(frame);

  // "Painting" (a gradient drawn on a canvas)
  const painting = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: gradientTexture(colors) })
  );
  painting.position.z = 0.03;
  group.add(painting);

  // Title plaque
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.6, 0.15),
    new THREE.MeshBasicMaterial({ map: textTexture(title) })
  );
  plaque.position.set(0, -h / 2 - 0.2, 0.03);
  group.add(plaque);

  // Hang it on the right wall
  const y = 1.7;
  const inset = 0.03;
  if (wall === 'back') group.position.set(x, y, -ROOM.depth / 2 + inset);
  if (wall === 'left') {
    group.position.set(-ROOM.width / 2 + inset, y, x);
    group.rotation.y = Math.PI / 2;
  }
  if (wall === 'right') {
    group.position.set(ROOM.width / 2 - inset, y, x);
    group.rotation.y = -Math.PI / 2;
  }
  return group;
}

function gradientTexture(colors) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 352;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, c.width, c.height);
  colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
  // a few soft circles so it looks a bit like art
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.08 + Math.random() * 0.12})`;
    ctx.beginPath();
    ctx.arc(Math.random() * c.width, Math.random() * c.height, 30 + Math.random() * 90, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function textTexture(text) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f5f1e8';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#222';
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
