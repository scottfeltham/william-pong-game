# William's Pong Game 🎮

A modern 3D Pong game built with Three.js, featuring PWA support, gameplay recording, and touch-optimized controls for iPad.

**[Play Now →](https://scottfeltham.github.io/william-pong-game/)**

## ✨ Features

### Game Modes
- **Single Player** - Battle against AI with three difficulty levels (Easy, Medium, Hard)
- **Two Player** - Local multiplayer with split-screen touch controls

### Progressive Web App (PWA)
- 🔌 **Offline Play** - Works without internet after first visit
- 📱 **Install to Home Screen** - Add to your device for a native app experience
- 🚀 **Fast Loading** - Cached assets load instantly
- 🔄 **Auto-Updates** - Automatically updates when new versions are available

### Advanced Features
- 🎬 **Replay System** - Record and watch gameplay replays
  - Save up to 10 replays with metadata (scores, difficulty, date)
  - Playback controls (play, pause, speed adjustment, seek)
  - Replay manager with delete functionality
- 🏆 **Leaderboard** - Track top 10 wins with persistent localStorage
- 📊 **Statistics** - View win/loss records and game history
- 🎨 **3D Graphics** - Beautiful particle effects and dynamic lighting
- 📳 **Haptic Feedback** - Vibration on paddle hits and scoring (mobile devices)
- 👆 **Touch Optimized** - Visual touch indicators and responsive controls

### Technical Highlights
- Landscape orientation enforced for optimal gameplay
- 60 FPS smooth animations
- Responsive design for mobile and tablet
- Full keyboard support for desktop play

## 🎯 How to Play

### Controls

**Single Player:**
- **Touch:** Tap and drag anywhere on screen to move your paddle
- **Keyboard:** Arrow keys ← → to move

**Two Player:**
- **Touch:**
  - Player 1 (Red): Touch bottom half of screen
  - Player 2 (Cyan): Touch top half of screen
- **Keyboard:**
  - Player 1: Arrow keys ← →
  - Player 2: A and D keys

### Game Rules
- First to 5 points wins
- Ball speeds up with each paddle hit
- Hit the ball with paddle edges for angled shots
- Ball serves toward the player who didn't score last

### Replay System
1. Play a game to completion
2. Click "💾 Save Replay" on game over screen
3. Access replays from main menu → "Replays"
4. Use playback controls to watch, pause, and adjust speed

## 🚀 Installation

### Play Online
Simply visit: https://scottfeltham.github.io/william-pong-game/

### Install as PWA (iPad/Mobile)
1. Open game in Safari
2. Tap Share button
3. Select "Add to Home Screen"
4. Launch from home screen for fullscreen experience

### Local Development

```bash
# Clone the repository
git clone https://github.com/scottfeltham/william-pong-game.git
cd william-pong-game

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Deploy to GitHub Pages
npm run deploy
```

## 🛠️ Tech Stack

- **[Three.js](https://threejs.org/)** - 3D graphics and rendering
- **[Vite](https://vitejs.dev/)** - Build tool and dev server
- **[vite-plugin-pwa](https://vite-pwa-org.netlify.app/)** - PWA support with Workbox
- **Vanilla JavaScript** - No framework overhead
- **LocalStorage API** - Data persistence (leaderboard & replays)
- **Vibration API** - Haptic feedback on supported devices

## 📁 Project Structure

```
william-pong-game/
├── src/
│   ├── main.js         # Application entry point
│   ├── game.js         # Game logic and state management
│   ├── paddle.js       # Paddle rendering and physics
│   ├── ball.js         # Ball physics and collision detection
│   ├── ai.js           # AI opponent with difficulty levels
│   ├── controls.js     # Touch/keyboard input handling
│   ├── ui.js           # UI screens and transitions
│   ├── replay.js       # Recording and playback system
│   └── styles.css      # Responsive styling
├── public/
│   ├── icons/          # PWA icons (192px, 512px, SVG)
│   └── manifest.webmanifest  # PWA manifest
├── index.html          # Main HTML structure
├── vite.config.js      # Vite configuration
└── package.json        # Dependencies and scripts
```

## 🎨 Screenshots

<!-- Add screenshots here -->
_Screenshots coming soon!_

## 📄 License

This project is licensed under the MIT License.

### Dependencies
All dependencies are MIT licensed:
- Three.js - Copyright © 2010-2026 three.js authors
- Vite - Copyright © 2019-present Yuxi (Evan) You
- vite-plugin-pwa - Copyright © 2020-present Anthony Fu

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests

## 🙏 Acknowledgments

- Game concept inspired by the classic Pong (1972)
- Built with modern web technologies
- Optimized for iPad gameplay

## 📞 Contact

- Repository: [github.com/scottfeltham/william-pong-game](https://github.com/scottfeltham/william-pong-game)
- Live Demo: [scottfeltham.github.io/william-pong-game](https://scottfeltham.github.io/william-pong-game/)

---

Made with ❤️ for William

**Co-Authored-By: Claude Sonnet 4.5**
