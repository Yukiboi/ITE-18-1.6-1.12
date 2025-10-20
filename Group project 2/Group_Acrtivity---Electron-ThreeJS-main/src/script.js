import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import * as dat from 'lil-gui'
import typefaceFont from '../static/fonts/helvetiker_regular.typeface.json';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';


// Menu System
const mainMenu = document.getElementById('mainMenu');
const startBtn = document.getElementById('startBtn');
const exitBtn = document.getElementById('exitBtn');

// Menu event listeners
startBtn.addEventListener('click', () => {
    console.log('Start button clicked - hiding main menu');
    hideMenu();
});

exitBtn.addEventListener('click', () => {
    console.log('Exit button clicked');
    if (window.electronAPI) {
        window.electronAPI.closeApp();
    } else {
        window.close();
    }
});

function hideMenu() {
    mainMenu.classList.add('hidden');
}

function showMenu() {
    mainMenu.classList.remove('hidden');
}

window.hideMenu = hideMenu;
window.showMenu = showMenu;

const loadingManager = new THREE.LoadingManager()
loadingManager.onStart = () => { console.log('loading started') }
loadingManager.onLoad = () => { console.log('loading finished') }
loadingManager.onProgress = () => { console.log('loading progressing') }
loadingManager.onError = () => { console.log('loading error') }

/*
    Fonts
*/
const fontLoader = new FontLoader()
let text;
const textSpin = {
    enabled: false,
    speed: 0.01
};

fontLoader.load(
    './fonts/helvetiker_regular.typeface.json',
    (font) => {
        console.log('Font loaded')
    }
)

// Debug
const gui = new dat.GUI()

const treeCollisionRadius = 3.0;
const treePositions = [];
const treeBoundingSpheres = [];

// Scene brightness settings
const brightnessSettings = {
    ambient: 0.4,
    moonlight: 0.2
};

// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/*
 * Textures
 */
const textureLoader = new THREE.TextureLoader(loadingManager);
const cubeTextureLoader = new THREE.CubeTextureLoader();
const cloudTexture = cubeTextureLoader.load([
    './textures/sky/Night-Sky.jpg',
    './textures/sky/Night-Sky.jpg',
    './textures/sky/Night-Sky.jpg',
    './textures/sky/Night-Sky.jpg',
    './textures/sky/Night-Sky.jpg',
    './textures/sky/Night-Sky.jpg',
]);

//make groundTexture be a glb file that repeats across the size
const groundTexture = textureLoader.load('./textures/ground/forrest_ground_diff.jpg')
const groundRoughTexture = textureLoader.load('./textures/ground/forrest_ground_rough.jpg')
const groundDispTexture = textureLoader.load('./textures/ground/forrest_ground_disp.png')
const moonTexture = textureLoader.load('./textures/moon/moon.png')
const gltfLoader = new GLTFLoader(loadingManager);


function loadAndPlaceAsset(config) {
    const loader = new GLTFLoader(loadingManager);

    loader.load(
        config.filePath,
        (gltf) => {
            console.log(`Asset loaded from: ${config.filePath}`);
            const model = gltf.scene;
            
            
            model.scale.copy(config.scale);

            
            for (let i = 0; i < config.instanceCount; i++) {
                const clone = model.clone();

                const x = (Math.random() - 0.5) * config.areaSize;
                const z = (Math.random() - 0.5) * config.areaSize;
                
                clone.position.set(x, config.yPosition, z);
                clone.rotation.y = Math.random() * Math.PI * 2;
                
                scene.add(clone);
            }
        },
        undefined,
        (error) => {
            console.error(`Failed to load asset from: ${config.filePath}`, error);
        }
    );
}

loadAndPlaceAsset({
    filePath: './assets/single_grass.glb',      
    instanceCount: 300,
    scale: new THREE.Vector3(.05, .05, .05),
    areaSize: 400,
    yPosition: -5
});

loadAndPlaceAsset({
    filePath: './assets/pine_tree.glb',      
    instanceCount: 500,
    scale: new THREE.Vector3(10, 10, 10),
    areaSize: 800,
    yPosition: -5
});

loadAndPlaceAsset({
    filePath: './assets/pine_tree(1).glb',      
    instanceCount: 600,
    scale: new THREE.Vector3(10, 10, 10),
    areaSize: 800,
    yPosition: -5
});

loadAndPlaceAsset({
    filePath: './assets/realistic_grass.glb',      
    instanceCount: 700,
    scale: new THREE.Vector3(.5, .5, .5),
    areaSize: 800,
    yPosition: -5
}); 


/*
 * Objects
 */
scene.background = cloudTexture;

//Ground
groundTexture.wrapS = THREE.RepeatWrapping;
groundTexture.wrapT = THREE.RepeatWrapping;
groundTexture.repeat.set(50, 50);
groundRoughTexture.wrapS = THREE.RepeatWrapping;
groundRoughTexture.wrapT = THREE.RepeatWrapping;
groundRoughTexture.repeat.copy(groundTexture.repeat);
groundDispTexture.wrapS = THREE.RepeatWrapping;
groundDispTexture.wrapT = THREE.RepeatWrapping;
groundDispTexture.repeat.copy(groundTexture.repeat);

