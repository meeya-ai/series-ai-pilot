import Phaser from 'phaser';
import RadialCountdown from './countdown.mjs';
import slideTransition from './transitions.mjs';

export default class SurvivalScene extends Phaser.Scene {
    constructor() {
        super({ key: 'SurvivalScene' });
    }

    create() {
        // ---------------------------
        // 1. CREATE SPRITES
        // ---------------------------
        // Background
        this.bedroomBackground = this.add.image(960, 540, 'bedroom_background').setScale(1.0);

        // Banner
        this.banner = this.add.image(960, 540, 'can_you_survive_banner');
        this.banner.setScale(0).setVisible(true);

        // Tappable sprites (no second argument to setInteractive!)
        this.nightstand = this.add.image(1762, 908, 'nightstand_tappable').setVisible(false);
        this.closetDoor = this.add.image(255, 447, 'closet_door_tappable').setVisible(false);
        this.lamp = this.add.image(1500, 553, 'lamp_tappable').setVisible(false);

        // Drawer
        this.drawer = this.add.image(1690, 835, 'drawer').setVisible(false);

        // Tooltips
        this.drawerTooltip = this.add.image(1603, 920, 'drawer_tooltip')
            .setScale(1.0)
            .setVisible(false);

        this.closetTooltip = this.add.image(622, 800, 'closet_tooltip')
            .setScale(1.0)
            .setVisible(false);

        this.lampTooltip = this.add.image(1484, 815, 'lamp_tooltip')
            .setScale(1.0)
            .setVisible(false);

        // Pepper Spray group
        this.hexPepperSpray = this.add.image(1184, 400, 'hex_pepper_spray')
            .setScale(0.85)
            .setVisible(false);
        this.pepperSprayDialog = this.add.image(1297, 700, 'pepper_spray_dialog')
            .setScale(1.0)
            .setVisible(false);

        // Closet group
        this.hexCloset = this.add.image(790, 351, 'hex_closet').setVisible(false);
        this.closetDialog = this.add.image(874, 620, 'closet_dialog').setVisible(false);

        // Lamp group
        this.hexLamp = this.add.image(1047, 496, 'hex_lamp').setVisible(false);
        this.lampDialog = this.add.image(1080, 800, 'lamp_dialog').setVisible(false);

        // Common Use/Discard buttons
        // Keep scale = 0.89 as requested
        this.useButton = this.add.image(1157, 800, 'use_button')
            .setScale(0.80)
            .setVisible(false);
        this.discardButton = this.add.image(1419, 800, 'discard_button')
            .setScale(0.80)
            .setVisible(false);

        // Group references
        this.pepperSprayGroup = [
            this.hexPepperSpray,
            this.pepperSprayDialog,
            this.useButton,
            this.discardButton
        ];
        this.closetGroup = [
            this.hexCloset,
            this.closetDialog,
            this.useButton,
            this.discardButton
        ];
        this.lampGroup = [
            this.hexLamp,
            this.lampDialog,
            this.useButton,
            // this.discardButton
        ];

        // ---------------------------
        // 2. HELPER FUNCTIONS
        // ---------------------------
        this.createBobTween = (sprite, offsetY = 5, scaleFactor = 1.05, duration = 500) => {
            sprite.setVisible(true);
            const originalY = sprite.y;
            const originalScale = sprite.scale;

            return this.tweens.add({
                targets: sprite,
                y: originalY - offsetY,
                scale: originalScale * scaleFactor,
                duration: duration,
                ease: 'Sine.easeInOut',
                yoyo: true,
                repeat: -1
            });
        };

        this.stopBobTween = (tween, sprite) => {
            if (tween) tween.stop();
            if (sprite) {
                // Reset scale if you want it back to original
                sprite.setScale(sprite.scale);
            }
        };

        this.enableTappable = (sprite, callback) => {
            sprite.setInteractive({ useHandCursor: true });
            sprite.once('pointerdown', callback, this);
        };

        this.disableTappable = (sprite) => {
            sprite.disableInteractive();
        };

        this.growOnClick = (button, callback) => {
            this.tweens.add({
                targets: button,
                scale: button.scale * 1.1,
                duration: 80,
                yoyo: true,
                onComplete: () => {
                    if (callback) callback();
                }
            });
        };

        // Scale in a group from 0 to each object's original scale
        this.scaleInGroup = (sprites, duration = 250) => {
            sprites.forEach(spr => {
                const origScale = spr.scale;
                spr.setScale(0).setVisible(true);
                // If it's a button, make it interactive
                if (spr === this.useButton || spr === this.discardButton) {
                    spr.setInteractive({ useHandCursor: true });
                }
                this.tweens.add({
                    targets: spr,
                    scale: origScale,
                    duration: duration,
                    ease: 'Power2'
                });
            });
        };

        // Scale out a group to 0
        this.scaleOutGroup = (sprites, duration = 100, onComplete) => {
            sprites.forEach(spr => {
                this.tweens.add({
                    targets: spr,
                    scale: 0,
                    duration: duration,
                    ease: 'Power2',
                    onComplete: (t, targets) => {
                        targets[0].setVisible(false);
                        if (onComplete) onComplete();
                    }
                });
            });
        };

        this.addGlowEffect = (sprite, duration = 100) => {
            sprite.setAlpha(0).setVisible(true);
            this.tweens.add({
                targets: sprite,
                alpha: 1,
                duration: duration,
                onComplete: () => {
                    sprite.setTint(0xffff00);
                }
            });
        };

        this.removeGlowEffect = (sprite, duration = 100) => {
            this.tweens.add({
                targets: sprite,
                alpha: 1,
                duration: duration,
                onStart: () => {
                    sprite.clearTint();
                }
            });
        };

        this.stopCountdown = () => {
            if (this.countdown) {
                this.countdown.triggerFinishNow();
            }
        };

        // Stub callbacks
        this.usePepperSpray = () => console.log('usePepperSpray() triggered');
        this.hideInCloset = () => console.log('hideInCloset() triggered');
        this.useLamp = () => console.log('useLamp() triggered');
        this.noMoreChoices = () => console.log('noMoreChoices() triggered');

        // ---------------------------
        // 4. EVENT: Page Load
        // ---------------------------
        this.initPageLoadEvents();
    }

