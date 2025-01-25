import Phaser from 'phaser';

export default class RadialCountdown extends Phaser.GameObjects.Container {
    /**
     * @param {Phaser.Scene} scene - The scene to which this component belongs
     * @param {number} x - The x-position of this container (center of the circle)
     * @param {number} y - The y-position of this container (center of the circle)
     * @param {object} config - Configuration object
     *    config.duration         - total time in ms for the countdown (default 10000)
     *    config.outerRadius      - outer radius for the white outline (default 100)
     *    config.margin           - gap between outline & fill wedge (default 10)
     *    config.outlineWidth     - thickness of the outline (default 8)
     *    config.onZero           - callback when the timer naturally hits 0
     *    config.onManualFinish   - callback when triggerFinishNow() is called
     *    config.fontFamily       - font family for the countdown text (default 'Impact')
     *    config.fontSize         - font size for the countdown text (default '75px')
     */
    constructor(scene, x, y, config = {}) {
        super(scene, x, y);

        // Merge default settings with user config
        const {
            duration = 10000,  // 10 seconds
            outerRadius = 100,
            margin = 10,
            outlineWidth = 8,
            onZero = null,
            onManualFinish = null,
            fontFamily = 'Impact',
            fontSize = '75px'
        } = config;

        this.scene = scene;
        this.outerRadius = outerRadius;
        this.innerRadius = outerRadius - margin;  // smaller radius for wedge
        this.outlineWidth = outlineWidth;
        this.fillDuration = duration;

        // Callbacks
        this.onZero = onZero;
        this.onManualFinish = onManualFinish;

        // Timing control
        this.startTime = 0;
        this.isRunning = false;    // <== By default, do NOT run the countdown
        this.timeUp = false;       // true if the countdown naturally hit 0
        this.manuallyFinished = false;  // true if we called triggerFinishNow()
        this.progress = 0;             // 0 to 1 fill

        // Graphics for the wedge + outline
        this.radialGraphics = scene.add.graphics();
        this.radialGraphics.setPosition(0, 0);

        // Countdown text in center
        this.countdownText = scene.add.text(0, 0, '10', {
            fontFamily: fontFamily,
            fontSize: fontSize,
            fontStyle: 'bold',
            color: '#ffffff',
            align: 'center'
        }).setOrigin(0.5);

        // Add children to this Container
        this.add([this.radialGraphics, this.countdownText]);

        // Listen to the scene's 'update' event to animate
        scene.events.on('update', this.handleUpdate, this);
        this.redraw();
    }

    /**
     * Called every frame via the Scene's 'update' event.
     */
    handleUpdate() {
        // If we're not running or we've already finished, skip.
        if (!this.isRunning || this.timeUp || this.manuallyFinished) {
            return;
        }

        const now = this.scene.time.now;
        const elapsed = now - this.startTime;
        // 0 <= progress <= 1
        this.progress = Phaser.Math.Clamp(elapsed / this.fillDuration, 0, 1);

        let timeLeft = 10 - Math.floor(elapsed / 1000);
        if (timeLeft < 0) {
            timeLeft = 0;
        }
        this.countdownText.setText(String(timeLeft).padStart(2, '0'));

        if (this.progress >= 1) {
            this.timeUp = true;
            this.countdownText.setText('00');
            if (typeof this.onZero === 'function') {
                this.onZero();
            }
        }

        this.redraw();
    }

    /**
     * Starts the countdown from 0 to duration.
     */
    startCountdown() {
        if (!this.isRunning && !this.timeUp && !this.manuallyFinished) {
            this.isRunning = true;
            this.startTime = this.scene.time.now;
        }
    }

    /**
     * Force the countdown to finish immediately.
     */
    triggerFinishNow() {
        if (this.manuallyFinished) {
            return; // already done
        }
        // We do not care if timeUp was reached or not; we override it.
        this.manuallyFinished = true;
        this.progress = 1;
        this.countdownText.setText('00');  // force to "00"

        // If there's a callback for onManualFinish, call it
        if (typeof this.onManualFinish === 'function') {
            this.onManualFinish();
        }

        // Redraw now to ensure wedge is green
        this.redraw();
    }

    /**
     * Draws the wedge & outline for the current progress and state.
     */
    redraw() {
        // Clear previous frame
        this.radialGraphics.clear();

        // Decide color:
        // - If manually finished => green
        // - else => red
        let fillColor = 0xff0000; // red
        let fillAlpha = 0.4;
        if (this.manuallyFinished) {
            fillColor = 0x00ff00; // green
            fillAlpha = 0.4;
        }

        // 1) Draw the wedge fill
        this.radialGraphics.fillStyle(fillColor, fillAlpha);
        this.radialGraphics.beginPath();
        this.radialGraphics.moveTo(0, 0);

        // Start at 12 o’clock => -PI/2
        const startAngle = -Math.PI / 2;
        const endAngle = startAngle + this.progress * Phaser.Math.PI2;

        // Clockwise arc
        this.radialGraphics.arc(0, 0, this.innerRadius, startAngle, endAngle, false);
        this.radialGraphics.lineTo(0, 0);
        this.radialGraphics.fillPath();

        // 2) Draw the white outline
        this.radialGraphics.lineStyle(this.outlineWidth, 0xffffff, 1);
        this.radialGraphics.beginPath();
        this.radialGraphics.arc(0, 0, this.outerRadius, 0, Phaser.Math.PI2, false);
        this.radialGraphics.closePath();
        this.radialGraphics.strokePath();
    }

    /**
     * Cleans up event listeners and calls the Container's destroy logic.
     */
    destroy(options) {
        // Unsubscribe from Scene's update event
        this.scene.events.off('update', this.handleUpdate, this);

        // Call super.destroy to remove from the display list, etc.
        super.destroy(options);
    }
}
