import Phaser from 'phaser';

export default class FailureScene extends Phaser.Scene {
    constructor() {
        super({ key: 'FailureScene' });
    }

    create() {
        // --- CAMERA ZOOM (0 -> 3s) ---
        this.cameras.main.setZoom(1.05);
        this.tweens.add({
            targets: this.cameras.main,
            zoom: 1.0,
            duration: 2000,
            ease: 'Sine.easeOut',
        });

        // --- BACKGROUND ---
        this.failureBackground = this.add.image(960, 540, 'failure_background');
        this.failureBackground.setScale(1.1);
        this.failureBackground.setRotation(Phaser.Math.DegToRad(3));

        // --- BANNER (0 -> 1.1 -> 1) ---
        this.bannerFail = this.add.image(1000, 670, 'banner_fail_mockup');
        this.bannerFail.setScale(0);

        // Tween 1: Scale from 0 to 1.1 after 500ms, then onComplete scale down to 1
        this.tweens.add({
            targets: this.bannerFail,
            scale: 0.9,
            delay: 500,      // 0.5s delay
            duration: 500,
            ease: 'Back.easeOut',
        });

        // --- PLAYNOW BUTTON (0 -> 1.1, then bounce between 1 and 1.1 for 5s) ---
        this.playnowButton = this.add.image(1000, 906, 'playnow_button');
        this.playnowButton.setScale(0);

        this.playnowButton.setInteractive();
        this.playnowButton.on('pointerdown', () => {
            alert('Play now button clicked!');
        });

        // First tween: Scale from 0 to 1.1 after 250ms
        this.tweens.add({
            targets: this.playnowButton,
            scale: 0.8,
            delay: 1300, // 0.25s
            duration: 1000,
            ease: 'Back.easeOut',
            onComplete: () => {
                // Second tween: Bounce between scale 1.0 and 1.1 repeatedly
                const bounceTween = this.tweens.add({
                    targets: this.playnowButton,
                    delay:100,
                    scale: { from: 0.8, to: 0.85 },
                    duration: 1000,
                    ease: 'Sine.easeInOut',
                    yoyo: true,
                    repeat: -1
                });

                // Stop bouncing after 5 seconds
                this.time.delayedCall(5000, () => {
                    bounceTween.stop();
                });
            }
        });

        this.time.delayedCall(5500, () => {
            this.scene.start('OutroBrandingScene');
        });
    }
}
