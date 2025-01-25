import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // Load the "preload" assets from pack.json
        this.load.pack('preload', 'assets/pack.json', 'preload');
    }

    create() {
        // Once the preload assets are ready, move on to the Preloader scene
        this.scene.start('PreloaderScene');
    }
}
