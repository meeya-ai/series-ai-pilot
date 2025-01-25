import Phaser from 'phaser';
import slideTransition from './transitions.mjs';

export default class HouseScene extends Phaser.Scene {
    constructor() {
        super({ key: 'HouseScene' });
    }

    create() {
        // 1a. The background color starts as black (0x000000). We’ll tween it to RGB(40,20,54).
        this.cameras.main.setBackgroundColor(0xFFFFFF);

        // 1b. Play the soundtrack immediately on scene load.
        const bgm = this.sound.add('hidden_object_sound_track_30', { loop: false });
        bgm.play();

        // House Background: placed to zoom from scale 0, bottom-right corner.
        const house = this.add.image(1920, 1080, 'house_background');
        house.setOrigin(1, 1);
        house.setRotation(Phaser.Math.DegToRad(-3.74));
        house.setScale(0);
        house.setAlpha(0);

        // Shot 01 Chat: positions the same, scales from 0 to 1.
        const chat = this.add.image(500, 500, 'shot_01_chat');
        chat.setRotation(Phaser.Math.DegToRad(-3.74));
        chat.setScale(0);
        chat.setAlpha(0);



        // Background image zooms in over 1 second, starting immediately (0ms).
        this.tweens.add({
            targets: house,
            scale: 0.9,
            alpha: 1,
            duration: 750, // from 0ms to 1000ms
            delay: 0
        });

        this.tweens.add({
            targets: this.cameras.main,
            zoom: 1.02,
            delay: 100,
            scrollY: this.cameras.main.scrollY - 30,
            scrollX: this.cameras.main.scrollX - 30,
            rotation: Phaser.Math.DegToRad(1),
            duration: 3000,
            ease: 'Sine.easeOut',
            onComplete: () => {
                slideTransition(this, "RoutineScene", {
                    direction: 'right',
                    duration: 300
                });
            }
        });

        // Chat scales in starting at 500ms over 500ms (finishes at 1000ms).
        this.tweens.add({
            targets: chat,
            scale: 0.7,
            alpha: 1,
            duration: 500, // from 500ms to 1000ms
            delay: 500,

        });
    }
}

