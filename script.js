
import * as THREE from "three";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07101c);
scene.fog = new THREE.Fog(0x07101c, 25, 100);

const camera = new THREE.PerspectiveCamera(
  70, window.innerWidth / window.innerHeight, 0.1, 200
);

camera.position.set(0, 2, 12);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xb9dcff, 0x172030, 2));

const mainLight = new THREE.DirectionalLight(0xffffff, 3);
mainLight.position.set(5, 12, 8);
mainLight.castShadow = true;
scene.add(mainLight);

function material(color, metalness = 0, roughness = 0.4) {
  return new THREE.MeshStandardMaterial({
    color, metalness, roughness
  });
}

const floorMat = material(0x182333, 0.75, 0.22);
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 100), floorMat
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// Полосы на полу
for (let x = -30; x <= 30; x += 5) {
  const line = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.012, 60),
    material(0x1766a5, 0.5, 0.3)
  );
  line.position.set(x, 0.015, 0);
  scene.add(line);
}

// Стены и потолок
function wall(w, h, d, x, y, z, color) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material(color, 0.35, 0.3)
  );
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

wall(60, 12, 1, 0, 6, -30, 0x111f30);
wall(1, 12, 60, -30, 6, 0, 0x111f30);
wall(1, 12, 60, 30, 6, 0, 0x111f30);
wall(60, 1, 60, 0, 12, 0, 0x101b2a);

// Светящиеся потолочные линии
for (let x = -20; x <= 20; x += 10) {
  const light = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.08, 48),
    new THREE.MeshBasicMaterial({ color: 0x5dbbff })
  );
  light.position.set(x, 11.35, 0);
  scene.add(light);
}

// Стеклянные панели
const glassMat = new THREE.MeshPhysicalMaterial({
  color: 0x4b9fd8,
  transparent: true,
  opacity: 0.16,
  roughness: 0.1,
  metalness: 0.2
});

for (let x = -20; x <= 20; x += 10) {
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 8, 0.2),
    glassMat
  );
  glass.position.set(x, 4, -29.4);
  scene.add(glass);
}

// BMW — процедурная демонстрационная 3D-модель
// Для точного внешнего вида оригинальных моделей понадобятся реальные 3D-ассеты.
const cars = [];

function createCar(name, color, x, z, description) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const paint = material(color, 0.75, 0.2);
  const black = material(0x080d13, 0.4, 0.2);
  const chrome = material(0xbac8d5, 0.85, 0.18);
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x183a55,
    metalness: 0.6,
    roughness: 0.12,
    transparent: true,
    opacity: 0.85
  });

  function part(geo, mat, px, py, pz) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(px, py, pz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }

  // Кузов
  part(new THREE.BoxGeometry(2.25, 0.65, 4.6), paint, 0, 0.85, 0);
  part(new THREE.BoxGeometry(1.85, 0.65, 2.15), paint, 0, 1.42, -0.15);

  // Стеклянная кабина
  part(new THREE.BoxGeometry(1.72, 0.52, 1.95), glass, 0, 1.48, -0.15);

  // Крыша
  part(new THREE.BoxGeometry(1.75, 0.12, 1.9), black, 0, 1.78, -0.15);

  // Решётка в стиле BMW
  for (let side of [-1, 1]) {
    part(
      new THREE.BoxGeometry(0.32, 0.4, 0.08),
      black, side * 0.22, 0.91, 2.34
    );
  }

  // Фары
  for (let side of [-1, 1]) {
    const headlight = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.13, 0.07),
      new THREE.MeshBasicMaterial({ color: 0xc9edff })
    );
    headlight.position.set(side * 0.72, 1.05, 2.33);
    group.add(headlight);
  }

  // Колёса
  for (let side of [-1, 1]) {
    for (let front of [-1, 1]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.43, 0.43, 0.22, 32),
        black
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(side * 1.12, 0.55, front * 1.5);
      wheel.castShadow = true;
      group.add(wheel);

      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.23, 0.23, 0.24, 24),
        chrome
      );
      rim.rotation.z = Math.PI / 2;
      rim.position.copy(wheel.position);
      group.add(rim);
    }
  }

  // Задние фонари
  for (let side of [-1, 1]) {
    part(
      new THREE.BoxGeometry(0.55, 0.15, 0.08),
      material(0xff101c), side * 0.72, 1.05, -2.34
    );
  }

  scene.add(group);
  cars.push({ group, name, description });
}

