// Main application initialization
let game = null;
let web3Manager = null;

// Handle game over with Web3 rewards
function handleGameOver(score) {
    if (web3Manager && web3Manager.isConnected()) {
        // Offer to claim rewards
        setTimeout(() => {
            if (confirm(`Game Over! Your score: ${score}\n\nWould you like to claim your Web3 rewards?`)) {
                web3Manager.claimRewards(score);
            }
        }, 1000);
    }
}

// Helper function to adjust brightness (needs to be defined first)
function adjustBrightness(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + percent));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + percent));
    const b = Math.min(255, Math.max(0, (num & 0x0000FF) + percent));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// Extract dominant green color from logo
function extractLogoColor(logoImg, callback) {
    if (!logoImg) {
        callback(null);
        return;
    }
    
    // Wait for image to load
    if (!logoImg.complete || logoImg.naturalWidth === 0) {
        logoImg.onload = () => {
            setTimeout(() => extractLogoColor(logoImg, callback), 100);
        };
        logoImg.onerror = () => {
            console.warn('Could not load logo image, using default green');
            callback(null);
        };
        return;
    }

    try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const width = logoImg.naturalWidth || logoImg.width || 100;
        const height = logoImg.naturalHeight || logoImg.height || 100;
        
        canvas.width = width;
        canvas.height = height;
        
        // Try to draw the image
        try {
            ctx.drawImage(logoImg, 0, 0);
        } catch (e) {
            // CORS issue or other drawing problem
            console.warn('Cannot extract color from logo (CORS or other issue):', e);
            callback(null);
            return;
        }
        
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
        
        // Find dominant green color
        const greenColors = [];
        
        // Sample pixels (every 4th pixel for performance)
        for (let i = 0; i < data.length; i += 16) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const a = data[i + 3];
            
            // Only consider pixels that are mostly green and not transparent
            if (a > 128 && g > r && g > b && g > 50) {
                greenColors.push({ r, g, b });
            }
        }
        
        if (greenColors.length > 0) {
            // Calculate average green color
            let avgR = 0, avgG = 0, avgB = 0;
            greenColors.forEach(color => {
                avgR += color.r;
                avgG += color.g;
                avgB += color.b;
            });
            avgR = Math.round(avgR / greenColors.length);
            avgG = Math.round(avgG / greenColors.length);
            avgB = Math.round(avgB / greenColors.length);
            
            // Convert to hex
            const hexColor = '#' + 
                [avgR, avgG, avgB].map(x => {
                    const hex = x.toString(16);
                    return hex.length === 1 ? '0' + hex : hex;
                }).join('');
            
            callback(hexColor);
        } else {
            // If no green found, try to find the most common color
            callback(null);
        }
    } catch (e) {
        console.error('Error extracting logo color:', e);
        callback(null);
    }
}

