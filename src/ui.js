import { Replay } from './replay.js';

export class UI {
  constructor() {
    // Screens
    this.menuScreen = document.getElementById('menu-screen');
    this.nameEntryScreen = document.getElementById('name-entry-screen');
    this.gameUI = document.getElementById('game-ui');
    this.gameOverScreen = document.getElementById('game-over-screen');

    // Menu elements
    this.btn1Player = document.getElementById('btn-1player');
    this.btn2Player = document.getElementById('btn-2player');
    this.btnStartGame = document.getElementById('btn-start-game');
    this.btnBackToMenu = document.getElementById('btn-back-to-menu');
    this.difficultySelect = document.getElementById('difficulty-select');
    this.difficultyBtns = document.querySelectorAll('.difficulty-btn');
    this.player1NameInput = document.getElementById('player1-name');
    this.player2NameInput = document.getElementById('player2-name');
    this.player2NameField = document.getElementById('player2-name-field');
    this.nameEntryTitle = document.getElementById('name-entry-title');

    // Player names and game mode
    this.player1Name = '';
    this.player2Name = '';
    this.isSinglePlayer = false;
    this.selectedDifficulty = null;

    // Game UI elements
    this.scorePlayer1 = document.getElementById('score-player1');
    this.scorePlayer2 = document.getElementById('score-player2');
    this.labelPlayer1 = document.getElementById('label-player1');
    this.labelPlayer2 = document.getElementById('label-player2');
    this.countdown = document.getElementById('countdown');

    // Game over elements
    this.winnerText = document.getElementById('winner-text');
    this.btnPlayAgain = document.getElementById('btn-play-again');
    this.btnMainMenu = document.getElementById('btn-main-menu');
    this.celebration = document.querySelector('.celebration');

    // Leaderboard elements
    this.leaderboardScreen = document.getElementById('leaderboard-screen');
    this.leaderboardList = document.getElementById('leaderboard-list');
    this.btnLeaderboard = document.getElementById('btn-leaderboard');
    this.btnLeaderboardBack = document.getElementById('btn-leaderboard-back');

    // Replay elements
    this.replaysScreen = document.getElementById('replays-screen');
    this.replaysList = document.getElementById('replays-list');
    this.btnReplays = document.getElementById('btn-replays');
    this.btnReplaysBack = document.getElementById('btn-replays-back');
    this.btnSaveReplay = document.getElementById('btn-save-replay');

    // Replay controls
    this.replayControls = document.getElementById('replay-controls');
    this.replayProgress = document.getElementById('replay-progress');
    this.replayCurrentTime = document.getElementById('replay-current-time');
    this.replayTotalTime = document.getElementById('replay-total-time');
    this.btnReplayPlay = document.getElementById('btn-replay-play');
    this.btnReplayPause = document.getElementById('btn-replay-pause');
    this.btnReplayStop = document.getElementById('btn-replay-stop');
    this.replaySpeed = document.getElementById('replay-speed');

    // Pause elements
    this.pauseScreen = document.getElementById('pause-screen');
    this.btnPause = document.getElementById('btn-pause');
    this.btnResume = document.getElementById('btn-resume');
    this.btnQuit = document.getElementById('btn-quit');

    // Callbacks
    this.onStartGame = null;
    this.onPlayAgain = null;
    this.onMainMenu = null;
    this.onPause = null;
    this.onResume = null;
    this.onSaveReplay = null;
    this.onPlayReplay = null;
    this.onDeleteReplay = null;
    this.onReplayPlayPause = null;
    this.onReplayStop = null;
    this.onReplaySpeedChange = null;
    this.onReplaySeek = null;

    // Load leaderboard from localStorage
    this.leaderboard = this.loadLeaderboard();

    this.setupEventListeners();
  }

