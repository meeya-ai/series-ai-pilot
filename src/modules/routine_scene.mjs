import Phaser from 'phaser';
import slideTransition from './transitions.mjs';

export default class RoutineScene extends Phaser.Scene {
    constructor() {
        super('RoutineScene');
    }

    create() {
        // 1) Add and configure background
        const bg = this.add.image(960, 540, 'routine_background');
        bg.setOrigin(0.5)
            .setScale(1.0)
            // Convert degrees to radians for Phaser's rotation
            .setRotation(Phaser.Math.DegToRad(2.74));

        // 2) Add the shot_02_chat image, initially "invisible" by setting scale=0
        const chat = this.add.image(1420, 500, 'shot_02_chat');
        chat.setOrigin(0.5)
            .setScale(0)
            .setRotation(Phaser.Math.DegToRad(2.74));

        // 3) Animate chat scale from 0 to 1 after a 500ms delay over 500ms
        this.tweens.add({
            targets: chat,
            scale: 0.7,
            delay: 500,
            duration: 500
        });

        // 4) Concurrently, after 500ms, tween camera zoom to 1.05 and rotation to 2 degrees (over 2000ms)
        const cam = this.cameras.main;
        this.tweens.add({
            targets: cam,
            zoom: 1.05,
            delay: 100,
            rotation: Phaser.Math.DegToRad(1),
            duration: 2250,
            ease: 'Sine.easeOut',
            onComplete: () => {
                slideTransition(this, "NoiseScene", {
                    direction: "down",
                    duration: 300
                })
            }
        });
    }
}

