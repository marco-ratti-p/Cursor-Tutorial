// Import Kaboom.js library
import kaboom from "kaboom";

// ============================================================================
// INITIALIZE KABOOM
// ============================================================================
console.log("Initializing Kaboom...");

// Get container element
const container = document.getElementById("game-container");
if (!container) {
    console.error("ERROR: game-container not found!");
} else {
    console.log("Container found:", container);
}

// Initialize Kaboom with container and get the context object
const k = kaboom({
    width: 800,
    height: 600,
    root: container, // Use container directly
    background: [135, 206, 235], // Sky blue background
    scale: 1,
});

console.log("Kaboom initialized, context:", k);

// Set gravity for physics
k.setGravity(800);

// ============================================================================
// GAME CONSTANTS
// ============================================================================
const JUMP_FORCE = 500; // Increased jump force to reach platforms
const PLAYER_SPEED = 200;
const ENEMY_SPEED = 50;
const COIN_ROTATION_SPEED = 2;
const MOVING_PLATFORM_SPEED = 30;
const FLYING_ENEMY_SPEED = 40;
const POWERUP_DURATION = 5; // seconds

// ============================================================================
// GAME STATE
// ============================================================================
let gameState = {
    score: 0,
    levelComplete: false,
    lives: 3,
    coinsCollected: 0,
    totalCoins: 0,
    hasDoubleJump: false,
    hasSpeedBoost: false,
    isInvincible: false,
    invincibleTimer: 0,
    speedBoostTimer: 0,
    jumpsUsed: 0,
    gameOver: false,
};

// ============================================================================
// DEFINE GAME SCENE
// ============================================================================
console.log("Defining game scene...");

