import { DiablilloPetreo, CuboLava,DiabloMarchito,EspirituFuego,DiabloLaura } from "../Game_Objects/Enemigos.js";
import Player from '../Game_Objects/Player.js';
import BowlingBall from '../Game_Objects/BowlingBall.js';
import PinManager from '../Game_Objects/PinManager.js';
import Inventario from '../Game_Objects/inventario.js';
import Wall from "../Game_Objects/Wall.js"; 
import ScoreBoard from "../Game_Objects/ScoreBoard.js";
import Levels, {Pistas} from "../Game_Objects/Levels.js";
import { Roca, Magma} from "../Game_Objects/Obstaculos.js";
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
        //imagen de fondo del nivel
        this.add.image(0, 0, "fondoNivel").setOrigin(0, 0);
        this.gM = this.registry.get("gameManager");

        //vemos si hay inventario
        if (!this.registry.has("inventario")) {
            this.registry.set("inventario", new Inventario());
        }
        this.inventario = this.registry.get("inventario");
        
        const personaje = this.gM.pj;
        this.player = new Player(this, 100, 100, personaje, this.inventario, 
            (score, acumulador = 0) => this.updateScore());   
        this.player.setScale(3);
            
        this.ScoreDisplay = new ScoreBoard(this,280,70);
        //Variable encargada de controlar cuando resetear los pines
        this.throws = 0;
        this.resolviendo = false;
        //Para detectar si es la primera bola del tur   no
        this.firstBall = true;
        //Variable que recuerda cual fue el tipo de la ultima bola tirada;
        this.lastBall = null;

        //Variable donde guardamos los segementos del rastro producido por instancias de la bola Lujuriosa
        this.rastroList = [];

        this.level = Levels;
        this.lvlData = this.level[this.registry.get("level")];
        this.metaScore = this.lvlData.score;
        this.ballsLeft = this.lvlData.lives;

            
        //Si el nivel tiene fases(solo el nivel del boss)
        this.fases = this.lvlData.fases || null;
        this.faseActual = 0;
        if(this.fases){
            this.metaScore = this.fases[0].score;
            this.ballsLeft = this.fases[0].lives;
        }

        //Para saber si ha pasado el nivel
        this.firstTime = true;

        const textoInicial = this.fases 
            ? "Vida Jefe: " + this.metaScore 
            : "Objetivo Puntos: 0 / " + this.metaScore;

        this.textObjetivo = this.add.text(this.scale.width - 330, 10, textoInicial, {
            font: "30px Arial",
            color: "rgb(231, 231, 231)"
        });

        /*
        this.textEnemiesHealth = this.add.text(this.scale.width - 300, 10, "Vida enemigo 1: " + this.metaScore, {
            font: "30px Arial",
            color: "rgb(231, 231, 231)"});*/
        
        this.textBalls = this.add.text(this.scale.width/ 2 - 210, 170, "Bolas: " + this.ballsLeft, {
            font: "30px Arial",
            color: "rgb(231, 231, 231)"});
        
        // pista, obstáculos, pin manager y logica bola (de escena adan, hasta la linea 151)
        this.createNewPista("normal");
        this.pManager = new PinManager(this, 650, 450, 40, this.player, "Pin_Sprite");

        //Variables que recuerdan cuantos pines hay y cuantos pines habia de pie en la ultima tirada
        this.pinAmount = this.pManager.pinquantity();
        this.pinsUpLastTurn = this.pinAmount;

        //Añadimos colisiones
        this.pinWallColliders = [];
        for (const pared of this.walls) {
            this.pinWallColliders.push(this.physics.add.collider(this.pManager.pins, pared));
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
        
        // Reduccion Piedras Goliath - Si no es goliath siguen igual
        const reduccion = this.gM.getPasiva("reduccionPiedras");

        if (this.lvlData.enemigos) 
        {
            for (let i = 0; i < this.lvlData.enemigos.length; i++) {
            const datos = this.lvlData.enemigos[i];

            // calculamos su posición arriba a la derecha para que no se tapen entre ellos
            const posX = this.scale.width - 100 - (i * 110);
            const posY = 130;

        if (datos.tipo === "DiablilloPetreo") {
            const diablillo = new DiablilloPetreo(this, posX, posY);

            if (datos.obstaculo) {
                const x1 = datos.obstaculo[0];
                const y1 = datos.obstaculo[1];
                const x2 = datos.obstaculo[2];
                const y2 = datos.obstaculo[3];
                const radioBase = datos.obstaculo[4] || 15;

                diablillo.invocaObstaculo(x1, y1, x2, y2, radioBase * (1 - reduccion));
            }
        }
        else if (datos.tipo === "CuboLava") {
            const cubo = new CuboLava(this, posX, posY);

            if (datos.obstaculo) {
                cubo.invocaObstaculo(datos.obstaculo[0], datos.obstaculo[1]);
            }
        }
        else if (datos.tipo === "DiabloMarchito") {
            const marchito = new DiabloMarchito(this, posX, posY);

            if (datos.obstaculo) {
                marchito.invocaObstaculo(datos.obstaculo[0], datos.obstaculo[1]);
            }
        }
        else if (datos.tipo === "DiabloLaura") {
            const laura = new DiabloLaura(this, posX, posY);

            if (datos.obstaculo) {
                laura.invocaObstaculo(datos.obstaculo[0], datos.obstaculo[1]);
            }
        }
        else if (datos.tipo === "EspirituFuego") {
            new EspirituFuego(this, posX, posY);
        }
    }
}

        //Para saber que clase es la primera bola, y asi llamar a su constructor
        this.ballsClasses = { NormalBall, GulaBall, CodiciaBall, IraBall };
        this.createNewBall(); // instanciamos bola
    }

    update(time, delta) {
        if (!this.ball){
            if(!this.resolviendo && this.firstTime)  
                this.createNewBall();
            return;
        }
        
        this.ball.update(time, delta);

        
        if(this.ball.body.left > this.scale.width || (this.ball.hasAlreadyBeenThrown && (this.ball.body.velocity.x == 0 && this.ball.body.velocity.y == 0))) {
            
            if (this.ball.hasAlreadyBeenThrown) {
                this.endTurn();
            }
            this.killBall();
        }
    }

    //Creacion de la pista
    createNewPista(name){
        this.walls = [];
        for(const p of Pistas[name](this.scale.width, this.scale.height)){
            if (p.y1 === p.y2 || p.x1 === p.x2) this.crearParedRecta(p);
            else this.crearParedDiagonal(p);
        }
    }

    crearParedRecta(p){
        const x = (p.x1 + p.x2) / 2;
        const y = (p.y1 + p.y2) / 2;
        const w = Math.max(Math.abs(p.x2 - p.x1), 30);
        const h = Math.max(Math.abs(p.y2 - p.y1), 30);
        this.walls.push(new Wall(this, x, y, "Wall_Prototype", w, h));
    }

    // la dieagonal es una fila de circulos estaticos pegados
    crearParedDiagonal(p){
        const radio = 15;
        const dist = Phaser.Math.Distance.Between(p.x1, p.y1, p.x2, p.y2);
        const n = Math.ceil(dist / radio);

        for (let i = 0; i <= n; i++) {
            const x = Phaser.Math.Linear(p.x1, p.x2, i / n);
            const y = Phaser.Math.Linear(p.y1, p.y2, i / n);

            const circulo = this.add.circle(x, y, radio, 0x883311);
            this.physics.add.existing(circulo, true);  
            this.walls.push(circulo);
        }
    }

    //Para destruir la anterior y construir la nueva
    changePista(name){

        for (const pared of this.walls)
            pared.destroy();

        this.createNewPista(name);
    }

    //logica bola
    createNewBall() {
        //Elegimos la clase de la bola, depende del personaje
        let BallClass;
        if(this.firstBall){
            this.firstBall = false;
            BallClass = this.ballsClasses[this.gM.getBolaInicial()]
        }
        else BallClass = NormalBall;

        this.ball = new BallClass(this, 100, 450, "Ball", Phaser.Math.Between(0,15), 50, 2, 100);
        this.lastBall = this.ball.constructor;

        this.ballColliders = [];
        for (const pared of this.walls) {
            this.ballColliders.push(this.physics.add.collider(this.ball, pared));
        }

        //Inmunidad de Azazel - Si es el primer lanzamiento del set y si es azazel
        const inmuneMagma = this.gM.getPasiva("primeraBolaInmuneMagma") > 0 && this.throws % 2 === 0;
    
        this.obstacleColliders = [];
        for (const obs of this.obstaculosActivos) 
        {
            if(!obs.active) continue;

            if (inmuneMagma && obs instanceof Magma) continue;

            if(this.ball instanceof PerezaBall && obs instanceof Roca) 
                this.obstacleColliders.push(this.physics.add.overlap(this.ball, obs, (ball,obstacle) =>{ball.startGhost()}));
            else if(this.ball instanceof IraBall && obs instanceof Roca)
                this.obstacleColliders.push(this.physics.add.collider(this.ball, obs, (ball,obstacle) =>{ball.detonate()}));
            else    
                this.obstacleColliders.push(obs.conectaConBola(this.ball))
        }


        for(let c = 0; c < this.pManager.pins.length; c++){
            this.ballColliders.push(
                this.physics.add.overlap(this.ball, this.pManager.pins[c], (ball, pin) => {
                    if (this.ball instanceof IraBall) this.ball.detonate(this.pManager.pins[c]);
                    else if (pin.launch(ball.body.velocity, ball.body.center)){
                        ball.body.velocity.scale(0.8);

                        // Si la bola viene quemada por el magma este bolo no puntúa
                        if (ball.bolosIncineradosPendientes > 0) {
                            ball.bolosIncineradosPendientes--;
                            pin.burned = true;
                        }
                    }
                })
            );
        }

        for(let c = 0; c < this.rastroList.length; c++){
            this.ballColliders.push(
                this.physics.add.overlap(this.ball, this.rastroList[c], (ball,puddle) => {
                    if (!ball.hasAlreadyBeenThrown) return;

                    if(puddle.lastBallBoosted == this.throws) return;
                    else{
                        puddle.lastBallBoosted = this.throws;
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
            this.obstacleColliders.forEach(collider => collider.destroy());
            this.obstacleColliders = [];
            this.ball.destroy();
            this.ball = null;
        }
    }

    resetBall(){
        if(!this.ball)return;

        if(this.ball.hasAlreadyBeenThrown) {
            this.endTurn(); 
            this.killBall();
        }
        else {
            this.killBall();
        }
    }

    endTurn() {
        this.player.bolasLanzadas(); 
        this.ballsLeft--;
        this.textBalls.setText("Bolas: " + this.ballsLeft);
        this.resolviendo = true;
        this.updateThrows();
    }

    updateThrows(){
        const thrownBall = this.lastBall;

        this.time.delayedCall(500, () => {

            const checkScore = (previousScore = 0, previousPins = 0) => {

                const result = this.pManager.checkScoreDownPins(
                    previousScore, previousPins
                );

                // Si quedan efectos pendientes (un misil volando, por ejemplo), volvemos a comprobar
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
                const currentDownPins = this.pManager.checkDownPins();

                const pinsThrownThisLaunch =
                    currentDownPins - (this.pinAmount - this.pinsUpLastTurn);

                //Bola envidiosa: la mitad de los pines (redondeando hacia arriba) se resta a la meta del nivel
                if (thrownBall === EnvidiaBall) {
                    this.metaScore = Math.max(0, this.metaScore - Math.ceil(pinsThrownThisLaunch / 2));
                }

                if (this.throws % 2 == 0) {

                    if (currentDownPins == this.pinAmount) {
                        this.throws += 2;
                        this.pManager.resetPins();
                        this.pinsUpLastTurn = this.pinAmount;

                        this.ScoreDisplay.NewSet(result.score, true);
                    }
                    else {
                        this.throws++;
                        this.pinsUpLastTurn = this.pinAmount - currentDownPins;

                        this.ScoreDisplay.NewSet(result.score, false);
                    }

                }
                else {
                    this.throws++;
                    this.pManager.resetPins();
                    this.pinsUpLastTurn = this.pinAmount;

                    this.ScoreDisplay.AddScoreToExistinSet(
                        result.score,
                        currentDownPins == this.pinAmount
                    );
                }

                this.resolviendo = false;
                //Con el marcador ya actualizado, vemos cuanto falta para la meta
                this.updateScore();
            };

            // Primera comprobación
            checkScore();
        });
    }

    updateScore()
    { 
        const puntosActuales = this.getTotalScore();
        const remaining = Math.max(0, this.metaScore - this.getTotalScore());

        if (this.fases) 
        {
            // logica del boss final
            this.textObjetivo.setText("Vida Satanás: " + remaining);
            if (remaining === 0) this.textObjetivo.setColor("#4ade80");

            if (this.firstTime && remaining === 0) {
                if (this.faseActual < this.fases.length - 1) {
                    this.siguienteFase();
                }
                else {
                    this.firstTime = false;
                    this.levelPassed();
                }
            }
            else if (this.firstTime && this.ballsLeft <= 0) {
                this.firstTime = false;
                this.gameOver();
            }
        }
        else {
            // logica para los niveles normales, solo puntos no fases
            this.textObjetivo.setText("Puntos: " + puntosActuales + " / " + this.metaScore);
            if (puntosActuales >= this.metaScore) this.textObjetivo.setColor("#4ade80");

            if (this.firstTime && puntosActuales >= this.metaScore) {
                this.firstTime = false;
                this.levelPassed();
            }
            else if (this.firstTime && this.ballsLeft <= 0) {
                this.firstTime = false;
                this.gameOver();
            }
        }
    }

    //Para contar toda la puntuacion del scoreboard
    getTotalScore(){
        const s = this.ScoreDisplay;
        return s.pTotal + s.ObtenerPuntos(s.pOld) + s.ObtenerPuntos(s.pMid) + s.ObtenerPuntos(s.pNew);
    }

    crearRastroBolaLujuria(position, size){
        this.rastroList.push(new RastroLujuria(this,position.x,position.y,"ImageRastroLujuria",size,this.throws));
        this.physics.add.overlap(this.rastroList[this.rastroList.length-1],this.ball, (puddle,ball) => {
            if (!ball.hasAlreadyBeenThrown) return;

            if(puddle.lastBallBoosted == this.throws) return;
            else{
                puddle.lastBallBoosted = this.throws;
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
            //Si algun obstaculo ha sido destruido se lo salta
            if(!obs.active) continue;
           this.obstacleColliders.push(obs.conectaConBola(this.ball));
        }
    }

    //Checkeamos la victoria
    levelPassed(){
        this.add.text(this.scale.width/2, 180, "¡Nivel superado!", { font: "36px Arial", fill: "#ffffff" }).setOrigin(0.5);

        this.time.delayedCall(1500, () => {
            const lvl = this.registry.get("level");
            if (lvl >= this.level.length - 1) {
                console.log("¡Has ganado la partida!");
                this.scene.start("MainMenu");
            } else {
                this.registry.set("level", lvl + 1);
                this.scene.start("EscenaAlejandro");
            }
        });
    }

    gameOver(){     
        this.add.text(this.scale.width/2, 180, "¡Has perdido!", { font: "36px Arial", fill: "#ff6666" }).setOrigin(0.5);

        this.time.delayedCall(1500, () => {
            this.scene.start("MainMenu");
        });
    }

    siguienteFase(){
        this.faseActual++;

        const fase = this.fases[this.faseActual];
        //Cambiamos a la nueva pista
        this.changePista(fase.pista);

        // El marcador sigue acumulando, así que la meta se cuenta de lo que ya llevamos
        this.metaScore = this.getTotalScore() + fase.score;

        this.textObjetivo.setText("Vida Jefe: " + fase.score);
        this.textObjetivo.setColor("rgb(231, 231, 231)");

        // Recuperamos las bolas
        this.ballsLeft = fase.lives;
        this.textBalls.setText("Bolas: " + this.ballsLeft);

        // Si la fase acabó en la  mitad de un set creamos uno nuevo con los bolos de pie
        if (this.throws % 2 === 1) {
            this.throws++;
            this.pManager.resetPins();
            this.pinsUpLastTurn = this.pinAmount;
        }

        const aviso = this.add.text(this.scale.width/2, 180, "¡Fase " + (this.faseActual + 1) + "!", { font: "36px Arial", fill: "#ffffff" }).setOrigin(0.5);
        this.time.delayedCall(1500, () => aviso.destroy());
    }
}