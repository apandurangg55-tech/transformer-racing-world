
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const canvas = document.getElementById("gameCanvas");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 25, 90);

const camera = new THREE.PerspectiveCamera(
  65, 1, 0.1, 200
);
camera.position.set(0, 6, 12);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;

// Lighting
scene.add(new THREE.HemisphereLight(0xffffff, 0x444466, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(-5, 10, 5);
scene.add(sun);

// Road
const road = new THREE.Mesh(
  new THREE.PlaneGeometry(12, 100),
  new THREE.MeshStandardMaterial({ color: 0x252a35 })
);
road.rotation.x = -Math.PI / 2;
road.position.z = -40;
scene.add(road);

// Road borders
for (const x of [-6, 6]) {
  const border = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.15, 100),
    new THREE.MeshStandardMaterial({ color: 0x00dfff })
  );
  border.position.set(x, 0.08, -40);
  scene.add(border);
}

// Lane markings
const lines = [];

for (let i = 0; i < 20; i++) {
  for (const x of [-2, 2]) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.04, 2),
      new THREE.MeshStandardMaterial({ color: 0xffffff })
    );
    line.position.set(x, 0.04, -i * 5);
    scene.add(line);
    lines.push(line);
  }
}

// Racing car
const car = new THREE.Group();

const body = new THREE.Mesh(
  new THREE.BoxGeometry(1.6, 0.6, 2.8),
  new THREE.MeshStandardMaterial({
    color: 0x00bfff,
    metalness: 0.6,
    roughness: 0.3
  })
);
body.position.y = 0.65;
car.add(body);

const cabin = new THREE.Mesh(
  new THREE.BoxGeometry(1.15, 0.65, 1.3),
  new THREE.MeshStandardMaterial({
    color: 0x172b46,
    metalness: 0.5
  })
);
cabin.position.set(0, 1.2, -0.15);
car.add(cabin);

// Wheels
for (const x of [-0.9, 0.9]) {
  for (const z of [-0.85, 0.85]) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 0.25, 20),
      new THREE.MeshStandardMaterial({ color: 0x111111 })
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.35, z);
    car.add(wheel);
  }
}

car.position.set(0, 0, 5);
scene.add(car);

// Game controls
let movingLeft = false;
let movingRight = false;
let playing = false;
let speed = 0;

function control(id, direction) {
  const button = document.getElementById(id);
  button.addEventListener("pointerdown", e => {
    e.preventDefault();
    if (direction < 0) movingLeft = true;
    else movingRight = true;
  });
  button.addEventListener("pointerup", () => {
    movingLeft = false;
    movingRight = false;
  });
  button.addEventListener("pointerleave", () => {
    movingLeft = false;
    movingRight = false;
  });
  button.addEventListener("pointercancel", () => {
    movingLeft = false;
    movingRight = false;
  });
}

control("leftBtn", -1);
control("rightBtn", 1);

document.getElementById("startBtn").onclick = () => {
  playing = true;
  speed = 25;
  document.getElementById("status").textContent = "RACE STARTED!";
};

window.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") movingLeft = true;
  if (e.key === "ArrowRight") movingRight = true;
});
window.addEventListener("keyup", e => {
  if (e.key === "ArrowLeft") movingLeft = false;
  if (e.key === "ArrowRight") movingRight = false;
});

// Screen resize
function resize() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
window.addEventListener("resize", resize);
resize();

// Animation
let previous = 0;

function animate(time) {
  requestAnimationFrame(animate);

  const dt = Math.min((time - previous) / 1000, 0.05);
  previous = time;

  if (playing) {
    if (movingLeft) car.position.x -= 6 * dt;
    if (movingRight) car.position.x += 6 * dt;

    car.position.x = THREE.MathUtils.clamp(
      car.position.x, -4.5, 4.5
    );

    lines.forEach(line => {
      line.position.z += speed * dt;
      if (line.position.z > 10) {
        line.position.z -= 100;
      }
    });

    document.getElementById("status").textContent =
      "SPEED: " + Math.round(speed) + " KM/H";
  }

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