    initPageLoadEvents() {
        // 1. Banner tween in quickly, then bob, then remove
        this.banner.setScale(0).setVisible(true);
        this.tweens.add({
            targets: this.banner,
            scale: 1.0,
            duration: 100,
            ease: 'Power2',
            onComplete: () => {
                // Bob up/down for 2s
                this.bannerBobTween = this.createBobTween(this.banner, 5, 1.0, 500);
                this.time.delayedCall(2000, () => {
                    this.stopBobTween(this.bannerBobTween, this.banner);
                    this.tweens.add({
                        targets: this.banner,
                        scale: 0,
                        duration: 500,
                        ease: 'Power2',
                        onComplete: () => {
                            this.banner.setVisible(false);
                        }
                    });
                });
            }
        });

        // 2. Show and animate countdown after ~3.25s
        this.time.delayedCall(3250, () => {
            this.countdown = new RadialCountdown(this, 960, 540, {
                duration: 10000,
                outerRadius: 90,
                margin: 10,
                outlineWidth: 12,
                fontSize: '86px',
                onZero: () => {
                    slideTransition(this, 'FailureScene', {
                        direction: 'right',
                        duration: 400
                    });
                }
            });
            this.add.existing(this.countdown);

            // Start from scale=0
            this.countdown.setScale(0);

            // Tween #1: scale 0 -> 2 in center
            this.tweens.add({
                targets: this.countdown,
                scale: 2,
                duration: 500,
                ease: 'Power2',
                onComplete: () => {
                    // Tween #2: move to corner & scale to 1
                    this.tweens.add({
                        targets: this.countdown,
                        x: 1715,
                        y: 160,
                        scale: 1,
                        duration: 500,
                        ease: 'Power2',
                        onComplete: () => {
                            this.countdown.startCountdown();

                            // Show nightstand
                            this.nightstand.setVisible(true);
                            this.enableTappable(this.nightstand, this.onNightstandTapped.bind(this));

                            // Scale in drawer tooltip from 0 -> 0.8, then bob
                            this.drawerTooltip.setScale(0).setVisible(true);
                            this.tweens.add({
                                targets: this.drawerTooltip,
                                scale: 0.8,
                                ease: 'Power2',
                                duration: 250,
                                onComplete: () => {
                                    this.drawerTooltipBob = this.createBobTween(
                                        this.drawerTooltip,
                                        10,
                                        1.0,
                                        600
                                    );
                                }
                            });
                        }
                    });
                }
            });
        });
    }

    // -------------------------------------------
    // EVENT: nightstand_tapped
    // -------------------------------------------
    onNightstandTapped() {
        // Hide the drawer tooltip
        this.stopBobTween(this.drawerTooltipBob, this.drawerTooltip);
        this.drawerTooltip.setVisible(false);

        this.disableTappable(this.nightstand);

        // Show the drawer + quick tint
        this.drawer.setVisible(true).setAlpha(0);
        this.tweens.add({
            targets: this.drawer,
            alpha: 1,
            duration: 100,
            onComplete: () => {
                this.drawer.setTint(0xffff00);
            }
        });

        // Scale in pepper spray group
        this.scaleInGroup(this.pepperSprayGroup, 250);
        this.initPepperSprayButtonEvents();
    }

    initPepperSprayButtonEvents() {
        this.useButton.removeAllListeners('pointerdown');
        this.enableTappable(this.useButton, () => this.onUsePepperSpray());

        this.discardButton.removeAllListeners('pointerdown');
        this.enableTappable(this.discardButton, () => this.onDiscardPepperSpray());
    }

    onUsePepperSpray() {
        this.growOnClick(this.useButton, () => {
            this.disableTappable(this.useButton);
            this.disableTappable(this.discardButton);

            this.scaleOutGroup(this.pepperSprayGroup, 100);
            this.stopCountdown();
            this.usePepperSpray();
        });
        slideTransition(this, 'PepperSprayFailureScene', {
            direction: 'down',
            duration: 400
        });
    }

