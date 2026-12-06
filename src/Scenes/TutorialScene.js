import logicaDialogos from "../Game_Objects/DialogosLogica.js";
import Dialogos from "../Game_Objects/Dialogos.js";
import NormalBall from '../Game_Objects/Auras/BolaNormal.js';
import PinManager from '../Game_Objects/PinManager.js';

export default class Tutorial extends Phaser.Scene {
    constructor() {
        super({ key: "TutorialScene" });
        this.ball;
        this.primDialogo = true;
        this.segDialogo = true;
    }

    create() {
        const fondo = this.add.sprite(0, 0, "fondoNormal", 0).setOrigin(0, 0);
        this.add.image(0, 300, "suelo_pista").setOrigin(0, 0);

        const petra = this.add.sprite(this.scale.width - 150, this.scale.height/2 - 100, "petra");
        petra.setScale(3);
        petra.play("petra_idle");

        this.dialogo = new logicaDialogos(this);
        //esta función pilla el momento en el cual diálogo emite "fin"
        this.dialogo.on("fin", () => {

            if (!this.primDialogo && !this.segDialogo){         //tercer dialogo
                const destinoY = petra.y + 100;
                console.log("tercer dialogo terminado");
                this.time.delayedCall(1000, () => {
                    const tweenCaida = this.tweens.add({
                        targets: petra,
                        alpha: 0,
                        y: destinoY,
                        duration: 500,
                        ease: "Power2"
                    });
                    tweenCaida.on("complete", () =>{
                        //la cámara se oscurece y pasa a la siguiente escena
                        this.cameras.main.fadeOut(1000, 0, 0, 0);
                        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
                        this.registry.get("gameManager").markTutorial();
                        this.scene.start("FinalScene");
                        });
                    });
                });
            }

            if (!this.primDialogo && this.segDialogo) {         //segundo dialogo
                fondo.setFrame(1);
                console.log("segundo dialogo terminado");
                this.time.delayedCall(2500, () =>{
                    this.dialogo.iniciar(Dialogos.tutorialIntro3);
                });
                this.segDialogo = false;
            }

            if (this.primDialogo) {
                this.createNewBall();                           //primer dialogo
                this.primDialogo = false;
            }
        });

        this.dialogo.iniciar(Dialogos.tutorialIntro1);

        this.input.on("pointerdown", () => this.dialogo.avanzar());
        this.input.keyboard.on("keydown-SPACE", () => this.dialogo.avanzar());

        //elementos jugables del nivel
        this.wallUp = this.add.rectangle(this.scale.width/2, 300, this.scale.width, 30, 0x1a0000);
        this.physics.add.existing(this.wallUp, true);
        this.wallDown = this.add.rectangle(this.scale.width/2, 580, this.scale.width, 30, 0x1a0000);
        this.physics.add.existing(this.wallDown, true);
        
        this.zona = this.add.zone(400, 440, 20, 250);
        this.physics.add.existing(this.zona, true);
        
        this.pManager = new PinManager(this, 650, 450, 40, this.player, "Pin_Sprite");
    }

    update(time, delta) {
        if (this.ball) {
            this.ball.update(time, delta);
        }
    }

    createNewBall() {
        this.ball = new NormalBall(this, 100, 450, "Ball" ,1 , 50, 2, 100);
        this.ball.setDepth(5);

        this.enZona = false;
        this.physics.add.overlap(this.ball, this.zona, this.entrarZona, null, this);

        this.ballColliders = [];
        this.ballColliders.push(
            this.physics.add.collider(this.ball, this.wallUp),
            this.physics.add.collider(this.ball, this.wallDown),
        );
    }

    entrarZona() {
        if (this.enZona) return;
        this.enZona = true;
        this.ball.spinSpeed = 0.02;
        this.ball.friction = 0;

        this.tweenTiempo = this.tweens.add({
            targets: this.physics.world,
            timeScale: 1000,
            duration: 3000,
            ease: "Power2"
        });

        this.dialogo.iniciar(Dialogos.tutorialIntro2)
    }
}