  setupEventListeners() {
    // Main menu - select game mode
    this.btn1Player.addEventListener('click', () => {
      this.showNameEntry(true);
    });

    this.btn2Player.addEventListener('click', () => {
      this.showNameEntry(false);
    });

    // Name entry screen - back button
    this.btnBackToMenu.addEventListener('click', () => {
      this.showMenu();
    });

    // Name entry screen - start game (for 2 player only)
    this.btnStartGame.addEventListener('click', () => {
      // Safety check: don't start if in single player mode
      if (this.isSinglePlayer) {
        return;
      }

      this.getPlayerNames();
      if (this.onStartGame) {
        this.onStartGame(false, null, this.player1Name, this.player2Name);
      }
    });

    // Difficulty selection (for 1 player)
    this.difficultyBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const difficulty = btn.dataset.difficulty;
        this.selectedDifficulty = difficulty;
        this.getPlayerNames();
        if (this.onStartGame) {
          this.onStartGame(true, difficulty, this.player1Name, 'AI');
        }
      });
    });

    this.btnPlayAgain.addEventListener('click', () => {
      if (this.onPlayAgain) {
        this.onPlayAgain();
      }
    });

    this.btnMainMenu.addEventListener('click', () => {
      if (this.onMainMenu) {
        this.onMainMenu();
      }
    });

    this.btnLeaderboard.addEventListener('click', () => {
      this.showLeaderboard();
    });

    this.btnLeaderboardBack.addEventListener('click', () => {
      this.hideLeaderboard();
    });

    this.btnReplays.addEventListener('click', () => {
      this.showReplays();
    });

    this.btnReplaysBack.addEventListener('click', () => {
      this.hideReplays();
    });

    this.btnSaveReplay.addEventListener('click', () => {
      if (this.onSaveReplay) {
        const saved = this.onSaveReplay();
        if (saved) {
          this.btnSaveReplay.textContent = '✓ Saved!';
          this.btnSaveReplay.disabled = true;
          setTimeout(() => {
            this.btnSaveReplay.textContent = '💾 Save Replay';
            this.btnSaveReplay.disabled = false;
          }, 2000);
        }
      }
    });

    this.btnReplayPlay.addEventListener('click', () => {
      if (this.onReplayPlayPause) {
        this.onReplayPlayPause(true);
        this.btnReplayPlay.classList.add('hidden');
        this.btnReplayPause.classList.remove('hidden');
      }
    });

    this.btnReplayPause.addEventListener('click', () => {
      if (this.onReplayPlayPause) {
        this.onReplayPlayPause(false);
        this.btnReplayPause.classList.add('hidden');
        this.btnReplayPlay.classList.remove('hidden');
      }
    });

    this.btnReplayStop.addEventListener('click', () => {
      if (this.onReplayStop) {
        this.onReplayStop();
        this.hideReplayControls();
      }
    });

    this.replaySpeed.addEventListener('change', (e) => {
      if (this.onReplaySpeedChange) {
        this.onReplaySpeedChange(parseFloat(e.target.value));
      }
    });

    this.replayProgress.addEventListener('input', (e) => {
      if (this.onReplaySeek) {
        this.onReplaySeek(parseFloat(e.target.value) / 100);
      }
    });

    // Prevent Enter key from starting game without difficulty in single player
    this.player1NameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (this.isSinglePlayer) {
          // In single player mode, Enter does nothing (must select difficulty)
          return;
        } else {
          // In 2 player mode, Enter moves to player 2 name or starts game
          if (this.player2NameInput.value.trim() || document.activeElement === this.player2NameInput) {
            this.btnStartGame.click();
          } else {
            this.player2NameInput.focus();
          }
        }
      }
    });

    this.player2NameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        // Start 2 player game
        this.btnStartGame.click();
      }
    });

    this.btnPause.addEventListener('click', () => {
      if (this.onPause) {
        this.onPause();
      }
    });

    this.btnResume.addEventListener('click', () => {
      if (this.onResume) {
        this.onResume();
      }
    });

    this.btnQuit.addEventListener('click', () => {
      if (this.onMainMenu) {
        this.onMainMenu();
      }
    });

    // Keyboard pause (Escape key)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.pauseScreen.classList.contains('active')) {
          if (this.onResume) this.onResume();
        } else if (this.gameUI.classList.contains('active')) {
          if (this.onPause) this.onPause();
        }
      }
    });
  }

  getPlayerNames() {
    this.player1Name = this.player1NameInput.value.trim() || 'Player 1';
    this.player2Name = this.player2NameInput.value.trim() || 'Player 2';
  }

  showMenu() {
    this.menuScreen.classList.add('active');
    this.nameEntryScreen.classList.remove('active');
    this.gameUI.classList.remove('active');
    this.gameOverScreen.classList.remove('active');
    this.leaderboardScreen.classList.remove('active');
    this.replaysScreen.classList.remove('active');
    this.pauseScreen.classList.remove('active');
    this.hideReplayControls();

    // Reset name inputs
    this.player1NameInput.value = '';
    this.player2NameInput.value = '';
  }

  showNameEntry(isSinglePlayer) {
    this.isSinglePlayer = isSinglePlayer;
    this.selectedDifficulty = null; // Reset difficulty selection
    this.menuScreen.classList.remove('active');
    this.nameEntryScreen.classList.add('active');

    if (isSinglePlayer) {
      // 1 Player mode: show 1 name field + difficulty selection
      this.nameEntryTitle.textContent = 'Enter Your Name';
      this.player2NameField.classList.add('hidden');
      this.difficultySelect.classList.remove('hidden');
      this.btnStartGame.classList.add('hidden');

      // Add instruction text
      const difficultyText = this.difficultySelect.querySelector('p');
      if (difficultyText) {
        difficultyText.textContent = 'Select Difficulty to Start:';
      }
    } else {
      // 2 Player mode: show 2 name fields + start button
      this.nameEntryTitle.textContent = 'Enter Player Names';
      this.player2NameField.classList.remove('hidden');
      this.difficultySelect.classList.add('hidden');
      this.btnStartGame.classList.remove('hidden');
    }

    // Focus on first input
    setTimeout(() => this.player1NameInput.focus(), 100);
  }

  showPause() {
    this.pauseScreen.classList.add('active');
  }

  hidePause() {
    this.pauseScreen.classList.remove('active');
  }

  showLeaderboard() {
    this.menuScreen.classList.remove('active');
    this.leaderboardScreen.classList.add('active');
    this.renderLeaderboard();
  }

  hideLeaderboard() {
    this.leaderboardScreen.classList.remove('active');
    this.menuScreen.classList.add('active');
  }

  showReplays() {
    this.menuScreen.classList.remove('active');
    this.replaysScreen.classList.add('active');
    this.renderReplays();
  }

  hideReplays() {
    this.replaysScreen.classList.remove('active');
    this.menuScreen.classList.add('active');
  }

  hideReplaysOnly() {
    // Hide replays screen without showing menu (for replay playback)
    this.replaysScreen.classList.remove('active');
  }

  renderReplays() {
    const replays = Replay.loadAllReplays();
    const replayArray = Object.values(replays).sort((a, b) => b.metadata.timestamp - a.metadata.timestamp);

    if (replayArray.length === 0) {
      this.replaysList.innerHTML = '<div class="replays-empty">No saved replays yet.<br>Win a game and save the replay!</div>';
      return;
    }

    this.replaysList.innerHTML = replayArray.map((replay) => {
      const date = new Date(replay.metadata.date).toLocaleDateString();
      const time = new Date(replay.metadata.date).toLocaleTimeString();
      const duration = this.formatTime(replay.metadata.duration);
      const modeText = replay.metadata.isSinglePlayer
        ? `vs AI (${replay.metadata.difficulty})`
        : 'vs Player 2';

      return `
        <div class="replay-entry">
          <div class="replay-info">
            <div class="replay-name">${this.escapeHtml(replay.name)}</div>
            <div class="replay-details">${modeText} • ${duration} • ${date} ${time}</div>
          </div>
          <div class="replay-actions">
            <button class="replay-action-btn play" data-id="${replay.id}">▶ Play</button>
            <button class="replay-action-btn delete" data-id="${replay.id}">🗑</button>
          </div>
        </div>
      `;
    }).join('');

    // Add event listeners to play/delete buttons
    this.replaysList.querySelectorAll('.replay-action-btn.play').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        const replay = replays[id];
        if (replay && this.onPlayReplay) {
          this.onPlayReplay(replay);
        }
      });
    });

    this.replaysList.querySelectorAll('.replay-action-btn.delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        if (confirm('Delete this replay?')) {
          Replay.deleteReplay(id);
          this.renderReplays();
        }
      });
    });
  }

  showReplayControls() {
    this.replayControls.classList.remove('hidden');
    this.btnReplayPlay.classList.remove('hidden');
    this.btnReplayPause.classList.add('hidden');
  }

  hideReplayControls() {
    this.replayControls.classList.add('hidden');
  }

  updateReplayProgress(progress, currentTime, totalTime) {
    this.replayProgress.value = progress * 100;
    this.replayCurrentTime.textContent = this.formatTime(currentTime);
    this.replayTotalTime.textContent = this.formatTime(totalTime);
  }

  onReplayFinished() {
    this.btnReplayPause.classList.add('hidden');
    this.btnReplayPlay.classList.remove('hidden');
  }

  formatTime(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  loadLeaderboard() {
    try {
      const data = localStorage.getItem('pongLeaderboard');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  saveLeaderboard() {
    try {
      localStorage.setItem('pongLeaderboard', JSON.stringify(this.leaderboard));
    } catch {
      // localStorage not available
    }
  }

  addLeaderboardEntry(winnerName, loserName, winnerScore, loserScore, difficulty, isSinglePlayer) {
    const entry = {
      name: winnerName,
      opponent: loserName,
      score: `${winnerScore}-${loserScore}`,
      difficulty: isSinglePlayer ? difficulty : null,
      isSinglePlayer,
      date: new Date().toISOString(),
      timestamp: Date.now()
    };

    this.leaderboard.push(entry);

    // Sort by: difficulty (hard > medium > easy > 2player), then by score differential, then by date
    const difficultyOrder = { hard: 3, medium: 2, easy: 1, null: 0 };

    this.leaderboard.sort((a, b) => {
      // First by difficulty
      const diffA = difficultyOrder[a.difficulty] || 0;
      const diffB = difficultyOrder[b.difficulty] || 0;
      if (diffB !== diffA) return diffB - diffA;

      // Then by score differential (higher is better)
      const [aWin, aLose] = a.score.split('-').map(Number);
      const [bWin, bLose] = b.score.split('-').map(Number);
      const aDiff = aWin - aLose;
      const bDiff = bWin - bLose;
      if (bDiff !== aDiff) return bDiff - aDiff;

      // Then by most recent
      return b.timestamp - a.timestamp;
    });

    // Keep only top 10
    this.leaderboard = this.leaderboard.slice(0, 10);

    this.saveLeaderboard();
  }

  renderLeaderboard() {
    if (this.leaderboard.length === 0) {
      this.leaderboardList.innerHTML = '<div class="leaderboard-empty">No games played yet.<br>Win a game to get on the board!</div>';
      return;
    }

    this.leaderboardList.innerHTML = this.leaderboard.map((entry, index) => {
      const rankClass = index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? 'bronze' : '';
      const modeText = entry.isSinglePlayer
        ? `vs AI (${entry.difficulty})`
        : `vs ${entry.opponent}`;
      const date = new Date(entry.date).toLocaleDateString();

      return `
        <div class="leaderboard-entry ${rankClass}">
          <span class="leaderboard-rank">#${index + 1}</span>
          <div class="leaderboard-info">
            <div class="leaderboard-name">${this.escapeHtml(entry.name)}</div>
            <div class="leaderboard-details">${modeText} - ${date}</div>
          </div>
          <span class="leaderboard-score">${entry.score}</span>
        </div>
      `;
    }).join('');
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  showGame(player1Name, player2Name) {
    this.menuScreen.classList.remove('active');
    this.nameEntryScreen.classList.remove('active');
    this.gameUI.classList.add('active');
    this.gameOverScreen.classList.remove('active');

    // Store names for game over screen
    this.player1Name = player1Name;
    this.player2Name = player2Name;

    // Update labels
    this.labelPlayer1.textContent = player1Name;
    this.labelPlayer2.textContent = player2Name;
  }

  showGameOver(winner) {
    this.gameUI.classList.remove('active');
    this.gameOverScreen.classList.add('active');

    const winnerName = winner === 1 ? this.player1Name : this.player2Name;
    this.winnerText.textContent = `${winnerName} Wins!`;

    // Celebrate!
    this.createConfetti();
  }

  updateScore(player1Score, player2Score) {
    // Animate score change
    if (parseInt(this.scorePlayer1.textContent) !== player1Score) {
      this.scorePlayer1.textContent = player1Score;
      this.scorePlayer1.classList.add('score-pop');
      setTimeout(() => this.scorePlayer1.classList.remove('score-pop'), 300);
    }

    if (parseInt(this.scorePlayer2.textContent) !== player2Score) {
      this.scorePlayer2.textContent = player2Score;
      this.scorePlayer2.classList.add('score-pop');
      setTimeout(() => this.scorePlayer2.classList.remove('score-pop'), 300);
    }
  }

  resetScore() {
    this.scorePlayer1.textContent = '0';
    this.scorePlayer2.textContent = '0';
  }

  async showCountdown() {
    return new Promise((resolve) => {
      this.countdown.classList.remove('hidden');
      let count = 3;

      const tick = () => {
        this.countdown.textContent = count;
        this.countdown.style.animation = 'none';
        // Trigger reflow
        void this.countdown.offsetWidth;
        this.countdown.style.animation = 'countdownPop 1s ease';

        if (count > 0) {
          count--;
          setTimeout(tick, 1000);
        } else {
          this.countdown.classList.add('hidden');
          resolve();
        }
      };

      tick();
    });
  }

  createConfetti() {
    this.celebration.innerHTML = '';

    const colors = ['#ff6b6b', '#4ecdc4', '#ffd93d', '#667eea', '#764ba2', '#38ef7d'];
    const confettiCount = 50;

    for (let i = 0; i < confettiCount; i++) {
      const confetti = document.createElement('div');
      confetti.style.cssText = `
        position: absolute;
        width: ${Math.random() * 10 + 5}px;
        height: ${Math.random() * 10 + 5}px;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        left: ${Math.random() * 100}%;
        top: -20px;
        border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
        animation: confettiFall ${Math.random() * 2 + 2}s ease-out forwards;
        animation-delay: ${Math.random() * 0.5}s;
      `;

      this.celebration.appendChild(confetti);
    }

    // Add confetti animation
    if (!document.getElementById('confetti-style')) {
      const style = document.createElement('style');
      style.id = 'confetti-style';
      style.textContent = `
        @keyframes confettiFall {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }
  }
}