// Apply color theme throughout the game
function applyColorTheme(hexColor) {
    if (!hexColor) {
        // Use the specified theme color
        hexColor = '#CDFF4C';
    }
    
    // Parse hex color to RGB
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    
    // Store as CSS variable for easy access
    document.documentElement.style.setProperty('--theme-green', hexColor);
    document.documentElement.style.setProperty('--theme-green-rgb', `${r}, ${g}, ${b}`);
    
    // Apply to all green elements
    const style = document.createElement('style');
    style.textContent = `
        :root {
            --theme-green: ${hexColor};
            --theme-green-rgb: ${r}, ${g}, ${b};
        }
        
        body {
            color: ${hexColor} !important;
        }
        
        .header h1 {
            color: ${hexColor} !important;
            text-shadow: 0 0 10px rgba(${r}, ${g}, ${b}, 0.8), 0 0 20px rgba(${r}, ${g}, ${b}, 0.5) !important;
        }
        
        .subtitle {
            color: ${hexColor} !important;
            text-shadow: 0 0 5px rgba(${r}, ${g}, ${b}, 0.5) !important;
        }
        
        .container {
            box-shadow: 0 8px 32px 0 rgba(${r}, ${g}, ${b}, 0.2) !important;
            border: 2px solid rgba(${r}, ${g}, ${b}, 0.3) !important;
        }
        
        .logo-section {
            background: rgba(${r}, ${g}, ${b}, 0.05) !important;
            border: 1px dashed rgba(${r}, ${g}, ${b}, 0.3) !important;
        }
        
        .logo {
            filter: drop-shadow(0 0 10px rgba(${r}, ${g}, ${b}, 0.5)) !important;
        }
        
        .logo-section .logo-placeholder {
            color: rgba(${r}, ${g}, ${b}, 0.4) !important;
        }
        
        .wallet-btn {
            background: linear-gradient(135deg, ${hexColor} 0%, ${adjustBrightness(hexColor, -20)} 100%) !important;
        }
        
        .wallet-btn:hover {
            box-shadow: 0 5px 15px rgba(${r}, ${g}, ${b}, 0.6) !important;
            background: linear-gradient(135deg, ${adjustBrightness(hexColor, 10)} 0%, ${hexColor} 100%) !important;
        }
        
        .disconnect-btn {
            background: rgba(${r}, ${g}, ${b}, 0.2) !important;
            color: ${hexColor} !important;
            border: 1px solid rgba(${r}, ${g}, ${b}, 0.3) !important;
        }
        
        .disconnect-btn:hover {
            background: rgba(${r}, ${g}, ${b}, 0.3) !important;
            box-shadow: 0 0 10px rgba(${r}, ${g}, ${b}, 0.4) !important;
        }
        
        .wallet-info {
            background: rgba(${r}, ${g}, ${b}, 0.1) !important;
            border: 1px solid rgba(${r}, ${g}, ${b}, 0.2) !important;
        }
        
        #walletAddress {
            color: ${hexColor} !important;
            text-shadow: 0 0 5px rgba(${r}, ${g}, ${b}, 0.5) !important;
        }
        
        .stat {
            background: rgba(${r}, ${g}, ${b}, 0.1) !important;
            border: 1px solid rgba(${r}, ${g}, ${b}, 0.2) !important;
            box-shadow: 0 0 10px rgba(${r}, ${g}, ${b}, 0.1) !important;
        }
        
        .stat-label {
            color: ${hexColor} !important;
        }
        
        .stat span:last-child {
            color: ${hexColor} !important;
            text-shadow: 0 0 10px rgba(${r}, ${g}, ${b}, 0.8) !important;
        }
        
        .game-container {
            box-shadow: 0 0 30px rgba(${r}, ${g}, ${b}, 0.3), inset 0 0 30px rgba(${r}, ${g}, ${b}, 0.1) !important;
            border: 2px solid rgba(${r}, ${g}, ${b}, 0.3) !important;
        }
        
        .overlay-content {
            border: 2px solid rgba(${r}, ${g}, ${b}, 0.5) !important;
            box-shadow: 0 0 30px rgba(${r}, ${g}, ${b}, 0.5) !important;
        }
        
        .overlay-content h2 {
            color: ${hexColor} !important;
            text-shadow: 0 0 10px rgba(${r}, ${g}, ${b}, 0.8) !important;
        }
        
        .overlay-content p {
            color: ${hexColor} !important;
        }
        
        .name-input-subtitle {
            color: rgba(${r}, ${g}, ${b}, 0.7) !important;
        }
        
        .name-input {
            border: 2px solid rgba(${r}, ${g}, ${b}, 0.3) !important;
            color: ${hexColor} !important;
        }
        
        .name-input:focus {
            border-color: ${hexColor} !important;
            box-shadow: 0 0 15px rgba(${r}, ${g}, ${b}, 0.5) !important;
        }
        
        .name-input::placeholder {
            color: rgba(${r}, ${g}, ${b}, 0.4) !important;
        }
        
        .start-btn, .restart-btn {
            background: linear-gradient(135deg, ${hexColor} 0%, ${adjustBrightness(hexColor, -20)} 100%) !important;
        }
        
        .start-btn:hover, .restart-btn:hover {
            box-shadow: 0 5px 20px rgba(${r}, ${g}, ${b}, 0.6) !important;
            background: linear-gradient(135deg, ${adjustBrightness(hexColor, 10)} 0%, ${hexColor} 100%) !important;
        }
        
        .control-info {
            background: rgba(${r}, ${g}, ${b}, 0.05) !important;
            border: 1px solid rgba(${r}, ${g}, ${b}, 0.2) !important;
        }
        
        .control-info p {
            color: ${hexColor} !important;
        }
        
        .web3-features {
            background: rgba(${r}, ${g}, ${b}, 0.05) !important;
            border: 1px solid rgba(${r}, ${g}, ${b}, 0.2) !important;
        }
        
        .web3-features h3 {
            color: ${hexColor} !important;
            text-shadow: 0 0 5px rgba(${r}, ${g}, ${b}, 0.5) !important;
        }
        
        .web3-features li {
            color: ${hexColor} !important;
        }
    `;
    document.head.appendChild(style);
    
    // Also update game colors if game is already initialized
    if (window.game && window.game.updateThemeColor) {
        window.game.updateThemeColor(hexColor, r, g, b);
    }
}


