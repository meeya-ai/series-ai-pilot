import Phaser from 'phaser';

export default class PreloaderScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PreloaderScene' });
    }

    preload() {
        // --- 2) Basic loading bar setup ---
        const { width, height } = this.sys.game.canvas;
        const barWidth = 600;
        const barHeight = 30;
        const barX = (width - barWidth) / 2;
        const barY = (height - barHeight) / 2;

        // Background box
        const progressBox = this.add.rectangle(barX, barY, barWidth, barHeight, 0x222222).setOrigin(0);

        // Progress bar (will update its width dynamically)
        const progressBar = this.add.rectangle(barX, barY, 0, barHeight, 0x000000).setOrigin(0);

        // Loading text
        const loadingText = this.add.text(width / 2, barY - 50, 'Loading...', {
            fontSize: '32px',
            fill: '#000000'
        }).setOrigin(0.5);

        // --- Additional text (removing the logo) ---
        // This text replaces where the logo would normally appear
        const engineText = this.add.text(width / 2, barY - 150, 'Meeya Playable Engine v0.0.1', {
            fontSize: '24px',
            fill: '#000000'
        }).setOrigin(0.5);

        // Listen for overall load progress
        this.load.on('progress', (value) => {
            progressBar.width = barWidth * value;
        });

        // Clean up on complete
        this.load.on('complete', () => {
            progressBox.destroy();
            progressBar.destroy();
            loadingText.destroy();
            // We can optionally keep or destroy engineText if you want
            // engineText.destroy();
        });

        // --- Load the rest of your game assets ---
        // Make sure you have a pack.json or the relevant assets to load here
        this.load.pack('game', 'assets/pack.json', 'game');
    }

    create() {
        // Transition to your main scene (or whichever scene comes next)
        console.log('Preloader complete! Ready to start the main scene.');
        this.scene.start('HouseScene');
    }
}
