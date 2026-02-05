import * as THREE from 'three';
import { Game } from './game.js';
import { UI } from './ui.js';

// Make THREE available globally for game.js
window.THREE = THREE;

class PongApp {
  constructor() {
    this.container = document.getElementById('game-container');

    this.setupScene();
    this.setupCamera();
    this.setupLighting();
    this.setupRenderer();

    // Initialize UI and Game
    this.ui = new UI();
    this.game = new Game(this.scene, this.ui);

    // Handle resize
    window.addEventListener('resize', this.onResize.bind(this));

    // Start animation loop
    this.animate();
  }

  setupScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0a1a);

    // Add fog for depth effect
    this.scene.fog = new THREE.Fog(0x0a0a1a, 15, 30);
  }

  setupCamera() {
    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 100);

    // Position camera for nice 3D perspective
    this.camera.position.set(0, 12, 12);
    this.camera.lookAt(0, 0, 0);
  }

  setupLighting() {
    // Ambient light
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambient);

    // Main directional light
    const directional = new THREE.DirectionalLight(0xffffff, 0.6);
    directional.position.set(5, 10, 5);
    directional.castShadow = true;
    this.scene.add(directional);

    // Colored accent lights
    const blueLight = new THREE.PointLight(0x667eea, 0.8, 20);
    blueLight.position.set(-5, 5, -5);
    this.scene.add(blueLight);

    const purpleLight = new THREE.PointLight(0x764ba2, 0.8, 20);
    purpleLight.position.set(5, 5, 5);
    this.scene.add(purpleLight);

    // Hemisphere light for nice ambient
    const hemi = new THREE.HemisphereLight(0x667eea, 0x1a1a2e, 0.5);
    this.scene.add(hemi);
  }

  setupRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });

    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.appendChild(this.renderer.domElement);
  }

  onResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
  }

  animate() {
    requestAnimationFrame(this.animate.bind(this));

    // Update game
    this.game.update();

    // Subtle camera sway for visual interest
    const time = Date.now() * 0.0001;
    this.camera.position.x = Math.sin(time) * 0.3;

    // Render
    this.renderer.render(this.scene, this.camera);
  }
}

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new PongApp();
});