// Расстановка автомобилей
createCar("BMW M5", 0x172c51, -15, -12, "Спортивный бизнес-седан BMW M5.");
createCar("BMW M4 Competition", 0x991b24, 0, -12, "Мощное спортивное купе BMW M4 Competition.");
createCar("BMW M3", 0xeeeeee, 15, -12, "Легендарный спортивный седан BMW M3.");
createCar("BMW M8", 0x111111, -15, 7, "Премиальное спортивное купе BMW M8.");
createCar("BMW XM", 0x345c42, 0, 7, "Мощный гибридный внедорожник BMW XM.");
createCar("BMW X5", 0x777777, 15, 7, "Премиальный внедорожник BMW X5.");
createCar("BMW X6", 0x243b60, -8, 22, "Спортивный кроссовер BMW X6.");
createCar("BMW X7", 0x999999, 8, 22, "Большой роскошный внедорожник BMW X7.");

// Таблички с названиями
cars.forEach(car => {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#07182a";
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 44px Arial";
  ctx.textAlign = "center";
  ctx.fillText(car.name, 256, 80);

  const texture = new THREE.CanvasTexture(canvas);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 1),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true })
  );
  sign.position.set(car.group.position.x, 3, car.group.position.z - 3);
  scene.add(sign);
});

// Управление игроком
const keys = {};
let yaw = 0;
let pitch = 0;
let locked = false;

document.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;

  if (e.key.toLowerCase() === "e") inspectCar();
});

document.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

renderer.domElement.addEventListener("click", () => {
  if (!locked) renderer.domElement.requestPointerLock();
});

document.addEventListener("pointerlockchange", () => {
  locked = document.pointerLockElement === renderer.domElement;
});

document.addEventListener("mousemove", e => {
  if (!locked) return;
  yaw -= e.movementX * 0.002;
  pitch -= e.movementY * 0.002;
  pitch = THREE.MathUtils.clamp(pitch, -1.1, 1.1);
});

const direction = new THREE.Vector3();
const right = new THREE.Vector3();
const move = new THREE.Vector3();

function inspectCar() {
  let nearest = null;
  let distance = Infinity;

  cars.forEach(car => {
    const d = camera.position.distanceTo(car.group.position);
    if (d < distance) {
      distance = d;
      nearest = car;
    }
  });

  if (nearest && distance < 7) {
    document.getElementById("carName").textContent = nearest.name;
    document.getElementById("carDescription").textContent =
      nearest.description;
    document.getElementById("carInfo").classList.remove("hidden");
    document.getElementById("message").textContent =
      "Вы осматриваете " + nearest.name;
  } else {
    document.getElementById("message").textContent =
      "Подойдите ближе к автомобилю";
  }
}

document.getElementById("closeInfo").addEventListener("click", () => {
  document.getElementById("carInfo").classList.add("hidden");
});

// Камера и движение
function animate() {
  requestAnimationFrame(animate);

  direction.set(-Math.sin(yaw), 0, -Math.cos(yaw));
  right.set(Math.cos(yaw), 0, -Math.sin(yaw));
  move.set(0, 0, 0);

  if (keys.w) move.add(direction);
  if (keys.s) move.sub(direction);
  if (keys.d) move.add(right);
  if (keys.a) move.sub(right);

  if (move.length() > 0) {
    move.normalize().multiplyScalar(0.13);
    camera.position.add(move);
  }

  camera.position.x = THREE.MathUtils.clamp(camera.position.x, -27, 27);
  camera.position.z = THREE.MathUtils.clamp(camera.position.z, -27, 27);
  camera.position.y = 2;

  camera.rotation.order = "YXZ";
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;

  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

document.getElementById("loading").classList.add("done");
animate();
