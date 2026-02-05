import * as THREE from 'three';

export class Paddle {
  constructor(scene, isPlayer1 = true, fieldWidth, fieldDepth) {
    this.scene = scene;
    this.isPlayer1 = isPlayer1;
    this.fieldWidth = fieldWidth;
    this.fieldDepth = fieldDepth;

    // Paddle dimensions
    this.width = 2.5;
    this.height = 0.4;
    this.depth = 0.5;

    // Movement limits
    this.minX = -fieldWidth / 2 + this.width / 2 + 0.3;
    this.maxX = fieldWidth / 2 - this.width / 2 - 0.3;

    // Target position for smooth movement
    this.targetX = 0;
    this.smoothing = 0.25; // Increased for more responsive touch control

    this.createMesh();
  }

  createMesh() {
    // Create rounded paddle shape
    const geometry = new THREE.BoxGeometry(this.width, this.height, this.depth, 8, 4, 4);

    // Round the edges by modifying vertices
    const positions = geometry.attributes.position;
    const roundFactor = 0.1;

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);

      // Apply slight rounding effect
      const distFromEdgeX = Math.abs(x) / (this.width / 2);
      const distFromEdgeZ = Math.abs(z) / (this.depth / 2);
      const edgeFactor = Math.max(distFromEdgeX, distFromEdgeZ);

      if (edgeFactor > 0.8) {
        const shrink = 1 - (edgeFactor - 0.8) * roundFactor;
        positions.setY(i, y * shrink);
      }
    }

    // Color based on player
    const color = this.isPlayer1 ? 0xff6b6b : 0x4ecdc4;

    const material = new THREE.MeshPhongMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 0.3,
      shininess: 100,
      specular: 0xffffff
    });

    this.mesh = new THREE.Mesh(geometry, material);

    // Position based on player
    const zPos = this.isPlayer1 ? this.fieldDepth / 2 - 1 : -this.fieldDepth / 2 + 1;
    this.mesh.position.set(0, this.height / 2 + 0.05, zPos);

    // Add glow effect
    this.addGlow(color);

    this.scene.add(this.mesh);
  }

  addGlow(color) {
    const glowGeometry = new THREE.BoxGeometry(
      this.width + 0.2,
      this.height + 0.1,
      this.depth + 0.1
    );

    const glowMaterial = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.3
    });

    this.glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
    this.glowMesh.position.copy(this.mesh.position);
    this.scene.add(this.glowMesh);
  }

  setTargetX(x) {
    this.targetX = Math.max(this.minX, Math.min(this.maxX, x));
  }

  update() {
    // Smooth movement towards target
    const diff = this.targetX - this.mesh.position.x;
    this.mesh.position.x += diff * this.smoothing;
    this.glowMesh.position.x = this.mesh.position.x;
  }

  getPosition() {
    return this.mesh.position.clone();
  }

  getBounds() {
    return {
      left: this.mesh.position.x - this.width / 2,
      right: this.mesh.position.x + this.width / 2,
      front: this.mesh.position.z - this.depth / 2,
      back: this.mesh.position.z + this.depth / 2,
      top: this.mesh.position.y + this.height / 2,
      bottom: this.mesh.position.y - this.height / 2
    };
  }

  flash() {
    // Visual feedback when ball is hit
    const originalEmissive = this.mesh.material.emissiveIntensity;
    this.mesh.material.emissiveIntensity = 1;
    this.glowMesh.material.opacity = 0.8;

    setTimeout(() => {
      this.mesh.material.emissiveIntensity = originalEmissive;
      this.glowMesh.material.opacity = 0.3;
    }, 100);
  }

  reset() {
    this.targetX = 0;
    this.mesh.position.x = 0;
    this.glowMesh.position.x = 0;
  }
}
