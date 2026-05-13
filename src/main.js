import * as THREE from "three";
import { OrbitControls, RGBELoader } from "three/examples/jsm/Addons.js";
import GUI from "three/examples/jsm/libs/lil-gui.module.min.js";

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

const pointLight = new THREE.PointLight("#f8f0a7", 20);
pointLight.position.set(2, 3, 4);
pointLight.castShadow = true;
pointLight.shadow.mapSize.width = 1024;
pointLight.shadow.mapSize.height = 1024;
scene.add(pointLight);

const helper = new THREE.PointLightHelper(pointLight, 0.2, 0xff356b);
scene.add(helper);

const rgbeLoader = new RGBELoader();
rgbeLoader.load("/christmas_photo_studio_04_1k.hdr", (environmentMap) => {
  environmentMap.mapping = THREE.EquirectangularReflectionMapping;

  scene.environment = environmentMap;
});

const fogColor = "#eeeeee";
scene.background = new THREE.Color(fogColor);
scene.fog = new THREE.FogExp2(fogColor, 0.1);

const plane = new THREE.Mesh(
  new THREE.PlaneGeometry(10, 10),
  new THREE.MeshStandardMaterial({ color: 0x444444 }),
);
plane.rotation.x = -Math.PI * 0.5;
plane.position.y = -1;
plane.receiveShadow = true;
scene.add(plane);

const geometry = new THREE.SphereGeometry(1, 128, 128);
geometry.setAttribute(
  "uv2",
  new THREE.Float32BufferAttribute(geometry.attributes.uv.array, 2),
);

const textureLoader = new THREE.TextureLoader();

const colorTextture = textureLoader.load(
  "/textures_metal/rusty_metal_sheet_diff_1k.jpg",
);
colorTextture.colorSpace = THREE.SRGBColorSpace;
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

const gui = new GUI({ title: "lab test 7 day" });

const sphereMesh = gui.addFolder("Object");
sphereMesh.add(material, "metalness", 0, 1, 0.01).name("do bong kim loai");
sphereMesh.add(material, "roughness", 0, 1, 0.01).name("do nham be mat");
sphereMesh.add(material.normalScale, "x", -5, 5, 0.1).name("normal X");
sphereMesh
  .add(material, "displacementScale", 0, 0.5, 0.001)
  .name("displacement");

sphereMesh.add(material, "aoMapIntensity", 0, 5, 0.1).name("do sau");

const debugObject = {
  emergencySwitch: function () {
    pointLight.color.set(0xf43535 ? 0xf8f0a7 : 0xf43535);
    scene.fog.density = Math.min(scene.fog.density * 2, 0.3);
  },
};

gui.add(debugObject, "emergencySwitch");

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
