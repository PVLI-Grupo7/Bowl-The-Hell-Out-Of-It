import { DiablilloPetreo, CuboLava,DiabloMarchito,EspirituFuego,DiabloLaura } from "../Game_Objects/Enemigos.js";
import Player from "../Game_Objects/Player.js";
import BowlingBall from "../Game_Objects/BowlingBall.js";
import PinManager from "../Game_Objects/PinManager.js";
import Inventario from "../Game_Objects/inventario.js";
import Wall from "../Game_Objects/Wall.js";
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
    constructor() { super({ key: "EscenaBatalla" }); }

    create() {
        // ver si existe inventario y player en la escena
        if (!this.registry.has("inventario")) this.registry.set("inventario", new Inventario());
        this.inventario = this.registry.get("inventario");

        if (!this.registry.has("player")) 
        {
            this.registry.set("player", new Player(this, 100, 100, "petra", this.inventario,
                (score, acumulador = 0) => this.actualizarPuntuacion(score, acumulador)
            ));
        }

        // colocamos al jugador arriba a la izquierda como en la escena base
        this.player = this.registry.get("player");
        this.player.x = 100; this.player.y = 100; this.player.setScale(3);

        // variables para controlar los puntos, los tiros y los efectos de los obstaculos
        this.metaPuntos = 100;
        this.batallaCompletada = false;
        this.trows = 0;
        this.incineracionesUpdate = 0;
        this.esperandoFinTurno = false;
        this.sigBolaSinAura = false;

        // arrays obstaculos enemigos y pin

        this.obstaculosActivos = [];
        this.pinColliders = [];
        this.ballColliders = [];

        // textos de puntos y de meta (fijos con scrollFactor para que no se muevan)

        this.textScore = this.add.text(200, 70, "Puntos: " + this.player.score, { font: "34px Arial", fill: "#dbd3d3" }).setScrollFactor(0, 0);
        this.textoMeta = this.add.text(this.scale.width / 2 - 90, 30, "puntos a llegar: " + this.metaPuntos, { font: "24px Arial", fill: "#ffffff" }).setScrollFactor(0, 0);

        //creamos e instanciamos los enmigos

        const diablillo = new DiablilloPetreo(this, this.scale.width - 330, 130);
        const cubo = new CuboLava(this, this.scale.width - 260, 130);
        const diablo = new DiabloMarchito(this, this.scale.width - 190, 130);
        const espiritu = new EspirituFuego(this, this.scale.width - 120, 130);
        const laura = new DiabloLaura(this, this.scale.width - 50, 130);
        this.equipoEnemigos = [diablillo, cubo, diablo, espiritu, laura];

        //instanciamos los obstaculos en pista
        diablillo.invocaObstaculo(230, 365, 230, 525); // x e y de la primera roca - x e y de la segunda roca
        laura.invocaObstaculo(310, 445);
        cubo.invocaObstaculo(390, 375);
        diablo.invocaObstaculo(390, 515);

        // pista (las paredes de siempre de la escena)
        this.box = {
            wallUp: new Wall(this, this.scale.width / 2, 300, "Wall_Prototype", this.scale.width, 30),
            wallDown: new Wall(this, this.scale.width / 2, 580, "Wall_Prototype", this.scale.width, 30),
            wallLeft: new Wall(this, 20, 440, "Wall_Prototype", 30, this.scale.height / 2)
        };

        // creamos bolos, la primera bola y comprobamos si ya tiene 100 puntos
        this.crearBolos();
        this.createNewBall();
        this.comprobarBatallaCompletada(this.player.score);

        // menu de pausa con ESC y reiniciar bola con R (igual que en la otra escena)

        this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC).on("down", () => {
            if (this.scene.isActive("menuPausa")) return;
            this.scene.launch("menuPausa", { previousScene: this.scene.key });
            this.scene.bringToTop("menuPausa");
            this.scene.pause();
        });
        this.input.keyboard.on("keydown-R", this.resetBall, this);
    }

    crearBolos() 
    {

        // limpiamos colisiones y bolos viejos antes de poner los nuevos
        this.pinColliders.forEach(c => c && c.destroy());
        this.pinColliders = [];
        if (this.pManager?.pins) this.pManager.pins.forEach(p => p?.destroy?.());

        this.pManager = new PinManager(this, 650, 450, 40, this.player, "bolo");
        for (const pin of this.pManager.pins) {
            this.pinColliders.push(
                this.physics.add.collider(pin, this.box.wallUp),
                this.physics.add.collider(pin, this.box.wallDown),
                this.physics.add.collider(pin, this.box.wallLeft)
            );
        }
        // que los bolos se empujen entre ellos al chocar
        this.pinColliders.push(this.physics.add.overlap(this.pManager.pins, this.pManager.pins, (a, b) => {
            a.launch(b.body.velocity, b.body.center);
            b.launch(a.body.velocity, a.body.center);
        }));
    }

    update(time, delta) 
    {
        if (this.esperandoFinTurno) return;
        if (!this.ball) this.createNewBall();
        this.ball.update(time, delta);

        // si la bola se sale por la derecha o se queda parada tras lanzarla, pasamos turno
        const v = this.ball.body.velocity;
        if (this.ball.body.left > this.scale.width || (this.ball.hasAlreadyBeenTrown && v.x === 0 && v.y === 0)) 
        {
            if (this.ball.hasAlreadyBeenTrown) this.finalizarTurno();
            this.killBall();
        }
    }

    createNewBall() 
    {
        // si la bola anterior tocó vacio de aura, esta sale sin aura

        const aura = this.sigBolaSinAura ? 0 : 1;
        this.sigBolaSinAura = false;

        this.ball = new BowlingBall(this, 100, 450, "Ball", Phaser.Math.Between(0, 15), 50, 2, 100, aura);
        this.ball.aura = aura;
        this.ball.bolosIncineradosPendientes = 0;
        if (!aura && typeof this.ball.quitarAura === "function") this.ball.quitarAura();
        this.ball.setDepth(5);

        // colisiones de la bola con las paredes

        this.ballColliders = [
            this.physics.add.collider(this.ball, this.box.wallUp),
            this.physics.add.collider(this.ball, this.box.wallDown),
            this.physics.add.collider(this.ball, this.box.wallLeft)
        ];

        // conectamos la bola con los obstaculos que hay en pista
        for (const obs of this.obstaculosActivos) 
            {
            if (obs?.active) this.ballColliders.push(obs.conectaConBola(this.ball));
            }

        
        for (const pin of this.pManager.pins) {
        // choques de la bola con los bolos y efecto de magma
        this.ballColliders.push(this.physics.add.overlap(this.ball, pin, (ball, p) => {
            if (!p.launch(ball.body.velocity, ball.body.center)) return; // si no se derriba, no hacemos nada
            ball.body.velocity.scale(0.8); // frenamos un poco la bola al chocar

            if (ball.bolosIncineradosPendientes > 0) {
                ball.bolosIncineradosPendientes--;
                this.player.acumulador = 0; // incineramos los puntos acumulados de este golpe
                this.mostrarFeedback(p.x, p.y - 25, "0 pts (Magma)", "#ff4500");
            }
        }));

        }
    }

    killBall() {
        // borramos la bola y sus colisiones para que no den problemas
        if (!this.ball) return;
        this.ball.body.enable = false;
        this.ballColliders.forEach(c => c?.destroy?.());
        this.ballColliders = [];
        this.ball.destroy();
        this.ball = null;
    }

    resetBall() {
        if (this.esperandoFinTurno || !this.ball) return;
        if (this.ball.hasAlreadyBeenTrown) this.finalizarTurno();
        this.killBall();
    }

    comprobarBatallaCompletada(score) {
        // si llegamos a 100 puntos marcamos la batalla como completada
        if (!this.batallaCompletada && score >= this.metaPuntos) {
            this.batallaCompletada = true;
            this.textScore.setColor("#4ade80");
            this.add.text(this.scale.width / 2, 150, "Batalla completada", { font: "36px Arial", fill: "#ffffff" })
                .setOrigin(0.5).setScrollFactor(0, 0).setDepth(30);
        }
    }

    mostrarFeedback(x, y, texto, color = "#ffffff") {
        // texto flotante que sube y desaparece
        const aviso = this.add.text(x, y, texto, { font: "bold 20px Arial", fill: color }).setOrigin(0.5).setDepth(20);
        // tween es una animacion para que los puntos suban de manera mas visual
        this.tweens.add({ targets: aviso, y: y - 35, alpha: 0, duration: 1000, ease: "Power2", onComplete: () => aviso.destroy() });
    }

    finalizarTurno() {
        this.esperandoFinTurno = true;
        this.player.bolasLanzadas();
        this.incineracionesUpdate = 0;
        this.updateTrows();
    }

    updateTrows() {
        // bola infinita: siempre crea otra bola tras un pequeño retraso
        this.time.delayedCall(300, () => {
            this.esperandoFinTurno = false;
            this.trows++;
            if (this.pManager.checkDownPins()) this.crearBolos();
            this.createNewBall();
        });
    }

    actualizarPuntuacion(score, acumulador) {
        // actualizamos marcador y el +puntos que sube como en el resto del juego
        this.textScore.setText("Puntos: " + score);
        this.comprobarBatallaCompletada(score);

        const puntosGanados = this.add.text(380, 70, "+" + acumulador, { font: "34px Arial", fill: "#dbd3d3" }).setScrollFactor(0, 0);
        // tween es una animacion para que los puntos suban de manera mas visual
        this.tweens.add({ targets: puntosGanados, y: 30, alpha: 0, duration: 1400, ease: "Power2", onComplete: () => puntosGanados.destroy() });
    }
}