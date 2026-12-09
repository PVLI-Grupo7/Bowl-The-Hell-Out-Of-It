import { DiablilloPetreo, CuboLava,DiabloMarchito,DiabloLaura } from "../Game_Objects/Enemigos.js";
import Player from '../Game_Objects/Player.js';
import BowlingBall from '../Game_Objects/BowlingBall.js';
import PinManager from '../Game_Objects/PinManager.js';
import Inventario from '../Game_Objects/inventario.js';
import Wall from "../Game_Objects/Wall.js"; 
import ScoreBoard from "../Game_Objects/ScoreBoard.js";
//Todas las Bolas{
import CodiciaBall from '../Game_Objects/Auras/BolaCodiciosa.js';
import EnvidiaBall from '../Game_Objects/Auras/BolaEnvidiosa.js';
import GulaBall from '../Game_Objects/Auras/BolaGulosa.js';
import IraBall from '../Game_Objects/Auras/BolaIrascible.js';
import LujuriaBall from '../Game_Objects/Auras/BolaLujuriosa.js';
import NormalBall from '../Game_Objects/Auras/BolaNormal.js';
import PerezaBall from '../Game_Objects/Auras/BolaPerezosa.js';
import SoberviaBall from '../Game_Objects/Auras/BolaSoberbia.js';
//}
//Extras para las Bolas
import RastroLujuria from '../Game_Objects/Auras/RastroBolaLujuriosa.js';

export default class EscenaBatalla extends Phaser.Scene {
    constructor() {
        super({ key: "Trial_Scene_Adan" });
    }

    create() {

        this.ScoreDisplay = new ScoreBoard(this,280,70);
        //vemos si hay inventario
        if (!this.registry.has("inventario")) {
            this.registry.set("inventario", new Inventario());
        }
        this.inventario = this.registry.get("inventario");

        //instanciamos a petra arriba a la izquierda
        if (!this.registry.has("player")){
            this.registry.set("player", new Player(this, 100, 100, "petra", this.inventario, 
            (score, acumulador=0) => {
                this.actualizarPuntuacion(score, acumulador)
                }
            ))
        }
        this.player = this.registry.get("player");
        this.player.x = 100;
        this.player.y = 100;
        this.player.setScale(3);





        
        //Variable encargada de controlar cuando resetear los pines
        this.trows = 0;

        //Variable que recuerda cual fue el tipo de la ultima bola tirada;
        this.lastBall = null;

        //Variable donde guardamos los segementos del rastro producido por instancias de la bola Lujuriosa
        this.rastroList = [];




        this.textoVida = this.add.text(this.scale.width - 300, 10, "Vida enemigo 1: 60", {
            font: "30px Arial",
            color: "rgb(231, 231, 231)"});

        // pista, obstáculos, pin manager y logica bola (de escena adan, hasta la linea 151)
        this.box = {};
        this.box.wallUp = new Wall(this, this.scale.width/2, 300, "Wall_Prototype", this.scale.width, 30);
        this.box.wallDown = new Wall(this, this.scale.width/2, 580, "Wall_Prototype", this.scale.width, 30);
        this.box.wallLeft = new Wall(this, 20, 440, "Wall_Prototype", 30, this.scale.height/2);


        
        this.pManager = new PinManager(this, 650, 450, 40, this.player, "Pin_Sprite");

        //Variables que recuerdan cuantos pines hay y cuantos pines habia de pie en la ultima tirada
        this.pinAmount = this.pManager.pinquantity();
        this.pinsUpLastTurn = this.pinAmount;

        //Añadimos colisiones
        for(let c = 0; c < this.pManager.pins.length; c++){

            this.physics.add.collider(this.pManager.pins[c], this.box.wallUp);
            this.physics.add.collider(this.pManager.pins[c], this.box.wallDown);
            this.physics.add.collider(this.pManager.pins[c], this.box.wallLeft);
        }
        //Para que colisionen entre ellos
        this.physics.add.overlap(this.pManager.pins, this.pManager.pins, (a, b) => {
            a.launch(b.body.velocity, b.body.center)
            b.launch(a.body.velocity, a.body.center);
        });



        // añadimos controles
        this.teclaEscape = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        this.teclaEscape.on("down", () => {
            if (this.scene.isActive("menuPausa")) return;
            this.scene.launch("menuPausa", {previousScene: this.scene.key});
            this.scene.bringToTop("menuPausa");
            this.scene.pause();
        });

        this.input.keyboard.on("keydown-R", this.resetBall, this);

        // control del daño en tiempo real
        this.danoProcesado = 0;

        this.obstaculosActivos = [];

        const diablillo = new DiablilloPetreo(this, this.scale.width - 330, 130);
        diablillo.invocaObstaculo(300, 430, 500, 430); // x e y de la primera roca - x e y de la segunda roca


        this.createNewBall(); // instanciamos bola
    }

