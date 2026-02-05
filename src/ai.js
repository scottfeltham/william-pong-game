export class AI {
  constructor(difficulty = 'medium') {
    this.setDifficulty(difficulty);
    this.targetX = 0;
    this.lastUpdateTime = 0;
    this.currentPrediction = 0;
    this.predictionLocked = false;
  }

  setDifficulty(difficulty) {
    this.difficulty = difficulty;

    switch (difficulty) {
      case 'easy':
        this.reactionDelay = 100; // ms before reacting
        this.accuracy = 0.75; // How close to ideal position
        this.maxSpeed = 0.18; // Movement speed
        this.predictionAccuracy = 0.6; // How well it predicts ball trajectory
        this.trackingSmoothing = 0.08; // How smoothly it follows
        break;
      case 'medium':
        this.reactionDelay = 50;
        this.accuracy = 0.9;
        this.maxSpeed = 0.25;
        this.predictionAccuracy = 0.85;
        this.trackingSmoothing = 0.12;
        break;
      case 'hard':
        this.reactionDelay = 16; // Nearly instant
        this.accuracy = 0.98;
        this.maxSpeed = 0.35;
        this.predictionAccuracy = 0.97;
        this.trackingSmoothing = 0.18;
        break;
      default:
        this.setDifficulty('medium');
    }
  }

  update(paddle, ball, fieldWidth) {
    const ballPos = ball.getPosition();
    const ballVelocity = ball.velocity;

    // Only track ball when it's moving towards AI (negative Z)
    if (ballVelocity.z >= 0) {
      // Ball moving away, return to center
      this.targetX = this.targetX * 0.95;
      this.predictionLocked = false;
    } else {
      // Ball coming towards AI - predict where it will cross paddle's Z
      // Only recalculate prediction occasionally to avoid jitter
      if (!this.predictionLocked || Math.random() < 0.05) {
        const paddleZ = paddle.getPosition().z;
        const timeToReach = (ballPos.z - paddleZ) / -ballVelocity.z;

        // Predict X position at paddle
        let predictedX = ballPos.x + ballVelocity.x * timeToReach;

        // Account for wall bounces
        const wallLimit = fieldWidth / 2 - ball.radius;
        let bounces = 0;
        while (Math.abs(predictedX) > wallLimit && bounces < 10) {
          if (predictedX > wallLimit) {
            predictedX = 2 * wallLimit - predictedX;
          } else if (predictedX < -wallLimit) {
            predictedX = -2 * wallLimit - predictedX;
          }
          bounces++;
        }

        // Apply prediction accuracy (less accurate = more error, but consistent)
        const errorRange = (1 - this.predictionAccuracy) * 3;
        const error = (Math.random() - 0.5) * errorRange;
        this.currentPrediction = predictedX + error;

        // Apply accuracy offset
        const accuracyOffset = (1 - this.accuracy) * (Math.random() - 0.5) * paddle.width * 0.5;
        this.currentPrediction += accuracyOffset;

        this.predictionLocked = true;
      }

      this.targetX = this.currentPrediction;
    }

    // Clamp target to field bounds
    const limit = fieldWidth / 2 - paddle.width / 2 - 0.3;
    this.targetX = Math.max(-limit, Math.min(limit, this.targetX));

    // Apply reaction delay
    const now = Date.now();
    if (now - this.lastUpdateTime < this.reactionDelay) {
      return;
    }
    this.lastUpdateTime = now;

    // Move towards target smoothly but quickly
    const currentX = paddle.getPosition().x;
    const diff = this.targetX - currentX;

    // Use both smoothing and max speed for responsive but smooth movement
    let movement = diff * this.trackingSmoothing;

    // Ensure minimum movement speed when far from target
    if (Math.abs(diff) > 0.5) {
      const minMovement = Math.sign(diff) * this.maxSpeed * 0.5;
      if (Math.abs(movement) < Math.abs(minMovement)) {
        movement = minMovement;
      }
    }

    // Cap at max speed
    movement = Math.sign(movement) * Math.min(Math.abs(movement), this.maxSpeed);

    paddle.setTargetX(currentX + movement);
  }

  reset() {
    this.targetX = 0;
    this.lastUpdateTime = 0;
    this.currentPrediction = 0;
    this.predictionLocked = false;
  }
}