document.addEventListener('DOMContentLoaded', () => {
    // Handle logo visibility and extract color
    const logoImg = document.getElementById('symbioticLogo');
    const logoPlaceholder = document.querySelector('.logo-placeholder');
    
    if (logoImg && logoPlaceholder) {
        // Check if logo has a valid src (not empty)
        const logoSrc = logoImg.getAttribute('src');
        if (logoSrc && logoSrc.trim() !== '') {
            // Logo provided, hide placeholder
            logoPlaceholder.style.display = 'none';
            
            // Use the specified theme color instead of extracting from logo
            // If you want to extract from logo, uncomment the extractLogoColor call below
            applyColorTheme('#CDFF4C');
            
            // Optionally extract from logo (commented out to use fixed color):
            // extractLogoColor(logoImg, (color) => {
            //     applyColorTheme(color || '#CDFF4C');
            // });
            
            logoImg.onerror = function() {
                // If image fails to load, show placeholder
                this.style.display = 'none';
                logoPlaceholder.style.display = 'block';
                applyColorTheme('#CDFF4C');
            };
        } else {
            // No logo src, hide image and show placeholder
            logoImg.style.display = 'none';
            applyColorTheme('#CDFF4C');
        }
    } else {
        applyColorTheme('#CDFF4C');
    }

    // Initialize Web3
    web3Manager = new Web3Manager();

    // Initialize game (but don't start yet)
    const canvas = document.getElementById('gameCanvas');
    game = new Game(canvas);

    // Setup event listeners
    setupEventListeners();
    
    // Setup name input
    setupNameInput();
    
    // Export for global access after initialization
    window.game = game;
    window.web3Manager = web3Manager;
    window.handleGameOver = handleGameOver;
});

function setupNameInput() {
    const nameInputOverlay = document.getElementById('nameInputOverlay');
    const playerNameInput = document.getElementById('playerNameInput');
    const startGameBtn = document.getElementById('startGameBtn');
    const restartBtn = document.getElementById('restartBtn');

    // Focus on input when page loads
    if (playerNameInput) {
        playerNameInput.focus();
    }

    // Generate random name suggestion
    const randomNames = ['Symbio', 'Harmony', 'Unity', 'Alliance', 'Synergy', 'Partner', 'Bond', 'Link'];
    const randomName = randomNames[Math.floor(Math.random() * randomNames.length)];
    if (playerNameInput) {
        playerNameInput.placeholder = randomName;
    }

    // Start game button
    function startGame() {
        const playerName = playerNameInput.value.trim() || playerNameInput.placeholder || 'Player';
        
        if (playerName.length > 15) {
            alert('Name must be 15 characters or less');
            return;
        }
        
        // Hide name input overlay
        nameInputOverlay.classList.add('hidden');
        
        // Start the game with player name
        game.startNewGame(playerName);
    }

    if (startGameBtn) {
        startGameBtn.addEventListener('click', startGame);
    }

    // Allow Enter key to start game
    if (playerNameInput) {
        playerNameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                startGame();
            }
        });
    }

    // Restart button - show name input again
    if (restartBtn) {
        restartBtn.addEventListener('click', () => {
            // Show name input overlay again
            nameInputOverlay.classList.remove('hidden');
            playerNameInput.value = '';
            playerNameInput.focus();
            // Hide game over overlay
            const gameOverlay = document.getElementById('gameOverlay');
            gameOverlay.classList.add('hidden');
        });
    }
}

function setupEventListeners() {
    // Wallet connection (if buttons exist)
    const connectWalletBtn = document.getElementById('connectWallet');
    const disconnectWalletBtn = document.getElementById('disconnectWallet');

    if (connectWalletBtn) {
        connectWalletBtn.addEventListener('click', async () => {
            const connected = await web3Manager.connectWallet();
            if (connected) {
                console.log('Wallet connected:', web3Manager.getAccount());
                enableWeb3Features();
            }
        });
    }

    if (disconnectWalletBtn) {
        disconnectWalletBtn.addEventListener('click', () => {
            web3Manager.disconnect();
            disableWeb3Features();
        });
    }

    // Check if wallet is already connected
    if (typeof window.ethereum !== 'undefined') {
        window.ethereum.request({ method: 'eth_accounts' })
            .then(accounts => {
                if (accounts.length > 0) {
                    web3Manager.connectWallet();
                    enableWeb3Features();
                }
            });
    }
}

function enableWeb3Features() {
    console.log('Web3 features enabled');
    // Add any Web3-specific UI updates here
}

function disableWeb3Features() {
    console.log('Web3 features disabled');
    // Remove any Web3-specific UI updates here
}


