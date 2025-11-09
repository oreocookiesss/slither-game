// Web3 Integration
class Web3Manager {
    constructor() {
        this.provider = null;
        this.signer = null;
        this.account = null;
        this.contract = null;
        this.connected = false;
    }

    async connectWallet() {
        try {
            if (typeof window.ethereum !== 'undefined') {
                // Request account access
                const accounts = await window.ethereum.request({
                    method: 'eth_requestAccounts'
                });
                
                this.provider = new ethers.providers.Web3Provider(window.ethereum);
                this.signer = this.provider.getSigner();
                this.account = accounts[0];
                this.connected = true;

                // Listen for account changes
                window.ethereum.on('accountsChanged', (accounts) => {
                    if (accounts.length === 0) {
                        this.disconnect();
                    } else {
                        this.account = accounts[0];
                        this.updateUI();
                    }
                });

                // Listen for network changes
                window.ethereum.on('chainChanged', () => {
                    window.location.reload();
                });

                this.updateUI();
                return true;
            } else {
                alert('Please install MetaMask or another Web3 wallet to play!');
                return false;
            }
        } catch (error) {
            console.error('Error connecting wallet:', error);
            alert('Failed to connect wallet. Please try again.');
            return false;
        }
    }

    disconnect() {
        this.provider = null;
        this.signer = null;
        this.account = null;
        this.connected = false;
        this.updateUI();
    }

    updateUI() {
        const connectBtn = document.getElementById('connectWallet');
        const walletInfo = document.getElementById('walletInfo');
        const walletAddress = document.getElementById('walletAddress');

        if (this.connected && this.account) {
            connectBtn.style.display = 'none';
            walletInfo.classList.remove('hidden');
            walletAddress.textContent = `${this.account.slice(0, 6)}...${this.account.slice(-4)}`;
        } else {
            connectBtn.style.display = 'block';
            walletInfo.classList.add('hidden');
        }
    }

    async getBalance() {
        if (!this.provider || !this.account) return '0';
        try {
            const balance = await this.provider.getBalance(this.account);
            return ethers.utils.formatEther(balance);
        } catch (error) {
            console.error('Error getting balance:', error);
            return '0';
        }
    }

    async claimRewards(score) {
        if (!this.connected || !this.signer) {
            console.log('Wallet not connected');
            return false;
        }

        try {
            // In a real implementation, this would interact with a smart contract
            // For now, we'll just simulate the transaction
            console.log(`Claiming rewards for score: ${score}`);
            
            // Simulated transaction
            const rewardAmount = score / 100; // 1 token per 100 points
            
            alert(`Rewards claimed! You earned ${rewardAmount.toFixed(2)} tokens for your score of ${score}`);
            return true;
        } catch (error) {
            console.error('Error claiming rewards:', error);
            alert('Failed to claim rewards. Please try again.');
            return false;
        }
    }

    async createSymbioticAlliance(otherPlayerAddress) {
        if (!this.connected || !this.signer) {
            console.log('Wallet not connected');
            return false;
        }

        try {
            // In a real implementation, this would create an on-chain alliance
            console.log(`Creating symbiotic alliance with ${otherPlayerAddress}`);
            alert(`Symbiotic alliance formed with ${otherPlayerAddress.slice(0, 6)}...${otherPlayerAddress.slice(-4)}!`);
            return true;
        } catch (error) {
            console.error('Error creating alliance:', error);
            return false;
        }
    }

    async mintNFT(metadata) {
        if (!this.connected || !this.signer) {
            console.log('Wallet not connected');
            return false;
        }

        try {
            // In a real implementation, this would mint an NFT
            console.log('Minting NFT with metadata:', metadata);
            alert('NFT minted successfully! Check your wallet.');
            return true;
        } catch (error) {
            console.error('Error minting NFT:', error);
            return false;
        }
    }

    getAccount() {
        return this.account;
    }

    isConnected() {
        return this.connected;
    }
}

// Export for use in main.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Web3Manager;
}

