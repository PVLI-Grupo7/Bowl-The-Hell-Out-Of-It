import { DiablilloPetreo, CuboLava,DiabloMarchito,EspirituFuego,DiabloLaura } from "../Game_Objects/Enemigos.js";
import Player from '../Game_Objects/Player.js';
import BowlingBall from '../Game_Objects/BowlingBall.js';
import PinManager from '../Game_Objects/PinManager.js';
import Inventario from '../Game_Objects/inventario.js';
import Wall from "../Game_Objects/Wall.js"; 
import ScoreBoard from "../Game_Objects/ScoreBoard.js";
import Levels from "../Game_Objects/Levels.js";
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

export default class FinalScene extends Phaser.Scene {
    constructor() {
        super({ key: "FinalScene" });
    }

    create() {

        this.ScoreDisplay = new ScoreBoard(this,280,70);
        //vemos si hay inventario
        if (!this.registry.has("inventario")) {
            this.registry.set("inventario", new Inventario());
        }
        this.inventario = this.registry.get("inventario");

        const personaje = this.registry.get("gameManager").pj;
        this.player = new Player(this, 100, 100, personaje, this.inventario, 
            (score, acumulador = 0) => this.actualizarPuntuacion(score, acumulador));

        this.player.setScale(3);
        
        //Variable encargada de controlar cuando resetear los pines
        this.trows = 0;

        //Variable que recuerda cual fue el tipo de la ultima bola tirada;
        this.lastBall = null;

        //Variable donde guardamos los segementos del rastro producido por instancias de la bola Lujuriosa
        this.rastroList = [];

        this.lvlData = Levels[this.registry.get("level")];
        this.metaScore = this.lvlData.score;
        //Para saber si ha pasado el nivel
        this.firstTime = true;

        this.textoVida = this.add.text(this.scale.width - 300, 10, "Vida enemigo 1: " + this.metaScore, {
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

        this.obstaculosActivos = [];

        const diablillo = new DiablilloPetreo(this, this.scale.width - 330, 130);
        diablillo.invocaObstaculo(300, 430, 500, 430); // x e y de la primera roca - x e y de la segunda roca

        const diabloLaura = new DiabloLaura(this, this.scale.width - 180, 130);
        diabloLaura.invocaObstaculo(400, 460); // Revisar


        this.createNewBall(); // instanciamos bola
    }

    update(time, delta) {
        if (!this.ball) this.createNewBall();
        
        this.ball.update(time, delta);

        
        if(this.ball.body.left > this.scale.width || (this.ball.hasAlreadyBeenTrown && (this.ball.body.velocity.x == 0 && this.ball.body.velocity.y == 0))) {
            
            if (this.ball.hasAlreadyBeenTrown) {
                this.finalizarTurno();
            }
            this.killBall();
        }
    }

    //logica bola
    createNewBall() {
        //this.ball = new NormalBall(this, 100, 450, "Ball" ,Phaser.Math.Between(0, 15) , 50, 2, 100);
        //this.ball = new CodiciaBall(this, 100, 450, "Ball" ,Phaser.Math.Between(0, 15) , 50, 2, 100);
        //this.ball = new GulaBall(this, 100, 450, "Ball" ,Phaser.Math.Between(0, 15) , 50, 2, 100);
        //this.ball = new IraBall(this, 100, 450, "Ball" ,Phaser.Math.Between(0, 15) , 50, 2, 100);
        //this.ball = new GulaBall(this, 100, 450, "Ball" ,Phaser.Math.Between(0, 15) , 50, (position, multiplier) => this.crearRastroBolaLujuria(position, multiplier));
        this.ball = new PerezaBall(this, 100, 450, "Ball" ,Phaser.Math.Between(0, 15) , 50, 2, 100);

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
                    if (!ball.hasAlreadyBeenTrown) return;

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

        if(this.ball.hasAlreadyBeenTrown) {
            this.finalizarTurno(); 
            this.killBall();
        }
        else {
            this.killBall();
        }
    }

    finalizarTurno() {
        this.player.bolasLanzadas(); 

        this.updateTrows();
    }

    updateTrows(){

        this.time.delayedCall(500, ()=>{

            let CurrentDownPins = this.pManager.checkDownPins();
            let pinsTrownThisLaunch = CurrentDownPins - (this.pinAmount - this.pinsUpLastTurn);

            if(this.lastBall === EnvidiaBall){
                //this.player.addToAcumulador(pinsTrownThisLaunch);
            }

            if (this.trows % 2 == 0){
 
                if (CurrentDownPins == this.pinAmount){
                    this.trows = this.trows + 2;
                    this.pManager.resetPins();
                    this.pinsUpLastTurn = this.pinAmount;
                }
                else {
                    this.trows++;
                    this.pinsUpLastTurn = this.pinAmount - CurrentDownPins;
                }
                this.ScoreDisplay.NewSet(pinsTrownThisLaunch);
            } 
            else {
                this.trows++;
                this.pManager.resetPins();
                this.pinsUpLastTurn = this.pinAmount;
                this.ScoreDisplay.AddScoreToExistinSet(pinsTrownThisLaunch);
            }
            console.debug("Pines tirados = ", pinsTrownThisLaunch);
        })       
    }

    actualizarPuntuacion(score, acumulador){ 
        
        const rest = Math.max(0, this.metaScore - this.player.score);
        this.textoVida.setText("Vida enemigo 1: " + rest);
        if (rest === 0) this.textoVida.setColor("#4ade80");

        if(!this.firstTime) return;

        if(score >= this.metaScore){
            console.log("Nivel sueprado");
            this.firstTime = false;
        }
    }

    crearRastroBolaLujuria(position, size){
        this.rastroList.push(new RastroLujuria(this,position.x,position.y,"ImageRastroLujuria",size,this.trows));
        this.physics.add.overlap(this.rastroList[this.rastroList.length-1],this.ball, (puddle,ball) => {
            if (!ball.hasAlreadyBeenTrown) return;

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