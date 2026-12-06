import * as THREE from 'three';
import { OrbitControls } from './OrbitControls.js';
import { GLTFLoader } from './GLTFLoader.js';
import { RoomEnvironment } from './RoomEnvironment.js';

import { enableFullSkinning } from './skin.js';

const stage = document.querySelector('#stage');
const status = document.querySelector('#status');
const fpsLabel = document.querySelector('#fps');
const sizeLabel = document.querySelector('#size');
const clipLabel = document.querySelector('#clip-label');
const durationLabel = document.querySelector('#duration');
const pauseButton = document.querySelector('#pause');
const pauseLabel = document.querySelector('#pause-label');
const pauseIcon = document.querySelector('#pause-icon');
const buttons = [...document.querySelectorAll('[data-clip]')];

async function start() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'default' });
  stage.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#e9eff8');
  scene.fog = new THREE.FogExp2('#e9eff8', .10);
  const room = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(room, .04).texture;
  room.dispose();
  pmrem.dispose();
  scene.environmentIntensity = .75;

  const camera = new THREE.PerspectiveCamera(34, 1, .025, 35);
  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enablePan = false;
  orbit.enableDamping = true;
  orbit.dampingFactor = .085;
  orbit.minPolarAngle = .15;
  orbit.maxPolarAngle = Math.PI / 2 + .17;
  orbit.minDistance = .55;
  orbit.maxDistance = 5;
  orbit.touches.ONE = THREE.TOUCH.ROTATE;
  orbit.touches.TWO = THREE.TOUCH.DOLLY_PAN;

  const sun = new THREE.DirectionalLight('#fff3e5', 2.15);
  sun.position.set(2.5, 4.3, 3.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(512, 512);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -1.25;
  sun.shadow.camera.right = sun.shadow.camera.top = 1.25;
  sun.shadow.camera.near = .2;
  sun.shadow.camera.far = 9;
  sun.shadow.bias = -.0003;
  sun.shadow.normalBias = .012;
  sun.target.position.y = .45;
  scene.add(sun, sun.target, new THREE.HemisphereLight('#f4f9ff', '#a9b6c9', 1.25));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#e0e8f4', roughness: .92 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.001;
  floor.receiveShadow = true;
  scene.add(floor);

  const response = await fetch(new URL('./JOON_Rider.glb', import.meta.url));
  if (!response.ok) throw new Error(`GLB HTTP ${response.status}`);
  const bytes = await response.arrayBuffer();
  sizeLabel.textContent = `${(bytes.byteLength / 1e6).toFixed(2)} MB`;
  const gltf = await new GLTFLoader().parseAsync(bytes, new URL('./', import.meta.url).href);
  const character = gltf.scene;
  const skins = [];
  character.traverse(object => {
    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
    if (object.isSkinnedMesh) {
      object.frustumCulled = false;
      enableFullSkinning(object);
      skins.push(object);
    }
  });
  scene.add(character);
  const box = new THREE.Box3().setFromObject(character, true);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  if (!skins.length || !Number.isFinite(size.y) || size.y <= 0) throw new Error('Invalid character skin');
  character.position.set(-center.x, -box.min.y, -center.z);
  const mixer = new THREE.AnimationMixer(character);
  const clips = new Map(gltf.animations.map(clip => [clip.name, clip]));
  for (const button of buttons) {
    if (button.dataset.clip !== 'rest' && !clips.has(button.dataset.clip)) {
      throw new Error(`Missing animation: ${button.dataset.clip}`);
    }
  }

  function resetView() {
    const visibleHeight = size.y * (camera.aspect < .75 ? 1.30 : 1.20);
    const vertical = visibleHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const horizontal = size.x * 1.19 / (2 * camera.aspect * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const distance = Math.max(vertical, horizontal);
    orbit.target.set(0, size.y * .51, 0);
    camera.position.copy(orbit.target).add(new THREE.Vector3(.33, .12, .94).normalize().multiplyScalar(distance));
    orbit.update();
  }
  document.querySelector('#reset').addEventListener('click', resetView);

  let ratio = Math.min(window.devicePixelRatio || 1, 1.65);
  let portrait;
  function resize() {
    const { clientWidth: width, clientHeight: height } = stage;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const maxPixels = 1_500_000;
    renderer.setPixelRatio(Math.min(ratio, Math.sqrt(maxPixels / (width * height))));
    renderer.setSize(width, height, false);
    const nextPortrait = camera.aspect < 1;
    if (portrait !== nextPortrait) resetView();
    portrait = nextPortrait;
  }
  new ResizeObserver(resize).observe(stage);
  window.addEventListener('orientationchange', resize);
  resize();

  let active = null;
  function setPaused(paused) {
    if (active) active.paused = paused;
    pauseButton.setAttribute('aria-pressed', String(paused));
    pauseLabel.textContent = paused ? '재생' : '일시정지';
    pauseIcon.textContent = paused ? '▶' : 'Ⅱ';
  }
  function choose(button) {
    const clip = clips.get(button.dataset.clip);
    mixer.stopAllAction();
    for (const object of skins) object.pose();
    active = clip ? mixer.clipAction(clip).reset().setLoop(THREE.LoopRepeat, Infinity).play() : null;
    mixer.update(0);
    setPaused(false);
    pauseButton.disabled = !active;
    for (const candidate of buttons) candidate.setAttribute('aria-pressed', String(candidate === button));
    clipLabel.textContent = button.textContent;
    durationLabel.textContent = clip ? `${clip.duration.toFixed(2)}초` : '';
  }
  for (const button of buttons) {
    button.disabled = false;
    button.addEventListener('click', () => choose(button));
  }
  pauseButton.addEventListener('click', () => { if (active) setPaused(!active.paused); });

  let last = 0;
  let elapsed = 0;
  let frames = 0;
  let slow = 0;
  let frameHandle = 0;
  function frame(time) {
    frameHandle = requestAnimationFrame(frame);
    const realDelta = last ? (time - last) / 1000 : 0;
    last = time;
    mixer.update(Math.min(realDelta, .05));
    orbit.update();
    renderer.render(scene, camera);
    elapsed += realDelta;
    frames++;
    if (elapsed >= .7) {
      const fps = frames / elapsed;
      fpsLabel.textContent = String(Math.round(fps));
      slow = fps < 30 ? slow + 1 : 0;
      if (slow >= 2 && ratio > 1) {
        ratio = Math.max(1, ratio - .25);
        resize();
        slow = 0;
      }
      elapsed = 0;
      frames = 0;
    }
  }
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frameHandle);
    last = elapsed = frames = 0;
    if (!document.hidden) frameHandle = requestAnimationFrame(frame);
  });
  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    status.textContent = '그래픽 연결을 복구하는 중…';
    status.hidden = false;
    cancelAnimationFrame(frameHandle);
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => location.reload());
  renderer.render(scene, camera);
  status.hidden = true;
  document.body.dataset.ready = 'true';
  frameHandle = requestAnimationFrame(frame);
}

start().catch(error => {
  console.error(error);
  status.textContent = '3D 모델을 열 수 없습니다. WebGL을 지원하는 브라우저에서 다시 시도해 주세요.';
  status.hidden = false;
  document.body.dataset.ready = 'error';
});