    update(time, delta) {
        if (!this.ball) this.createNewBall();
        
        this.ball.update(time, delta);

        
        if(this.ball.body.left > this.scale.width || (this.ball.hasAlreadyBeenThrown && (this.ball.body.velocity.x == 0 && this.ball.body.velocity.y == 0))) {
            
            if (this.ball.hasAlreadyBeenThrown) {
                this.finalizarTurno();
            }
            this.killBall();
        }
    }

    //logica bola
    createNewBall() {
        //this.ball = new NormalBall(this, 100, 450, "Ball" ,Phaser.Math.Between(0, 15) , 50, 2, 100);
        //this.ball = new CodiciaBall(this, 100, 450, "Ball" ,Phaser.Math.Between(0, 15) , 50, 2, 100);
        //this.ball = new IraBall(this, 100, 450, "Ball" ,Phaser.Math.Between(0, 15) , 50, 2, 100);
        //this.ball = new LujuriaBall(this, 100, 450, "Ball" ,Phaser.Math.Between(0, 15) , 50, (position, multiplier) => this.crearRastroBolaLujuria(position, multiplier));
        this.ball = new PerezaBall(this, 100, 450, "Ball" ,Phaser.Math.Between(0, 15) , 50, 8);
        //this.ball = new GulaBall(this, 100, 450, "Ball" ,Phaser.Math.Between(0, 15) , 50, 1);

        this.lastBall = this.ball.constructor;

        this.ballColliders = [];
        this.ballColliders.push(
            this.physics.add.collider(this.ball, this.box.wallUp),
            this.physics.add.collider(this.ball, this.box.wallDown),
            this.physics.add.collider(this.ball, this.box.wallLeft),
        );

        this.obstacleColliders = [];
        for (const obs of this.obstaculosActivos) 
        {
            if(this.ball instanceof PerezaBall) this.obstacleColliders.push(this.physics.add.overlap(this.ball, obs, (ball,obstacle) =>{ball.startGhost()}));
            else if (this.ball instanceof IraBall) this.obstacleColliders.push(this.physics.add.collider(this.ball, obs, (ball,obstacle) =>{ball.detonate()}));
            else this.obstacleColliders.push(this.physics.add.collider(this.ball, obs));
        }


        for(let c = 0; c < this.pManager.pins.length; c++){
            this.ballColliders.push(
                this.physics.add.overlap(this.ball, this.pManager.pins[c], (ball, pin) => {
                    if (this.ball instanceof IraBall) this.ball.detonate(this.pManager.pins[c]);
                    else if (pin.launch(ball.body.velocity, ball.body.center))ball.body.velocity.scale(0.8);
                })
            );
        }

        for(let c = 0; c < this.rastroList.length; c++){
            this.ballColliders.push(
                this.physics.add.overlap(this.ball, this.rastroList[c], (ball,puddle) => {
                    if (!ball.hasAlreadyBeenThrown) return;

                    if(puddle.lastBallBoosted == this.trows) return;
                    else{
                        puddle.lastBallBoosted = this.trows;
                        ball.speedUp(1.1);
                        console.debug("Tratando de bustear esta bola");
                    }
                })
            );
        }
    }

    killBall() {
        if (this.ball) {
            this.ball.body.enable = false;
            this.ballColliders.forEach(collider => collider.destroy());
            this.ballColliders = [];
            this.ball.destroy();
            this.ball = null;
        }
    }

    resetBall(){
        if(!this.ball) return;

        if(this.ball.hasAlreadyBeenThrown) {
            this.finalizarTurno(); 
            this.killBall();
        }
        else {
            this.killBall();
        }
    }

