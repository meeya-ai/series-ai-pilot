import Phaser from 'phaser';
import slideTransition from './transitions.mjs';

export default class PepperSprayFailureScene extends Phaser.Scene {
    constructor() {
        super({ key: "PepperSprayFailureScene" });
    }

    create() {
        // --- BACKGROUND ---
        // pepper_spray_background
        // Dimension: 2426×1177
        // Center Coordinate: (960, 540)
        // Scale: 1.0
        // Rotation: -2 degrees (permanent)
        const bg = this.add.image(960, 540, "pepper_spray_background");
        bg.setOrigin(0.5, 0.5);
        bg.setScale(1.0);
        bg.setRotation(Phaser.Math.DegToRad(-2)); // Convert degrees to radians

        // --- DIALOG ---
        // fail_pepper_spray_dialog
        // Dimension: 567×306
        // Center Coordinate: (866, 464)
        // Scale: 0.7
        // Rotation: 2 degrees (permanent)
        const dialog = this.add.image(666, 668, "fail_pepper_spray_dialog");
        dialog.setOrigin(0.5, 0.5);
        dialog.setScale(0.7);
        dialog.setRotation(Phaser.Math.DegToRad(-2)); // Convert degrees to radians

        // --- CAMERA TWEEN ON LOAD ---
        // 1. For 1.5s, camera zooms to 105%, tilted at -1º using Sine.easeOut
        // 2. Exactly 3 seconds after scene start, go to 'FailureScene'

        // Initial camera setup
        this.cameras.main.setZoom(1);
        this.cameras.main.setRotation(0);

        // Create tween for camera
        this.tweens.add({
            targets: this.cameras.main,
            zoom: 1.05,                             // 105% zoom
            rotation: Phaser.Math.DegToRad(1),     // -1 degree tilt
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