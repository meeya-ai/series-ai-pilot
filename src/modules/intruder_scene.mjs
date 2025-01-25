import Phaser from 'phaser';
import slideTransition from './transitions.mjs';

export default class IntruderScene extends Phaser.Scene {
    constructor() {
        super({ key: "IntruderScene" });
    }

    create() {

        // Add intruder_background
        const bg = this.add.image(960, 540, "intruder_background");
        bg.setAngle(3);
        bg.setScale(1.1);

        // Add shot_04_chat
        const chat = this.add.image(530, 730, "shot_04_chat");
        chat.setAngle(3);
        // Start invisible by scale, then tween in
        chat.setScale(0);

        // on_load Event Responses:
        // 1a. Tween shot_04_chat from scale 0 to 0.7 over 400ms
        this.tweens.add({
            targets: chat,
            scale: 0.7,
            duration: 400,
            ease: "Power2"
        });

        // 1b. Simultaneously tween camera down 30px and right 15px over 1s
        // Note: We assume the camera initially at (0,0).
        this.tweens.add({
            targets: this.cameras.main,
            delay: 100,
            duration: 2750,
            rotation: Phaser.Math.DegToRad(-1),
            scrollY: this.cameras.main.scrollY - 50,
            ease: "Sine.easeOut",
            onComplete: () => {
                slideTransition(this, "SurvivalScene", {
                    direction: 'up',
                    duration: 300
                });
            }
        });
    }
}

