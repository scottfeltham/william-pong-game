import { Paddle } from './paddle.js';
import { Ball } from './ball.js';
import { AI } from './ai.js';
import { Controls } from './controls.js';
import { Replay } from './replay.js';

export class Game {
  constructor(scene, ui) {
    this.scene = scene;
    this.ui = ui;

    // Replay system
    this.replay = new Replay();
    this.currentReplayData = null;

    // Field dimensions
    this.fieldWidth = 10;
    this.fieldDepth = 14;

    // Game state
    this.state = 'menu'; // menu, playing, paused, gameOver
    this.isSinglePlayer = true;
    this.winningScore = 5;

    // Scores
    this.player1Score = 0;
    this.player2Score = 0;

    // Player names
    this.player1Name = 'Player 1';
    this.player2Name = 'Player 2';

    // Last scorer (for serve direction)
    this.lastScorer = null;

    // Create game objects
    this.createField();
    this.paddle1 = new Paddle(this.scene, true, this.fieldWidth, this.fieldDepth);
    this.paddle2 = new Paddle(this.scene, false, this.fieldWidth, this.fieldDepth);
    this.ball = new Ball(this.scene, this.fieldWidth, this.fieldDepth);

    // AI and controls
    this.ai = new AI('medium');
    this.controls = new Controls(document.getElementById('game-container'), this.fieldWidth);

    // Setup UI callbacks
    this.ui.onStartGame = this.startGame.bind(this);
    this.ui.onPlayAgain = this.playAgain.bind(this);
    this.ui.onMainMenu = this.returnToMenu.bind(this);
    this.ui.onPause = this.pause.bind(this);
    this.ui.onResume = this.resume.bind(this);
    this.ui.onSaveReplay = this.saveCurrentReplay.bind(this);
    this.ui.onPlayReplay = this.loadAndPlayReplay.bind(this);
    this.ui.onReplayPlayPause = this.handleReplayPlayPause.bind(this);
    this.ui.onReplayStop = this.handleReplayStop.bind(this);
    this.ui.onReplaySpeedChange = this.handleReplaySpeedChange.bind(this);
    this.ui.onReplaySeek = this.handleReplaySeek.bind(this);
  }

