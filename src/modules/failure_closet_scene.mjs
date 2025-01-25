import Phaser from 'phaser';
import slideTransition from './transitions.mjs';

export default class ClosetFailureScene extends Phaser.Scene {
    constructor() {
        super({ key: "ClosetFailureScene" });
    }

    create() {

        const bg = this.add.image(960, 540, "closet_background");
        bg.setOrigin(0.5, 0.5);
        bg.setScale(1.0);
        bg.setRotation(Phaser.Math.DegToRad(2)); // Convert degrees to radians

        const dialog = this.add.image(1300, 400, "fail_closet_dialog");
        dialog.setOrigin(0.5, 0.5);
        dialog.setScale(0.7);
        dialog.setRotation(Phaser.Math.DegToRad(2)); // Convert degrees to radians

        // Initial camera setup
        this.cameras.main.setZoom(1);
        this.cameras.main.setRotation(0);

        // Create tween for camera
        this.tweens.add({
            targets: this.cameras.main,
            zoom: 1.05,                             // 105% zoom
            rotation: Phaser.Math.DegToRad(-1),     // -1 degree tilt
            duration: 1500,
            ease: Phaser.Math.Easing.Sine.Out
        });

        // Timed event to switch scene exactly 3s after scene start
        this.time.delayedCall(3000, () => {
            slideTransition(this, 'FailureScene', {
                direction: 'right',
                duration: 400
            });
        });
    }
}