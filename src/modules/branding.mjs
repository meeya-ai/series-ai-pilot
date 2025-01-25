import Phaser from 'phaser';

export default class OutroBrandingScene extends Phaser.Scene {
    constructor() {
        super({ key: "OutroBrandingScene" });
    }

    create() {
         // fade in logo in center of screen
         const logo = this.add.image(960, 540, 'meeya_logo');
         logo.setScale(0.5);
         logo.setAlpha(0);
         this.tweens.add({
            targets: logo,
            alpha: 1,
            duration: 1000,
            ease: Phaser.Math.Easing.Sine.Out
        });
    }
}