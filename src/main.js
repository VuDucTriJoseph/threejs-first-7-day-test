import * as THREE from "three";
import { OrbitControls, RGBELoader } from "three/examples/jsm/Addons.js";

const canvas = document.querySelector("#app");

const scene = new THREE.Scene();

const size = {
  width: window.innerWidth,
  height: window.innerHeight,
};
const camera = new THREE.PerspectiveCamera(75, size.width / size.height);
camera.position.z = 3;
scene.add(camera);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

const pointLight = new THREE.PointLight(0xfffacc, 10);
pointLight.position.set(2, 3, 4);
pointLight.castShadow = true;
scene.add(pointLight);

const helper = new THREE.PointLightHelper(pointLight, 0.2, 0xff356b);
scene.add(helper);

const rgbeLoader = new RGBELoader();
rgbeLoader.load("/christmas_photo_studio_04_1k.hdr", (environmentMap) => {
  environmentMap.mapping = THREE.EquirectangularReflectionMapping;

  scene.environment = environmentMap;
});

const plane = new THREE.Mesh(
  new THREE.PlaneGeometry(10, 10),
  new THREE.MeshStandardMaterial({ color: 0x444444 }),
);
plane.rotation.x = -Math.PI * 0.5;
plane.position.y = -1;
plane.receiveShadow = true;
scene.add(plane);

const fogColor = "#eeeeee";
// scene.background = new THREE.Color(fogColor);
scene.fog = new THREE.FogExp2(fogColor, 0.1);

const geometry = new THREE.SphereGeometry(1, 128, 128);

const textureLoader = new THREE.TextureLoader();

const colorTextture = textureLoader.load(
  "/textures_metal/rusty_metal_sheet_diff_1k.jpg",
);
const normalTexture = textureLoader.load(
  "/textures_metal/rusty_metal_sheet_nor_gl_1k.jpg",
);
const roughnessTextture = textureLoader.load(
  "/textures_metal/rusty_metal_sheet_rough_1k.jpg",
);
const ambientOcclusionTexture = textureLoader.load(
  "/textures_metal/rusty_metal_sheet_ao_1k.jpg",
);
const displacementTextture = textureLoader.load(
  "/textures_metal/rusty_metal_sheet_disp_1k.jpg",
);

const material = new THREE.MeshStandardMaterial({
  map: colorTextture,
  normalMap: normalTexture,
  aoMap: ambientOcclusionTexture,
  displacementMap: displacementTextture,
  roughnessMap: roughnessTextture,
});

const mesh = new THREE.Mesh(geometry, material);
mesh.castShadow = true;
scene.add(mesh);

const renderer = new THREE.WebGLRenderer({ canvas: canvas });
renderer.setSize(size.width, size.height);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

window.addEventListener("resize", () => {
  ((size.width = window.innerWidth), (size.height = window.innerHeight));

  camera.aspect = size.width / size.height;
  camera.updateProjectionMatrix();

  renderer.setSize(size.width, size.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

function animate() {
  window.requestAnimationFrame(animate);

  controls.update();
  renderer.render(scene, camera);
}

animate();
