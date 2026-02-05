import * as THREE from 'three';

export class Ball {
  constructor(scene, fieldWidth, fieldDepth) {
    this.scene = scene;
    this.fieldWidth = fieldWidth;
    this.fieldDepth = fieldDepth;

    this.radius = 0.3;
    this.baseSpeed = 0.15;
    this.speed = this.baseSpeed;
    this.maxSpeed = 0.35;
    this.speedIncrement = 0.01;

    this.velocity = new THREE.Vector3(0, 0, 0);
    this.isActive = false;

    // Trail effect
    this.trailPositions = [];
    this.maxTrailLength = 10;

    this.createMesh();
    this.createTrail();
  }

  createMesh() {
    const geometry = new THREE.SphereGeometry(this.radius, 32, 32);

    const material = new THREE.MeshPhongMaterial({
      color: 0xffd93d,
      emissive: 0xffd93d,
      emissiveIntensity: 0.5,
      shininess: 100,
      specular: 0xffffff
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.set(0, this.radius + 0.1, 0);

    // Add point light to ball for dynamic lighting
    this.light = new THREE.PointLight(0xffd93d, 1, 5);
    this.light.position.copy(this.mesh.position);
    this.scene.add(this.light);

    this.scene.add(this.mesh);
  }

  createTrail() {
    this.trailMeshes = [];

    for (let i = 0; i < this.maxTrailLength; i++) {
      const size = this.radius * (1 - i / this.maxTrailLength) * 0.8;
      const geometry = new THREE.SphereGeometry(size, 16, 16);
      const material = new THREE.MeshBasicMaterial({
        color: 0xffd93d,
        transparent: true,
        opacity: 0.3 * (1 - i / this.maxTrailLength)
      });

      const trailMesh = new THREE.Mesh(geometry, material);
      trailMesh.visible = false;
      this.scene.add(trailMesh);
      this.trailMeshes.push(trailMesh);
    }
  }

  serve(towardsPlayer1 = true) {
    this.reset();
    this.isActive = true;
    this.speed = this.baseSpeed;

    // Random horizontal angle
    const angle = (Math.random() - 0.5) * Math.PI * 0.5;
    const direction = towardsPlayer1 ? 1 : -1;

    this.velocity.set(
      Math.sin(angle) * this.speed,
      0,
      Math.cos(angle) * this.speed * direction
    );
  }

  update(paddle1, paddle2) {
    if (!this.isActive) return null;

    // Store position for trail
    this.trailPositions.unshift(this.mesh.position.clone());
    if (this.trailPositions.length > this.maxTrailLength) {
      this.trailPositions.pop();
    }

    // Update trail meshes
    this.trailMeshes.forEach((trail, i) => {
      if (this.trailPositions[i]) {
        trail.position.copy(this.trailPositions[i]);
        trail.visible = true;
      } else {
        trail.visible = false;
      }
    });

    // Move ball
    this.mesh.position.add(this.velocity);
    this.light.position.copy(this.mesh.position);

    // Wall collision (left/right)
    const wallLimit = this.fieldWidth / 2 - this.radius;
    if (this.mesh.position.x <= -wallLimit || this.mesh.position.x >= wallLimit) {
      this.velocity.x *= -1;
      this.mesh.position.x = Math.max(-wallLimit, Math.min(wallLimit, this.mesh.position.x));
      this.createHitEffect();
    }

    // Paddle collision
    const paddle1Bounds = paddle1.getBounds();
    const paddle2Bounds = paddle2.getBounds();

    // Check player 1 paddle (positive Z)
    if (
      this.velocity.z > 0 &&
      this.mesh.position.z + this.radius >= paddle1Bounds.front &&
      this.mesh.position.z - this.radius <= paddle1Bounds.back &&
      this.mesh.position.x >= paddle1Bounds.left - this.radius &&
      this.mesh.position.x <= paddle1Bounds.right + this.radius
    ) {
      this.handlePaddleHit(paddle1);
      return 'hit1';
    }

    // Check player 2 paddle (negative Z)
    if (
      this.velocity.z < 0 &&
      this.mesh.position.z - this.radius <= paddle2Bounds.back &&
      this.mesh.position.z + this.radius >= paddle2Bounds.front &&
      this.mesh.position.x >= paddle2Bounds.left - this.radius &&
      this.mesh.position.x <= paddle2Bounds.right + this.radius
    ) {
      this.handlePaddleHit(paddle2);
      return 'hit2';
    }

    // Score detection (ball passes paddles)
    const scoreZone = this.fieldDepth / 2 + 1;
    if (this.mesh.position.z > scoreZone) {
      this.isActive = false;
      return 'score2'; // Player 2 scores
    }
    if (this.mesh.position.z < -scoreZone) {
      this.isActive = false;
      return 'score1'; // Player 1 scores
    }

    return null;
  }

  handlePaddleHit(paddle) {
    // Calculate bounce angle based on where ball hits paddle
    const paddleCenter = paddle.getPosition().x;
    const hitOffset = (this.mesh.position.x - paddleCenter) / (paddle.width / 2);

    // Bounce angle (max 60 degrees from straight)
    const maxBounceAngle = Math.PI / 3;
    const bounceAngle = hitOffset * maxBounceAngle;

    // Increase speed slightly
    this.speed = Math.min(this.maxSpeed, this.speed + this.speedIncrement);

    // Calculate new velocity
    const direction = this.velocity.z > 0 ? -1 : 1;
    this.velocity.x = Math.sin(bounceAngle) * this.speed;
    this.velocity.z = Math.cos(bounceAngle) * this.speed * direction;

    // Visual feedback
    paddle.flash();
    this.createHitEffect();

    // Pulse the ball
    this.pulse();
  }

  pulse() {
    const originalScale = 1;
    this.mesh.scale.set(1.3, 1.3, 1.3);
    this.mesh.material.emissiveIntensity = 1;

    setTimeout(() => {
      this.mesh.scale.set(originalScale, originalScale, originalScale);
      this.mesh.material.emissiveIntensity = 0.5;
    }, 100);
  }

  createHitEffect() {
    // Create particle burst
    const particleCount = 8;
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
      const geometry = new THREE.SphereGeometry(0.08, 8, 8);
      const material = new THREE.MeshBasicMaterial({
        color: 0xffd93d,
        transparent: true,
        opacity: 1
      });

      const particle = new THREE.Mesh(geometry, material);
      particle.position.copy(this.mesh.position);

      // Random velocity
      const angle = (i / particleCount) * Math.PI * 2;
      particle.userData.velocity = new THREE.Vector3(
        Math.cos(angle) * 0.1,
        Math.random() * 0.1,
        Math.sin(angle) * 0.1
      );

      this.scene.add(particle);
      particles.push(particle);
    }

    // Animate particles
    let frame = 0;
    const animate = () => {
      frame++;
      particles.forEach((p) => {
        p.position.add(p.userData.velocity);
        p.material.opacity = 1 - frame / 20;
        p.scale.multiplyScalar(0.95);
      });

      if (frame < 20) {
        requestAnimationFrame(animate);
      } else {
        particles.forEach((p) => this.scene.remove(p));
      }
    };
    animate();
  }

  reset() {
    this.mesh.position.set(0, this.radius + 0.1, 0);
    this.velocity.set(0, 0, 0);
    this.isActive = false;
    this.speed = this.baseSpeed;
    this.light.position.copy(this.mesh.position);

    // Clear trail
    this.trailPositions = [];
    this.trailMeshes.forEach((trail) => {
      trail.visible = false;
    });
  }

  getPosition() {
    return this.mesh.position.clone();
  }
}
