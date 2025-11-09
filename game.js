// Game constants
const CANVAS_WIDTH = 1000;
const CANVAS_HEIGHT = 600;
const GRID_SIZE = 20;
const FOOD_SIZE = 15;
const INITIAL_SPEED = 5;
const MAX_SPEED = 10;
const SYMBIOSIS_RADIUS = 100;
const SYMBIOSIS_BONUS = 0.1; // 10% bonus per nearby player

class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.canvas.width = CANVAS_WIDTH;
        this.canvas.height = CANVAS_HEIGHT;
        
        this.player = null;
        this.otherPlayers = [];
        this.food = [];
        this.score = 0;
        this.length = 1;
        this.gameRunning = false;
        this.symbiosisBonus = 0;
        this.animationId = null;
        this.playerName = 'Player';
        
        this.setupEventListeners();
        // Don't init game yet - wait for player name
    }

    init(playerName = 'Player') {
        this.playerName = playerName || 'Player';
        
        // Get theme color for player
        const themeGreen = getComputedStyle(document.documentElement).getPropertyValue('--theme-green') || '#CDFF4C';
        
        this.player = {
            x: CANVAS_WIDTH / 2,
            y: CANVAS_HEIGHT / 2,
            segments: [{ x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 }],
            angle: 0,
            speed: INITIAL_SPEED,
            color: themeGreen, // Use theme color for player
            name: this.playerName
        };
        
        this.generateFood(50);
        this.gameRunning = true;
        this.gameLoop();
    }

    generateColor() {
        // Use theme green as base and create variations
        const themeGreen = getComputedStyle(document.documentElement).getPropertyValue('--theme-green') || '#CDFF4C';
        const baseR = parseInt(themeGreen.slice(1, 3), 16);
        const baseG = parseInt(themeGreen.slice(3, 5), 16);
        const baseB = parseInt(themeGreen.slice(5, 7), 16);
        
        // Generate color variations based on theme green
        const variations = [];
        for (let i = 0; i < 8; i++) {
            const factor = 0.7 + (Math.random() * 0.6); // 0.7 to 1.3
            const r = Math.min(255, Math.max(0, Math.round(baseR * factor)));
            const g = Math.min(255, Math.max(0, Math.round(baseG * factor)));
            const b = Math.min(255, Math.max(0, Math.round(baseB * factor)));
            variations.push('#' + [r, g, b].map(x => {
                const hex = x.toString(16);
                return hex.length === 1 ? '0' + hex : hex;
            }).join(''));
        }
        
        return variations[Math.floor(Math.random() * variations.length)];
    }
    
    updateThemeColor(hexColor, r, g, b) {
        // Update player color if game is running
        if (this.player) {
            this.player.color = hexColor;
        }
    }
    
    getSymbioticName() {
        const names = [
            'Symbio', 'Mutual', 'Harmony', 'Unity', 'Alliance',
            'Coexist', 'Partner', 'Synergy', 'Cooperate', 'Bond',
            'Link', 'Connect', 'Fusion', 'Merge', 'Combine',
            'Together', 'Collective', 'Community', 'Network', 'Chain'
        ];
        return names[Math.floor(Math.random() * names.length)];
    }

    setupEventListeners() {
        const keys = {};
        
        window.addEventListener('keydown', (e) => {
            keys[e.key.toLowerCase()] = true;
            this.handleInput(keys);
        });
        
        window.addEventListener('keyup', (e) => {
            keys[e.key.toLowerCase()] = false;
        });

        // Touch controls for mobile
        let touchStartX = 0;
        let touchStartY = 0;

        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        });

        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touchEndX = e.touches[0].clientX;
            const touchEndY = e.touches[0].clientY;
            
            const deltaX = touchEndX - touchStartX;
            const deltaY = touchEndY - touchStartY;
            
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                if (deltaX > 0) {
                    this.player.angle = 0; // Right
                } else {
                    this.player.angle = Math.PI; // Left
                }
            } else {
                if (deltaY > 0) {
                    this.player.angle = Math.PI / 2; // Down
                } else {
                    this.player.angle = -Math.PI / 2; // Up
                }
            }
        });
    }

    handleInput(keys) {
        if (!this.gameRunning) return;

        if (keys['w'] || keys['arrowup']) {
            this.player.angle = -Math.PI / 2;
        } else if (keys['s'] || keys['arrowdown']) {
            this.player.angle = Math.PI / 2;
        } else if (keys['a'] || keys['arrowleft']) {
            this.player.angle = Math.PI;
        } else if (keys['d'] || keys['arrowright']) {
            this.player.angle = 0;
        }
    }

    generateFood(count) {
        for (let i = 0; i < count; i++) {
            this.food.push({
                x: Math.random() * (CANVAS_WIDTH - FOOD_SIZE * 2) + FOOD_SIZE,
                y: Math.random() * (CANVAS_HEIGHT - FOOD_SIZE * 2) + FOOD_SIZE,
                color: this.generateFoodColor(),
                size: FOOD_SIZE + Math.random() * 5
            });
        }
    }

    generateFoodColor() {
        // Use theme green as base for food colors with variations
        const themeGreen = getComputedStyle(document.documentElement).getPropertyValue('--theme-green') || '#CDFF4C';
        const baseR = parseInt(themeGreen.slice(1, 3), 16);
        const baseG = parseInt(themeGreen.slice(3, 5), 16);
        const baseB = parseInt(themeGreen.slice(5, 7), 16);
        
        // Create lighter/darker variations for food
        const variations = [];
        for (let i = 0; i < 5; i++) {
            const brightness = 0.6 + (Math.random() * 0.8); // 0.6 to 1.4
            const r = Math.min(255, Math.max(0, Math.round(baseR * brightness)));
            const g = Math.min(255, Math.max(0, Math.round(baseG * brightness)));
            const b = Math.min(255, Math.max(0, Math.round(baseB * brightness)));
            variations.push('#' + [r, g, b].map(x => {
                const hex = x.toString(16);
                return hex.length === 1 ? '0' + hex : hex;
            }).join(''));
        }
        
        return variations[Math.floor(Math.random() * variations.length)];
    }

    update() {
        if (!this.gameRunning) return;

        // Update player position
        const dx = Math.cos(this.player.angle) * this.player.speed;
        const dy = Math.sin(this.player.angle) * this.player.speed;

        this.player.x += dx;
        this.player.y += dy;

        // Wrap around edges
        if (this.player.x < 0) this.player.x = CANVAS_WIDTH;
        if (this.player.x > CANVAS_WIDTH) this.player.x = 0;
        if (this.player.y < 0) this.player.y = CANVAS_HEIGHT;
        if (this.player.y > CANVAS_HEIGHT) this.player.y = 0;

        // Add new segment
        this.player.segments.unshift({ x: this.player.x, y: this.player.y });

        // Remove tail segments if needed
        while (this.player.segments.length > this.length) {
            this.player.segments.pop();
        }

        // Check food collisions
        this.checkFoodCollisions();

        // Check collisions with self
        this.checkSelfCollision();

        // Check collisions with other players
        this.checkPlayerCollisions();

        // Calculate symbiosis bonus
        this.calculateSymbiosisBonus();

        // Update other players (simulated for now)
        this.updateOtherPlayers();
    }

    checkFoodCollisions() {
        for (let i = this.food.length - 1; i >= 0; i--) {
            const f = this.food[i];
            const distance = Math.sqrt(
                Math.pow(this.player.x - f.x, 2) + Math.pow(this.player.y - f.y, 2)
            );

            if (distance < f.size + 10) {
                this.score += 10;
                this.length += 1;
                this.food.splice(i, 1);
                this.generateFood(1);
                
                // Increase speed slightly
                if (this.player.speed < MAX_SPEED) {
                    this.player.speed += 0.1;
                }
            }
        }
    }

    checkSelfCollision() {
        for (let i = 4; i < this.player.segments.length; i++) {
            const segment = this.player.segments[i];
            const distance = Math.sqrt(
                Math.pow(this.player.x - segment.x, 2) + Math.pow(this.player.y - segment.y, 2)
            );

            if (distance < 15) {
                this.gameOver('You collided with yourself!');
                return;
            }
        }
    }

    checkPlayerCollisions() {
        for (const otherPlayer of this.otherPlayers) {
            // Check collision with other player's head
            const headDistance = Math.sqrt(
                Math.pow(this.player.x - otherPlayer.x, 2) + 
                Math.pow(this.player.y - otherPlayer.y, 2)
            );

            if (headDistance < 20) {
                this.gameOver(`You collided with ${otherPlayer.name}!`);
                return;
            }

            // Check collision with other player's body segments
            for (const segment of otherPlayer.segments) {
                const segmentDistance = Math.sqrt(
                    Math.pow(this.player.x - segment.x, 2) + 
                    Math.pow(this.player.y - segment.y, 2)
                );

                if (segmentDistance < 15) {
                    this.gameOver(`You collided with ${otherPlayer.name}!`);
                    return;
                }
            }
        }
    }

    calculateSymbiosisBonus() {
        let nearbyPlayers = 0;
        
        for (const otherPlayer of this.otherPlayers) {
            const distance = Math.sqrt(
                Math.pow(this.player.x - otherPlayer.x, 2) + 
                Math.pow(this.player.y - otherPlayer.y, 2)
            );
            
            if (distance < SYMBIOSIS_RADIUS) {
                nearbyPlayers++;
            }
        }
        
        this.symbiosisBonus = nearbyPlayers * SYMBIOSIS_BONUS * 100;
    }

    updateOtherPlayers() {
        // Simulate other players for demonstration
        // In a real implementation, this would come from the server
        if (this.otherPlayers.length < 3 && Math.random() < 0.005) {
            this.otherPlayers.push({
                x: Math.random() * CANVAS_WIDTH,
                y: Math.random() * CANVAS_HEIGHT,
                segments: [{ x: Math.random() * CANVAS_WIDTH, y: Math.random() * CANVAS_HEIGHT }],
                angle: Math.random() * Math.PI * 2,
                speed: INITIAL_SPEED + Math.random() * 2,
                color: this.generateColor(),
                name: this.getSymbioticName(),
                length: 10 + Math.floor(Math.random() * 20)
            });
        }

        // Update other players
        for (let i = this.otherPlayers.length - 1; i >= 0; i--) {
            const otherPlayer = this.otherPlayers[i];
            otherPlayer.x += Math.cos(otherPlayer.angle) * otherPlayer.speed;
            otherPlayer.y += Math.sin(otherPlayer.angle) * otherPlayer.speed;
            
            // Wrap around
            if (otherPlayer.x < 0) otherPlayer.x = CANVAS_WIDTH;
            if (otherPlayer.x > CANVAS_WIDTH) otherPlayer.x = 0;
            if (otherPlayer.y < 0) otherPlayer.y = CANVAS_HEIGHT;
            if (otherPlayer.y > CANVAS_HEIGHT) otherPlayer.y = 0;

            // Change direction occasionally (avoid player)
            if (Math.random() < 0.02) {
                const angleToPlayer = Math.atan2(
                    this.player.y - otherPlayer.y,
                    this.player.x - otherPlayer.x
                );
                // Sometimes move towards player, sometimes away
                if (Math.random() < 0.3) {
                    otherPlayer.angle = angleToPlayer + (Math.random() - 0.5) * 0.5;
                } else {
                    otherPlayer.angle = Math.random() * Math.PI * 2;
                }
            }

            otherPlayer.segments.unshift({ x: otherPlayer.x, y: otherPlayer.y });
            while (otherPlayer.segments.length > otherPlayer.length) {
                otherPlayer.segments.pop();
            }
        }
    }

    draw() {
        // Clear canvas with black background
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Draw grid
        this.drawGrid();

        // Draw symbiosis zones
        this.drawSymbiosisZones();

        // Draw food
        for (const f of this.food) {
            this.ctx.fillStyle = f.color;
            this.ctx.beginPath();
            this.ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = f.color;
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
        }

        // Draw other players
        for (const otherPlayer of this.otherPlayers) {
            this.drawSnake(otherPlayer, false);
        }

        // Draw player
        this.drawSnake(this.player, true);

        // Draw player name
        const themeGreen = getComputedStyle(document.documentElement).getPropertyValue('--theme-green') || '#CDFF4C';
        this.ctx.fillStyle = themeGreen;
        this.ctx.font = 'bold 16px Arial';
        this.ctx.shadowBlur = 8;
        this.ctx.shadowColor = '#000000';
        this.ctx.fillText(this.player.name, this.player.x - 20, this.player.y - 30);
        this.ctx.shadowBlur = 0;
    }

    drawGrid() {
        const themeGreen = getComputedStyle(document.documentElement).getPropertyValue('--theme-green-rgb') || '205, 255, 76';
        this.ctx.strokeStyle = `rgba(${themeGreen}, 0.1)`;
        this.ctx.lineWidth = 1;

        for (let x = 0; x <= CANVAS_WIDTH; x += GRID_SIZE) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, CANVAS_HEIGHT);
            this.ctx.stroke();
        }

        for (let y = 0; y <= CANVAS_HEIGHT; y += GRID_SIZE) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(CANVAS_WIDTH, y);
            this.ctx.stroke();
        }
    }

    drawSymbiosisZones() {
        const themeGreen = getComputedStyle(document.documentElement).getPropertyValue('--theme-green-rgb') || '205, 255, 76';
        for (const otherPlayer of this.otherPlayers) {
            const distance = Math.sqrt(
                Math.pow(this.player.x - otherPlayer.x, 2) + 
                Math.pow(this.player.y - otherPlayer.y, 2)
            );
            
            if (distance < SYMBIOSIS_RADIUS) {
                this.ctx.strokeStyle = `rgba(${themeGreen}, 0.4)`;
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.arc(otherPlayer.x, otherPlayer.y, SYMBIOSIS_RADIUS, 0, Math.PI * 2);
                this.ctx.stroke();
            }
        }
    }

    drawSnake(snake, isPlayer) {
        const segments = snake.segments;
        
        for (let i = 0; i < segments.length; i++) {
            const segment = segments[i];
            const progress = i / Math.max(segments.length, 1);
            const alpha = isPlayer ? 1 : 0.7;
            
            // Gradient effect
            this.ctx.fillStyle = snake.color;
            this.ctx.globalAlpha = alpha * (0.5 + progress * 0.5);
            
            // Draw segment
            const size = isPlayer ? (12 - progress * 2) : (10 - progress * 1.5);
            this.ctx.beginPath();
            this.ctx.arc(segment.x, segment.y, Math.max(size, 5), 0, Math.PI * 2);
            this.ctx.fill();
            
            // Draw glow for player head
            if (isPlayer && i === 0) {
                this.ctx.shadowBlur = 20;
                this.ctx.shadowColor = snake.color;
                this.ctx.fill();
                this.ctx.shadowBlur = 0;
            }
        }
        
        // Draw name for other players
        if (!isPlayer && segments.length > 0) {
            const themeGreen = getComputedStyle(document.documentElement).getPropertyValue('--theme-green') || '#CDFF4C';
            this.ctx.fillStyle = themeGreen;
            this.ctx.font = 'bold 12px Arial';
            this.ctx.shadowBlur = 5;
            this.ctx.shadowColor = '#000000';
            this.ctx.fillText(snake.name, segments[0].x - 15, segments[0].y - 20);
            this.ctx.shadowBlur = 0;
        }
        
        this.ctx.globalAlpha = 1;
    }

    gameOver(reason) {
        this.gameRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        // Update UI
        const overlay = document.getElementById('gameOverlay');
        const overlayTitle = document.getElementById('overlayTitle');
        const overlayMessage = document.getElementById('overlayMessage');
        
        overlayTitle.textContent = 'Game Over!';
        overlayMessage.textContent = `${reason} Final Score: ${this.score}`;
        overlay.classList.remove('hidden');
        
        // Trigger Web3 rewards if available
        if (typeof handleGameOver === 'function') {
            handleGameOver(this.score);
        }
    }

    restart() {
        this.score = 0;
        this.length = 1;
        this.food = [];
        this.otherPlayers = [];
        this.symbiosisBonus = 0;
        
        const overlay = document.getElementById('gameOverlay');
        overlay.classList.add('hidden');
        
        // Restart with the same player name
        this.init(this.playerName);
    }
    
    startNewGame(playerName) {
        this.score = 0;
        this.length = 1;
        this.food = [];
        this.otherPlayers = [];
        this.symbiosisBonus = 0;
        
        const overlay = document.getElementById('gameOverlay');
        overlay.classList.add('hidden');
        
        this.init(playerName);
    }

    gameLoop() {
        this.update();
        this.draw();
        this.updateUI();
        
        if (this.gameRunning) {
            this.animationId = requestAnimationFrame(() => this.gameLoop());
        }
    }

    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('length').textContent = this.length;
        document.getElementById('playerCount').textContent = this.otherPlayers.length + 1;
        document.getElementById('symbiosisBonus').textContent = 
            this.symbiosisBonus > 0 ? `+${this.symbiosisBonus.toFixed(0)}%` : '0%';
    }
}

// Export for use in main.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Game;
}

