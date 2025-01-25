import Phaser from 'phaser';

export default class PreloaderScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PreloaderScene' });
    }

    preload() {
        // --- 1) Load the logo image first ---
        // If you want the logo to show during loading, load it here.
        // Make sure 'assets/logo.png' (path) is correct.
        this.load.image('logo', 'assets/designed_assets/meeya_logo.png');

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

        // --- 3) Listen for when the logo itself finishes loading, then display it ---
        this.load.once('filecomplete-image-logo', () => {
            // Add the logo just above the loading bar, for example
            const logo = this.add.image(width / 2, barY - 150, 'logo');
            logo.setScale(0.2);
            logo.setOrigin(0.5);
        });

        // --- Listen for overall load progress ---
        this.load.on('progress', (value) => {
            progressBar.width = barWidth * value;
        });

        // Clean up on complete
        this.load.on('complete', () => {
            progressBox.destroy();
            progressBar.destroy();
            loadingText.destroy();
        });

        // --- 4) Load the rest of your game assets ---
        this.load.pack('game', 'assets/pack.json', 'game');
    }

    create() {
        // Transition to your main scene (or whichever scene comes next)
        console.log('Preloader complete! Ready to start the main scene.');
        this.scene.start('ClosetFailureScene');
    }
}