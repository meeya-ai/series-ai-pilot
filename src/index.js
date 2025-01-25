import Phaser from 'phaser';
import BootScene from './modules/boot.mjs';
import PreloaderScene from './modules/preloader.mjs';
import HouseScene from './modules/house_scene.mjs';
import RoutineScene from './modules/routine_scene.mjs';
import IntruderScene from './modules/intruder_scene.mjs';
import NoiseScene from './modules/noise_scene.mjs';
import SurviveScene from './modules/survive_scene.mjs';
import PepperSprayFailureScene from './modules/failure_pepper_spray_scene.mjs';
import ClosetFailureScene from './modules/failure_closet_scene.mjs';
import LampFailureScene from './modules/failure_lamp.mjs';
import FailureScene from './modules/failure.mjs';
import OutroBrandingScene from './modules/branding.mjs';

const config = {
    type: Phaser.AUTO,
    width: 1920,
    height: 1080,
    backgroundColor: '#FFFFFF',
    scene: [
        BootScene, PreloaderScene, HouseScene, RoutineScene, NoiseScene, IntruderScene, SurviveScene,
        PepperSprayFailureScene, ClosetFailureScene, LampFailureScene, FailureScene, OutroBrandingScene
    ],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
};

window.addEventListener('load', () => {
    const game = new Phaser.Game(config);
});