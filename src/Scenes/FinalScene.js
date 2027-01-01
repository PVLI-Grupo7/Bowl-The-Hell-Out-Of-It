import { DiablilloPetreo, CuboLava,DiabloMarchito,DiabloLaura } from "../Game_Objects/Enemigos.js";
import Player from '../Game_Objects/Player.js';
import BowlingBall from '../Game_Objects/BowlingBall.js';
import PinManager from '../Game_Objects/PinManager.js';
import Inventario from '../Game_Objects/inventario.js';
import Wall from "../Game_Objects/Wall.js"; 
import ScoreBoard from "../Game_Objects/ScoreBoard.js";
import Levels from "../Game_Objects/Levels.js";
import railBolas from "../Game_Objects/railBolas.js";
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
        //Referencia a la bola
        this.ball = null;
        this.ballColliders = [];
        this.obstacleColliders = [];

        //imagen de fondo del nivel
        this.add.image(0, 0, "fondoNivel").setOrigin(0, 0);
        this.gM = this.registry.get("gameManager");

        //vemos si hay inventario
        if (!this.registry.has("inventario")) {
            this.registry.set("inventario", new Inventario());
        }
        this.inventario = this.registry.get("inventario");

        if (!this.registry.has("statsPartida") || !this.registry.get("level")) {
            this.registry.set("statsPartida", {
                puntosTotales: 0,
                plenos: 0,
                semiplenos: 0,
                nivelesCompletados: 0
            });
        }
        
        const personaje = this.gM.pj;
        this.player = new Player(this, 460, 200, personaje, this.inventario, 
            (score, acumulador = 0) => this.updateScore());   
        this.player.setScale(3);


        //Variable que recuerda de forma local la skin selecionada
        this.selectedBallSkin = this.inventario.returnBallSkin();
        //Variable encargada de hacer una copia de la lista de las bolas
        this.copiedBallList = this.inventario.getRandomItems();

        this.railBolas = new railBolas(this, 580, 200, "rail",this.selectedBallSkin);
        this.railBolas.setScale(2).setOrigin(0.2, 0.5).setDepth(35);
        this.railBolas.mostrarRail(this.copiedBallList);

            
        this.ScoreDisplay = new ScoreBoard(this, 600, 70);
        //Variable encargada de controlar cuando resetear los pines
        this.throws = 0;
        this.resolviendo = false;
        //Para detectar si es la primera bola del tur   no
        this.firstBall = true;
        //Variable que recuerda cual fue el tipo de la ultima bola tirada;
        this.lastBall = null;
        //Donde Empieza la bola
        this.ballStartX = 100;
        //Para saber si esta la intro activa
        this.introActive = true;
        
        //Variable donde guardamos los segementos del rastro producido por instancias de la bola Lujuriosa
        this.rastroList = [];

        this.level = Levels;
        this.lvlData = this.level[this.registry.get("level")];
        this.metaScore = this.lvlData.score;
        this.ballsLeft = this.inventario.items.length;
        this.length = this.lvlData.largo;
        this.pinsX = this.length - 150;
        //Para que el mundo sea algo mas grande
        this.physics.world.setBounds(0, 0, this.length, this.scale.height);

        //Si el nivel tiene fases(solo el nivel del boss)
        this.fases = this.lvlData.fases || null;
        this.faseActual = 0;
        if(this.fases){
            this.metaScore = this.fases[0].score;
            this.ballsLeft = this.fases[0].lives;
            this.pinsX = this.fases[0].pinsXPos;
            const bosslucifer = this.add.sprite(110, 176, "lucifer");
            bosslucifer.setScale(3);
            bosslucifer.play("lucifer_idle");
        }

        //Para saber si ha pasado el nivel
        this.firstTime = true;

        const textoInicial = this.fases 
            ? "Vida " + this.lvlData.nombreJefe + ": " + this.metaScore 
            : "Puntos: 0 / " + this.metaScore;

        this.textObjetivo = this.add.text(70, 30, textoInicial, {
            font: "30px Arial",
            color: "rgb(231, 231, 231)"
        });

        //imagen del suelo de la pista
        this.add.tileSprite(0, 300, this.length, 300, "suelo_pista").setOrigin(0,0).setDepth(-3);
        // pista, obstáculos, pin manager y logica bola (de escena adan, hasta la linea 151)
        this.createNewPista(this.length);

        //En el jefe, una pared detras de los bolos de la fase para que la bola no siga por los tramos siguientes
        if(this.fases){
            this.anchoZona = 250;
            this.zonaNegra = this.add.rectangle(this.pinsX + 150, 440, this.anchoZona, 250, 0x000000, 0.85).setOrigin(0, 0.5).setDepth(-2);
            this.faseWall = new Wall(this, this.posFaseWall(), 440, "pared", 30, 250, 2);
            this.walls.push(this.faseWall);
        }

        this.pManager = new PinManager(this, this.pinsX, 450, 40, this.player, "Pin_Sprite");

        //Variables que recuerdan cuantos pines hay y cuantos pines habia de pie en la ultima tirada
        this.pinAmount = this.pManager.pinquantity();
        this.pinsUpLastTurn = this.pinAmount;

        //Actualizamos los pines a los que tenga el jugador en su inventario
        this.copiaPinList = this.inventario.getRandomItemsPinVersion();
        this.pManager.cambiarPines(this.copiaPinList);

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

        //Para que la camara de arriba solo muestre la parte de arriba
        this.cameras.main.setViewport(0,0,800,300);
        //La camara de la pista
        this.camPista = this.cameras.add(0, 300, 800, 300);
        this.camPista.setBounds(0, 300, this.length, 300);
        //Mientras apuntas la camara esta quieta y mira este tanto por delante de la bola
        //(con 300 la bola queda a 100px del borde izquierdo, justo para que se vea la barra de fuerza)
        this.camAdelanto = 300;
        //Para saber si la camara ya esta siguiendo a la bola lanzada
        this.camSiguiendo = false;

        this.obstaculosActivos = [];
        
        // Reduccion Piedras Goliath - Si no es goliath siguen igual
        const reduccion = this.gM.getPasiva("reduccionPiedras");

        // globo de texto con la info del enemigo (oculto)
        this.globoText = this.add.image(300, 238, "globoText");
        this.globoText.setScale(0.45, 0.12);
        this.globoText.setFlipY(true);
        this.globoText.setDepth(20);
        this.globoText.setVisible(false);

        this.info = this.add.text(75, 215, "", {
            font: "18px Arial",
            color: "#272525"
        }).setOrigin(0, 0).setDepth(21);
        this.info.setVisible(false);

        if (this.lvlData.enemigos) 
        {
            for (let i = 0; i < this.lvlData.enemigos.length; i++) {
            const datos = this.lvlData.enemigos[i];

            this.inicioX = 110;
            this.posY = 176;
            const separacion = 75;

            if(this.fases){
                this.inicioX = 110;
                this.posY = 1000;
            }

            // el primer enemigo sale en inicioX y los siguientes hacia la derecha
            const posX = this.inicioX + (i * separacion);
            
        if (datos.tipo === "DiablilloPetreo") {
            const diablillo = new DiablilloPetreo(this, posX, this.posY);
            this.mostrarInfoEnemigo(diablillo);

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
            const cubo = new CuboLava(this, posX, this.posY);
            this.mostrarInfoEnemigo(cubo);

            if (datos.obstaculo) {
                cubo.invocaObstaculo(datos.obstaculo[0], datos.obstaculo[1]);
            }
        }
        else if (datos.tipo === "DiabloMarchito") {
            const marchito = new DiabloMarchito(this, posX, this.posY);
            this.mostrarInfoEnemigo(marchito);

            if (datos.obstaculo) {
                marchito.invocaObstaculo(datos.obstaculo[0], datos.obstaculo[1]);
            }
        }
        else if (datos.tipo === "DiabloLaura") {
            const laura = new DiabloLaura(this, posX, this.posY);
            this.mostrarInfoEnemigo(laura);

            if (datos.obstaculo) {
                laura.invocaObstaculo(datos.obstaculo[0], datos.obstaculo[1]);
            }
        }
        else if (datos.tipo === "EspirituFuego") {
            new EspirituFuego(this, posX, this.posY);
        }
    }
}

        //Para saber que clase es la primera bola, y asi llamar a su constructor
        this.ballsClasses = { NormalBall, GulaBall, CodiciaBall, IraBall };

        //Ponemos la cinematica
        this.cinematica(this.length, this.ballStartX + this.camAdelanto);
    }

    update(time, delta) {
    
        if (!this.ball){
            if(!this.resolviendo && this.firstTime && !this.introActive && this.ballsLeft > 0)  
                this.createNewBall();
            return;
        }

        if (!this.ball.active || !this.ball.body) return;

        
        this.ball.update(time, delta);

        //Hasta que la bola no  llega a la mitad, no la empieza a seguir la camara
        if(this.ball.hasAlreadyBeenThrown && !this.camSiguiendo && this.ball.x >= this.camPista.midPoint.x){
            this.camSiguiendo = true;
            this.camPista.panEffect.reset();
            this.camPista.startFollow(this.ball, true, 1, 0);
        }

        
        if(this.ball.body.left > this.pinsX + 150 || (this.ball.hasAlreadyBeenThrown && (this.ball.body.velocity.x == 0 && this.ball.body.velocity.y == 0))) {
            
            if (this.ball.hasAlreadyBeenThrown) {
                this.endTurn();
            }
            this.killBall();
        }
    }

    //Creacion de la pista
    createNewPista(length){
        this.walls = [];
        //Arriba
        this.crearParedRecta({ x1: 0, y1: 300, x2: length, y2: 300 });
        //Abajo
        this.crearParedRecta({ x1: 0, y1: 580, x2: length, y2: 580 });
        //Atras
        this.crearParedRecta({ x1: 0, y1: 300, x2: 0, y2: 580 });
    }

    crearParedRecta(p){
        const x = (p.x1 + p.x2) / 2;
        const y = (p.y1 + p.y2) / 2;
        const w = Math.max(Math.abs(p.x2 - p.x1), 30);
        const h = Math.max(Math.abs(p.y2 - p.y1), 30);
        this.walls.push(new Wall(this, x, y, "pared", w, h, 2));
    }

    //logica bola
    createNewBall() {
        const balldata = this.copiedBallList[0];
        //Elegimos la clase de la bola, depende del personaje
        const BallClass = this.buscarClaseBola(balldata.id);

        this.ball = new BallClass(this, this.ballStartX, 450, "Ball", balldata.colorFrame, 50,this.selectedBallSkin,(position, multiplier) => this.crearRastroBolaLujuria(position, multiplier));
        this.lastBall = this.ball.constructor;

        //Al principio la camara no sigue a la bola
        this.camSiguiendo = false;
        this.camPista.pan(this.ballStartX + this.camAdelanto, 450, 400, "Sine.easeOut");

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

            if(this.ball instanceof PerezaBall) 
                this.obstacleColliders.push(this.physics.add.overlap(this.ball, obs, (ball,obstacle) =>{ball.startGhost()}));
            else if(this.ball instanceof IraBall && obs instanceof Roca)
                this.obstacleColliders.push(this.physics.add.collider(this.ball, obs, (ball,obstacle) =>{ball.detonate()}));
            else if(this.ball instanceof GulaBall && obs instanceof Roca)
                this.obstacleColliders.push(this.physics.add.overlap(this.ball, obs, (ball,obstacle)=>{ball.smashRock(obstacle)}));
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
        this.copiedBallList.shift();
        this.railBolas.mostrarRail(this.copiedBallList);
        if (this.ball) {
            this.ball.body.enable = false;
            this.ballColliders.forEach(collider => collider.destroy());
            this.ballColliders = [];
            this.camPista.stopFollow();
            this.ball.destroy();
            this.ball = null;
        }
    }

    resetBall(){
        if(!this.ball)return;

        this.endTurn(); 
        this.killBall();

    }

    endTurn() {
        this.player.bolasLanzadas(); 
        this.ballsLeft--;
        this.resolviendo = true;
        this.updateThrows();
    }

    updateThrows(){
        const thrownBall = this.lastBall;
        let extradata = null;
        if (thrownBall === SoberviaBall) extradata = "SoberviaBall"

        this.time.delayedCall(650, () => {

            const checkScore = (previousScore = 0, previousPins = 0) => {

                
                const result = this.pManager.checkScoreDownPins(
                    previousScore, previousPins,extradata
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
                else if (thrownBall === CodiciaBall){
                    if (pinsThrownThisLaunch > 0){
                        if (this.duplicarBolaRailParaBolaCodiciosa(pinsThrownThisLaunch,this.copiedBallList)) this.ballsLeft++;
                    }
                    else{
                        this.copiedBallList.splice(1,1);
                        this.ballsLeft--;
                    }
                    this.railBolas.mostrarRail(this.copiedBallList);

                }

                const stats = this.registry.get("statsPartida");

                if (this.throws % 2 == 0) {

                    if (currentDownPins == this.pinAmount) {
                        this.throws += 2;
                        this.pManager.resetPins();
                        this.pinsUpLastTurn = this.pinAmount;

                        if (stats) stats.plenos++; //pleno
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

                    if (currentDownPins == this.pinAmount && stats) {
                        stats.semiplenos++; }// semi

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
            checkScore(0,0,extradata);
        });
    }

    updateScore()
    { 
        const puntosActuales = this.getTotalScore();
        const remaining = Math.max(0, this.metaScore - this.getTotalScore());

        if (this.fases) 
        {
            // logica del boss final
            this.textObjetivo.setText("Vida " + this.lvlData.nombreJefe + ": " + remaining);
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

    // Checkeamos la victoria
    levelPassed() 
    {
        const monedas = (this.lvlData.monedas || 3) + Math.max(0, this.ballsLeft) + (this.pManager.checkGoldReward());

        this.inventario.modifyMoney(monedas);

        const puntos = this.getTotalScore();

        const stats = this.registry.get("statsPartida");

        if (stats)
        {
            stats.puntosTotales += puntos;
            stats.nivelesCompletados += 1;
        }

        const esUltimoNivel = this.registry.get("level") >= this.level.length - 1;

        if (esUltimoNivel) 
        {        // Si hemos ganado a Lucifer cerramos partida y vamos a EscenaFinalJuego

            const azufre = this.finalizarPartidaYDarAzufre(true);
            const puntosFinales = stats ? stats.puntosTotales : puntos;

            this.irAEscenaFinal(true, puntosFinales, monedas, azufre);

            return;
        }

        // si es un nivel normal, mostramos resumen y vamos tienda
        const azufre = this.obtenerAzufre(false, false);

        this.mostrarResumen("¡NIVEL SUPERADO!", "#4ade80", puntos, monedas, azufre);
        this.overlayPantalla("victoria");
    }

    gameOver() 
    {
        const puntos = this.getTotalScore();

        const stats = this.registry.get("statsPartida");
        if (stats)
        {
            stats.puntosTotales += puntos;
        } 

        const azufre = this.finalizarPartidaYDarAzufre(false);
        const puntosFinales = stats ? stats.puntosTotales : puntos;

        this.irAEscenaFinal(false, puntosFinales, 0, azufre);
    }

    // Limpia la bola, timers y fisica de FinalScene antes de cambiar a EscenaFinalJuego
    irAEscenaFinal(victoria, puntos, monedas, azufre)
    {
        if (this.ball) 
            {
            this.ball.destroy();
            this.ball = null;
        }

        this.time.removeAllEvents();
        this.tweens.killAll();
        this.physics.pause();

        this.scene.start("EscenaFinalJuego", 
            {
            victoria: victoria,
            puntos: puntos,
            monedas: monedas,
            azufre: azufre
        });
    }

    overlayPantalla(textura){
        const arriba = this.add.image(0, 0, textura)
            .setOrigin(0, 0)
            .setScale(4)
            .setScrollFactor(0)
            .setDepth(1000)
            .setCrop(0, 0, 200, 75);

        const abajo = this.add.image(0, -300, textura)
            .setOrigin(0, 0)
            .setScale(4)
            .setScrollFactor(0)
            .setDepth(1000)
            .setCrop(0, 75, 200, 75);

        this.camPista.ignore(arriba);
        this.cameras.main.ignore(abajo);
    }

    mostrarResumen(titulo, colorTitulo, puntos, monedas, azufre) 
    {
        const cx = this.scale.width / 3;

        this.add.rectangle(cx - 40, 170, 420, 240, 0x1a1a1a, 0.95)
            .setStrokeStyle(3, 0xffffff)
            .setDepth(1001);

        this.add.text(cx - 40, 80, titulo, 
        {
            font: "bold 26px Arial",
            color: colorTitulo
        }).setOrigin(0.5).setDepth(1002);

        this.add.text(cx - 40, 160,
            "Puntuación obtenida: " + puntos + "\n" +
            "Monedas ganadas: +" + monedas + "\n" +
            "Pines de azufre conseguidos: +" + azufre,
            { font: "19px Arial", color: "#ffffff", align: "center", lineSpacing: 8 }
        ).setOrigin(0.5).setDepth(1002);

        const btn = this.add.text(cx - 40, 250, "CONTINUAR", {
            font: "bold 18px Arial",
            color: "#ffffff",
            backgroundColor: "#8f0404",
            padding: { x: 18, y: 8 }
        }).setOrigin(0.5).setDepth(1002).setInteractive({ useHandCursor: true });

        btn.on("pointerup", () => {
            this.registry.set("level", this.registry.get("level") + 1);
            this.scene.start("EscenaAlejandro");
        });
    }

    obtenerAzufre(guardar, jefeDerrotado = false)
    {
        const stats = this.registry.get("statsPartida");
        if (!stats) return 0;

        // total de azufre
        let total = Math.floor(stats.puntosTotales / 25) + stats.semiplenos + (stats.plenos * 2) + (stats.nivelesCompletados * 4);

        // extra por ganar al jefe
        if (jefeDerrotado) total += 20;

        if (guardar) 
        {
            if (this.inventario) this.inventario.modifySulfur(total);
        }

        return total;
    }

    finalizarPartidaYDarAzufre(jefeDerrotado = false) 
    {
        return this.obtenerAzufre(true, jefeDerrotado);
    }

    siguienteFase(){
        this.faseActual++;

        const fase = this.fases[this.faseActual];

        // El marcador sigue acumulando, así que la meta se cuenta de lo que ya llevamos
        this.metaScore = this.getTotalScore() + fase.score;

        this.textObjetivo.setText("Vida " + this.lvlData.nombreJefe + ": " + fase.score);
        this.textObjetivo.setColor("rgb(231, 231, 231)");

        // Recuperamos las bolas
        this.ballsLeft = fase.lives;

        // Si la fase acabó en la  mitad de un set creamos uno nuevo con los bolos de pie
        if (this.throws % 2 === 1) {
            this.throws++;
            this.pManager.resetPins();
            this.pinsUpLastTurn = this.pinAmount;
        }

        //Movemos la bola hacia delante
        this.faseWall.setX(this.posFaseWall());
        this.faseWall.body.updateFromGameObject();
        this.ballStartX = this.faseWall.x + 60;
        this.pinsX = fase.pinsXPos;
        //Movemos los pins a la siguiente posicion
        this.pManager.moveTo(this.pinsX);
        this.zonaNegra.setX(this.pinsX + 150);
        //Volvemos a poner la cinematica
        this.introActive = true;
        this.cinematica(this.pinsX, this.ballStartX + this.camAdelanto);

        const aviso = this.add.text(this.scale.width/2, 180, "¡Fase " + (this.faseActual + 1) + "!", { font: "36px Arial", fill: "#ffffff" }).setOrigin(0.5);
        this.time.delayedCall(1500, () => aviso.destroy());
    }

    //Para saber la posicion de la pared entre fases
    posFaseWall(){
        return Math.min(this.pinsX + 150 + this.anchoZona, this.length - 15);
    }

    cinematica(xDesde, xHasta){
        this.camPista.centerOn(xDesde, 450);
        const velocidad = 0.8;
        const duracion = Phaser.Math.Clamp(Math.abs(xHasta - xDesde) / velocidad, 800, 2500);

        //Esperamos un poco para que se vean donde estan los bolos
        this.time.delayedCall(800, () => { 
            //Movemos poco a poco la camara 
            this.camPista.pan(xHasta, 450, duracion, "Sine.easeInOut");
            //Cuando se completa el movimiento quita la intro
            this.camPista.once(Phaser.Cameras.Scene2D.Events.PAN_COMPLETE, () => { 
                this.introActive = false;
            });
        });
    }
    // inf enemigos 
    mostrarInfoEnemigo(enemigo) 
    {
        enemigo.setInteractive({ useHandCursor: true });

        enemigo.on("pointerover", () => {
            this.info.setText(enemigo.infoObstaculo);
            this.globoText.setVisible(true);
            this.info.setVisible(true);
        });

        enemigo.on("pointerout", () => {
            this.info.setVisible(false);
            this.globoText.setVisible(false);
        });
    }
    // Devuelve la clase correspondiente al ID de la bola
    buscarClaseBola(id) {
        switch (id) {
            case "Bnom":
                return NormalBall;

            case "Bcod":
                return CodiciaBall;

            case "Benv":
                return EnvidiaBall;

            case "Bgul":
                return GulaBall;

            case "Bira":
                return IraBall;

            case "Bluj":
                return LujuriaBall;

            case "Bper":
                return PerezaBall;

            case "Bsob":
                return SoberviaBall;

            default:
                return null;
        }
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

    duplicarBolaRailParaBolaCodiciosa(probabilidad, lista){
        if (probabilidad < 1 || probabilidad > 10) return;

        if(Math.random() < probabilidad / 10){
            if (lista.length != 0){
                const indi = Phaser.Math.Between(0,lista.length-1);
                lista.push(lista[indi]);
                this.ballsLeft++;
                return true;
            }
            else return false;
        }
        else return false;
    }
    
}