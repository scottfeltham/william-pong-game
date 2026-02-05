export class Controls {
  constructor(container, fieldWidth) {
    this.container = container;
    this.fieldWidth = fieldWidth;

    this.player1Touch = null;
    this.player2Touch = null;

    this.player1Target = 0;
    this.player2Target = 0;

    this.isTwoPlayer = false;
    this.enabled = false;

    // Keyboard state
    this.keys = {
      left: false,
      right: false,
      a: false,
      d: false
    };
    this.keyboardSpeed = 0.3;
    this.maxX = this.fieldWidth / 2 - 1.5;

    // Touch indicators for visual feedback
    this.touchIndicators = new Map();
    this.createTouchIndicators();

    // Haptic feedback support
    this.supportsHaptics = 'vibrate' in navigator;

    this.setupEventListeners();
  }

  createTouchIndicators() {
    // Create container for touch indicators
    this.indicatorContainer = document.createElement('div');
    this.indicatorContainer.id = 'touch-indicators';
    this.indicatorContainer.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 1000;
    `;
    document.body.appendChild(this.indicatorContainer);

    // Create touch zones overlay (visible in 2-player mode)
    this.touchZonesOverlay = document.createElement('div');
    this.touchZonesOverlay.id = 'touch-zones';
    this.touchZonesOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 999;
      display: none;
    `;
    this.touchZonesOverlay.innerHTML = `
      <div style="position: absolute; top: 0; left: 0; width: 100%; height: 50%;
                  border-bottom: 2px dashed rgba(78, 205, 196, 0.3);
                  display: flex; align-items: center; justify-content: center;">
        <span style="color: rgba(78, 205, 196, 0.6); font-size: 1.2rem; font-weight: bold;">Player 2 Touch Zone</span>
      </div>
      <div style="position: absolute; bottom: 0; left: 0; width: 100%; height: 50%;
                  display: flex; align-items: center; justify-content: center;">
        <span style="color: rgba(255, 107, 107, 0.6); font-size: 1.2rem; font-weight: bold;">Player 1 Touch Zone</span>
      </div>
    `;
    document.body.appendChild(this.touchZonesOverlay);
  }

  createIndicator(touch) {
    const indicator = document.createElement('div');
    indicator.className = 'touch-indicator';
    indicator.style.cssText = `
      position: absolute;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(102, 126, 234, 0.4), rgba(102, 126, 234, 0.1));
      border: 2px solid rgba(102, 126, 234, 0.6);
      transform: translate(-50%, -50%);
      left: ${touch.clientX}px;
      top: ${touch.clientY}px;
      animation: touchPulse 0.3s ease-out;
    `;
    this.indicatorContainer.appendChild(indicator);
    this.touchIndicators.set(touch.identifier, indicator);
    return indicator;
  }

  updateIndicator(touch) {
    const indicator = this.touchIndicators.get(touch.identifier);
    if (indicator) {
      indicator.style.left = touch.clientX + 'px';
      indicator.style.top = touch.clientY + 'px';
    }
  }

  removeIndicator(touchId) {
    const indicator = this.touchIndicators.get(touchId);
    if (indicator) {
      indicator.style.animation = 'touchFadeOut 0.2s ease-out';
      setTimeout(() => indicator.remove(), 200);
      this.touchIndicators.delete(touchId);
    }
  }

  hapticFeedback(duration = 10) {
    if (this.supportsHaptics && this.enabled) {
      navigator.vibrate(duration);
    }
  }

  setupEventListeners() {
    // Touch events
    this.container.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
    this.container.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
    this.container.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });
    this.container.addEventListener('touchcancel', this.handleTouchEnd.bind(this), { passive: false });

    // Mouse events (for desktop testing)
    this.container.addEventListener('mousedown', this.handleMouseDown.bind(this));
    this.container.addEventListener('mousemove', this.handleMouseMove.bind(this));
    this.container.addEventListener('mouseup', this.handleMouseUp.bind(this));
    this.container.addEventListener('mouseleave', this.handleMouseUp.bind(this));

    this.isMouseDown = false;

    // Keyboard events
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
    window.addEventListener('keyup', this.handleKeyUp.bind(this));
  }

  handleKeyDown(e) {
    if (!this.enabled) return;

    switch (e.key) {
      case 'ArrowLeft':
        this.keys.left = true;
        e.preventDefault();
        break;
      case 'ArrowRight':
        this.keys.right = true;
        e.preventDefault();
        break;
      case 'a':
      case 'A':
        this.keys.a = true;
        break;
      case 'd':
      case 'D':
        this.keys.d = true;
        break;
    }
  }

  handleKeyUp(e) {
    switch (e.key) {
      case 'ArrowLeft':
        this.keys.left = false;
        break;
      case 'ArrowRight':
        this.keys.right = false;
        break;
      case 'a':
      case 'A':
        this.keys.a = false;
        break;
      case 'd':
      case 'D':
        this.keys.d = false;
        break;
    }
  }

  updateKeyboard() {
    if (!this.enabled) return;

    // Player 1: Arrow keys
    if (this.keys.left) {
      this.player1Target = Math.max(-this.maxX, this.player1Target - this.keyboardSpeed);
    }
    if (this.keys.right) {
      this.player1Target = Math.min(this.maxX, this.player1Target + this.keyboardSpeed);
    }

    // Player 2: A/D keys (only in two-player mode)
    if (this.isTwoPlayer) {
      if (this.keys.a) {
        this.player2Target = Math.max(-this.maxX, this.player2Target - this.keyboardSpeed);
      }
      if (this.keys.d) {
        this.player2Target = Math.min(this.maxX, this.player2Target + this.keyboardSpeed);
      }
    }
  }

  setMode(isTwoPlayer) {
    this.isTwoPlayer = isTwoPlayer;

    // Show touch zones in 2-player mode for first few seconds
    if (isTwoPlayer && this.touchZonesOverlay) {
      this.touchZonesOverlay.style.display = 'block';
      setTimeout(() => {
        if (this.touchZonesOverlay) {
          this.touchZonesOverlay.style.opacity = '0';
          this.touchZonesOverlay.style.transition = 'opacity 1s ease-out';
          setTimeout(() => {
            if (this.touchZonesOverlay) {
              this.touchZonesOverlay.style.display = 'none';
            }
          }, 1000);
        }
      }, 3000);
    } else if (this.touchZonesOverlay) {
      this.touchZonesOverlay.style.display = 'none';
    }
  }

  enable() {
    this.enabled = true;
  }

  disable() {
    this.enabled = false;

    // Clear all touch indicators when disabled
    this.touchIndicators.forEach((indicator, id) => {
      this.removeIndicator(id);
    });
  }

  handleTouchStart(e) {
    if (!this.enabled) return;
    e.preventDefault();

    for (let touch of e.changedTouches) {
      this.createIndicator(touch);
      this.assignTouch(touch);
      this.hapticFeedback(5); // Light haptic feedback
    }
  }

  handleTouchMove(e) {
    if (!this.enabled) return;
    e.preventDefault();

    for (let touch of e.changedTouches) {
      this.updateIndicator(touch);
      this.updateTouch(touch);
    }
  }

  handleTouchEnd(e) {
    if (!this.enabled) return;
    e.preventDefault();

    for (let touch of e.changedTouches) {
      this.removeIndicator(touch.identifier);
      this.releaseTouch(touch);
    }
  }

  assignTouch(touch) {
    const screenHeight = window.innerHeight;
    const isBottomHalf = touch.clientY > screenHeight / 2;

    if (this.isTwoPlayer) {
      // In two-player mode, bottom half controls player 1, top half controls player 2
      if (isBottomHalf && this.player1Touch === null) {
        this.player1Touch = touch.identifier;
        this.updatePlayer1Position(touch.clientX);
      } else if (!isBottomHalf && this.player2Touch === null) {
        this.player2Touch = touch.identifier;
        this.updatePlayer2Position(touch.clientX);
      }
    } else {
      // Single player - only control player 1
      if (this.player1Touch === null) {
        this.player1Touch = touch.identifier;
        this.updatePlayer1Position(touch.clientX);
      }
    }
  }

  updateTouch(touch) {
    if (touch.identifier === this.player1Touch) {
      this.updatePlayer1Position(touch.clientX);
    } else if (touch.identifier === this.player2Touch) {
      this.updatePlayer2Position(touch.clientX);
    }
  }

  releaseTouch(touch) {
    if (touch.identifier === this.player1Touch) {
      this.player1Touch = null;
    } else if (touch.identifier === this.player2Touch) {
      this.player2Touch = null;
    }
  }

  updatePlayer1Position(screenX) {
    this.player1Target = this.screenXToField(screenX);
  }

  updatePlayer2Position(screenX) {
    this.player2Target = this.screenXToField(screenX);
  }

  screenXToField(screenX) {
    // Convert screen X to field X position
    const screenWidth = window.innerWidth;
    const normalizedX = (screenX / screenWidth) * 2 - 1; // -1 to 1
    return normalizedX * (this.fieldWidth / 2 - 1.5);
  }

  // Mouse handlers for desktop testing
  handleMouseDown(e) {
    if (!this.enabled) return;
    this.isMouseDown = true;

    const screenHeight = window.innerHeight;
    const isBottomHalf = e.clientY > screenHeight / 2;

    if (this.isTwoPlayer) {
      if (isBottomHalf) {
        this.updatePlayer1Position(e.clientX);
      } else {
        this.updatePlayer2Position(e.clientX);
      }
    } else {
      this.updatePlayer1Position(e.clientX);
    }
  }

  handleMouseMove(e) {
    if (!this.enabled || !this.isMouseDown) return;

    const screenHeight = window.innerHeight;
    const isBottomHalf = e.clientY > screenHeight / 2;

    if (this.isTwoPlayer) {
      if (isBottomHalf) {
        this.updatePlayer1Position(e.clientX);
      } else {
        this.updatePlayer2Position(e.clientX);
      }
    } else {
      this.updatePlayer1Position(e.clientX);
    }
  }

  handleMouseUp() {
    this.isMouseDown = false;
  }

  getPlayer1Target() {
    return this.player1Target;
  }

  getPlayer2Target() {
    return this.player2Target;
  }

  reset() {
    this.player1Touch = null;
    this.player2Touch = null;
    this.player1Target = 0;
    this.player2Target = 0;
    this.isMouseDown = false;
    this.keys = { left: false, right: false, a: false, d: false };

    // Clear all touch indicators
    this.touchIndicators.forEach((indicator, id) => {
      this.removeIndicator(id);
    });
  }
}