  pause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.ui.showPause();
    }
  }

  resume() {
    if (this.state === 'paused') {
      this.state = 'playing';
      this.ui.hidePause();

      // Reset ball to center and serve fresh
      this.ball.reset();
      this.serve();
    }
  }

  createField() {
    // Create the playing field
    const floorGeometry = new THREE.PlaneGeometry(this.fieldWidth, this.fieldDepth);
    const floorMaterial = new THREE.MeshPhongMaterial({
      color: 0x1a1a2e,
      transparent: true,
      opacity: 0.8
    });
    this.floor = new THREE.Mesh(floorGeometry, floorMaterial);
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.position.y = 0;
    this.scene.add(this.floor);

    // Add grid lines
    const gridHelper = new THREE.GridHelper(
      Math.max(this.fieldWidth, this.fieldDepth),
      20,
      0x667eea,
      0x333366
    );
    gridHelper.position.y = 0.01;
    this.scene.add(gridHelper);

    // Center line
    const centerLineGeometry = new THREE.PlaneGeometry(this.fieldWidth - 0.5, 0.1);
    const centerLineMaterial = new THREE.MeshBasicMaterial({
      color: 0x667eea,
      transparent: true,
      opacity: 0.5
    });
    const centerLine = new THREE.Mesh(centerLineGeometry, centerLineMaterial);
    centerLine.rotation.x = -Math.PI / 2;
    centerLine.position.y = 0.02;
    this.scene.add(centerLine);

    // Side walls (visual only)
    this.createWalls();
  }

  createWalls() {
    const wallHeight = 0.5;
    const wallThickness = 0.2;

    const wallMaterial = new THREE.MeshPhongMaterial({
      color: 0x667eea,
      emissive: 0x667eea,
      emissiveIntensity: 0.2,
      transparent: true,
      opacity: 0.7
    });

    // Left wall
    const leftWallGeometry = new THREE.BoxGeometry(wallThickness, wallHeight, this.fieldDepth);
    const leftWall = new THREE.Mesh(leftWallGeometry, wallMaterial);
    leftWall.position.set(-this.fieldWidth / 2 - wallThickness / 2, wallHeight / 2, 0);
    this.scene.add(leftWall);

    // Right wall
    const rightWall = new THREE.Mesh(leftWallGeometry, wallMaterial);
    rightWall.position.set(this.fieldWidth / 2 + wallThickness / 2, wallHeight / 2, 0);
    this.scene.add(rightWall);

    // Corner decorations
    this.addCornerLights();
  }

  addCornerLights() {
    const colors = [0xff6b6b, 0x4ecdc4, 0xffd93d, 0x667eea];
    const positions = [
      [-this.fieldWidth / 2, 0, -this.fieldDepth / 2],
      [this.fieldWidth / 2, 0, -this.fieldDepth / 2],
      [-this.fieldWidth / 2, 0, this.fieldDepth / 2],
      [this.fieldWidth / 2, 0, this.fieldDepth / 2]
    ];

    positions.forEach((pos, i) => {
      const light = new THREE.PointLight(colors[i], 0.5, 5);
      light.position.set(pos[0], 0.5, pos[2]);
      this.scene.add(light);

      // Small glowing sphere at corner
      const sphereGeometry = new THREE.SphereGeometry(0.15, 16, 16);
      const sphereMaterial = new THREE.MeshBasicMaterial({
        color: colors[i],
        transparent: true,
        opacity: 0.8
      });
      const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
      sphere.position.set(pos[0], 0.2, pos[2]);
      this.scene.add(sphere);
    });
  }

  async startGame(isSinglePlayer, difficulty, player1Name, player2Name, isReplay = false) {
    this.isSinglePlayer = isSinglePlayer;
    this.state = 'starting';
    this.player1Name = player1Name || 'Player 1';
    this.player2Name = player2Name || (isSinglePlayer ? 'AI' : 'Player 2');

    if (isSinglePlayer && difficulty) {
      this.ai.setDifficulty(difficulty);
    }

    // Setup controls (disabled for replay)
    if (!isReplay) {
      this.controls.setMode(!isSinglePlayer);
      this.controls.enable();
    }

    // Reset scores
    this.player1Score = 0;
    this.player2Score = 0;
    this.lastScorer = null;
    this.ui.resetScore();

    // Show game UI
    this.ui.showGame(this.player1Name, this.player2Name);

    // Reset positions
    this.paddle1.reset();
    this.paddle2.reset();
    this.ball.reset();
    this.controls.reset();

    // Countdown
    await this.ui.showCountdown();

    // Start the game
    this.state = 'playing';

    // Start recording if not a replay
    if (!isReplay) {
      this.replay.startRecording({
        player1Name: this.player1Name,
        player2Name: this.player2Name,
        isSinglePlayer: this.isSinglePlayer,
        difficulty: this.isSinglePlayer ? difficulty : null
      });
    }

    this.serve();
  }

  serve() {
    // Serve towards the player who didn't score last (or random on first serve)
    let towardsPlayer1;
    if (this.lastScorer === null) {
      towardsPlayer1 = Math.random() > 0.5;
    } else {
      towardsPlayer1 = this.lastScorer === 2;
    }

    this.ball.serve(towardsPlayer1);
  }

  update() {
    if (this.state !== 'playing') return;

    // Replay mode
    if (this.state === 'playing' && this.replay.isPlaying) {
      this.updateReplay();
      return;
    }

    // Update keyboard controls
    this.controls.updateKeyboard();

    // Update controls
    this.paddle1.setTargetX(this.controls.getPlayer1Target());

    if (this.isSinglePlayer) {
      // AI controls paddle 2
      this.ai.update(this.paddle2, this.ball, this.fieldWidth);
    } else {
      // Player 2 controls
      this.paddle2.setTargetX(this.controls.getPlayer2Target());
    }

    // Update game objects
    this.paddle1.update();
    this.paddle2.update();

    // Update ball and check for events
    const event = this.ball.update(this.paddle1, this.paddle2);

    // Record frame
    if (this.replay.isRecording) {
      this.replay.recordFrame({
        paddle1X: this.paddle1.mesh.position.x,
        paddle2X: this.paddle2.mesh.position.x,
        ballX: this.ball.mesh.position.x,
        ballY: this.ball.mesh.position.y,
        ballZ: this.ball.mesh.position.z,
        score1: this.player1Score,
        score2: this.player2Score,
        event: event
      });
    }

    if (event === 'score1') {
      this.onScore(1);
    } else if (event === 'score2') {
      this.onScore(2);
    } else if (event === 'hit1' || event === 'hit2') {
      // Haptic feedback on paddle hit
      this.controls.hapticFeedback(15);
    }
  }

  updateReplay() {
    const frame = this.replay.getNextFrame();

    if (frame) {
      // Apply frame data to game objects
      this.paddle1.mesh.position.x = frame.paddle1X;
      this.paddle1.glowMesh.position.x = frame.paddle1X;
      this.paddle2.mesh.position.x = frame.paddle2X;
      this.paddle2.glowMesh.position.x = frame.paddle2X;

      this.ball.mesh.position.set(frame.ballX, frame.ballY, frame.ballZ);
      this.ball.light.position.copy(this.ball.mesh.position);

      // Update score display
      if (this.player1Score !== frame.score1 || this.player2Score !== frame.score2) {
        this.player1Score = frame.score1;
        this.player2Score = frame.score2;
        this.ui.updateScore(this.player1Score, this.player2Score);
      }

      // Handle events
      if (frame.event === 'hit1') {
        this.paddle1.flash();
      } else if (frame.event === 'hit2') {
        this.paddle2.flash();
      }

      // Update replay UI
      this.ui.updateReplayProgress(this.replay.getProgress(), this.replay.getCurrentTime(), this.replay.getTotalTime());

      // Check if replay finished
      if (frame.finished) {
        this.ui.onReplayFinished();
      }
    }
  }

  onScore(player) {
    this.lastScorer = player;

    if (player === 1) {
      this.player1Score++;
    } else {
      this.player2Score++;
    }

    this.ui.updateScore(this.player1Score, this.player2Score);

    // Haptic feedback on score (stronger vibration)
    this.controls.hapticFeedback(30);

    // Check for win
    if (this.player1Score >= this.winningScore) {
      this.endGame(1);
    } else if (this.player2Score >= this.winningScore) {
      this.endGame(2);
    } else {
      // Continue with new serve after delay
      setTimeout(() => {
        if (this.state === 'playing') {
          this.ball.reset();
          this.serve();
        }
      }, 1000);
    }
  }

  endGame(winner) {
    this.state = 'gameOver';
    this.controls.disable();

    // Stop recording and save replay data
    if (this.replay.isRecording) {
      this.currentReplayData = this.replay.stopRecording();
      // Add final scores to metadata
      if (this.currentReplayData) {
        this.currentReplayData.metadata.score1 = this.player1Score;
        this.currentReplayData.metadata.score2 = this.player2Score;
        this.currentReplayData.metadata.winner = winner;
      }
    }

    // Add to leaderboard
    const winnerName = winner === 1 ? this.player1Name : this.player2Name;
    const loserName = winner === 1 ? this.player2Name : this.player1Name;
    const winnerScore = winner === 1 ? this.player1Score : this.player2Score;
    const loserScore = winner === 1 ? this.player2Score : this.player1Score;

    this.ui.addLeaderboardEntry(
      winnerName,
      loserName,
      winnerScore,
      loserScore,
      this.ai.difficulty,
      this.isSinglePlayer
    );

    this.ui.showGameOver(winner);
  }

  saveCurrentReplay() {
    if (this.currentReplayData) {
      const meta = this.currentReplayData.metadata;
      const winnerName = meta.winner === 1 ? meta.player1Name : meta.player2Name;
      const name = `${winnerName} wins ${meta.score1}-${meta.score2}`;
      const saved = Replay.saveReplay(this.currentReplayData, name);

      if (saved) {
        this.currentReplayData = null;
        return true;
      }
    }
    return false;
  }

  loadAndPlayReplay(replayData) {
    // Hide replays screen first (without showing menu)
    this.ui.hideReplaysOnly();

    this.replay.loadReplay(replayData);
    this.startGame(
      replayData.metadata.isSinglePlayer,
      replayData.metadata.difficulty,
      replayData.metadata.player1Name,
      replayData.metadata.player2Name,
      true // isReplay flag
    ).then(() => {
      this.replay.startPlayback();
      this.ui.showReplayControls();
    });
  }

  handleReplayPlayPause(play) {
    if (play) {
      this.replay.resumePlayback();
    } else {
      this.replay.pausePlayback();
    }
  }

  handleReplayStop() {
    this.replay.stopPlayback();
    this.returnToMenu();
  }

  handleReplaySpeedChange(speed) {
    this.replay.setPlaybackSpeed(speed);
  }

  handleReplaySeek(progress) {
    this.replay.seekToProgress(progress);
  }

  playAgain() {
    // Restart with same settings and names
    this.startGame(this.isSinglePlayer, this.ai.difficulty, this.player1Name, this.player2Name);
  }

  returnToMenu() {
    this.state = 'menu';
    this.controls.disable();
    this.ball.reset();
    this.paddle1.reset();
    this.paddle2.reset();
    this.ui.showMenu();
  }
}
