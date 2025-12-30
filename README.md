# Super Mario Bros-Style Platformer

A beginner-friendly browser-based platformer game built with Kaboom.js and Vite.
xxx
## 🎮 Features

- **Player Controls**: Move with Arrow Keys or WASD, Jump with Space or Up Arrow
- **Physics**: Realistic gravity and jumping mechanics
- **Collectibles**: Coins that increase your score
- **Enemies**: Avoid enemies or you'll respawn!
- **Goal**: Reach the flag to win
- **Camera**: Automatically follows the player
- **HUD**: Shows score and controls

## 🚀 Quick Start

### Terminal Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The game will automatically open in your browser at `http://localhost:3000`

### Build for Production

```bash
# Build the project
npm run build

# Preview the production build
npm run preview
```

## 📁 Project Structure

```
mario-platformer/
├── index.html          # HTML entry point
├── package.json        # Dependencies and scripts
├── vite.config.js      # Vite configuration
├── src/
│   └── main.js         # Main game logic
└── README.md           # This file
```

## 🎯 How the Code Works

### Key Concepts Explained

1. **Scenes**: The game uses scenes (like "game") to organize different screens or levels
2. **Components**: Objects have components like `body()` (physics), `area()` (collision), `rect()` (shape)
3. **Tags**: Labels on objects (like "player", "enemy") that help us find and interact with them
4. **Update Loop**: `onUpdate()` runs every frame (60fps) to handle movement and game logic
5. **Gravity**: The `body()` component automatically applies gravity to objects
6. **Collisions**: `onCollide()` detects when objects touch each other

## 🎨 Adding Sprites Later

To replace placeholder shapes with images:

1. **Add image files** to a `sprites/` folder:
   ```
   sprites/
   ├── player.png
   ├── coin.png
   ├── enemy.png
   └── platform.png
   ```

2. **Load sprites** in `main.js` (before the scene):
   ```javascript
   loadSprite("player", "sprites/player.png");
   loadSprite("coin", "sprites/coin.png");
   ```

3. **Replace shape components**:
   ```javascript
   // Change from:
   rect(32, 48)
   
   // To:
   sprite("player")
   ```

## 🗺️ Adding More Levels

To create multiple levels:

1. **Create a level data structure**:
   ```javascript
   const levels = [
       {
           platforms: [vec2(300, 450), vec2(550, 350)],
           coins: [vec2(350, 400), vec2(600, 300)],
           enemies: [vec2(350, 410)],
           goal: vec2(750, 460)
       },
       // Level 2 data...
   ];
   ```

2. **Modify the scene** to accept a level parameter:
   ```javascript
   scene("game", (levelIndex) => {
       const level = levels[levelIndex];
       // Use level data to create objects
   });
   ```

3. **On level complete**, load next level:
   ```javascript
   player.onCollide("goal", () => {
       go("game", currentLevel + 1);
   });
   ```

## 🎓 Next Steps to Try

### 1. Add More Enemies
Create multiple enemies at different positions:
```javascript
const enemy2 = add([
    rect(32, 32),
    pos(600, 310),
    area(),
    body({ isStatic: true }),
    color(0, 0, 0),
    "enemy",
]);
```

### 2. Add Lives System
Track player lives and show game over when lives reach zero:
```javascript
let lives = 3;
// Decrease lives on enemy collision
// Show "Game Over" when lives === 0
```

### 3. Add Power-ups
Create special items that give temporary abilities:
```javascript
// Add a "speed boost" coin that makes player move faster for 5 seconds
// Use a timer to restore normal speed
```

## 📚 Learning Resources

- [Kaboom.js Documentation](https://kaboomjs.com/)
- [Vite Documentation](https://vitejs.dev/)
- [JavaScript Game Development Tutorials](https://developer.mozilla.org/en-US/docs/Games)

## 🐛 Troubleshooting

- **Game won't start**: Make sure you've run `npm install` first
- **Port already in use**: Change the port in `vite.config.js`
- **Controls not working**: Check browser console for errors

## 📝 License

This is a learning project. Feel free to modify and experiment!

