export class Replay {
  constructor() {
    this.isRecording = false;
    this.isPlaying = false;
    this.frames = [];
    this.currentFrame = 0;
    this.startTime = 0;
    this.metadata = null;

    // Playback speed (1 = normal, 2 = 2x, 0.5 = half speed)
    this.playbackSpeed = 1;
  }

  startRecording(gameMetadata) {
    this.isRecording = true;
    this.frames = [];
    this.startTime = Date.now();
    this.metadata = {
      ...gameMetadata,
      timestamp: this.startTime,
      date: new Date().toISOString()
    };
  }

  recordFrame(gameState) {
    if (!this.isRecording) return;

    const frame = {
      time: Date.now() - this.startTime,
      paddle1X: gameState.paddle1X,
      paddle2X: gameState.paddle2X,
      ballX: gameState.ballX,
      ballY: gameState.ballY,
      ballZ: gameState.ballZ,
      score1: gameState.score1,
      score2: gameState.score2,
      event: gameState.event // 'hit1', 'hit2', 'score1', 'score2', etc.
    };

    this.frames.push(frame);
  }

  stopRecording() {
    if (!this.isRecording) return null;

    this.isRecording = false;

    const replay = {
      metadata: {
        ...this.metadata,
        duration: Date.now() - this.startTime,
        frameCount: this.frames.length
      },
      frames: this.frames
    };

    this.frames = [];
    return replay;
  }

  loadReplay(replayData) {
    this.metadata = replayData.metadata;
    this.frames = replayData.frames;
    this.currentFrame = 0;
    this.isPlaying = false;
  }

  startPlayback() {
    this.isPlaying = true;
    this.currentFrame = 0;
    this.startTime = Date.now();
  }

  pausePlayback() {
    this.isPlaying = false;
  }

  resumePlayback() {
    this.isPlaying = true;
    // Adjust start time to account for pause
    const currentTime = this.frames[this.currentFrame]?.time || 0;
    this.startTime = Date.now() - (currentTime / this.playbackSpeed);
  }

  stopPlayback() {
    this.isPlaying = false;
    this.currentFrame = 0;
  }

  setPlaybackSpeed(speed) {
    const wasPlaying = this.isPlaying;
    if (wasPlaying) {
      this.pausePlayback();
    }

    this.playbackSpeed = speed;

    if (wasPlaying) {
      this.resumePlayback();
    }
  }

  getNextFrame() {
    if (!this.isPlaying || this.currentFrame >= this.frames.length) {
      return null;
    }

    const elapsed = (Date.now() - this.startTime) * this.playbackSpeed;

    // Find the frame that should be displayed at this time
    while (this.currentFrame < this.frames.length) {
      const frame = this.frames[this.currentFrame];

      if (frame.time <= elapsed) {
        this.currentFrame++;

        // If this is the last frame, stop playback
        if (this.currentFrame >= this.frames.length) {
          this.isPlaying = false;
          return { ...frame, finished: true };
        }

        return frame;
      } else {
        break;
      }
    }

    return null;
  }

  getProgress() {
    if (this.frames.length === 0) return 0;
    return this.currentFrame / this.frames.length;
  }

  seekToProgress(progress) {
    const targetFrame = Math.floor(progress * this.frames.length);
    this.currentFrame = Math.max(0, Math.min(targetFrame, this.frames.length - 1));

    if (this.isPlaying) {
      const currentTime = this.frames[this.currentFrame]?.time || 0;
      this.startTime = Date.now() - (currentTime / this.playbackSpeed);
    }
  }

  getCurrentTime() {
    if (this.frames.length === 0) return 0;
    return this.frames[this.currentFrame]?.time || 0;
  }

  getTotalTime() {
    if (this.frames.length === 0) return 0;
    return this.frames[this.frames.length - 1]?.time || 0;
  }

  // Save/Load from localStorage
  static saveReplay(replay, name) {
    try {
      const replays = this.loadAllReplays();
      const id = Date.now().toString();

      replays[id] = {
        id,
        name: name || `Replay ${new Date().toLocaleString()}`,
        ...replay
      };

      localStorage.setItem('pongReplays', JSON.stringify(replays));

      // Keep only last 10 replays
      const replayArray = Object.values(replays);
      if (replayArray.length > 10) {
        const sorted = replayArray.sort((a, b) => b.metadata.timestamp - a.metadata.timestamp);
        const toKeep = sorted.slice(0, 10);
        const newReplays = {};
        toKeep.forEach(r => newReplays[r.id] = r);
        localStorage.setItem('pongReplays', JSON.stringify(newReplays));
      }

      return true;
    } catch (e) {
      console.error('Failed to save replay:', e);
      return false;
    }
  }

  static loadAllReplays() {
    try {
      const data = localStorage.getItem('pongReplays');
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  static deleteReplay(id) {
    try {
      const replays = this.loadAllReplays();
      delete replays[id];
      localStorage.setItem('pongReplays', JSON.stringify(replays));
      return true;
    } catch {
      return false;
    }
  }
}
