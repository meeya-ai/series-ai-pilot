import Phaser from 'phaser';
import slideTransition from './transitions.mjs';

export default class NoiseScene extends Phaser.Scene {
    constructor() {
        super({ key: 'NoiseScene' });
    }

    create() {
        // 1) Add background image
        const noiseBG = this.add.image(960, 540, 'noise_background');
        noiseBG.setScale(1.1);
        // Convert +2º rotation to radians
        noiseBG.setRotation(Phaser.Math.DegToRad(1));

        // 2) Add chat image
        const shot03Chat = this.add.image(1450, 415, 'shot_03_chat');
        shot03Chat.setScale(0.7);
        shot03Chat.setRotation(Phaser.Math.DegToRad(2));

        // 4) on_load event → tween camera to zoom 105%, rotate to -1º over 1.5s
        this.tweens.add({
            targets: this.cameras.main,
            zoom: 1.05,
            delay: 100,
            rotation: Phaser.Math.DegToRad(-1),
            duration: 2200,
            ease: 'Sine.easeOut',
            onComplete: () => {
                slideTransition(this, 'IntruderScene', {
                    direction: 'right',
                    duration: 300
                })
            }
        });
    }
}