    // sistema de combate
    hacerDanoAlEnemigo(cantidad) {
        let enemigoVivo = this.equipoEnemigos.find(e => e && e.active);
        
        if (enemigoVivo) 
        {
            if (enemigoVivo instanceof CuboLava || enemigoVivo instanceof DiabloMarchito) 
            {
                enemigoVivo.recibirDano(cantidad, this.inventario);
            } 
            else 
            {
                enemigoVivo.recibirDano(cantidad);
                if (enemigoVivo.puntosVida <= 0) this.inventario.modifySulfur(1);
            }
            
            if(enemigoVivo.active){
                this.textoVida.setText("Vida enemigo 1: " + enemigoVivo.puntosVida);
            } else {
                this.textoVida.setText("enemigo derrotado");
            }
        }
    }

    finalizarTurno() {
        this.player.bolasLanzadas(); 
        this.danoProcesado = 0; // Se resetea para el próximo tiro

        // if (this.allPinsDown()) {
        //     this.pManager.resetPins(); 
        // }

        this.updateTrows();
    }

    allPinsDown() {
        return this.pManager.pins.every(pin => pin.hasBeenLaunched);
    }

    updateTrows(){

        this.time.delayedCall(500, () => {

            const checkScore = (previousScore = 0, previousPins = 0) => {

                const result = this.pManager.checkScoreDownPins(
                    previousScore,
                    previousPins
                );

                // Si quedan efectos pendientes, volvemos a comprobar
                if (result.needsAnotherCheck) {

                    this.time.delayedCall(100, () => {
                        checkScore(
                            result.score,
                            result.pinsTrowThisTurn
                        );
                    });

                    return;
                }

                // Ya han terminado todos los efectos especiales
                const CurrentDownPins = this.pManager.checkDownPins();

                const pinsTrownThisLaunch =
                    CurrentDownPins - (this.pinAmount - this.pinsUpLastTurn);

                if (this.lastBall === EnvidiaBall) {
                    this.hacerDanoAlEnemigo(
                        Math.ceil(pinsTrownThisLaunch / 2)
                    );
                }

                if (this.trows % 2 == 0) {

                    if (CurrentDownPins == this.pinAmount) {
                        this.trows += 2;
                        this.pManager.resetPins();
                        this.pinsUpLastTurn = this.pinAmount;

                        this.ScoreDisplay.NewSet(result.score, true);
                    }
                    else {
                        this.trows++;
                        this.pinsUpLastTurn = this.pinAmount - CurrentDownPins;

                        this.ScoreDisplay.NewSet(result.score, false);
                    }

                }
                else {
                    this.trows++;
                    this.pManager.resetPins();
                    this.pinsUpLastTurn = this.pinAmount;

                    this.ScoreDisplay.AddScoreToExistinSet(
                        result.score,
                        CurrentDownPins == this.pinAmount
                    );
                }
            };

            // Primera comprobación
            checkScore();
        });
    }

    actualizarPuntuacion(score, acumulador){ 
        // this.textScore.setText("Puntos: " + score)

        // const destX = 380;
        // const destY = 30;
        // const puntosGanados = this.add.text(destX, destY + 40, "+" + acumulador, { font: "34px Arial", fill: "#dbd3d3" });
        // puntosGanados.setOrigin(0, 0);
        // puntosGanados.setScrollFactor(0,0);

        // this.tweens.add({
        //     targets: puntosGanados,
        //     y: destY,
        //     alpha: 0,
        //     duration: 1400,
        //     ease: "Power2"
        // });
    }

    crearRastroBolaLujuria(position, size){
        this.rastroList.push(new RastroLujuria(this,position.x,position.y,"ImageRastroLujuria",size,this.trows));
        this.physics.add.overlap(this.rastroList[this.rastroList.length-1],this.ball, (puddle,ball) => {
            if (!ball.hasAlreadyBeenThrown) return;

            if(puddle.lastBallBoosted == this.trows) return;
            else{
                puddle.lastBallBoosted = this.trows;
                ball.speedUp(1.5);
                console.debug("Tratando de bustear esta bola");
            }
        })
    }

    //Metodo creado para facilitar a la bola fantasma recuperar sus colisiones
    reasignarColisionesObtaculosBola(){
        this.obstacleColliders.forEach(collider => collider.destroy());
        this.obstacleColliders = [];
        for (const obs of this.obstaculosActivos) 
        {
            this.ballColliders.push(this.physics.add.collider(this.ball, obs));
        }
    }
}