const groundMaterial = new THREE.MeshStandardMaterial({
    map: groundTexture,
    roughnessMap: groundRoughTexture,
    displacementMap: groundDispTexture,
    roughness: 1.0,
    metalness: 0.0,
    displacementScale: 0.2,
    displacementBias: 0.0,
    side: THREE.DoubleSide
})

const groundGeometry = new THREE.PlaneGeometry(1000, 1000, 256, 256)
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -5;
scene.add(ground);

// Moon
const moonMaterial = new THREE.MeshStandardMaterial({
    map: moonTexture,
    color: 0xffffff,
    emissive: 0x111111,
    emissiveMap: moonTexture,
    emissiveIntensity: 0.1,
    roughness: 1,
    metalness: 0
});

const moon = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 32), moonMaterial);
moon.position.set(50, 90, -100);
scene.add(moon);

// Bloom moon
const moonBloomMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
const moonBloom = new THREE.Mesh(moon.geometry.clone(), moonBloomMaterial);
moonBloom.position.copy(moon.position);
moonBloom.layers.set(1);
scene.add(moonBloom);

const cube = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x00ff00 }));
scene.add(cube);

/*
* Lights
*/
const ambientLight = new THREE.AmbientLight(0x223344, brightnessSettings.ambient);
scene.add(ambientLight);

const moonLight = new THREE.DirectionalLight(0x445566, brightnessSettings.moonlight);
moonLight.position.set(10, 20, 10);
scene.add(moonLight);

const lightFolder = gui.addFolder('Scene Brightness');
lightFolder.add(brightnessSettings, 'ambient', 0, 1, 0.01).name('Ambient Light').onChange(value => { ambientLight.intensity = value; });
lightFolder.add(brightnessSettings, 'moonlight', 0, 1, 0.01).name('Moonlight').onChange(value => { moonLight.intensity = value; });

// Sizes
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

// Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 2000)
camera.position.set(0, 1, 3)
camera.layers.set(0);
scene.add(camera)

// FPS-style camera controls
let pitch = 0;
let yaw = 0;
let isPointerLocked = false;

const cameraSettings = {
    moveSpeed: 0.2,
    rotateSpeed: 0.02,
    zoomSpeed: 0.1
}

const keys = {
    w: false, a: false, s: false, d: false,
    q: false, e: false, shift: false, ctrl: false
}
// ------------------------------------------

canvas.addEventListener('click', () => {
    canvas.requestPointerLock();
});

document.addEventListener('pointerlockchange', () => {
    isPointerLocked = document.pointerLockElement === canvas;
});

canvas.addEventListener('mousemove', (event) => {
    if (isPointerLocked) {
        yaw -= event.movementX * 0.002;
        pitch -= event.movementY * 0.002;
        pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, pitch));
        camera.rotation.order = 'YXZ';
        camera.rotation.y = yaw;
        camera.rotation.x = pitch;
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        showMenu();
        return;
    }
    if (keys.hasOwnProperty(event.key.toLowerCase())) {
        keys[event.key.toLowerCase()] = true;
    }
});

document.addEventListener('keyup', (event) => {
    if (keys.hasOwnProperty(event.key.toLowerCase())) {
        keys[event.key.toLowerCase()] = false;
    }
});

// Renderer
const renderer = new THREE.WebGLRenderer({ canvas })
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

// Post-processing
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(sizes.width, sizes.height), 1.5, 0.4, 0.85);
composer.addPass(bloomPass);

// Resize handler
window.addEventListener('resize', () => {
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    composer.setSize(sizes.width, sizes.height); // also resize composer
})

// Camera movement function (The one with collision detection)
function updateCameraMovement() {
    let moveSpeed = cameraSettings.moveSpeed;

    if (keys.shift) moveSpeed *= 0.3;
    if (keys.ctrl) moveSpeed *= 3;

    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    const intendedMove = new THREE.Vector3();
    if (keys.w) intendedMove.add(forward);
    if (keys.s) intendedMove.sub(forward);
    if (keys.a) intendedMove.sub(right);
    if (keys.d) intendedMove.add(right);
    intendedMove.normalize().multiplyScalar(moveSpeed);

    if (keys.q) camera.position.y += moveSpeed;
    if (keys.e) camera.position.y -= moveSpeed;

    const proposedPosition = camera.position.clone().add(intendedMove);

    let collision = false;
    for (const sphere of treeBoundingSpheres) {
        if (proposedPosition.distanceTo(sphere.center) < sphere.radius) {
            collision = true;
            break;
        }
    }

    if (!collision) {
        camera.position.add(intendedMove);
    }

    if (keys.shift) {
        const crouchHeight = 0.5;
        if (camera.position.y > 0.5) {
            camera.position.y = Math.max(0.5, camera.position.y - crouchHeight * 0.1);
        }
    } else {
        const normalHeight = 1.0;
        if (camera.position.y < normalHeight) {
            camera.position.y = Math.min(normalHeight, camera.position.y + 0.1);
        }
    }
};

// Animation loop
const tick = () => {
    updateCameraMovement()

    // Render with post-processing
    scene.traverse(obj => { obj.layers.enable(1) });
    composer.render();
    scene.traverse(obj => { obj.layers.disable(1) });

    window.requestAnimationFrame(tick)
}
tick()