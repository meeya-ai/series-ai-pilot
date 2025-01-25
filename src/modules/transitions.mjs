// in the future, use an algorithm to figure out which functions are used and bundle everything together!
import Phaser from 'phaser';

export default function slideTransition(scene, target, config) {
    const {
        duration = 150,
        direction = 'left' // left, right, up, or down
    } = config;

    // Main camera from the current scene
    const cam = scene.cameras.main;

    // Main camera from the target scene (already created or pending in SceneManager)
    const targetCam = scene.scene.get(target).cameras.main;

    // Dimensions
    const width = scene.cameras.default.width;
    const height = scene.cameras.default.height;

    // Start the Phaser scene transition
    scene.scene.transition({
        target,
        sleep: true,        // Keep old scene “asleep” while transitioning
        duration,
        onUpdate: (progress) => {
            // Ease factor
            const t = Phaser.Math.Easing.Quadratic.InOut(progress);

            switch (direction) {
                case 'left':
                    cam.setViewport(t * width, 0, (1 - t) * width, height);
                    targetCam.setViewport(0, 0, t * width, height);
                    targetCam.setScroll((1 - t) * width, 0);
                    break;
                case 'right':
                    cam.setViewport(0, 0, (1 - t) * width, height);

                    targetCam.setViewport((1 - t) * width, 0, t * width, height);

                    targetCam.setScroll(-width + t * width, 0);

                    break;
                case 'up':
                    cam.setViewport(0, t * height, width, (1 - t) * height);
                    targetCam.setViewport(0, 0, width, t * height);
                    targetCam.setScroll(0, (1 - t) * height);
                    break;


                case 'down':
                    cam.setViewport(0, 0, width, (1 - t) * height);
                    targetCam.setViewport(0, (1 - t) * height, width, t * height);
                    targetCam.setScroll(0, (1 - t) * height);
                    break;
                default:
                    cam.setViewport(t * width, 0, (1 - t) * width, height);
                    targetCam.setViewport(0, 0, t * width, height);
                    targetCam.setScroll((1 - t) * width, 0);
                    break;
            }
        }
    });
}