    onDiscardPepperSpray() {
        this.growOnClick(this.discardButton, () => {
            this.disableTappable(this.useButton);
            this.disableTappable(this.discardButton);

            // Hide pepper spray group
            this.scaleOutGroup(this.pepperSprayGroup, 100);

            // Show closet door
            this.closetDoor.setVisible(true);
            this.removeGlowEffect(this.drawer);

            this.enableTappable(this.closetDoor, this.onClosetDoorTapped.bind(this));

            // Scale in + bob the CLOSET tooltip (NOT the drawer!)
            this.closetTooltip.setScale(0).setVisible(true);
            this.tweens.add({
                targets: this.closetTooltip,
                scale: 1.57,
                ease: 'Power2',
                duration: 250,
                onComplete: () => {
                    this.closetTooltipBob = this.createBobTween(
                        this.closetTooltip,
                        5,
                        1.05,
                        600
                    );
                }
            });
        });
    }

    // -------------------------------------------
    // EVENT: closet_door_tapped
    // -------------------------------------------
    onClosetDoorTapped() {
        // Stop closet tooltip bob, hide it
        this.stopBobTween(this.closetTooltipBob, this.closetTooltip);
        this.closetTooltip.setVisible(false);

        // Closet door not tappable anymore
        this.disableTappable(this.closetDoor);
        this.closetDoor.setTint(0xffff00);

        // Relocate + re-scale the buttons BEFORE scaling in closet group
        this.useButton.setPosition(743, 725).setScale(0.80);
        this.discardButton.setPosition(1002, 725).setScale(0.80);

        // Now scale in the closet group with new button positions
        this.scaleInGroup(this.closetGroup, 250);
        this.initClosetButtonEvents();
    }

    initClosetButtonEvents() {
        this.useButton.removeAllListeners('pointerdown');
        this.enableTappable(this.useButton, () => this.onUseCloset());

        this.discardButton.removeAllListeners('pointerdown');
        this.enableTappable(this.discardButton, () => this.onDiscardCloset());
    }

    onUseCloset() {
        this.growOnClick(this.useButton, () => {
            this.disableTappable(this.useButton);
            this.disableTappable(this.discardButton);

            this.scaleOutGroup(this.closetGroup, 100);
            this.stopCountdown();
            this.hideInCloset();
        });
        slideTransition(this, 'ClosetFailureScene', {
            direction: 'down',
            duration: 400
        });
    }

    onDiscardCloset() {
        this.growOnClick(this.discardButton, () => {
            this.disableTappable(this.useButton);
            this.disableTappable(this.discardButton);

            this.scaleOutGroup(this.closetGroup, 100);

            this.lamp.setVisible(true);
            this.removeGlowEffect(this.closetDoor);

            this.enableTappable(this.lamp, this.onLampTapped.bind(this));

            // Scale in + bob the lamp tooltip
            this.lampTooltip.setScale(0).setVisible(true);
            this.tweens.add({
                targets: this.lampTooltip,
                scale: 1.0, // or whatever final scale you want
                ease: 'Power2',
                duration: 200,
                onComplete: () => {
                    this.lampTooltipBob = this.createBobTween(
                        this.lampTooltip,
                        5,
                        1.05,
                        600
                    );
                }
            });
        });
    }

    // -------------------------------------------
    // EVENT: lamp_tapped
    // -------------------------------------------
    onLampTapped() {
        this.stopBobTween(this.lampTooltipBob, this.lampTooltip);
        this.lampTooltip.setVisible(false);

        this.disableTappable(this.lamp);
        this.lamp.setTint(0xffff00);

        // New positions + scale for use/discard
        this.useButton.setPosition(1100, 888).setScale(0.80);
        // this.discardButton.setPosition(1223, 888).setScale(0.80);

        this.scaleInGroup(this.lampGroup, 250);
        this.initLampButtonEvents();
    }

    initLampButtonEvents() {
        this.useButton.removeAllListeners('pointerdown');
        this.enableTappable(this.useButton, () => this.onUseLamp());

        this.discardButton.removeAllListeners('pointerdown');
        this.enableTappable(this.discardButton, () => this.onDiscardLamp());
    }

    onUseLamp() {
        this.growOnClick(this.useButton, () => {
            this.disableTappable(this.useButton);
            this.disableTappable(this.discardButton);

            this.scaleOutGroup(this.lampGroup, 100);
            this.stopCountdown();
            this.useLamp();
        });
        
        slideTransition(this, 'LampFailureScene', {
            direction: 'right',
            duration: 400
        });
    }

    onDiscardLamp() {
        this.growOnClick(this.discardButton, () => {
            this.disableTappable(this.useButton);
            this.disableTappable(this.discardButton);

            this.scaleOutGroup(this.lampGroup, 100);
            this.stopCountdown();
            this.noMoreChoices();
        });

        slideTransition(this, 'LampFailureScene', {
            direction: 'right',
            duration: 400
        });
    }
}