k.scene("game", () => {
    try {
        console.log("Game scene started!");
    
    // Reset game state
    gameState.score = 0;
    gameState.levelComplete = false;
    gameState.lives = 3;
    gameState.coinsCollected = 0;
    gameState.hasDoubleJump = false;
    gameState.hasSpeedBoost = false;
    gameState.isInvincible = false;
    gameState.invincibleTimer = 0;
    gameState.speedBoostTimer = 0;
    gameState.jumpsUsed = 0;
    gameState.gameOver = false;
    
    const PLAYER_START_POS = k.vec2(100, 400);

    console.log("Creating platforms...");

    // Ground platform
    k.add([
        k.rect(k.width(), 40),
        k.pos(0, k.height() - 40),
        k.area(),
        k.body({ isStatic: true }),
        k.color(34, 139, 34),
        "platform",
    ]);

    // Static floating platforms
    k.add([
        k.rect(200, 20),
        k.pos(300, 450),
        k.area(),
        k.body({ isStatic: true }),
        k.color(139, 69, 19),
        "platform",
    ]);

    k.add([
        k.rect(200, 20),
        k.pos(550, 350),
        k.area(),
        k.body({ isStatic: true }),
        k.color(139, 69, 19),
        "platform",
    ]);

    k.add([
        k.rect(150, 20),
        k.pos(200, 250),
        k.area(),
        k.body({ isStatic: true }),
        k.color(139, 69, 19),
        "platform",
    ]);

    // Moving platforms (horizontal)
    const movingPlatform1 = k.add([
        k.rect(150, 20),
        k.pos(400, 300),
        k.area(),
        k.body({ isStatic: true }),
        k.color(100, 50, 0),
        "platform",
        "moving-platform",
    ]);

    let movingPlatform1Direction = 1;
    movingPlatform1.onUpdate(() => {
        if (gameState.levelComplete || gameState.gameOver) return;
        movingPlatform1.move(MOVING_PLATFORM_SPEED * movingPlatform1Direction, 0);
        if (movingPlatform1.pos.x < 350 || movingPlatform1.pos.x > 600) {
            movingPlatform1Direction *= -1;
        }
    });

    // Moving platform (vertical)
    const movingPlatform2 = k.add([
        k.rect(120, 20),
        k.pos(700, 400),
        k.area(),
        k.body({ isStatic: true }),
        k.color(100, 50, 0),
        "platform",
        "moving-platform",
    ]);

    let movingPlatform2Direction = 1;
    movingPlatform2.onUpdate(() => {
        if (gameState.levelComplete || gameState.gameOver) return;
        movingPlatform2.move(0, MOVING_PLATFORM_SPEED * movingPlatform2Direction);
        if (movingPlatform2.pos.y < 300 || movingPlatform2.pos.y > 500) {
            movingPlatform2Direction *= -1;
        }
    });

    // Spikes/hazards
    const spikePositions = [
        k.vec2(500, k.height() - 40),
        k.vec2(600, k.height() - 40),
        k.vec2(250, 230),
    ];

    spikePositions.forEach((pos) => {
        k.add([
            k.rect(30, 20),
            k.pos(pos),
            k.area(),
            k.color(200, 0, 0),
            "spike",
        ]);
    });

    console.log("Creating player...");

    // Player
    const player = k.add([
        k.rect(32, 48),
        k.pos(PLAYER_START_POS),
        k.area(),
        k.body(),
        k.color(255, 0, 0),
        "player",
    ]);

    console.log("Player created at:", player.pos);

    // Player movement with power-ups
    k.onUpdate(() => {
        if (gameState.levelComplete || gameState.gameOver) return;

        // Update power-up timers
        if (gameState.isInvincible) {
            gameState.invincibleTimer -= k.dt();
            if (gameState.invincibleTimer <= 0) {
                gameState.isInvincible = false;
                player.color = k.rgb(255, 0, 0);
            } else {
                // Flash effect when invincible
                const flash = Math.floor(gameState.invincibleTimer * 10) % 2;
                player.color = flash ? k.rgb(255, 255, 255) : k.rgb(255, 0, 0);
            }
        }

        if (gameState.hasSpeedBoost) {
            gameState.speedBoostTimer -= k.dt();
            if (gameState.speedBoostTimer <= 0) {
                gameState.hasSpeedBoost = false;
            }
        }

        let moveSpeed = 0;
        const currentSpeed = gameState.hasSpeedBoost ? PLAYER_SPEED * 1.5 : PLAYER_SPEED;

        if (k.isKeyDown("a") || k.isKeyDown("left")) {
            moveSpeed -= currentSpeed;
        }

        if (k.isKeyDown("d") || k.isKeyDown("right")) {
            moveSpeed += currentSpeed;
        }

        player.move(moveSpeed, 0);

        const isOnGround = Math.abs(player.vel.y) < 5;
        
        // Reset jumps when on ground
        if (isOnGround) {
            gameState.jumpsUsed = 0;
        }

        // Jump logic with double jump support
        if (k.isKeyPressed("space") || k.isKeyPressed("up")) {
            if (isOnGround) {
                player.jump(JUMP_FORCE);
                gameState.jumpsUsed = 1;
            } else if (gameState.hasDoubleJump && gameState.jumpsUsed < 2) {
                player.jump(JUMP_FORCE);
                gameState.jumpsUsed = 2;
            }
        }
    });

    // Coins
    const coinPositions = [
        k.vec2(350, 400),
        k.vec2(400, 400),
        k.vec2(600, 300),
        k.vec2(650, 300),
        k.vec2(250, 200),
        k.vec2(300, 200),
        k.vec2(700, 500),
        k.vec2(420, 250), // On moving platform
        k.vec2(750, 350), // On vertical moving platform
    ];

    gameState.totalCoins = coinPositions.length;
    let scoreLabel;
    let livesLabel;
    let coinsLabel;

    coinPositions.forEach((pos) => {
        const coin = k.add([
            k.circle(12),
            k.pos(pos),
            k.area(),
            k.color(255, 215, 0),
            "coin",
        ]);

        coin.onUpdate(() => {
            coin.angle += COIN_ROTATION_SPEED;
        });
    });

    // Power-ups
    const powerUpPositions = [
        { pos: k.vec2(500, 200), type: "double-jump", color: k.rgb(0, 255, 255) },
        { pos: k.vec2(150, 300), type: "speed-boost", color: k.rgb(255, 165, 0) },
        { pos: k.vec2(650, 450), type: "invincibility", color: k.rgb(255, 0, 255) },
    ];

    powerUpPositions.forEach(({ pos, type, color }) => {
        const powerUp = k.add([
            k.rect(20, 20),
            k.pos(pos),
            k.area(),
            k.color(color.r, color.g, color.b),
            "powerup",
            type,
        ]);

        powerUp.onUpdate(() => {
            powerUp.angle += 3;
            powerUp.scale = k.wave(1, 1.2, k.time() * 2);
        });
    });

    // Collect coins
    player.onCollide("coin", (coin) => {
        gameState.score += 10;
        gameState.coinsCollected++;
        if (scoreLabel) {
            scoreLabel.text = `Score: ${gameState.score}`;
        }
        if (coinsLabel) {
            coinsLabel.text = `Coins: ${gameState.coinsCollected}/${gameState.totalCoins}`;
        }
        k.destroy(coin);
    });

    // Collect power-ups
    player.onCollide("powerup", (powerUp) => {
        if (powerUp.has("double-jump")) {
            gameState.hasDoubleJump = true;
        } else if (powerUp.has("speed-boost")) {
            gameState.hasSpeedBoost = true;
            gameState.speedBoostTimer = POWERUP_DURATION;
        } else if (powerUp.has("invincibility")) {
            gameState.isInvincible = true;
            gameState.invincibleTimer = POWERUP_DURATION;
        }
        k.destroy(powerUp);
    });

    // Multiple enemy types
    
    // Patrolling enemy (ground)
    const enemy1 = k.add([
        k.rect(32, 32),
        k.pos(350, 410),
        k.area(),
        k.body({ isStatic: true }),
        k.color(0, 0, 0),
        "enemy",
        "patrolling",
    ]);

    let enemy1Direction = 1;
    enemy1.onUpdate(() => {
        if (gameState.levelComplete || gameState.gameOver) return;
        enemy1.move(ENEMY_SPEED * enemy1Direction, 0);
        if (enemy1.pos.x < 300 || enemy1.pos.x > 500) {
            enemy1Direction *= -1;
        }
    });

    // Flying enemy (moves in a pattern)
    const enemy2 = k.add([
        k.rect(28, 28),
        k.pos(600, 320),
        k.area(),
        k.body({ isStatic: true }),
        k.color(100, 0, 100),
        "enemy",
        "flying",
    ]);

    let enemy2Direction = 1;
    enemy2.onUpdate(() => {
        if (gameState.levelComplete || gameState.gameOver) return;
        enemy2.move(FLYING_ENEMY_SPEED * enemy2Direction, Math.sin(k.time() * 2) * 20);
        if (enemy2.pos.x < 550 || enemy2.pos.x > 700) {
            enemy2Direction *= -1;
        }
    });

    // Jumping enemy
    const enemy3 = k.add([
        k.rect(30, 30),
        k.pos(250, 210),
        k.area(),
        k.body({ isStatic: true }),
        k.color(0, 100, 0),
        "enemy",
        "jumping",
    ]);

    let enemy3Direction = 1;
    let enemy3JumpTimer = 0;
    enemy3.onUpdate(() => {
        if (gameState.levelComplete || gameState.gameOver) return;
        enemy3JumpTimer += k.dt();
        enemy3.move(ENEMY_SPEED * 0.7 * enemy3Direction, 0);
        
        if (enemy3JumpTimer > 2) {
            enemy3JumpTimer = 0;
            enemy3.pos.y -= 80;
            k.wait(0.3, () => {
                if (enemy3.exists()) {
                    enemy3.pos.y += 80;
                }
            });
        }
        
        if (enemy3.pos.x < 200 || enemy3.pos.x > 350) {
            enemy3Direction *= -1;
        }
    });

    // Player damage/hit system
    const takeDamage = () => {
        if (gameState.isInvincible || gameState.gameOver) return;
        
        gameState.lives--;
        gameState.isInvincible = true;
        gameState.invincibleTimer = 2; // Brief invincibility after hit
        
        if (livesLabel) {
            livesLabel.text = `Lives: ${gameState.lives}`;
        }
        
        if (gameState.lives <= 0) {
            gameState.gameOver = true;
            player.vel = k.vec2(0, 0);
            k.add([
                k.text("GAME OVER", {
                    size: 48,
                }),
                k.pos(k.width() / 2, k.height() / 2 - 30),
                k.color(255, 0, 0),
                k.anchor("center"),
                k.z(100),
                k.fixed(),
            ]);
            k.add([
                k.text("Press R to Restart", {
                    size: 24,
                }),
                k.pos(k.width() / 2, k.height() / 2 + 30),
                k.color(255, 255, 255),
                k.anchor("center"),
                k.z(100),
                k.fixed(),
            ]);
        } else {
            // Respawn player
            player.pos = PLAYER_START_POS;
            player.vel = k.vec2(0, 0);
        }
    };

    // Player collision with enemies
    player.onCollide("enemy", () => {
        takeDamage();
    });

    // Player collision with spikes
    player.onCollide("spike", () => {
        takeDamage();
    });

    // Goal
    const goal = k.add([
        k.rect(20, 100),
        k.pos(750, k.height() - 140),
        k.area(),
        k.color(255, 255, 0),
        "goal",
    ]);

    k.add([
        k.circle(15),
        k.pos(760, k.height() - 140),
        k.color(255, 0, 0),
    ]);

    // Level complete (requires all coins)
    player.onCollide("goal", () => {
        if (gameState.coinsCollected < gameState.totalCoins) {
            // Show message that player needs all coins
            const msg = k.add([
                k.text(`Collect all ${gameState.totalCoins} coins first!`, {
                    size: 24,
                }),
                k.pos(k.width() / 2, k.height() / 2),
                k.color(255, 255, 0),
                k.anchor("center"),
                k.z(100),
                k.fixed(),
            ]);
            k.wait(2, () => {
                if (msg.exists()) k.destroy(msg);
            });
            return;
        }
        
        gameState.levelComplete = true;
        player.vel = k.vec2(0, 0);
        k.add([
            k.text("YOU WIN!", {
                size: 48,
            }),
            k.pos(k.width() / 2, k.height() / 2 - 20),
            k.color(255, 215, 0),
            k.anchor("center"),
            k.z(100),
            k.fixed(),
        ]);
        k.add([
            k.text(`Final Score: ${gameState.score}`, {
                size: 32,
            }),
            k.pos(k.width() / 2, k.height() / 2 + 40),
            k.color(255, 255, 255),
            k.anchor("center"),
            k.z(100),
            k.fixed(),
        ]);
    });

    // Camera follows player
    k.onUpdate(() => {
        k.camPos(player.pos);
    });

    // HUD
    scoreLabel = k.add([
        k.text(`Score: ${gameState.score}`, {
            size: 24,
        }),
        k.pos(20, 20),
        k.color(255, 255, 255),
        k.fixed(),
        k.z(100),
    ]);

    livesLabel = k.add([
        k.text(`Lives: ${gameState.lives}`, {
            size: 24,
        }),
        k.pos(20, 50),
        k.color(255, 100, 100),
        k.fixed(),
        k.z(100),
    ]);

    coinsLabel = k.add([
        k.text(`Coins: ${gameState.coinsCollected}/${gameState.totalCoins}`, {
            size: 24,
        }),
        k.pos(20, 80),
        k.color(255, 215, 0),
        k.fixed(),
        k.z(100),
    ]);

    // Power-up status display
    const powerUpStatus = k.add([
        k.text("", {
            size: 18,
        }),
        k.pos(20, 110),
        k.color(200, 200, 255),
        k.fixed(),
        k.z(100),
    ]);

    powerUpStatus.onUpdate(() => {
        const statuses = [];
        if (gameState.hasDoubleJump) statuses.push("Double Jump");
        if (gameState.hasSpeedBoost) statuses.push("Speed Boost");
        if (gameState.isInvincible) statuses.push("Invincible");
        powerUpStatus.text = statuses.length > 0 ? `Power-ups: ${statuses.join(", ")}` : "";
    });

    k.add([
        k.text("Arrow Keys / WASD: Move | Space/Up: Jump | R: Restart", {
            size: 16,
        }),
        k.pos(20, k.height() - 30),
        k.color(255, 255, 255),
        k.fixed(),
        k.z(100),
    ]);

    // Restart
    k.onKeyPress("r", () => {
        k.go("game");
    });
    
    console.log("Game scene setup complete!");
    } catch (error) {
        console.error("Error in game scene:", error);
    }
});

// Start the game
console.log("Starting game scene...");
try {
    k.go("game");
    console.log("go() called successfully");
} catch (error) {
    console.error("Error starting game:", error);
}
