import Inventario from '../Game_Objects/inventario.js';
import Boton from '../Game_Objects/Boton.js';

export default class MainMenu extends Phaser.Scene {
    constructor() {
        super({ key: "MainMenu" });
    }

    create() {
        // inicializo el inventario en el registry para que asi se mantengan los datos y puntos de azufre
        if (!this.registry.has("inventario")) {
            const inv = new Inventario();
            this.registry.set("inventario", inv);
        }
        const inventario = this.registry.get("inventario");
        const gm = this.registry.get("gameManager");

        this.crearFondo();
        this.crearPista();

        //Titulo
        const titulo = this.add.text(400, 75, "BOWL THE HELL OUT OF IT", {
            fontFamily: "Arial",
            fontSize: 46,
            fontStyle: "bold",
            color: "#ffb347",
            stroke: "#2a0800",
            strokeThickness: 8,
            shadow: { offsetX: 0, offsetY: 5, color: "#000000", blur: 0, fill: true, stroke: true }
        }).setOrigin(0.5);

        //Para que el titulo "respire"
        this.tweens.add({
            targets: titulo,
            scale: 1.04,
            duration: 1200,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut"
        });

        //Pines de azufre
        this.add.image(32, 30, "monedaAzufre").setScale(2);
        this.add.text(54, 30, "" + inventario.checkSulfur(), {
            fontFamily: "Arial",
            fontSize: 24,
            fontStyle: "bold",
            color: "#ffe066",
            stroke: "#2a0800",
            strokeThickness: 5
        }).setOrigin(0, 0.5);

        //Personaje seleccionado
        const personaje = this.add.sprite(130, 340, gm.pj).setScale(4);
        personaje.play(gm.pj + "_idle");

        //Botones
        this.crearBoton(170, "JUGAR", () => {
            inventario.resetInventoryGame();

            //Si es mammon suma 3 y sino nada
            inventario.modifyMoney(gm.getPasiva("monedasIniciales"));
            inventario.addItem(gm.getBolaInicialID());
            inventario.addItem("Bnom");
            inventario.addItem("Bnom");
            this.registry.set("level", 0);
            this.scene.start("FinalScene");
        });

        this.crearBoton(235, "TIENDA", () => {
            this.scene.start("tiendaAzufre");
        });


        this.teclaEscape = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);

        this.teclaEscape.on("down", () => {
            inventario.modifySulfur(999);
        });


        this.crearBoton(300, "SKINS", () => {
            this.scene.start("tiendaSkins");
        });

        // boton ajustes (he usado el menu de pausa)
        this.crearBoton(365, "AJUSTES", () => {
            if (this.scene.isActive("menuPausa")) return;
            this.scene.launch("menuPausa", {previousScene: this.scene.key, soloConfig: true});
            this.scene.pause();
        });
        

        let musica = this.sound.get("Musica");
        if(!musica){
            musica = this.sound.add("Musica", { loop: true, volume: 0.02 });
            if(!musica.isPlaying){
                musica.play();
            }
        }
    }

    //Fuego de fondo (la parte del fondo del nivel sin el sofa, repetida y un poco mas grande)
    crearFondo(){
        const escala = 1.4;
        const corte = 380;
        const fin = 770;
        const ancho = (fin - corte) * escala;

        for (let i = 0; i < 2; i++) {
            this.add.image(i * ancho - corte * escala, 0, "fondoNivel")
                .setOrigin(0, 0)
                .setScale(escala)
                .setCrop(corte, 0, fin - corte, 300);
        }

        //Oscurecemos un poco para que se lean los botones
        this.add.rectangle(0, 0, 800, 420, 0x000000, 0.3).setOrigin(0, 0);
    }

    //Pista de abajo con una bola que de vez en cuando tira los bolos
    crearPista(){
        this.add.tileSprite(0, 444, 800, 132, "suelo_pista").setOrigin(0, 0);
        this.add.tileSprite(0, 420, 800, 24, "pared").setOrigin(0, 0).setTileScale(2);
        this.add.tileSprite(0, 576, 800, 24, "pared").setOrigin(0, 0).setTileScale(2);

        //Bolos en triangulo
        this.bolos = [];
        for (let fila = 0; fila < 4; fila++) {
            for (let i = 0; i <= fila; i++) {
                const x = 640 + fila * 30;
                const y = 510 - fila * 13 + i * 26;
                const bolo = this.add.image(x, y, "Pin_Sprite", 0).setScale(1.6);
                bolo.inicioX = x;
                bolo.inicioY = y;
                this.bolos.push(bolo);
            }
        }

        this.bola = this.add.image(-40, 510, "Ball", 0).setScale(2.5);

        this.time.delayedCall(1500, () => this.tirarBola());
        this.time.addEvent({ delay: 6000, loop: true, callback: () => this.tirarBola() });
    }

    tirarBola(){
        this.bola.setFrame(Phaser.Math.Between(0, 15));
        this.bola.setPosition(-40, Phaser.Math.Between(495, 525));
        let derribados = false;

        this.tweens.add({
            targets: this.bola,
            x: 880,
            duration: 2200,
            onUpdate: () => {
                this.bola.angle += 12;
                if (!derribados && this.bola.x >= 625) {
                    derribados = true;
                    this.derribarBolos();
                }
            }
        });
    }

    derribarBolos(){
        this.bolos.forEach(bolo => {
            this.tweens.add({
                targets: bolo,
                x: bolo.inicioX + Phaser.Math.Between(60, 180),
                y: Phaser.Math.Clamp(bolo.inicioY + Phaser.Math.Between(-50, 50), 460, 560),
                angle: Phaser.Math.Between(-200, 200),
                alpha: 0,
                duration: 600,
                ease: "Cubic.easeOut"
            });
        });

        //Vuelven a su sitio
        this.time.delayedCall(2000, () => {
            this.bolos.forEach(bolo => {
                bolo.setPosition(bolo.inicioX, bolo.inicioY).setAngle(0);
                this.tweens.add({ targets: bolo, alpha: 1, duration: 400 });
            });
        });
    }

    //Boton de piedra (clase Boton) centrado en x
    crearBoton(y, texto, accion){
        return new Boton(this, 400, y, texto, accion);
    }
}
